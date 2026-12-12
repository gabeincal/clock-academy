#!/usr/bin/env python3
"""Generate Clock Academy duration narration using the established Kokoro voices.
Run from the existing activated Kokoro environment: python3 scripts/record-duration.py
Use --enable after recording to atomically enable the audio manifest and bump the app version.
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
    "const fs=require('node:fs'),vm=require('node:vm');console.log(JSON.stringify(vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8')+';DURATION_NARRATION_TEXT')))",
    str(MANIFEST)], text=True))
from kokoro import KPipeline
import numpy as np
import soundfile as sf
voices = {"en": ("a", "af_heart"), "es": ("e", "ef_dora")}
jobs = [(lang, ident, texts[lang]) for lang in voices for ident, texts in catalog.items()]
def valid(path):
    if not path.is_file() or path.stat().st_size < 500:
        return False
    return subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0",
        "-show_entries", "stream=codec_name", "-of", "csv=p=0", str(path)],
        stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True).stdout.strip() == "mp3"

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
    print(f"[{i}/{len(jobs)}] {lang}/{ident}: {sentence}", flush=True)

for lang, ident, _ in jobs:
    assert valid(ROOT/"audio"/"instructions"/lang/(ident+".mp3")), (lang,ident)
print(f"SUCCESS: all {len(jobs)} bilingual MP3 recordings verified.", flush=True)

if args.enable:
    source = MANIFEST.read_text()
    marker = "const DURATION_RECORDINGS_READY=false;"
    if marker in source:
        version = json.loads((ROOT/"version.json").read_text())["version"]
        major, minor = version.split(".")
        next_version = f"{major}.{int(minor)+1}"
        files = ["index.html","package.json","package-lock.json","sw.js","version.json"]
        updates = {}
        for name in files:
            p = ROOT/name
            text = p.read_text()
            if version not in text:
                raise RuntimeError(f"Missing current version in {name}")
            updates[p] = text.replace(version,next_version)
        updates[MANIFEST] = source.replace(marker,"const DURATION_RECORDINGS_READY=true;",1)
        for p, text in updates.items():
            p.write_text(text)
        print(f"Recordings enabled in v{next_version}.", flush=True)
    elif "const DURATION_RECORDINGS_READY=true;" not in source:
        raise RuntimeError("Unexpected readiness marker; inspect manifest.")
    else:
        print("Recordings already enabled; version unchanged.", flush=True)
print("Run npm test, then commit the generated recordings and release files.")
