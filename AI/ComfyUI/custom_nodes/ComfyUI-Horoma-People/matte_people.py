#!/usr/bin/env python3
"""People matting for entourage layers: two modes, same output contract.

    matte_people.py --image populated.png --mode fast --out DIR
    matte_people.py --image final_4k.png  --mode fine --out DIR

Writes {stem}_cutout.png (RGBA, edge colours decontaminated) and
{stem}_mask.png (grayscale alpha), both at the input's own resolution.

FAST (every test generation, a few seconds):
  1. YOLO11x-seg with retina (full-resolution) masks. The old isolation used
     yolov8n-seg, the smallest model there is, on its coarse proto masks:
     that is most of the "flimsy" look. Backpacks, handbags and suitcases are
     detected as their own COCO classes and kept when they touch a person,
     so carried things no longer depend on luck.
  2. Every instance hole-filled, then grouped; BiRefNet runs per group crop.
  3. alpha = max(BiRefNet, eroded YOLO core). BiRefNet supplies the soft
     edge, the core underneath means it can never punch a hole through a
     torso again. A person BiRefNet mostly ignored (it is saliency matting,
     it drops the less prominent people in a group) gets its whole YOLO
     mask instead of a ghost.

FINE (finals only, roughly a second per person):
  1. Same detection, plus tiled detection so distant figures are not lost.
  2. Per person (bags attached): crop with margin, resample so the person
     fills ~1024 px, SAM 2.1-L from a box prompt for the silhouette, union
     with the YOLO core, holes filled.
  3. Trimap from that silhouette, ViTMatte for the real alpha (hair, fingers,
     strap edges), clamped to the trimap, resampled back and max-merged.
  4. Foreground colour estimation (blur fusion, Forte & Pitie 2021) so the
     edge pixels stop carrying the background they were cut from.

Run with ComfyUI's venv, with ComfyUI itself stopped or idle (it loads its
own BiRefNet in-process):
    ~/Projects/ComfyUI/.venv/bin/python3 matte_people.py ...
"""
import os
import sys
import time

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import binary_fill_holes, binary_dilation, binary_erosion, label, find_objects

import folder_paths

YOLO_DIR = os.path.join(folder_paths.models_dir, "yolo")
os.makedirs(YOLO_DIR, exist_ok=True)
VITMATTE = "hustvl/vitmatte-base-composition-1k"

PERSON = 0
CARRIED = {24: "backpack", 26: "handbag", 28: "suitcase", 25: "umbrella"}

_cache = {}


# ---------------------------------------------------------------- models

def _weight(name, url):
    """Path to a weight file in models/yolo, downloaded once on first use."""
    path = os.path.join(YOLO_DIR, name)
    if not os.path.exists(path):
        import urllib.request
        print(f"[Horoma People] downloading {name} (first run only)")
        urllib.request.urlretrieve(url, path + ".part")
        os.replace(path + ".part", path)
    return path


def _device():
    import torch
    return "cuda" if torch.cuda.is_available() else "cpu"


def _yolo():
    if "yolo" not in _cache:
        from ultralytics import YOLO
        _cache["yolo"] = YOLO(_weight("yolo11x-seg.pt", "https://github.com/ultralytics/assets/releases/download/v8.3.0/yolo11x-seg.pt"))
    return _cache["yolo"]


def _sam():
    if "sam" not in _cache:
        from ultralytics import SAM
        _cache["sam"] = SAM(_weight("sam2.1_l.pt", "https://github.com/ultralytics/assets/releases/download/v8.3.0/sam2.1_l.pt"))
    return _cache["sam"]


def _vitmatte():
    if "vitmatte" not in _cache:
        import torch
        from transformers import VitMatteImageProcessor, VitMatteForImageMatting
        proc = VitMatteImageProcessor.from_pretrained(VITMATTE)
        model = VitMatteForImageMatting.from_pretrained(VITMATTE).to(_device()).eval()
        _cache["vitmatte"] = (proc, model)
    return _cache["vitmatte"]


