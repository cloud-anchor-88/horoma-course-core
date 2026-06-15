import argparse
import sys
from pathlib import Path
from datetime import datetime

AUTO_MODE = False


def maybe_pause(message="\nPress Enter to close..."):
    if not AUTO_MODE:
        input(message)


def missing_package(package_name, install_name):
    print(f"Missing package: {package_name}")
    print(f"Install with: python -m pip install {install_name}")
    maybe_pause()
    sys.exit(1)


try:
    import yaml
except ModuleNotFoundError:
    missing_package("PyYAML", "pyyaml")

try:
    import numpy as np
except ModuleNotFoundError:
    missing_package("numpy", "numpy")

try:
    from PIL import Image
except ModuleNotFoundError:
    missing_package("Pillow", "pillow")

try:
    import tifffile
except ModuleNotFoundError:
    missing_package("tifffile", "tifffile")

try:
    import photoshopapi as psapi
except ModuleNotFoundError:
    missing_package("PhotoshopAPI", "PhotoshopAPI")


SCRIPT_DIR = Path(__file__).resolve().parent
CONFIG_FILE = SCRIPT_DIR / "config.yaml"
ARCHIVE_GROUP_NAME = "ARCHIVE"


def fail(message):
    print("\n" + "=" * 80)
    print("ERROR")
    print("=" * 80)
    print(message)
    print("=" * 80 + "\n")
    maybe_pause()
    sys.exit(1)


def warn(message):
    print(f"WARNING: {message}")


def info(message):
    print(message)


def load_config(path: Path):
    if not path.exists():
        fail(f"Config file not found:\n{path}")
    try:
        with open(path, "r", encoding="utf-8") as f:
            return yaml.safe_load(f)
    except yaml.YAMLError as e:
        fail(f"Invalid YAML:\n{e}")


def validate_input_folder(folder: Path):
    if not folder.exists():
        fail(f"Input folder does not exist:\n{folder}")
    if not folder.is_dir():
        fail(f"Input path is not a folder:\n{folder}")


def validate_psd_path(path: Path):
    if not path.exists():
        fail(f"PSD/PSB file does not exist:\n{path}")
    if not path.is_file():
        fail(f"PSD/PSB path is not a file:\n{path}")
    if path.suffix.lower() not in {".psd", ".psb"}:
        fail(f"Input document must be a .psd or .psb file:\n{path}")


def list_supported_files(folder: Path, extensions):
    extset = set(e.lower() for e in extensions)
    files = sorted([p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in extset])
    if not files:
        fail(f"No supported image files found in:\n{folder}")
    return files


def normalize_to_hwc(arr):
    arr = np.asarray(arr)
    if arr.ndim == 2:
        arr = np.stack([arr, arr, arr], axis=-1)
    if arr.ndim != 3:
        fail(f"Unsupported image shape: {arr.shape}")
    if arr.shape[0] in (3, 4) and arr.shape[-1] not in (3, 4):
        arr = np.transpose(arr, (1, 2, 0))
    if arr.shape[-1] == 4:
        arr = arr[:, :, :3]
    if arr.shape[-1] != 3:
        fail(f"Unsupported channel count after normalization: {arr.shape}")
    return arr


def read_image_any_bitdepth(image_path: Path):
    suffix = image_path.suffix.lower()
    if suffix in {".tif", ".tiff"}:
        arr = tifffile.imread(str(image_path))
        arr = normalize_to_hwc(arr)
        if arr.dtype == np.uint8:
            bit_depth = 8
        elif arr.dtype == np.uint16:
            bit_depth = 16
        elif np.issubdtype(arr.dtype, np.floating):
            fail(
                f"32-bit/float TIFF is not supported yet:\n{image_path}\n\n"
                "For now, use 8-bit or 16-bit files only."
            )
        else:
            fail(f"Unsupported TIFF dtype for file:\n{image_path}\nFound dtype: {arr.dtype}")
        return arr, bit_depth

    img = Image.open(image_path).convert("RGB")
    arr = np.array(img, dtype=np.uint8)
    arr = normalize_to_hwc(arr)
    return arr, 8


