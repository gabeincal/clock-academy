'use strict';
const $ = (id) => document.getElementById(id),
  steps = [60, 30, 15, 5, 1],
  names = ['Full hours', 'Half hours', 'Quarter hours', 'Five minutes', 'Every minute'];
let mode = 'read',
  level = 0,
  target = 0,
  shown = 0,
  round = 0,
  correct = 0,
  locked = false,
  finished = false,
  drag = null,
  variant = 0,
  roundLength = 10;
let scores = {};
try {
  scores = JSON.parse(localStorage.getItem('clock-academy-scores') || '{}') || {};
} catch (e) {}
let player = 'anonymous';
const ageGroups = [
  ['explorer', 'Explorer', 'Grades 1–2', 0, '☀️'],
  ['scout', 'Scout', 'Grades 3–5', 2, '🧭'],
  ['adventurer', 'Adventurer', 'Grades 6–8', 3, '⛰️'],
  ['grownup', 'Grown-up', 'Grade 8+', 4, '✦'],
];
const mod = (n, m) => ((n % m) + m) % m;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function fmt(t, military = false, period = false) {
  t = mod(t, 1440);
  let h = Math.floor(t / 60),
    m = String(t % 60).padStart(2, '0');
  return military
    ? String(h).padStart(2, '0') + ':' + m
    : (h % 12 || 12) + ':' + m + (period ? (h < 12 ? tr(' AM') : tr(' PM')) : '');
}
function setting() {
  return mode === 'set' || mode === 'listen';
}
function save() {
  persist('clock-academy-scores', JSON.stringify(scores));
}
function el(tag, attrs, parent) {
  let e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  parent.append(e);
  return e;
}
for (let i = 0; i < 60; i++) {
  let a = (i * Math.PI) / 30,
    r = i % 5 === 0 ? 145 : 155;
  el(
    'line',
    {
      x1: 180 + r * Math.sin(a),
      y1: 180 - r * Math.cos(a),
      x2: 180 + 160 * Math.sin(a),
      y2: 180 - 160 * Math.cos(a),
      stroke: i % 5 === 0 ? '#596258' : '#b9b7a5',
      'stroke-width': i % 5 === 0 ? 3 : 1.5,
    },
    $('ticks'),
  );
}
for (let i = 1; i <= 12; i++) {
  let a = (i * Math.PI) / 6;
  let n = el(
    'text',
    {
      x: 180 + 123 * Math.sin(a),
      y: 180 - 123 * Math.cos(a),
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      'font-size': 25,
      'font-weight': 750,
      fill: '#344d40',
    },
    $('numbers'),
  );
  n.textContent = i;
}
function draw() {
  let t = mod(shown, 720);
  $('hour').setAttribute('transform', `rotate(${t / 2} 180 180)`);
  $('minute').setAttribute('transform', `rotate(${(t % 60) * 6} 180 180)`);
  $('clock').setAttribute(
    'aria-label',
    setting()
      ? tr('Interactive analog clock. Use the adjustment buttons or drag the hands.')
      : tr('Analog clock question'),
  );
}
function questionDotState(i, answered, total) {
  return i < answered ? 'done' : i === answered && answered < total ? 'current' : 'pending';
}
function renderQuestionCounter() {
  const dots = $('bar');
  $('round').textContent = tr('Question {n} of {total}', {
    n: Math.min(round + 1, roundLength),
    total: roundLength,
  });
  dots.replaceChildren();
  for (let i = 0; i < roundLength; i++) {
    const dot = document.createElement('span');
    dot.className = 'questionDot ' + questionDotState(i, round, roundLength);
    dots.append(dot);
  }
}
function setActionLabel(key) {
  $('actionLabel').textContent = tr(key);
  $('action').classList.toggle('checking', key === 'Check my time' || key === 'Check again');
}
function controls() {
  $('gameScreen').dataset.activeMode = mode;
  document.querySelectorAll('[data-level]').forEach((b) => {
    b.classList.toggle('active', +b.dataset.level === level);
    b.setAttribute('aria-pressed', +b.dataset.level === level);
  });
}
let advanceTimer = null,
  clockRetryPending = false;
function cancelAdvance() {
  stopMiniTimer();
  miniPaused = false;
  clearTimeout(advanceTimer);
  advanceTimer = null;
  visibility('successOverlay', false);
  $('feedback').classList.remove('celebrating');
}
function advance() {
  cancelAdvance();
  if (portraitNoticeOpen()) return;
  if (!locked || finished) return;
  if (round === roundLength) result();
  else {
    question();
  }
}
/* No repeats within one mission: remember what this mission has already shown. */
function missionSeenList() {
  const m = activeRunMission(learner(), dailyRun);
  if (!m) return null;
  return m.seen || (m.seen = []);
}
function freshForMission(key, make, tries = 40) {
  const seen = missionSeenList();
  let value = make(),
    k = key(value);
  for (let i = 0; seen && seen.includes(k) && i < tries; i++) {
    value = make();
    k = key(value);
  }
  if (seen && !seen.includes(k)) seen.push(k);
  return value;
}
function reset() {
  cancelAdvance();
  const m = activeRunMission(learner(), dailyRun);
  round = m?.answers?.length || 0;
  correct = m?.answers?.filter((a) => a.ok).length || 0;
  finished = false;
  question();
}
function visibility(id, show) {
  $(id).classList.toggle('hidden', !show);
}
function question() {
  clockRetryPending = false;
  visibility('clockRetrySkip', false);
  currentInstruction = null;
  instructionPending = false;
  $('instructionReplay').disabled = false;
  stopMiniTimer();
  miniPaused = false;
  visibility('miniBoard', false);
  visibility('miniTimer', false);
  $('questStrip').classList.remove('miniQuest');
  const m = activeRunMission(learner(), dailyRun);
  if (m?.plan) mode = m.plan[round] || mode;
  controls();
  $('gameScreen').classList.remove('round-finished');
  cancelAdvance();
  stopSpeech();
  drag = null;
  locked = false;
  finished = false;
  const seenNow = missionSeenList() || [],
    quest = nextQuest(seenNow.filter((x) => x.startsWith('quest:')).map((x) => x.slice(6)));
  if (!miniModes.includes(mode) && missionSeenList()) seenNow.push('quest:' + quest[0]);
  let step = steps[level],
    old = target,
    review = chooseReviewTarget(old);
  const allowed = questTargets(quest[0], step, mode === 'digital');
  const usesTime = ![
      'calendar',
      'duration',
      'map',
      'world',
      'stopwatch',
      'food',
      'elapsed',
      'routine',
    ].includes(mode),
    seenTime = (t) => seenNow.includes('time:' + t),
    fresh = allowed.filter((t) => t !== old && !seenTime(t)),
    fallback = allowed.filter((t) => t !== old);
  target =
    review !== null && allowed.includes(review) && review !== old && !seenTime(review)
      ? review
      : pick(fresh.length ? fresh : fallback.length ? fallback : allowed);
  if (usesTime && missionSeenList()) seenNow.push('time:' + target);
  variant =
    mode === 'digital' && m?.plan
      ? m.plan.slice(0, round).filter((x) => x === 'digital').length % 2
      : round % 2;
  shown = setting() ? 360 : target;
  renderQuest(quest, language, mode, fmt(target));
  setInstruction({ questId: quest[0], time: target, variant });
  renderQuestionCounter();
  $('streak').textContent = tr('{n} correct', { n: correct });
  $('currentLevel').textContent = tr('Level {n} · {name}', {
    n: level + 1,
    name: tr(names[level]),
  });
  $('feedback').textContent = '';
  $('feedback').className = 'feedback';
  $('options').replaceChildren();
  visibility('target', false);
  visibility('replay', mode === 'listen');
  visibility('audioStatus', false);
  $('replay').setAttribute('aria-label', tr('🔊 Hear the time'));
  $('replay').title = tr('🔊 Hear the time');
  visibility('adjust', false);
  const audioStatus = $('audioStatus'),
    feedback = $('feedback');
  $('target').after(audioStatus);
  if (setting()) $('prompt').before(feedback);
  else $('options').after(feedback);
  visibility('minuteAdjust', level !== 0);
  visibility('clock', mode !== 'digital');
  visibility('legend', false);
  visibility('digital', mode === 'digital');
  visibility('action', setting());
  setActionLabel('Check my time');
  $('clock').style.cursor = setting() ? 'grab' : 'default';
  $('target').textContent = fmt(target);
  $('prompt').textContent =
    mode === 'listen'
      ? tr('Listen and set the clock')
      : setting()
        ? tr('Set the clock to…')
        : mode === 'read'
          ? ''
          : variant === 0
            ? ''
            : tr('What is this in AM/PM time?');
  $('hint').textContent =
    mode === 'listen'
      ? ''
      : setting()
        ? tr('Drag either clock hand.')
        : mode === 'read'
          ? ''
          : tr('Remember: noon is 12:00 PM and midnight is 12:00 AM.');
  if (miniModes.includes(mode)) {
    renderMiniGame();
    playQuestionInstructions();
    return;
  }
  draw();
  if (mode === 'digital') $('digital').textContent = fmt(target, variant === 1, variant === 0);
  if (!setting()) {
    let range = mode === 'digital' ? 1440 : 720,
      choices = new Set([target]);
    let offsets = [step, -step, 60, -60, 120, -120, 180, -180, 720];
    while (choices.size < 4) {
      let n = mod(target + pick(offsets), range);
      choices.add(n);
      if (choices.size < 4) choices.add(Math.floor(Math.random() * (range / step)) * step);
    }
    let a = [...choices].slice(0, 4);
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    a.forEach((t) => {
      let b = document.createElement('button');
      b.textContent = fmt(
        t,
        mode === 'digital' && variant === 0,
        mode === 'digital' && variant === 1,
      );
      b.dataset.time = t;
      b.onclick = () => answer(t === target, b);
      $('options').append(b);
    });
  }
  playQuestionInstructions();
}
const funPraise = [
  ['fun-01', '★ Holy guacamole!'],
  ['fun-02', '★ Cracking good job!'],
  ['fun-03', '★ Boom shakalaka!'],
  ['fun-04', "★ You're a clock ninja!"],
  ['fun-05', '★ Sweet potatoes!'],
  ['fun-06', '★ Easy peasy, lemon squeezy!'],
  ['fun-07', '★ Fantastic bananas!'],
  ['fun-08', '★ Winner winner, chicken dinner!'],
  ['fun-09', '★ Tick tock, you rock!'],
  ['fun-10', "★ That's how we roll!"],
  ['fun-11', '★ Look at you, smarty pants!'],
  ['fun-12', '★ Oh my tick tock!'],
  ['fun-13', '★ Awesomesauce!'],
  ['fun-14', '★ High five, superstar!'],
  ['fun-15', '★ What a clever cookie!'],
  ['fun-16', '★ Great googly moogly!'],
  ['fun-17', "★ You're on fire, little genius!"],
  ['fun-18', '★ Somebody give this kid a trophy!'],
  ['fun-19', '★ Ding ding ding! We have a winner!'],
  ['fun-20', '★ Even my socks are impressed!'],
];
let praiseBag = [],
  lastPraise = null;
function nextPraise() {
  if (!praiseBag.length) {
    praiseBag = funPraise.slice();
    for (let i = praiseBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [praiseBag[i], praiseBag[j]] = [praiseBag[j], praiseBag[i]];
    }
    if (praiseBag.at(-1)[0] === lastPraise) {
      [praiseBag[0], praiseBag[praiseBag.length - 1]] = [
        praiseBag[praiseBag.length - 1],
        praiseBag[0],
      ];
    }
  }
  const phrase = praiseBag.pop();
  lastPraise = phrase[0];
  return phrase;
}
function answer(ok, b) {
  if (locked) return;
  const scoredCorrect = ok && !clockRetryPending;
  clockRetryPending = false;
  visibility('clockRetrySkip', false);
  instructionPending = false;
  $('instructionReplay').disabled = true;
  stopSpeech();
  if (mode === 'listen') {
    $('replay').setAttribute('aria-label', tr('🔊 Hear again'));
    $('replay').title = tr('🔊 Hear again');
    visibility('audioStatus', false);
  }
  locked = true;
  round++;
  recordJourneyAnswer(scoredCorrect);
  if (scoredCorrect) {
    correct++;
    scores[player] = (scores[player] || 0) + 1;
    save();
  }
  $('feedback').className = 'feedback ' + (ok ? 'good' : 'bad');
  $('feedback').textContent = ok
    ? ''
    : tr('Good try! The answer was ') +
      fmt(target, mode === 'digital' && variant === 0, mode === 'digital' && variant === 1) +
      '.';
  $('options')
    .querySelectorAll('button')
    .forEach((x) => {
      x.disabled = true;
      if (+x.dataset.time === target) x.classList.add('correct');
    });
  if (b && !ok) b.classList.add('wrong');
  if (!ok && !miniModes.includes(mode)) speakAnswerWas(fmt(target), target);
  if (miniModes.includes(mode)) finishMiniGame(ok);
  if (setting()) {
    if (!ok) $('feedback').textContent = clockCorrectionText(shown, target);
    $('hint').textContent = '';
  }
  $('streak').textContent = tr('{n} correct', { n: correct });
  renderQuestionCounter();
  visibility('action', !ok);
  setActionLabel(round === roundLength ? 'See results' : 'Next question');
  if (ok) {
    const praise = nextPraise();
    $('successMessage').textContent = tr(praise[1]);
    visibility('successOverlay', true);
    advanceTimer = setTimeout(advance, 9000);
    const started = performance.now(),
      answerRound = round;
    playFeedback(praise[0], () => {
      if (!advanceTimer || !locked || finished || round !== answerRound || document.hidden) return;
      clearTimeout(advanceTimer);
      advanceTimer = setTimeout(advance, Math.max(200, 1200 - (performance.now() - started)));
    });
  }
}
function celebrateLevel() {
  const layer = $('levelConfetti');
  layer.replaceChildren();
  if (correct < passCount(roundLength) || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return;
  const colors = ['#668b79', '#b86951', '#d6b369', '#39736e', '#bfa47e', '#a5bd91'];
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('span'),
      angle = (i / 36) * Math.PI * 2,
      dist = 90 + Math.random() * 170;
    p.style.setProperty('--x', Math.cos(angle) * dist + 'px');
    p.style.setProperty('--y', Math.sin(angle) * dist + 'px');
    p.style.setProperty('--spin', (i % 2 ? 1 : -1) * (180 + Math.random() * 360) + 'deg');
    p.style.setProperty('--delay', Math.random() * 180 + 'ms');
    p.style.setProperty('--color', colors[i % colors.length]);
    layer.append(p);
  }
}
function nativeReviewPlugin() {
  return window.Capacitor?.isNativePlatform?.() && window.Capacitor?.getPlatform?.() === 'ios'
    ? window.Capacitor?.Plugins?.ClockReview
    : null;
}
/* window.print() does nothing in the iOS app's web view, so use the native print sheet. */
function printCertificate(name, cap = window.Capacitor, print = () => window.print()) {
  const plugin = cap?.isNativePlatform?.() ? cap?.Plugins?.ClockPrint : null;
  const jobName = 'Kailuna Academy – ' + (name || tr('Certified Time Master'));
  if (!plugin?.printPage) return print();
  try {
    return Promise.resolve(plugin.printPage({ jobName })).catch(() => {});
  } catch (e) {}
}
function webMissionRatingEligible(complete, passed, native) {
  return complete && passed && !native;
}
function prepareMissionRating(complete, passed) {
  const visible = webMissionRatingEligible(
    complete,
    passed,
    !!window.Capacitor?.isNativePlatform?.(),
  );
  visibility('missionRating', visible);
  visibility('missionRatingThanks', false);
  for (const b of $('missionRating').querySelectorAll('[data-mission-rating]')) {
    const n = +b.dataset.missionRating;
    b.classList.remove('selected');
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', tr(n === 1 ? '1 star' : '{n} stars', { n }));
  }
}
$('missionRating').addEventListener('click', (e) => {
  const b = e.target.closest('[data-mission-rating]');
  if (!b || $('missionRating').classList.contains('hidden')) return;
  const rating = +b.dataset.missionRating;
  for (const star of $('missionRating').querySelectorAll('[data-mission-rating]')) {
    const n = +star.dataset.missionRating;
    star.classList.toggle('selected', n <= rating);
    star.setAttribute('aria-pressed', String(n === rating));
  }
  visibility('missionRatingThanks', true);
});
/* App Store review requests are never automatic: a child could not tell them from a game
   prompt. They only start from the grown-ups area, after the grown-up gate. */
