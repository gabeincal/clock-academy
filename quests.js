'use strict';
// Painted storybook quests; all 30 scenes are bundled locally.
const TIME_QUESTS = [
  [
    'train',
    'All aboard!',
    '¡Todos a bordo!',
    "Max's train leaves",
    'El tren de Max sale',
    "When does Max's train leave?",
    '¿A qué hora sale el tren de Max?',
  ],
  [
    'plane',
    'Ready for takeoff',
    '¡Listos para despegar!',
    "Mia's plane takes off",
    'El avión de Mia despega',
    "When does Mia's plane take off?",
    '¿A qué hora despega el avión de Mia?',
  ],
  [
    'rocket',
    'Blast off!',
    '¡Despegue!',
    'The rocket launches',
    'El cohete despega',
    'When does the rocket launch?',
    '¿A qué hora despega el cohete?',
  ],
  [
    'bus',
    'School bus',
    'Autobús escolar',
    'The school bus arrives',
    'El autobús escolar llega',
    'When does the school bus arrive?',
    '¿A qué hora llega el autobús escolar?',
  ],
  [
    'sail',
    'Sailing adventure',
    'Aventura en velero',
    'Oliver sets sail',
    'Oliver zarpa',
    'When does Oliver set sail?',
    '¿A qué hora zarpa Oliver?',
  ],
  [
    'balloon',
    'Up, up and away!',
    '¡Arriba, arriba!',
    'The balloon ride starts',
    'El paseo en globo empieza',
    'When does the balloon ride start?',
    '¿A qué hora empieza el paseo en globo?',
  ],
  [
    'cookies',
    'Cookie rescue',
    'Rescate de galletas',
    'The cookies are ready',
    'Las galletas están listas',
    'When are the cookies ready?',
    '¿A qué hora están listas las galletas?',
  ],
  [
    'pizza',
    'Pizza party',
    'Fiesta de pizza',
    'The pizza is ready',
    'La pizza está lista',
    'When is the pizza ready?',
    '¿A qué hora está lista la pizza?',
  ],
  [
    'pancakes',
    'Pancake morning',
    'Desayuno de panqueques',
    'Breakfast is served',
    'Se sirve el desayuno',
    'When is breakfast served?',
    '¿A qué hora se sirve el desayuno?',
  ],
  [
    'icecream',
    'Ice cream time',
    'Hora del helado',
    'The ice cream truck arrives',
    'El camión de helados llega',
    'When does the ice cream truck arrive?',
    '¿A qué hora llega el camión de helados?',
  ],
  [
    'cake',
    'Birthday surprise',
    'Sorpresa de cumpleaños',
    'We cut the birthday cake',
    'Cortamos el pastel',
    'When do we cut the cake?',
    '¿A qué hora cortamos el pastel?',
  ],
  [
    'picnic',
    'Teddy bear picnic',
    'Picnic de ositos',
    "Teddy's picnic begins",
    'El picnic del osito empieza',
    "When does Teddy's picnic begin?",
    '¿A qué hora empieza el picnic del osito?',
  ],
  [
    'penguins',
    'Penguin lunch',
    'Almuerzo de pingüinos',
    'The penguins get their fish',
    'Los pingüinos reciben su pescado',
    'When do the penguins get their fish?',
    '¿A qué hora comen los pingüinos?',
  ],
  [
    'dog',
    'Walkies!',
    '¡De paseo!',
    'Buddy goes for a walk',
    'Buddy sale de paseo',
    'When does Buddy go for a walk?',
    '¿A qué hora sale de paseo Buddy?',
  ],
  [
    'bunny',
    'Bunny breakfast',
    'Desayuno del conejito',
    'Bella gets her carrots',
    'Bella recibe sus zanahorias',
    'When does Bella get her carrots?',
    '¿A qué hora recibe Bella sus zanahorias?',
  ],
  [
    'giraffe',
    'Giraffe snack time',
    'Merienda de jirafas',
    'The giraffes get their lunch',
    'Las jirafas reciben su almuerzo',
    'When do the giraffes eat?',
    '¿A qué hora comen las jirafas?',
  ],
  [
    'flowers',
    'Thirsty flowers',
    'Flores sedientas',
    'We water the sunflowers',
    'Regamos los girasoles',
    'When do we water the flowers?',
    '¿A qué hora regamos las flores?',
  ],
  [
    'chickens',
    'Good morning, chickens!',
    '¡Buenos días, gallinas!',
    'We feed the chickens',
    'Damos de comer a las gallinas',
    'When do we feed the chickens?',
    '¿A qué hora comen las gallinas?',
  ],
  [
    'pirate',
    'Pirate treasure',
    'Tesoro pirata',
    'The treasure hunt begins',
    'La búsqueda del tesoro empieza',
    'When does the treasure hunt begin?',
    '¿A qué hora empieza la búsqueda del tesoro?',
  ],
  [
    'dino',
    'Dinosaur discovery',
    'Descubre dinosaurios',
    'The dinosaur expedition starts',
    'La expedición de dinosaurios empieza',
    'When does the expedition start?',
    '¿A qué hora empieza la expedición?',
  ],
  [
    'potion',
    'Magic potion',
    'Poción mágica',
    'The potion is ready',
    'La poción está lista',
    'When is the potion ready?',
    '¿A qué hora está lista la poción?',
  ],
  [
    'robot',
    'Robot recharge',
    'Recarga del robot',
    'Robbie recharges',
    'Robbie se recarga',
    'When does Robbie recharge?',
    '¿A qué hora se recarga Robbie?',
  ],
  [
    'dragon',
    'Dragon school',
    'Escuela de dragones',
    'The dragons start flying lessons',
    'Los dragones empiezan sus clases de vuelo',
    'When do flying lessons start?',
    '¿A qué hora empiezan las clases de vuelo?',
  ],
  [
    'fairy',
    'Fairy festival',
    'Festival de hadas',
    'The lantern festival begins',
    'El festival de faroles empieza',
    'When does the lantern festival begin?',
    '¿A qué hora empieza el festival de faroles?',
  ],
  [
    'soccer',
    'Kickoff!',
    '¡Comienza el partido!',
    'The soccer game begins',
    'El partido de fútbol empieza',
    'When does the soccer game begin?',
    '¿A qué hora empieza el partido?',
  ],
  [
    'movie',
    'Movie magic',
    'Magia del cine',
    'The movie starts',
    'La película empieza',
    'When does the movie start?',
    '¿A qué hora empieza la película?',
  ],
  [
    'carnival',
    'Carnival fun',
    'Diversión en la feria',
    'The Ferris wheel opens',
    'La rueda de la fortuna abre',
    'When does the Ferris wheel open?',
    '¿A qué hora abre la rueda de la fortuna?',
  ],
  [
    'books',
    'Story time',
    'Hora del cuento',
    'The librarian reads a story',
    'La bibliotecaria lee un cuento',
    'When is story time?',
    '¿A qué hora es el cuento?',
  ],
  [
    'stars',
    'Reach for the stars',
    'Alcanza las estrellas',
    'The stargazing adventure begins',
    'La aventura de observar estrellas empieza',
    'When does stargazing begin?',
    '¿A qué hora empieza la observación de estrellas?',
  ],
  [
    'bubbles',
    'Bubble trouble',
    'Burbujas gigantes',
    'The bubble contest starts',
    'El concurso de burbujas empieza',
    'When does the bubble contest start?',
    '¿A qué hora empieza el concurso de burbujas?',
  ],
];
const QUEST_HOURS = {
  train: [0, 24],
  plane: [0, 24],
  rocket: [0, 24],
  bus: [7, 9],
  sail: [8, 18],
  balloon: [6, 10],
  cookies: [8, 20],
  pizza: [11, 21],
  pancakes: [6, 11],
  icecream: [11, 20],
  cake: [10, 20],
  picnic: [10, 17],
  penguins: [11, 14],
  dog: [6, 20],
  bunny: [6, 10],
  giraffe: [9, 17],
  flowers: [7, 19],
  chickens: [6, 10],
  pirate: [8, 18],
  dino: [8, 18],
  potion: [0, 24],
  robot: [0, 24],
  dragon: [8, 17],
  fairy: [18, 23],
  soccer: [8, 20],
  movie: [10, 23],
  carnival: [10, 21],
  books: [9, 17],
  stars: [20, 2],
  bubbles: [9, 18],
};
function questTargets(id, step, digital) {
  const [start, end] = QUEST_HOURS[id] || [0, 24];
  const values = new Set();
  for (let t = 0; t < 1440; t += step) {
    const h = t / 60;
    if (start < end ? h >= start && h < end : h >= start || h < end)
      values.add(digital ? t : t % 720);
  }
  return [...values];
}
let questBag = [],
  lastQuest = null;
