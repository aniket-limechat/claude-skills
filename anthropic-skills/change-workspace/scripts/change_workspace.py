#!/usr/bin/env python3
"""
change_workspace.py — Cowork project folder manager

Usage:
  Discovery mode (list all projects):
    python3 change_workspace.py --discover

  Change mode:
    python3 change_workspace.py \
      --spaces-json "/path/to/spaces.json" \
      --project "Project Name" \
      --new-path "/new/folder/path" \
      [--migrate copy|move|skip]    (default: skip)
      [--old-path "/specific/old/path"]  (optional: pin which folder to replace)
"""

import argparse
import glob
import json
import os
import shutil
import sys
from datetime import datetime
from pathlib import Path


# ---------------------------------------------------------------------------
# Discovery helpers
# ---------------------------------------------------------------------------

def find_spaces_json_files():
    """Return all spaces.json paths under ~/Library/Application Support/Claude."""
    base = Path.home() / "Library" / "Application Support" / "Claude" / "local-agent-mode-sessions"
    return list(base.rglob("spaces.json"))


def load_spaces(path: Path) -> dict:
    with open(path) as f:
        return json.load(f)


def discover():
    """Print all spaces.json files and their projects."""
    files = find_spaces_json_files()
    if not files:
        print("ERROR: No spaces.json found under ~/Library/Application Support/Claude/local-agent-mode-sessions")
        sys.exit(1)

    for fpath in files:
        print(f"\n📄 {fpath}")
        try:
            data = load_spaces(fpath)
            spaces = data.get("spaces", [])
            if not spaces:
                print("  (no projects)")
                continue
            for space in spaces:
                name = space.get("name", "(unnamed)")
                folders = space.get("folders", [])
                if folders:
                    for folder in folders:
                        print(f"  • {name}: {folder.get('path', '(no path)')}")
                else:
                    print(f"  • {name}: (no folders)")
        except Exception as e:
            print(f"  WARNING: Could not parse — {e}")


# ---------------------------------------------------------------------------
# Change helpers
# ---------------------------------------------------------------------------

def backup_spaces_json(path: Path):
    """Write a timestamped .bak file before modifying."""
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    bak = path.with_suffix(f".{ts}.bak")
    shutil.copy2(path, bak)
    print(f"  ✓ Backup written: {bak}")
    return bak


def count_files(folder: Path) -> int:
    """Count files recursively in folder (returns 0 if folder doesn't exist)."""
    if not folder.exists():
        return 0
    return sum(1 for _ in folder.rglob("*") if _.is_file())


def migrate_files(old_path: Path, new_path: Path, mode: str) -> int:
    """
    Copy or move files from old_path to new_path.
    Returns number of files processed.
    """
    if not old_path.exists():
        print(f"  ℹ Old folder does not exist, skipping migration: {old_path}")
        return 0

    files = [f for f in old_path.rglob("*") if f.is_file()]
    if not files:
        print(f"  ℹ Old folder is empty, nothing to migrate.")
        return 0

    new_path.mkdir(parents=True, exist_ok=True)
    count = 0
    for src in files:
        rel = src.relative_to(old_path)
        dst = new_path / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        if mode == "copy":
            shutil.copy2(src, dst)
        elif mode == "move":
            shutil.move(str(src), str(dst))
        count += 1

    return count