const askGrownUp = () => window.GrownUpGate.ask({ language, tr });
function requestNativeReview() {
  const plugin = nativeReviewPlugin();
  try {
    if (plugin?.requestNow) Promise.resolve(plugin.requestNow()).catch(() => {});
  } catch (e) {}
}
function initGrownUps() {
  visibility('grownupsRate', !!nativeReviewPlugin()?.requestNow);
  $('grownupsOpen').onclick = async () => {
    if (await askGrownUp()) $('grownupsDialog').showModal();
  };
  $('grownupsClose').onclick = () => $('grownupsDialog').close();
  // The grown-up check already happened to open this menu, so the policy opens at once.
  // It is shown inside the app (bundled copy), so it works offline and needs no outside link.
  $('grownupsPrivacy').onclick = () => {
    $('privacyFrame').src = 'privacy.html#' + (language === 'es' ? 'es' : 'en');
    $('privacyDialog').showModal();
  };
  $('privacyClose').onclick = () => $('privacyDialog').close();
  $('grownupsRate').onclick = () => {
    $('grownupsDialog').close();
    requestNativeReview();
  };
}
function result() {
  cancelAdvance();
  stopSpeech();
  visibility('action', true);
  visibility('replay', false);
  visibility('audioStatus', false);
  finished = true;
  recordJourneyRound();
  const p = learner(),
    m = activeRunMission(p, dailyRun),
    complete = !!m && missionComplete(m),
    passed = correct >= passCount(roundLength);
  $('prompt').textContent = complete ? tr('Mission complete!') : tr('Round complete!');
  $('hint').textContent = tr('You got {n} out of {total} correct.', {
    n: correct,
    total: roundLength,
  });
  $('feedback').textContent = complete
    ? passed
      ? tr('Great work! Ready for another go?')
      : tr('Nice practice! Want to try again?')
    : tr('Round complete!');
  $('options').replaceChildren();
  visibility('adjust', false);
  visibility('target', false);
  $('roundTitle').textContent = $('prompt').textContent;
  $('roundScore').textContent = $('hint').textContent;
  $('roundFeedback').textContent = $('feedback').textContent;
  $('roundContinue').textContent = tr("I'm done for today");
  $('roundNextLevel').textContent = tr("Let's have another go!");
  visibility('roundNextLevel', complete);
  $('gameScreen').classList.add('round-finished');
  prepareMissionRating(complete, passed);
  $('roundOverlay').showModal();
  celebrateLevel();
  playFeedback(complete ? 'mission-complete' : 'round-complete');
}
$('roundOverlay').addEventListener('cancel', (e) => e.preventDefault());
function closeRound() {
  $('roundOverlay').close();
  $('levelConfetti').replaceChildren();
  stopSpeech();
}
$('roundContinue').onclick = () => {
  const p = learner(),
    day = dailyRun?.day || localDay(),
    m = p?.missions[day];
  closeRound();
  if (m && missionComplete(m)) {
    showProfiles();
    return;
  }
  if (p) continueMission(day);
};
$('roundNextLevel').onclick = () => {
  const day = dailyRun?.day || localDay();
  closeRound();
  anotherGo(day);
};
function clockAnswerMatches(value, expected) {
  return mod(value, 720) === mod(expected, 720);
}
function clockCorrectionText(value, expected) {
  return tr('You set {actual}. Correct: {expected}.', {
    actual: fmt(value),
    expected: fmt(expected),
  });
}
function checkClockAnswer() {
  if (finished) return;
  if (locked) {
    advance();
    return;
  }
  if (mode === 'food') {
    answer(clockAnswerMatches(shown, target));
    return;
  }
  if (!setting()) return;
  const ok = clockAnswerMatches(shown, target);
  if (!ok && !clockRetryPending) {
    clockRetryPending = true;
    instructionPending = false;
    stopSpeech();
    $('feedback').className = 'feedback bad';
    $('feedback').textContent = clockCorrectionText(shown, target);
    $('hint').textContent = tr('Adjust the hands and check again.');
    if (typeof RETRY_RECORDINGS_READY !== 'undefined' && RETRY_RECORDINGS_READY)
      playInstructionClips([
        'clock-you-set',
        mod(shown, 720),
        'clock-correct',
        mod(target, 720),
        'clock-adjust',
      ]);
    setActionLabel('Check again');
    visibility('clockRetrySkip', true);
    return;
  }
  answer(ok);
}
$('action').onclick = checkClockAnswer;
$('clockRetrySkip').onclick = () => {
  if (setting() && clockRetryPending && !locked && !finished) answer(false);
};
function adjust(n) {
  if (setting() && !locked) {
    interruptQuestionInstructions();
    shown = mod(shown + n, 720);
    draw();
  }
}
document
  .querySelectorAll('[data-adjust]')
  .forEach((b) => (b.onclick = () => adjust(+b.dataset.adjust)));
$('minusMinute').onclick = () => adjust(-steps[level]);
$('plusMinute').onclick = () => adjust(steps[level]);
function angle(e) {
  let p = $('clock').createSVGPoint();
  p.x = e.clientX;
  p.y = e.clientY;
  p = p.matrixTransform($('clock').getScreenCTM().inverse());
  return {
    a: mod((Math.atan2(p.x - 180, 180 - p.y) * 180) / Math.PI, 360),
    r: Math.hypot(p.x - 180, p.y - 180),
  };
}
function distance(a, b) {
  return Math.abs(mod(a - b + 180, 360) - 180);
}
function minuteDragValue(acc) {
  return mod(Math.round(acc), 720);
}
function snapMinuteValue(acc, step) {
  return mod(Math.round(acc / step) * step, 720);
}
function clockHapticMarker(value, hand, minuteStep = 5) {
  return Math.floor(value / (hand === 'h' ? 60 : minuteStep === 1 ? 1 : 5));
}
let lastClockHaptic = -Infinity;
function clockHaptic(kind) {
  const now = performance.now();
  if (kind === 'tick' && now - lastClockHaptic < 30) return;
  if (kind === 'prepare') prepareClockClick();
  else {
    lastClockHaptic = now;
    playClockClick(kind);
  }
  try {
    const native = window.Capacitor?.Plugins?.ClockHaptics;
    if (native?.pulse) {
      Promise.resolve(native.pulse({ kind })).catch(() => {});
      return;
    }
    if (kind !== 'prepare' && typeof navigator.vibrate === 'function')
      navigator.vibrate(kind === 'snap' ? 12 : 6);
  } catch (e) {}
}
function updateClockDrag(e) {
  if (!drag || locked || e.pointerId !== drag.pointerId) return;
  let a = angle(e).a,
    delta = mod(a - drag.last + 180, 360) - 180;
  drag.last = a;
  drag.acc += delta * (drag.hand === 'h' ? 2 : 1 / 6);
  if (drag.hand === 'h') {
    let start = drag.start % 60;
    shown = mod(Math.round((drag.acc - start) / 60) * 60 + start, 720);
  } else shown = minuteDragValue(drag.acc);
  const marker = clockHapticMarker(shown, drag.hand, steps[level]);
  if (marker !== drag.marker) {
    drag.marker = marker;
    drag.moved = true;
    clockHaptic('tick');
  }
  draw();
}
function shouldApplyClockRelease(pointerType, hand, step) {
  return !(pointerType === 'touch' && hand === 'm' && step === 1);
}
function finishClockDrag(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  if (
    e.type === 'pointerup' &&
    !locked &&
    shouldApplyClockRelease(e.pointerType, drag.hand, steps[level])
  )
    updateClockDrag(e);
  if (drag.hand === 'm' && !locked) {
    const before = shown;
    shown = snapMinuteValue(drag.acc, steps[level]);
    if (e.type === 'pointerup' && steps[level] > 1 && (drag.moved || shown !== before))
      clockHaptic('snap');
    draw();
  }
  drag = null;
}
$('clock').addEventListener('pointerdown', (e) => {
  if (
    !setting() ||
    locked ||
    drag ||
    e.isPrimary === false ||
    (e.pointerType === 'mouse' && e.button !== 0)
  )
    return;
  let p = angle(e);
  if (p.r < 20) return;
  interruptQuestionInstructions();
  let h = distance(p.a, mod(shown / 2, 360)),
    m = distance(p.a, (shown % 60) * 6);
  drag = {
    pointerId: e.pointerId,
    hand: steps[level] === 60 ? 'h' : p.r > 100 ? 'm' : h <= m + 8 ? 'h' : 'm',
    last: p.a,
    acc: shown,
    start: shown,
  };
  drag.marker = clockHapticMarker(shown, drag.hand, steps[level]);
  drag.moved = false;
  clockHaptic('prepare');
  $('clock').setPointerCapture(e.pointerId);
  e.preventDefault();
});
$('clock').addEventListener('pointermove', updateClockDrag);
for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture'])
  $('clock').addEventListener(evt, finishClockDrag);
/* Prevent mobile WebKit gesture zoom, but keep normal form interaction. */
function preventGestureZoom(e) {
  if (e.cancelable) e.preventDefault();
}
for (const event of ['gesturestart', 'gesturechange', 'gestureend'])
  document.addEventListener(event, preventGestureZoom, { passive: false });
document.addEventListener(
  'touchmove',
  (e) => {
    if (e.touches.length > 1) preventGestureZoom(e);
  },
  { passive: false },
);
document.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length > 1) preventGestureZoom(e);
  },
  { passive: false },
);
document.addEventListener(
  'dblclick',
  (e) => {
    if (e.target.closest('#gameScreen')) preventGestureZoom(e);
  },
  { passive: false },
);
document.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => {}));
function renderGradeButtons() {
  const box = $('profileGrades');
  box.replaceChildren();
  for (const [id, name, range, _, symbol] of ageGroups) {
    const b = journeyButton(
      symbol + ' ' + tr(range),
      () => {
        $('profileGroup').value = id;
        for (const x of box.children)
          x.setAttribute('aria-pressed', String(x.dataset.grade === id));
        $('profileStartLevel').value = String(gradeStart({ group: id }));
        renderStartLevels();
      },
      'gradeChoice',
    );
    b.dataset.grade = id;
    b.setAttribute('aria-pressed', String($('profileGroup').value === id));
    box.append(b);
  }
}
function renderStartLevels() {
  const box = $('profileLevels');
  box.replaceChildren();
  const selected = $('profileStartLevel').value;
  $('profileLevelDescription').textContent =
    selected !== '' && names[Number(selected)] ? ' · ' + tr(names[Number(selected)]) : '';
  names.forEach((n, i) => {
    const b = journeyButton(
      String(i + 1),
      () => {
        $('profileStartLevel').value = String(i);
        renderStartLevels();
      },
      'startLevelChoice',
    );
    b.setAttribute('aria-label', tr('Level {n} · {name}', { n: i + 1, name: tr(n) }));
    b.title = tr(n);
    b.setAttribute('aria-pressed', String($('profileStartLevel').value === String(i)));
    box.append(b);
  });
}
function renderLanguageChoices() {
  $('versionCheck').setAttribute('aria-label', 'v' + APP_VERSION + tr(' — check for updates'));
  renderProfiles();
  if ($('profileDialog').open) {
    renderGradeButtons();
    renderStartLevels();
    renderCharacters('profileCharacters', 'profileCharacter', null, $('profileCharacter').value);
  }
}
$('ageChange').onclick = () => {};
$('closeLevels').onclick = () => $('levelDialog').close();
$('changeGroup').onclick = () => {
  $('levelDialog').close();
  showProfiles();
};
/* Local learning journey. No accounts or external data transmission. */
const journeyKey = 'clock-academy-journey-v1',
  journeyModes = ['read', 'set', 'listen', 'digital'],
  journeyNames = ['◷ Tell the time', '✋ Set the clock', '🔊 Listen & set', '▣ 24-hour time'];
let journeyStore = { profiles: [], selected: null },
  dailyRun = false;
try {
  const value = JSON.parse(localStorage.getItem(journeyKey) || 'null');
  if (value && Array.isArray(value.profiles)) journeyStore = value;
} catch (e) {}
function journeySave() {
  return persist(journeyKey, JSON.stringify(journeyStore));
}
function localDay(d = new Date()) {
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
}
function learner() {
  return journeyStore.profiles.find((p) => p.id === journeyStore.selected);
}
function newLearner(name, group, character, startLevel) {
  return {
    startLevel,
    currentLevel: startLevel,
    completedLevels: [],
    character,
    id: 'learner-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9),
    name,
    group,
    skills: {},
    days: {},
    missions: {},
    mistakes: {},
  };
}
const profileCharacters = [
  ['fox', '🦊', 'Fox'],
  ['panda', '🐼', 'Panda'],
  ['bunny', '🐰', 'Bunny'],
  ['bear', '🐻', 'Bear'],
  ['cat', '🐱', 'Cat'],
  ['dog', '🐶', 'Dog'],
  ['owl', '🦉', 'Owl'],
  ['koala', '🐨', 'Koala'],
  ['frog', '🐸', 'Frog'],
  ['lion', '🦁', 'Lion'],
];
let addingProfile = false;
function availableCharacter(id, owner = null) {
  return (
    profileCharacters.some((c) => c[0] === id) &&
    !journeyStore.profiles.some((p) => p.id !== owner && p.character === id)
  );
}
function migrateCharacters() {
  const used = new Set();
  let changed = false;
  for (const p of journeyStore.profiles) {
    if (profileCharacters.some((c) => c[0] === p.character) && !used.has(p.character)) {
      used.add(p.character);
    } else {
      const next = profileCharacters.find((c) => !used.has(c[0]));
      const value = next?.[0] || null;
      if (p.character !== value) {
        p.character = value;
        changed = true;
      }
      if (value) used.add(value);
    }
  }
  if (changed) journeySave();
}

