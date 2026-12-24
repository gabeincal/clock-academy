let speechToken = 0,
  audioTimer = null;
const voiceAudio = new Audio();
voiceAudio.preload = 'auto';
function audioFile(t, lang = 'en') {
  const h = Math.floor(t / 60) % 12 || 12,
    m = t % 60;
  return (
    './audio/' +
    (lang === 'es' ? 'es/' : '') +
    String(h).padStart(2, '0') +
    String(m).padStart(2, '0') +
    '.mp3'
  );
}
function stopSpeech() {
  speechToken++;
  stopInstructionSources();
  setLessonMusicSpeaking(false);
  try {
    window.speechSynthesis?.cancel();
  } catch (e) {}
  clearTimeout(audioTimer);
  voiceAudio.onended = voiceAudio.onerror = voiceAudio.onplaying = null;
  voiceAudio.pause();
  try {
    voiceAudio.currentTime = 0;
  } catch (e) {}
  const b = $('instructionReplay');
  if (b) {
    b.classList.remove('speaking');
    b.setAttribute('aria-pressed', 'false');
  }
}
function audioError(reason) {
  $('audioStatus').textContent =
    tr('Audio could not play. Check your connection and media volume, then tap Hear the time.') +
    (reason ? ' (' + reason + ')' : '');
  visibility('audioStatus', true);
}
function instructionFile(id, lang = 'en') {
  return (
    './audio/instructions/' +
    (lang === 'es' ? 'es' : 'en') +
    '/' +
    id +
    '.mp3' +
    (id === 'quick' ? '?v=2' : '')
  );
}
function instructionClipFile(clip, lang, contextual = false) {
  if (typeof clip !== 'number') return instructionFile(clip, lang);
  if (contextual && lang === 'es') return './' + CONTEXT_TIME_FILES[((clip % 720) + 720) % 720];
  return audioFile(clip, lang);
}
// Decode the whole narration before scheduling it on a single audio timeline.
let instructionContext = null,
  instructionSources = [];
