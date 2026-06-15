import sys
import subprocess
from pathlib import Path

try:
    import tkinter as tk
    from tkinter import filedialog
except ModuleNotFoundError:
    print("Tkinter is not available in this Python installation.")
    input("Press Enter to close...")
    sys.exit(1)

SCRIPT_DIR = Path(__file__).resolve().parent
UPDATER_SCRIPT = SCRIPT_DIR / "psd_updater.py"


def choose_folder():
    root = tk.Tk()
    root.withdraw()
    root.attributes("-topmost", True)
    folder = filedialog.askdirectory(title="Choose the render passes folder")
    root.destroy()
    return folder


def choose_psd():
    root = tk.Tk()
    root.withdraw()
    root.attributes("-topmost", True)
    file_path = filedialog.askopenfilename(
        title="Choose the PSD or PSB to update",
        filetypes=[("Photoshop files", "*.psd *.psb"), ("PSD", "*.psd"), ("PSB", "*.psb")],
    )
    root.destroy()
    return file_path


def main():
    if not UPDATER_SCRIPT.exists():
        print(f"Updater script not found:\n{UPDATER_SCRIPT}")
        input("Press Enter to close...")
        sys.exit(1)

    selected_folder = choose_folder()
    if not selected_folder:
        print("No render folder selected. Cancelled.")
        input("Press Enter to close...")
        return

    selected_psd = choose_psd()
    if not selected_psd:
        print("No PSD/PSB selected. Cancelled.")
        input("Press Enter to close...")
        return

    input_folder = Path(selected_folder)
    psd_path = Path(selected_psd)

    cmd = [sys.executable, str(UPDATER_SCRIPT), str(input_folder), str(psd_path)]
    subprocess.run(cmd, check=False)


if __name__ == "__main__":
    main()
