'use strict';
/*
 * World Clocks: time-zone questions for Level 5 only (the fifth clock level, index 4).
 * Pure logic plus one SVG drawing helper (no DOM), so it can be unit-tested.
 *
 * Every question states the difference between the two cities in hours ("Madrid is 6 hours ahead
 * of New York"), so the learner does the arithmetic, not a lookup, and no daylight-saving fact
 * is needed. City data and narration text live in instruction-assets.js (WORLD_CITIES etc.).
 *
 * ARTWORK: until the painted world map and city icons arrive, WORLD_ART_READY stays false and the
 * map is drawn with flat colours and emoji. See WORLD-CLOCKS-ARTWORK.md for the art brief.
 */
const WORLD_ART_READY = true;
// The order questions cycle through as the learner practises.
const WORLD_STAGES = [
  'ahead',
  'behind',
  'dayChange',
  'flight',
  'ahead',
  'dayChange',
  'behind',
  'flight',
];

function worldStage(count) {
  return WORLD_STAGES[
    (Number.isSafeInteger(count) && count >= 0 ? count : 0) % WORLD_STAGES.length
  ];
}
function worldShuffle(a, random) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
const worldMod = (t) => ((Math.round(t) % 1440) + 1440) % 1440;

function worldPuzzle(count, lang = 'en', random = Math.random) {
  const es = lang === 'es',
    L = (en, sp) => (es ? sp : en),
    int = (a, b) => a + Math.floor(random() * (b - a + 1)),
    choose = (a) => a[Math.floor(random() * a.length)],
    kind = worldStage(count),
    nameOf = (c) => L(c.en, c.es),
    days = WORLD_DAYS[es ? 'es' : 'en'],
    time = (t) => worldTimeText(t, lang),
    hours = (n) => worldHoursText(n, lang),
    cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // Two different cities that are between 1 and 12 hours apart. `sign` 1: B is ahead of A.
  const pair = (sign) => {
    for (;;) {
      const a = choose(WORLD_CITIES),
        b = choose(WORLD_CITIES),
        d = (b.offset - a.offset) * sign;
      if (a !== b && d >= 1 && d <= 12) return { a, b, n: d };
    }
  };
  // Spanish "es la una" / "son las dos": which verb clip goes with this time.
  const verbN = (t) => {
    const m = worldMod(t),
      shown = (Math.floor(m / 60) + (m % 60 === 45 ? 1 : 0)) % 12 || 12;
    return shown === 1 ? '1' : 'n';
  };
  const quarter = () => int(0, 95) * 15;
  const textChoices = (right, wrongs) => {
    const uniq = [right];
    for (const w of wrongs) if (!uniq.includes(w)) uniq.push(w);
    const list = worldShuffle(uniq.slice(0, 4), random);
    return { choices: list.map((text) => ({ text })), correct: list.indexOf(right) };
  };
  const { a, b, n } = pair(kind === 'behind' ? -1 : 1);
  // d is B minus A in hours: positive when B is ahead.
  const d = b.offset - a.offset;
  const rel = d > 0 ? 'ahead' : 'behind';
  const offsetSentence = es
    ? `${nameOf(b)} va ${hours(n)} por ${d > 0 ? 'delante' : 'detrás'} de ${nameOf(a)}.`
    : `${nameOf(b)} is ${hours(n)} ${d > 0 ? 'ahead of' : 'behind'} ${nameOf(a)}.`;
  const offsetClips = ['world-name-' + b.id, `world-${rel}-${n}`, 'world-end-' + a.id];
  const base = {
    kind,
    a,
    b,
    n,
    d,
    scene: {
      flight: kind === 'flight',
      a: a.id,
      b: b.id,
      d,
      n,
      rel,
      aName: nameOf(a),
      bName: nameOf(b),
    },
  };
  const reply = (q) => ({ ...base, ...q });

  /* Same day: "It is 3:00 PM in New York. Madrid is 6 hours ahead. What time is it in Madrid?" */
  if (kind === 'ahead' || kind === 'behind') {
    let t;
    do t = quarter();
    while (t + d * 60 < 0 || t + d * 60 >= 1440);
    const answer = t + d * 60;
    const prompt = es
      ? `En ${nameOf(a)} ${verbN(t) === '1' ? 'es' : 'son'} ${worldTimeSpoken(t, 'es')}. ${offsetSentence} ¿Qué hora es en ${nameOf(b)}?`
      : `In ${nameOf(a)}, it is ${time(t)}. ${offsetSentence} What time is it in ${nameOf(b)}?`;
    const right = time(answer);
    const wrongs = [
      time(t - d * 60), // went the wrong way
      time(answer + 60),
      time(answer - 60),
      time(t),
      time(answer + 30),
    ];
    return reply({
      prompt,
      answerTime: answer,
      answerText: right,
      aTime: t,
      ...textChoices(right, worldShuffle(wrongs, random)),
      clips: [
        'world-in-' + a.id,
        'world-verb-' + verbN(t),
        worldTimeId(t),
        ...offsetClips,
        'world-q-time',
        'world-ask-' + b.id,
      ],
    });
  }

  /* Day change: the answer is on the next (or the previous) day. */
  if (kind === 'dayChange') {
    // Re-draw until B's clock really crosses midnight relative to A.
    let t, answer;
    for (;;) {
      t = quarter();
      answer = t + d * 60;
      if (answer < 0 || answer >= 1440) break;
    }
    const day = int(0, 6),
      shift = answer >= 1440 ? 1 : -1,
      day2 = (day + shift + 7) % 7;
    const label = (dd, tt) => `${cap(days[dd])} ${time(tt)}`;
    const right = label(day2, answer);
    const wrongs = [
      label(day, answer), // forgot the day changes
      label(day2, t - d * 60), // right day, wrong direction
      label((day - shift + 7) % 7, answer), // changed day the wrong way
      label(day, t - d * 60),
      label(day2, answer + 60),
    ];
    const prompt = es
      ? `En ${nameOf(a)} es ${days[day]} y ${verbN(t) === '1' ? 'es' : 'son'} ${worldTimeSpoken(t, 'es')}. ${offsetSentence} ¿Qué día y qué hora es en ${nameOf(b)}?`
      : `In ${nameOf(a)}, it is ${days[day]}, at ${time(t)}. ${offsetSentence} What day and time is it in ${nameOf(b)}?`;
    return reply({
      prompt,
      day,
      answerDay: day2,
      answerTime: worldMod(answer),
      answerText: right,
      aTime: t,
      ...textChoices(right, worldShuffle(wrongs, random)),
      clips: [
        'world-in-' + a.id,
        'world-verb-day',
        'world-day-' + day,
        'world-and-' + verbN(t),
        worldTimeId(t),
        ...offsetClips,
        'world-q-day',
        'world-ask-' + b.id,
      ],
    });
  }

  /* Flight: take off in A, fly for some hours, land in B. */
  const dur = choose(WORLD_FLIGHT_MINUTES.filter((m) => m <= 12 * 60)),
    t = quarter(),
    answer = worldMod(t + dur + d * 60);
  const right = time(answer);
  const wrongs = [
    time(t + dur), // forgot the time difference
    time(t + dur - d * 60), // applied it the wrong way
    time(t + d * 60), // forgot the flight
    time(t + dur + d * 60 + 60),
    time(t + dur + d * 60 - 60),
  ];
  const prompt = es
    ? `En ${nameOf(a)} ${verbN(t) === '1' ? 'es' : 'son'} ${worldTimeSpoken(t, 'es')} y despega un avión. El vuelo dura ${worldDurationText(dur, 'es')}. ${offsetSentence} Cuando el avión aterriza, ¿qué hora es en ${nameOf(b)}?`
    : `In ${nameOf(a)}, it is ${time(t)} and a plane takes off. The flight lasts ${worldDurationText(dur, 'en')}. ${offsetSentence} When the plane lands, what time is it in ${nameOf(b)}?`;
  return reply({
    prompt,
    flight: dur,
    answerTime: answer,
    answerText: right,
    aTime: t,
    ...textChoices(right, worldShuffle(wrongs, random)),
    clips: [
      'world-in-' + a.id,
      'world-verb-' + verbN(t),
      worldTimeId(t),
      'world-takeoff',
      'world-flight-' + dur,
      ...offsetClips,
      'world-q-land',
      'world-ask-' + b.id,
    ],
  });
}

