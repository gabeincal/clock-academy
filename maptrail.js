'use strict';
/*
 * Map Trail: map-reading questions that also practise telling time.
 * This file is pure logic plus an SVG drawing helper (no DOM), so it can be unit-tested.
 *
 * Levels follow the five clock levels:
 *   1 Full hours      pictures and a path
 *   2 Half hours      compass directions
 *   3 Quarter hours   grid squares (B2) and road pieces
 *   4 Five minutes    scale ("1 square = 5 minutes") and route choice
 *   5 Every minute    timetables, detours and deadlines
 *
 * ARTWORK: until the painted maps and icons arrive, MAP_ART_READY stays false and the map is
 * drawn with flat colours and emoji. See MAP-TRAIL-ARTWORK.md for the art brief.
 */
const MAP_ART_READY = true;
// Painted base map per level; each has a '-dark' twin for dark mode.
const MAP_ART_FILES = ['map-village', 'map-valley', 'map-island', 'map-town', 'map-region'];
function mapArtFile(level, dark = false) {
  return (MAP_ART_FILES[level] || MAP_ART_FILES[0]) + (dark ? '-dark' : '');
}
const MAP_NAMES = ['Mia', 'Leo', 'Sofia', 'Max', 'Luna', 'Noah'];
// id, icon, English name, Spanish name, "the" form in English, "the" form in Spanish
const MAP_PLACES = [
  ['home', '🏠', 'Home', 'Casa', 'home', 'casa'],
  ['park', '🌳', 'Park', 'Parque', 'the park', 'el parque'],
  ['library', '📚', 'Library', 'Biblioteca', 'the library', 'la biblioteca'],
  ['bakery', '🥐', 'Bakery', 'Panadería', 'the bakery', 'la panadería'],
  ['school', '🏫', 'School', 'Escuela', 'the school', 'la escuela'],
  ['pond', '🛶', 'Pond', 'Estanque', 'the pond', 'el estanque'],
  ['mill', '🌾', 'Mill', 'Molino', 'the mill', 'el molino'],
  ['hill', '⛰️', 'Hill', 'Colina', 'the hill', 'la colina'],
  ['museum', '🏛️', 'Museum', 'Museo', 'the museum', 'el museo'],
  ['market', '🛒', 'Market', 'Mercado', 'the market', 'el mercado'],
  ['station', '🚉', 'Station', 'Estación', 'the station', 'la estación'],
  ['farm', '🚜', 'Farm', 'Granja', 'the farm', 'la granja'],
  ['castle', '🏰', 'Castle', 'Castillo', 'the castle', 'el castillo'],
  ['beach', '🏖️', 'Beach', 'Playa', 'the beach', 'la playa'],
  ['lighthouse', '🗼', 'Lighthouse', 'Faro', 'the lighthouse', 'el faro'],
  ['camp', '⛺', 'Campsite', 'Campamento', 'the campsite', 'el campamento'],
  ['cinema', '🎬', 'Cinema', 'Cine', 'the cinema', 'el cine'],
];
const MAP_DIRS = [
  { id: 'N', dx: 0, dy: -1, en: 'north', es: 'norte' },
  { id: 'E', dx: 1, dy: 0, en: 'east', es: 'este' },
  { id: 'S', dx: 0, dy: 1, en: 'south', es: 'sur' },
  { id: 'W', dx: -1, dy: 0, en: 'west', es: 'oeste' },
];
const MAP_ROUTE_COLORS = { red: '#b5532f', blue: '#537e9f', orange: '#ac784a', green: '#2f7d55' };
const MAP_STAGES = [
  ['where', 'timeAt', 'where'],
  ['compassPlace', 'compassTime', 'direction', 'compassTime'],
  ['gridRead', 'routeTime', 'routeTime'],
  ['scaleMinutes', 'quickest', 'leaveBy', 'quickest'],
  ['deadline', 'transfer'],
];

