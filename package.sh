#!/usr/bin/env bash
# =============================================================================
# package.sh — Build .plugin files from this repo for Claude Cowork / Claude Code
#
# Usage:
#   ./package.sh                   # Package all plugins → dist/
#   ./package.sh anthropic-skills  # Package one specific plugin
#   ./package.sh --list            # List available plugins
#   ./package.sh --help            # Show this help
#
# Output: dist/{plugin-name}.plugin  (one file per plugin group)
#
# Requirements: bash, zip (both pre-installed on macOS and most Linux distros)
# =============================================================================

set -euo pipefail

DIST_DIR="dist"
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# All plugin group directories in this repo
PLUGINS=(
  anthropic-skills
  apollo
  common-room
  cowork-plugin-management
  enterprise-search
  gws-setup
  marketing
  onboarding-skills
  productivity
  sales
  slack-by-salesforce
  tldv
  waha-whatsapp
)

# -----------------------------------------------------------------------------
# Helpers
# -----------------------------------------------------------------------------

usage() {
  grep '^#' "$0" | grep -v '#!/' | sed 's/^# \{0,2\}//'
  exit 0
}

list_plugins() {
  echo "Available plugins:"
  for p in "${PLUGINS[@]}"; do
    if [ -d "${REPO_ROOT}/${p}" ]; then
      desc=$(python3 -c "import json,sys; d=json.load(open('${REPO_ROOT}/${p}/plugin.json')); print(d.get('display_name',''))" 2>/dev/null || echo "")
      printf "  %-30s %s\n" "$p" "$desc"
    fi
  done
}

count_skills() {
  local plugin_dir="$1"
  local count=0
  # Subdirectory layout
  for skill_dir in "${plugin_dir}"/*/; do
    [ -f "${skill_dir}SKILL.md" ] && count=$((count + 1))
  done
  # Root SKILL.md (single-skill plugin)
  [ -f "${plugin_dir}/SKILL.md" ] && count=$((count + 1))
  # Pre-packaged .skill files
  for f in "${plugin_dir}"/*.skill; do
    [ -f "$f" ] && count=$((count + 1))
  done
  echo "$count"
}

# -----------------------------------------------------------------------------
# Core: package one plugin directory → dist/{name}.plugin
# -----------------------------------------------------------------------------

package_plugin() {
  local plugin_dir="$1"
  local plugin_name
  plugin_name=$(basename "$plugin_dir")
  local output="${REPO_ROOT}/${DIST_DIR}/${plugin_name}.plugin"

  # Validate
  if [ ! -d "$plugin_dir" ]; then
    echo "❌  Directory '${plugin_dir}' not found"
    return 1
  fi

  # Auto-resolve plugin.json: prefer one already in the group folder,
  # fall back to plugin-manifests/{name}/plugin.json
  local manifest="${plugin_dir}/plugin.json"
  local fallback="${REPO_ROOT}/plugin-manifests/${plugin_name}/plugin.json"
  if [ ! -f "$manifest" ] && [ -f "$fallback" ]; then
    manifest="$fallback"
  elif [ ! -f "$manifest" ]; then
    echo "⚠️   Skipping ${plugin_name} — no plugin.json found in ${plugin_name}/ or plugin-manifests/${plugin_name}/"
    return 0
  fi

  local skill_count
  skill_count=$(count_skills "$plugin_dir")
  echo "📦  Packaging ${plugin_name} (${skill_count} skills)..."

  # Staging directory
  local tmp_dir
  tmp_dir=$(mktemp -d)
  trap "rm -rf '${tmp_dir}'" RETURN

  # 1. plugin.json at archive root (use resolved manifest path)
  cp "$manifest" "${tmp_dir}/plugin.json"

  # 2. Collect skills into skills/{name}/SKILL.md — three supported layouts:
  #
  #   a) Subdirectory layout:  {plugin}/{skill-name}/SKILL.md  (standard)
  #   b) Root layout:          {plugin}/SKILL.md               (single-skill plugin, e.g. gws-setup)
  #   c) Pre-packaged layout:  {plugin}/{skill-name}.skill      (zip archives, e.g. onboarding-skills)

  mkdir -p "${tmp_dir}/skills"

  # (a) Subdirectories containing SKILL.md
  for skill_dir in "${plugin_dir}"/*/; do
    [ -d "$skill_dir" ] || continue
    if [ -f "${skill_dir}SKILL.md" ]; then
      skill_name=$(basename "$skill_dir")
      cp -r "${skill_dir}" "${tmp_dir}/skills/${skill_name}/"
    fi
  done

  # (b) Bare SKILL.md at plugin root → wrap in skills/{plugin-name}/
  if [ -f "${plugin_dir}/SKILL.md" ]; then
    mkdir -p "${tmp_dir}/skills/${plugin_name}"
    cp "${plugin_dir}/SKILL.md" "${tmp_dir}/skills/${plugin_name}/SKILL.md"
  fi

  # (c) Pre-packaged .skill files → unzip into skills/
  for skill_file in "${plugin_dir}"/*.skill; do
    [ -f "$skill_file" ] || continue
    skill_name=$(basename "$skill_file" .skill)
    mkdir -p "${tmp_dir}/skills/${skill_name}"
    unzip -q "$skill_file" -d "${tmp_dir}/skills/${skill_name}" 2>/dev/null || \
      echo "    ⚠️  Could not unzip ${skill_file##*/} — skipping"
  done

  # 3. commands/ folder (e.g. slack-by-salesforce has .md command files)
  if [ -d "${plugin_dir}/commands" ]; then
    cp -r "${plugin_dir}/commands" "${tmp_dir}/commands"
  fi

  # 4. Zip into .plugin (which is just a renamed zip)
  (cd "$tmp_dir" && zip -qr - .) > "$output"

  local size
  size=$(du -sh "$output" | cut -f1)
  echo "✅  ${DIST_DIR}/${plugin_name}.plugin  (${size})"
}

# -----------------------------------------------------------------------------
# Main
# -----------------------------------------------------------------------------

mkdir -p "${REPO_ROOT}/${DIST_DIR}"
cd "$REPO_ROOT"

case "${1:-}" in
  --help|-h) usage ;;
  --list|-l) list_plugins; exit 0 ;;
  "")
    # Package all
    echo "Building all plugins → ${DIST_DIR}/"
    echo "─────────────────────────────────────"
    success=0; skipped=0; failed=0
    for plugin in "${PLUGINS[@]}"; do
      if [ -d "${REPO_ROOT}/${plugin}" ]; then
        if package_plugin "${REPO_ROOT}/${plugin}"; then
          success=$((success + 1))
        else
          failed=$((failed + 1))
        fi
      else
        echo "⚠️   '${plugin}' directory not found — skipping"
        skipped=$((skipped + 1))
      fi
    done
    echo "─────────────────────────────────────"
    echo "🎉  Done — ${success} packaged, ${skipped} skipped, ${failed} failed"
    echo "     Upload .plugin files from ./${DIST_DIR}/ to Claude Cowork → Plugins → Upload Plugin"
    ;;
  *)
    # Package specific plugin
    target="${REPO_ROOT}/${1}"
    package_plugin "$target"
    echo ""
    echo "Upload ${DIST_DIR}/${1}.plugin to Claude Cowork → Plugins → Upload Plugin"
    ;;
esac
