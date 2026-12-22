'use strict';
/*
 * Stopwatch & Timer: questions about how long things take, reading a stopwatch, counting down a
 * timer and changing between seconds, minutes and hours. Pure logic plus an SVG drawing helper
 * (no DOM), so it can be unit-tested. The spoken sentences, and the list of everyday activities,
 * live in instruction-assets.js (STOPWATCH_NARRATION_TEXT, SW_ACTIVITIES).
 *
 * Levels follow the five clock levels:
 *   1 Feel the time    longest / quickest, read the hand (10 s steps), tiny countdowns, "tap at 5 s"
 *   2 Five seconds     read the hand (5 s), "about how long?", countdowns by fives, "tap at 10 s"
 *   3 Minutes          minute + second dials, seconds in minutes, timers of 1–2 minutes
 *   4 Laps and gaps    add laps, start-to-stop gaps, time left on a timer, compare times
 *   5 Every second     any-second gaps, three laps, mixed units (up to hours), baking timers
 *
 * ARTWORK: until painted artwork arrives, SW_ART_READY stays false and the stopwatch, timer and
 * activity pictures are drawn with flat colours and emoji. See STOPWATCH-ARTWORK.md for the brief.
 */
const SW_ART_READY = true;
const SW_STAGES = [
  ['feel', 'readHand', 'countdown', 'feelTap'],
  ['readHand', 'estimate', 'countdown', 'feelTap'],
  ['readMinSec', 'toSeconds', 'timerSet', 'toMinutes', 'estimate'],
  ['lapTotal', 'diff', 'timerLeft', 'toSecs2', 'compare'],
  ['diff', 'laps3', 'compare', 'bake', 'timerLeft'],
];
const SW_UNIT_SECONDS = { s: 1, m: 60, h: 3600 };
const SW_UNIT_WORDS = {
  s: { en: ['second', 'seconds'], es: ['segundo', 'segundos'] },
  m: { en: ['minute', 'minutes'], es: ['minuto', 'minutos'] },
  h: { en: ['hour', 'hours'], es: ['hora', 'horas'] },
};

function swStage(l, count) {
  const list = SW_STAGES[l] || SW_STAGES[0];
  return list[(Number.isSafeInteger(count) && count >= 0 ? count : 0) % list.length];
}
function swShuffle(a, random) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
function swPad(n) {
  return String(n).padStart(2, '0');
}
// "1 second", "20 minutes"
function swUnitText(n, unit, lang = 'en') {
  return n + ' ' + SW_UNIT_WORDS[unit][lang === 'es' ? 'es' : 'en'][n === 1 ? 0 : 1];
}
// 135 → "2 minutes 15 seconds" (long) or "2 min 15 s" (short)
function swLabel(sec, lang = 'en', short = false) {
  const total = Math.max(0, Math.round(sec)),
    parts = [
      [Math.floor(total / 3600), 'h'],
      [Math.floor((total % 3600) / 60), 'm'],
      [total % 60, 's'],
    ].filter(([n]) => n > 0);
  if (!parts.length) parts.push([0, 's']);
  return parts
    .map(([n, u]) => (short ? n + ' ' + { h: 'h', m: 'min', s: 's' }[u] : swUnitText(n, u, lang)))
    .join(' ');
}
// 65 → "1:05", 3725 → "1:02:05"
function swClock(sec) {
  const t = Math.max(0, Math.round(sec)),
    h = Math.floor(t / 3600),
    m = Math.floor((t % 3600) / 60),
    s = t % 60;
  return h ? h + ':' + swPad(m) + ':' + swPad(s) : m + ':' + swPad(s);
}
function swActivitySeconds(a) {
  return a.n * SW_UNIT_SECONDS[a.unit];
}
// The recorded sentence for a question: { prompt, clip }.
function swSay(id, lang) {
  const t = STOPWATCH_NARRATION_TEXT['sw-' + id];
  if (!t) throw new Error('No stopwatch sentence for ' + id);
  return { prompt: t[lang === 'es' ? 'es' : 'en'], clip: 'sw-' + id };
}
// A correct answer plus three different wrong ones (the likely mistakes come first).
function swChoices(correct, likely, step, random, label, min = 1, max = Infinity) {
  const wrong = [];
  const add = (v) => {
    if (v >= min && v <= max && v !== correct && !wrong.includes(v)) wrong.push(v);
  };
  likely.forEach(add);
  for (let k = 1; wrong.length < 6 && k < 60; k++) {
    add(correct + step * k);
    add(correct - step * k);
  }
  const picked = swShuffle(wrong.slice(0, 6), random).slice(0, 3);
  const all = swShuffle([correct, ...picked], random);
  return {
    choices: all.map((value) => ({ value, text: label(value) })),
    correct: all.indexOf(correct),
  };
}
function swTextChoices(correct, wrongs, random) {
  const all = swShuffle([correct, ...wrongs.filter((w) => w.text !== correct.text)], random);
  return { choices: all, correct: all.indexOf(correct) };
}