function nextQuest() {
  if (!questBag.length) {
    questBag = TIME_QUESTS.slice();
    for (let i = questBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questBag[i], questBag[j]] = [questBag[j], questBag[i]];
    }
    if (questBag.at(-1)[0] === lastQuest)
      [questBag[0], questBag[questBag.length - 1]] = [questBag.at(-1), questBag[0]];
  }
  const q = questBag.pop();
  lastQuest = q[0];
  return q;
}
function questText(q, lang, gameMode, time) {
  const es = lang === 'es';
  const title = q[es ? 2 : 1];
  const statement = q[es ? 4 : 3];
  const question = q[es ? 6 : 5];
  return {
    title,
    text:
      gameMode === 'set'
        ? statement + (es ? (time.startsWith('1:') ? ' a la ' : ' a las ') : ' at ') + time + '.'
        : gameMode === 'listen'
          ? statement + (es ? '. Escucha y ajusta el reloj.' : '. Listen and set the clock.')
          : question,
  };
}
// A scene owns its clock placement. The painted noticeboards use their actual
// source-image aspect ratios. Every quest has a painted board.
// Painted board rectangles are measured in source pixels and normalized here. The
// inset leaves room for the live clock's rim/shadow, avoiding the painted frame and bolts.
const QUEST_NOTICE_LAYOUTS = {
  train: ['Train departs', 'Sale el tren', 'paper', [1086 / 1448, 0.41, 0.09, 0.47, 0.36]],
  plane: ['Takeoff', 'Despegue', 'metal', [1086 / 1448, 0.4, 0.09, 0.49, 0.41]],
  rocket: ['Launch time', 'Hora del despegue', 'metal', [1086 / 1448, 0.42, 0.09, 0.49, 0.48]],
  bus: [
    'Bus arrives',
    'Llega el autobús',
    'paper',
    [1086 / 1448, 0.44, 0.08, 0.45, 0.37],
    'scene-bus',
  ],
  sail: ['Set sail', 'Hora de zarpar', 'paper', [1086 / 1448, 0.44, 0.08, 0.46, 0.39]],
  balloon: ['Balloon ride', 'Paseo en globo', 'paper', [1056 / 1408, 0.44, 0.29, 0.5, 0.42]],
  cookies: ['Cookies ready', 'Galletas listas', 'chalk', [1101 / 1428, 0.5, 0.09, 0.44, 0.44]],
  pizza: [
    'Pizza ready',
    'Pizza lista',
    'paper',
    [1086 / 1448, 0.55, 0.055, 0.37, 0.185],
    'scene-pizza',
  ],
  pancakes: [
    'Breakfast',
    'Desayuno',
    'paper',
    [1086 / 1448, 0.41, 0.09, 0.49, 0.39],
    'scene-pancakes',
  ],
  icecream: [
    'Ice cream arrives',
    'Llega el helado',
    'gold',
    [1086 / 1448, 0.55, 0.045, 0.39, 0.17],
  ],
  cake: ['Cake time', 'Hora del pastel', 'gold', [1086 / 1448, 0.55, 0.045, 0.39, 0.17]],
  picnic: [
    'Picnic begins',
    'Empieza el pícnic',
    'paper',
    [1086 / 1448, 0.55, 0.045, 0.39, 0.17],
    'scene-picnic',
  ],
  penguins: ['Penguin feeding', 'Alimentación', 'ice', [1101 / 1428, 0.53, 0.09, 0.41, 0.43]],
  dog: ['Walk time', 'Hora del paseo', 'paper', [1086 / 1448, 0.55, 0.045, 0.39, 0.17]],
  bunny: ['Bunny feeding', 'Hora de comer', 'paper', [1101 / 1428, 0.5, 0.09, 0.44, 0.43]],
  giraffe: ['Giraffe feeding', 'Hora de comer', 'paper', [1312 / 1199, 0.55, 0.115, 0.38, 0.575]],
  flowers: [
    'Water flowers',
    'Regar las flores',
    'garden',
    [1101 / 1428, 0.55, 0.09, 0.39, 0.43],
    'scene-flowers',
  ],
  chickens: ['Chicken feeding', 'Dar de comer', 'paper', [1184 / 1328, 0.57, 0.09, 0.36, 0.41]],
  pirate: ['Treasure hunt', 'Busca el tesoro', 'gold', [1086 / 1448, 0.455, 0.105, 0.465, 0.41]],
  dino: [
    'Expedition starts',
    'Empieza la expedición',
    'paper',
    [1086 / 1448, 0.455, 0.105, 0.465, 0.41],
  ],
  potion: ['Potion ready', 'Poción lista', 'night', [1101 / 1428, 0.5, 0.09, 0.44, 0.43]],
  robot: ['Recharge time', 'Hora de recarga', 'metal', [1184 / 1328, 0.58, 0.075, 0.37, 0.43]],
  dragon: [
    'Flying lesson',
    'Clase de vuelo',
    'gold',
    [1199 / 1312, 625 / 1199, 140 / 1312, 490 / 1199, 680 / 1312],
  ],
  fairy: [
    'Festival starts',
    'Empieza el festival',
    'night',
    [1200 / 1311, 635 / 1200, 165 / 1311, 475 / 1200, 650 / 1311],
  ],
  soccer: [
    'Kickoff',
    'Inicio del partido',
    'garden',
    [1101 / 1428, 0.5, 0.09, 0.44, 0.43],
    'scene-soccer',
  ],
  movie: ['Showtime', 'Hora de la película', 'gold', [1101 / 1428, 0.5, 0.09, 0.44, 0.44]],
  carnival: ['Ride opens', 'Abre la rueda', 'gold', [1199 / 1312, 0.52, 0.15, 0.4, 0.49]],
  books: [
    'Story time',
    'Hora del cuento',
    'paper',
    [1184 / 1297, 0.525, 0.17, 0.4, 0.55],
    'scene-books',
  ],
  stars: [
    'Stargazing',
    'Observar estrellas',
    'night',
    [1180 / 1312, 0.5, 0.165, 0.43, 0.49],
    'scene-stars',
  ],
  bubbles: [
    'Bubble contest',
    'Concurso de burbujas',
    'garden',
    [1101 / 1428, 0.53, 0.09, 0.41, 0.43],
  ],
};
function questSceneLayout(id) {
  const row = QUEST_NOTICE_LAYOUTS[id];
  if (!row) throw new Error('Missing story scene: ' + id);
  const [en, es, theme, placement, asset = id] = row;
  if (!Array.isArray(placement)) throw new Error('Missing painted board coordinates: ' + id);
  const [ratio, x, y, w, h] = placement;
  return { asset, en, es, theme, embedded: true, ratio, x, y, w, h };
}
// Explicit pixel sizing also avoids WebKit's contained auto-height collapse.
function questSceneSize(width, height, ratio) {
  if (!(width > 0 && height > 0 && Number.isFinite(ratio) && ratio > 0)) return null;
  const w = Math.min(width, height * ratio);
  return { width: w, height: w / ratio };
}
// Keep the paired touch targets below the clock, even on narrow painted boards.
const QUEST_CONTROL_SIZE = 44,
  QUEST_CONTROL_GAP = 8,
  QUEST_CONTROL_STRIP = 54;