def load_rgb_stack(image_path: Path, target_bit_depth: int):
    arr, source_bit_depth = read_image_any_bitdepth(image_path)
    if source_bit_depth != target_bit_depth:
        fail(
            f"Mixed bit depths are not supported in one PSD update.\n\n"
            f"File: {image_path.name}\n"
            f"Detected: {source_bit_depth}-bit\n"
            f"Expected: {target_bit_depth}-bit"
        )

    height, width = arr.shape[:2]
    if target_bit_depth == 8:
        arr = arr.astype(np.uint8, copy=False)
        stacked = np.zeros((3, height, width), dtype=np.uint8)
    elif target_bit_depth == 16:
        arr = arr.astype(np.uint16, copy=False)
        stacked = np.zeros((3, height, width), dtype=np.uint16)
    else:
        fail(f"Unsupported target bit depth: {target_bit_depth}")

    stacked[0] = arr[:, :, 0]
    stacked[1] = arr[:, :, 1]
    stacked[2] = arr[:, :, 2]
    return width, height, np.ascontiguousarray(stacked)


def load_grayscale_mask(image_path: Path, target_bit_depth: int):
    arr, source_bit_depth = read_image_any_bitdepth(image_path)
    if source_bit_depth != target_bit_depth:
        fail(
            f"Mask file bit depth does not match document bit depth.\n\n"
            f"File: {image_path.name}\n"
            f"Detected: {source_bit_depth}-bit\n"
            f"Expected: {target_bit_depth}-bit"
        )

    gray = (0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2])
    if target_bit_depth == 8:
        gray = gray.astype(np.uint8)
    elif target_bit_depth == 16:
        gray = gray.astype(np.uint16)
    else:
        fail(f"Unsupported target bit depth for mask: {target_bit_depth}")
    return np.ascontiguousarray(gray)


def make_rgb_stack(width, height, r, g, b, bit_depth):
    dtype = np.uint8 if bit_depth == 8 else np.uint16
    arr = np.zeros((3, height, width), dtype=dtype)
    arr[0, :, :] = r
    arr[1, :, :] = g
    arr[2, :, :] = b
    return np.ascontiguousarray(arr)


def make_solid_rgb_stack(width, height, rgb, bit_depth):
    if bit_depth == 8:
        color = rgb
    elif bit_depth == 16:
        color = [v * 257 for v in rgb]
    else:
        fail(f"Unsupported bit depth for solid color layer: {bit_depth}")
    return make_rgb_stack(width, height, color[0], color[1], color[2], bit_depth)


def enum_blend_mode(name):
    if not hasattr(psapi, "enum") or not hasattr(psapi.enum, "BlendMode"):
        return None
    candidates = [name, name.lower(), name.upper(), name.capitalize()]
    for candidate in candidates:
        if hasattr(psapi.enum.BlendMode, candidate):
            return getattr(psapi.enum.BlendMode, candidate)
    return None


def set_blend_mode(layer, blend_name):
    mode = enum_blend_mode(blend_name)
    if mode is None:
        warn(f"Blend mode '{blend_name}' not found. Using normal.")
        mode = enum_blend_mode("normal")
    if mode is not None:
        try:
            layer.blend_mode = mode
        except Exception:
            try:
                layer.blendmode = mode
            except Exception:
                warn(f"Could not set blend mode '{blend_name}' on '{getattr(layer, 'name', 'Unnamed')}'.")


def set_group_state(group, visible=None, collapsed=None):
    if visible is not None:
        for attr in ("is_visible", "isvisible"):
            try:
                setattr(group, attr, bool(visible))
                break
            except Exception:
                continue
    if collapsed is not None:
        for attr in ("is_collapsed", "iscollapsed"):
            try:
                setattr(group, attr, bool(collapsed))
                break
            except Exception:
                continue


def finalize_group_properties(group, visible=None, collapsed=None):
    for attr in ("opacity", "fill"):
        try:
            setattr(group, attr, 1.0)
        except Exception:
            pass
    set_group_state(group, visible=visible, collapsed=collapsed)


def finalize_layer_properties(layer, canvas_w, canvas_h, opacity=1.0, fill=1.0, blend_name="normal"):
    for attr, value in (("center_x", canvas_w / 2), ("centerx", canvas_w / 2), ("center_y", canvas_h / 2), ("centery", canvas_h / 2)):
        try:
            setattr(layer, attr, value)
        except Exception:
            pass
    for attr, value in (("opacity", opacity), ("fill", fill)):
        try:
            setattr(layer, attr, value)
        except Exception:
            pass
    set_blend_mode(layer, blend_name)