const avatarArt = {
  fox: [
    '#f3dfc5',
    '<path d="M18 42 13 13Q13 8 19 11L43 29M57 29 81 11Q87 8 87 13L82 42" fill="#c97b45"/><path d="M21 29 20 19 35 31M65 31 80 19 79 29" fill="#efb99b"/><path d="M17 46Q18 26 50 26Q82 26 83 46Q86 65 50 88Q14 65 17 46" fill="#d88a50"/><path d="M18 47Q37 42 50 68Q63 42 82 47Q80 73 50 88Q20 73 18 47" fill="#fff1d9"/>',
    38,
    62,
    51,
    67,
  ],
  panda: [
    '#dce8d5',
    '<circle cx="24" cy="28" r="15" fill="#49564f"/><circle cx="76" cy="28" r="15" fill="#49564f"/><ellipse cx="50" cy="56" rx="36" ry="32" fill="#fff8e8"/><ellipse cx="35" cy="53" rx="11" ry="14" fill="#49564f" transform="rotate(25 35 53)"/><ellipse cx="65" cy="53" rx="11" ry="14" fill="#49564f" transform="rotate(-25 65 53)"/>',
    35,
    65,
    52,
    68,
  ],
  bunny: [
    '#eadcde',
    '<ellipse cx="34" cy="29" rx="12" ry="25" fill="#f4e9dc" transform="rotate(-12 34 29)"/><ellipse cx="66" cy="29" rx="12" ry="25" fill="#f4e9dc" transform="rotate(12 66 29)"/><ellipse cx="34" cy="28" rx="5" ry="17" fill="#dba6a8" transform="rotate(-12 34 28)"/><ellipse cx="66" cy="28" rx="5" ry="17" fill="#dba6a8" transform="rotate(12 66 28)"/><ellipse cx="50" cy="65" rx="33" ry="27" fill="#fff5e7"/>',
    38,
    62,
    61,
    74,
  ],
  bear: [
    '#e9d9bf',
    '<circle cx="23" cy="28" r="16" fill="#a87952"/><circle cx="77" cy="28" r="16" fill="#a87952"/><circle cx="23" cy="28" r="8" fill="#d7ad83"/><circle cx="77" cy="28" r="8" fill="#d7ad83"/><ellipse cx="50" cy="57" rx="36" ry="33" fill="#b88a62"/><ellipse cx="50" cy="70" rx="20" ry="15" fill="#ead1aa"/>',
    36,
    64,
    52,
    66,
  ],
  cat: [
    '#e5dbe9',
    '<path d="M19 48 17 14Q17 10 22 13L44 30H56L78 13Q83 10 83 14L81 48" fill="#a8a1b1"/><path d="M23 21 25 37 36 30M77 21 75 37 64 30" fill="#e4b5b8"/><ellipse cx="50" cy="58" rx="36" ry="31" fill="#bcb4c7"/><path d="M34 32 40 43M50 29V41M66 32 60 43" stroke="#91879d" stroke-width="4" stroke-linecap="round"/><ellipse cx="50" cy="72" rx="21" ry="13" fill="#eee3e2"/><path d="M23 65 12 62M23 71 12 73M77 65 88 62M77 71 88 73" stroke="#817385" stroke-width="2.5" stroke-linecap="round"/>',
    36,
    64,
    54,
    68,
  ],
  dog: [
    '#d9e4e5',
    '<path d="M28 25Q5 19 8 54Q9 73 25 66L34 35M72 25Q95 19 92 54Q91 73 75 66L66 35" fill="#9e7456"/><ellipse cx="50" cy="55" rx="33" ry="34" fill="#dfbd91"/><ellipse cx="65" cy="48" rx="15" ry="19" fill="#b38a66"/><ellipse cx="50" cy="71" rx="22" ry="17" fill="#fff0d5"/>',
    36,
    64,
    51,
    65,
  ],
  owl: [
    '#e8dfc9',
    '<path d="M16 39 20 17 39 28Q50 23 61 28L80 17 84 39Q90 59 78 77Q50 96 22 77Q10 59 16 39" fill="#9c8164"/><ellipse cx="50" cy="70" rx="22" ry="18" fill="#d9bd92"/><circle cx="35" cy="49" r="20" fill="#fff0d5"/><circle cx="65" cy="49" r="20" fill="#fff0d5"/><path d="M30 77Q35 71 40 77M45 80Q50 74 55 80M60 77Q65 71 70 77" fill="none" stroke="#ad8c68" stroke-width="2" stroke-linecap="round"/>',
    35,
    65,
    49,
    61,
  ],
  koala: [
    '#d9e4df',
    '<circle cx="21" cy="40" r="19" fill="#a7aaa5"/><circle cx="79" cy="40" r="19" fill="#a7aaa5"/><circle cx="21" cy="40" r="12" fill="#e0c2bb"/><circle cx="79" cy="40" r="12" fill="#e0c2bb"/><ellipse cx="50" cy="57" rx="34" ry="32" fill="#bac0bb"/><ellipse cx="50" cy="67" rx="20" ry="17" fill="#dbe0d7"/>',
    35,
    65,
    51,
    61,
  ],
  frog: [
    '#e6e9c8',
    '<ellipse cx="50" cy="60" rx="37" ry="29" fill="#91b17b"/><circle cx="30" cy="36" r="17" fill="#91b17b"/><circle cx="70" cy="36" r="17" fill="#91b17b"/><circle cx="30" cy="36" r="11" fill="#f5f2d9"/><circle cx="70" cy="36" r="11" fill="#f5f2d9"/><ellipse cx="50" cy="71" rx="24" ry="13" fill="#c9d8a2"/>',
    30,
    70,
    36,
    63,
  ],
  lion: [
    '#f2dfb7',
    '<path d="M50 9Q62 4 70 17Q86 14 87 31Q100 42 91 55Q98 70 83 79Q79 94 62 90Q50 103 38 90Q21 94 17 79Q2 70 9 55Q0 42 13 31Q14 14 30 17Q38 4 50 9" fill="#bc8550"/><circle cx="27" cy="30" r="11" fill="#e4bb75"/><circle cx="73" cy="30" r="11" fill="#e4bb75"/><ellipse cx="50" cy="55" rx="31" ry="32" fill="#eac480"/><ellipse cx="50" cy="70" rx="19" ry="14" fill="#fff0cb"/>',
    37,
    63,
    52,
    65,
  ],
};
function characterBadge(id, fallback = '•') {
  const art = avatarArt[id];
  if (!art) return textNode('span', fallback, 'avatarFallback');
  const [bg, shapes, left, right, eyeY, noseY] = art;
  const eyes = [left, right]
    .map(
      (x) =>
        '<circle cx="' +
        x +
        '" cy="' +
        eyeY +
        '" r="4.2" fill="#394840"/><circle cx="' +
        (x - 1) +
        '" cy="' +
        (eyeY - 1.5) +
        '" r="1.3" fill="#fffdf6"/>',
    )
    .join('');
  const cheeks =
    id === 'panda'
      ? ''
      : '<ellipse cx="' +
        (left - 9) +
        '" cy="' +
        (eyeY + 10) +
        '" rx="5" ry="3" fill="#d68f83" opacity=".55"/><ellipse cx="' +
        (right + 9) +
        '" cy="' +
        (eyeY + 10) +
        '" rx="5" ry="3" fill="#d68f83" opacity=".55"/>';
  const mouth =
    id === 'frog'
      ? '<path d="M37 65Q50 78 63 65" fill="none" stroke="#4d6945" stroke-width="2.8" stroke-linecap="round"/>'
      : id === 'owl'
        ? '<path d="M43 57Q50 54 57 57L50 67Z" fill="#ca8b4d"/>'
        : '<ellipse cx="50" cy="' +
          noseY +
          '" rx="' +
          (id === 'koala' ? 7 : 4.5) +
          '" ry="' +
          (id === 'koala' ? 9 : 3.4) +
          '" fill="#49564f"/><path d="M50 ' +
          (noseY + 3) +
          'v3q-5 7-10 1M50 ' +
          (noseY + 6) +
          'q5 7 10 1" fill="none" stroke="#49564f" stroke-width="2" stroke-linecap="round"/>';
  const holder = document.createElement('span');
  holder.className = 'animalBadge';
  holder.setAttribute('aria-hidden', 'true');
  holder.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" focusable="false" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="' +
    bg +
    '"/>' +
    shapes +
    eyes +
    cheeks +
    mouth +
    '</svg>';
  return holder;
}

function characterIcon(p) {
  return characterBadge(p.character, Array.from(p.name.trim())[0]?.toLocaleUpperCase() || '•');
}
function renderCharacters(containerId, valueId, owner = null, selected = null) {
  const box = $(containerId),
    value = $(valueId);
  box.replaceChildren();
  value.value = availableCharacter(selected, owner) ? selected : '';
  for (const [id, emoji, label] of profileCharacters) {
    const b = journeyButton(
      '',
      () => {
        value.value = id;
        for (const item of box.children)
          item.setAttribute('aria-pressed', String(item.dataset.character === id));
      },
      'characterChoice',
    );
    b.append(characterBadge(id));
    b.dataset.character = id;
    b.disabled = !availableCharacter(id, owner);
    b.setAttribute('aria-pressed', String(value.value === id));
    b.setAttribute('aria-label', tr(label) + (b.disabled ? ' · ' + tr('Already taken') : ''));
    b.title = b.getAttribute('aria-label');
    box.append(b);
  }
}

function skillKey(m, l) {
  return m + ':' + l;
}
function eligibleModes(p, l = p.currentLevel ?? gradeStart(p)) {
  const core =
    p.group === 'explorer' ? journeyModes.filter((m) => m !== 'digital') : journeyModes.slice();
  return [
    ...core,
    'memory',
    'quick',
    'duration',
    'calendar',
    'map',
    'stopwatch',
    ...(l === 4 ? ['world'] : []),
    ...(l < 3 ? ['routine'] : []),
    ...(['adventurer', 'grownup'].includes(p.group) ? ['elapsed', 'speed', 'food'] : []),
  ];
}
function gradeStart(p) {
  return ageGroups.find((g) => g[0] === p.group)?.[3] ?? 0;
}
function validLevel(n) {
  return Number.isInteger(n) && n >= 0 && n < names.length;
}
function ensureProgress(p) {
  if (!validLevel(p.startLevel)) {
    const old =
      p.missions?.[localDay()]?.tasks
        ?.filter((t) => eligibleModes(p, t.level).includes(t.mode) && validLevel(t.level))
        .map((t) => t.level) || [];
    p.startLevel = old.length ? Math.min(...old) : gradeStart(p);
  }
  if (!validLevel(p.currentLevel)) p.currentLevel = p.startLevel;
  if (!Array.isArray(p.completedLevels)) p.completedLevels = [];
  if (!p.missions) p.missions = {};
  if (!p.skills) p.skills = {};
  if (!p.days) p.days = {};
  if (!p.mistakes) p.mistakes = {};
}
function mastered(p, m, l) {
  return (p.skills[skillKey(m, l)]?.passes || []).length >= 2;
}
function levelMastered(p, l) {
  return (
    (p.completedLevels || []).includes(l) || eligibleModes(p, l).every((m) => mastered(p, m, l))
  );
}
function questionsFor(l) {
  return 10;
}
function passCount(n) {
  return Math.ceil(n * 0.8);
}
function mixedPlan(modes, n = 10) {
  const plan = [];
  while (plan.length < n) {
    const bag = modes.slice();
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    if (bag.length > 1 && bag[0] === plan.at(-1)) [bag[0], bag[1]] = [bag[1], bag[0]];
    plan.push(...bag);
  }
  const selected = plan.slice(0, n);
  const required = ['duration', 'calendar', 'routine', 'world'].filter((m) => modes.includes(m));
  for (const m of required) {
    if (selected.includes(m)) continue;
    const i = selected.findLastIndex((v) => !required.includes(v));
    if (i >= 0) selected[i] = m;
  }
  return selected;
}
function makeMission(p, l, history = []) {
  return {
    schema: 4,
    level: l,
    history,
    plan: mixedPlan(eligibleModes(p, l), questionsFor(l)),
    answers: [],
    tasks: [{ mode: 'mixed', level: l, done: false, correct: 0, count: questionsFor(l) }],
  };
}
function missionComplete(m) {
  return !!m?.tasks?.length && m.tasks.every((t) => t.done);
}
function markMissionComplete(p, m) {
  if (!missionComplete(m) || m.tasks[0].correct < passCount(m.tasks[0].count)) return;
  if (!p.completedLevels.includes(m.level)) p.completedLevels.push(m.level);
  p.currentLevel = Math.max(p.currentLevel, Math.min(names.length - 1, m.level + 1));
}
function refreshMissionModes(p, m) {
  if (!m || missionComplete(m) || m.schema !== 4 || m.level < 3) return false;
  const allowed = eligibleModes(p, m.level);
  let changed = false;
  for (let i = m.answers.length; i < m.plan.length; i++) {
    if (allowed.includes(m.plan[i])) continue;
    const candidates = allowed.filter((x) => x !== m.plan[i - 1] && x !== m.plan[i + 1]);
    const count = (x) => m.plan.filter((v) => v === x).length;
    const choices = gameShuffle(candidates.length ? candidates : allowed).sort(
      (a, b) => count(a) - count(b),
    );
    m.plan[i] = choices[0];
    changed = true;
  }
  return changed;
}
function missionFor(p, day = localDay()) {
  ensureProgress(p);
  let m = p.missions[day];
  if (!m) {
    m = makeMission(p, p.currentLevel);
    p.missions[day] = m;
    journeySave();
  } else if (m.schema === 3 && !missionComplete(m)) {
    const prefix = (m.plan || []).slice(0, m.answers.length),
      remaining = eligibleModes(p, m.level).filter((x) => !prefix.includes(x)),
      bag = mixedPlan(remaining.length ? remaining : eligibleModes(p, m.level), 10);
    if (bag[0] === prefix.at(-1) && bag.length > 1) [bag[0], bag[1]] = [bag[1], bag[0]];
    m.plan = [...prefix, ...bag].slice(0, 10);
    m.schema = 4;
    journeySave();
  } else if (m.schema !== 4 && !missionComplete(m)) {
    const old = m;
    m = makeMission(p, validLevel(old.level) ? old.level : p.currentLevel, old.history || []);
    m.legacy = old;
    p.missions[day] = m;
    journeySave();
  }
  const updated = refreshMissionModes(p, m),
    extraUpdated = refreshMissionModes(p, m.replay);
  if (updated || extraUpdated) journeySave();
  return m;
}
function missionAnswered(m) {
  return missionComplete(m) ? 10 : (m.answers || []).length;
}
function addMissionAnswer(m, gameMode, ok) {
  if (m.schema !== 4 || missionComplete(m) || m.plan[m.answers.length] !== gameMode) return false;
  m.answers.push({ mode: gameMode, ok: !!ok });
  const task = m.tasks[0];
  task.correct = m.answers.filter((a) => a.ok).length;
  task.done = m.answers.length === task.count;
  return true;
}
function activeRunMission(p, run) {
  if (!p || !run) return null;
  const m = p.missions[run.day];
  return run.replay ? m?.replay : m;
}
function replayMission(p, m) {
  if (!missionComplete(m)) return null;
  if (!m.replay || missionComplete(m.replay)) m.replay = makeMission(p, m.level);
  return m.replay;
}
function anotherGo(day = localDay()) {
  const p = learner();
  if (!p) return;
  const m = missionFor(p, day),
    replay = replayMission(p, m);
  if (!replay) return;
  journeySave();
  startPractice(replay.level, { day, replay: true });
}
function certificateReady(p) {
  return names.every((_, i) => i < p.startLevel || levelMastered(p, i));
}
function recordJourneyAnswer(ok) {
  const p = learner();
  if (!p) return;
  const day = dailyRun?.day || localDay(),
    entry = p.days[day] || (p.days[day] = { answers: 0, correct: 0 });
  entry.answers++;
  if (ok) entry.correct++;
  const k = skillKey(mode, level),
    list = p.mistakes[k] || (p.mistakes[k] = []);
  if (!miniModes.includes(mode)) {
    if (ok) {
      p.mistakes[k] = list.filter((t) => t !== target);
    } else if (!list.includes(target)) {
      list.push(target);
      if (list.length > 30) list.shift();
    }
  }
  const m = activeRunMission(p, dailyRun);
  if (
    m &&
    addMissionAnswer(m, mode, ok) &&
    (mode === 'duration'
      ? ((p.durationPractice = (p.durationPractice || 0) + 1), true)
      : mode === 'calendar'
        ? ((p.calendarPractice = p.calendarPractice || {}),
          (p.calendarPractice[level] = (p.calendarPractice[level] || 0) + 1),
          true)
        : mode === 'stopwatch'
          ? ((p.stopwatchPractice = p.stopwatchPractice || {}),
            (p.stopwatchPractice[level] = (p.stopwatchPractice[level] || 0) + 1),
            true)
          : mode === 'world'
            ? ((p.worldPractice = (p.worldPractice || 0) + 1), true)
            : mode === 'map'
              ? ((p.mapPractice = p.mapPractice || {}),
                (p.mapPractice[level] = (p.mapPractice[level] || 0) + 1),
                true)
              : true) &&
    missionComplete(m)
  ) {
    markMissionComplete(p, m);
    for (const type of new Set(m.plan)) {
      const a = m.answers.filter((x) => x.mode === type),
        n = a.filter((x) => x.ok).length,
        k = skillKey(type, m.level),
        s = p.skills[k] || (p.skills[k] = { rounds: 0, best: 0, passes: [] });
      s.rounds++;
      s.best = Math.max(s.best, Math.round((n / a.length) * 10));
      if (n >= passCount(a.length) && !s.passes.includes(day)) s.passes.push(day);
    }
  }
  journeySave();
}
function chooseReviewTarget(previous) {
  const p = learner(),
    list =
      p?.mistakes[skillKey(mode, level)]?.filter(
        (t) =>
          t !== previous &&
          t >= 0 &&
          t < (mode === 'digital' ? 1440 : 720) &&
          t % steps[level] === 0,
      ) || [];
  return list.length && Math.random() < 0.4 ? pick(list) : null;
}
function recordJourneyRound() {
  /* Mixed mission progress is saved after every answer, including the last. */
}
function textNode(tag, text, cls) {
  const n = document.createElement(tag);
  n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function journeyButton(text, fn, cls) {
  const b = textNode('button', text, cls);
  b.type = 'button';
  b.onclick = fn;
  return b;
}
function openJourney() {
  currentInstruction = null;
  instructionPending = false;
  cancelAdvance();
  stopSpeech();
  drag = null;
  dailyRun = false;
  visibility('gameScreen', false);
  visibility('welcome', false);
  visibility('journeyScreen', true);
  renderJourney();
}
function showProfiles() {
  currentInstruction = null;
  instructionPending = false;
  addingProfile = false;
  cancelAdvance();
  stopSpeech();
  dailyRun = false;
  visibility('gameScreen', false);
  visibility('journeyScreen', false);
  visibility('welcome', true);
  renderProfiles();
}
function selectLearner(p) {
  journeyStore.selected = p.id;
  player = p.id;
  journeySave();
  openJourney();
}
const MAX_PROFILES = 6;
function canAddProfile(count, hasAvailableCharacter) {
  return count < MAX_PROFILES && hasAvailableCharacter;
}
function profileCreationAvailable() {
  return canAddProfile(
    journeyStore.profiles.length,
    profileCharacters.some((c) => availableCharacter(c[0])),
  );
}
function renderProfiles() {
  const list = $('savedProfiles');
  list.replaceChildren();
  const hasProfiles = journeyStore.profiles.length > 0;
  visibility('savedProfileSection', hasProfiles);
  visibility('ageChoiceHeading', false);
  visibility('ageChoices', false);
  visibility('backToProfiles', false);
  visibility('firstProfile', !hasProfiles);
  list.classList.toggle('compactProfiles', journeyStore.profiles.length >= 3);
  $('newProfile').disabled = !profileCreationAvailable();
  visibility('newProfile', profileCreationAvailable());
  $('profileLimit').classList.toggle('hidden', !$('newProfile').disabled);
  for (const p of journeyStore.profiles) {
    const group = ageGroups.find((g) => g[0] === p.group);
    const b = journeyButton('', () => selectLearner(p), 'profileChip');
    const avatar = textNode('span', '', 'profileInitial');
    avatar.append(characterIcon(p));
    avatar.setAttribute('aria-hidden', 'true');
    b.append(avatar, textNode('span', p.name, 'profileChipName'));
    b.setAttribute('aria-label', p.name + ' · ' + tr(group?.[1] || 'Explorer'));
    list.append(b);
  }
}
function createProfile() {
  if (!profileCreationAvailable()) return;
  $('profileGroup').value = '';
  $('profileStartLevel').value = '';
  $('profileName').value = '';
  renderGradeButtons();
  renderStartLevels();
  renderCharacters('profileCharacters', 'profileCharacter');
  $('profileDialog').showModal();
  $('profileDialog').querySelector('.profileFocusAnchor').focus({ preventScroll: true });
  fitProfileDialogs();
}
function startPractice(l, run) {
  const p = learner(),
    m = activeRunMission(p, run);
  if (!p || !m || missionComplete(m)) return;
  if (!mayPlayLevel(l)) {
    showPaywall();
    return;
  }
  dailyRun = run;
  player = p.id;
  level = l;
  roundLength = questionsFor(l);
  visibility('journeyScreen', false);
  visibility('welcome', false);
  visibility('gameScreen', true);
  visibility('ageChange', false);
  $('ageName').textContent = p.name;
  reset();
}
function continueMission(day = localDay()) {
  const p = learner();
  if (!p) return;
  const m = missionFor(p, day);
  if (missionComplete(m)) {
    renderJourney();
    return;
  }
  startPractice(m.level, { day });
}
function renderJourney() {
  const p = learner();
  if (!p) return;
  const mission = missionFor(p),
    done = missionAnswered(mission);
  const total = names.filter((_, i) => levelMastered(p, i)).length;
  $('journeyName').textContent = p.name;
  renderAccessNote();
  $('dailySummary').textContent = tr('{n} of 10 questions complete', { n: done });
  $('dailyBar').style.width = (done / 10) * 100 + '%';
  $('dailyStart').textContent = tr(
    missionComplete(mission)
      ? "I'm done for today"
      : done
        ? 'Continue daily mission'
        : 'Start mission',
  );
  $('dailyStart').disabled = false;
  visibility('dailyNextLevel', missionComplete(mission));
  $('dailyNextLevel').textContent = tr(
    mission.replay && !missionComplete(mission.replay)
      ? 'Continue extra practice'
      : "Let's have another go!",
  );
  $('dailyStart').onclick = () => (missionComplete(mission) ? showProfiles() : continueMission());
  $('dailyNextLevel').onclick = () => anotherGo();
  const tasks = $('dailyTasks');
  tasks.replaceChildren();
  tasks.append(
    textNode(
      'div',
      tr('Level {n} · {name}', { n: mission.level + 1, name: tr(names[mission.level]) }),
      'journeyRow',
    ),
  );
  if (missionComplete(mission))
    tasks.append(
      textNode('div', tr('Mission complete! Come back tomorrow or play again.'), 'journeyRow'),
    );
  const week = $('practiceWeek');
  week.replaceChildren();
  const now = new Date(),
    monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  let practiced = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i),
      active = !!p.days[localDay(d)]?.answers;
    if (active) practiced++;
    const cell = textNode(
      'div',
      new Intl.DateTimeFormat(language, { weekday: 'short' }).format(d),
      'weekDay',
    );
    cell.append(textNode('strong', active ? '✓' : '○', active ? 'practiced' : ''));
    week.append(cell);
  }
  $('weekSummary').textContent = tr('{n} of 7 practice days', { n: practiced });
  const badges = $('achievementList');
  badges.replaceChildren();
  const days = Object.keys(p.days).length,
    missions = Object.values(p.missions).filter(missionComplete).length;
  for (const [label, earned] of [
    ['First practice', days >= 1],
    ['First daily mission', missions >= 1],
    ['Five practice days', days >= 5],
    ['First mastered level', total >= 1],
    ['Time Master', certificateReady(p)],
  ])
    badges.append(textNode('div', (earned ? '★ ' : '○ ') + tr(label), 'journeyRow'));
  $('certificateButton').disabled = !certificateReady(p);
}