function swPuzzle(level, count, lang = 'en', random = Math.random) {
  const es = lang === 'es',
    L = (en, sp) => (es ? sp : en),
    int = (a, b) => a + Math.floor(random() * (b - a + 1)),
    choose = (a) => a[Math.floor(random() * a.length)],
    kind = swStage(level, count),
    secs = (v) => swUnitText(v, 's', lang),
    short = (v) => swLabel(v, lang, true),
    out = (extra) => ({ kind, level, ...extra });

  /* ---- Level 1–2: feel the time ---- */
  if (kind === 'feel') {
    let trio = null;
    for (let i = 0; i < 60 && !trio; i++) {
      const t = swShuffle(SW_ACTIVITIES, random)
        .slice(0, 3)
        .sort((a, b) => swActivitySeconds(a) - swActivitySeconds(b));
      if (
        swActivitySeconds(t[1]) >= swActivitySeconds(t[0]) * 3 &&
        swActivitySeconds(t[2]) >= swActivitySeconds(t[1]) * 3
      )
        trio = t;
    }
    trio = trio || [SW_ACTIVITIES[0], SW_ACTIVITIES[4], SW_ACTIVITIES[7]];
    const longest = random() < 0.5,
      answer = longest ? trio[2] : trio[0],
      c = swTextChoices(
        { icon: answer.icon, art: answer.art, text: L(answer.en, answer.es) },
        trio
          .filter((a) => a !== answer)
          .map((a) => ({ icon: a.icon, art: a.art, text: L(a.en, a.es) })),
        random,
      );
    return out({
      ...swSay(longest ? 'longest' : 'quickest', lang),
      scene: null,
      ...c,
      answerText: c.choices[c.correct].text,
    });
  }
  if (kind === 'estimate') {
    const i = int(0, SW_ACTIVITIES.length - 1),
      a = SW_ACTIVITIES[i],
      c = swTextChoices(
        { text: swUnitText(a.n, a.unit, lang) },
        ['s', 'm', 'h']
          .filter((u) => u !== a.unit)
          .map((u) => ({ text: swUnitText(a.n, u, lang) })),
        random,
      );
    return out({
      ...swSay('est-' + swPad(i), lang),
      scene: {
        type: 'digital',
        lines: [
          { text: a.icon, art: a.art, size: 64 },
          { text: L(a.en, a.es), size: 20 },
        ],
      },
      ...c,
      answerText: c.choices[c.correct].text,
    });
  }
  if (kind === 'readHand') {
    const s = choose(
        level === 0 ? [10, 15, 20, 30, 40, 45, 50] : [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55],
      ),
      c = swChoices(s, [60 - s, s + 5, s - 5, s + 10, s - 10], 5, random, secs, 5, 55);
    return out({
      ...swSay('read-seconds', lang),
      scene: { type: 'hand', seconds: s },
      ...c,
      answerValue: s,
    });
  }
  if (kind === 'countdown') {
    const [n, k] = choose(level === 0 ? SW_COUNTDOWN_L1 : SW_COUNTDOWN_L2),
      c = swChoices(n - k, [n + k, n - k + 1, n - k - 1, k, n], 1, random, secs, 1, n + k);
    return out({
      ...swSay(`cd-${swPad(n)}-${swPad(k)}`, lang),
      scene: {
        type: 'timer',
        total: n,
        passed: 0,
        center: String(n),
        sub: L('seconds', 'segundos'),
      },
      ...c,
      answerValue: n - k,
    });
  }
  if (kind === 'feelTap') {
    const target = level === 0 ? 5 : 10;
    return out({
      ...swSay('tap-' + swPad(target), lang),
      scene: { type: 'tap' },
      choices: [],
      interactive: true,
      target,
      // Generous on purpose: a young child's inner clock is often fast or slow.
      range: level === 0 ? [target * 0.6, target * 1.5] : [target * 0.7, target * 1.4],
    });
  }

  /* ---- Level 3: minutes and seconds ---- */
  if (kind === 'readMinSec') {
    const m = int(1, 4),
      s = choose([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]),
      total = m * 60 + s,
      c = swChoices(
        total,
        [(m + 1) * 60 + s, (m - 1) * 60 + s, m * 60 + ((s + 30) % 60), total + 10, total - 10],
        5,
        random,
        short,
        5,
        299,
      );
    return out({
      ...swSay('read-minsec', lang),
      scene: { type: 'hand', seconds: s, minutes: m },
      ...c,
      answerValue: total,
    });
  }
  if (kind === 'toSeconds') {
    const n = int(1, 5),
      c = swChoices(n * 60, [n * 100, n * 10, (n + 1) * 60, (n - 1) * 60], 60, random, secs, 10);
    return out({
      ...swSay('to-seconds-' + n, lang),
      scene: { type: 'digital', lines: [{ text: swUnitText(n, 'm', lang), size: 40 }] },
      ...c,
      answerValue: n * 60,
    });
  }
  if (kind === 'toMinutes') {
    const n = int(1, 5),
      c = swChoices(
        n,
        [n + 1, n - 1, n * 10, n * 6, n + 2],
        1,
        random,
        (v) => swUnitText(v, 'm', lang),
        1,
        30,
      );
    return out({
      ...swSay('to-minutes-' + n * 60, lang),
      scene: { type: 'digital', lines: [{ text: secs(n * 60), size: 40 }] },
      ...c,
      answerValue: n,
    });
  }
  if (kind === 'timerSet') {
    const [m, s] = choose(SW_TIMER_SET),
      total = m * 60,
      c = swChoices(
        total - s,
        [total + s, total - s + 10, total - s - 10, m * 100 - s, s],
        5,
        random,
        secs,
        5,
        130,
      );
    return out({
      ...swSay(`timer-set-${m}-${swPad(s)}`, lang),
      scene: {
        type: 'timer',
        total,
        passed: s,
        center: swClock(total),
        sub: L('set for', 'puesto para'),
        caption: L('Passed: ', 'Han pasado: ') + secs(s),
      },
      ...c,
      answerValue: total - s,
    });
  }

  /* ---- Level 4–5: laps, gaps, time left and mixed units ---- */
  const lapRows = (list) =>
    list.map((v, i) => ({ label: L('Lap ', 'Vuelta ') + (i + 1), value: v }));
  if (kind === 'lapTotal') {
    const a = int(5, 11) * 5,
      b = int(5, 11) * 5,
      sum = a + b,
      c = swChoices(
        sum,
        [sum + 10, sum - 10, sum + 60, Math.abs(a - b), sum + 5],
        5,
        random,
        secs,
        5,
      );
    return out({
      ...swSay('lap-total', lang),
      scene: { type: 'rows', rows: lapRows([a + ' s', b + ' s']) },
      ...c,
      answerValue: sum,
    });
  }
  if (kind === 'laps3') {
    const laps = [int(30, 119), int(30, 119), int(30, 119)],
      sum = laps.reduce((x, y) => x + y, 0),
      c = swChoices(
        sum,
        [sum + 40, sum - 40, sum + 60, sum - 60, sum + 10, sum - 10, sum + 1],
        1,
        random,
        short,
        60,
      );
    return out({
      ...swSay('laps3-total', lang),
      scene: { type: 'rows', rows: lapRows(laps.map(swClock)) },
      ...c,
      answerValue: sum,
    });
  }
  if (kind === 'diff') {
    const l5 = level >= 4,
      start = l5 ? int(0, 90) : int(0, 12) * 5,
      gap = l5 ? int(20, 150) : int(4, 16) * 5,
      stop = start + gap,
      naive =
        Math.floor(stop / 60) * 100 + (stop % 60) - (Math.floor(start / 60) * 100 + (start % 60)),
      label = l5 ? short : secs,
      c = swChoices(
        gap,
        [gap + 40, gap - 40, naive, gap + 10, gap - 10, gap + 1, gap - 1].filter(
          (v) => v > 0 && v < 400,
        ),
        l5 ? 1 : 5,
        random,
        label,
        l5 ? 5 : 5,
      );
    return out({
      ...swSay(l5 ? 'diff-time' : 'diff-secs', lang),
      scene: {
        type: 'rows',
        rows: [
          { label: L('Start', 'Inicio'), value: swClock(start) },
          { label: L('Stop', 'Parada'), value: swClock(stop) },
        ],
      },
      ...c,
      answerValue: gap,
    });
  }
  if (kind === 'timerLeft') {
    const l5 = level >= 4,
      total = l5 ? int(90, 359) : int(1, 4) * 60 + choose([0, 30]),
      passed = l5 ? int(20, total - 15) : int(1, Math.floor((total - 15) / 15)) * 15,
      left = total - passed,
      c = swChoices(
        left,
        l5
          ? [left + 40, left - 40, left + 10, left - 10, left + 1, left - 1]
          : [total + passed, left + 30, left - 30, left + 15, left - 15, passed],
        l5 ? 1 : 15,
        random,
        short,
        5,
      );
    return out({
      ...swSay('timer-left', lang),
      scene: {
        type: 'timer',
        total,
        passed,
        center: swClock(total),
        sub: L('set for', 'puesto para'),
        caption: L('Passed: ', 'Han pasado: ') + swClock(passed),
      },
      ...c,
      answerValue: left,
    });
  }
  if (kind === 'toSecs2') {
    const m = int(1, 4),
      s = choose([10, 15, 20, 30, 45]),
      total = m * 60 + s,
      c = swChoices(
        total,
        [m * 100 + s, m * 10 + s, m * 60, (m + 1) * 60 + s, total + 10],
        5,
        random,
        secs,
        10,
      );
    return out({
      ...swSay('to-seconds-mix', lang),
      scene: { type: 'digital', lines: [{ text: swLabel(total, lang, true), size: 40 }] },
      ...c,
      answerValue: total,
    });
  }
  if (kind === 'compare') {
    const big = level >= 4,
      longest = random() < 0.5;
    let totals = [],
      texts = [];
    for (let tries = 0; tries < 80; tries++) {
      const unit = big ? 60 : 5,
        lo = big ? 30 : 12,
        hi = big ? 180 : 60,
        picked = [];
      while (picked.length < 3) {
        const v = int(lo, hi) * (big ? 5 : 5) * (big ? 1 : 1);
        if (picked.every((p) => Math.abs(p - v) >= (big ? 15 : 15))) picked.push(v);
      }
      totals = picked.map((v) => (big ? v * 60 : v));
      void unit;
      const styles = totals.map((t) => {
        const options = big
          ? ['sec', 'min', t >= 3600 ? 'hm' : 'min']
          : ['sec', t % 60 === 0 ? 'min' : 'ms', 'ms'];
        return choose(options);
      });
      if (new Set(styles).size < 2) continue;
      texts = totals.map((t, i) =>
        styles[i] === 'sec'
          ? secs(t)
          : styles[i] === 'min'
            ? swUnitText(Math.round(t / 60), 'm', lang)
            : short(t),
      );
      if (new Set(texts).size === 3 && texts.every((x) => !/^0/.test(x))) break;
      texts = [];
    }
    if (!texts.length) {
      totals = [90, 105, 120];
      texts = [secs(90), short(105), swUnitText(2, 'm', lang)];
    }
    const target = longest ? Math.max(...totals) : Math.min(...totals),
      right = totals.indexOf(target),
      c = swTextChoices(
        { value: target, text: texts[right] },
        texts.map((text, i) => ({ value: totals[i], text })).filter((_, i) => i !== right),
        random,
      );
    return out({
      ...swSay(longest ? 'compare-longest' : 'compare-shortest', lang),
      scene: null,
      ...c,
      answerValue: target,
      answerText: texts[right],
    });
  }
  if (kind === 'bake') {
    const total = int(15, 30) * 5,
      passed = int(3, Math.floor((total - 15) / 5)) * 5,
      left = total - passed,
      hours = Math.floor(total / 60),
      c = swChoices(
        left,
        [left + 40 * hours, left + 10, left - 10, left + 60, left + 5, left - 5],
        5,
        random,
        (v) => swUnitText(v, 'm', lang),
        5,
      );
    return out({
      ...swSay('bake', lang),
      scene: {
        type: 'rows',
        rows: [
          {
            label: (SW_ART_READY ? '' : '🍰 ') + L('Bake', 'Hornear'),
            art: 'act-oven',
            value: swLabel(total * 60, lang, true),
          },
          { label: L('Passed', 'Pasado'), value: passed + ' min' },
        ],
      },
      ...c,
      answerValue: left,
    });
  }
  throw new Error('Unknown stopwatch question ' + kind);
}