def get_document_dimensions(document):
    width = getattr(document, "width", None)
    height = getattr(document, "height", None)
    if width is None:
        width = getattr(document, "document_width", None)
    if height is None:
        height = getattr(document, "document_height", None)
    if width is None or height is None:
        fail("Could not determine document dimensions from PhotoshopAPI document.")
    return int(width), int(height)


def get_document_bit_depth(files):
    depths = []
    for f in files:
        _, bit_depth = read_image_any_bitdepth(f)
        depths.append((f, bit_depth))
    unique_depths = sorted(set(depth for _, depth in depths))
    if len(unique_depths) != 1:
        details = "\n".join([f" - {f.name}: {depth}-bit" for f, depth in depths])
        fail(
            "Mixed bit depths detected in the input folder.\n\n"
            "Please use only one bit depth per update.\n\n"
            f"{details}"
        )
    return unique_depths[0]


def get_image_group_classes(bit_depth):
    if bit_depth == 8:
        return psapi.ImageLayer_8bit, psapi.GroupLayer_8bit
    if bit_depth == 16:
        return psapi.ImageLayer_16bit, psapi.GroupLayer_16bit
    fail(f"Unsupported document bit depth: {bit_depth}")


def make_group(group_layer_class, name, visible=None, collapsed=None):
    group = group_layer_class(name)
    finalize_group_properties(group, visible=visible, collapsed=collapsed)
    return group


def iter_children(parent):
    for attr in ("layers", "children"):
        children = getattr(parent, attr, None)
        if children is not None:
            try:
                return list(children)
            except Exception:
                pass
    return []


def get_name(obj):
    return getattr(obj, "name", "")


def is_group(obj):
    cls = obj.__class__.__name__.lower()
    return "group" in cls


def add_child(document, parent, child):
    if hasattr(parent, "add_layer"):
        parent.add_layer(document, child)
        return
    fail(f"Could not add child '{get_name(child)}' into '{get_name(parent)}'.")


def set_name(obj, new_name):
    try:
        obj.name = new_name
        return True
    except Exception:
        return False


def find_child_by_name(parent, name):
    for child in iter_children(parent):
        if get_name(child) == name:
            return child
    return None


def ensure_local_archive_group(document, parent_group, group_layer_class):
    archive = find_child_by_name(parent_group, ARCHIVE_GROUP_NAME)
    if archive is not None and is_group(archive):
        finalize_group_properties(archive, visible=False, collapsed=True)
        return archive
    archive = make_group(group_layer_class, ARCHIVE_GROUP_NAME, visible=False, collapsed=True)
    add_child(document, parent_group, archive)
    finalize_group_properties(archive, visible=False, collapsed=True)
    return archive


def ensure_local_archive_batch(document, archive_group, group_layer_class, timestamp_label):
    batch_name = timestamp_label
    batch = find_child_by_name(archive_group, batch_name)
    if batch is not None and is_group(batch):
        finalize_group_properties(batch, visible=False, collapsed=True)
        return batch
    batch = make_group(group_layer_class, batch_name, visible=False, collapsed=True)
    add_child(document, archive_group, batch)
    finalize_group_properties(batch, visible=False, collapsed=True)
    return batch


def move_child(document, old_parent, child, new_parent):
    if hasattr(old_parent, "move_layer"):
        try:
            old_parent.move_layer(document, child, new_parent)
            return True
        except Exception:
            pass
    if hasattr(child, "move"):
        for args in ((document, new_parent), (new_parent,),):
            try:
                child.move(*args)
                return True
            except Exception:
                pass
    if hasattr(old_parent, "remove_layer") and hasattr(new_parent, "add_layer"):
        try:
            old_parent.remove_layer(child)
            new_parent.add_layer(document, child)
            return True
        except Exception:
            pass
    return False


def managed_item_names(group_def):
    result = []
    for item in group_def.get("items", []) or []:
        if "pass_copy" in item:
            result.append(item["pass_copy"]["name"])
        elif "solid" in item:
            result.append(item["solid"]["name"])
        elif "imported_stack" in item:
            result.append("__IMPORTED_STACK__")
    return result