let editingProfile = null;
function renderManageProfiles() {
  const list = $('manageProfileList');
  list.replaceChildren();
  for (const p of journeyStore.profiles) {
    const row = document.createElement('div');
    row.className = 'manageProfileRow';
    const label = textNode('div', p.name, 'manageProfileLabel');
    label.append(textNode('small', tr(ageGroups.find((g) => g[0] === p.group)?.[1] || 'Explorer')));
    const avatar = textNode('span', '', 'manageAvatar');
    avatar.append(characterIcon(p));
    row.append(
      avatar,
      label,
      journeyButton(tr('Edit'), () => editProfile(p.id)),
      journeyButton(tr('Delete'), () => confirmProfileDelete(p.id), 'dangerButton'),
    );
    list.append(row);
  }
}
function editProfile(id) {
  const p = journeyStore.profiles.find((p) => p.id === id);
  if (!p) return;
  editingProfile = id;
  $('editProfileName').value = p.name;
  const select = $('editProfileGroup');
  select.replaceChildren();
  ageGroups.forEach(([id, name, range]) => {
    const option = textNode('option', tr(name) + ' · ' + tr(range));
    option.value = id;
    select.append(option);
  });
  select.value = p.group;
  renderCharacters('editProfileCharacters', 'editProfileCharacter', p.id, p.character);
  $('manageProfilesDialog').close();
  $('editProfileDialog').showModal();
  fitProfileDialogs();
}
function confirmProfileDelete(id) {
  const p = journeyStore.profiles.find((p) => p.id === id);
  if (!p) return;
  editingProfile = id;
  $('deleteProfileMessage').textContent = tr(
    'Delete {name} and all their learning progress? This cannot be undone.',
    { name: p.name },
  );
  $('manageProfilesDialog').close();
  $('deleteProfileDialog').showModal();
}
function returnToManagement(dialog) {
  $(dialog).close();
  editingProfile = null;
  renderProfiles();
  renderManageProfiles();
  if (journeyStore.profiles.length) $('manageProfilesDialog').showModal();
}
function initProfileManagement() {
  initGrownUps();
  $('manageProfiles').onclick = () => {
    renderManageProfiles();
    $('manageProfilesDialog').showModal();
  };
  $('manageProfilesClose').onclick = () => $('manageProfilesDialog').close();
  $('editProfileCancel').onclick = () => returnToManagement('editProfileDialog');
  $('deleteProfileCancel').onclick = () => returnToManagement('deleteProfileDialog');
  $('editProfileForm').onsubmit = (e) => {
    e.preventDefault();
    const p = journeyStore.profiles.find((p) => p.id === editingProfile),
      name = $('editProfileName').value.trim(),
      group = $('editProfileGroup').value;
    if (!p || !name || !ageGroups.some((g) => g[0] === group)) return;
    const character = $('editProfileCharacter').value;
    if (!availableCharacter(character, p.id) && !(p.character == null && !character)) {
      alert(tr('Choose an available character.'));
      return;
    }
    const oldName = p.name,
      oldGroup = p.group,
      oldCharacter = p.character;
    p.name = name;
    p.group = group;
    p.character = character || null;
    if (!journeySave()) {
      p.name = oldName;
      p.group = oldGroup;
      p.character = oldCharacter;
      alert(tr('Unable to save changes.'));
      return;
    }
    returnToManagement('editProfileDialog');
  };
  $('deleteProfileConfirm').onclick = () => {
    const id = editingProfile;
    if (!journeyStore.profiles.some((p) => p.id === id)) return;
    const oldProfiles = journeyStore.profiles,
      oldSelected = journeyStore.selected;
    journeyStore.profiles = oldProfiles.filter((p) => p.id !== id);
    if (journeyStore.selected === id) journeyStore.selected = null;
    if (!journeySave()) {
      journeyStore.profiles = oldProfiles;
      journeyStore.selected = oldSelected;
      alert(tr('Unable to save changes.'));
      return;
    }
    delete scores[id];
    save();
    if (player === id) player = 'anonymous';
    returnToManagement('deleteProfileDialog');
  };
  for (const id of ['editProfileDialog', 'deleteProfileDialog'])
    $(id).addEventListener('cancel', (e) => {
      e.preventDefault();
      returnToManagement(id);
    });
}

function fitProfileDialogs() {
  const v = window.visualViewport,
    h = v ? v.height : window.innerHeight,
    top = v ? v.offsetTop : 0;
  const compact = h < window.innerHeight - 100;
  for (const id of ['profileDialog', 'editProfileDialog']) {
    const d = $(id);
    d.style.setProperty('--visible-height', h + 'px');
    d.style.setProperty('--visible-top', top + 'px');
    d.classList.toggle('keyboard-open', compact);
    if (
      d.open &&
      compact &&
      d.contains(document.activeElement) &&
      document.activeElement.matches('input:not([type=hidden])')
    ) {
      const r = document.activeElement.getBoundingClientRect(),
        bounds = d.getBoundingClientRect();
      if (r.bottom > bounds.bottom - 12 || r.top < bounds.top + 12)
        document.activeElement.scrollIntoView({ block: 'nearest' });
    }
  }
}
function initProfileViewport() {
  window.visualViewport?.addEventListener('resize', fitProfileDialogs);
  window.visualViewport?.addEventListener('scroll', fitProfileDialogs);
  window.addEventListener('resize', fitProfileDialogs);
  for (const id of ['profileName', 'editProfileName'])
    $(id).addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.currentTarget.blur();
      }
    });
  fitProfileDialogs();
}
function initJourney() {
  initProfileViewport();
  migrateCharacters();
  for (const p of journeyStore.profiles) ensureProgress(p);
  journeySave();
  renderProfiles();
  initProfileManagement();
  $('newProfile').onclick = createProfile;
  $('firstProfile').onclick = createProfile;
  $('backToProfiles').onclick = () => {
    addingProfile = false;
    renderProfiles();
  };
  $('profileForm').onsubmit = (e) => {
    e.preventDefault();
    if (!profileCreationAvailable()) {
      $('profileDialog').close();
      renderProfiles();
      return;
    }
    const name = $('profileName').value.trim();
    if (!name) return;
    const character = $('profileCharacter').value;
    if (!availableCharacter(character)) {
      alert(tr('Choose an available character.'));
      return;
    }
    const group = $('profileGroup').value,
      start = Number($('profileStartLevel').value);
    if (
      !ageGroups.some((g) => g[0] === group) ||
      $('profileStartLevel').value === '' ||
      !validLevel(start)
    ) {
      alert(tr('Choose a grade and starting level.'));
      return;
    }
    const p = newLearner(name, group, character, start);
    journeyStore.profiles.push(p);
    if (!journeySave()) {
      journeyStore.profiles.pop();
      alert(tr('Unable to save changes.'));
      return;
    }
    addingProfile = false;
    $('profileDialog').close();
    selectLearner(p);
  };
  $('profileCancel').onclick = () => $('profileDialog').close();
  $('journeyProfiles').onclick = showProfiles;
  $('journeyHome').onclick = openJourney;
  $('certificateButton').onclick = () => {
    const p = learner();
    if (!p || !certificateReady(p)) return;
    $('certificateName').textContent = p.name;
    $('certificateDate').textContent = new Intl.DateTimeFormat(language, {
      dateStyle: 'long',
    }).format(new Date());
    $('certificateDialog').showModal();
  };
  $('certificateClose').onclick = () => $('certificateDialog').close();
  $('certificatePrint').onclick = () => printCertificate($('certificateName').textContent);
  if (!journeyStore.profiles.length) createProfile();
  window.addEventListener('pageshow', () => {
    if (!$('journeyScreen').classList.contains('hidden')) renderJourney();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !$('journeyScreen').classList.contains('hidden')) renderJourney();
  });
}

/* Compact mini-games: one scored question each. No hard timeouts. */
const miniModes = [
  'memory',
  'quick',
  'routine',
  'elapsed',
  'speed',
  'food',
  'duration',
  'calendar',
  'map',
  'world',
  'stopwatch',
];
function gameShuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
function memoryPairCount(l) {
  return l >= 3 ? 4 : 3;
}
function clockChoices(t, step, n = 3) {
  const pool = Array.from({ length: 720 / step }, (_, i) => i * step).filter((v) => v !== t);
  const close = gameShuffle(
    [t + step, t - step, t + 60, t - 60]
      .map((v) => mod(v, 720))
      .filter((v, i, a) => v !== t && a.indexOf(v) === i),
  );
  return gameShuffle([t, ...new Set([...close, ...gameShuffle(pool)])].slice(0, n));
}
// Level 5 mixes short intervals with manageable multi-hour durations.
const ELAPSED_SHORT = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
const ELAPSED_LONG = [60, 75, 90, 105, 120, 135, 150, 165, 180, 210, 240, 270, 300, 330];
function elapsedPuzzle(step) {
  if (step === 1) {
    const pool = Math.random() < 0.5 ? ELAPSED_SHORT : ELAPSED_LONG;
    const duration = pool[Math.floor(Math.random() * pool.length)];
    const start = 360 + Math.floor(Math.random() * 720),
      finish = start + duration;
    const nearby = (duration < 60 ? [...ELAPSED_SHORT, 60, 65, 70] : [45, ...ELAPSED_LONG])
      .filter((n) => n !== duration)
      .sort((a, b) => Math.abs(a - duration) - Math.abs(b - duration));
    const wrong = gameShuffle(nearby.slice(0, Math.min(5, nearby.length))).slice(0, 3);
    return { start, finish, duration, choices: gameShuffle([duration, ...wrong]) };
  }
  const unit = Math.max(5, step),
    duration = unit * (1 + Math.floor(Math.random() * Math.min(6, Math.floor(180 / unit)))),
    start = 6 * 60 + Math.floor(Math.random() * ((12 * 60) / step)) * step;
  const finish = start + duration;
  return {
    start,
    finish,
    duration,
    choices: gameShuffle([
      duration,
      duration + unit,
      duration + 2 * unit,
      Math.max(unit, duration - unit) === duration
        ? duration + 3 * unit
        : Math.max(unit, duration - unit),
    ]),
  };
}
function elapsedDurationLabel(n, advanced = false) {
  if (!advanced || n < 60) return tr('{n} min', { n });
  const h = Math.floor(n / 60),
    m = n % 60;
  return m ? tr('{h} h {m} min', { h, m }) : tr('{h} h', { h });
}
const routines = [
  [
    { label: 'Wake up', art: 'scene-stars' },
    { label: 'Breakfast', art: 'pancakes' },
    { label: 'School', art: 'bus' },
    { label: 'Dinner', art: 'pizza' },
    { label: 'Bedtime', art: 'bedtime' },
  ],
  [
    { label: 'Breakfast', art: 'pancakes' },
    { label: 'School', art: 'bus' },
    { label: 'After-school soccer', art: 'soccer' },
    { label: 'Bedtime', art: 'bedtime' },
  ],
  [
    { label: 'Breakfast', art: 'pancakes' },
    { label: 'Lunch', art: 'picnic' },
    { label: 'Dinner', art: 'pizza' },
    { label: 'Bedtime', art: 'bedtime' },
  ],
];
function smallClock(t) {
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const a = (i * Math.PI) / 30,
      r = i % 5 === 0 ? 40 : 44;
    return (
      '<line x1="' +
      (50 + r * Math.sin(a)) +
      '" y1="' +
      (50 - r * Math.cos(a)) +
      '" x2="' +
      (50 + 46 * Math.sin(a)) +
      '" y2="' +
      (50 - 46 * Math.cos(a)) +
      '" stroke="#829080" stroke-width="' +
      (i % 5 === 0 ? 1.7 : 0.65) +
      '"/>'
    );
  }).join('');
  const nums = Array.from({ length: 12 }, (_, i) => {
    const n = i + 1,
      a = (n * Math.PI) / 6;
    return (
      '<text x="' +
      (50 + 32 * Math.sin(a)) +
      '" y="' +
      (50 - 32 * Math.cos(a)) +
      '" text-anchor="middle" dominant-baseline="central" font-size="9" font-weight="700" fill="#344d40">' +
      n +
      '</text>'
    );
  }).join('');
  return (
    '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#e9ddc6"/><circle cx="50" cy="50" r="46" fill="#fffdf6"/>' +
    ticks +
    nums +
    '<path d="M50 50V27" stroke="#a95038" stroke-width="3" stroke-linecap="round" transform="rotate(' +
    t / 2 +
    ' 50 50)"/><path d="M50 50V14" stroke="#39736e" stroke-width="2.025" stroke-linecap="round" transform="rotate(' +
    (t % 60) * 6 +
    ' 50 50)"/><circle cx="50" cy="50" r="3" fill="#344d40"/></svg>'
  );
}
let miniTimer = null,
  miniStart = 0,
  miniElapsed = 0,
  miniPaused = false,
  miniCorrection = '',
  miniCorrectValue = null;
