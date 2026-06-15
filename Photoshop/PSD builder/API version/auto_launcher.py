from __future__ import annotations

import subprocess
import sys
from datetime import datetime, timedelta
from pathlib import Path
from typing import Iterable

RECENT_HOURS = 24

IMAGE_EXTENSIONS = {
    ".png", ".jpg", ".jpeg", ".tif", ".tiff",
    ".exr", ".hdr", ".bmp", ".tga"
}

SCRIPT_DIR = Path(__file__).resolve().parent
LOG_FILE = SCRIPT_DIR / "auto_launcher_log.txt"


def log(message: str) -> None:
    line = f"[auto_launcher] {message}"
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


def find_psd_builder(script_dir: Path) -> Path:
    candidates = [
        script_dir / "psd_builder.py",
        script_dir / "tools" / "psd_builder.py",
    ]

    for path in candidates:
        if path.exists() and path.is_file():
            return path

    raise FileNotFoundError(
        "Could not find psd_builder.py next to auto_launcher.py "
        "or in a tools subfolder."
    )


def has_image_files(folder: Path) -> bool:
    try:
        return any(
            p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
            for p in folder.iterdir()
        )
    except OSError:
        return False


def is_recent(folder: Path, cutoff_hours: int) -> bool:
    cutoff_ts = (datetime.now() - timedelta(hours=cutoff_hours)).timestamp()
    try:
        return folder.stat().st_mtime >= cutoff_ts
    except OSError:
        return False


def resolve_scene_folder(render_output_path: Path) -> Path:
    if render_output_path.is_dir():
        scene_folder = render_output_path
    else:
        scene_folder = render_output_path.parent

    if not scene_folder.exists() or not scene_folder.is_dir():
        raise FileNotFoundError(f"Scene folder does not exist: {scene_folder}")

    return scene_folder


def collect_target_folders(scene_folder: Path, cutoff_hours: int) -> list[Path]:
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


def build_command(psd_builder: Path, folder: Path) -> list[str]:
    return [sys.executable, str(psd_builder), "--auto", str(folder)]


def main(argv: Iterable[str] | None = None) -> int:
    try:
        with LOG_FILE.open("a", encoding="utf-8") as f:
            f.write(f"\n==== {datetime.now().isoformat(timespec='seconds')} ====\n")
    except OSError:
        pass

    argv = list(sys.argv[1:] if argv is None else argv)

    if not argv:
        log("Usage: python auto_launcher.py <render_output_path>")
        return 1

    render_output = Path(argv[0]).expanduser().resolve()

    try:
        psd_builder = find_psd_builder(SCRIPT_DIR)
        scene_folder = resolve_scene_folder(render_output)
        target_folders = collect_target_folders(scene_folder, RECENT_HOURS)
    except Exception as exc:
        log(f"Setup error: {exc}")
        return 1

    log(f"Render output input: {render_output}")
    log(f"Scene folder: {scene_folder}")
    log(f"Container folder: {scene_folder.parent}")
    log(f"PSD builder resolved to: {psd_builder}")
    log(f"Scanning sibling scene folders modified in the last {RECENT_HOURS} hours...")

    if not target_folders:
        log("No valid recent scene folders found to process.")
        return 1

    log(f"Found {len(target_folders)} folder(s) to process.")

    failures = 0

    for folder in target_folders:
        log(f"Processing: {folder}")
        cmd = build_command(psd_builder, folder)

        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True
        )

        log_block("builder stdout", result.stdout)
        log_block("builder stderr", result.stderr)

        if result.returncode != 0:
            failures += 1
            log(f"Builder failed for: {folder}")
            log(f"Builder exit code: {result.returncode}")
        else:
            log(f"Finished: {folder}")

    if failures:
        log(f"Done with {failures} failure(s).")
        return 1

    log("Done. All folders processed successfully.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())