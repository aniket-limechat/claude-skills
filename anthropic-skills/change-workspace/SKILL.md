---
name: change-workspace
description: Change the working folder for a Cowork project and optionally migrate existing files. Use this skill EVERY TIME the user wants to change, switch, update, reassign, or move the working directory or folder for a Cowork project. Trigger on phrases like "change the working folder", "switch the project folder", "point project to a different folder", "update working directory", "move project to new folder", "change workspace for project", "reassign folder for project", "set a new folder for my project", or any variation of wanting to update which local folder a Cowork project is linked to. Also trigger when the user says "my project is pointing to the wrong folder" or "I need to update the folder path for a project". Handles migrating files from the old folder to the new one.
---

# Change Workspace Folder

This skill changes the working folder for a named Cowork project by editing `spaces.json`, and optionally migrates any existing files from the old folder into the new one.

## Workflow

### Step 1 — Clarify intent

If the user hasn't already specified both the **project name** and the **new folder path**, ask for them before proceeding. Confirm both before making changes.

Also ask: if the current folder has files in it, should Claude **copy** them, **move** them, or **leave them** in place?

You can skip this question if the user already said (e.g. "don't move anything" / "copy everything over").

### Step 2 — Find spaces.json

Run the Python helper script in discovery mode to locate spaces.json and list all projects:

```bash
python3 <skill-dir>/scripts/change_workspace.py --discover
```

This prints the path to spaces.json and all project names + their current folders. If multiple spaces.json files exist (unusual), pick the one containing the target project name.

### Step 3 — Show the user what will change

Before modifying anything, clearly state:
- **Project**: the project being changed
- **Old folder**: the current path
- **New folder**: the requested path
- **File migration**: what will happen to existing files

Then run the change:

```bash
python3 <skill-dir>/scripts/change_workspace.py \
  --spaces-json "/path/to/spaces.json" \
  --project "Project Name" \
  --new-path "/new/folder/path" \
  --migrate [copy|move|skip]
```

`--migrate` defaults to `skip` if not specified.

### Step 4 — Report and instruct restart

After the script runs successfully:
1. Confirm what changed
2. If files were migrated, report how many were copied/moved
3. **Always tell the user to restart the Claude desktop app** for the change to take effect — the app caches project state in memory

## Edge cases

- **New path doesn't exist**: The script will create it automatically
- **Old path doesn't exist or is empty**: Skip migration, update the reference only
- **Project not found**: The script exits with a clear error — re-check the project name
- **Multiple folders on a project**: The script replaces the first folder (or the one matching the old path) and keeps any others intact
- **Spaces.json not found**: Run `find ~/Library/Application\ Support/Claude -name spaces.json` manually and pass the path

## What spaces.json looks like

```json
{
  "spaces": [
    {
      "id": "774c1514-...",
      "name": "Blitzkrieg",
      "folders": [
        { "path": "/old/folder/path" },
        { "path": "/another/folder" }
      ]
    }
  ]
}
```

The script removes the old folder entry and inserts the new one. It makes a `.bak` backup before writing.
