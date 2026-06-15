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
BUILDER_SCRIPT = SCRIPT_DIR / "psd_builder.py"


def choose_folder():
    root = tk.Tk()
    root.withdraw()
    root.attributes("-topmost", True)
    folder = filedialog.askdirectory(title="Choose the render passes folder")
    root.destroy()
    return folder


def main():
    if not BUILDER_SCRIPT.exists():
        print(f"Builder script not found:\n{BUILDER_SCRIPT}")
        input("Press Enter to close...")
        sys.exit(1)

    selected = choose_folder()
    if not selected:
        print("No folder selected. Cancelled.")
        input("Press Enter to close...")
        return

    input_folder = Path(selected)
    output_file = input_folder.parent / f"{input_folder.name}.psd"

    cmd = [sys.executable, str(BUILDER_SCRIPT), str(input_folder), str(output_file)]
    subprocess.run(cmd, check=False)


if __name__ == "__main__":
    main()