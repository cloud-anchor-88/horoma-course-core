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
VISIBLE_ROOT_GROUP = "BASE RENDER ELEMENTS"
MAX_PSD_DIMENSION = 30000
MAX_PSD_PIXELS = 900000000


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


def list_supported_files(folder: Path, extensions):
    extset = set(e.lower() for e in extensions)
    files = sorted([p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in extset])
    if not files:
        fail(f"No supported image files found in:\n{folder}")
    return files


def derive_output_path(input_folder: Path, canvas_w: int, canvas_h: int):
    parent = input_folder.parent
    stem = input_folder.name
    use_psb = (
        canvas_w > MAX_PSD_DIMENSION
        or canvas_h > MAX_PSD_DIMENSION
        or (canvas_w * canvas_h) > MAX_PSD_PIXELS
    )
    suffix = ".psb" if use_psb else ".psd"
    return parent / f"{stem}{suffix}"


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
            f"Mixed bit depths are not supported in one PSD build.\n\n"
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

    gray = (
        0.299 * arr[:, :, 0] +
        0.587 * arr[:, :, 1] +
        0.114 * arr[:, :, 2]
    )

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


def get_bitdepth_classes(bit_depth):
    if bit_depth == 8:
        return psapi.LayeredFile_8bit, psapi.ImageLayer_8bit, psapi.GroupLayer_8bit
    if bit_depth == 16:
        return psapi.LayeredFile_16bit, psapi.ImageLayer_16bit, psapi.GroupLayer_16bit
    fail(f"Unsupported document bit depth: {bit_depth}")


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
        layer.blend_mode = mode


def set_group_state(group, visible=None, collapsed=None):
    if visible is not None:
        try:
            group.is_visible = bool(visible)
        except Exception:
            warn(f"Could not set is_visible on group '{getattr(group, 'name', 'Unnamed Group')}'.")
    if collapsed is not None:
        try:
            group.is_collapsed = bool(collapsed)
        except Exception:
            warn(f"Could not set is_collapsed on group '{getattr(group, 'name', 'Unnamed Group')}'.")


def finalize_group_properties(group, visible=None, collapsed=None):
    try:
        group.opacity = 1.0
    except Exception:
        pass
    try:
        group.fill = 1.0
    except Exception:
        pass
    set_group_state(group, visible=visible, collapsed=collapsed)


def finalize_layer_properties(layer, canvas_w, canvas_h, opacity=1.0, fill=1.0, blend_name="normal"):
    layer.center_x = canvas_w / 2
    layer.center_y = canvas_h / 2
    layer.opacity = opacity
    layer.fill = fill
    set_blend_mode(layer, blend_name)


def make_group(group_layer_class, name, visible=None, collapsed=None):
    group = group_layer_class(name)
    finalize_group_properties(group, visible=visible, collapsed=collapsed)
    return group


def add_image_layer_to_group(document, image_layer_class, parent_group, image_path, canvas_w, canvas_h,
                             target_bit_depth, layer_name=None, blend_name="normal", opacity=1.0, fill=1.0):
    width, height, img_data = load_rgb_stack(image_path, target_bit_depth)
    layer = image_layer_class(img_data, layer_name or image_path.name, width=width, height=height)
    parent_group.add_layer(document, layer)
    finalize_layer_properties(layer, canvas_w, canvas_h, opacity=opacity, fill=fill, blend_name=blend_name)
    return layer


def add_solid_layer_to_group(document, image_layer_class, parent_group, layer_name, canvas_w, canvas_h, rgb,
                             bit_depth, blend_name="normal", opacity=1.0, fill=1.0):
    img_data = make_solid_rgb_stack(canvas_w, canvas_h, rgb, bit_depth)
    layer = image_layer_class(img_data, layer_name, width=canvas_w, height=canvas_h)
    parent_group.add_layer(document, layer)
    finalize_layer_properties(layer, canvas_w, canvas_h, opacity=opacity, fill=fill, blend_name=blend_name)
    return layer


def try_enable_clipping_mask(layer):
    for attr_name in ["clipping", "grouped", "is_clipping_mask", "clipped"]:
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


def detect_document_bit_depth(files):
    depths = []
    for f in files:
        _, bit_depth = read_image_any_bitdepth(f)
        depths.append((f, bit_depth))

    unique_depths = sorted(set(depth for _, depth in depths))
    if len(unique_depths) != 1:
        details = "\n".join([f" - {f.name}: {depth}-bit" for f, depth in depths])
        fail(
            "Mixed bit depths detected in the input folder.\n\n"
            "Please use only one bit depth per build.\n\n"
            f"{details}"
        )

    return unique_depths[0]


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


def build_imported_stack(document, image_layer_class, group_layer_class, parent_group, stack_def, files, pass_files,
                         config, canvas_w, canvas_h, bit_depth):
    stack_name = stack_def.get("name", "__TIMESTAMP__")
    if stack_name == "__TIMESTAMP__":
        stack_name = datetime.now().strftime("%a %b %d %Y %H.%M.%S")

    stack_group = make_group(group_layer_class, stack_name, visible=True, collapsed=False)
    parent_group.add_layer(document, stack_group)
    finalize_group_properties(stack_group, visible=True, collapsed=False)

    beauty_first = bool(stack_def.get("beauty_first", False))
    ordered_files = list(files)

    if beauty_first:
        beauty_file = pass_files.get("beauty")
        if beauty_file is not None:
            ordered_files = [beauty_file] + [f for f in files if f != beauty_file]

    for file_path in ordered_files:
        add_image_layer_to_group(
            document, image_layer_class, stack_group, file_path, canvas_w, canvas_h,
            bit_depth
        )

    if "mask" in stack_def:
        mask_array = build_mask(stack_def["mask"], config, pass_files, canvas_w, canvas_h, bit_depth)
        stack_group.mask = mask_array

    return stack_group