/* A flat world strip: both cities as pins, placed left to right by their time zone. */
function worldSceneSvg(scene, lang = 'en', dark = false) {
  const ink = dark ? '#f6f1de' : '#344d40',
    halo = dark ? '#16222b' : '#fffdf6';
  const esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
    );
  const w = 300,
    h = 120,
    cities = Object.fromEntries(WORLD_CITIES.map((c) => [c.id, c])),
    A = cities[scene.a],
    B = cities[scene.b],
    x = (c) => 22 + ((c.offset + 12) / 24) * (w - 44);
  let s = `<svg class="worldSvg" viewBox="0 0 ${w} ${h}" role="img" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">`;
  s += `<defs><clipPath id="worldClip"><rect width="${w}" height="${h}" rx="14"/></clipPath></defs><g clip-path="url(#worldClip)">`;
  if (WORLD_ART_READY)
    s += `<image href="quest-art/world-map${dark ? '-dark' : ''}.webp" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
  else {
    s += `<rect width="${w}" height="${h}" fill="#bcd8ec"/>`;
    // Time-zone stripes, one per hour from -12 to +12 (west on the left).
    for (let i = 0; i < 24; i++)
      s += `<rect x="${22 + (i / 24) * (w - 44)}" y="0" width="${(w - 44) / 24}" height="${h}" fill="${i % 2 ? '#c8e0f1' : '#b4d2e8'}"/>`;
    s += `<text x="${w / 2}" y="${h / 2 + 24}" font-size="70" text-anchor="middle" opacity=".35">🌍</text>`;
  }
  s += '</g>';
  // Pins one or two bands apart would overlap, so nudge them apart a little.
  let ax = x(A),
    bx = x(B);
  const gap = 24;
  if (Math.abs(bx - ax) < gap) {
    const push = (gap - Math.abs(bx - ax)) / 2;
    if (bx >= ax) ((ax -= push), (bx += push));
    else ((ax += push), (bx -= push));
  }
  const y = 70;
  const mid = (ax + bx) / 2,
    lift = 38;
  s += `<path d="M${ax} ${y} Q${mid} ${y - lift} ${bx} ${y}" fill="none" stroke="#b5532f" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/>`;
  if (WORLD_ART_READY && scene.flight) {
    const px = (ax + bx) / 2,
      flip = bx < ax ? -1 : 1;
    s += `<image href="quest-art/world-plane${dark ? '-dark' : ''}.webp" x="${px - 12}" y="6" width="24" height="24" transform="translate(${px} 0) scale(${flip} 1) translate(${-px} 0)"/>`;
  }
  const sign = scene.d > 0 ? '+' : '−';
  s += `<text x="${mid}" y="${y - lift / 2 - 6}" font-size="16" font-weight="800" text-anchor="middle" fill="${dark ? '#ffd9a8' : '#7a2f14'}" stroke="${halo}" stroke-width="3.5" paint-order="stroke">${sign}${scene.n} h</text>`;
  for (const [c, cx] of [
    [A, ax],
    [B, bx],
  ]) {
    s += `<circle cx="${cx}" cy="${y}" r="11" fill="#fffdf6" stroke="${dark ? '#f6f1de' : '#344d40'}" stroke-width="2"/>`;
    s += WORLD_ART_READY
      ? `<image href="quest-art/world-${c.id}.webp" x="${cx - 9}" y="${y - 9}" width="18" height="18"/>`
      : `<text x="${cx}" y="${y + 5}" font-size="13" text-anchor="middle">${c.icon}</text>`;
    // Cities close together share the line under them, left name first, so they never overlap.
    const near = Math.abs(ax - bx) < 80,
      textW = (n) => 7.4 * n.length,
      nameOf = (k) => (lang === 'es' ? k.es : k.en),
      left = ax <= bx ? A : B,
      right = left === A ? B : A,
      total = textW(nameOf(left)) + textW(nameOf(right)) + 8,
      startL = Math.min(Math.max((ax + bx) / 2 - total / 2, 6), w - 6 - total);
    let anchor = cx < 60 ? 'start' : cx > w - 60 ? 'end' : 'middle',
      tx = cx;
    if (near) {
      anchor = 'start';
      tx = c === left ? startL : startL + textW(nameOf(left)) + 8;
    }
    s += `<text x="${tx}" y="${y + 28}" font-size="13" font-weight="800" text-anchor="${anchor}" fill="${ink}" stroke="${halo}" stroke-width="3.5" paint-order="stroke">${esc(lang === 'es' ? c.es : c.en)}</text>`;
  }
  s += '</svg>';
  return s;
}
