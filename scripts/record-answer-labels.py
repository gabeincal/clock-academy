#!/usr/bin/env python3
"""Record every spoken "The answer was …" label with the established Kokoro voices.
English af_heart, Spanish ef_dora, speed 0.9, 24 kHz mono MP3 at 48 kbps.
Run from the activated Kokoro environment: python3 scripts/record-answer-labels.py --enable
--enable turns the recordings on (and stops the app using the device voice) and bumps the version.
"""
import argparse, json, os, re, subprocess, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "instruction-assets.js"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--enable", action="store_true", help="Enable complete recordings and bump release version.")
parser.add_argument("--force", action="store_true", help="Regenerate already valid MP3s.")
args = parser.parse_args()
catalog = json.loads(subprocess.check_output(["node", "-e",
    "const fs=require('node:fs'),vm=require('node:vm');console.log(JSON.stringify(vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8')+';({ids:ANSWER_RECORDING_IDS,spoken:ANSWER_SPOKEN})')))",
    str(MANIFEST)], text=True))
from kokoro import KPipeline
import numpy as np
import soundfile as sf
voices = {"en": ("a", "af_heart"), "es": ("e", "ef_dora")}
jobs = [(lang, ident, catalog["spoken"][lang][i]) for lang in voices for i, ident in enumerate(catalog["ids"])]
def valid(path):
    if not path.is_file() or path.stat().st_size < 500:
        return False
    return subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0",
        "-show_entries", "stream=codec_name", "-of", "csv=p=0", str(path)],
        stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True).stdout.strip() == "mp3"

TRIM = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse"
def trim(path):
    with tempfile.TemporaryDirectory(dir=path.parent) as folder:
        out = Path(folder)/"trimmed.mp3"
        subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(path), "-af", TRIM,
            "-ac", "1", "-ar", "24000", "-b:a", "48k", str(out)], check=True)
        if valid(out):
            os.replace(out, path)

pipelines = {}
for i, (lang, ident, sentence) in enumerate(jobs, 1):
    path = ROOT / "audio" / "instructions" / lang / (ident + ".mp3")
    if not args.force and valid(path):
        print(f"[{i}/{len(jobs)}] existing {lang}/{ident}", flush=True)
        continue
    path.parent.mkdir(parents=True, exist_ok=True)
    code, voice = voices[lang]
    if lang not in pipelines:
        pipelines[lang] = KPipeline(lang_code=code, repo_id="hexgrad/Kokoro-82M")
    chunks = [np.asarray(audio, dtype=np.float32).reshape(-1)
        for _, _, audio in pipelines[lang](sentence, voice=voice, speed=0.9)]
    if not chunks or not any(chunk.size for chunk in chunks):
        raise RuntimeError(f"No audio for {lang}/{ident}")
    with tempfile.TemporaryDirectory(dir=path.parent) as folder:
        wav, mp3 = Path(folder)/"source.wav", Path(folder)/"output.mp3"
        sf.write(wav, np.concatenate(chunks), 24000)
        subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i",
            str(wav), "-ac", "1", "-ar", "24000", "-b:a", "48k", str(mp3)], check=True)
        if not valid(mp3):
            raise RuntimeError(f"Invalid audio for {lang}/{ident}")
        os.replace(mp3, path)
        trim(path)
    print(f"[{i}/{len(jobs)}] {lang}/{ident}: {sentence}", flush=True)

for lang, ident, _ in jobs:
    assert valid(ROOT/"audio"/"instructions"/lang/(ident+".mp3")), (lang,ident)
print(f"SUCCESS: all {len(jobs)} bilingual MP3 recordings verified.", flush=True)

count_pattern = re.compile(r"const ANSWER_RECORDED_COUNT = (\d+);")
text = MANIFEST.read_text()
found_count = count_pattern.search(text)
if found_count and int(found_count.group(1)) != len(catalog["ids"]):
    MANIFEST.write_text(count_pattern.sub(f"const ANSWER_RECORDED_COUNT = {len(catalog['ids'])};", text, count=1))
    version = json.loads((ROOT/"version.json").read_text())["version"]
    major, minor = version.split(".")
    subprocess.run(["node", str(ROOT/"scripts"/"bump-version.cjs"), f"{major}.{int(minor)+1}"], check=True)
    print("Newly recorded answers switched on.", flush=True)
if args.enable:
    source = MANIFEST.read_text()
    pattern = re.compile(r"const ANSWER_LABELS_READY\s*=\s*(true|false);")
    found = pattern.search(source)
    if not found:
        raise RuntimeError("answer-labels readiness flag not found in instruction-assets.js; inspect manifest.")
    if found.group(1) == "false":
        MANIFEST.write_text(pattern.sub("const ANSWER_LABELS_READY = true;", source, count=1))
        version = json.loads((ROOT/"version.json").read_text())["version"]
        major, minor = version.split(".")
        next_version = f"{major}.{int(minor)+1}"
        subprocess.run(["node", str(ROOT/"scripts"/"bump-version.cjs"), next_version], check=True)
        print(f"Recordings enabled in v{next_version}.", flush=True)
    else:
        print("Recordings already enabled; version unchanged.", flush=True)
print("Run npm test, then commit the generated recordings and release files.")