def change_workspace(spaces_json: Path, project_name: str, new_path_str: str,
                     migrate: str, old_path_str: str | None):
    """Core logic: find project, swap folder, optionally migrate files."""

    # --- Load ---
    data = load_spaces(spaces_json)
    spaces = data.get("spaces", [])

    # --- Find target space ---
    target = None
    for space in spaces:
        if space.get("name", "").lower() == project_name.lower():
            target = space
            break

    if target is None:
        available = [s.get("name", "?") for s in spaces]
        print(f"ERROR: Project '{project_name}' not found in {spaces_json}")
        print(f"  Available projects: {', '.join(available)}")
        sys.exit(1)

    folders = target.get("folders", [])

    # --- Identify the old folder to replace ---
    old_folder_entry = None
    old_path = None

    if old_path_str:
        # User pinned a specific old path
        for entry in folders:
            if entry.get("path") == old_path_str:
                old_folder_entry = entry
                old_path = Path(old_path_str)
                break
        if old_folder_entry is None:
            print(f"ERROR: Specified old path not found in project folders: {old_path_str}")
            print(f"  Current folders: {[f.get('path') for f in folders]}")
            sys.exit(1)
    else:
        # Default: replace the first folder (or the only one)
        if folders:
            old_folder_entry = folders[0]
            old_path = Path(old_folder_entry.get("path", ""))
        # If no existing folders, we're just adding a new one

    new_path = Path(new_path_str).expanduser().resolve()

    # --- Preview ---
    print(f"\n📁 Project: {target['name']}")
    if old_path:
        print(f"  Old folder : {old_path}")
    else:
        print(f"  Old folder : (none — adding first folder)")
    print(f"  New folder : {new_path}")
    print(f"  Migration  : {migrate}")

    # --- Check existing files ---
    if old_path and migrate != "skip":
        file_count = count_files(old_path)
        if file_count > 0:
            print(f"\n  Found {file_count} file(s) in old folder.")
        else:
            print(f"\n  Old folder is empty — no files to migrate.")
            migrate = "skip"

    # --- Create new path if needed ---
    if not new_path.exists():
        new_path.mkdir(parents=True, exist_ok=True)
        print(f"  ✓ Created new folder: {new_path}")

    # --- Backup spaces.json ---
    print()
    backup_spaces_json(spaces_json)

    # --- Migrate files ---
    migrated = 0
    if migrate in ("copy", "move") and old_path:
        migrated = migrate_files(old_path, new_path, migrate)
        verb = "Copied" if migrate == "copy" else "Moved"
        print(f"  ✓ {verb} {migrated} file(s) from old folder to new folder.")

    # --- Update spaces.json ---
    new_entry = {"path": str(new_path)}

    if old_folder_entry is not None:
        # Replace in-place
        idx = folders.index(old_folder_entry)
        folders[idx] = new_entry
    else:
        # No existing folders — add new one
        folders.append(new_entry)

    target["folders"] = folders

    with open(spaces_json, "w") as f:
        json.dump(data, f, indent=2)

    print(f"  ✓ spaces.json updated successfully.")
    print(f"\n✅ Done! Restart the Claude desktop app for changes to take effect.")

    if migrate == "copy" and old_path and old_path.exists():
        print(f"\n  ℹ The old folder still exists at: {old_path}")
        print(f"     You can delete it manually once you've confirmed everything works.")


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(description="Cowork project folder manager")
    parser.add_argument("--discover", action="store_true",
                        help="List all spaces.json files and their projects")
    parser.add_argument("--spaces-json", help="Path to spaces.json")
    parser.add_argument("--project", help="Project name (case-insensitive)")
    parser.add_argument("--new-path", help="New folder path")
    parser.add_argument("--old-path", help="Specific old folder path to replace (optional)")
    parser.add_argument("--migrate", choices=["copy", "move", "skip"], default="skip",
                        help="What to do with existing files (default: skip)")

    args = parser.parse_args()

    if args.discover:
        discover()
        return

    # Validate required args for change mode
    missing = [f for f, v in [("--spaces-json", args.spaces_json),
                                ("--project", args.project),
                                ("--new-path", args.new_path)] if not v]
    if missing:
        print(f"ERROR: Missing required arguments: {', '.join(missing)}")
        parser.print_help()
        sys.exit(1)

    spaces_json = Path(args.spaces_json).expanduser()
    if not spaces_json.exists():
        print(f"ERROR: spaces.json not found at: {spaces_json}")
        sys.exit(1)

    change_workspace(
        spaces_json=spaces_json,
        project_name=args.project,
        new_path_str=args.new_path,
        migrate=args.migrate,
        old_path_str=args.old_path,
    )


if __name__ == "__main__":
    main()