function mapStage(l, count) {
  const list = MAP_STAGES[l] || MAP_STAGES[0];
  return list[(Number.isSafeInteger(count) && count >= 0 ? count : 0) % list.length];
}
function mapGridLabel(col, row) {
  return 'ABCDEFGH'[col] + (row + 1);
}
function mapTimeText(t) {
  const m = ((Math.round(t) % 1440) + 1440) % 1440;
  return (Math.floor(m / 60) % 12 || 12) + ':' + String(m % 60).padStart(2, '0');
}
function mapShuffle(a, random) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
// Four answers: the correct one plus three different wrong ones (preferred wrong answers first).
function mapTimeChoices(correct, step, random, likely = []) {
  const wrong = [];
  const add = (t) => {
    if (t >= 60 && t <= 720 && t !== correct && !wrong.includes(t)) wrong.push(t);
  };
  likely.forEach(add);
  for (let k = 1; wrong.length < 3 && k < 40; k++) {
    add(correct + step * k);
    if (wrong.length < 3) add(correct - step * k);
  }
  const picked = mapShuffle(wrong.slice(0, 6), random).slice(0, 3);
  const all = mapShuffle([correct, ...picked], random);
  return { choices: all.map((time) => ({ time })), correct: all.indexOf(correct) };
}
function mapTextChoices(correct, wrongs, random) {
  const all = mapShuffle([correct, ...wrongs.filter((w) => w !== correct).slice(0, 3)], random);
  return { choices: all.map((text) => ({ text })), correct: all.indexOf(correct) };
}