def _birefnet():
    if "birefnet" not in _cache:
        import comfy.bg_removal_model as bgm
        if "background_removal" not in folder_paths.folder_names_and_paths:
            folder_paths.add_model_folder_path(
                "background_removal", os.path.join(folder_paths.models_dir, "background_removal"))
        folder = folder_paths.get_folder_paths("background_removal")[0]
        os.makedirs(folder, exist_ok=True)
        path = os.path.join(folder, "birefnet.safetensors")
        if not os.path.exists(path):
            import urllib.request
            print("[Horoma People] downloading birefnet.safetensors (first run only)")
            urllib.request.urlretrieve(
                "https://huggingface.co/Comfy-Org/BiRefNet/resolve/main/background_removal/birefnet.safetensors",
                path + ".part")
            os.replace(path + ".part", path)
        _cache["birefnet"] = bgm.load(path)
    return _cache["birefnet"]


def unload():
    """Drop every model this module loaded and hand the VRAM back."""
    _cache.clear()
    import gc
    gc.collect()
    try:
        import torch
        torch.cuda.empty_cache()
    except Exception:
        pass


def birefnet_alpha(rgb):
    import torch
    t = torch.from_numpy(rgb.astype(np.float32) / 255.0)[None]
    with torch.no_grad():
        return _birefnet().encode_image(t)[0].float().cpu().numpy()


# ------------------------------------------------------------- detection

def _yolo_pass(rgb, imgsz, conf, offset=(0, 0), full_shape=None):
    """One YOLO call. Ultralytics treats numpy input as BGR (cv2 convention);
    the old node handed it RGB, which quietly costs detections."""
    bgr = np.ascontiguousarray(rgb[..., ::-1])
    res = _yolo().predict(bgr, classes=[PERSON, *CARRIED], conf=conf, imgsz=imgsz,
                          retina_masks=True, verbose=False)[0]
    out = []
    if res.masks is None:
        return out
    H, W = full_shape or rgb.shape[:2]
    ox, oy = offset
    for i, (b, c, k) in enumerate(zip(res.boxes.xyxy.cpu().numpy(), res.boxes.conf.cpu().numpy(),
                                      res.boxes.cls.cpu().numpy())):
        m = (res.masks.data[i] > 0.5).cpu().numpy()  # one at a time: on an 8K frame they are 33 MB each
        if m.shape != rgb.shape[:2]:
            m = cv2.resize(m.astype(np.uint8), (rgb.shape[1], rgb.shape[0]),
                           interpolation=cv2.INTER_NEAREST) > 0
        rows, cols = np.flatnonzero(m.any(1)), np.flatnonzero(m.any(0))
        if not rows.size:
            continue
        # holes filled inside the mask's own box: over the whole frame this was 65 of 83 s on
        # an 8K take with 70 detections, for the same result
        cy0, cy1, cx0, cx1 = rows[0], rows[-1] + 1, cols[0], cols[-1] + 1
        x0, y0, x1, y1 = (int(round(v)) for v in b)
        out.append({"cls": int(k), "conf": float(c),
                    "box": (x0 + ox, y0 + oy, x1 + ox, y1 + oy),
                    "mask": binary_fill_holes(m[cy0:cy1, cx0:cx1]), "offset": (ox + int(cx0), oy + int(cy0))})
    return out


def _to_full(inst, H, W):
    """Instance masks are stored cropped to their box to keep memory flat on
    4K frames with 100+ people; this rebuilds a full-frame one when needed."""
    full = np.zeros((H, W), bool)
    x0, y0, x1, y1 = inst["box"]
    full[y0:y1, x0:x1] = inst["m"]
    return full


