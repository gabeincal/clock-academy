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
// Second stories on the existing paintings (no new art). Hours and board follow the base scene.
const MORE_QUESTS = [
  [
    'train-2',
    "Grandpa's visit",
    'La visita del abuelo',
    "Grandpa's train arrives",
    'El tren del abuelo llega',
    "When does Grandpa's train arrive?",
    '¿A qué hora llega el tren del abuelo?',
  ],
  [
    'plane-2',
    'Safe landing',
    'Aterrizaje seguro',
    "Sofia's plane lands",
    'El avión de Sofía aterriza',
    "When does Sofia's plane land?",
    '¿A qué hora aterriza el avión de Sofía?',
  ],
  [
    'rocket-2',
    'Space wake-up',
    'Despertar espacial',
    'The astronauts wake up',
    'Los astronautas despiertan',
    'When do the astronauts wake up?',
    '¿A qué hora despiertan los astronautas?',
  ],
  [
    'bus-2',
    'Bus stop',
    'Parada del autobús',
    'The bus picks up Leo',
    'El autobús recoge a Leo',
    'When does the bus pick up Leo?',
    '¿A qué hora recoge el autobús a Leo?',
  ],
  [
    'sail-2',
    'Race day',
    'Día de regata',
    'The sailboat race starts',
    'La regata de veleros empieza',
    'When does the sailboat race start?',
    '¿A qué hora empieza la regata de veleros?',
  ],
  [
    'balloon-2',
    'Soft landing',
    'Aterrizaje suave',
    'The balloon comes down',
    'El globo aterriza',
    'When does the balloon come down?',
    '¿A qué hora aterriza el globo?',
  ],
  [
    'cookies-2',
    'Into the oven',
    'Al horno',
    'The cookies go in the oven',
    'Las galletas entran al horno',
    'When do the cookies go in the oven?',
    '¿A qué hora entran las galletas al horno?',
  ],
  [
    'pizza-2',
    'Dough time',
    'Hora de la masa',
    'We make the pizza dough',
    'Preparamos la masa de pizza',
    'When do we make the pizza dough?',
    '¿A qué hora preparamos la masa de pizza?',
  ],
  [
    'pancakes-2',
    'Flip it!',
    '¡A voltear!',
    'Dad flips the pancakes',
    'Papá voltea los panqueques',
    'When does Dad flip the pancakes?',
    '¿A qué hora voltea Papá los panqueques?',
  ],
  [
    'icecream-2',
    'Sweet shop',
    'La heladería',
    'The ice cream shop opens',
    'La heladería abre',
    'When does the ice cream shop open?',
    '¿A qué hora abre la heladería?',
  ],
  [
    'cake-2',
    'Party guests',
    'Los invitados',
    'The party guests arrive',
    'Llegan los invitados',
    'When do the party guests arrive?',
    '¿A qué hora llegan los invitados?',
  ],
  [
    'picnic-2',
    "Picnic's end",
    'Fin del picnic',
    "Teddy's picnic ends",
    'El picnic del osito termina',
    "When does Teddy's picnic end?",
    '¿A qué hora termina el picnic del osito?',
  ],
  [
    'penguins-2',
    'Penguin show',
    'Show de pingüinos',
    'The penguin show starts',
    'El espectáculo de pingüinos empieza',
    'When does the penguin show start?',
    '¿A qué hora empieza el espectáculo de pingüinos?',
  ],
  [
    'dog-2',
    'Bath time',
    'Hora del baño',
    'Buddy has his bath',
    'Buddy toma su baño',
    'When does Buddy have his bath?',
    '¿A qué hora toma su baño Buddy?',
  ],
  [
    'bunny-2',
    'Sleepy bunny',
    'Conejita dormilona',
    'Bella takes her nap',
    'Bella toma su siesta',
    'When does Bella take her nap?',
    '¿A qué hora toma su siesta Bella?',
  ],
  [
    'giraffe-2',
    'Zoo opening',
    'Abre el zoológico',
    'The zoo opens',
    'El zoológico abre',
    'When does the zoo open?',
    '¿A qué hora abre el zoológico?',
  ],
  [
    'flowers-2',
    'Garden helpers',
    'Ayudantes del jardín',
    'We water the garden',
    'Regamos el jardín',
    'When do we water the garden?',
    '¿A qué hora regamos el jardín?',
  ],
  [
    'chickens-2',
    'Egg hunt',
    'Buscando huevos',
    'We collect the eggs',
    'Recogemos los huevos',
    'When do we collect the eggs?',
    '¿A qué hora recogemos los huevos?',
  ],
  [
    'pirate-2',
    'Dig for gold',
    'A cavar el tesoro',
    'The pirates dig for treasure',
    'Los piratas buscan el tesoro',
    'When do the pirates dig for treasure?',
    '¿A qué hora buscan el tesoro los piratas?',
  ],
  [
    'dino-2',
    'Hatching day',
    'El gran día',
    'The dino egg hatches',
    'El huevo de dinosaurio eclosiona',
    'When does the dino egg hatch?',
    '¿A qué hora eclosiona el huevo de dinosaurio?',
  ],
  [
    'potion-2',
    'Magic brew',
    'Brebaje mágico',
    'The potion stops bubbling',
    'La poción deja de burbujear',
    'When does the potion stop bubbling?',
    '¿A qué hora deja de burbujear la poción?',
  ],
  [
    'robot-2',
    'Chore time',
    'Hora de tareas',
    'The robot starts its chores',
    'El robot empieza sus tareas',
    'When does the robot start its chores?',
    '¿A qué hora empieza sus tareas el robot?',
  ],
  [
    'dragon-2',
    'Dragon tales',
    'Cuentos de dragón',
    "The dragon's story begins",
    'El cuento del dragón empieza',
    "When does the dragon's story begin?",
    '¿A qué hora empieza el cuento del dragón?',
  ],
  [
    'fairy-2',
    'Twinkle lights',
    'Luces brillantes',
    'The fairy lights shine',
    'Las luces de hadas brillan',
    'When do the fairy lights shine?',
    '¿A qué hora brillan las luces de hadas?',
  ],
  [
    'soccer-2',
    'Big match',
    'Gran partido',
    'The soccer final kicks off',
    'La final de fútbol empieza',
    'When does the soccer final kick off?',
    '¿A qué hora empieza la final de fútbol?',
  ],
  [
    'movie-2',
    'Movie matinee',
    'Película de la tarde',
    'The cartoon starts',
    'Empiezan los dibujos animados',
    'When does the cartoon start?',
    '¿A qué hora empiezan los dibujos animados?',
  ],
  [
    'carnival-2',
    'Big wheel',
    'La rueda gigante',
    'The Ferris wheel opens',
    'La rueda de la fortuna abre',
    'When does the Ferris wheel open?',
    '¿A qué hora abre la rueda de la fortuna?',
  ],
  [
    'books-2',
    'Story hour',
    'Hora del cuento',
    'Story hour begins',
    'La hora del cuento empieza',
    'When does story hour begin?',
    '¿A qué hora empieza la hora del cuento?',
  ],
  [
    'stars-2',
    'Shooting stars',
    'Estrellas fugaces',
    'The meteor shower begins',
    'La lluvia de estrellas empieza',
    'When does the meteor shower begin?',
    '¿A qué hora empieza la lluvia de estrellas?',
  ],
  [
    'bubbles-2',
    'Bubble show',
    'Show de burbujas',
    'The bubble show begins',
    'El show de burbujas empieza',
    'When does the bubble show begin?',
    '¿A qué hora empieza el show de burbujas?',
  ],
];
// Brand-new scenes. They wait for painting + narration: see MORE_QUESTS_READY in instruction-assets.js.
const NEW_SCENE_QUESTS = [
  [
    'lighthouse',
    'Lighthouse night',
    'Noche en el faro',
    'The lighthouse light turns on',
    'El faro se enciende',
    'When does the lighthouse light turn on?',
    '¿A qué hora se enciende el faro?',
  ],
  [
    'farmmarket',
    'Market morning',
    'Mañana en el mercado',
    "The farmers' market opens",
    'El mercado se abre',
    "When does the farmers' market open?",
    '¿A qué hora se abre el mercado?',
  ],
  [
    'swimming',
    'Splash time',
    'Hora de chapotear',
    'Swimming lesson begins',
    'La clase de natación empieza',
    'When does the swimming lesson begin?',
    '¿A qué hora empieza la clase de natación?',
  ],
  [
    'campfire',
    'Campfire songs',
    'Canciones de fogata',
    'The campfire songs start',
    'Las canciones de la fogata empiezan',
    'When do the campfire songs start?',
    '¿A qué hora empiezan las canciones de la fogata?',
  ],
  [
    'puppets',
    'Puppet show',
    'Teatro de títeres',
    'The puppet show begins',
    'El teatro de títeres empieza',
    'When does the puppet show begin?',
    '¿A qué hora empieza el teatro de títeres?',
  ],
  [
    'snowman',
    'Snow day',
    'Día de nieve',
    'We build a snowman',
    'Hacemos un muñeco de nieve',
    'When do we build a snowman?',
    '¿A qué hora hacemos un muñeco de nieve?',
  ],
  [
    'firestation',
    'Fire station',
    'Estación de bomberos',
    'The fire engine heads out to practice',
    'El camión de bomberos sale a practicar',
    'When does the fire engine head out to practice?',
    '¿A qué hora sale a practicar el camión de bomberos?',
  ],
  [
    'bakery',
    'Fresh bread',
    'Pan fresco',
    'The bread comes out of the oven',
    'El pan sale del horno',
    'When does the bread come out of the oven?',
    '¿A qué hora sale el pan del horno?',
  ],
  [
    'aquarium',
    'Dolphin show',
    'Show de delfines',
    'The dolphin show starts',
    'El show de delfines empieza',
    'When does the dolphin show start?',
    '¿A qué hora empieza el show de delfines?',
  ],
  [
    'band',
    'Band practice',
    'Ensayo de la banda',
    'Band practice starts',
    'El ensayo de la banda empieza',
    'When does band practice start?',
    '¿A qué hora empieza el ensayo de la banda?',
  ],
  [
    'beach',
    'Sandcastle day',
    'Día de castillos de arena',
    'The sandcastle contest begins',
    'El concurso de castillos de arena empieza',
    'When does the sandcastle contest begin?',
    '¿A qué hora empieza el concurso de castillos de arena?',
  ],
  [
    'spacewalk',
    'Space walk',
    'Caminata espacial',
    'The space walk starts',
    'La caminata espacial empieza',
    'When does the space walk start?',
    '¿A qué hora empieza la caminata espacial?',
  ],
];
const MORE_QUEST_HOURS = {
  'train-2': [0, 24],
  'plane-2': [0, 24],
  'rocket-2': [0, 24],
  'bus-2': [7, 9],
  'sail-2': [8, 18],
  'balloon-2': [6, 10],
  'cookies-2': [8, 20],
  'pizza-2': [11, 21],
  'pancakes-2': [6, 11],
  'icecream-2': [11, 20],
  'cake-2': [10, 20],
  'picnic-2': [10, 17],
  'penguins-2': [11, 14],
  'dog-2': [6, 20],
  'bunny-2': [6, 10],
  'giraffe-2': [9, 17],
  'flowers-2': [7, 19],
  'chickens-2': [6, 10],
  'pirate-2': [8, 18],
  'dino-2': [8, 18],
  'potion-2': [0, 24],
  'robot-2': [0, 24],
  'dragon-2': [8, 17],
  'fairy-2': [18, 23],
  'soccer-2': [8, 20],
  'movie-2': [10, 23],
  'carnival-2': [10, 21],
  'books-2': [9, 17],
  'stars-2': [20, 2],
  'bubbles-2': [9, 18],
  lighthouse: [17, 22],
  farmmarket: [7, 14],
  swimming: [9, 19],
  campfire: [18, 22],
  puppets: [10, 18],
  snowman: [9, 16],
  firestation: [8, 18],
  bakery: [5, 11],
  aquarium: [10, 17],
  band: [10, 20],
  beach: [9, 18],
  spacewalk: [0, 24],
};
// Notice titles for the new scenes, shown on the painted board.
const NEW_SCENE_TITLES = {
  lighthouse: ['Lighthouse', 'Faro'],
  farmmarket: ['Market opens', 'Abre el mercado'],
  swimming: ['Swim lesson', 'Clase de natación'],
  campfire: ['Campfire', 'Fogata'],
  puppets: ['Puppet show', 'Títeres'],
  snowman: ['Snow fun', 'Diversión en la nieve'],
  firestation: ['Fire drill', 'Práctica de bomberos'],
  bakery: ['Fresh bread', 'Pan fresco'],
  aquarium: ['Dolphin show', 'Show de delfines'],
  band: ['Band practice', 'Ensayo'],
  beach: ['Sandcastles', 'Castillos de arena'],
  spacewalk: ['Space walk', 'Caminata espacial'],
};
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
  const [start, end] = QUEST_HOURS[id] || MORE_QUEST_HOURS[id] || [0, 24];
  const values = new Set();
  for (let t = 0; t < 1440; t += step) {
    const h = t / 60;
    if (start < end ? h >= start && h < end : h >= start || h < end)
      values.add(digital ? t : t % 720);
  }
  return [...values];
}
// The original 30 stories are always on. Extra stories switch on only when their narration
// (and, for new scenes, their painting) is in the repo: see MORE_QUESTS_READY in
// instruction-assets.js, which scripts/record-quests.py fills in after recording.
function activeQuests(ready = typeof MORE_QUESTS_READY === 'undefined' ? [] : MORE_QUESTS_READY) {
  return [...TIME_QUESTS, ...MORE_QUESTS, ...NEW_SCENE_QUESTS].filter(
    (q) => TIME_QUESTS.includes(q) || ready.includes(q[0]),
  );
}
// A second story on an existing painting shares that painting's board and look.
function questSceneId(id) {
  return id.replace(/-2$/, '');
}
let questBag = [],
  lastQuest = null;
