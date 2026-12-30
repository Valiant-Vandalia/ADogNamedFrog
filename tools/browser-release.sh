#!/usr/bin/env bash
# Temporary pre-release test in a disposable GitHub-hosted PR job.
set -euo pipefail
test "${GITHUB_EVENT_NAME:-}" = pull_request
test "${GITHUB_ACTIONS:-}" = true
test "${RUNNER_OS:-}" = Linux
grep -q "runs-on: ubuntu-latest" .github/workflows/site-audit.yml
test -d _site/farm-dash
root=$(mktemp -d)
export CHROMIUM=$(command -v google-chrome)
python3 -m venv "$root/env"
source "$root/env/bin/activate"
pip -q install playwright==1.62.0
python -m http.server 8312 --bind 127.0.0.1 --directory _site >"$root/site.log" 2>&1 &
site=$!
trap 'kill "$site" 2>/dev/null || true' EXIT
export PYTHONUNBUFFERED=1
# Standard Playwright WebKit runtime and its Linux media dependencies.
python -m playwright install --with-deps webkit >"$root/install.log" 2>&1 || { tail -30 "$root/install.log"; exit 1; }
if ! command -v pulseaudio >/dev/null; then
 sudo apt-get -qq install -y --no-install-recommends pulseaudio >"$root/audio.log" 2>&1 || tail -12 "$root/audio.log"
fi
if command -v pulseaudio >/dev/null; then pulseaudio --start --exit-idle-time=-1 || true; fi
python tests/farm-dash-effects.py --webkit
python tests/farm-dash-effects.py