function questControlLayout(width, height, layout, mode, zoomed = false) {
  const normal = questSceneSize(width, height, layout.ratio);
  if (!normal) return null;
  const rowWidth =
    mode === 'listen' ? 2 * QUEST_CONTROL_SIZE + QUEST_CONTROL_GAP : QUEST_CONTROL_SIZE;
  const getBoard = (size, centerY) =>
    zoomed
      ? {
          x: (width - Math.min(0.8 * width, 0.78 * height, 500)) / 2,
          y: centerY - Math.min(0.88 * width, 0.92 * height, 560) / 2,
          width: Math.min(0.8 * width, 0.78 * height, 500),
          height: Math.min(0.88 * width, 0.92 * height, 560),
        }
      : {
          x: (width - size.width) / 2 + layout.x * size.width,
          y: centerY - size.height / 2 + layout.y * size.height,
          width: layout.w * size.width,
          height: layout.h * size.height,
        };
  let stage = normal,
    centerY = height / 2,
    board = getBoard(stage, centerY);
  const onBoard = board.width >= rowWidth + 12 && board.height >= 158;
  if (onBoard) return { stage, centerY, placement: 'board' };
  let y = board.y + board.height + 4;
  if (y + QUEST_CONTROL_SIZE + 4 > height) {
    centerY = (height - QUEST_CONTROL_STRIP) / 2;
    stage = questSceneSize(width, Math.max(1, height - QUEST_CONTROL_STRIP), layout.ratio);
    board = getBoard(stage, centerY);
    y = height - QUEST_CONTROL_SIZE - 4;
  }
  const x = Math.max(
    rowWidth / 2 + 4,
    Math.min(width - rowWidth / 2 - 4, board.x + board.width / 2),
  );
  return { stage, centerY, placement: 'below', x, y, reserved: centerY !== height / 2 };
}
let questSceneObserver = null;
function fitQuestStage(scene, stage) {
  const ratio = Number(stage.style.getPropertyValue('--scene-ratio'));
  const size = questSceneSize(scene.clientWidth, scene.clientHeight, ratio);
  if (!size) return;
  stage.style.setProperty('width', size.width + 'px');
  stage.style.setProperty('height', size.height + 'px');
  if (typeof document === 'undefined') return;
  const notice = document.getElementById('questNotice'),
    controls = document.getElementById('questControls');
  const layout = { ratio };
  for (const k of ['x', 'y', 'w', 'h'])
    layout[k] = parseFloat(stage.style.getPropertyValue('--notice-' + k)) / 100;
  const p = questControlLayout(
    scene.clientWidth,
    scene.clientHeight,
    layout,
    scene.dataset.zoomMode,
    scene.classList.contains('clockZoomed'),
  );
  if (!p) return;
  stage.style.setProperty('width', p.stage.width + 'px');
  stage.style.setProperty('height', p.stage.height + 'px');
  stage.style.setProperty('left', (scene.clientWidth - p.stage.width) / 2 + 'px');
  stage.style.setProperty('top', p.centerY - p.stage.height / 2 + 'px');
  notice.classList.toggle('withControls', p.placement === 'board');
  scene.classList.toggle('controlsReserved', !!p.reserved);
  if (p.placement === 'board') {
    if (controls.parentNode !== notice) notice.appendChild(controls);
    controls.classList.remove('belowBoard');
  } else {
    if (controls.parentNode !== scene) scene.appendChild(controls);
    controls.classList.add('belowBoard');
    controls.style.setProperty('--controls-x', p.x + 'px');
    controls.style.setProperty('--controls-y', p.y + 'px');
  }
}
function applyQuestBackground(id, gameMode, lang = 'en') {
  const screen = document.getElementById('gameScreen'),
    scene = document.getElementById('questScene'),
    img = document.getElementById('questPainting'),
    stage = document.getElementById('questStage'),
    zoom = document.getElementById('clockZoom'),
    noticeTitle = document.getElementById('questNoticeTitle');
  const use = ['read', 'set', 'listen', 'digital'].includes(gameMode);
  screen.classList.toggle('questBackground', use);
  screen.classList.add('storybookGame');
  scene.classList.toggle('hidden', !use);
  scene.classList.remove('clockZoomed');
  screen.dataset.questId = id;
  scene.dataset.zoomMode = gameMode;
  zoom.setAttribute('aria-pressed', 'false');
  zoom.classList.toggle('hidden', !use);
  const zoomIn = lang === 'es' ? 'Ampliar reloj' : 'Enlarge clock',
    zoomOut = lang === 'es' ? 'Reducir reloj' : 'Reduce clock';
  zoom.setAttribute('aria-label', zoomIn);
  zoom.title = zoomIn;
  zoom.onclick = () => {
    const active = scene.classList.toggle('clockZoomed');
    zoom.setAttribute('aria-pressed', String(active));
    zoom.setAttribute('aria-label', active ? zoomOut : zoomIn);
    zoom.title = active ? zoomOut : zoomIn;
    fitQuestStage(scene, stage);
  };
  if (!use) {
    img.removeAttribute('src');
    return;
  }
  const layout = questSceneLayout(id),
    src = 'quest-art/' + layout.asset + '.webp';
  scene.dataset.theme = layout.theme;
  scene.style.setProperty('--scene-art', 'url("' + src + '")');
  scene.style.setProperty('--scene-ratio', String(layout.ratio));
  stage.style.setProperty('--scene-ratio', String(layout.ratio));
  for (const [key, value] of Object.entries({ x: layout.x, y: layout.y, w: layout.w, h: layout.h }))
    stage.style.setProperty('--notice-' + key, value * 100 + '%');
  noticeTitle.textContent = lang === 'es' ? layout.es : layout.en;
  if (lang === 'es' && id === 'books') stage.dataset.signEs = 'books';
  else delete stage.dataset.signEs;
  if (img.getAttribute('src') !== src) img.src = src;
  fitQuestStage(scene, stage);
  if (typeof ResizeObserver === 'function' && !questSceneObserver) {
    questSceneObserver = new ResizeObserver(() => fitQuestStage(scene, stage));
    questSceneObserver.observe(scene);
  }
}
function renderQuest(q, lang, gameMode, time) {
  const t = questText(q, lang, gameMode, time);
  document.getElementById('questTitle').textContent = t.title;
  document.getElementById('questStory').textContent = t.text;
  applyQuestBackground(q[0], gameMode, lang);
}