const instructionBuffers = new Map();
const clipBoundsCache = new Map(); // url -> where the speech starts and how long it lasts
function stopInstructionSources() {
  for (const source of instructionSources) {
    source.onended = null;
    try {
      source.stop();
    } catch (e) {}
    try {
      source.disconnect();
    } catch (e) {}
  }
  instructionSources = [];
}
function instructionBounds(buffer) {
  const rate = buffer.sampleRate,
    channel = buffer.getChannelData(0);
  let peak = 0;
  for (const value of channel) peak = Math.max(peak, Math.abs(value));
  if (!peak) return { offset: 0, duration: buffer.duration };
  const threshold = peak * 0.003,
    pad = Math.round(rate * 0.025);
  let start = 0,
    end = channel.length - 1;
  while (start < end && Math.abs(channel[start]) < threshold) start++;
  while (end > start && Math.abs(channel[end]) < threshold) end--;
  start = Math.max(0, start - pad);
  end = Math.min(channel.length, end + pad + 1);
  return { offset: start / rate, duration: (end - start) / rate };
}
function loadInstructionBuffer(ctx, url) {
  if (instructionBuffers.has(url)) {
    const hit = instructionBuffers.get(url);
    instructionBuffers.delete(url);
    instructionBuffers.set(url, hit);
    return hit;
  }
  const promise = fetch(url)
    .then((response) => {
      if (!response.ok) throw Error('recording unavailable');
      return response.arrayBuffer();
    })
    .then((bytes) => ctx.decodeAudioData(bytes))
    .catch((error) => {
      if (instructionBuffers.get(url) === promise) instructionBuffers.delete(url);
      throw error;
    });
  instructionBuffers.set(url, promise);
  while (instructionBuffers.size > 48)
    instructionBuffers.delete(instructionBuffers.keys().next().value);
  return promise;
}
function scheduleInstructions(urls, token, finish, fallback) {
  let settled = false,
    ctx;
  const fail = () => {
    if (settled || token !== speechToken) return;
    settled = true;
    clearTimeout(audioTimer);
    stopInstructionSources();
    fallback();
  };
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) {
      fallback();
      return;
    }
    if (!instructionContext || instructionContext.state === 'closed') {
      instructionBuffers.clear();
      instructionContext = new Context();
    }
    ctx = instructionContext;
    const ready = ctx.state === 'running' ? Promise.resolve() : ctx.resume();
    audioTimer = setTimeout(fail, 3500);
    Promise.all([ready, Promise.all(urls.map((url) => loadInstructionBuffer(ctx, url)))])
      .then(([, buffers]) => {
        if (settled || token !== speechToken) return;
        if (ctx.state !== 'running') {
          fail();
          return;
        }
        let when = ctx.currentTime + 0.035;
        for (let i = 0; i < buffers.length; i++) {
          const buffer = buffers[i],
            { offset, duration } = instructionBounds(buffer);
          const source = ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(ctx.destination);
          instructionSources.push(source);
          if (i === buffers.length - 1)
            source.onended = () => {
              if (token === speechToken) {
                stopInstructionSources();
                finish();
              }
            };
          source.start(when, offset, duration);
          when += duration;
        }
        settled = true;
        clearTimeout(audioTimer);
        audioTimer = setTimeout(
          () => {
            if (token === speechToken) {
              stopInstructionSources();
              finish(tr('playback not started'));
            }
          },
          Math.ceil((when - ctx.currentTime) * 1000) + 5000,
        );
      })
      .catch(fail);
  } catch (e) {
    fail();
  }
}
function playInstructionClips(clips, after) {
  stopSpeech();
  const token = speechToken,
    lang = language,
    button = $('instructionReplay');
  const contextual =
    clips.at(-1) === 'set-this-time' || clips[0] === 'quick' || String(clips[0]).startsWith('map-'); // Map Trail uses the Spanish "a las …" times
  const urls = clips.map(
    (c) => new URL(instructionClipFile(c, lang, contextual), location.href).href,
  );
  let i = 0,
    done = false;
  setLessonMusicSpeaking(true);
  button.classList.add('speaking');
  button.setAttribute('aria-pressed', 'true');
  visibility('audioStatus', false);
  function finish(error) {
    if (done || token !== speechToken) return;
    done = true;
    clearTimeout(audioTimer);
    voiceAudio.pause();
    voiceAudio.onended = voiceAudio.onerror = voiceAudio.onplaying = null;
    button.classList.remove('speaking');
    button.setAttribute('aria-pressed', 'false');
    setLessonMusicSpeaking(false);
    if (error) {
      button.title = tr('Hear instructions again');
      audioError(error);
    }
    if (after) after();
  }
  function next() {
    if (done || token !== speechToken) return;
    if (i === urls.length) {
      finish();
      return;
    }
    clearTimeout(audioTimer);
    const url = urls[i++];
    let advanced = false;
    // Recordings start and end with a little silence. The Web Audio path trims it; here we do the same
    // by starting each clip where its speech starts and moving on where its speech ends.
    const bounds = clipBoundsCache.get(url);
    let endTimer = null;
    function ended() {
      if (advanced || done || token !== speechToken) return;
      advanced = true;
      clearTimeout(endTimer);
      next();
    }
    voiceAudio.onplaying = () => {
      if (token === speechToken) {
        clearTimeout(audioTimer);
        audioTimer = setTimeout(() => finish(tr('playback not started')), 20000);
        if (bounds && !endTimer) endTimer = setTimeout(ended, Math.max(50, bounds.duration * 1000));
      }
    };
    voiceAudio.onended = ended;
    voiceAudio.onerror = () => finish(tr('recording unavailable'));
    try {
      voiceAudio.src = url;
      voiceAudio.muted = false;
      voiceAudio.volume = 1;
      if (bounds && bounds.offset > 0.02)
        voiceAudio.addEventListener(
          'loadedmetadata',
          () => {
            try {
              voiceAudio.currentTime = bounds.offset;
            } catch (e) {}
          },
          { once: true },
        );
      audioTimer = setTimeout(() => finish(tr('playback not started')), 8000);
      const p = voiceAudio.play();
      if (p?.catch) p.catch((e) => finish(e.name));
    } catch (e) {
      finish(e.name);
    }
  }
  // Without Web Audio the clips play one after another; measure their silence first (best effort).
  function nextTrimmed() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context || urls.every((u) => clipBoundsCache.has(u))) {
      next();
      return;
    }
    if (!instructionContext || instructionContext.state === 'closed') {
      instructionBuffers.clear();
      instructionContext = new Context();
    }
    const timeout = setTimeout(next, 1500);
    Promise.all(
      urls.map((u) =>
        loadInstructionBuffer(instructionContext, u).then((buf) =>
          clipBoundsCache.set(u, instructionBounds(buf)),
        ),
      ),
    )
      .catch(() => {})
      .then(() => {
        clearTimeout(timeout);
        if (!done && token === speechToken && i === 0) next();
      });
  }
  if (urls.length > 1) scheduleInstructions(urls, token, finish, nextTrimmed);
  else next();
}
$('instructionReplay').onclick = playQuestionInstructions;
$('replay').onclick = playQuestionInstructions;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopSpeech();
});
function feedbackFile(name, lang = 'en') {
  return './audio/feedback/' + (lang === 'es' ? 'es' : 'en') + '/' + name + '.mp3';
}
function playFeedback(name, after = null) {
  stopSpeech();
  setLessonMusicSpeaking(true);
  const token = speechToken;
  let done = false;
  const finish = () => {
    if (done || token !== speechToken) return;
    done = true;
    clearTimeout(audioTimer);
    setLessonMusicSpeaking(false);
    if (after) after();
  };
  voiceAudio.onplaying = () => {
    if (token === speechToken) {
      clearTimeout(audioTimer);
      audioTimer = setTimeout(finish, 8000);
    }
  };
  voiceAudio.onended = finish;
  voiceAudio.onerror = finish;
  try {
    voiceAudio.src = new URL(feedbackFile(name, language), location.href).href;
    voiceAudio.volume = 1;
    voiceAudio.muted = false;
    audioTimer = setTimeout(finish, 5000);
    const promise = voiceAudio.play();
    if (promise?.catch) promise.catch(finish);
  } catch (e) {
    finish();
  }
}

