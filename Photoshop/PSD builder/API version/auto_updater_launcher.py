from __future__ import annotations

import re
import subprocess
import sys
from datetime import datetime, timedelta
from pathlib import Path
from typing import Iterable

# ============================================================================
# RECENT BATCH MODE SETTINGS
# ----------------------------------------------------------------------------
# Change this value to control how far back the launcher looks for other scene
# folders to process.
#
# Examples:
#   RECENT_HOURS = 24          -> last 24 hours
#   RECENT_HOURS = 12          -> last 12 hours
#   RECENT_HOURS = 0.0833      -> about last 5 minutes
#   RECENT_HOURS = 0.25        -> last 15 minutes
#
# For a short demo/video, 5 minutes is roughly 0.0833 hours.
# ============================================================================
RECENT_HOURS = 24

IMAGE_EXTENSIONS = {
    ".png", ".jpg", ".jpeg", ".tif", ".tiff",
    ".exr", ".hdr", ".bmp", ".tga"
}

SCRIPT_DIR = Path(__file__).resolve().parent
LOG_FILE = SCRIPT_DIR / "auto_updater_launcher_log.txt"


def log(message: str) -> None:
    line = f"[auto_updater] {message}"
    print(line)
    try:
        with LOG_FILE.open("a", encoding="utf-8") as f:
            f.write(line + "\n")
    except OSError:
        pass


def log_block(title: str, text: str) -> None:
    if not text:
        return
    for line in text.splitlines():
        log(f"{title}: {line}")


def find_psd_updater(script_dir: Path) -> Path:
    candidates = [
        script_dir / "psd_updater.py",
        script_dir / "tools" / "psd_updater.py",
    ]
    for path in candidates:
        if path.exists() and path.is_file():
            return path
    raise FileNotFoundError(
        "Could not find psd_updater.py next to auto_updater_launcher.py or in a tools subfolder."
    )


def has_image_files(folder: Path) -> bool:
    try:
        return any(
            p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
            for p in folder.iterdir()
        )
    except OSError:
        return False


def is_recent(folder: Path, cutoff_hours: float) -> bool:
    cutoff_ts = (datetime.now() - timedelta(hours=cutoff_hours)).timestamp()
    try:
        return folder.stat().st_mtime >= cutoff_ts
    except OSError:
        return False


def resolve_scene_folder(render_output_path: Path) -> Path:
    if render_output_path.exists() and render_output_path.is_dir():
        scene_folder = render_output_path
    else:
        scene_folder = render_output_path.parent
    if not scene_folder.exists() or not scene_folder.is_dir():
        raise FileNotFoundError(f"Scene folder does not exist: {scene_folder}")
    return scene_folder


def normalize_name(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", value.lower())


def strip_version_suffixes(name: str) -> list[str]:
    variants = [name]
    patterns = [
        r"\s+[Vv]\d+$",
        r"\s+version\s*\d+$",
        r"[_-]+[Vv]\d+$",
        r"[_-]+version[_-]*\d+$",
    ]

    changed = True
    current = name
    while changed:
        changed = False
        for pattern in patterns:
            new_value = re.sub(pattern, "", current).strip(" _-")
            if new_value != current and new_value:
                variants.append(new_value)
                current = new_value
                changed = True
    return variants


def build_scene_name_candidates(scene_folder: Path) -> list[str]:
    base_name = scene_folder.name
    raw_candidates = []

    for candidate in [base_name, *strip_version_suffixes(base_name)]:
        if candidate and candidate not in raw_candidates:
            raw_candidates.append(candidate)
        compact = re.sub(r"\s+", "", candidate)
        if compact and compact not in raw_candidates:
            raw_candidates.append(compact)

    normalized_seen = set()
    final_candidates = []
    for candidate in raw_candidates:
        key = normalize_name(candidate)
        if key and key not in normalized_seen:
            normalized_seen.add(key)
            final_candidates.append(candidate)
    return final_candidates


def find_matching_psd_for_folder(scene_folder: Path) -> Path | None:
    parent = scene_folder.parent
    candidates = build_scene_name_candidates(scene_folder)
    log(f"Scene name candidates: {candidates}")

    psd_files = sorted(
        [p for p in parent.iterdir() if p.is_file() and p.suffix.lower() in {'.psd', '.psb'}]
    )
    normalized_candidates = {normalize_name(c) for c in candidates}

    for psd in psd_files:
        if normalize_name(psd.stem) in normalized_candidates:
            return psd
    return None


def collect_target_folders(scene_folder: Path, cutoff_hours: float) -> list[Path]:
    container_folder = scene_folder.parent
    if not container_folder.exists() or not container_folder.is_dir():
        raise FileNotFoundError(f"Container folder does not exist: {container_folder}")

    folders = [p for p in container_folder.iterdir() if p.is_dir()]
    valid_folders = [
        p for p in folders
        if has_image_files(p) and is_recent(p, cutoff_hours)
    ]
    valid_folders.sort(key=lambda p: p.stat().st_mtime, reverse=True)
    return valid_folders


def build_command(psd_updater: Path, folder: Path, psd_path: Path) -> list[str]:
    return [sys.executable, str(psd_updater), str(folder), str(psd_path), "--auto"]


def main(argv: Iterable[str] | None = None) -> int:
    try:
        with LOG_FILE.open("a", encoding="utf-8") as f:
            f.write(f"\n==== {datetime.now().isoformat(timespec='seconds')} ====\n")
    except OSError:
        pass

    argv = list(sys.argv[1:] if argv is None else argv)
    if not argv:
        log("Usage: python auto_updater_launcher.py <renderoutputpath>")
        return 1

    render_output = Path(argv[0]).expanduser().resolve()

    try:
        psd_updater = find_psd_updater(SCRIPT_DIR)
        scene_folder = resolve_scene_folder(render_output)
        target_folders = collect_target_folders(scene_folder, RECENT_HOURS)
    except Exception as exc:
        log(f"Setup error: {exc}")
        return 1

    log(f"Render output input: {render_output}")
    log(f"Scene folder: {scene_folder}")
    log(f"Container folder: {scene_folder.parent}")
    log(f"PSD updater resolved to: {psd_updater}")
    log(f"Scanning sibling scene folders modified in the last {RECENT_HOURS} hours...")

    if not target_folders:
        log("No valid recent scene folders found to process.")
        return 1

    log(f"Found {len(target_folders)} folder(s) to process.")
    failures = 0

    for folder in target_folders:
        log(f"Processing: {folder}")
        psd_path = find_matching_psd_for_folder(folder)

        if psd_path is None:
            failures += 1
            log(f"No matching PSD/PSB found for scene folder: {folder}")
            continue

        log(f"Matched PSD/PSB: {psd_path}")
        cmd = build_command(psd_updater, folder, psd_path)

        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True
        )

        log_block("updater stdout", result.stdout)
        log_block("updater stderr", result.stderr)

        if result.returncode != 0:
            failures += 1
            log(f"Updater failed for: {folder}")
            log(f"Updater exit code: {result.returncode}")
        else:
            log(f"Finished: {folder}")

    if failures:
        log(f"Done with {failures} failure(s).")
        return 1

    log("Done. All folders processed successfully.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