def build_items(document, image_layer_class, group_layer_class, parent_group, items, files, pass_files,
                config, canvas_w, canvas_h, bit_depth):
    built_groups = []

    for item in items or []:
        if "group" in item:
            subgroup = make_group(group_layer_class, item["group"], visible=False, collapsed=True)
            parent_group.add_layer(document, subgroup)
            finalize_group_properties(subgroup, visible=False, collapsed=True)
            built_groups.append(subgroup)

        elif "solid" in item:
            s = item["solid"]
            add_solid_layer_to_group(
                document, image_layer_class, parent_group, s["name"], canvas_w, canvas_h, s["color"],
                bit_depth=bit_depth,
                blend_name=s.get("blend", "normal"),
                opacity=s.get("opacity", 1.0),
                fill=s.get("fill", 1.0)
            )

        elif "pass_copy" in item:
            p = item["pass_copy"]
            src = pass_files.get(p["pass"])
            if src is None:
                warn(f"Pass '{p['pass']}' not found for layer '{p['name']}', skipped.")
                continue

            layer = add_image_layer_to_group(
                document, image_layer_class, parent_group, src, canvas_w, canvas_h,
                bit_depth,
                layer_name=p["name"],
                blend_name=p.get("blend", "normal"),
                opacity=p.get("opacity", 1.0),
                fill=p.get("fill", 1.0)
            )

            if p.get("clipped", False):
                if not try_enable_clipping_mask(layer):
                    warn(f"Could not enable clipping mask for '{p['name']}'.")

        elif "imported_stack" in item:
            build_imported_stack(
                document, image_layer_class, group_layer_class, parent_group, item["imported_stack"], files, pass_files,
                config, canvas_w, canvas_h, bit_depth
            )

        else:
            warn(f"Unknown item type in group '{getattr(parent_group, 'name', 'Unknown')}'.")

    return built_groups


def build_structure(document, image_layer_class, group_layer_class, config, files, pass_files, canvas_w, canvas_h, bit_depth):
    group_map = {}
    extra_groups = []

    for group_def in config.get("groups", []):
        name = group_def["name"]
        is_main_visible = (name == VISIBLE_ROOT_GROUP)
        group = make_group(
            group_layer_class,
            name,
            visible=is_main_visible,
            collapsed=not is_main_visible
        )
        document.add_layer(group)
        finalize_group_properties(
            group,
            visible=is_main_visible,
            collapsed=not is_main_visible
        )
        group_map[name] = group

        if "mask" in group_def:
            group.mask = build_mask(group_def["mask"], config, pass_files, canvas_w, canvas_h, bit_depth)

        built = build_items(
            document, image_layer_class, group_layer_class, group, group_def.get("items", []),
            files, pass_files, config, canvas_w, canvas_h, bit_depth
        )
        extra_groups.extend(built)

    return group_map, extra_groups


def build_psd_from_folder(input_folder: Path, output_path: Path | None = None):
    config = load_config(CONFIG_FILE)
    extensions = config["extensions"]

    validate_input_folder(input_folder)
    files = list_supported_files(input_folder, extensions)

    print("Python executable:", sys.executable)
    print("Input folder:", input_folder)
    print("Supported image files found:", len(files))

    bit_depth = detect_document_bit_depth(files)
    print("Detected document bit depth:", bit_depth)

    first_width, first_height, _ = load_rgb_stack(files[0], bit_depth)

    if output_path is None:
        output_path = derive_output_path(input_folder, first_width, first_height)
    else:
        output_path = Path(output_path)

    layered_file_class, image_layer_class, group_layer_class = get_bitdepth_classes(bit_depth)

    document = layered_file_class(
        psapi.enum.ColorMode.rgb,
        first_width,
        first_height
    )

    pass_files = resolve_pass_files(files, config)

    group_map, extra_groups = build_structure(
        document, image_layer_class, group_layer_class, config, files, pass_files, first_width, first_height, bit_depth
    )

    for name, group in group_map.items():
        is_main_visible = (name == VISIBLE_ROOT_GROUP)
        finalize_group_properties(
            group,
            visible=is_main_visible,
            collapsed=not is_main_visible
        )

    for group in extra_groups:
        group_name = getattr(group, "name", "")
        is_stack_group = bool(group_name) and any(char.isdigit() for char in group_name) and ":" not in group_name
        if is_stack_group:
            finalize_group_properties(group, visible=True, collapsed=False)
        else:
            finalize_group_properties(group, visible=False, collapsed=True)

    if VISIBLE_ROOT_GROUP not in group_map:
        warn(f"Visible root group '{VISIBLE_ROOT_GROUP}' was not found in YAML.")

    output_path.parent.mkdir(parents=True, exist_ok=True)

    print("Writing PSD/PSB...")
    print("Output path:", output_path)
    document.write(str(output_path))

    return output_path


def parse_args():
    parser = argparse.ArgumentParser(description="Build one PSD/PSB from one input folder.")
    parser.add_argument("input_folder", help="Folder containing the render passes to process.")
    parser.add_argument("output_path", nargs="?", default=None, help="Optional output PSD/PSB path.")
    parser.add_argument("--auto", action="store_true", help="Run without interactive pause prompts.")
    return parser.parse_args()


def main():
    global AUTO_MODE

    args = parse_args()
    AUTO_MODE = args.auto

    input_folder = Path(args.input_folder)
    output_path = Path(args.output_path) if args.output_path else None

    result = build_psd_from_folder(input_folder, output_path)

    print("\nDone.")
    print("PSD/PSB written to:", result)
    maybe_pause()


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        fail(f"Unexpected error:\n{type(e).__name__}: {e}")