function mapPuzzle(level, count, lang = 'en', random = Math.random) {
  const es = lang === 'es',
    L = (en, sp) => (es ? sp : en),
    int = (a, b) => a + Math.floor(random() * (b - a + 1)),
    choose = (a) => a[Math.floor(random() * a.length)],
    kind = mapStage(level, count),
    name = choose(MAP_NAMES),
    at = (t) =>
      (es ? (Math.floor(t / 60) % 12 === 1 ? 'a la ' : 'a las ') : 'at ') + mapTimeText(t),
    by = (t) =>
      (es ? (Math.floor(t / 60) % 12 === 1 ? 'a la ' : 'a las ') : 'by ') + mapTimeText(t),
    mins = (n) => n + (es ? ' minutos' : ' minutes'),
    cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const pickPlaces = (n) =>
    mapShuffle(MAP_PLACES, random)
      .slice(0, n)
      .map((p) => ({ id: p[0], icon: p[1], label: L(p[2], p[3]), the: L(p[4], p[5]) }));
  const placeById = (id) => {
    const p = MAP_PLACES.find((x) => x[0] === id);
    return { id: p[0], icon: p[1], label: L(p[2], p[3]), the: L(p[4], p[5]) };
  };
  const startTime = (step) => {
    const h = int(1, 8) * 60;
    return step >= 60 ? h : h + int(0, Math.floor(59 / step)) * step;
  };
  const base = { kind, level, name, scene: { w: 300, h: 240, level, places: [], routes: [] } };
  const place = (p, x, y) => ({ ...p, x, y });

  /* ---- Level 1: pictures and a path ---- */
  if (kind === 'where' || kind === 'timeAt') {
    const layouts = [
      [
        [45, 190],
        [70, 95],
        [190, 70],
        [225, 175],
      ],
      [
        [40, 70],
        [105, 160],
        [185, 90],
        [250, 185],
      ],
      [
        [50, 200],
        [60, 95],
        [150, 55],
        [240, 115],
      ],
    ];
    const pts = choose(layouts),
      ps = pickPlaces(4).map((p, i) => place(p, pts[i][0], pts[i][1])),
      h0 = int(1, 8) * 60,
      plan = ps.map((p, i) => ({ place: i, time: h0 + i * 60 })),
      i = int(0, 3);
    const scene = { ...base.scene, places: ps, routes: [{ pts, color: 'path' }], plan };
    if (kind === 'where') {
      const prompt = L(
        `${name} follows the day plan along the path. Look at the watch: it shows ${mapTimeText(plan[i].time)}. Where is ${name}?`,
        `${name} sigue su plan del día por el camino. Mira el reloj: marca las ${mapTimeText(plan[i].time)}. ¿Dónde está ${name}?`,
      );
      scene.highlight = null;
      return {
        ...base,
        prompt,
        scene,
        watch: plan[i].time,
        tap: true,
        choices: ps.map((p) => ({ place: p.id, text: p.label, icon: p.icon })),
        correct: i,
        answerText: ps[i].label,
      };
    }
    const prompt = L(
      `${name} visits ${ps[i].the}. Find it in the day plan. What time is ${name} there?`,
      `${name} visita ${ps[i].the}. Búscalo en el plan del día. ¿A qué hora está ${name} allí?`,
    );
    scene.highlight = i;
    const c = mapTimeChoices(plan[i].time, 60, random);
    return { ...base, prompt, scene, ...c, answerTime: plan[i].time };
  }

  /* ---- Level 2: compass ---- */
  if (kind === 'compassPlace' || kind === 'compassTime' || kind === 'direction') {
    const d = choose(MAP_DIRS);
    if (kind === 'compassPlace') {
      const ps = pickPlaces(5),
        spots = { N: [150, 45], E: [255, 130], S: [150, 215], W: [45, 130] },
        order = MAP_DIRS.map((x) => x.id),
        centre = place(ps[0], 150, 130),
        around = order.map((id, i) => ({
          ...place(ps[i + 1], spots[id][0], spots[id][1]),
          dir: id,
        })),
        target = around.find((p) => p.dir === d.id);
      return {
        ...base,
        prompt: L(
          `${name} leaves ${centre.the} and walks ${d.en} for half an hour. Use the compass. Where does ${name} arrive?`,
          `${name} sale desde ${centre.the} y camina hacia el ${d.es} durante media hora. Usa la brújula. ¿Hasta dónde llega ${name}?`,
        ),
        scene: {
          ...base.scene,
          places: [centre, ...around],
          compass: true,
          routes: [
            {
              pts: [
                [150, 130],
                [spots[d.id][0], spots[d.id][1]],
              ],
              color: 'red',
              dashed: true,
            },
          ],
        },
        tap: true,
        choices: around.map((p) => ({ place: p.id, text: p.label, icon: p.icon })),
        correct: around.indexOf(target),
        answerText: target.label,
      };
    }
    if (kind === 'direction') {
      const ps = pickPlaces(2),
        a = place(ps[0], 150 - d.dx * 70, 125 - d.dy * 55),
        b = place(ps[1], 150 + d.dx * 70, 125 + d.dy * 55),
        c = mapTextChoices(
          cap(L(d.en, d.es)),
          MAP_DIRS.map((x) => cap(L(x.en, x.es))),
          random,
        );
      return {
        ...base,
        prompt: L(
          `In which direction is ${b.the} from ${a.the}?`,
          `¿En qué dirección está ${b.the} desde ${a.the}?`,
        ),
        scene: { ...base.scene, places: [a, b], compass: true },
        ...c,
        answerText: cap(L(d.en, d.es)),
      };
    }
    // compassTime: each leg takes half an hour
    const legs = int(1, 2),
      ps = pickPlaces(2),
      unit = d.dx ? 85 : 55,
      sx = d.dx > 0 ? 45 : d.dx < 0 ? 255 : 150,
      sy = d.dy > 0 ? 45 : d.dy < 0 ? 195 : 125,
      a = place(ps[0], sx, sy),
      b = place(ps[1], sx + d.dx * unit * legs, sy + d.dy * unit * legs),
      t0 = startTime(30),
      marks = [];
    for (let k = 1; k < legs; k++) marks.push([sx + d.dx * unit * k, sy + d.dy * unit * k]);
    const arrival = t0 + 30 * legs,
      c = mapTimeChoices(arrival, 30, random, [t0 + 30 * (legs === 1 ? 2 : 1)]);
    return {
      ...base,
      prompt: L(
        `${name} leaves ${a.the} ${at(t0)} and walks ${d.en} to ${b.the}. Each leg takes half an hour. When does ${name} arrive?`,
        `${name} sale desde ${a.the} ${at(t0)} y camina hacia el ${d.es} hasta ${b.the}. Cada tramo dura media hora. ¿A qué hora llega ${name}?`,
      ),
      scene: {
        ...base.scene,
        places: [a, b],
        compass: true,
        marks,
        routes: [
          {
            pts: [
              [sx, sy],
              [b.x, b.y],
            ],
            color: 'red',
            dashed: true,
          },
        ],
      },
      ...c,
      answerTime: arrival,
    };
  }

  /* ---- Level 3: grid squares ---- */
  if (kind === 'gridRead' || kind === 'routeTime') {
    const cols = 4,
      rows = 3,
      cw = 75,
      ch = 80,
      grid = { cols, rows, cw, ch, labels: true },
      centre = (c, r) => [c * cw + cw / 2, r * ch + ch / 2],
      // The painted island has sea in its four corner squares, so places stay on land.
      isLand = (c, r) => !((c === 0 || c === cols - 1) && (r === 0 || r === rows - 1));
    if (kind === 'gridRead') {
      const cells = mapShuffle(
          Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols)]).filter(
            (c) => isLand(...c),
          ),
          random,
        ),
        ps = pickPlaces(4).map((p, i) => ({ ...place(p, ...centre(...cells[i])), cell: cells[i] })),
        i = int(0, 3),
        right = mapGridLabel(...ps[i].cell),
        wrong = mapShuffle(
          cells.map((c) => mapGridLabel(...c)).filter((l) => l !== right),
          random,
        ),
        c = mapTextChoices(right, wrong, random);
      return {
        ...base,
        prompt: L(
          `Where is ${ps[i].the} on the map? Use the letters and numbers.`,
          `¿Dónde está ${ps[i].the} en el mapa? Usa las letras y los números.`,
        ),
        scene: { ...base.scene, grid, places: ps, highlight: i },
        ...c,
        answerText: right,
      };
    }
    // routeTime: a simple walk along the grid, each piece of road is a quarter of an hour
    let walk;
    for (;;) {
      const len = int(2, 4);
      let cell;
      do cell = [int(0, cols - 1), int(0, rows - 1)];
      while (!isLand(...cell));
      walk = [cell];
      for (let s = 0; s < len; s++) {
        const options = MAP_DIRS.map((d) => [cell[0] + d.dx, cell[1] + d.dy]).filter(
          ([c, r]) =>
            c >= 0 &&
            r >= 0 &&
            c < cols &&
            r < rows &&
            isLand(c, r) &&
            !walk.some((w) => w[0] === c && w[1] === r),
        );
        if (!options.length) break;
        cell = choose(options);
        walk.push(cell);
      }
      if (walk.length - 1 === len) break;
    }
    const pieces = walk.length - 1,
      ps = pickPlaces(2),
      a = place(ps[0], ...centre(...walk[0])),
      b = place(ps[1], ...centre(...walk.at(-1))),
      t0 = startTime(15),
      arrival = t0 + 15 * pieces,
      c = mapTimeChoices(arrival, 15, random, [t0 + 15 * (pieces + 1), t0 + 15 * (pieces - 1)]);
    return {
      ...base,
      prompt: L(
        `${name} leaves ${a.the} ${at(t0)}. Each piece of road takes a quarter of an hour. ${name} follows the red route to ${b.the}. When does ${name} arrive?`,
        `${name} sale desde ${a.the} ${at(t0)}. Cada trozo de camino dura un cuarto de hora. ${name} sigue la ruta roja hasta ${b.the}. ¿A qué hora llega ${name}?`,
      ),
      scene: {
        ...base.scene,
        grid,
        places: [a, b],
        pieces,
        routes: [{ pts: walk.map((w) => centre(...w)), color: 'red', pieces: true }],
      },
      ...c,
      answerTime: arrival,
    };
  }

  /* ---- Level 4: scale and route choice ---- */
  if (kind === 'scaleMinutes' || kind === 'quickest' || kind === 'leaveBy') {
    const cell = 30,
      cols = 10,
      rows = 8,
      grid = { cols, rows, cw: cell, ch: cell, labels: false },
      centre = (c, r) => [c * cell + cell / 2, r * cell + cell / 2],
      sc = int(0, cols - 1),
      ec = Math.min(cols - 1, Math.max(0, sc + (sc < 5 ? 1 : -1) * int(3, 5))),
      sr = int(0, rows - 1),
      er = Math.min(rows - 1, Math.max(0, sr + (sr < 4 ? 1 : -1) * int(2, 4)));
    const ps = pickPlaces(2),
      a = place(ps[0], ...centre(sc, sr)),
      b = place(ps[1], ...centre(ec, er)),
      scaleText = L('1 square = 5 minutes', '1 cuadro = 5 minutos'),
      squares = (pts) =>
        pts
          .slice(1)
          .reduce((n, p, i) => n + Math.abs(p[0] - pts[i][0]) + Math.abs(p[1] - pts[i][1]), 0),
      short = [centre(sc, sr), centre(ec, sr), centre(ec, er)].map((p) => [p[0], p[1]]);
    const baseScene = { ...base.scene, grid, places: [a, b], scale: scaleText };
    const shortN = squares(short) / cell;
    if (kind === 'quickest') {
      const outside = [];
      for (let r = 0; r < rows; r++)
        if (r < Math.min(sr, er) || r > Math.max(sr, er)) outside.push(r);
      const r2 = outside.length ? choose(outside) : sr === 0 ? rows - 1 : 0,
        long = [centre(sc, sr), centre(sc, r2), centre(ec, r2), centre(ec, er)];
      const longN = squares(long) / cell,
        t0 = startTime(5),
        arrival = t0 + 5 * shortN,
        c = mapTimeChoices(arrival, 5, random, [t0 + 5 * longN, t0 + shortN]);
      return {
        ...base,
        prompt: L(
          `${name} leaves ${a.the} ${at(t0)} and takes the quickest route to ${b.the}. Count the squares. ${scaleText}. When does ${name} arrive?`,
          `${name} sale desde ${a.the} ${at(t0)} y toma el camino más rápido hasta ${b.the}. Cuenta los cuadros. ${scaleText}. ¿A qué hora llega ${name}?`,
        ),
        scene: {
          ...baseScene,
          routes: [
            { pts: long, color: 'blue' },
            { pts: short, color: 'orange' },
          ],
        },
        ...c,
        answerTime: arrival,
        shortN,
        longN,
      };
    }
    const route = [{ pts: short, color: 'red' }];
    if (kind === 'scaleMinutes') {
      const right = mins(shortN * 5),
        c = mapTextChoices(
          right,
          [mins(shortN * 5 + 5), mins(shortN * 5 - 5), mins(shortN), mins(shortN * 5 + 10)],
          random,
        );
      return {
        ...base,
        prompt: L(
          `Look at the scale: ${scaleText}. How long is ${name}'s walk from ${a.the} to ${b.the}?`,
          `Mira la escala: ${scaleText}. ¿Cuánto dura el paseo de ${name} desde ${a.the} hasta ${b.the}?`,
        ),
        scene: { ...baseScene, routes: route },
        ...c,
        answerText: right,
        shortN,
      };
    }
    // leaveBy
    const due = startTime(5) + 60,
      leave = due - 5 * shortN,
      c = mapTimeChoices(leave, 5, random, [due + 5 * shortN, due - shortN]);
    return {
      ...base,
      prompt: L(
        `${name} must be at ${b.the} ${by(due)}. The walk from ${a.the} follows the red route. ${scaleText}. What time must ${name} leave?`,
        `${name} debe estar en ${b.the} ${by(due)}. El paseo desde ${a.the} sigue la ruta roja. ${scaleText}. ¿A qué hora debe salir ${name}?`,
      ),
      scene: { ...baseScene, routes: route },
      ...c,
      answerTime: leave,
      shortN,
    };
  }

  /* ---- Level 5: timetables, detours, deadlines ---- */
  const st = placeById('station'),
    mk = placeById('market'),
    mu = placeById('museum'),
    S = place(st, 40, 190),
    M = place(mk, 100, 125),
    D = place(mu, 235, 55),
    a = int(8, 19),
    b = int(9, 21),
    row = (x, y, z, closed = false) => ({
      label: `${x.icon} ${x.label} → ${y.icon} ${y.label}${z}`,
      closed,
    });
  const rowMin = (x, y, n, note = '') => ({
    label: `${x.icon} ${x.label} → ${y.icon} ${y.label}${note}`,
    value: mins(n),
  });
  if (kind === 'deadline') {
    const over = int(7, 14),
      detour = int(11, 22),
      due = int(3, 8) * 60 + int(1, 59),
      leave = due - a - detour,
      c = mapTimeChoices(leave, 1, random, [
        due - a - over,
        due - a - detour - 5,
        due - a - detour + 5,
      ]);
    return {
      ...base,
      prompt: L(
        `${name} must be at ${D.the} ${by(due)}. The bridge is closed, so use the hill road. What is the latest time ${name} can leave ${S.the}?`,
        `${name} debe estar en ${D.the} ${by(due)}. El puente está cerrado, así que usa el camino de la colina. ¿A qué hora es lo más tarde que ${name} puede salir desde ${S.the}?`,
      ),
      scene: {
        ...base.scene,
        compass: true,
        places: [S, M, D],
        routes: [
          {
            pts: [
              [40, 190],
              [100, 125],
            ],
            color: 'road',
          },
          {
            pts: [
              [100, 125],
              [165, 150],
              [235, 55],
            ],
            color: 'orange',
            dashed: true,
          },
          {
            pts: [
              [100, 125],
              [150, 70],
              [235, 55],
            ],
            color: 'green',
          },
        ],
        closed: [{ x: 165, y: 150 }],
      },
      table: {
        title: L('Bus timetable', 'Horario del autobús'),
        rows: [
          rowMin(S, M, a),
          {
            ...rowMin(M, D, over, L(' (bridge)', ' (puente)')),
            value: L('closed', 'cerrado'),
            closed: true,
          },
          rowMin(M, D, detour, L(' (hill road)', ' (colina)')),
        ],
      },
      ...c,
      answerTime: leave,
    };
  }
  // transfer
  const wait = int(3, 12),
    t0 = int(1, 8) * 60 + int(0, 59),
    arrival = t0 + a + wait + b,
    c = mapTimeChoices(arrival, 1, random, [t0 + a + b, arrival + wait, arrival - wait]);
  return {
    ...base,
    prompt: L(
      `${name} leaves ${S.the} ${at(t0)}. Bus 1 goes to ${M.the}, then ${name} changes to bus 2. When does ${name} arrive at ${D.the}?`,
      `${name} sale desde ${S.the} ${at(t0)}. El autobús 1 va hasta ${M.the} y luego ${name} cambia al autobús 2. ¿A qué hora llega ${name} hasta ${D.the}?`,
    ),
    scene: {
      ...base.scene,
      compass: true,
      places: [S, M, D],
      routes: [
        {
          pts: [
            [40, 190],
            [100, 125],
          ],
          color: 'blue',
        },
        {
          pts: [
            [100, 125],
            [150, 70],
            [235, 55],
          ],
          color: 'green',
        },
      ],
    },
    table: {
      title: L('Bus timetable', 'Horario del autobús'),
      rows: [
        rowMin(S, M, a, L(' (bus 1)', ' (autobús 1)')),
        { label: L('⏳ Wait to change bus', '⏳ Espera para cambiar'), value: mins(wait) },
        rowMin(M, D, b, L(' (bus 2)', ' (autobús 2)')),
      ],
    },
    ...c,
    answerTime: arrival,
  };
}