function stopMiniTimer() {
  clearInterval(miniTimer);
  miniTimer = null;
}
function pauseMiniTimer() {
  if (miniTimer !== null) {
    miniElapsed += performance.now() - miniStart;
    stopMiniTimer();
    miniPaused = true;
  }
}
function miniSeconds() {
  return (miniElapsed + (miniTimer !== null ? performance.now() - miniStart : 0)) / 1000;
}
// Narration belongs to the active question, not to a particular level or scene.
let currentInstruction = null,
  instructionPending = false;
function setInstruction(data) {
  currentInstruction = { mode, level, ...data };
}
function renderInitialCountdown() {
  const limit = timedChallengeLimit(level);
  miniPaused = true;
  $('miniTimerBar').style.width = '100%';
  $('miniTimerText').textContent = tr('{n} seconds', { n: limit });
}
function playQuestionInstructions() {
  if (!currentInstruction || locked || finished || $('gameScreen').classList.contains('hidden'))
    return;
  if (timedChallengeActive() && miniTimer !== null && miniSeconds() >= timedChallengeLimit(level)) {
    expireTimedChallenge();
    return;
  }
  const timed = timedChallengeActive();
  if (timed) {
    pauseMiniTimer();
    miniPaused = true;
  }
  instructionPending = true;
  if (document.hidden || portraitNoticeOpen()) return;
  const question = currentInstruction;
  const clips = instructionPlan(question);
  const play =
    ['calendar', 'duration', 'map', 'world', 'stopwatch'].includes(question.mode) && !clips.length
      ? (done) => playDurationNarration(question.text, done)
      : (done) => playInstructionClips(clips, done);
  play(() => {
    if (
      question !== currentInstruction ||
      locked ||
      finished ||
      $('gameScreen').classList.contains('hidden')
    )
      return;
    if (document.hidden || portraitNoticeOpen()) return;
    instructionPending = false;
    if (timed) startMiniTimer();
  });
}
function interruptQuestionInstructions() {
  if (!instructionPending || locked || finished || document.hidden || portraitNoticeOpen()) return;
  instructionPending = false;
  stopSpeech();
  if (timedChallengeActive()) startMiniTimer();
}
function resumeQuestionAudio() {
  if (
    document.hidden ||
    portraitNoticeOpen() ||
    locked ||
    finished ||
    $('gameScreen').classList.contains('hidden')
  )
    return;
  if (instructionPending) playQuestionInstructions();
  else if (miniPaused && timedChallengeActive()) startMiniTimer();
}
function timedChallengeActive() {
  return mode === 'quick' || mode === 'speed';
}
function expireTimedChallenge() {
  if (
    !timedChallengeActive() ||
    locked ||
    finished ||
    miniPaused ||
    portraitNoticeOpen() ||
    document.hidden
  )
    return;
  pauseMiniTimer();
  miniPaused = false;
  miniCorrection = fmt(target);
  $('miniTimerBar').style.width = '0%';
  $('miniTimerText').textContent = tr("Time's up!");
  answer(false);
}
function startMiniTimer() {
  if (instructionPending || portraitNoticeOpen() || document.hidden) {
    miniPaused = true;
    return;
  }
  stopMiniTimer();
  miniStart = performance.now();
  miniPaused = false;
  const paint = () => {
    const limit = timedChallengeLimit(level),
      remaining = Math.max(0, limit - miniSeconds());
    $('miniTimerBar').style.width = (remaining / limit) * 100 + '%';
    $('miniTimerText').textContent = tr('{n} seconds', { n: Math.ceil(remaining) });
    if (remaining <= 0) expireTimedChallenge();
  };
  miniTimer = setInterval(paint, 100);
  paint();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseMiniTimer();
  else resumeQuestionAudio();
});
function miniButton(label, svg, fn) {
  const b = document.createElement('button');
  b.type = 'button';
  if (svg) b.innerHTML = svg;
  else b.textContent = label;
  if (svg) b.setAttribute('aria-label', label);
  b.onclick = () => {
    if (locked || finished || portraitNoticeOpen() || document.hidden) return;
    interruptQuestionInstructions();
    if (locked) return;
    if (timedChallengeActive()) {
      if (miniPaused) return;
      if (miniSeconds() >= timedChallengeLimit(level)) {
        expireTimedChallenge();
        return;
      }
    }
    fn(b);
  };
  return b;
}
function miniBoardTitle(title, instruction) {
  const screen = $('gameScreen');
  screen.classList.remove('questBackground');
  screen.classList.add('storybookGame');
  $('questScene').classList.add('hidden');
  $('questPainting').removeAttribute('src');
  $('questTitle').textContent = tr(title);
  $('questStory').textContent = instruction;
  $('questStrip').classList.add('miniQuest');
  $('prompt').textContent = '';
  $('hint').textContent = '';
  visibility('clock', false);
  visibility('legend', false);
  visibility('digital', false);
  visibility('replay', false);
  visibility('action', false);
  visibility('miniBoard', true);
}
function selectMemoryCard(card, index) {
  card.dataset.pair = String(index);
  card.classList.add('selected');
}
function clearMemorySelection(card) {
  if (!card) return;
  card.classList.remove('selected');
  if (!card.classList.contains('matched')) delete card.dataset.pair;
}
function markMemoryPair(first, second, index) {
  for (const card of [first, second]) {
    card.disabled = true;
    card.classList.add('matched');
    card.dataset.pair = String(index);
    const marker = document.createElement('span');
    marker.className = 'matchPairNumber';
    marker.textContent = String(index);
    marker.setAttribute('aria-hidden', 'true');
    card.append(marker);
  }
}
function miniScene(id) {
  const img = document.createElement('img');
  img.className = 'miniScene';
  img.src = 'quest-art/' + id + '.webp';
  img.alt = '';
  img.draggable = false;
  return img;
}
/* Story pictures with a blank hanging sign: write the start time and length on it so the
   characters have something to look at. [left, top, width, height, picture ratio] in fractions. */
const STORY_SIGNS = {
  movie: [0.49, 0.07, 0.43, 0.44, 1101 / 1428],
  train: [0.4, 0.09, 0.51, 0.36, 1086 / 1448],
  plane: [0.37, 0.08, 0.51, 0.4, 1086 / 1448],
  cookies: [0.49, 0.06, 0.43, 0.4, 1101 / 1428],
};
function storyScene(id, start, length) {
  const sign = STORY_SIGNS[id];
  if (!sign) return miniScene(id);
  const wrap = document.createElement('div');
  wrap.className = 'storySign';
  wrap.style.aspectRatio = String(sign[4]);
  const text = document.createElement('div');
  text.className = 'storySignText';
  Object.assign(text.style, {
    left: sign[0] * 100 + '%',
    top: sign[1] * 100 + '%',
    width: sign[2] * 100 + '%',
    height: sign[3] * 100 + '%',
  });
  for (const [label, value] of [
    [tr('Starts'), start],
    [tr('Lasts'), length],
  ]) {
    const line = document.createElement('div');
    line.append(textNode('small', label), textNode('b', value));
    text.append(line);
  }
  wrap.append(miniScene(id), text);
  return wrap;
}
function paintedTile(id) {
  return '<img class="routineArt" src="quest-art/' + id + '.webp" alt="" draggable="false">';
}
function routineArt(item) {
  return paintedTile(item.label === 'Bedtime' ? 'bedtime' : item.art);
}
function elapsedClockPair(p, showLabels = true) {
  const pair = document.createElement('div');
  pair.className = 'elapsedClocks' + (showLabels ? '' : ' noTimeLabels');
  for (const t of [p.start, p.finish]) {
    const card = document.createElement('div');
    card.className = 'elapsedClockCard';
    card.innerHTML = smallClock(t);
    card.setAttribute('role', 'img');
    card.setAttribute('aria-label', fmt(t, false, true));
    if (showLabels) {
      const label = document.createElement('span');
      label.textContent = fmt(t, false, true);
      card.append(label);
    }
    pair.append(card);
    if (t === p.start) {
      const arrow = document.createElement('span');
      arrow.className = 'elapsedArrow';
      arrow.textContent = '→';
      arrow.setAttribute('aria-hidden', 'true');
      pair.append(arrow);
    }
  }
  return pair;
}
function speedTimeChoices(t, step) {
  return clockChoices(t, step, 4);
}
function speedRecord(p, level, sec) {
  p.speedBest = p.speedBest || {};
  const key = 'read:' + level,
    old = p.speedBest[key],
    best = !old || sec < old;
  if (best) p.speedBest[key] = sec;
  return { best, record: p.speedBest[key] };
}
function renderSpeedRead() {
  setInstruction({});
  miniBoardTitle('Beat your best!', tr('Read the clock as quickly as you can.'));
  const board = $('miniBoard'),
    clock = document.createElement('div');
  clock.className = 'speedMainClock';
  clock.innerHTML = smallClock(target);
  const scene = miniScene('speed-meadow');
  scene.classList.add('speedScene');
  board.append(clock, scene);
  const best = learner()?.speedBest?.['read:' + level];
  $('miniBest').textContent = best
    ? tr('Personal best: {n}s', { n: best.toFixed(1) })
    : tr('Set your first personal best!');
  visibility('miniTimer', true);
  const grid = $('options');
  speedTimeChoices(target, steps[level]).forEach((t) => {
    const b = miniButton(fmt(t), null, (btn) => {
      pauseMiniTimer();
      miniPaused = false;
      const ok = t === target;
      if (ok) {
        const sec = Math.max(0.1, miniSeconds()),
          r = speedRecord(learner(), level, sec);
        $('miniTimerText').textContent = r.best
          ? tr('New best: {n}s!', { n: sec.toFixed(1) })
          : tr('{n}s · Best {best}s', { n: sec.toFixed(1), best: r.record.toFixed(1) });
        journeySave();
      }
      miniCorrection = fmt(target);
      answer(ok, btn);
    });
    b.dataset.time = t;
    grid.append(b);
  });
  renderInitialCountdown();
}
function foodPuzzle(step) {
  const waits =
    step === 60
      ? [60, 120]
      : step === 30
        ? [30, 60, 90]
        : step === 15
          ? [15, 30, 45, 60, 90]
          : [5, 10, 15, 20, 25, 30, 45, 60, 90];
  const start = Math.floor((Math.random() * 720) / step) * step;
  const wait = pick(waits);
  return { start, wait, finish: mod(start + wait, 720) };
}
function renderFoodStand(board) {
  const step = steps[level],
    p = freshForMission(
      (v) => 'food:' + v.start + ':' + v.wait,
      () => foodPuzzle(step),
    );
  target = p.finish;
  shown = p.start;
  setInstruction({ wait: p.wait });
  const prompt = tr(
    'Your order will be ready in {n} minutes. What time do you have to come back to pick it up?',
    { n: p.wait },
  );
  miniBoardTitle('Food stand', prompt);
  const pair = document.createElement('div');
  pair.className = 'elapsedClocks foodPair';
  const left = document.createElement('div');
  left.className = 'elapsedClockCard foodFixed';
  left.innerHTML = smallClock(p.start);
  left.setAttribute('role', 'img');
  left.setAttribute('aria-label', fmt(p.start));
  const arrow = document.createElement('div');
  arrow.className = 'elapsedArrow';
  arrow.textContent = '→';
  const right = document.createElement('div');
  right.className = 'elapsedClockCard foodRight';
  const face = document.createElement('div');
  face.className = 'foodFace';
  face.tabIndex = 0;
  face.setAttribute('role', 'slider');
  face.setAttribute('aria-label', tr('Set the clock to…'));
  face.setAttribute('aria-valuemin', '0');
  face.setAttribute('aria-valuemax', '719');
  const zoom = document.createElement('button');
  zoom.type = 'button';
  zoom.className = 'foodZoom';
  zoom.textContent = '⊕';
  zoom.setAttribute('aria-label', tr('Zoom clock'));
  zoom.setAttribute('aria-expanded', 'false');
  // Keep the original question and immutable starting clock visible while zooming.
  const context = document.createElement('div');
  context.className = 'foodZoomContext';
  context.hidden = true;
  const reference = document.createElement('div');
  reference.className = 'foodZoomReference';
  const referenceClock = document.createElement('div');
  referenceClock.className = 'foodZoomStartClock';
  referenceClock.innerHTML = smallClock(p.start);
  referenceClock.setAttribute('role', 'img');
  referenceClock.setAttribute('aria-label', fmt(p.start));
  const starts = document.createElement('strong');
  starts.textContent = tr('Starts');
  reference.append(starts, referenceClock);
  const replay = document.createElement('button');
  replay.type = 'button';
  replay.className = 'foodZoomReplay';
  replay.innerHTML = $('instructionReplay').innerHTML;
  replay.setAttribute('aria-label', tr('Hear instructions again'));
  replay.title = tr('Hear instructions again');
  replay.onclick = () => {
    $('instructionReplay').click();
  };
  context.append(reference, replay);
  const faceSpace = document.createElement('div');
  faceSpace.className = 'foodFaceSpace';
  faceSpace.append(face);
  function paint() {
    face.innerHTML = smallClock(shown);
    face.setAttribute('aria-valuenow', shown);
    face.setAttribute('aria-valuetext', fmt(shown));
    miniCorrection = fmt(target);
  }
  let held = null,
    last = 0,
    acc = 0;
  function deg(e) {
    const r = face.getBoundingClientRect();
    return mod(
      (Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180) /
        Math.PI,
      360,
    );
  }
  face.onpointerdown = (e) => {
    if (locked || held !== null) return;
    interruptQuestionInstructions();
    const a = deg(e);
    const dist = (x, y) => Math.abs(mod(x - y + 180, 360) - 180);
    held = { id: e.pointerId, hour: step === 60 || dist(a, shown / 2) < dist(a, (shown % 60) * 6) };
    last = a;
    acc = shown;
    held.moved = false;
    clockHaptic('prepare');
    face.setPointerCapture(e.pointerId);
    e.preventDefault();
  };
  // Accumulate angular motion in minutes, preserving hour rollover.
  face.onpointermove = (e) => {
    if (locked || held?.id !== e.pointerId) return;
    const a = deg(e);
    acc += (mod(a - last + 180, 360) - 180) * (held.hour ? 2 : 1 / 6);
    last = a;
    const before = shown;
    shown = mod(Math.round(acc / step) * step, 720);
    if (shown !== before) {
      held.moved = true;
      clockHaptic('tick');
    }
    paint();
  };
  face.onpointerup = face.onpointercancel = () => {
    if (held?.moved) clockHaptic('snap');
    held = null;
  };
  face.onlostpointercapture = () => {
    held = null;
  };
  face.onkeydown = (e) => {
    if (locked) return;
    const d = {
      ArrowUp: step,
      ArrowRight: step,
      ArrowDown: -step,
      ArrowLeft: -step,
      PageUp: 60,
      PageDown: -60,
    }[e.key];
    if (d !== undefined) {
      e.preventDefault();
      interruptQuestionInstructions();
      shown = mod(shown + d, 720);
      clockHaptic('tick');
      paint();
    }
  };
  // Keep the header, prompt and "Check my time" button visible: the zoomed view fills only the
  // play area between them.
  function fitZoomAboveFooter() {
    if (!right.classList.contains('foodZoomed')) return;
    const footer = document.querySelector('#gameScreen .gameFooter');
    const board = $('miniBoard');
    const h = window.innerHeight;
    const bottom = footer ? Math.round(h - footer.getBoundingClientRect().top) : 0;
    const top = board ? Math.round(board.getBoundingClientRect().top) : 0;
    right.style.bottom = bottom > 0 && bottom < h / 2 ? bottom + 'px' : '';
    right.style.top = top > 0 && top < h / 2 ? top + 'px' : '';
  }
  function setZoom(open) {
    right.classList.toggle('foodZoomed', open);
    if (open) {
      fitZoomAboveFooter();
      window.addEventListener('resize', fitZoomAboveFooter);
    } else {
      right.style.bottom = '';
      right.style.top = '';
      window.removeEventListener('resize', fitZoomAboveFooter);
    }
    context.hidden = !open;
    zoom.setAttribute('aria-expanded', String(open));
    zoom.textContent = open ? '⊖' : '⊕';
    if (open) {
      right.setAttribute('role', 'dialog');
      right.setAttribute('aria-label', tr('Food stand'));
      face.focus({ preventScroll: true });
    } else {
      right.removeAttribute('role');
      right.removeAttribute('aria-label');
    }
  }
  zoom.onclick = () => {
    if (!locked) setZoom(!right.classList.contains('foodZoomed'));
  };
  right.onkeydown = (e) => {
    if (e.key === 'Escape' && right.classList.contains('foodZoomed')) {
      e.preventDefault();
      setZoom(false);
      zoom.focus({ preventScroll: true });
    }
  };
  right.append(context, faceSpace, zoom);
  pair.append(left, arrow, right);
  board.append(pair, miniScene('food-stand'));
  paint();
  visibility('action', true);
  setActionLabel('Check my time');
}