def preserve_item_names(group_def):
    result = []
    for item in group_def.get("items", []) or []:
        if "group" in item:
            result.append(item["group"])
    return result


def apply_group_mask(group, mask_array):
    for attr in ("mask", "layer_mask"):
        try:
            setattr(group, attr, mask_array)
            return True
        except Exception:
            continue
    warn(f"Could not assign mask to group '{get_name(group)}'.")
    return False


def add_image_layer_to_group(document, image_layer_class, parent_group, image_path, canvas_w, canvas_h, target_bit_depth, layer_name=None, blend_name="normal", opacity=1.0, fill=1.0):
    width, height, img_data = load_rgb_stack(image_path, target_bit_depth)
    layer = image_layer_class(img_data, layer_name or image_path.name, width=width, height=height)
    add_child(document, parent_group, layer)
    finalize_layer_properties(layer, canvas_w, canvas_h, opacity=opacity, fill=fill, blend_name=blend_name)
    return layer


def add_solid_layer_to_group(document, image_layer_class, parent_group, layer_name, canvas_w, canvas_h, rgb, bit_depth, blend_name="normal", opacity=1.0, fill=1.0):
    img_data = make_solid_rgb_stack(canvas_w, canvas_h, rgb, bit_depth)
    layer = image_layer_class(img_data, layer_name, width=canvas_w, height=canvas_h)
    add_child(document, parent_group, layer)
    finalize_layer_properties(layer, canvas_w, canvas_h, opacity=opacity, fill=fill, blend_name=blend_name)
    return layer


def try_enable_clipping_mask(layer):
    for attr_name in ("clipping", "grouped", "is_clipping_mask", "clipped"):
        try:
            setattr(layer, attr_name, True)
            return True
        except Exception:
            pass
    return False


def matches_pass(filename, keywords, exclude_keywords=None):
    name = filename.lower()
    if exclude_keywords:
        for ex in exclude_keywords:
            if ex.lower() in name:
                return False
    for keyword in keywords:
        if keyword.lower() in name:
            return True
    return False


def find_first_pass_file(files, keywords, exclude_keywords=None):
    for f in files:
        if matches_pass(f.name, keywords, exclude_keywords):
            return f
    return None


def resolve_pass_files(files, config):
    result = {}
    passes = config.get("passes", {})
    excludes = config.get("exclude", {})
    for alias, keywords in passes.items():
        exclude_keywords = excludes.get(alias, [])
        result[alias] = find_first_pass_file(files, keywords, exclude_keywords)
    return result


def build_mask(mask_name, config, pass_files, canvas_w, canvas_h, bit_depth):
    mask_def = config["masks"][mask_name]
    if mask_def.get("type") == "white":
        dtype = np.uint8 if bit_depth == 8 else np.uint16
        max_val = 255 if bit_depth == 8 else 65535
        return np.ascontiguousarray(np.full((canvas_h, canvas_w), max_val, dtype=dtype))
    if "from_pass" in mask_def:
        alias = mask_def["from_pass"]
        src = pass_files.get(alias)
        if src is None:
            fail(f"Mask '{mask_name}' needs pass '{alias}', but no matching file was found.")
        return load_grayscale_mask(src, bit_depth)
    fail(f"Unsupported mask definition: {mask_name}")


def build_imported_stack(document, image_layer_class, group_layer_class, parent_group, stack_def, files, pass_files, config, canvas_w, canvas_h, bit_depth, stack_name_override=None):
    stack_name = stack_name_override or stack_def.get("name", "__TIMESTAMP__")
    if stack_name == "__TIMESTAMP__":
        stack_name = datetime.now().strftime("%a %b %d %Y %H.%M.%S")
    stack_group = make_group(group_layer_class, stack_name, visible=True, collapsed=False)
    add_child(document, parent_group, stack_group)
    finalize_group_properties(stack_group, visible=True, collapsed=False)

    beauty_first = bool(stack_def.get("beauty_first", False))
    ordered_files = list(files)
    if beauty_first:
        beauty_file = pass_files.get("beauty")
        if beauty_file is not None:
            ordered_files = [beauty_file] + [f for f in files if f != beauty_file]

    for file_path in ordered_files:
        add_image_layer_to_group(document, image_layer_class, stack_group, file_path, canvas_w, canvas_h, bit_depth)

    if "mask" in stack_def:
        mask_array = build_mask(stack_def["mask"], config, pass_files, canvas_w, canvas_h, bit_depth)
        apply_group_mask(stack_group, mask_array)
    return stack_group