/*
 * Drawing. The board is 300 x 240 (the painted boards are 1200 x 960, so divide their pixel
 * positions by four). Painted boards: sw-face(-minutes/-night) dial centre (150,120) radius 74.5,
 * minute inset centre (150,164.75) radius 19.4; sw-timer ring centre (150,112.75) between radius
 * 64.75 and 79.25; sw-lcd screen 240 x 144 centred. Without art, flat shapes are drawn instead.
 */
function swSceneSvg(scene, lang = 'en', dark = false) {
  if (!scene) return '';
  const esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
    );
  const W = 300,
    H = 240,
    cx = 150,
    cy = 120,
    art = SW_ART_READY,
    img = (id, x, y, w, h, slice = false) =>
      `<image href="quest-art/${id}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid ${slice ? 'slice' : 'meet'}"/>`;
  const pt = (r, deg, x = cx, y = cy) => [
    +(x + r * Math.sin((deg * Math.PI) / 180)).toFixed(2),
    +(y - r * Math.cos((deg * Math.PI) / 180)).toFixed(2),
  ];
  let s = `<svg class="swSvg" viewBox="0 0 ${W} ${H}" role="img" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">`;
  const isFace = scene.type === 'hand' || scene.type === 'tap';
  if (art && isFace) {
    const face = dark
      ? 'sw-face-night'
      : scene.minutes !== undefined
        ? 'sw-face-minutes'
        : 'sw-face';
    s += img(face, 0, 0, W, H, true);
  } else if (art && scene.type === 'timer') s += img('sw-timer', 0, 0, W, H, true);
  else if (art) s += img('sw-lcd', 0, 0, W, H, true);
  else s += `<rect width="${W}" height="${H}" rx="14" fill="#f3e9d2"/>`;
  const ink = art && dark && isFace ? '#f4f1e6' : '#344d40',
    handColor = art && dark && isFace ? '#ff8a78' : '#c0392b';
  if (isFace) {
    if (!art) {
      s += `<rect x="${cx - 14}" y="3" width="28" height="16" rx="5" fill="#8a7a5c"/><rect x="${cx - 6}" y="16" width="12" height="12" fill="#8a7a5c"/>`;
      s += `<circle cx="${cx}" cy="${cy + 2}" r="92" fill="#fffdf6" stroke="#6a4a2f" stroke-width="8"/>`;
    }
    const R = art ? 72.5 : 86, // outer end of the ticks
      numR = art ? 62 : 63,
      fs = art ? 11 : 15;
    if (scene.type === 'hand') {
      for (let i = 0; i < 60; i++) {
        const major = i % 5 === 0,
          a = pt(R - (major ? (art ? 5 : 10) : art ? 2.5 : 4), i * 6),
          b = pt(R, i * 6);
        s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${ink}" stroke-width="${major ? 2 : 0.9}"/>`;
      }
      for (let n = 1; n <= 12; n++) {
        const p = pt(numR, n * 30);
        s += `<text x="${p[0]}" y="${p[1] + fs / 3}" font-size="${fs}" font-weight="800" text-anchor="middle" fill="${ink}">${n * 5}</text>`;
      }
      if (scene.minutes !== undefined) {
        // Small minute dial, 0–9, below the centre.
        const mx = cx,
          my = art ? 164.75 : cy + 30,
          mr = art ? 19.4 : 21;
        if (!art || dark)
          s += `<circle cx="${mx}" cy="${my}" r="${mr}" fill="${dark ? '#4f6f9c' : '#f6efe0'}" stroke="${dark ? '#f4f1e6' : '#8a7a5c'}" stroke-width="1.5"/>`;
        for (let n = 0; n < 10; n++) {
          const p = pt(mr * 0.68, n * 36, mx, my);
          s += `<text x="${p[0]}" y="${p[1] + 2.7}" font-size="8.5" font-weight="800" text-anchor="middle" fill="${ink}">${n}</text>`;
        }
        const mAngle = (scene.minutes + scene.seconds / 60) * 36,
          mp = pt(mr * 0.8, mAngle, mx, my);
        s += `<line x1="${mx}" y1="${my}" x2="${mp[0]}" y2="${mp[1]}" stroke="${dark ? '#8fc4f0' : '#2f6d9c'}" stroke-width="2.5" stroke-linecap="round"/><circle cx="${mx}" cy="${my}" r="2.5" fill="${dark ? '#8fc4f0' : '#2f6d9c'}"/>`;
      }
      const tip = pt(art ? 64 : 80, scene.seconds * 6),
        tail = pt(-14, scene.seconds * 6);
      s += `<line x1="${tail[0]}" y1="${tail[1]}" x2="${tip[0]}" y2="${tip[1]}" stroke="${handColor}" stroke-width="3.2" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="4.5" fill="${handColor}"/>`;
    } else {
      s += `<text x="${cx}" y="${cy + 28}" font-size="84" font-weight="800" text-anchor="middle" fill="${art ? (dark ? '#f4f1e6' : '#b58a2f') : '#8a7a5c'}">?</text>`;
    }
  } else if (scene.type === 'timer') {
    const cyT = art ? 112.75 : cy - 6,
      r = art ? 72 : 80,
      sw = art ? 12 : 16,
      C = 2 * Math.PI * r,
      used = scene.total ? Math.min(1, (scene.passed || 0) / scene.total) : 0;
    if (!art)
      s += `<circle cx="${cx}" cy="${cyT}" r="${r}" fill="#fffdf6" stroke="#2f7d55" stroke-width="${sw}"/>`;
    else
      s += `<circle cx="${cx}" cy="${cyT}" r="${r}" fill="none" stroke="#2f7d55" stroke-width="${sw}" stroke-opacity=".85"/>`;
    if (used > 0)
      s += `<circle cx="${cx}" cy="${cyT}" r="${r}" fill="none" stroke="#e6a04b" stroke-width="${sw}" stroke-dasharray="${(C * used).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 ${cx} ${cyT})"/>`;
    s += `<text x="${cx}" y="${cyT + 8}" font-size="${art ? 40 : 46}" font-weight="800" text-anchor="middle" fill="#344d40">${esc(scene.center ?? '')}</text>`;
    if (scene.sub)
      s += `<text x="${cx}" y="${cyT + 28}" font-size="14" font-weight="700" text-anchor="middle" fill="#6b6b6b">${esc(scene.sub)}</text>`;
    if (scene.caption)
      s += `<text x="${cx}" y="${H - 12}" font-size="17" font-weight="800" text-anchor="middle" fill="#7a4309" stroke="#fff6e0" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${esc(scene.caption)}</text>`;
  } else if (scene.type === 'digital') {
    if (!art)
      s += `<rect x="20" y="40" width="${W - 40}" height="${H - 80}" rx="16" fill="#2b3a32"/>`;
    const lines = scene.lines || [],
      total = lines.reduce((n, l) => n + (l.size || 30) * 1.25, 0);
    let y = H / 2 - total / 2;
    for (const l of lines) {
      const size = l.size || 30;
      if (art && l.art) {
        s += img(l.art, cx - size * 0.6, y - 2, size * 1.2, size * 1.2);
        y += size * 1.25;
        continue;
      }
      y += size * 1.05;
      s += `<text x="${cx}" y="${y.toFixed(1)}" font-size="${size}" font-weight="800" text-anchor="middle" fill="#c7f7d8" font-family="ui-monospace, Menlo, monospace">${esc(l.text)}</text>`;
      y += size * 0.2;
    }
  } else if (scene.type === 'rows') {
    const rows = scene.rows || [],
      h = art ? 40 : 48,
      gap = art ? 4 : 12,
      top = H / 2 - (rows.length * (h + gap) - gap) / 2,
      x0 = art ? 44 : 16,
      x1 = art ? W - 44 : W - 16;
    rows.forEach((row, i) => {
      const y = top + i * (h + gap);
      if (!art)
        s += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" rx="12" fill="#2b3a32"/>`;
      else if (i > 0)
        s += `<line x1="${x0}" y1="${y - gap / 2}" x2="${x1}" y2="${y - gap / 2}" stroke="#c7f7d8" stroke-opacity=".25"/>`;
      let lx = x0 + 14;
      if (art && row.art) {
        s += img(row.art, lx - 6, y + 4, h - 8, h - 8);
        lx += h - 4;
      }
      s += `<text x="${lx}" y="${y + h * 0.65}" font-size="${art ? 16 : 19}" font-weight="700" fill="#f3e9d2">${esc(row.label)}</text>`;
      s += `<text x="${x1 - 14}" y="${y + h * 0.7}" font-size="${row.value.length > 7 ? 17 : art ? 24 : 26}" font-weight="800" text-anchor="end" fill="#c7f7d8" font-family="ui-monospace, Menlo, monospace">${esc(row.value)}</text>`;
    });
  }
  return s + '</svg>';
}