/* Duration literacy: estimate, compare, sequence and calculate an end time. */
const DURATION_ESTIMATES = [
  ['Brush your teeth', '🪥', 2, 'minutes'],
  ['Blink your eyes', '👀', 2, 'seconds'],
  ['Watch a full movie', '🎬', 2, 'hours'],
  ['Wash your hands', '🫧', 20, 'seconds'],
  ['Eat lunch', '🥪', 20, 'minutes'],
  ['A long flight to Grandma', '✈️', 5, 'hours'],
  ['Tie your shoes', '👟', 30, 'seconds'],
  ['Read a short story', '📖', 10, 'minutes'],
  ['Sleep overnight', '🌙', 8, 'hours'],
  ['Clap your hands once', '👏', 1, 'seconds'],
  ['Walk to a nearby shop', '🚶', 10, 'minutes'],
  ['Spend a morning at school', '🎒', 3, 'hours'],
];
const DURATION_SORTS = [
  [
    ['Clap once', '👏', 1],
    ['Brush your teeth', '🪥', 120],
    ['Watch a movie', '🎬', 7200],
  ],
  [
    ['Wash your hands', '🫧', 20],
    ['Eat lunch', '🥪', 1200],
    ['Sleep overnight', '🌙', 28800],
  ],
  [
    ['Tie your shoes', '👟', 30],
    ['Read a short story', '📖', 600],
    ['A long flight', '✈️', 18000],
  ],
  [
    ['Blink', '👀', 1],
    ['Play a soccer match', '⚽', 3600],
    ['Spend a morning at school', '🎒', 10800],
  ],
];
const DURATION_DAYS = [
  [
    ['Breakfast', '🥞', 420],
    ['School', '🎒', 480],
    ['Lunch', '🥪', 720],
    ['Bedtime', '🌙', 1200],
  ],
  [
    ['Wake up', '☀️', 390],
    ['Library visit', '📚', 600],
    ['After-school soccer', '⚽', 930],
    ['Dinner', '🍽️', 1080],
  ],
  [
    ['Breakfast', '🥞', 450],
    ['Picnic', '🧺', 690],
    ['Movie time', '🎬', 960],
    ['Bedtime', '🌙', 1230],
  ],
];
const DURATION_STORIES = [
  ['The movie', 'movie', [780, 840, 900, 960, 1020], [60, 90, 120]],
  ['Soccer practice', 'soccer', [480, 540, 900, 960], [30, 45, 60, 90]],
  ['The train ride', 'train', [480, 540, 600, 780, 900], [30, 60, 90, 120]],
  ['The flight', 'plane', [420, 480, 600, 780, 840], [60, 90, 120, 150]],
  ['The picnic', 'picnic', [660, 720, 780, 840], [30, 45, 60, 90]],
  ['The baking lesson', 'cookies', [540, 600, 840, 900], [30, 45, 60, 90]],
];
function durationStage(count, l) {
  return (Number.isSafeInteger(count) && count >= 0 ? count : 0) % (l < 2 ? 2 : 4);
}
function durationEstimate(index, shuffle = gameShuffle) {
  const [label, icon, n, unit] = DURATION_ESTIMATES[index % DURATION_ESTIMATES.length];
  return { label, icon, n, unit, choices: shuffle(['seconds', 'minutes', 'hours']) };
}
function durationStory(l, random = Math.random, shuffle = gameShuffle) {
  const row = DURATION_STORIES[Math.floor(random() * DURATION_STORIES.length)],
    start = row[2][Math.floor(random() * row[2].length)];
  const pool = l === 2 ? row[3].filter((n) => n % 15 === 0) : row[3];
  const base = pool[Math.floor(random() * pool.length)],
    offset = l === 4 ? [0, 5, 10, 15][Math.floor(random() * 4)] : 0,
    duration = base + offset,
    finish = start + duration;
  const step = l === 4 ? 5 : 15,
    wrong = [finish - step, finish + step, finish + 60, finish - 60].filter(
      (n) => n > start && n < 1440 && n !== finish,
    );
  return {
    label: row[0],
    art: row[1],
    start,
    duration,
    finish,
    choices: shuffle([finish, ...wrong.slice(0, 3)]),
  };
}
function durationLabelSeconds(seconds) {
  return seconds < 60 ? tr('{n} sec', { n: seconds }) : elapsedDurationLabel(seconds / 60, true);
}
function durationChoiceLabel(n, unit) {
  return tr(n === 1 ? '1 ' + unit.slice(0, -1) : '{n} ' + unit, { n });
}
function durationText(title, body, details) {
  miniBoardTitle(title, body);
  setInstruction({ text: body, ...details });
}
function durationPanel(board) {
  const panel = document.createElement('div');
  panel.className = 'durationPanel';
  board.append(panel);
  return panel;
}
function durationCard(icon, label, sub) {
  const card = document.createElement('div');
  card.className = 'durationCard';
  const emoji = document.createElement('span');
  emoji.className = 'durationEmoji';
  emoji.textContent = icon;
  emoji.setAttribute('aria-hidden', 'true');
  const name = document.createElement('strong');
  name.textContent = label;
  card.append(emoji, name);
  if (sub) {
    const detail = document.createElement('span');
    detail.textContent = sub;
    card.append(detail);
  }
  return card;
}
function durationAnswerButton(label, value, correctValue, correction) {
  const b = miniButton(label, null, (btn) => {
    miniCorrection = correction;
    answer(value === correctValue, btn);
  });
  b.dataset.durationChoice = String(value);
  b.dataset.durationCorrect = String(value === correctValue);
  return b;
}
function renderDurationOrder(board, items, timeline) {
  const title = 'How long does it take?',
    body = timeline
      ? tr('Put the events on the timeline, from earliest to latest.')
      : tr('Tap the activities from shortest to longest.');
  durationText(title, body, { durationKind: timeline ? 'timeline' : 'sort' });
  const panel = durationPanel(board),
    slots = document.createElement('div'),
    grid = document.createElement('div');
  slots.className = 'durationTrack';
  grid.className = 'durationOrder';
  grid.dataset.count = String(items.length);
  const ordered = items.slice().sort((a, b) => a[2] - b[2]),
    chosen = [],
    placeholders = ordered.map((item, i) => {
      const s = document.createElement('div');
      s.className = 'durationSlot';
      const number = document.createElement('b');
      number.textContent = String(i + 1);
      const detail = document.createElement('span');
      detail.textContent = timeline
        ? fmt(item[2], false, true)
        : i === 0
          ? tr('Shortest')
          : i === ordered.length - 1
            ? tr('Longest')
            : '…';
      s.append(number, detail);
      slots.append(s);
      return s;
    });
  gameShuffle(items).forEach((item) => {
    const label = tr(item[0]),
      detail = timeline ? fmt(item[2], false, true) : durationLabelSeconds(item[2]);
    const b = miniButton(label + ', ' + detail, null, (btn) => {
      const i = chosen.length;
      chosen.push(item[0]);
      btn.disabled = true;
      btn.classList.add('matched');
      const s = placeholders[i];
      s.classList.add('filled');
      const entry = document.createElement('strong');
      entry.textContent = item[1] + ' ' + label;
      s.append(entry);
      if (chosen.length === ordered.length) {
        miniCorrection = ordered.map((x) => tr(x[0])).join(' → ');
        answer(chosen.every((x, j) => x === ordered[j][0]));
      }
    });
    b.replaceChildren(durationCard(item[1], label, detail));
    grid.append(b);
  });
  panel.append(slots, grid);
}
function renderDurationChallenge(board) {
  const count = learner()?.durationPractice || 0,
    stage = durationStage(count, level);
  if (stage === 1 || stage === 2) {
    const pool = stage === 1 ? DURATION_SORTS : DURATION_DAYS;
    renderDurationOrder(
      board,
      freshForMission(
        (v) => 'durorder:' + stage + ':' + pool.indexOf(v),
        () => pick(pool),
      ),
      stage === 2,
    );
    return;
  }
  if (stage === 0) {
    const estimateIndex = freshForMission(
        (v) => 'durest:' + v,
        () => Math.floor(Math.random() * DURATION_ESTIMATES.length),
      ),
      p = durationEstimate(estimateIndex);
    const label = tr(p.label),
      body = tr('About how long does this take?') + ' ' + label + '?';
    durationText('How long does it take?', body, { durationKind: 'estimate', estimateIndex });
    const panel = durationPanel(board);
    panel.append(durationCard(p.icon, label));
    const grid = document.createElement('div');
    grid.className = 'durationChoices';
    p.choices.forEach((unit) =>
      grid.append(
        durationAnswerButton(
          durationChoiceLabel(p.n, unit),
          unit,
          p.unit,
          durationChoiceLabel(p.n, p.unit),
        ),
      ),
    );
    $('options').append(grid);
    return;
  }
  const p = freshForMission(
      (v) => 'durstory:' + v.art + ':' + v.start + ':' + v.duration,
      () => durationStory(level),
    ),
    label = tr(p.label),
    start = fmt(p.start, false, true),
    length = elapsedDurationLabel(p.duration, true),
    body = tr('{event} starts at {start} and lasts {duration}. When does it end?', {
      event: label,
      start,
      duration: length,
    });
  durationText('How long does it take?', body, {
    durationKind: 'story',
    art: p.art,
    start: p.start,
    duration: p.duration,
  });
  const panel = durationPanel(board),
    visual = document.createElement('div');
  visual.className = 'durationStory';
  visual.append(storyScene(p.art, start, length));
  const strip = document.createElement('div');
  strip.className = 'durationEquation';
  strip.append(
    durationCard('🕒', tr('Starts'), start),
    durationCard('＋', tr('Lasts'), length),
    durationCard('?', tr('Ends'), '?'),
  );
  panel.append(visual, strip);
  const grid = document.createElement('div');
  grid.className = 'durationChoices durationEndChoices';
  p.choices.forEach((t) =>
    grid.append(durationAnswerButton(fmt(t, false, true), t, p.finish, fmt(p.finish, false, true))),
  );
  $('options').append(grid);
}