function refillQuestBag() {
  questBag = activeQuests();
  for (let i = questBag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [questBag[i], questBag[j]] = [questBag[j], questBag[i]];
  }
  if (questBag.at(-1)[0] === lastQuest)
    [questBag[0], questBag[questBag.length - 1]] = [questBag.at(-1), questBag[0]];
}
// `avoid` lists story ids already used in the current mission, so none repeats.
function nextQuest(avoid = []) {
  if (!questBag.length) refillQuestBag();
  let i = questBag.findLastIndex((x) => !avoid.includes(x[0]));
  if (i < 0) {
    refillQuestBag();
    i = questBag.findLastIndex((x) => !avoid.includes(x[0]));
  }
  if (i < 0) i = questBag.length - 1;
  [questBag[i], questBag[questBag.length - 1]] = [questBag.at(-1), questBag[i]];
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
// The 12 new scenes share one painted noticeboard, measured on the real paintings (parchment spans
// x 0.39-0.90, y 0.06-0.47). Same inset as the train scene, so the clock clears the frame and bolts.
const NEW_SCENE_BOARD = [1086 / 1448, 0.41, 0.09, 0.47, 0.36];
function questSceneLayout(id) {
  const row =
    QUEST_NOTICE_LAYOUTS[questSceneId(id)] ||
    (NEW_SCENE_TITLES[id] && [...NEW_SCENE_TITLES[id], 'paper', NEW_SCENE_BOARD]);
  if (!row) throw new Error('Missing story scene: ' + id);
  const [en, es, theme, placement, asset = questSceneId(id)] = row;
  // A second story has its own short board title (the base title could be wrong, e.g. "departs").
  const story = MORE_QUESTS.find((q) => q[0] === id);
  if (story)
    return {
      asset,
      en: story[1],
      es: story[2],
      theme,
      embedded: true,
      ratio: placement[0],
      x: placement[1],
      y: placement[2],
      w: placement[3],
      h: placement[4],
    };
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
  screen.dataset.questId = questSceneId(id);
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