/* ---- Drawing: returns an SVG string for a puzzle's scene ---- */
function mapSceneSvg(scene, lang = 'en', labels = true, dark = false) {
  const ink = dark ? '#edf3e9' : '#344d40',
    halo = dark ? '#1f2c25' : '#fffdf6';
  const esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
    );
  const { w, h } = scene;
  let s = `<svg class="mapSvg" viewBox="0 0 ${w} ${h}" role="img" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">`;
  if (MAP_ART_READY)
    s += `<image href="quest-art/${mapArtFile(scene.level, dark)}.webp" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
  else {
    s += `<rect width="${w}" height="${h}" rx="14" fill="${dark ? '#2f4638' : '#cfe3b4'}"/>`;
    s += `<ellipse cx="${w * 0.2}" cy="${h * 0.3}" rx="60" ry="35" fill="${dark ? '#3a5443' : '#bfd9a0'}" opacity=".8"/><ellipse cx="${w * 0.75}" cy="${h * 0.75}" rx="70" ry="30" fill="${dark ? '#3a5443' : '#bfd9a0'}" opacity=".8"/>`;
  }
  const g = scene.grid;
  if (g) {
    for (let i = 0; i <= g.cols; i++)
      s += `<line x1="${i * g.cw}" y1="0" x2="${i * g.cw}" y2="${h}" stroke="#fff" stroke-opacity="${g.labels ? 0.8 : 0.5}" stroke-width="${g.labels ? 1.6 : 1}"/>`;
    for (let i = 0; i <= g.rows; i++)
      s += `<line x1="0" y1="${i * g.ch}" x2="${w}" y2="${i * g.ch}" stroke="#fff" stroke-opacity="${g.labels ? 0.8 : 0.5}" stroke-width="${g.labels ? 1.6 : 1}"/>`;
    if (g.labels) {
      for (let i = 0; i < g.cols; i++)
        s += `<text x="${i * g.cw + g.cw / 2}" y="14" font-size="13" font-weight="800" text-anchor="middle" fill="${ink}" stroke="${halo}" stroke-width="3" paint-order="stroke">${'ABCDEFGH'[i]}</text>`;
      for (let i = 0; i < g.rows; i++)
        s += `<text x="7" y="${i * g.ch + g.ch / 2 + 5}" font-size="13" font-weight="800" fill="${ink}" stroke="${halo}" stroke-width="3" paint-order="stroke">${i + 1}</text>`;
    }
  }
  for (const r of scene.routes || []) {
    const pts = r.pts.map((p) => p.join(',')).join(' ');
    if (r.color === 'path') {
      s += `<polyline points="${pts}" fill="none" stroke="#c9a46c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="#f1dfb8" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>`;
    } else if (r.color === 'road') {
      s += `<polyline points="${pts}" fill="none" stroke="#6b6b6b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else {
      s += `<polyline points="${pts}" fill="none" stroke="${MAP_ROUTE_COLORS[r.color] || '#b5532f'}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"${r.dashed ? ' stroke-dasharray="9 7"' : ''}/>`;
    }
    if (r.pieces)
      r.pts.slice(1).forEach((p, i) => {
        const q = r.pts[i];
        s += `<circle cx="${(p[0] + q[0]) / 2}" cy="${(p[1] + q[1]) / 2}" r="7" fill="#fff4cf" stroke="#b5532f" stroke-width="2"/>`;
      });
  }
  for (const m of scene.marks || [])
    s += `<circle cx="${m[0]}" cy="${m[1]}" r="6" fill="#fff4cf" stroke="#b5532f" stroke-width="2.5"/>`;
  for (const c of scene.closed || [])
    if (MAP_ART_READY)
      s += `<image href="quest-art/road-closed.webp" x="${c.x - 18}" y="${c.y - 18}" width="36" height="36"/>`;
    else
      s += `<g stroke="#c0392b" stroke-width="6" stroke-linecap="round"><line x1="${c.x - 11}" y1="${c.y - 11}" x2="${c.x + 11}" y2="${c.y + 11}"/><line x1="${c.x + 11}" y1="${c.y - 11}" x2="${c.x - 11}" y2="${c.y + 11}"/></g>`;
  (scene.places || []).forEach((p, i) => {
    const hl = scene.highlight === i;
    s += `<g class="mapPlace" data-place="${i}">`;
    if (dark) s += `<circle cx="${p.x}" cy="${p.y}" r="23" fill="#f4f1dc" opacity=".35"/>`;
    if (MAP_ART_READY) {
      s += `<image href="quest-art/icon-${p.id}.webp" x="${p.x - 21}" y="${p.y - 21}" width="42" height="42"/>`;
      if (hl)
        s += `<image href="quest-art/pin-ring.webp" x="${p.x - 29}" y="${p.y - 29}" width="58" height="58"/>`;
    } else {
      if (hl)
        s += `<circle cx="${p.x}" cy="${p.y}" r="24" fill="none" stroke="#e0a526" stroke-width="4" stroke-dasharray="5 4"/>`;
      s += `<circle cx="${p.x}" cy="${p.y}" r="18" fill="#fffdf6" stroke="#8a7a5c" stroke-width="2"/><text x="${p.x}" y="${p.y + 8}" font-size="22" text-anchor="middle">${p.icon}</text>`;
    }
    if (labels)
      s += `<text x="${p.x}" y="${p.y + 33}" font-size="12" font-weight="800" text-anchor="middle" fill="${ink}" stroke="${halo}" stroke-width="3.5" paint-order="stroke">${esc(p.label)}</text>`;
    s += '</g>';
  });
  if (scene.compass) {
    const x = 36,
      y = 44,
      west = lang === 'es' ? 'O' : 'W';
    const lt = (tx, ty, t) =>
      `<text x="${tx}" y="${ty}" font-size="11" font-weight="800" text-anchor="middle" fill="${ink}" stroke="${halo}" stroke-width="3" paint-order="stroke">${t}</text>`;
    s += MAP_ART_READY
      ? `<g><image href="quest-art/compass-rose.webp" x="${x - 22}" y="${y - 22}" width="44" height="44"/>`
      : `<g><circle cx="${x}" cy="${y}" r="17" fill="#fffdf6" stroke="#8a7a5c" stroke-width="1.5"/><polygon points="${x},${y - 13} ${x - 5},${y} ${x + 5},${y}" fill="#b5532f"/><polygon points="${x},${y + 13} ${x - 5},${y} ${x + 5},${y}" fill="#8a7a5c"/>`;
    s +=
      lt(x, y - 25, 'N') +
      lt(x, y + 34, 'S') +
      lt(x + 30, y + 4, 'E') +
      lt(x - 30, y + 4, west) +
      '</g>';
  }
  if (scene.scale)
    s += `<g><rect x="8" y="${h - 28}" width="${60 + scene.scale.length * 6.8}" height="20" rx="9" fill="#fffdf6" opacity=".95" stroke="#8a7a5c"/><rect x="15" y="${h - 15}" width="30" height="4" fill="#344d40"/><text x="52" y="${h - 14}" font-size="11" font-weight="800" fill="${ink}">${esc(scene.scale)}</text></g>`;
  return s + '</svg>';
}