def _compact(inst, H, W):
    ox, oy = inst.pop("offset")
    m = inst.pop("mask")
    ys, xs = np.nonzero(m)
    x0, x1 = xs.min() + ox, xs.max() + ox + 1
    y0, y1 = ys.min() + oy, ys.max() + oy + 1
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    inst["box"] = (int(x0), int(y0), int(x1), int(y1))
    inst["m"] = m[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
    return inst


def _iou_boxes(a, b):
    ix = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    iy = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    inter = ix * iy
    ua = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter
    return inter / ua if ua else 0.0


def detect(rgb, conf=0.2, tiled=False):
    """People and carried items. Carried items are attached to the person
    whose (slightly grown) box they touch and dropped otherwise: a suitcase
    standing alone is scenery, not entourage."""
    H, W = rgb.shape[:2]
    imgsz = min(4096, max(1280, round(max(H, W) / 32) * 32))
    found = [_compact(i, H, W) for i in _yolo_pass(rgb, imgsz, conf)]

    if tiled:
        # 2x2 overlapping tiles, each run at the full-frame imgsz: distant
        # figures are effectively seen at 2x. Kept only when they do not
        # duplicate a full-frame detection (box IoU).
        th, tw = int(H * 0.6), int(W * 0.6)
        for ty in (0, H - th):
            for tx in (0, W - tw):
                tile = rgb[ty:ty + th, tx:tx + tw]
                for inst in _yolo_pass(tile, imgsz, conf, offset=(tx, ty), full_shape=(H, W)):
                    inst = _compact(inst, H, W)
                    # a figure cut by the tile border is the full-frame pass's job
                    x0, y0, x1, y1 = inst["box"]
                    on_edge = ((x0 <= tx + 2 and tx > 0) or (y0 <= ty + 2 and ty > 0) or
                               (x1 >= tx + tw - 2 and tx + tw < W) or (y1 >= ty + th - 2 and ty + th < H))
                    if on_edge:
                        continue
                    if all(_iou_boxes(inst["box"], f["box"]) < 0.4 for f in found if f["cls"] == inst["cls"]):
                        found.append(inst)

    people = [f for f in found if f["cls"] == PERSON]
    for p in people:
        p["carried"] = []
    for item in (f for f in found if f["cls"] in CARRIED):
        best, best_score = None, 0.0
        for p in people:
            x0, y0, x1, y1 = p["box"]
            g = 0.08 * (y1 - y0)
            grown = (x0 - g, y0 - g, x1 + g, y1 + g)
            ix = max(0, min(grown[2], item["box"][2]) - max(grown[0], item["box"][0]))
            iy = max(0, min(grown[3], item["box"][3]) - max(grown[1], item["box"][1]))
            score = ix * iy
            if score > best_score:
                best, best_score = p, score
        if best is not None:
            best["carried"].append(item)
    return people


def union_box(p, H, W, margin=0.0):
    boxes = [p["box"]] + [c["box"] for c in p["carried"]]
    x0 = min(b[0] for b in boxes); y0 = min(b[1] for b in boxes)
    x1 = max(b[2] for b in boxes); y1 = max(b[3] for b in boxes)
    m = margin * max(x1 - x0, y1 - y0)
    return (max(0, int(x0 - m)), max(0, int(y0 - m)), min(W, int(x1 + m)), min(H, int(y1 + m)))


def person_mask_full(p, H, W):
    m = _to_full(p, H, W)
    for c in p["carried"]:
        m |= _to_full(c, H, W)
    return m


def _disk(r):
    r = max(1, int(round(r)))
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def birefnet_groups(rgb, yolo_all):
    """BiRefNet per group of nearby people (one call per crop), gated to the
    neighbourhood of a person: on its own it will happily take a bench or a
    sign that happens to be salient in the crop."""
    H, W = rgb.shape[:2]
    lab, _ = label(binary_dilation(yolo_all, iterations=12))
    bir = np.zeros((H, W), np.float32)
    for sl in find_objects(lab):
        if sl is None:
            continue
        ys, xs = sl
        pad = 24
        y0, y1 = max(0, ys.start - pad), min(H, ys.stop + pad)
        x0, x1 = max(0, xs.start - pad), min(W, xs.stop + pad)
        a = birefnet_alpha(rgb[y0:y1, x0:x1])
        bir[y0:y1, x0:x1] = np.maximum(bir[y0:y1, x0:x1], a)
    # 0.3% of the long edge: enough for hair and a bag strap past YOLO's
    # outline; at 0.6% it bridged the gaps between figures in a far crowd
    gate = cv2.dilate(yolo_all.astype(np.uint8), _disk(max(3, 0.003 * max(H, W)))) > 0
    return bir * gate


def yolo_union(people, H, W):
    out = np.zeros((H, W), bool)
    for p in people:
        x0, y0, x1, y1 = union_box(p, H, W)
        out[y0:y1, x0:x1] |= person_mask_full(p, H, W)[y0:y1, x0:x1]
    return out


def fill_enclosed(mask_or_alpha, yolo_all, referee=None):
    """Close holes enclosed by the crowd silhouette when they are mostly
    inside some person's YOLO mask, or when the referee (BiRefNet) calls them
    foreground. Real gaps that two people enclose between them lie outside
    every mask and read as background to BiRefNet, so they stay open. The
    referee is what catches a hand with a phone held in front of someone:
    no YOLO mask claims it, yet it is plainly a person."""
    solid = mask_or_alpha > 0.5
    lab, n = label(binary_fill_holes(solid) & ~solid)
    if not n:
        return mask_or_alpha
    total = np.bincount(lab.ravel(), minlength=n + 1)[1:]
    ok = np.bincount(lab.ravel(), weights=yolo_all.ravel().astype(np.float64), minlength=n + 1)[1:] >= 0.5 * total
    if referee is not None:
        ok |= np.bincount(lab.ravel(), weights=referee.ravel().astype(np.float64), minlength=n + 1)[1:] >= 0.5 * total
    hit = np.isin(lab, np.nonzero(ok)[0] + 1)
    if mask_or_alpha.dtype == bool:
        mask_or_alpha |= hit
    else:
        mask_or_alpha[hit] = 1.0
    return mask_or_alpha


# -------------------------------------------------------------- fast mode

def matte_fast(rgb, conf=0.2, people=None, log=print):
    H, W = rgb.shape[:2]
    people = detect(rgb, conf) if people is None else people
    log(f"  fast: {len(people)} people, {sum(len(p['carried']) for p in people)} carried items")
    alpha = np.zeros((H, W), np.float32)
    if not people:
        return alpha, people

    yolo_all = np.zeros((H, W), bool)
    core = np.zeros((H, W), np.float32)
    for p in people:
        x0, y0, x1, y1 = union_box(p, H, W, margin=0.05)
        pm = person_mask_full(p, H, W)[y0:y1, x0:x1]
        yolo_all[y0:y1, x0:x1] |= pm
        # erode ~2.5% of height: deep enough to sit inside YOLO's slightly
        # fat outline, so BiRefNet still owns the real edge
        e = cv2.erode(pm.astype(np.uint8), _disk(0.025 * (y1 - y0))) > 0
        core[y0:y1, x0:x1] = np.maximum(core[y0:y1, x0:x1], e)

    bir = birefnet_groups(rgb, yolo_all)

    for p in people:
        x0, y0, x1, y1 = union_box(p, H, W)
        pm = person_mask_full(p, H, W)[y0:y1, x0:x1]
        covered = (bir[y0:y1, x0:x1][pm] > 0.5).mean() if pm.any() else 1.0
        if covered < 0.75:
            # BiRefNet dropped this one: use its YOLO mask whole, pulled in a
            # touch since YOLO outlines run a pixel or two fat (a light rim)
            sub = cv2.erode(pm.astype(np.uint8), _disk(0.004 * (y1 - y0))).astype(np.float32)
            sub = cv2.GaussianBlur(sub, (3, 3), 0)
            core[y0:y1, x0:x1] = np.maximum(core[y0:y1, x0:x1], sub)

    # Where one person overlaps another, BiRefNet draws a soft edge along the
    # occlusion line and the per-person cores stop short of it: a thin seam.
    # The union of YOLO masks, pulled in a few px, is solid there and leaves
    # the crowd's OUTER edge to BiRefNet.
    # Closed first: neighbouring masks leave a 1 px crack between them that a
    # bare erosion would widen into exactly the seam this is meant to hide.
    r = max(2, round(0.0015 * max(H, W)))
    closed = cv2.morphologyEx(yolo_all.astype(np.uint8), cv2.MORPH_CLOSE, _disk(2 * r))
    inner = cv2.erode(closed, _disk(r)).astype(np.float32)
    alpha = np.maximum(np.maximum(bir, core), inner)
    fill_enclosed(alpha, yolo_all)
    return np.clip(alpha, 0, 1), people


# -------------------------------------------------------------- fine mode

def _sam_mask(crop_rgb, box):
    res = _sam()(np.ascontiguousarray(crop_rgb[..., ::-1]), bboxes=[list(box)], verbose=False)[0]
    if res.masks is None or len(res.masks.data) == 0:  # SAM can return nothing for a sliver of a box
        return None
    return res.masks.data[0].cpu().numpy() > 0.5


def _vitmatte_alpha(crop_rgb, trimap):
    """ViTMatte alpha for one crop. Preprocessing is done here by hand (image to [-1, 1], trimap to [0, 1], padded to
    a multiple of 32) instead of through the transformers image processor, whose behaviour changed between
    transformers versions and broke this call ("size of tensor a (4) must match b (3)")."""
    import torch
    _proc, model = _vitmatte()
    h, w = trimap.shape
    if h < 8 or w < 8:
        print(f"[Horoma People] ViTMatte skipped a {w}x{h} crop, using the silhouette")
        return (trimap == 255).astype(np.float32)
    img = (torch.from_numpy(np.ascontiguousarray(crop_rgb)).permute(2, 0, 1).float() / 255.0 - 0.5) / 0.5
    tri = torch.from_numpy(np.ascontiguousarray(trimap)).float().unsqueeze(0) / 255.0
    x = torch.cat([img, tri], 0).unsqueeze(0)
    ph, pw = (-h) % 32, (-w) % 32
    if ph or pw:
        x = torch.nn.functional.pad(x, (0, pw, 0, ph))
    with torch.no_grad():
        a = model(pixel_values=x.to(_device())).alphas[0, 0]
    return a[:h, :w].float().cpu().numpy()


def _window(p, H, W, work_size, max_up):
    """Crop window around a person (+ carried things) and the resample factor
    that makes the person ~work_size px on their long side."""
    bx = union_box(p, H, W)
    x0, y0, x1, y1 = union_box(p, H, W, margin=0.18)
    s = min(max_up, work_size / max(bx[3] - bx[1], bx[2] - bx[0]))
    s = min(s, 2048 / max(y1 - y0, x1 - x0))  # keep ViTMatte inside ~2K
    ww, wh = max(32, round((x1 - x0) * s)), max(32, round((y1 - y0) * s))
    return (x0, y0, x1, y1), s, (ww, wh), bx


def _resample(img, size, s):
    return cv2.resize(img, size, interpolation=cv2.INTER_LANCZOS4 if s > 1 else cv2.INTER_AREA)


def matte_fine(rgb, conf=0.2, work_size=1024, max_up=6.0, people=None, log=print, debug=None):
    """Two passes. Pass 1 builds one hard silhouette for the whole crowd, a
    SAM call per object. Pass 2 mattes THAT union crop by crop. Matting each
    person on their own leaves a seam wherever one person overlaps another
    (both edges fade to half at the same place); matting the union cannot,
    because an occlusion boundary sits inside the union, not on its edge."""
    H, W = rgb.shape[:2]
    people = detect(rgb, conf, tiled=True) if people is None else people
    log(f"  fine: {len(people)} people, {sum(len(p['carried']) for p in people)} carried items")
    hard_all = np.zeros((H, W), bool)
    t0 = time.time()

    for p in people:
        (x0, y0, x1, y1), s, (ww, wh), bx = _window(p, H, W, work_size, max_up)
        cw, ch = x1 - x0, y1 - y0
        work = _resample(rgb[y0:y1, x0:x1], (ww, wh), s)
        hard = np.zeros((wh, ww), bool)
        # one SAM box per object: given a single box around person and bag,
        # SAM segments the person and leaves the bag out
        for obj in [p] + p["carried"]:
            prior = cv2.resize(_to_full(obj, H, W)[y0:y1, x0:x1].astype(np.uint8), (ww, wh),
                               interpolation=cv2.INTER_NEAREST) > 0
            if not prior.any():
                continue
            ox0, oy0, ox1, oy1 = obj["box"]
            box = [(ox0 - x0) * s, (oy0 - y0) * s, (ox1 - x0) * s, (oy1 - y0) * s]
            size = max(box[2] - box[0], box[3] - box[1])
            # 1.2%: inside YOLO's slightly fat outline but shallow enough
            # that a hand held out with a phone survives (3% erased it)
            core = cv2.erode(prior.astype(np.uint8), _disk(0.012 * size)) > 0
            sam = _sam_mask(work, box)
            if sam is None or (sam & prior).sum() < 0.5 * prior.sum():
                m = prior  # SAM picked something else in the box: trust YOLO
            else:
                # SAM can wander onto the floor or a neighbour inside the box;
                # keep what is near the YOLO prior, and the prior's core so a
                # SAM hole can never survive
                near = cv2.dilate(prior.astype(np.uint8), _disk(0.04 * size)) > 0
                # YOLO's thin parts (what an opening removes: a hand held
                # out with a phone, a strap) are exactly what SAM tends to
                # drop and what the eroded core no longer covers
                k = _disk(0.012 * size)
                thin = prior & ~(cv2.morphologyEx(prior.astype(np.uint8), cv2.MORPH_OPEN, k) > 0)
                m = (sam & near) | core | thin
            m = binary_fill_holes(m)
            lab, nlab = label(m)
            if nlab > 1:  # crumbs not touching the object itself
                keep = np.unique(lab[core | prior]); keep = keep[keep > 0]
                m = np.isin(lab, keep)
            hard |= m
        back = cv2.resize(hard.astype(np.float32), (cw, ch), interpolation=cv2.INTER_AREA) > 0.5
        hard_all[y0:y1, x0:x1] |= back
    # same crack between neighbouring silhouettes as in fast mode; closed at
    # a couple of px so it cannot become a seam in the trimap
    rc = max(1, round(0.001 * max(H, W)))
    hard_all = cv2.morphologyEx(hard_all.astype(np.uint8), cv2.MORPH_CLOSE, _disk(rc)) > 0
    yolo_all = yolo_union(people, H, W)
    bir = birefnet_groups(rgb, yolo_all)
    fill_enclosed(hard_all, yolo_all, bir)
    log(f"    silhouettes {time.time() - t0:.0f}s")
    if debug is not None:
        debug["hard"] = hard_all.copy()

    alpha = np.zeros((H, W), np.float32)
    for p in people:
        (x0, y0, x1, y1), s, (ww, wh), bx = _window(p, H, W, work_size, max_up)
        cw, ch = x1 - x0, y1 - y0
        work = _resample(rgb[y0:y1, x0:x1], (ww, wh), s)
        hard = cv2.resize(hard_all[y0:y1, x0:x1].astype(np.float32), (ww, wh),
                          interpolation=cv2.INTER_LINEAR) > 0.5
        ph = (bx[3] - bx[1]) * s
        # asymmetric band: the silhouette is SAM-accurate, so only a narrow
        # strip inside is left to ViTMatte (a wide one turns thin parts, a
        # hand, a strap, entirely "unknown" and they come back half see-
        # through); outside it gets room for hair and flyaways
        fg = cv2.erode(hard.astype(np.uint8), _disk(max(2, round(0.005 * ph)))) > 0
        unk = cv2.dilate(hard.astype(np.uint8), _disk(max(3, round(0.012 * ph)))) > 0
        trimap = np.zeros((wh, ww), np.uint8)
        trimap[unk] = 128
        trimap[fg] = 255
        a = _vitmatte_alpha(work, trimap)
        a[fg] = 1.0
        a[~unk] = 0.0
        a = np.clip(a, 0, 1)
        back = cv2.resize(a, (cw, ch), interpolation=cv2.INTER_AREA if s > 1 else cv2.INTER_LINEAR)
        alpha[y0:y1, x0:x1] = np.maximum(alpha[y0:y1, x0:x1], back)
    log(f"    matting {time.time() - t0:.0f}s")
    fill_enclosed(alpha, yolo_all, bir)
    return alpha, people


# --------------------------------------------------------------- output

def _box_blur(x, r):
    return cv2.blur(x, (r, r), borderType=cv2.BORDER_REFLECT)


def estimate_foreground(rgb, alpha):
    """Blur-fusion foreground estimation (Forte & Pitie, 'Approximate fast
    foreground colour estimation', 2021), two passes, r=90 then r=6. Edge
    pixels get the person's colour instead of the person/background mix, so
    the cutout drops onto a different plate without a light or dark rim."""
    I = rgb.astype(np.float32) / 255.0
    a = alpha[..., None].astype(np.float32)
    F, B = I.copy(), I.copy()
    for r in (90, 6):
        ba = _box_blur(a[..., 0], r)[..., None]
        bF = _box_blur(F * a, r) / (ba + 1e-5)
        bB = _box_blur(B * (1 - a), r) / ((1 - ba) + 1e-5)
        F = np.clip(bF + a * (I - a * bF - (1 - a) * bB), 0, 1)
        B = bB
    # where almost no foreground is nearby the estimate has nothing to go on
    # and collapses to black (seen as dark bars at a crop border); keep the
    # pixel as it was there
    F = np.where(ba < 0.05, I, F)
    out = np.where(a >= 0.999, I, F)
    return (out * 255 + 0.5).astype(np.uint8)


def write_outputs(rgb, alpha, out_dir, stem):
    os.makedirs(out_dir, exist_ok=True)
    fg = estimate_foreground(rgb, alpha)
    a8 = (alpha * 255 + 0.5).astype(np.uint8)
    cut = os.path.join(out_dir, f"{stem}_cutout.png")
    msk = os.path.join(out_dir, f"{stem}_mask.png")
    Image.fromarray(np.dstack([fg, a8]), "RGBA").save(cut)
    Image.fromarray(a8, "L").save(msk)
    return cut, msk
