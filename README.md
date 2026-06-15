# Horoma Course Core

This folder is the **updateable core** of the course bundle.

It contains the files that can be updated through GitHub (scripts, workflows, small support files, etc.).
Large assets are provided separately in the course download pack and are **not** managed through Git updates. [cite:542][cite:643]

## Before you start

You need:

- Git installed on your computer so the `git clone` and `git pull` commands work locally. [cite:764][cite:772]

## First install

1. Install Git on your computer from :  https://git-scm.com
2. Download and unzip the main course asset pack from the course platform
3. Open a terminal or PowerShell in the folder where you want the synced course core to live. (click the path and type cmd + press ENTER)
4. Run:

```powershell
git clone https://github.com/cloud-anchor-88/horoma-course-core.git
```

This creates a local `horoma-course-core` folder connected to the online repository.

## Updating later

When a new course update is available:

1. Go **inside** the `horoma-course-core` folder.
2. In the path area, type cmd + press ENTER
3. Run:

```powershell
git pull
```

`git pull` downloads the latest committed updates from the repository and updates your local copy of the tracked files.

## Important rule

Treat `horoma-course-core` as the **official update folder**.

If you want to experiment, tweak, or keep your own version of a file, duplicate it and rename it before working on it.

Example:

- Official file: `my_workflow.json`
- Your personal copy: `my_workflow_edit.json`

## What `git pull` can change

A normal `git pull` can:

- Add new tracked files from the repository.
- Update tracked files that already exist in the repository.
- Remove tracked files if they were deleted in a newer repository version.

## What `git pull` does **not** delete

A normal `git pull` does **not** delete your own extra files that are not tracked by the repository.

That means if you duplicate a file and give it a new name for your own work, that duplicate normally stays safe during updates.

## Recommended workflow for students

- Use files in `horoma-course-core` as the clean official versions.
- If you want to modify something, duplicate it first and work on your copy.
- Run `git pull` only from inside `horoma-course-core` when a new update is announced.

## If something goes wrong

If you edited the original tracked files directly, a future update may overwrite them or conflict with them.

The safest habit is simple:

- Official files stay in `horoma-course-core`
- Personal edits go in duplicated files or in a separate custom folder
