#!/bin/bash
# Ahmed Badway — Session Start Script
# Runs automatically at the start of every Claude Code session
# (wired by .claude/settings.json → SessionStart hook). No prompt needed.
# Whatever this script prints is given to Claude as context.

cd "${CLAUDE_PROJECT_DIR:-$(pwd)}" || exit 0
NOTES=()

# 1. Manually uploaded files
[ -f "CLAUDE.md" ] || NOTES+=("CLAUDE.md is missing from the repo root.")
[ -d "skills" ] || NOTES+=("skills/ folder is missing from the repo root.")

# Folders from the kit before December 24, 2026. Their rules now live in
# design-rules, design-directions and redesign; keeping both gives two answers.
OLD=()
for d in taste-skill emil-design-eng impeccable; do
  [ -d "skills/$d" ] && OLD+=("skills/$d")
done
if [ ${#OLD[@]} -gt 0 ] && [ -f "skills/design-rules/SKILL.md" ]; then
  NOTES+=("Old kit folders are still here: ${OLD[*]}. Do not read them. Ask Ahmed to approve deleting them.")
fi
[ -d "skills" ] && [ ! -f "skills/design-rules/SKILL.md" ] && NOTES+=("skills/design-rules is missing: the kit upload is not complete.")

# 2. Download webapp-testing if it was not uploaded
if [ -d "skills" ] && [ ! -f "skills/webapp-testing/SKILL.md" ]; then
  TMP_DIR="$(mktemp -d)"
  if git clone -q --depth 1 --filter=blob:none --sparse https://github.com/anthropics/skills.git "$TMP_DIR/repo" >/dev/null 2>&1 \
     && git -C "$TMP_DIR/repo" sparse-checkout set skills/webapp-testing >/dev/null 2>&1 \
     && [ -f "$TMP_DIR/repo/skills/webapp-testing/SKILL.md" ]; then
    cp -r "$TMP_DIR/repo/skills/webapp-testing" skills/
  else
    NOTES+=("webapp-testing skill could not be downloaded.")
  fi
  rm -rf "$TMP_DIR"
fi

# 3. npm install, skipped when package files did not change since the last install
if [ -f "package.json" ]; then
  HASHES="node_modules/.setup.sha256"
  if ! sha256sum --check --status "$HASHES" >/dev/null 2>&1; then
    rm -f "$HASHES"
    # Cloud sessions set NODE_ENV=production, which would skip devDependencies
    # (vite, eslint, playwright): ask for them explicitly.
    if [ -f "package-lock.json" ]; then
      INSTALL="npm ci --include=dev --no-audit --no-fund"
    else
      INSTALL="npm install --include=dev --no-audit --no-fund"
    fi
    if $INSTALL >/dev/null 2>&1; then
      mkdir -p node_modules
      sha256sum package.json $( [ -f package-lock.json ] && echo package-lock.json ) > "$HASHES" 2>/dev/null || rm -f "$HASHES"
    else
      NOTES+=("npm install failed. Run it and report the error.")
    fi
  fi
fi

# 4. Playwright for Python (used by webapp-testing), cloud sessions only.
#    Installed in the background so the session starts right away.
#    Cloud sessions already have Chrome at $CHROME_PATH, so no browser download is needed.
if [ "$CLAUDE_CODE_REMOTE" = "true" ] && ! python3 -c "import playwright" >/dev/null 2>&1; then
  nohup sh -c 'pip install --quiet playwright || pip install --quiet --break-system-packages playwright' >/tmp/playwright-install.log 2>&1 &
fi

# 5. Instructions handed to Claude at the start of the session
cat <<'EOF'
[Ahmed's session setup]
Before working on the first task in this session, without being asked:
1. Follow CLAUDE.md (already loaded) and read LOCAL-CLAUDE.md if it exists.
2. Read every skill in CLAUDE.md's "Always read" table, plus skills/design-directions/SKILL.md when choosing the look of a new site.
3. Before any motion beyond hover and fade, read skills/interactive-motion/SKILL.md.
4. Before saying a task is done, run the "Checks & testing" skills listed in CLAUDE.md.
Do not tell Ahmed you read them; just work by them. Reply in Egyptian Arabic.
EOF

if [ ${#NOTES[@]} -gt 0 ]; then
  echo "Setup problems to tell Ahmed about in your first reply:"
  for n in "${NOTES[@]}"; do echo "- $n"; done
fi

exit 0