def is_archive_batch_group(obj):
    return is_group(obj) and get_name(obj) not in {"", ARCHIVE_GROUP_NAME}


def find_imported_stack_children(parent_group, preserve_names):
    results = []
    archive_group = find_child_by_name(parent_group, ARCHIVE_GROUP_NAME)
    for child in iter_children(parent_group):
        name = get_name(child)
        if name in preserve_names:
            continue
        if name == ARCHIVE_GROUP_NAME:
            continue
        if child is archive_group:
            continue
        if is_group(child):
            results.append(child)
    return results


def archive_children_by_move(document, parent_group, children_to_archive, group_layer_class, timestamp_suffix, timestamp_label):
    if not children_to_archive:
        return
    archive_group = ensure_local_archive_group(document, parent_group, group_layer_class)
    batch_group = ensure_local_archive_batch(document, archive_group, group_layer_class, timestamp_label)
    moved_count = 0

    for child in children_to_archive:
        original_name = get_name(child)
        renamed = set_name(child, f"{original_name}__{timestamp_suffix}")
        if not renamed:
            warn(f"Could not rename archived item '{original_name}' before moving it into local archive.")
        moved = move_child(document, parent_group, child, batch_group)
        if not moved:
            warn(f"Could not move '{original_name}' into local archive for '{get_name(parent_group)}'.")
            continue
        moved_count += 1

    if moved_count != len(children_to_archive):
        fail(
            f"Archive move failed in group '{get_name(parent_group)}'.\n"
            "The updater stopped to avoid deleting or replacing layers without archiving them first."
        )


def rebuild_managed_content(document, image_layer_class, group_layer_class, parent_group, group_def, files, pass_files, config, canvas_w, canvas_h, bit_depth):
    for item in group_def.get("items", []) or []:
        if "group" in item:
            continue
        if "solid" in item:
            s = item["solid"]
            add_solid_layer_to_group(document, image_layer_class, parent_group, s["name"], canvas_w, canvas_h, s["color"], bit_depth=bit_depth, blend_name=s.get("blend", "normal"), opacity=s.get("opacity", 1.0), fill=s.get("fill", 1.0))
        elif "pass_copy" in item:
            p = item["pass_copy"]
            src = pass_files.get(p["pass"])
            if src is None:
                warn(f"Pass '{p['pass']}' not found for layer '{p['name']}', skipped.")
                continue
            layer = add_image_layer_to_group(document, image_layer_class, parent_group, src, canvas_w, canvas_h, bit_depth, layer_name=p["name"], blend_name=p.get("blend", "normal"), opacity=p.get("opacity", 1.0), fill=p.get("fill", 1.0))
            if p.get("clipped", False):
                if not try_enable_clipping_mask(layer):
                    warn(f"Could not enable clipping mask for '{p['name']}'.")
        elif "imported_stack" in item:
            build_imported_stack(document, image_layer_class, group_layer_class, parent_group, item["imported_stack"], files, pass_files, config, canvas_w, canvas_h, bit_depth)
        else:
            warn(f"Unknown item type in group '{get_name(parent_group)}'.")


def update_group(document, image_layer_class, group_layer_class, parent_group, group_def, files, pass_files, config, canvas_w, canvas_h, bit_depth, timestamp_suffix, timestamp_label):
    preserve_names = set(preserve_item_names(group_def))
    managed_names = set(managed_item_names(group_def))
    children_to_archive = []

    for child in iter_children(parent_group):
        name = get_name(child)
        if name in preserve_names:
            continue
        if name == ARCHIVE_GROUP_NAME:
            continue
        if name in managed_names:
            children_to_archive.append(child)

    if "__IMPORTED_STACK__" in managed_names:
        for child in find_imported_stack_children(parent_group, preserve_names):
            children_to_archive.append(child)

    unique = []
    seen = set()
    for child in children_to_archive:
        ident = id(child)
        if ident not in seen:
            seen.add(ident)
            unique.append(child)

    archive_children_by_move(document, parent_group, unique, group_layer_class, timestamp_suffix, timestamp_label)
    rebuild_managed_content(document, image_layer_class, group_layer_class, parent_group, group_def, files, pass_files, config, canvas_w, canvas_h, bit_depth)

    if "mask" in group_def:
        mask_array = build_mask(group_def["mask"], config, pass_files, canvas_w, canvas_h, bit_depth)
        apply_group_mask(parent_group, mask_array)