/* Short synthetic mechanical detent: independent of spoken lesson audio. */
let clockClickContext = null,
  clockClickBuffer = null;
function prepareClockClick() {
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!clockClickContext || clockClickContext.state === 'closed') {
      clockClickContext = new Context();
      const rate = clockClickContext.sampleRate;
      clockClickBuffer = clockClickContext.createBuffer(1, Math.ceil(rate * 0.024), rate);
      const samples = clockClickBuffer.getChannelData(0);
      let seed = 73;
      for (let i = 0; i < samples.length; i++) {
        const t = i / rate;
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const noise = (seed / 4294967296) * 2 - 1;
        const envelope = Math.min(1, t / 0.0005) * Math.exp(-t / 0.0035);
        samples[i] =
          envelope *
          (0.36 * noise +
            0.38 * Math.sin(2 * Math.PI * 1350 * t) +
            0.26 * Math.sin(2 * Math.PI * 2350 * t));
      }
    }
    if (clockClickContext.state === 'suspended' || clockClickContext.state === 'interrupted')
      Promise.resolve(clockClickContext.resume()).catch(() => {});
  } catch (e) {}
}
function playClockClick(kind) {
  try {
    const ctx = clockClickContext;
    if (!ctx || !clockClickBuffer) return;
    if (ctx.state !== 'running') {
      if (kind === 'tap' && (ctx.state === 'suspended' || ctx.state === 'interrupted'))
        Promise.resolve(ctx.resume())
          .then(() => {
            if (ctx === clockClickContext && ctx.state === 'running') playClockClick(kind);
          })
          .catch(() => {});
      return;
    }
    const source = ctx.createBufferSource(),
      gain = ctx.createGain();
    source.buffer = clockClickBuffer;
    source.playbackRate.value = kind === 'snap' ? 0.83 : 1;
    gain.gain.value = kind === 'snap' ? 0.15 : kind === 'tap' ? 0.13 : 0.11;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    source.start();
  } catch (e) {}
}

/* One shared feedback handler for real button activations, including dynamic mini-games. */
function buttonFeedbackTarget(event) {
  if (!event.isTrusted || event.defaultPrevented) return null;
  const button = event.target?.closest?.('button');
  return button && !button.disabled && button.getAttribute('aria-disabled') !== 'true'
    ? button
    : null;
}
function initButtonFeedback() {
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (buttonFeedbackTarget(event)) prepareClockClick();
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'click',
    (event) => {
      if (!buttonFeedbackTarget(event)) return;
      prepareClockClick();
      clockHaptic('tap');
    },
    true,
  );
}
initButtonFeedback();

// Original instrumental welcome loop, local and independent of lesson audio.
// The recorded loop is mixed quietly; Web Audio can mute it reliably on iOS.
const WELCOME_AUDIO_FILES = ['ambient', 'english', 'espanol', 'calm-1', 'calm-2'];
const CALM_MUSIC_TRACKS = ['calm-1', 'calm-2'];
function chooseCalmTrack(random = Math.random) {
  return CALM_MUSIC_TRACKS[
    Math.min(CALM_MUSIC_TRACKS.length - 1, Math.floor(random() * CALM_MUSIC_TRACKS.length))
  ];
}
const calmTrack = chooseCalmTrack();
function welcomeAudioFile(name, version = APP_VERSION) {
  return './audio/welcome/' + name + '.mp3?v=' + encodeURIComponent(version);
}
function welcomeMusicWanted(visible, enabled) {
  return visible && enabled;
}
let welcomeMusicEnabled = true;
try {
  welcomeMusicEnabled = localStorage.getItem('clock-academy-welcome-music') !== 'off';
} catch (e) {}
let welcomeContext = null,
  welcomeGain = null,
  welcomeBuffer = null,
  welcomeLoading = false,
  welcomeSource = null;