/* Calendar literacy shares the five existing clock levels. UTC dates represent fictional story dates, independent of device timezone. */
function calendarStage(l, count) {
  const stages = [
    ['season', 'relative'],
    ['season', 'relative', 'weekday'],
    ['weekday', 'month', 'date', 'relative'],
    ['date', 'weekday-date', 'sleeps', 'month'],
    ['weekday-date', 'sleeps', 'rollover', 'combined'],
  ];
  const list = stages[l] || stages[0];
  return list[(Number.isSafeInteger(count) && count >= 0 ? count : 0) % list.length];
}
function calendarPuzzle(l, count, lang = 'en', random = Math.random) {
  const es = lang === 'es',
    L = (en, sp) => (es ? sp : en),
    choose = (a) => a[Math.floor(random() * a.length)],
    kind = calendarStage(l, count);
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(2026, 0, 4 + i)),
    ),
  );
  const months = Array.from({ length: 12 }, (_, i) =>
    new Intl.DateTimeFormat(lang, { month: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(2026, i, 1)),
    ),
  );
  const seasons = [
      L('Spring', 'Primavera'),
      L('Summer', 'Verano'),
      L('Autumn', 'Otoño'),
      L('Winter', 'Invierno'),
    ],
    icons = ['🌷', '🏖️', '🍂', '⛄'];
  const opt = (label, icon = '') => ({ label, icon });
  const choice = (prompt, labels, correct, extra = {}) => ({
    kind,
    prompt,
    choices: labels,
    correct,
    ...extra,
  });
  const offset = (n, m) => ((n % m) + m) % m;
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const natural = typeof CALENDAR_NATURAL_READY !== 'undefined' && CALENDAR_NATURAL_READY;
  const forEvent = (name) => 'for ' + name;
  const date = (y, m, d) => new Date(Date.UTC(y, m, d));
  const full = (d) =>
    new Intl.DateTimeFormat(lang, { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(d);
  const dateClips = (d) =>
    es
      ? ['date-day-' + d.getUTCDate(), 'of', 'month-name-' + d.getUTCMonth()]
      : ['month-name-' + d.getUTCMonth(), 'date-day-' + d.getUTCDate()];
  const directionId = (n) => (n === 1 ? 'next' : 'prev');
  const year = choose([2026, 2027, 2028, 2029]),
    month = Math.floor(random() * 12);
  if (kind === 'season') {
    const i = Math.floor(random() * 4),
      after = random() < 0.5,
      answer = after ? (i + 1) % 4 : i;
    const clue = [
      L(
        'In our story, flowers are blooming after winter. Which season is it?',
        'En nuestro cuento, las flores brotan después del invierno. ¿Qué estación es?',
      ),
      L(
        'In our story, it is the warmest season. Which season is it?',
        'En nuestro cuento, es la estación más cálida. ¿Qué estación es?',
      ),
      L(
        'In our story, it is the season after summer. Which season is it?',
        'En nuestro cuento, es la estación después del verano. ¿Qué estación es?',
      ),
      L(
        'In our story, it is the coldest season. Which season is it?',
        'En nuestro cuento, es la estación más fría. ¿Qué estación es?',
      ),
    ];
    return choice(
      after
        ? L(
            'Which season comes after ' + seasons[i] + '?',
            '¿Qué estación viene después de ' + seasons[i] + '?',
          )
        : clue[i],
      seasons.map((s, j) => opt(s, icons[j])),
      answer,
      {
        ...(after ? { cue: opt(seasons[i], icons[i]) } : {}),
        clips: ['season-' + (after ? 'after' : 'clue') + '-' + i],
      },
    );
  }
  if (kind === 'relative') {
    const i = Math.floor(random() * 7),
      direction = choose([-1, 1]),
      today = weekdays[i],
      labels = weekdays.map((x) => opt(x)),
      answer = offset(i + direction, 7);
    const ids = [answer, i, offset(i - direction, 7)];
    return choice(
      direction === 1
        ? L(
            'Today is ' + today + '. What day is tomorrow?',
            'Hoy es ' + today + '. ¿Qué día es mañana?',
          )
        : L(
            'Today is ' + today + '. What day was yesterday?',
            'Hoy es ' + today + '. ¿Qué día fue ayer?',
          ),
      ids.map((j) => labels[j]),
      0,
      {
        cue: opt(L('Today: ', 'Hoy: ') + today, '☀️'),
        clips: ['relative-' + directionId(direction) + '-' + i],
      },
    );
  }
  if (kind === 'weekday' || kind === 'month') {
    const list = kind === 'weekday' ? weekdays : months,
      i = Math.floor(random() * list.length),
      direction = choose([-1, 1]),
      correct = offset(i + direction, list.length);
    const ids = [
      correct,
      i,
      offset(i - direction, list.length),
      offset(i + 2 * direction, list.length),
    ];
    return choice(
      direction === 1
        ? L('What comes after ' + list[i] + '?', '¿Qué viene después de ' + list[i] + '?')
        : L('What comes before ' + list[i] + '?', '¿Qué viene antes de ' + list[i] + '?'),
      ids.map((j) => opt(list[j])),
      0,
      {
        cue: opt(list[i], kind === 'month' ? '📅' : '☀️'),
        clips: [kind + '-' + directionId(direction) + '-' + i],
      },
    );
  }
  const events = [
      {
        name: L('Grandma’s visit', 'la visita de la abuela'),
        en: 'Grandma’s visit',
        art: 'flowers',
        icon: '🌷',
      },
      {
        name: L('the birthday party', 'la fiesta de cumpleaños'),
        en: 'the birthday party',
        art: 'cake',
        icon: '🎂',
      },
      { name: L('the movie', 'la película'), en: 'the movie', art: 'movie', icon: '🎬' },
      {
        name: L('the train trip', 'el viaje en tren'),
        en: 'the train trip',
        art: 'train',
        icon: '🚂',
      },
    ],
    event = choose(events);
  if (kind === 'rollover') {
    const last = date(year, month + 1, 0),
      n = choose([2, 3, 4, 5]),
      start = date(year, month, last.getUTCDate() - 1),
      end = date(year, month, start.getUTCDate() + n);
    const ids = [0, 1, 2, 3].map((k) => date(year, month, start.getUTCDate() + n + k - 1));
    return choice(
      L(
        'Today is ' +
          full(start) +
          '. ' +
          cap(event.name) +
          ' is in ' +
          n +
          ' days. What is the date?',
        'Hoy es ' +
          full(start) +
          '. Faltan ' +
          n +
          ' días para ' +
          event.name +
          '. ¿Qué fecha será?',
      ),
      ids.map((d) => opt(full(d))),
      1,
      {
        art: event.art,
        cue: opt(full(start), event.icon),
        clips: [
          'today',
          ...dateClips(start),
          'event-in-' + event.art,
          'number-' + n,
          'days',
          'which-date',
        ],
      },
    );
  }
  if (kind === 'combined') {
    const d = date(year, month, choose([3, 8, 12, 17, 23, 26])),
      h = choose([8, 9, 10, 14, 15, 16]),
      m = choose([5, 15, 30, 45]),
      delta = choose([30, 45, 60, 90]),
      end = h * 60 + m + delta;
    const time = (t) =>
      String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
    const labels = [
      opt(full(d) + ' · ' + time(end)),
      opt(full(d) + ' · ' + time(end - 15)),
      opt(full(date(year, month, d.getUTCDate() + 1)) + ' · ' + time(end)),
      opt(full(d) + ' · ' + time(end + 15)),
    ];
    return choice(
      L(
        'On ' +
          full(d) +
          ', ' +
          event.name +
          ' starts at ' +
          time(h * 60 + m) +
          ' and lasts ' +
          delta +
          ' minutes. When does it end?',
        'El ' +
          full(d) +
          ', ' +
          event.name +
          ' empieza a las ' +
          time(h * 60 + m) +
          ' y dura ' +
          delta +
          ' minutos. ¿Cuándo termina?',
      ),
      labels,
      0,
      {
        art: event.art,
        cue: opt(full(d) + ' · ' + time(h * 60 + m), event.icon),
        clips: [
          'on-date',
          ...dateClips(d),
          'event-start-' + event.art,
          'time-' + (h * 60 + m),
          'lasts-' + delta,
        ],
      },
    );
  }
  const first = date(year, month, 1),
    days = date(year, month + 1, 0).getUTCDate(),
    today = choose([3, 8, 12, 16]),
    gap = choose([2, 3, 4, 5, 6]),
    target = today + gap;
  const info = {
    year,
    month,
    days,
    leading: (first.getUTCDay() + 6) % 7,
    today,
    dayHeaders: Array.from({ length: 7 }, (_, i) =>
      new Intl.DateTimeFormat(lang, { weekday: 'short', timeZone: 'UTC' }).format(
        date(2026, 0, 5 + i),
      ),
    ),
    heading: new Intl.DateTimeFormat(lang, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(first),
  };
  if (kind === 'date')
    return {
      kind,
      prompt: L(
        natural
          ? 'Tap day ' + target + ' ' + forEvent(event.en) + '.'
          : cap(event.name) + '. Tap day ' + target + ' on the calendar.',
        natural
          ? 'Toca el día ' + target + ' para ' + event.name + '.'
          : cap(event.name) + '. Toca el día ' + target + ' en el calendario.',
      ),
      calendar: info,
      correct: target,
      art: event.art,
      event: event.icon,
      clips: natural
        ? ['tap-day', 'number-' + target, 'for-' + event.art]
        : ['event-' + event.art, 'tap-day', 'number-' + target, 'on-calendar'],
    };
  if (kind === 'weekday-date') {
    const weekday = weekdays[date(year, month, target).getUTCDay()];
    return {
      kind,
      prompt: L(
        'Today is ' +
          full(date(year, month, today)) +
          (natural
            ? '. Tap the next ' + weekday + ' ' + forEvent(event.en) + '.'
            : '. ' + cap(event.name) + '. Tap the next ' + weekday + ' on the calendar.'),
        'Hoy es ' +
          full(date(year, month, today)) +
          (natural
            ? '. Toca el próximo ' + weekday + ' para ' + event.name + '.'
            : '. ' + cap(event.name) + '. Toca el próximo ' + weekday + ' en el calendario.'),
      ),
      calendar: info,
      correct: target,
      art: event.art,
      event: event.icon,
      clips: [
        'today',
        ...dateClips(date(year, month, today)),
        ...(natural
          ? ['tap-next-only-' + date(year, month, target).getUTCDay(), 'for-' + event.art]
          : ['event-' + event.art, 'tap-next-' + date(year, month, target).getUTCDay()]),
      ],
    };
  }
  return choice(
    L(
      'Today is ' +
        full(date(year, month, today)) +
        '. ' +
        cap(event.name) +
        ' is on day ' +
        target +
        '. How many sleeps until then?',
      'Hoy es ' +
        full(date(year, month, today)) +
        '. ' +
        cap(event.name) +
        ' es el día ' +
        target +
        '. ¿Cuántas noches faltan?',
    ),
    [gap, gap - 1, gap + 1, gap + 2].map((n) => opt(String(n))),
    0,
    {
      calendar: info,
      eventDay: target,
      art: event.art,
      event: event.icon,
      clips: [
        'today',
        ...dateClips(date(year, month, today)),
        'event-on-' + event.art,
        'number-' + target,
        'sleeps',
      ],
    },
  );
}
function renderCalendarChallenge(board) {
  const p = learner(),
    count = p?.calendarPractice?.[level] || 0,
    q = freshForMission(
      (v) => 'calendar:' + v.prompt,
      () => calendarPuzzle(level, count, language),
    );
  miniBoardTitle('Calendar adventures', q.prompt);
  setInstruction({ text: q.prompt, calendarClips: q.clips });
  const panel = document.createElement('div');
  panel.className = 'calendarPanel';
  board.append(panel);
  if (q.calendar) {
    const c = q.calendar,
      heading = textNode('strong', c.heading, 'calendarHeading'),
      grid = document.createElement('div');
    grid.className = 'calendarGrid';
    panel.append(heading, grid);
    c.dayHeaders.forEach((x) => grid.append(textNode('span', x, 'calendarWeekday')));
    for (let i = 0; i < c.leading; i++) grid.append(document.createElement('span'));
    for (let d = 1; d <= c.days; d++) {
      const b = q.choices
        ? textNode('span', String(d), 'calendarDate')
        : miniButton(String(d), null, (btn) => {
            miniCorrection = String(q.correct);
            answer(d === q.correct, btn);
          });
      b.classList.add('calendarDate');
      if (d === c.today) {
        b.classList.add('calendarToday');
        b.setAttribute('aria-label', String(d) + ' · ' + tr('Today'));
      }
      if (d === q.eventDay) {
        b.classList.add('calendarEvent');
        b.append(textNode('span', q.event, 'calendarEventIcon'));
      }
      if (!q.choices) b.dataset.calendarCorrect = String(d === q.correct);
      grid.append(b);
    }
    panel.append(
      textNode(
        'span',
        '● ' +
          tr('Today') +
          ': ' +
          c.today +
          (q.eventDay ? ' · ' + q.event + ' ' + q.eventDay : ''),
        'calendarLegend',
      ),
    );
  } else {
    if (q.art) {
      const scene = miniScene(q.art);
      scene.classList.add('calendarScene');
      panel.append(scene);
    }
    if (q.cue) {
      const cue = durationCard(q.cue.icon, q.cue.label);
      cue.classList.add('calendarCue');
      panel.append(cue);
    }
  }
  if (q.choices) {
    const grid = document.createElement('div');
    grid.className = 'calendarChoices';
    grid.dataset.count = String(q.choices.length);
    gameShuffle(q.choices.map((o, i) => ({ ...o, i }))).forEach((o) => {
      const b = miniButton(o.label, null, (btn) => {
        miniCorrection = q.choices[q.correct].label;
        answer(o.i === q.correct, btn);
      });
      if (o.icon) b.replaceChildren(durationCard(o.icon, o.label));
      b.dataset.calendarCorrect = String(o.i === q.correct);
      grid.append(b);
    });
    if (q.calendar) $('options').append(grid);
    else panel.append(grid);
  }
}

/* Map Trail: map reading that also practises the clock. Logic and drawing live in maptrail.js. */
// Timetable rows name places as {{id}}; show the painted icon (or its emoji while art is missing).
function mapRowLabel(label) {
  const span = document.createElement('span');
  label.split(/\{\{(\w+)\}\}/).forEach((part, i) => {
    if (i % 2 === 0) return part && span.append(part);
    if (MAP_ART_READY) {
      const img = document.createElement('img');
      img.className = 'mapTableIcon';
      img.src = 'quest-art/icon-' + part + '.webp';
      img.alt = '';
      img.draggable = false;
      span.append(img);
    } else span.append(MAP_PLACES.find((p) => p[0] === part)?.[1] || '');
  });
  return span;
}
function renderMapChallenge(board) {
  const p = learner(),
    count = p?.mapPractice?.[level] || 0,
    q = freshForMission(
      (v) => 'map:' + v.prompt,
      () => mapPuzzle(level, count, language),
    );
  miniBoardTitle('Map trail', q.prompt);
  setInstruction({ text: q.prompt, mapClips: q.clips });
  const panel = document.createElement('div');
  panel.className = 'mapPanel';
  const scene = document.createElement('div');
  scene.className = 'mapScene';
  scene.innerHTML = mapSceneSvg(
    q.scene,
    language,
    true,
    window.matchMedia?.('(prefers-color-scheme: dark)').matches,
  );
  scene.setAttribute('role', 'img');
  scene.setAttribute('aria-label', q.prompt);
  panel.append(scene);
  if (q.scene.plan || q.watch !== undefined) {
    const row = document.createElement('div');
    row.className = 'mapPlanRow';
    if (q.watch !== undefined) {
      const watch = document.createElement('div');
      watch.className = 'mapWatch';
      watch.innerHTML = smallClock(q.watch);
      watch.setAttribute('role', 'img');
      watch.setAttribute('aria-label', fmt(q.watch));
      row.append(watch);
    }
    if (q.scene.plan) {
      const strip = document.createElement('div');
      strip.className = 'mapPlan';
      q.scene.plan.forEach((stop) => {
        const card = document.createElement('div');
        card.className = 'mapPlanStop';
        card.innerHTML = smallClock(stop.time);
        card.append(textNode('span', q.scene.places[stop.place].icon));
        strip.append(card);
      });
      row.append(strip);
    }
    panel.append(row);
  }
  if (q.table) {
    const table = document.createElement('div');
    table.className = 'mapTable';
    table.append(textNode('strong', q.table.title));
    q.table.rows.forEach((r) => {
      const row = document.createElement('div');
      row.className = 'mapTableRow' + (r.closed ? ' closed' : '');
      row.append(mapRowLabel(r.label), textNode('b', r.value));
      table.append(row);
    });
    panel.append(table);
  }
  board.append(panel);
  const grid = document.createElement('div');
  grid.className = 'durationChoices mapChoices';
  const label = (c) =>
    c.time !== undefined ? fmt(c.time) : c.icon ? c.icon + ' ' + c.text : c.text;
  const correctLabel = label(q.choices[q.correct]);
  const buttons = q.choices.map((c, i) => {
    const b = miniButton(label(c), null, (btn) => {
      miniCorrection = correctLabel;
      answer(i === q.correct, btn);
    });
    b.dataset.mapCorrect = String(i === q.correct);
    if (c.time !== undefined) b.dataset.time = c.time;
    grid.append(b);
    return b;
  });
  // Places on the map are tappable when the question asks "where?".
  if (q.tap)
    scene.querySelectorAll('[data-place]').forEach((g) => {
      g.style.cursor = 'pointer';
      g.addEventListener('click', () => buttons[+g.dataset.place]?.click());
    });
  $('options').append(grid);
}

/* World Clocks (Level 5): time zones, day changes and flights. Logic lives in worldclock.js. */
function renderWorldChallenge(board) {
  const p = learner(),
    count = p?.worldPractice || 0,
    q = freshForMission(
      (v) => 'world:' + v.prompt,
      () => worldPuzzle(count, language),
    );
  miniBoardTitle('World clocks', q.prompt);
  setInstruction({ text: q.prompt, worldClips: q.clips });
  const panel = document.createElement('div');
  panel.className = 'mapPanel worldPanel';
  const scene = document.createElement('div');
  scene.className = 'mapScene worldScene';
  scene.innerHTML = worldSceneSvg(
    q.scene,
    language,
    !!window.matchMedia?.('(prefers-color-scheme: dark)').matches,
  );
  scene.setAttribute('role', 'img');
  scene.setAttribute('aria-label', q.prompt);
  panel.append(scene);
  const row = document.createElement('div');
  row.className = 'worldRow';
  const card = (city, name, clockHtml, extra) => {
    const c = document.createElement('div');
    c.className = 'worldCity';
    const head = textNode('strong', WORLD_ART_READY ? name : city.icon + ' ' + name);
    if (WORLD_ART_READY) {
      const img = document.createElement('img');
      img.src = 'quest-art/world-' + city.id + '.webp';
      img.alt = '';
      img.className = 'worldIcon';
      head.prepend(img, ' ');
    }
    c.append(head);
    if (extra) c.append(textNode('span', extra));
    if (clockHtml) {
      const w = document.createElement('div');
      w.className = 'worldClock';
      w.innerHTML = clockHtml;
      c.append(w);
    } else c.append(textNode('b', '?'));
    return c;
  };
  row.append(
    card(q.a, q.scene.aName, smallClock(q.aTime), q.day !== undefined ? dayName(q.day) : ''),
    textNode(
      'span',
      (q.flight ? '✈ ' : '') + (q.d > 0 ? '+' : '−') + q.n + ' ' + tr('h'),
      'worldArrow',
    ),
    card(q.b, q.scene.bName, null, ''),
  );
  panel.append(row);
  panel.append(textNode('small', tr('Standard time, no daylight saving.'), 'worldNote'));
  board.append(panel);
  const grid = document.createElement('div');
  grid.className = 'durationChoices mapChoices';
  const correctLabel = q.choices[q.correct].text;
  q.choices.forEach((c, i) => {
    const b = miniButton(c.text, null, (btn) => {
      miniCorrection = correctLabel;
      answer(i === q.correct, btn);
    });
    b.dataset.worldCorrect = String(i === q.correct);
    grid.append(b);
  });
  $('options').append(grid);
}
function dayName(i) {
  const d = WORLD_DAYS[language === 'es' ? 'es' : 'en'][i];
  return d.charAt(0).toUpperCase() + d.slice(1);
}

/* Stopwatch & Timer: reading stopwatches, counting down timers, converting units. Logic and drawing live in stopwatch.js. */
function renderStopwatchChallenge(board) {
  const p = learner(),
    count = p?.stopwatchPractice?.[level] || 0,
    q = freshForMission(
      (v) => 'stopwatch:' + v.kind + ':' + v.prompt + ':' + (v.answerValue ?? v.answerText ?? ''),
      () => swPuzzle(level, count, language),
    );
  miniBoardTitle('Stopwatch & timer', q.prompt);
  setInstruction({ text: q.prompt, clip: q.clip });
  const panel = document.createElement('div');
  panel.className = 'swPanel';
  if (q.scene) {
    const scene = document.createElement('div');
    scene.className = 'swScene';
    scene.innerHTML = swSceneSvg(
      q.scene,
      language,
      !!window.matchMedia?.('(prefers-color-scheme: dark)').matches,
    );
    scene.setAttribute('role', 'img');
    scene.setAttribute('aria-label', q.prompt);
    panel.append(scene);
  }
  board.append(panel);
  const grid = document.createElement('div');
  grid.className = 'durationChoices mapChoices swChoices';
  if (q.interactive) {
    // "Feel the time": start, then stop when you think the time has passed. No clock is shown.
    let started = null;
    const b = miniButton(tr('Start'), null, (btn) => {
      if (started === null) {
        started = performance.now();
        btn.textContent = tr('Stop');
        btn.dataset.swTap = 'stop';
        return;
      }
      const took = (performance.now() - started) / 1000,
        ok = took >= q.range[0] && took <= q.range[1];
      miniCorrection = tr('Aim for {n} seconds. You stopped at {x}.', {
        n: q.target,
        x: took.toFixed(1),
      });
      b.dataset.swCorrect = String(ok);
      answer(ok, btn);
      if (ok) $('feedback').textContent = tr('You stopped at {x} seconds!', { x: took.toFixed(1) });
    });
    b.dataset.swTap = 'start';
    if (SW_ART_READY) b.classList.add('swArt');
    b.classList.add('swTapButton');
    grid.append(b);
    $('options').append(grid);
    return;
  }
  const correctLabel = q.choices[q.correct].text;
  q.choices.forEach((c, i) => {
    const b = miniButton(c.icon ? c.icon + ' ' + c.text : c.text, null, (btn) => {
      miniCorrection = correctLabel;
      answer(i === q.correct, btn);
    });
    if (c.art && SW_ART_READY) {
      const pic = document.createElement('img');
      pic.src = 'quest-art/' + c.art + '.webp';
      pic.alt = '';
      pic.className = 'swChoiceArt';
      b.replaceChildren(pic, document.createTextNode(c.text));
      b.classList.add('swChoiceWithArt');
    }
    b.dataset.swCorrect = String(i === q.correct);
    grid.append(b);
  });
  $('options').append(grid);
}

function renderMiniGame() {
  const board = $('miniBoard');
  board.replaceChildren();
  miniCorrection = '';
  miniCorrectValue = null;
  miniElapsed = 0;
  miniPaused = false;
  visibility('miniTimer', false);
  if (mode === 'calendar') {
    renderCalendarChallenge(board);
    return;
  }
  if (mode === 'duration') {
    renderDurationChallenge(board);
    return;
  }
  if (mode === 'map') {
    renderMapChallenge(board);
    return;
  }
  if (mode === 'stopwatch') {
    renderStopwatchChallenge(board);
    return;
  }
  if (mode === 'world') {
    renderWorldChallenge(board);
    return;
  }
  if (mode === 'food') {
    renderFoodStand(board);
    return;
  }
  if (mode === 'speed') {
    renderSpeedRead();
    return;
  }
  if (mode === 'quick') {
    setInstruction({ time: target });
    const times = clockChoices(target, steps[level]);
    miniBoardTitle(
      mode === 'speed' ? 'Beat your best!' : 'Quick clock!',
      tr('Tap the clock that shows {time}', { time: fmt(target) }),
    );
    const grid = document.createElement('div');
    grid.className = 'miniClocks';
    times.forEach((t, i) => {
      const b = miniButton(tr('Clock {n}', { n: i + 1 }), smallClock(t), (btn) => {
        pauseMiniTimer();
        miniPaused = false;
        const ok = t === target;
        if (ok && mode === 'speed') {
          const p = learner(),
            key = String(level),
            sec = Math.max(0.1, miniSeconds());
          p.speedBest = p.speedBest || {};
          const old = p.speedBest[key];
          if (!old || sec < old) {
            p.speedBest[key] = sec;
            $('miniTimerText').textContent = tr('New best: {n}s!', { n: sec.toFixed(1) });
          } else
            $('miniTimerText').textContent = tr('{n}s · Best {best}s', {
              n: sec.toFixed(1),
              best: old.toFixed(1),
            });
          journeySave();
        }
        miniCorrection = fmt(target);
        answer(ok, btn);
      });
      b.dataset.time = t;
      grid.append(b);
    });
    board.append(grid, miniScene('quick-meadow'));
    visibility('miniTimer', true);
    const best = learner()?.speedBest?.[String(level)];
    $('miniBest').textContent =
      mode === 'speed' && best ? tr('Personal best: {n}s', { n: best.toFixed(1) }) : '';
    renderInitialCountdown();
    return;
  }
  if (mode === 'memory') {
    const pairCount = memoryPairCount(level),
      times = clockChoices(target, steps[level], pairCount),
      clocks = gameShuffle(times),
      digital = gameShuffle(times);
    miniBoardTitle('Memory match', tr('Match each clock to its digital time.'));
    const grid = document.createElement('div');
    grid.className = 'miniMatch';
    grid.dataset.pairs = String(pairCount);
    let selected = null,
      matches = 0,
      mistake = false;
    const cards = [];
    function choose(b) {
      if (b.disabled) return;
      if (selected === b) {
        clearMemorySelection(b);
        selected = null;
        return;
      }
      if (!selected || selected.dataset.side === b.dataset.side) {
        clearMemorySelection(selected);
        selected = b;
        selectMemoryCard(b, matches + 1);
        return;
      }
      const first = selected;
      selected = null;
      clearMemorySelection(first);
      if (first.dataset.time === b.dataset.time) {
        matches++;
        markMemoryPair(first, b, matches);
        if (matches === pairCount) {
          miniCorrection = tr(
            pairCount === 4 ? 'All four pairs matched!' : 'All three pairs matched!',
          );
          answer(!mistake);
        }
      } else {
        mistake = true;
        $('hint').textContent = tr('Try another pair.');
      }
    }
    for (const [side, list] of [
      ['clock', clocks],
      ['digital', digital],
    ]) {
      const col = document.createElement('div');
      col.className = 'miniMatchCol';
      list.forEach((t, i) => {
        const b = miniButton(
          side === 'clock' ? tr('Clock {n}', { n: i + 1 }) : fmt(t),
          side === 'clock' ? smallClock(t) : '',
          choose,
        );
        b.dataset.side = side;
        b.dataset.time = t;
        cards.push(b);
        col.append(b);
      });
      grid.append(col);
    }
    board.append(grid);
    return;
  }
  if (mode === 'routine') {
    const items = freshForMission(
        (v) => 'routine:' + routines.indexOf(v),
        () => pick(routines),
      ).filter((x) => x.label !== 'Wake up'),
      ordered = items.map((x) => x.label);
    miniBoardTitle('A day in order', tr('Tap the activities from morning to bedtime.'));
    const grid = document.createElement('div');
    grid.className = 'miniRoutine';
    const chosen = [];
    gameShuffle(items).forEach((item) => {
      const b = miniButton(tr(item.label), routineArt(item), (btn) => {
        chosen.push(item.label);
        btn.disabled = true;
        btn.classList.add('matched');
        const n = document.createElement('strong');
        n.className = 'routineNumber';
        n.textContent = String(chosen.length);
        btn.append(n);
        if (chosen.length === items.length) {
          miniCorrection = ordered.map((trLabel) => tr(trLabel)).join(' → ');
          answer(chosen.every((x, i) => x === ordered[i]));
        }
      });
      const label = document.createElement('span');
      label.textContent = tr(item.label);
      b.append(label);
      grid.append(b);
    });
    board.append(grid);
    return;
  }
  if (mode === 'elapsed') {
    const advanced = steps[level] === 1,
      puzzle = freshForMission(
        (v) => 'elapsed:' + v.start + ':' + v.finish,
        () => elapsedPuzzle(steps[level]),
      );
    setInstruction({ start: puzzle.start, finish: puzzle.finish });
    miniCorrectValue = puzzle.duration;
    miniBoardTitle(
      'Time detective',
      advanced
        ? tr('How much time passes between the two clocks?')
        : tr('How many minutes pass from {start} to {end}?', {
            start: fmt(puzzle.start, false, true),
            end: fmt(puzzle.finish, false, true),
          }),
    );
    board.append(elapsedClockPair(puzzle, !advanced), miniScene('flowers'));
    const grid = document.createElement('div');
    grid.className = 'miniElapsed';
    puzzle.choices.forEach((n) => {
      const b = miniButton(elapsedDurationLabel(n, advanced), null, (btn) => {
        miniCorrection = elapsedDurationLabel(puzzle.duration, advanced);
        answer(n === puzzle.duration, btn);
      });
      b.dataset.duration = n;
      grid.append(b);
    });
    $('options').append(grid);
  }
}
function finishMiniGame(ok) {
  if (mode === 'food') {
    const zoomed = $('miniBoard').querySelector('.foodRight.foodZoomed');
    if (zoomed) {
      zoomed.classList.remove('foodZoomed');
      zoomed.style.bottom = '';
      zoomed.style.top = '';
      zoomed.removeAttribute('role');
      zoomed.removeAttribute('aria-label');
      zoomed.querySelector('.foodZoomContext').hidden = true;
      const zoom = zoomed.querySelector('.foodZoom');
      zoom.setAttribute('aria-expanded', 'false');
      zoom.textContent = '⊕';
    }
  }
  pauseMiniTimer();
  miniPaused = false;
  for (const b of [
    ...$('miniBoard').querySelectorAll('button'),
    ...$('options').querySelectorAll('button'),
  ]) {
    b.disabled = true;
    if (
      ((mode === 'quick' || mode === 'speed') && +b.dataset.time === target) ||
      (mode === 'elapsed' && +b.dataset.duration === miniCorrectValue) ||
      (mode === 'duration' && b.dataset.durationCorrect === 'true') ||
      (mode === 'calendar' && b.dataset.calendarCorrect === 'true') ||
      (mode === 'map' && b.dataset.mapCorrect === 'true') ||
      (mode === 'stopwatch' && b.dataset.swCorrect === 'true') ||
      (mode === 'world' && b.dataset.worldCorrect === 'true')
    )
      b.classList.add('correct');
  }
  if (!ok) {
    // Memory and stopwatch explain what happened; they don't have a single "answer".
    const plain = mode === 'memory' || mode === 'stopwatch';
    $('feedback').textContent =
      (plain ? tr('Good try!') + ' ' : tr('Good try! The answer was ')) + miniCorrection;
    const timeClip = typeof target === 'number' && miniCorrection === fmt(target) ? target : null;
    speakAnswerWas(miniCorrection, timeClip, plain);
  }
}
/* After a miss, say "The answer was …" from recordings: clock times reuse the time clips, every other
   answer (days, places, durations, routines…) has its own clip. Until those are recorded
   (ANSWER_LABELS_READY), anything without a clip falls back to the device voice. */
function speakAnswerWas(text, timeClip, plain = false) {
  if (!text) return;
  const lead = plain ? [] : ['answer-was'];
  if (typeof timeClip === 'number' && ANSWER_RECORDINGS_READY) {
    playInstructionClips([...lead, timeClip]);
    return;
  }
  const clips = ANSWER_LABELS_READY ? answerLabelClips(text, language) : [];
  if (clips.length && ANSWER_RECORDINGS_READY) {
    playInstructionClips([...lead, ...clips]);
    return;
  }
  if (ANSWER_LABELS_READY) return; // recorded voice only; never the device voice
  // iOS drops a voice that starts the instant after another was cancelled, so wait a moment.
  stopSpeech();
  const token = speechToken;
  setTimeout(() => {
    if (token === speechToken)
      playDurationNarration((plain ? '' : tr('The answer was ')) + text.replaceAll('→', ','));
  }, 150);
}

const APP_VERSION = document.getElementById('versionCheck').textContent.trim().slice(1);
applyLocale();
renderLanguageChoices();
initJourney();
initPaywall();
refreshPurchase();
document.querySelectorAll('[data-lang]').forEach(
  (b) =>
    (b.onclick = () => {
      if (b.dataset.lang === language) return;
      selectLanguage(b.dataset.lang);
      if (typeof announceWelcomeLanguage === 'function') announceWelcomeLanguage(b.dataset.lang);
    }),
);
// web-only:start — website update checker and service worker.
// scripts/build-native.cjs removes everything up to web-only:end from the iOS build,
// because the App Store delivers native updates.
let checkingUpdate = false,
  availableVersion = null,
  noticeTimer = null;
const versionParts = (v) => v.split('.').map(Number);
function newerVersion(v) {
  const a = versionParts(v),
    b = versionParts(APP_VERSION);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return false;
}
function updateNotice(message, offer = false) {
  clearTimeout(noticeTimer);
  $('updateMessage').textContent = message;
  visibility('installUpdate', offer);
  visibility('updateNotice', true);
  if (!offer) noticeTimer = setTimeout(() => visibility('updateNotice', false), 3500);
}
async function checkUpdate(manual = false) {
  if (checkingUpdate) return;
  checkingUpdate = true;
  try {
    const url = new URL('version.json', location.href);
    url.searchParams.set('_check', Date.now().toString());
    let version;
    try {
      const response = await fetch(url.href, { cache: 'no-store' });
      if (!response.ok) throw Error('HTTP ' + response.status);
      version = (await response.json()).version;
      if (!/^\d+(\.\d+)+$/.test(version)) throw Error('Invalid version');
    } catch (e) {
      const fallback = new URL('index.html', location.href);
      fallback.searchParams.set('_check', Date.now().toString());
      const response = await fetch(fallback.href, { cache: 'no-store' });
      if (!response.ok) throw Error('HTTP ' + response.status);
      version = (await response.text()).match(
        /class="versionTag"[^>]*>v([0-9]+(?:\.[0-9]+)+)</,
      )?.[1];
      if (!version) throw Error('Version missing');
    }
    if (newerVersion(version)) {
      availableVersion = version;
      updateNotice('v' + version + tr(' available'), true);
    } else if (manual) updateNotice(tr('You are up to date'));
  } catch (e) {
    if (manual) updateNotice(tr('Unable to check. Try again online.'));
  } finally {
    checkingUpdate = false;
  }
}
$('versionCheck').onclick = () => checkUpdate(true);
$('dismissUpdate').onclick = () => visibility('updateNotice', false);
$('installUpdate').onclick = () => {
  if (!availableVersion) return;
  cancelAdvance();
  stopSpeech();
  const url = new URL('index.html', location.href);
  url.searchParams.set('v', availableVersion);
  url.searchParams.set('_reload', Date.now().toString());
  location.replace(url.href);
};
window.addEventListener('pageshow', () => checkUpdate());
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) checkUpdate();
});
window.addEventListener('online', () => checkUpdate());
setInterval(() => {
  if (!document.hidden) checkUpdate();
}, 60000);
checkUpdate();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
// web-only:end

