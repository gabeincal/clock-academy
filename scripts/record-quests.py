#!/usr/bin/env python3
"""Record narration for the extra story quests (MORE_QUESTS and NEW_SCENE_QUESTS in quests.js).
Voices as everywhere else: English af_heart, Spanish ef_dora, speed 0.9, mono MP3 48 kbps.
Per quest: <id>-read (the question) and <id>-at (the statement, followed in the app by the time).
Run from the activated Kokoro environment. Existing valid files are skipped.
Then `node scripts/enable-quests.cjs` switches on every quest whose files are all there.
"""
import argparse, json, os, subprocess, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--force", action="store_true", help="Regenerate already valid MP3s.")
args = parser.parse_args()
quests = json.loads(subprocess.check_output(["node", "-e",
    "const fs=require('node:fs'),vm=require('node:vm');"
    "console.log(JSON.stringify(vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8')+';[...MORE_QUESTS,...NEW_SCENE_QUESTS]')))",
    str(ROOT / "quests.js")], text=True))
# quest row: id, titleEn, titleEs, statementEn, statementEs, questionEn, questionEs
catalog = {}
for q in quests:
    catalog[q[0] + "-at"] = {"en": q[3] + " at", "es": q[4]}
    catalog[q[0] + "-read"] = {"en": q[5], "es": q[6]}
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
print(f"SUCCESS: all {len(jobs)} recordings verified.", flush=True)
