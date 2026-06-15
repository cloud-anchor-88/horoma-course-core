from __future__ import annotations

import os
import subprocess
import sys
import time
from datetime import datetime, timedelta
from pathlib import Path
from typing import Iterable

RECENT_HOURS = 24
POLL_INTERVAL_SECONDS = 2
JOB_TIMEOUT_SECONDS = 600
SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff"}
JOB_MARKER_IMAGES = "__IMAGES__"
SCRIPT_DIR = Path(__file__).resolve().parent
LOG_FILE = SCRIPT_DIR / "legacy_action_launcher_log.txt"

# -----------------------------------------------------------------------------
# NOTE FOR STUDENTS
# -----------------------------------------------------------------------------
# Leave this empty if the script finds Photoshop automatically.
# If Photoshop is NOT detected on your computer, paste the full path to your
# Photoshop.exe below, for example:
# PHOTOSHOP_EXE_OVERRIDE = r"C:\Program Files\Adobe\Adobe Photoshop 2024\Photoshop.exe"
# -----------------------------------------------------------------------------
PHOTOSHOP_EXE_OVERRIDE = r""

PHOTOSHOP_CANDIDATES = [
    r"C:\Program Files\Adobe\Adobe Photoshop 2025\Photoshop.exe",
    r"C:\Program Files\Adobe\Adobe Photoshop 2024\Photoshop.exe",
    r"C:\Program Files\Adobe\Adobe Photoshop 2023\Photoshop.exe",
    r"C:\Program Files\Adobe\Adobe Photoshop 2022\Photoshop.exe",
    r"C:\Program Files\Adobe\Adobe Photoshop 2021\Photoshop.exe",
    r"C:\Program Files\Adobe\Adobe Photoshop 2020\Photoshop.exe",
    r"C:\Program Files\Adobe\Adobe Photoshop CC 2019\Photoshop.exe",
    r"C:\Program Files\Adobe\Adobe Photoshop CC 2018\Photoshop.exe",
    r"C:\Program Files\Adobe\Adobe Photoshop CC 2017\Photoshop.exe",
    r"C:\Program Files\Adobe\Adobe Photoshop CC 2015\Photoshop.exe",
    r"C:\Program Files\Adobe\Adobe Photoshop 2025 (Beta)\Photoshop.exe",
    r"C:\Program Files\Adobe\Adobe Photoshop Beta\Photoshop.exe",
]


def log(message: str) -> None:
    line = f"[legacy_launcher] {message}"
    print(line)
    try:
        with LOG_FILE.open("a", encoding="utf-8") as f:
            f.write(line + "\n")
    except OSError:
        pass


def fail(message: str, code: int = 1):
    log(message)
    sys.exit(code)


def sanitize_input_folder_arg(raw_arg: str) -> Path:
    cleaned = raw_arg.strip().strip('"').strip()
    return Path(cleaned).resolve()


def has_image_files(folder: Path) -> bool:
    try:
        return any(
            p.is_file() and p.suffix.lower() in SUPPORTED_EXTENSIONS
            for p in folder.iterdir()
        )
    except OSError:
        return False


def collect_images(folder: Path):
    return [
        p for p in sorted(folder.iterdir())
        if p.is_file() and p.suffix.lower() in SUPPORTED_EXTENSIONS
    ]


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


def find_photoshop_exe():
    manual_override = PHOTOSHOP_EXE_OVERRIDE.strip()
    if manual_override:
        override_path = Path(manual_override)
        if override_path.exists():
            return override_path
        fail(
            "The Photoshop path written in PHOTOSHOP_EXE_OVERRIDE does not exist:\n"
            f"{override_path}"
        )

    env_override = os.environ.get("PHOTOSHOP_EXE", "").strip()
    if env_override and Path(env_override).exists():
        return Path(env_override)

    for candidate in PHOTOSHOP_CANDIDATES:
        path = Path(candidate)
        if path.exists():
            return path

    return None


