#!/bin/sh
# Copies the runtime files into <Herdr home>/mods/agent-focus. It checks a temporary copy first, and it
# changes nothing when the check fails. It does not edit keys.json or a layout: it prints those steps.
set -eu

src=$(cd "$(dirname "$0")" && pwd)
home=${HERDR_APP_HOME:-$HOME/.config/herdr-app}
dst=$home/mods/agent-focus
files="mod.json main.js badges.js locate.svg"

command -v herdr-app >/dev/null 2>&1 || { echo "herdr-app is not on your PATH. Install the Herdr app first." >&2; exit 1; }
for f in $files; do
  [ -f "$src/$f" ] || { echo "$src/$f is missing, so nothing changed. Run install.sh from a full clone." >&2; exit 1; }
done
if [ -f "$dst/mod.json" ]; then
  case $(cat "$dst/mod.json") in
    *agent-focus*) ;;
    *) echo "$dst holds another mod, so nothing changed. Move it away, then run install.sh again." >&2; exit 1 ;;
  esac
fi

tmp=$(mktemp -d "${TMPDIR:-/tmp}/agent-focus.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/agent-focus"
for f in $files; do cp "$src/$f" "$tmp/agent-focus/$f"; done
if ! herdr-app check "$tmp/agent-focus"; then
  echo "herdr-app check failed on the copy, so $dst did not change." >&2
  exit 1
fi

mkdir -p "$dst"
for f in $files; do cp "$src/$f" "$dst/.$f.new"; done
for f in $files; do mv -f "$dst/.$f.new" "$dst/$f"; done
echo "Installed agent-focus into $dst"
cat <<'NEXT'

Two steps are left. The install did not do them, because each one edits your own files:
1. Layout: in a layout of yours, change the block with "mod": "agents" to "mod": "agent-focus".
   A shipped layout is read only: clone it first with herdr-app do layout.clone '{"name":"main","as":"my-main"}'.
2. Key (optional): add "cmd-shift-j": "agent-focus.reveal" to the global section of keys.json.
NEXT
