#!/usr/bin/env bash
# One command to record every spoken answer ("The answer was Friday", "35 min", …), English + Spanish, switch it on,
# test, and publish.
# Uses the same Kokoro voices as before: English af_heart, Spanish ef_dora, speed 0.9.
# Run on your Mac:  git pull && bash scripts/record-answer-labels.sh
set -euo pipefail
cd "$(dirname "$0")/.."

# Find the Python environment that has Kokoro installed.
if ! python3 -c "import kokoro" 2>/dev/null; then
  found=""
  for dir in "$HOME/Claude Projects/clock-academy-voice" "$HOME/kokoro" "$HOME/.venvs" "$HOME"; do
    for act in "$dir"/.venv/bin/activate "$dir"/*/bin/activate "$dir"/bin/activate; do
      [ -f "$act" ] || continue
      # shellcheck disable=SC1090
      if (source "$act" && python3 -c "import kokoro") 2>/dev/null; then found="$act"; break 2; fi
    done
  done
  if [ -z "$found" ]; then
    echo "Could not find your Kokoro environment. Activate it first (source <your-env>/bin/activate), then run this again." >&2
    exit 1
  fi
  echo "Using Kokoro environment: $found"
  # shellcheck disable=SC1090
  source "$found"
fi
command -v ffmpeg >/dev/null || { echo "ffmpeg is missing (brew install ffmpeg)." >&2; exit 1; }

[ -d node_modules ] || npm install
python3 scripts/record-answer-labels.py --enable   # skips clips that already exist; safe to re-run
npm run format
npm test

version=$(node -p "require('./version.json').version")
git add -A
git commit -m "v$version Record every spoken answer; the app no longer uses the device voice (English and Spanish)"
git push origin main
echo "Done. Every spoken answer is recorded and published as v$version."