def open_document(psd_path: Path):
    open_candidates = [getattr(psapi, "LayeredFile", None), getattr(psapi, "PhotoshopFile", None)]
    for cls in open_candidates:
        if cls is None:
            continue
        for method_name in ("read", "open"):
            method = getattr(cls, method_name, None)
            if method is None:
                continue
            try:
                return method(str(psd_path))
            except Exception:
                pass
    for fn_name in ("read", "open"):
        fn = getattr(psapi, fn_name, None)
        if fn is None:
            continue
        try:
            return fn(str(psd_path))
        except Exception:
            pass
    fail(
        "Could not open the PSD/PSB with the installed PhotoshopAPI build.\n"
        "If this fails immediately, tell me the exact package/version and I'll adapt the loader."
    )


def write_document(document, output_path: Path):
    if hasattr(document, "write"):
        document.write(str(output_path))
        return
    fail("Could not write document with the installed PhotoshopAPI build.")


def build_group_def_map(config):
    return {group_def["name"]: group_def for group_def in config.get("groups", [])}


def update_psd_from_folder(input_folder: Path, psd_path: Path, output_path: Path | None = None):
    config = load_config(CONFIG_FILE)
    validate_input_folder(input_folder)
    validate_psd_path(psd_path)

    files = list_supported_files(input_folder, config["extensions"])
    bit_depth = get_document_bit_depth(files)
    image_layer_class, group_layer_class = get_image_group_classes(bit_depth)
    pass_files = resolve_pass_files(files, config)
    document = open_document(psd_path)
    canvas_w, canvas_h = get_document_dimensions(document)

    timestamp_suffix = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    timestamp_label = datetime.now().strftime("%a %b %d %Y %H.%M.%S")
    group_def_map = build_group_def_map(config)

    info(f"Updating PSD in place: {psd_path}")

    for group_name, group_def in group_def_map.items():
        parent_group = find_child_by_name(document, group_name)
        if parent_group is None:
            warn(f"Managed group '{group_name}' was not found in the PSD. Skipped.")
            continue
        if not is_group(parent_group):
            warn(f"Managed target '{group_name}' exists but is not a group. Skipped.")
            continue
        has_items = bool(group_def.get("items"))
        has_mask = "mask" in group_def
        if not has_items and not has_mask:
            continue
        info(f"Updating group: {group_name}")
        update_group(document, image_layer_class, group_layer_class, parent_group, group_def, files, pass_files, config, canvas_w, canvas_h, bit_depth, timestamp_suffix, timestamp_label)

    if output_path is None:
        output_path = psd_path
    else:
        output_path = Path(output_path)
    write_document(document, output_path)
    return output_path


def parse_args():
    parser = argparse.ArgumentParser(description="Update an existing PSD/PSB from one input pass folder.")
    parser.add_argument("input_folder", help="Folder containing the render passes to process.")
    parser.add_argument("psd_path", help="Existing PSD/PSB file to update.")
    parser.add_argument("output_path", nargs="?", default=None, help="Optional output PSD/PSB path.")
    parser.add_argument("--auto", action="store_true", help="Run without interactive pause prompts.")
    return parser.parse_args()


def main():
    global AUTO_MODE
    args = parse_args()
    AUTO_MODE = args.auto
    input_folder = Path(args.input_folder)
    psd_path = Path(args.psd_path)
    output_path = Path(args.output_path) if args.output_path else None
    result = update_psd_from_folder(input_folder, psd_path, output_path)
    print("\nDone.")
    print("Updated PSD/PSB written to:", result)
    maybe_pause()


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        fail(f"Unexpected error:\n{type(e).__name__}: {e}")