def write_job_file(script_dir: Path, input_folder: Path, images):
    output_psd = input_folder.parent / f"{input_folder.name}.psd"
    lines = [
        f"INPUT_FOLDER={input_folder}",
        f"OUTPUT_PSD={output_psd}",
        "ACTION_SET=Horoma Essentials Archviz Professionals V.2",
        "ACTION_NAME=Folder Structure",
        JOB_MARKER_IMAGES,
    ]
    lines.extend(str(p) for p in images)
    job_file = script_dir / "legacy_action_job.txt"
    job_file.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return output_psd


def clear_marker_files(script_dir: Path):
    done_file = script_dir / "legacy_action_done.txt"
    error_file = script_dir / "legacy_action_error.txt"
    for path in (done_file, error_file):
        if path.exists():
            try:
                path.unlink()
            except OSError:
                pass
    return done_file, error_file


def wait_for_completion(done_file: Path, error_file: Path, timeout_seconds: int):
    start = time.time()
    while time.time() - start < timeout_seconds:
        if error_file.exists():
            try:
                message = error_file.read_text(encoding="utf-8", errors="replace")
            except OSError:
                message = "Unknown Photoshop script error."
            return False, message
        if done_file.exists():
            return True, "done"
        time.sleep(POLL_INTERVAL_SECONDS)
    return False, f"Timeout waiting for Photoshop after {timeout_seconds} seconds."


def run_one_folder(photoshop_exe: Path, jsx_path: Path, folder: Path) -> bool:
    images = collect_images(folder)
    if not images:
        log(f"Skipping folder with no supported images: {folder}")
        return True

    done_file, error_file = clear_marker_files(SCRIPT_DIR)
    output_psd = write_job_file(SCRIPT_DIR, folder, images)

    log(f"Input folder: {folder}")
    log(f"Image count: {len(images)}")
    log(f"Output PSD: {output_psd}")
    log(f"Photoshop: {photoshop_exe}")

    subprocess.Popen([str(photoshop_exe), str(jsx_path)])
    ok, message = wait_for_completion(done_file, error_file, JOB_TIMEOUT_SECONDS)

    if ok:
        log(f"Finished: {folder}")
        return True

    log(f"Failed: {folder}")
    log(message)
    return False


def main(argv: Iterable[str] | None = None) -> int:
    try:
        with LOG_FILE.open("a", encoding="utf-8") as f:
            f.write(f"\n==== {datetime.now().isoformat(timespec='seconds')} ====\n")
    except OSError:
        pass

    argv = list(sys.argv[1:] if argv is None else argv)
    if not argv:
        fail("Usage: legacy_action_launcher.py <render_output_folder_or_file>")

    render_output = sanitize_input_folder_arg(argv[0])
    jsx_path = SCRIPT_DIR / "legacy_action_import.jsx"
    if not jsx_path.exists():
        fail(f"Photoshop JSX script not found:\n{jsx_path}")

    photoshop_exe = find_photoshop_exe()
    if photoshop_exe is None:
        fail(
            "Could not find Photoshop automatically.\n\n"
            "You can fix this by editing legacy_action_launcher.py and pasting your\n"
            "Photoshop.exe path into PHOTOSHOP_EXE_OVERRIDE near the top of the file."
        )

    try:
        scene_folder = resolve_scene_folder(render_output)
        target_folders = collect_target_folders(scene_folder, RECENT_HOURS)
    except Exception as exc:
        fail(str(exc))

    log(f"Render output input: {render_output}")
    log(f"Scene folder: {scene_folder}")
    log(f"Container folder: {scene_folder.parent}")
    log(f"Scanning sibling folders modified in the last {RECENT_HOURS} hours...")

    if not target_folders:
        fail("No valid recent sibling folders found to process.")

    log(f"Found {len(target_folders)} folder(s) to process.")

    failures = 0
    for folder in target_folders:
        if not run_one_folder(photoshop_exe, jsx_path, folder):
            failures += 1

    if failures:
        log(f"Done with {failures} failure(s).")
        return 1

    log("Done. All folders processed successfully.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