let welcomeVoiceToken = 0,
  welcomeVoiceTimeout = null;
let lessonMusicSpeaking = false,
  welcomeOffset = 0,
  welcomeStartedAt = 0;
function musicVisible() {
  return !document.hidden && !portraitNoticeOpen();
}
function musicGain(speaking) {
  return speaking ? 0.38 : 0.65;
}
function setLessonMusicSpeaking(value) {
  if (lessonMusicSpeaking === value) return;
  lessonMusicSpeaking = value;
  syncWelcomeAudio();
}
const welcomeVoice = new Audio();
welcomeVoice.preload = 'auto';
function welcomeVisible() {
  return !document.hidden && !portraitNoticeOpen() && !$('welcome').classList.contains('hidden');
}
function refreshWelcomeMusicButton() {
  for (const b of document.querySelectorAll('[data-music-toggle]')) {
    b.setAttribute('aria-pressed', String(welcomeMusicEnabled));
    b.setAttribute('aria-label', tr('Background music'));
    b.title = tr(welcomeMusicEnabled ? 'Turn music off' : 'Turn music on');
  }
}
function nativeWelcomeAudio() {
  const cap = window.Capacitor;
  if (!cap?.isNativePlatform?.() || !cap.isPluginAvailable?.('ClockWelcomeAudio')) return null;
  return cap.Plugins?.ClockWelcomeAudio || null;
}
function setNativeWelcomeAudio(play) {
  const plugin = nativeWelcomeAudio();
  if (!plugin?.setState) return false;
  Promise.resolve(plugin.setState({ play, duck: lessonMusicSpeaking, track: calmTrack })).catch(
    () => {},
  );
  return true;
}
function stopWelcomeMusic() {
  setNativeWelcomeAudio(false);
  if (welcomeSource) {
    if (welcomeBuffer?.duration)
      welcomeOffset =
        (welcomeOffset + Math.max(0, welcomeContext.currentTime - welcomeStartedAt)) %
        welcomeBuffer.duration;
    try {
      welcomeSource.stop();
    } catch (e) {}
    welcomeSource.disconnect();
    welcomeSource = null;
  }
}
function stopWelcomeVoice() {
  welcomeVoiceToken++;
  clearTimeout(welcomeVoiceTimeout);
  welcomeVoice.onended = welcomeVoice.onerror = null;
  welcomeVoice.pause();
  try {
    welcomeVoice.currentTime = 0;
  } catch (e) {}
  const native = nativeWelcomeAudio();
  if (native?.stopAnnouncement) Promise.resolve(native.stopAnnouncement()).catch(() => {});
}
function syncWelcomeAudio(tryResume = false) {
  if (!musicVisible()) {
    stopWelcomeVoice();
    stopWelcomeMusic();
    return;
  }
  if (!welcomeMusicWanted(true, welcomeMusicEnabled)) {
    stopWelcomeMusic();
    return;
  }
  if (setNativeWelcomeAudio(true)) {
    if (welcomeSource) {
      try {
        welcomeSource.stop();
      } catch (e) {}
      welcomeSource.disconnect();
      welcomeSource = null;
    }
    return;
  }
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!welcomeContext || welcomeContext.state === 'closed') {
      welcomeContext = new Context();
      welcomeGain = welcomeContext.createGain();
      welcomeGain.gain.value = 0;
      welcomeGain.connect(welcomeContext.destination);
      welcomeContext.onstatechange = () => {
        if (welcomeContext.state === 'running') syncWelcomeAudio();
      };
      tryResume = true;
    }
    const ctx = welcomeContext;
    if (ctx.state !== 'running' && tryResume)
      Promise.resolve(ctx.resume())
        .then(() => {
          if (ctx === welcomeContext) syncWelcomeAudio();
        })
        .catch(() => {});
    if (!welcomeBuffer && !welcomeLoading) {
      welcomeLoading = true;
      fetch(welcomeAudioFile(calmTrack))
        .then((r) => {
          if (!r.ok) throw Error('Music unavailable');
          return r.arrayBuffer();
        })
        .then((b) => ctx.decodeAudioData(b))
        .then((b) => {
          welcomeBuffer = b;
          welcomeLoading = false;
          syncWelcomeAudio();
        })
        .catch(() => {
          welcomeLoading = false;
        });
    }
    if (!welcomeBuffer || ctx.state !== 'running') return;
    const volume = musicGain(lessonMusicSpeaking),
      now = ctx.currentTime;
    welcomeGain.gain.cancelScheduledValues(now);
    welcomeGain.gain.setTargetAtTime(volume, now, 0.035);
    if (!welcomeSource) {
      welcomeSource = ctx.createBufferSource();
      welcomeSource.buffer = welcomeBuffer;
      welcomeSource.loop = true;
      welcomeSource.connect(welcomeGain);
      welcomeStartedAt = ctx.currentTime;
      welcomeSource.start(0, welcomeOffset);
    }
  } catch (e) {
    stopWelcomeMusic();
  }
}
function announceWelcomeLanguage(lang) {
  if (!welcomeVisible() || !['en', 'es'].includes(lang)) return;
  stopWelcomeVoice();
  const token = welcomeVoiceToken;
  refreshWelcomeMusicButton();
  syncWelcomeAudio(true);
  // Play the confirmation through the native mixer when available, without touching the music loop.
  const native = nativeWelcomeAudio();
  if (native?.announceLanguage) {
    Promise.resolve(native.announceLanguage({ lang })).catch(() => {});
    return;
  }
  const finish = () => {
    if (token !== welcomeVoiceToken) return;
    stopWelcomeVoice();
  };
  welcomeVoice.onended = welcomeVoice.onerror = finish;
  try {
    welcomeVoice.src = welcomeAudioFile(lang === 'es' ? 'espanol' : 'english');
    welcomeVoice.volume = 1;
    welcomeVoice.muted = false;
    welcomeVoiceTimeout = setTimeout(finish, 6000);
    const p = welcomeVoice.play();
    if (p?.catch) p.catch(finish);
  } catch (e) {
    finish();
  }
}
function initWelcomeAudio() {
  refreshWelcomeMusicButton();
  for (const button of document.querySelectorAll('[data-music-toggle]'))
    button.onclick = () => {
      welcomeMusicEnabled = !welcomeMusicEnabled;
      persist('clock-academy-welcome-music', welcomeMusicEnabled ? 'on' : 'off');
      refreshWelcomeMusicButton();
      syncWelcomeAudio(true);
    };
  // Safari/WKWebView may require a real user gesture before starting audio.
  const unlock = (e) => {
    if (musicVisible() && e.isTrusted && !e.target?.closest?.('[data-music-toggle]'))
      syncWelcomeAudio(true);
  };
  for (const event of ['touchend', 'pointerup', 'click', 'keydown'])
    document.addEventListener(event, unlock, { capture: true, passive: true });
  const observer = new MutationObserver(() => {
    if (!welcomeVisible()) stopWelcomeVoice();
    syncWelcomeAudio();
  });
  observer.observe($('welcome'), { attributes: true, attributeFilter: ['class'] });
  observer.observe($('portraitNotice'), { attributes: true, attributeFilter: ['open'] });
  document.addEventListener('visibilitychange', () => syncWelcomeAudio(!document.hidden));
  window.addEventListener('pageshow', () => syncWelcomeAudio(true));
  window.addEventListener('pagehide', () => {
    stopWelcomeVoice();
    stopWelcomeMusic();
  });
  syncWelcomeAudio(true);
}
initWelcomeAudio();

/* Dynamic duration stories: device narration until dedicated recordings are available. */
function playDurationNarration(text, after) {
  stopSpeech();
  // Once every line is recorded, the app never uses the device voice.
  if (ANSWER_LABELS_READY) {
    after?.();
    return;
  }
  const token = speechToken,
    button = $('instructionReplay');
  let done = false;
  function finish() {
    if (done || token !== speechToken) return;
    done = true;
    clearTimeout(audioTimer);
    setLessonMusicSpeaking(false);
    button.classList.remove('speaking');
    button.setAttribute('aria-pressed', 'false');
    after?.();
  }
  try {
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      finish();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'es' ? 'es-ES' : 'en-US';
    utterance.rate = 0.9;
    const voice = synth.getVoices().find((v) => v.localService && v.lang === utterance.lang);
    if (voice) utterance.voice = voice;
    utterance.onend = finish;
    utterance.onerror = finish;
    button.classList.add('speaking');
    button.setAttribute('aria-pressed', 'true');
    audioTimer = setTimeout(() => {
      try {
        synth.cancel();
      } catch (e) {}
      finish();
    }, 20000);
    setLessonMusicSpeaking(true);
    synth.speak(utterance);
  } catch (e) {
    finish();
  }
}
