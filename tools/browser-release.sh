#!/usr/bin/env bash
# Integration rehearsal in a disposable GitHub-hosted pull-request worker only.
set -euo pipefail
test "${GITHUB_EVENT_NAME:-}" = pull_request
test "${GITHUB_ACTIONS:-}" = true
test "${RUNNER_OS:-}" = Linux
grep -q "runs-on: ubuntu-latest" .github/workflows/site-audit.yml
test -d _site/farm-dash
root=$(mktemp -d)
export CHROMIUM=$(command -v google-chrome)
"$CHROMIUM" --version
python3 -m venv "$root/env"
source "$root/env/bin/activate"
pip -q install playwright==1.56.0
# Use the published version to earn a genuine save and exercise an upgrade.
git fetch --quiet --no-tags --depth=1 origin 2b1355aac16d66d55a360b2fb1caf50f49d5c334
mkdir -p "$root/before"
git archive 2b1355aac16d66d55a360b2fb1caf50f49d5c334 farm-dash | tar -x -C "$root/before"
python -m http.server 8310 --bind 127.0.0.1 --directory "$root/before" >"$root/before.log" 2>&1 &
old=$!
python -m http.server 8312 --bind 127.0.0.1 --directory _site >"$root/site.log" 2>&1 &
site=$!
ln -s "$root/before" "$root/switch"
python -m http.server 8313 --bind 127.0.0.1 --directory "$root/switch" >"$root/switch.log" 2>&1 &
upgrade=$!
trap 'kill "$old" "$site" "$upgrade" 2>/dev/null || true' EXIT
export PYTHONUNBUFFERED=1
sleep 1
function check_webkit_audio() {
 python -m playwright install --with-deps webkit >"$root/webkit.log" 2>&1 || { tail -30 "$root/webkit.log";return 1; }
 if command -v pulseaudio >/dev/null; then pulseaudio --start || true; fi
 python tests/farm-dash-effects.py --webkit
}
check_webkit_audio >"$root/apple.log" 2>&1 &
apple=$!
python tests/farm-dash-modes.py --output "$root/modes" >"$root/modes.log" 2>&1 &
modes=$!
python tests/farm-dash-saves.py --output "$root/saves" >"$root/saves.log" 2>&1 &
saves=$!
status=0
python tests/farm-dash-audio.py 8312 && echo 'Race theme start passed' || status=1
python tests/farm-dash-effects.py || status=1
python tools/sw-release.py "$root/before" "$root/switch" || status=1
wait "$apple" || status=1
cat "$root/apple.log"
wait "$modes" || status=1
cat "$root/modes.log"
wait "$saves" || status=1
cat "$root/saves.log"
exit "$status"
