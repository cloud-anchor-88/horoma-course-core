import subprocess
import sys
from pathlib import Path

try:
    import tkinter as tk
    from tkinter import filedialog
except ModuleNotFoundError:
    print("Tkinter is not available in this Python installation.")
    input("Press Enter to close...")
    sys.exit(1)

SCRIPT_DIR = Path(__file__).resolve().parent
LAUNCHER_SCRIPT = SCRIPT_DIR / "legacy_action_launcher.py"


def choose_folder():
    root = tk.Tk()
    root.withdraw()
    root.attributes("-topmost", True)
    folder = filedialog.askdirectory(
        title="Choose one render folder inside the batch you want to process"
    )
    root.destroy()
    return folder


def main():
    if not LAUNCHER_SCRIPT.exists():
        print(f"Legacy launcher not found:\n{LAUNCHER_SCRIPT}")
        input("Press Enter to close...")
        sys.exit(1)

    selected = choose_folder()
    if not selected:
        print("No folder selected. Cancelled.")
        input("Press Enter to close...")
        return

    selected_path = Path(selected)
    cmd = [sys.executable, str(LAUNCHER_SCRIPT), str(selected_path)]
    subprocess.run(cmd, check=False)


if __name__ == "__main__":
    main()