document.addEventListener('visibilitychange', () => {
  if (document.hidden && locked) cancelAdvance();
});

document.addEventListener('visibilitychange', () => {
  if (
    !document.hidden &&
    locked &&
    !finished &&
    $('feedback').classList.contains('good') &&
    !$('gameScreen').classList.contains('hidden') &&
    !advanceTimer
  )
    advance();
});

// Synchronize the layout viewport and scene geometry after device rotation.
(function initAppRotation() {
  const welcome = $('welcome'),
    game = $('gameScreen'),
    main = document.querySelector('main'),
    mq = matchMedia('(orientation: portrait)');
  let timers = [],
    frame = 0,
    settling = false;
  const active = () => !game.classList.contains('hidden') || !welcome.classList.contains('hidden');
  function sync() {
    if (!active() || document.querySelector('dialog[open]')) return;
    if (window.visualViewport && Math.abs(window.visualViewport.scale - 1) > 0.01) return;
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    for (const el of [document.scrollingElement, document.body, main, game])
      if (el) {
        if (el.scrollTop) el.scrollTop = 0;
        if (el.scrollLeft) el.scrollLeft = 0;
      }
    if (!welcome.classList.contains('hidden')) {
      welcome.scrollTop = 0;
      welcome.scrollLeft = 0;
    }
    if (!game.classList.contains('hidden')) {
      const scene = $('questScene'),
        stage = $('questStage');
      if (!scene.classList.contains('hidden')) fitQuestStage(scene, stage);
    }
  }
  function queue() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(sync);
  }
  function rotate() {
    if (drag) {
      const id = drag.pointerId;
      finishClockDrag({ pointerId: id, type: 'pointercancel' });
      if ($('clock').hasPointerCapture(id)) $('clock').releasePointerCapture(id);
    }
    timers.forEach(clearTimeout);
    settling = true;
    queue();
    timers = [80, 200, 400, 750, 1200].map((ms) =>
      setTimeout(() => {
        queue();
        if (ms === 1200) settling = false;
      }, ms),
    );
  }
  if (mq.addEventListener) mq.addEventListener('change', rotate);
  else mq.addListener(rotate);
  window.addEventListener('orientationchange', rotate);
  window.addEventListener('resize', () => {
    if (settling) queue();
  });
  window.visualViewport?.addEventListener('resize', () => {
    if (settling) queue();
  });
  window.visualViewport?.addEventListener('scroll', () => {
    if (settling) queue();
  });
  window.addEventListener('pageshow', queue);
})();

// Phone web sessions (iPhone and Android) use a modal when held sideways, because
// Safari cannot lock orientation. Tablets are left free to rotate.
function isPhoneWeb(userAgent, platform, native) {
  return (
    !native &&
    (/iPhone|iPod/i.test(userAgent) ||
      /^(iPhone|iPod)$/i.test(platform) ||
      (/Android/i.test(userAgent) && /Mobile/i.test(userAgent)))
  );
}
function portraitNoticeOpen() {
  return !!$('portraitNotice')?.open;
}
function initPortraitNotice() {
  if (!isPhoneWeb(navigator.userAgent, navigator.platform, window.Capacitor?.isNativePlatform?.()))
    return;
  // Where the browser allows it (installed Android apps), lock rotation outright.
  try {
    screen.orientation?.lock?.('portrait')?.catch(() => {});
  } catch (e) {}
  const dialog = $('portraitNotice'),
    mq = matchMedia('(orientation: landscape)');
  dialog.addEventListener('cancel', (e) => e.preventDefault());
  function sync() {
    if (mq.matches) {
      if (dialog.open) return;
      pauseMiniTimer();
      if (locked && !finished && advanceTimer) cancelAdvance();
      stopSpeech();
      if (document.activeElement?.matches('input,textarea')) document.activeElement.blur();
      dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
      if (!document.hidden && !$('gameScreen').classList.contains('hidden')) {
        if (!locked && !finished) resumeQuestionAudio();
        else if (locked && !finished && $('feedback').classList.contains('good') && !advanceTimer)
          advance();
      }
    }
  }
  if (mq.addEventListener) mq.addEventListener('change', sync);
  else mq.addListener(sync);
  window.addEventListener('pageshow', sync);
  window.addEventListener('resize', sync);
  sync();
}
initPortraitNotice();
