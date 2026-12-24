'use strict';
// Local bilingual narration assets; shared by the browser, service worker and native build.
const INSTRUCTION_IDS = [
  'am',
  'balloon-at',
  'balloon-listen',
  'balloon-read',
  'balloon-set',
  'books-at',
  'books-listen',
  'books-read',
  'books-set',
  'bubbles-at',
  'bubbles-listen',
  'bubbles-read',
  'bubbles-set',
  'bunny-at',
  'bunny-listen',
  'bunny-read',
  'bunny-set',
  'bus-at',
  'bus-listen',
  'bus-read',
  'bus-set',
  'cake-at',
  'cake-listen',
  'cake-read',
  'cake-set',
  'carnival-at',
  'carnival-listen',
  'carnival-read',
  'carnival-set',
  'chickens-at',
  'chickens-listen',
  'chickens-read',
  'chickens-set',
  'choose-answer',
  'cookies-at',
  'cookies-listen',
  'cookies-read',
  'cookies-set',
  'digital-12',
  'digital-24',
  'dino-at',
  'dino-listen',
  'dino-read',
  'dino-set',
  'dog-at',
  'dog-listen',
  'dog-read',
  'dog-set',
  'dragon-at',
  'dragon-listen',
  'dragon-read',
  'dragon-set',
  'elapsed-advanced',
  'elapsed-end',
  'elapsed-intro',
  'elapsed-start',
  'fairy-at',
  'fairy-listen',
  'fairy-read',
  'fairy-set',
  'flowers-at',
  'flowers-listen',
  'flowers-read',
  'flowers-set',
  'food-005',
  'food-010',
  'food-015',
  'food-020',
  'food-025',
  'food-030',
  'food-045',
  'food-060',
  'food-090',
  'food-120',
  'giraffe-at',
  'giraffe-listen',
  'giraffe-read',
  'giraffe-set',
  'icecream-at',
  'icecream-listen',
  'icecream-read',
  'icecream-set',
  'memory',
  'movie-at',
  'movie-listen',
  'movie-read',
  'movie-set',
  'pancakes-at',
  'pancakes-listen',
  'pancakes-read',
  'pancakes-set',
  'penguins-at',
  'penguins-listen',
  'penguins-read',
  'penguins-set',
  'picnic-at',
  'picnic-listen',
  'picnic-read',
  'picnic-set',
  'pirate-at',
  'pirate-listen',
  'pirate-read',
  'pirate-set',
  'pizza-at',
  'pizza-listen',
  'pizza-read',
  'pizza-set',
  'plane-at',
  'plane-listen',
  'plane-read',
  'plane-set',
  'pm',
  'potion-at',
  'potion-listen',
  'potion-read',
  'potion-set',
  'quick',
  'robot-at',
  'robot-listen',
  'robot-read',
  'robot-set',
  'rocket-at',
  'rocket-listen',
  'rocket-read',
  'rocket-set',
  'routine',
  'sail-at',
  'sail-listen',
  'sail-read',
  'sail-set',
  'set-this-time',
  'soccer-at',
  'soccer-listen',
  'soccer-read',
  'soccer-set',
  'speed',
  'stars-at',
  'stars-listen',
  'stars-read',
  'stars-set',
  'time-limit-010',
  'time-limit-015',
  'time-limit-030',
  'train-at',
  'train-listen',
  'train-read',
  'train-set',
];
// Extra story quests (quests.js MORE_QUESTS / NEW_SCENE_QUESTS) that are fully ready: narration
// recorded and, for new scenes, painting added. scripts/record-quests.py and
// scripts/enable-scene.cjs maintain this list; never list an id whose files are missing.
const MORE_QUESTS_READY = [
  'train-2',
  'plane-2',
  'rocket-2',
  'bus-2',
  'sail-2',
  'balloon-2',
  'cookies-2',
  'pizza-2',
  'pancakes-2',
  'icecream-2',
  'cake-2',
  'picnic-2',
  'penguins-2',
  'dog-2',
  'bunny-2',
  'giraffe-2',
  'flowers-2',
  'chickens-2',
  'pirate-2',
  'dino-2',
  'potion-2',
  'robot-2',
  'dragon-2',
  'fairy-2',
  'soccer-2',
  'movie-2',
  'carnival-2',
  'books-2',
  'stars-2',
  'bubbles-2',
  'lighthouse',
  'farmmarket',
  'swimming',
  'campfire',
  'puppets',
  'snowman',
  'firestation',
  'bakery',
  'aquarium',
  'band',
  'beach',
  'spacewalk',
];
INSTRUCTION_IDS.push(...MORE_QUESTS_READY.flatMap((id) => [id + '-at', id + '-read']));
// Contextual Spanish time recordings use "a la/a las" instead of "es la/son las".
const CONTEXT_TIME_FILES = Array.from(
  { length: 720 },
  (_, t) =>
    'audio/es/context/' +
    String(Math.floor(t / 60) || 12).padStart(2, '0') +
    String(t % 60).padStart(2, '0') +
    '.mp3',
);
function timedChallengeLimit(lvl) {
  return [30, 30, 15, 15, 10][lvl] ?? 10;
}
function instructionPlan({
  mode,
  questId,
  time,
  variant = 0,
  level = 0,
  wait,
  start,
  finish,
  ...details
}) {
  const clock = (t) => ((t % 720) + 720) % 720;
  const deadline = 'time-limit-' + String(timedChallengeLimit(level)).padStart(3, '0');
  const period = (t) => (((t % 1440) + 1440) % 1440 < 720 ? 'am' : 'pm');
  switch (mode) {
    case 'read':
      return [questId + '-read', 'choose-answer'];
    case 'set':
    case 'listen':
      return [questId + '-at', clock(time), 'set-this-time'];
    case 'digital':
      return [questId + '-read', variant === 0 ? 'digital-24' : 'digital-12', 'choose-answer'];
    case 'quick':
      return ['quick', clock(time), deadline];
    case 'memory':
    case 'routine':
      return [mode];
    case 'speed':
      return ['speed', 'choose-answer', deadline];
    case 'food':
      return ['food-' + String(wait).padStart(3, '0')];
    case 'calendar':
      return CALENDAR_RECORDINGS_READY ? calendarNarrationPlan(details) : [];
    case 'world':
      return worldNarrationPlan(details);
    case 'map':
      return mapNarrationPlan(details);
    case 'duration':
      return DURATION_RECORDINGS_READY ? durationNarrationPlan({ start, ...details }) : [];
    case 'stopwatch':
      return STOPWATCH_RECORDINGS_READY && details.clip ? [details.clip] : [];
    case 'elapsed':
      return level === 4
        ? ['elapsed-advanced', 'choose-answer']
        : [
            'elapsed-intro',
            'elapsed-start',
            clock(start),
            period(start),
            'elapsed-end',
            clock(finish),
            period(finish),
            'choose-answer',
          ];
    default:
      return [];
  }
}

// Recorded duration narration is enabled only after every bilingual file is generated.
const DURATION_RECORDINGS_READY = true;
const DURATION_NARRATION_TEXT = {
  'duration-estimate-00': {
    en: 'About how long does it take to brush your teeth?',
    es: '¿Cuánto tiempo tardas aproximadamente en cepillarte los dientes?',
  },
  'duration-estimate-01': {
    en: 'About how long does it take to blink your eyes?',
    es: '¿Cuánto tiempo tardas aproximadamente en parpadear?',
  },
  'duration-estimate-02': {
    en: 'About how long does it take to watch a full movie?',
    es: '¿Cuánto tiempo se tarda aproximadamente en ver una película completa?',
  },
  'duration-estimate-03': {
    en: 'About how long does it take to wash your hands?',
    es: '¿Cuánto tiempo tardas aproximadamente en lavarte las manos?',
  },
  'duration-estimate-04': {
    en: 'About how long does it take to eat lunch?',
    es: '¿Cuánto tiempo tardas aproximadamente en almorzar?',
  },
  'duration-estimate-05': {
    en: "About how long does a long flight to Grandma's take?",
    es: '¿Cuánto tiempo dura aproximadamente un vuelo largo para visitar a la abuela?',
  },
  'duration-estimate-06': {
    en: 'About how long does it take to tie your shoes?',
    es: '¿Cuánto tiempo tardas aproximadamente en atarte los zapatos?',
  },
  'duration-estimate-07': {
    en: 'About how long does it take to read a short story?',
    es: '¿Cuánto tiempo tardas aproximadamente en leer un cuento corto?',
  },
  'duration-estimate-08': {
    en: 'About how long do you sleep at night?',
    es: '¿Cuánto tiempo duermes aproximadamente durante la noche?',
  },
  'duration-estimate-09': {
    en: 'About how long does it take to clap your hands once?',
    es: '¿Cuánto tiempo tardas aproximadamente en dar una palmada?',
  },
  'duration-estimate-10': {
    en: 'About how long does it take to walk to a nearby shop?',
    es: '¿Cuánto tiempo tardas aproximadamente en caminar a una tienda cercana?',
  },
  'duration-estimate-11': {
    en: 'About how long does a morning at school last?',
    es: '¿Cuánto tiempo dura aproximadamente una mañana en la escuela?',
  },
  'duration-sort': {
    en: 'Tap the activities from shortest to longest.',
    es: 'Toca las actividades de menor a mayor duración.',
  },
  'duration-timeline': {
    en: 'Put the events on the timeline, from earliest to latest.',
    es: 'Coloca los eventos en la línea del tiempo, del primero al último.',
  },
  'duration-start-movie-0780': {
    en: 'The movie starts at one in the afternoon.',
    es: 'La película empieza a la una de la tarde.',
  },
  'duration-start-movie-0840': {
    en: 'The movie starts at two in the afternoon.',
    es: 'La película empieza a las dos de la tarde.',
  },
  'duration-start-movie-0900': {
    en: 'The movie starts at three in the afternoon.',
    es: 'La película empieza a las tres de la tarde.',
  },
  'duration-start-movie-0960': {
    en: 'The movie starts at four in the afternoon.',
    es: 'La película empieza a las cuatro de la tarde.',
  },
  'duration-start-movie-1020': {
    en: 'The movie starts at five in the afternoon.',
    es: 'La película empieza a las cinco de la tarde.',
  },
  'duration-start-soccer-0480': {
    en: 'Soccer practice starts at eight in the morning.',
    es: 'El entrenamiento de fútbol empieza a las ocho de la mañana.',
  },
  'duration-start-soccer-0540': {
    en: 'Soccer practice starts at nine in the morning.',
    es: 'El entrenamiento de fútbol empieza a las nueve de la mañana.',
  },
  'duration-start-soccer-0900': {
    en: 'Soccer practice starts at three in the afternoon.',
    es: 'El entrenamiento de fútbol empieza a las tres de la tarde.',
  },
  'duration-start-soccer-0960': {
    en: 'Soccer practice starts at four in the afternoon.',
    es: 'El entrenamiento de fútbol empieza a las cuatro de la tarde.',
  },
  'duration-start-train-0480': {
    en: 'The train ride starts at eight in the morning.',
    es: 'El viaje en tren empieza a las ocho de la mañana.',
  },
  'duration-start-train-0540': {
    en: 'The train ride starts at nine in the morning.',
    es: 'El viaje en tren empieza a las nueve de la mañana.',
  },
  'duration-start-train-0600': {
    en: 'The train ride starts at ten in the morning.',
    es: 'El viaje en tren empieza a las diez de la mañana.',
  },
  'duration-start-train-0780': {
    en: 'The train ride starts at one in the afternoon.',
    es: 'El viaje en tren empieza a la una de la tarde.',
  },
  'duration-start-train-0900': {
    en: 'The train ride starts at three in the afternoon.',
    es: 'El viaje en tren empieza a las tres de la tarde.',
  },
  'duration-start-plane-0420': {
    en: 'The flight starts at seven in the morning.',
    es: 'El vuelo empieza a las siete de la mañana.',
  },
  'duration-start-plane-0480': {
    en: 'The flight starts at eight in the morning.',
    es: 'El vuelo empieza a las ocho de la mañana.',
  },
  'duration-start-plane-0600': {
    en: 'The flight starts at ten in the morning.',
    es: 'El vuelo empieza a las diez de la mañana.',
  },
  'duration-start-plane-0780': {
    en: 'The flight starts at one in the afternoon.',
    es: 'El vuelo empieza a la una de la tarde.',
  },
  'duration-start-plane-0840': {
    en: 'The flight starts at two in the afternoon.',
    es: 'El vuelo empieza a las dos de la tarde.',
  },
  'duration-start-picnic-0660': {
    en: 'The picnic starts at eleven in the morning.',
    es: 'El pícnic empieza a las once de la mañana.',
  },
  'duration-start-picnic-0720': {
    en: 'The picnic starts at noon.',
    es: 'El pícnic empieza al mediodía.',
  },
  'duration-start-picnic-0780': {
    en: 'The picnic starts at one in the afternoon.',
    es: 'El pícnic empieza a la una de la tarde.',
  },
  'duration-start-picnic-0840': {
    en: 'The picnic starts at two in the afternoon.',
    es: 'El pícnic empieza a las dos de la tarde.',
  },
  'duration-start-cookies-0540': {
    en: 'The baking lesson starts at nine in the morning.',
    es: 'La clase de repostería empieza a las nueve de la mañana.',
  },
  'duration-start-cookies-0600': {
    en: 'The baking lesson starts at ten in the morning.',
    es: 'La clase de repostería empieza a las diez de la mañana.',
  },
  'duration-start-cookies-0840': {
    en: 'The baking lesson starts at two in the afternoon.',
    es: 'La clase de repostería empieza a las dos de la tarde.',
  },
  'duration-start-cookies-0900': {
    en: 'The baking lesson starts at three in the afternoon.',
    es: 'La clase de repostería empieza a las tres de la tarde.',
  },
  'duration-lasts-030': {
    en: 'It lasts thirty minutes. When does it end?',
    es: 'Dura treinta minutos. ¿Cuándo termina?',
  },
  'duration-lasts-035': {
    en: 'It lasts thirty-five minutes. When does it end?',
    es: 'Dura treinta y cinco minutos. ¿Cuándo termina?',
  },
  'duration-lasts-040': {
    en: 'It lasts forty minutes. When does it end?',
    es: 'Dura cuarenta minutos. ¿Cuándo termina?',
  },
  'duration-lasts-045': {
    en: 'It lasts forty-five minutes. When does it end?',
    es: 'Dura cuarenta y cinco minutos. ¿Cuándo termina?',
  },
  'duration-lasts-050': {
    en: 'It lasts fifty minutes. When does it end?',
    es: 'Dura cincuenta minutos. ¿Cuándo termina?',
  },
  'duration-lasts-055': {
    en: 'It lasts fifty-five minutes. When does it end?',
    es: 'Dura cincuenta y cinco minutos. ¿Cuándo termina?',
  },
  'duration-lasts-060': {
    en: 'It lasts one hour. When does it end?',
    es: 'Dura una hora. ¿Cuándo termina?',
  },
  'duration-lasts-065': {
    en: 'It lasts one hour and five minutes. When does it end?',
    es: 'Dura una hora y cinco minutos. ¿Cuándo termina?',
  },
  'duration-lasts-070': {
    en: 'It lasts one hour and ten minutes. When does it end?',
    es: 'Dura una hora y diez minutos. ¿Cuándo termina?',
  },
  'duration-lasts-075': {
    en: 'It lasts one hour and fifteen minutes. When does it end?',
    es: 'Dura una hora y quince minutos. ¿Cuándo termina?',
  },
  'duration-lasts-090': {
    en: 'It lasts one hour and thirty minutes. When does it end?',
    es: 'Dura una hora y treinta minutos. ¿Cuándo termina?',
  },
  'duration-lasts-095': {
    en: 'It lasts one hour and thirty-five minutes. When does it end?',
    es: 'Dura una hora y treinta y cinco minutos. ¿Cuándo termina?',
  },
  'duration-lasts-100': {
    en: 'It lasts one hour and forty minutes. When does it end?',
    es: 'Dura una hora y cuarenta minutos. ¿Cuándo termina?',
  },
  'duration-lasts-105': {
    en: 'It lasts one hour and forty-five minutes. When does it end?',
    es: 'Dura una hora y cuarenta y cinco minutos. ¿Cuándo termina?',
  },
  'duration-lasts-120': {
    en: 'It lasts two hours. When does it end?',
    es: 'Dura dos horas. ¿Cuándo termina?',
  },
  'duration-lasts-125': {
    en: 'It lasts two hours and five minutes. When does it end?',
    es: 'Dura dos horas y cinco minutos. ¿Cuándo termina?',
  },
  'duration-lasts-130': {
    en: 'It lasts two hours and ten minutes. When does it end?',
    es: 'Dura dos horas y diez minutos. ¿Cuándo termina?',
  },
  'duration-lasts-135': {
    en: 'It lasts two hours and fifteen minutes. When does it end?',
    es: 'Dura dos horas y quince minutos. ¿Cuándo termina?',
  },
  'duration-lasts-150': {
    en: 'It lasts two hours and thirty minutes. When does it end?',
    es: 'Dura dos horas y treinta minutos. ¿Cuándo termina?',
  },
  'duration-lasts-155': {
    en: 'It lasts two hours and thirty-five minutes. When does it end?',
    es: 'Dura dos horas y treinta y cinco minutos. ¿Cuándo termina?',
  },
  'duration-lasts-160': {
    en: 'It lasts two hours and forty minutes. When does it end?',
    es: 'Dura dos horas y cuarenta minutos. ¿Cuándo termina?',
  },
  'duration-lasts-165': {
    en: 'It lasts two hours and forty-five minutes. When does it end?',
    es: 'Dura dos horas y cuarenta y cinco minutos. ¿Cuándo termina?',
  },
};
const DURATION_RECORDING_IDS = Object.keys(DURATION_NARRATION_TEXT);
if (DURATION_RECORDINGS_READY) INSTRUCTION_IDS.push(...DURATION_RECORDING_IDS);
function durationNarrationPlan({ durationKind, estimateIndex, art, start, duration }) {
  const pad = (n, w) => String(n).padStart(w, '0');
  if (durationKind === 'estimate') return ['duration-estimate-' + pad(estimateIndex, 2)];
  if (durationKind === 'sort' || durationKind === 'timeline') return ['duration-' + durationKind];
  if (durationKind === 'story')
    return ['duration-start-' + art + '-' + pad(start, 4), 'duration-lasts-' + pad(duration, 3)];
  return [];
}

// Calendar audio is enabled only when all bilingual recordings have been generated.
const CALENDAR_RECORDINGS_READY = true;
const CALENDAR_NARRATION_TEXT = {
  'calendar-season-clue-0': {
    en: 'In our story, flowers are blooming after winter. Which season is it?',
    es: 'En nuestro cuento, las flores brotan después del invierno. ¿Qué estación es?',
  },
  'calendar-season-after-0': {
    en: 'Which season comes after Spring?',
    es: '¿Qué estación viene después de primavera?',
  },
  'calendar-season-clue-1': {
    en: 'In our story, it is the warmest season. Which season is it?',
    es: 'En nuestro cuento, es la estación más cálida. ¿Qué estación es?',
  },
  'calendar-season-after-1': {
    en: 'Which season comes after Summer?',
    es: '¿Qué estación viene después de verano?',
  },
  'calendar-season-clue-2': {
    en: 'In our story, it is the season after summer. Which season is it?',
    es: 'En nuestro cuento, es la estación después del verano. ¿Qué estación es?',
  },
  'calendar-season-after-2': {
    en: 'Which season comes after Autumn?',
    es: '¿Qué estación viene después de otoño?',
  },
  'calendar-season-clue-3': {
    en: 'In our story, it is the coldest season. Which season is it?',
    es: 'En nuestro cuento, es la estación más fría. ¿Qué estación es?',
  },
  'calendar-season-after-3': {
    en: 'Which season comes after Winter?',
    es: '¿Qué estación viene después de invierno?',
  },
  'calendar-relative-next-0': {
    en: 'Today is Sunday. What day is tomorrow?',
    es: 'Hoy es domingo. ¿Qué día es mañana?',
  },
  'calendar-relative-prev-0': {
    en: 'Today is Sunday. What day was yesterday?',
    es: 'Hoy es domingo. ¿Qué día fue ayer?',
  },
  'calendar-relative-next-1': {
    en: 'Today is Monday. What day is tomorrow?',
    es: 'Hoy es lunes. ¿Qué día es mañana?',
  },
  'calendar-relative-prev-1': {
    en: 'Today is Monday. What day was yesterday?',
    es: 'Hoy es lunes. ¿Qué día fue ayer?',
  },
  'calendar-relative-next-2': {
    en: 'Today is Tuesday. What day is tomorrow?',
    es: 'Hoy es martes. ¿Qué día es mañana?',
  },
  'calendar-relative-prev-2': {
    en: 'Today is Tuesday. What day was yesterday?',
    es: 'Hoy es martes. ¿Qué día fue ayer?',
  },
  'calendar-relative-next-3': {
    en: 'Today is Wednesday. What day is tomorrow?',
    es: 'Hoy es miércoles. ¿Qué día es mañana?',
  },
  'calendar-relative-prev-3': {
    en: 'Today is Wednesday. What day was yesterday?',
    es: 'Hoy es miércoles. ¿Qué día fue ayer?',
  },
  'calendar-relative-next-4': {
    en: 'Today is Thursday. What day is tomorrow?',
    es: 'Hoy es jueves. ¿Qué día es mañana?',
  },
  'calendar-relative-prev-4': {
    en: 'Today is Thursday. What day was yesterday?',
    es: 'Hoy es jueves. ¿Qué día fue ayer?',
  },
  'calendar-relative-next-5': {
    en: 'Today is Friday. What day is tomorrow?',
    es: 'Hoy es viernes. ¿Qué día es mañana?',
  },
  'calendar-relative-prev-5': {
    en: 'Today is Friday. What day was yesterday?',
    es: 'Hoy es viernes. ¿Qué día fue ayer?',
  },
  'calendar-relative-next-6': {
    en: 'Today is Saturday. What day is tomorrow?',
    es: 'Hoy es sábado. ¿Qué día es mañana?',
  },
  'calendar-relative-prev-6': {
    en: 'Today is Saturday. What day was yesterday?',
    es: 'Hoy es sábado. ¿Qué día fue ayer?',
  },
  'calendar-weekday-next-0': {
    en: 'What comes after Sunday?',
    es: '¿Qué viene después de domingo?',
  },
  'calendar-weekday-prev-0': {
    en: 'What comes before Sunday?',
    es: '¿Qué viene antes de domingo?',
  },
  'calendar-weekday-next-1': {
    en: 'What comes after Monday?',
    es: '¿Qué viene después de lunes?',
  },
  'calendar-weekday-prev-1': {
    en: 'What comes before Monday?',
    es: '¿Qué viene antes de lunes?',
  },
  'calendar-weekday-next-2': {
    en: 'What comes after Tuesday?',
    es: '¿Qué viene después de martes?',
  },
  'calendar-weekday-prev-2': {
    en: 'What comes before Tuesday?',
    es: '¿Qué viene antes de martes?',
  },
  'calendar-weekday-next-3': {
    en: 'What comes after Wednesday?',
    es: '¿Qué viene después de miércoles?',
  },
  'calendar-weekday-prev-3': {
    en: 'What comes before Wednesday?',
    es: '¿Qué viene antes de miércoles?',
  },
  'calendar-weekday-next-4': {
    en: 'What comes after Thursday?',
    es: '¿Qué viene después de jueves?',
  },
  'calendar-weekday-prev-4': {
    en: 'What comes before Thursday?',
    es: '¿Qué viene antes de jueves?',
  },
  'calendar-weekday-next-5': {
    en: 'What comes after Friday?',
    es: '¿Qué viene después de viernes?',
  },
  'calendar-weekday-prev-5': {
    en: 'What comes before Friday?',
    es: '¿Qué viene antes de viernes?',
  },
  'calendar-weekday-next-6': {
    en: 'What comes after Saturday?',
    es: '¿Qué viene después de sábado?',
  },
  'calendar-weekday-prev-6': {
    en: 'What comes before Saturday?',
    es: '¿Qué viene antes de sábado?',
  },
  'calendar-month-next-0': {
    en: 'What comes after January?',
    es: '¿Qué viene después de enero?',
  },
  'calendar-month-prev-0': {
    en: 'What comes before January?',
    es: '¿Qué viene antes de enero?',
  },
  'calendar-month-next-1': {
    en: 'What comes after February?',
    es: '¿Qué viene después de febrero?',
  },
  'calendar-month-prev-1': {
    en: 'What comes before February?',
    es: '¿Qué viene antes de febrero?',
  },
  'calendar-month-next-2': {
    en: 'What comes after March?',
    es: '¿Qué viene después de marzo?',
  },
  'calendar-month-prev-2': {
    en: 'What comes before March?',
    es: '¿Qué viene antes de marzo?',
  },
  'calendar-month-next-3': {
    en: 'What comes after April?',
    es: '¿Qué viene después de abril?',
  },
  'calendar-month-prev-3': {
    en: 'What comes before April?',
    es: '¿Qué viene antes de abril?',
  },
  'calendar-month-next-4': {
    en: 'What comes after May?',
    es: '¿Qué viene después de mayo?',
  },
  'calendar-month-prev-4': {
    en: 'What comes before May?',
    es: '¿Qué viene antes de mayo?',
  },
  'calendar-month-next-5': {
    en: 'What comes after June?',
    es: '¿Qué viene después de junio?',
  },
  'calendar-month-prev-5': {
    en: 'What comes before June?',
    es: '¿Qué viene antes de junio?',
  },
  'calendar-month-next-6': {
    en: 'What comes after July?',
    es: '¿Qué viene después de julio?',
  },
  'calendar-month-prev-6': {
    en: 'What comes before July?',
    es: '¿Qué viene antes de julio?',
  },
  'calendar-month-next-7': {
    en: 'What comes after August?',
    es: '¿Qué viene después de agosto?',
  },
  'calendar-month-prev-7': {
    en: 'What comes before August?',
    es: '¿Qué viene antes de agosto?',
  },
  'calendar-month-next-8': {
    en: 'What comes after September?',
    es: '¿Qué viene después de septiembre?',
  },
  'calendar-month-prev-8': {
    en: 'What comes before September?',
    es: '¿Qué viene antes de septiembre?',
  },
  'calendar-month-next-9': {
    en: 'What comes after October?',
    es: '¿Qué viene después de octubre?',
  },
  'calendar-month-prev-9': {
    en: 'What comes before October?',
    es: '¿Qué viene antes de octubre?',
  },
  'calendar-month-next-10': {
    en: 'What comes after November?',
    es: '¿Qué viene después de noviembre?',
  },
  'calendar-month-prev-10': {
    en: 'What comes before November?',
    es: '¿Qué viene antes de noviembre?',
  },
  'calendar-month-next-11': {
    en: 'What comes after December?',
    es: '¿Qué viene después de diciembre?',
  },
  'calendar-month-prev-11': {
    en: 'What comes before December?',
    es: '¿Qué viene antes de diciembre?',
  },
  'calendar-event-flowers': {
    en: 'Grandma’s visit.',
    es: 'La visita de la abuela.',
  },
  'calendar-event-on-flowers': {
    en: 'Grandma’s visit is on day',
    es: 'La visita de la abuela es el día',
  },
  'calendar-event-in-flowers': {
    en: 'Grandma’s visit is in',
    es: 'La visita de la abuela será dentro de',
  },
  'calendar-event-start-flowers': {
    en: 'Grandma’s visit starts at',
    es: 'La visita de la abuela empieza a las',
  },
  'calendar-event-cake': {
    en: 'The birthday party.',
    es: 'La fiesta de cumpleaños.',
  },
  'calendar-event-on-cake': {
    en: 'The birthday party is on day',
    es: 'La fiesta de cumpleaños es el día',
  },
  'calendar-event-in-cake': {
    en: 'The birthday party is in',
    es: 'La fiesta de cumpleaños será dentro de',
  },
  'calendar-event-start-cake': {
    en: 'The birthday party starts at',
    es: 'La fiesta de cumpleaños empieza a las',
  },
  'calendar-event-movie': {
    en: 'The movie.',
    es: 'La película.',
  },
  'calendar-event-on-movie': {
    en: 'The movie is on day',
    es: 'La película es el día',
  },
  'calendar-event-in-movie': {
    en: 'The movie is in',
    es: 'La película será dentro de',
  },
  'calendar-event-start-movie': {
    en: 'The movie starts at',
    es: 'La película empieza a las',
  },
  'calendar-event-train': {
    en: 'The train trip.',
    es: 'El viaje en tren.',
  },
  'calendar-event-on-train': {
    en: 'The train trip is on day',
    es: 'El viaje en tren es el día',
  },
  'calendar-event-in-train': {
    en: 'The train trip is in',
    es: 'El viaje en tren será dentro de',
  },
  'calendar-event-start-train': {
    en: 'The train trip starts at',
    es: 'El viaje en tren empieza a las',
  },
  'calendar-tap-day': {
    en: 'Tap day',
    es: 'Toca el día',
  },
  'calendar-on-calendar': {
    en: 'on the calendar.',
    es: 'en el calendario.',
  },
  'calendar-today': {
    en: 'Today is',
    es: 'Hoy es',
  },
  'calendar-on-date': {
    en: 'On',
    es: 'El',
  },
  'calendar-of': {
    en: 'of',
    es: 'de',
  },
  'calendar-sleeps': {
    en: 'How many sleeps until then?',
    es: '¿Cuántas noches faltan?',
  },
  'calendar-which-date': {
    en: 'What is the date?',
    es: '¿Qué fecha será?',
  },
  'calendar-days': {
    en: 'days.',
    es: 'días.',
  },
  'calendar-tap-next-0': {
    en: 'Tap the next Sunday on the calendar.',
    es: 'Toca el próximo domingo en el calendario.',
  },
  'calendar-tap-next-1': {
    en: 'Tap the next Monday on the calendar.',
    es: 'Toca el próximo lunes en el calendario.',
  },
  'calendar-tap-next-2': {
    en: 'Tap the next Tuesday on the calendar.',
    es: 'Toca el próximo martes en el calendario.',
  },
  'calendar-tap-next-3': {
    en: 'Tap the next Wednesday on the calendar.',
    es: 'Toca el próximo miércoles en el calendario.',
  },
  'calendar-tap-next-4': {
    en: 'Tap the next Thursday on the calendar.',
    es: 'Toca el próximo jueves en el calendario.',
  },
  'calendar-tap-next-5': {
    en: 'Tap the next Friday on the calendar.',
    es: 'Toca el próximo viernes en el calendario.',
  },
  'calendar-tap-next-6': {
    en: 'Tap the next Saturday on the calendar.',
    es: 'Toca el próximo sábado en el calendario.',
  },
  'calendar-month-name-0': {
    en: 'January',
    es: 'enero',
  },
  'calendar-month-name-1': {
    en: 'February',
    es: 'febrero',
  },
  'calendar-month-name-2': {
    en: 'March',
    es: 'marzo',
  },
  'calendar-month-name-3': {
    en: 'April',
    es: 'abril',
  },
  'calendar-month-name-4': {
    en: 'May',
    es: 'mayo',
  },
  'calendar-month-name-5': {
    en: 'June',
    es: 'junio',
  },
  'calendar-month-name-6': {
    en: 'July',
    es: 'julio',
  },
  'calendar-month-name-7': {
    en: 'August',
    es: 'agosto',
  },
  'calendar-month-name-8': {
    en: 'September',
    es: 'septiembre',
  },
  'calendar-month-name-9': {
    en: 'October',
    es: 'octubre',
  },
  'calendar-month-name-10': {
    en: 'November',
    es: 'noviembre',
  },
  'calendar-month-name-11': {
    en: 'December',
    es: 'diciembre',
  },
  'calendar-date-day-3': {
    en: 'third',
    es: 'tres',
  },
  'calendar-date-day-8': {
    en: 'eighth',
    es: 'ocho',
  },
  'calendar-date-day-12': {
    en: 'twelfth',
    es: 'doce',
  },
  'calendar-date-day-16': {
    en: 'sixteenth',
    es: 'dieciséis',
  },
  'calendar-date-day-17': {
    en: 'seventeenth',
    es: 'diecisiete',
  },
  'calendar-date-day-23': {
    en: 'twenty-third',
    es: 'veintitrés',
  },
  'calendar-date-day-26': {
    en: 'twenty-sixth',
    es: 'veintiséis',
  },
  'calendar-date-day-27': {
    en: 'twenty-seventh',
    es: 'veintisiete',
  },
  'calendar-date-day-28': {
    en: 'twenty-eighth',
    es: 'veintiocho',
  },
  'calendar-date-day-29': {
    en: 'twenty-ninth',
    es: 'veintinueve',
  },
  'calendar-date-day-30': {
    en: 'thirtieth',
    es: 'treinta',
  },
  'calendar-number-2': {
    en: 'two',
    es: 'dos',
  },
  'calendar-number-3': {
    en: 'three',
    es: 'tres',
  },
  'calendar-number-4': {
    en: 'four',
    es: 'cuatro',
  },
  'calendar-number-5': {
    en: 'five',
    es: 'cinco',
  },
  'calendar-number-6': {
    en: 'six',
    es: 'seis',
  },
  'calendar-number-7': {
    en: 'seven',
    es: 'siete',
  },
  'calendar-number-8': {
    en: 'eight',
    es: 'ocho',
  },
  'calendar-number-9': {
    en: 'nine',
    es: 'nueve',
  },
  'calendar-number-10': {
    en: 'ten',
    es: 'diez',
  },
  'calendar-number-11': {
    en: 'eleven',
    es: 'once',
  },
  'calendar-number-12': {
    en: 'twelve',
    es: 'doce',
  },
  'calendar-number-13': {
    en: 'thirteen',
    es: 'trece',
  },
  'calendar-number-14': {
    en: 'fourteen',
    es: 'catorce',
  },
  'calendar-number-15': {
    en: 'fifteen',
    es: 'quince',
  },
  'calendar-number-16': {
    en: 'sixteen',
    es: 'dieciséis',
  },
  'calendar-number-17': {
    en: 'seventeen',
    es: 'diecisiete',
  },
  'calendar-number-18': {
    en: 'eighteen',
    es: 'dieciocho',
  },
  'calendar-number-19': {
    en: 'nineteen',
    es: 'diecinueve',
  },
  'calendar-number-20': {
    en: 'twenty',
    es: 'veinte',
  },
  'calendar-number-21': {
    en: 'twenty-one',
    es: 'veintiuno',
  },
  'calendar-number-22': {
    en: 'twenty-two',
    es: 'veintidós',
  },
  'calendar-time-485': {
    en: 'eight oh five',
    es: 'ocho y cinco',
  },
  'calendar-time-495': {
    en: 'eight fifteen',
    es: 'ocho y quince',
  },
  'calendar-time-510': {
    en: 'eight thirty',
    es: 'ocho y treinta',
  },
  'calendar-time-525': {
    en: 'eight forty-five',
    es: 'ocho y cuarenta y cinco',
  },
  'calendar-time-545': {
    en: 'nine oh five',
    es: 'nueve y cinco',
  },
  'calendar-time-555': {
    en: 'nine fifteen',
    es: 'nueve y quince',
  },
  'calendar-time-570': {
    en: 'nine thirty',
    es: 'nueve y treinta',
  },
  'calendar-time-585': {
    en: 'nine forty-five',
    es: 'nueve y cuarenta y cinco',
  },
  'calendar-time-605': {
    en: 'ten oh five',
    es: 'diez y cinco',
  },
  'calendar-time-615': {
    en: 'ten fifteen',
    es: 'diez y quince',
  },
  'calendar-time-630': {
    en: 'ten thirty',
    es: 'diez y treinta',
  },
  'calendar-time-645': {
    en: 'ten forty-five',
    es: 'diez y cuarenta y cinco',
  },
  'calendar-time-845': {
    en: 'fourteen oh five',
    es: 'catorce y cinco',
  },
  'calendar-time-855': {
    en: 'fourteen fifteen',
    es: 'catorce y quince',
  },
  'calendar-time-870': {
    en: 'fourteen thirty',
    es: 'catorce y treinta',
  },
  'calendar-time-885': {
    en: 'fourteen forty-five',
    es: 'catorce y cuarenta y cinco',
  },
  'calendar-time-905': {
    en: 'fifteen oh five',
    es: 'quince y cinco',
  },
  'calendar-time-915': {
    en: 'fifteen fifteen',
    es: 'quince y quince',
  },
  'calendar-time-930': {
    en: 'fifteen thirty',
    es: 'quince y treinta',
  },
  'calendar-time-945': {
    en: 'fifteen forty-five',
    es: 'quince y cuarenta y cinco',
  },
  'calendar-time-965': {
    en: 'sixteen oh five',
    es: 'dieciséis y cinco',
  },
  'calendar-time-975': {
    en: 'sixteen fifteen',
    es: 'dieciséis y quince',
  },
  'calendar-time-990': {
    en: 'sixteen thirty',
    es: 'dieciséis y treinta',
  },
  'calendar-time-1005': {
    en: 'sixteen forty-five',
    es: 'dieciséis y cuarenta y cinco',
  },
  'calendar-lasts-30': {
    en: 'It lasts thirty minutes. When does it end?',
    es: 'Dura treinta minutos. ¿Cuándo termina?',
  },
  'calendar-lasts-45': {
    en: 'It lasts forty-five minutes. When does it end?',
    es: 'Dura cuarenta y cinco minutos. ¿Cuándo termina?',
  },
  'calendar-lasts-60': {
    en: 'It lasts sixty minutes. When does it end?',
    es: 'Dura sesenta minutos. ¿Cuándo termina?',
  },
  'calendar-lasts-90': {
    en: 'It lasts ninety minutes. When does it end?',
    es: 'Dura noventa minutos. ¿Cuándo termina?',
  },
};
// Natural-sounding calendar tap questions ("Tap the next Tuesday" + "for the movie."). Switched on by
// scripts/record-calendar.py --enable once recorded; until then the older wording is used.
const CALENDAR_NATURAL_READY = true;
const CALENDAR_NATURAL_TEXT = {
  'calendar-for-flowers': { en: 'for Grandma’s visit.', es: 'para la visita de la abuela.' },
  'calendar-for-cake': { en: 'for the birthday party.', es: 'para la fiesta de cumpleaños.' },
  'calendar-for-movie': { en: 'for the movie.', es: 'para la película.' },
  'calendar-for-train': { en: 'for the train trip.', es: 'para el viaje en tren.' },
  'calendar-tap-next-only-0': { en: 'Tap the next Sunday', es: 'Toca el próximo domingo' },
  'calendar-tap-next-only-1': { en: 'Tap the next Monday', es: 'Toca el próximo lunes' },
  'calendar-tap-next-only-2': { en: 'Tap the next Tuesday', es: 'Toca el próximo martes' },
  'calendar-tap-next-only-3': { en: 'Tap the next Wednesday', es: 'Toca el próximo miércoles' },
  'calendar-tap-next-only-4': { en: 'Tap the next Thursday', es: 'Toca el próximo jueves' },
  'calendar-tap-next-only-5': { en: 'Tap the next Friday', es: 'Toca el próximo viernes' },
  'calendar-tap-next-only-6': { en: 'Tap the next Saturday', es: 'Toca el próximo sábado' },
};
const CALENDAR_RECORDING_IDS = Object.keys(CALENDAR_NARRATION_TEXT);
if (CALENDAR_RECORDINGS_READY) INSTRUCTION_IDS.push(...CALENDAR_RECORDING_IDS);
if (CALENDAR_NATURAL_READY) INSTRUCTION_IDS.push(...Object.keys(CALENDAR_NATURAL_TEXT));
function calendarNarrationPlan({ calendarClips }) {
  const ids = (calendarClips || []).map((id) => 'calendar-' + id),
    known = (id) =>
      Object.hasOwn(CALENDAR_NARRATION_TEXT, id) ||
      (CALENDAR_NATURAL_READY && Object.hasOwn(CALENDAR_NATURAL_TEXT, id));
  return ids.length && ids.every(known) ? ids : [];
}

/*
 * World Clocks (Level 5 only). The cities, their plain "standard time" offsets from London, and
 * the narration clips. Questions always state the difference in hours, so nothing here depends
 * on daylight saving. Recordings are switched on by scripts/record-worldclock.py --enable.
 */
const WORLD_CITIES = [
  { id: 'la', icon: '🌴', offset: -8, en: 'Los Angeles', es: 'Los Ángeles' },
  { id: 'mexico', icon: '🌮', offset: -6, en: 'Mexico City', es: 'Ciudad de México' },
  { id: 'ny', icon: '🗽', offset: -5, en: 'New York', es: 'Nueva York' },
  { id: 'bogota', icon: '☕', offset: -5, en: 'Bogotá', es: 'Bogotá' },
  { id: 'buenos', icon: '💃', offset: -3, en: 'Buenos Aires', es: 'Buenos Aires' },
  { id: 'london', icon: '🎡', offset: 0, en: 'London', es: 'Londres' },
  { id: 'madrid', icon: '🥘', offset: 1, en: 'Madrid', es: 'Madrid' },
  { id: 'cairo', icon: '🐪', offset: 2, en: 'Cairo', es: 'El Cairo' },
  { id: 'moscow', icon: '❄️', offset: 3, en: 'Moscow', es: 'Moscú' },
  { id: 'dubai', icon: '🏙️', offset: 4, en: 'Dubai', es: 'Dubái' },
  { id: 'bangkok', icon: '🛕', offset: 7, en: 'Bangkok', es: 'Bangkok' },
  { id: 'beijing', icon: '🐼', offset: 8, en: 'Beijing', es: 'Pekín' },
  { id: 'tokyo', icon: '🗼', offset: 9, en: 'Tokyo', es: 'Tokio' },
  { id: 'sydney', icon: '🦘', offset: 10, en: 'Sydney', es: 'Sídney' },
  { id: 'auckland', icon: '🥝', offset: 12, en: 'Auckland', es: 'Auckland' },
];
const WORLD_DAYS = {
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  es: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
};
const WORLD_NUMBERS = {
  en: [
    'zero',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
  ].concat(['eleven', 'twelve', 'thirteen', 'fourteen']),
  es: [
    'cero',
    'una',
    'dos',
    'tres',
    'cuatro',
    'cinco',
    'seis',
    'siete',
    'ocho',
    'nueve',
    'diez',
  ].concat(['once', 'doce', 'trece', 'catorce']),
};
// Clock time for a world question, in minutes since midnight (a multiple of 15), as 12-hour text.
function worldTimeText(t, lang = 'en') {
  const m = ((Math.round(t) % 1440) + 1440) % 1440,
    h = Math.floor(m / 60);
  return (
    (h % 12 || 12) +
    ':' +
    String(m % 60).padStart(2, '0') +
    (lang === 'es' ? (h < 12 ? ' a. m.' : ' p. m.') : h < 12 ? ' AM' : ' PM')
  );
}
function worldTimeId(t) {
  const m = ((Math.round(t) % 1440) + 1440) % 1440;
  return (
    'world-time-' + String(Math.floor(m / 60)).padStart(2, '0') + String(m % 60).padStart(2, '0')
  );
}
// Spanish, spoken: "las tres y cuarto de la tarde", "la una menos cuarto de la tarde".
function worldTimeSpoken(t, lang) {
  const m = ((Math.round(t) % 1440) + 1440) % 1440,
    h = Math.floor(m / 60),
    min = m % 60;
  if (lang === 'en') return worldTimeText(m, 'en');
  const shown = min === 45 ? (h + 1) % 24 : h,
    h12 = shown % 12 || 12,
    article = h12 === 1 ? 'la' : 'las',
    word = WORLD_NUMBERS.es[h12],
    tail = min === 0 ? '' : min === 15 ? ' y cuarto' : min === 30 ? ' y media' : ' menos cuarto',
    period =
      m === 0
        ? 'de la noche'
        : m === 720
          ? 'del mediodía'
          : h < 6
            ? 'de la madrugada'
            : h < 12
              ? 'de la mañana'
              : h < 20
                ? 'de la tarde'
                : 'de la noche';
  return article + ' ' + word + tail + ' ' + period;
}
function worldDurationText(minutes, lang) {
  const h = Math.floor(minutes / 60),
    half = minutes % 60 === 30;
  if (lang === 'es')
    return WORLD_NUMBERS.es[h] === 'una' && !half
      ? 'una hora'
      : WORLD_NUMBERS.es[h] + ' horas' + (half ? ' y media' : '');
  return WORLD_NUMBERS.en[h] + (half ? ' and a half hours' : h === 1 ? ' hour' : ' hours');
}
function worldHoursText(n, lang) {
  if (lang === 'es') return n === 1 ? 'una hora' : WORLD_NUMBERS.es[n] + ' horas';
  return WORLD_NUMBERS.en[n] + (n === 1 ? ' hour' : ' hours');
}
const WORLD_FLIGHT_MINUTES = Array.from({ length: 25 }, (_, i) => 120 + i * 30); // 2 h .. 14 h
function buildWorldNarration() {
  const text = {},
    add = (id, en, es) => (text['world-' + id] = { en, es });
  for (const c of WORLD_CITIES) {
    add('in-' + c.id, 'In ' + c.en + ',', 'En ' + c.es + ',');
    add('name-' + c.id, c.en, c.es);
    add('end-' + c.id, c.en + '.', c.es + '.');
    add('ask-' + c.id, c.en + '?', c.es + '?');
  }
  add('verb-1', 'it is', 'es');
  add('verb-n', 'it is', 'son');
  add('verb-day', 'it is', 'es');
  add('and-1', 'at', 'es');
  add('and-n', 'at', 'son');
  WORLD_DAYS.en.forEach((d, i) => add('day-' + i, d + ',', WORLD_DAYS.es[i] + ' y'));
  for (let t = 0; t < 1440; t += 15) {
    const id = worldTimeId(t).slice(6);
    text['world-' + id] = { en: worldTimeText(t, 'en') + '.', es: worldTimeSpoken(t, 'es') + '.' };
  }
  for (let n = 1; n <= 12; n++) {
    add(
      'ahead-' + n,
      'is ' + worldHoursText(n, 'en') + ' ahead of',
      'va ' + worldHoursText(n, 'es') + ' por delante de',
    );
    add(
      'behind-' + n,
      'is ' + worldHoursText(n, 'en') + ' behind',
      'va ' + worldHoursText(n, 'es') + ' por detrás de',
    );
  }
  add('takeoff', 'and a plane takes off.', 'y despega un avión.');
  for (const m of WORLD_FLIGHT_MINUTES)
    add(
      'flight-' + m,
      'The flight lasts ' + worldDurationText(m, 'en') + '.',
      'El vuelo dura ' + worldDurationText(m, 'es') + '.',
    );
  add('q-time', 'What time is it in', '¿Qué hora es en');
  add('q-day', 'What day and time is it in', '¿Qué día y qué hora es en');
  add(
    'q-land',
    'When the plane lands, what time is it in',
    'Cuando el avión aterriza, ¿qué hora es en',
  );
  return text;
}
const WORLD_NARRATION_TEXT = buildWorldNarration();
const WORLD_RECORDINGS_READY = true;
if (WORLD_RECORDINGS_READY) INSTRUCTION_IDS.push(...Object.keys(WORLD_NARRATION_TEXT));
function worldNarrationPlan({ worldClips }) {
  const ids = worldClips || [];
  return WORLD_RECORDINGS_READY &&
    ids.length &&
    ids.every((id) => Object.hasOwn(WORLD_NARRATION_TEXT, id))
    ? ids
    : [];
}

/*
 * Map Trail narration. Every Map Trail question is built from short recorded pieces (a name, a place,
 * a direction, a sentence fragment, a clock time), so ~70 clips per language cover every possible
 * question. maptrail.js builds the question text and the clip list from the same pieces, so the words
 * and the audio cannot drift apart. Recordings are switched on by scripts/record-maptrail.py --enable;
 * until then the app speaks the question with the device voice.
 */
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
// Phrases: id -> [spoken English, spoken Spanish, shown English?, shown Spanish?]
const MAP_PHRASES = {
  'where-plan': ['follows the day plan along the path.', 'sigue su plan del día por el camino.'],
  'where-q': ['Where is', '¿Dónde está'],
  visits: ['visits', 'visita'],
  'find-plan': ['Find it in the day plan.', 'Búscalo en el plan del día.'],
  'time-q': ['What time is', '¿A qué hora está'],
  there: ['there?', 'allí?'],
  leaves: ['leaves', 'sale desde'],
  'and-walks': ['and walks', 'y camina hacia el'],
  'half-hour': [
    'for half an hour. Use the compass. Where does',
    'durante media hora. Usa la brújula. ¿Hasta dónde llega',
  ],
  // The Spanish sentence ends on the name, so these have no Spanish recording (only a "?" is shown).
  'arrive-q': ['arrive?', '', null, '?'],
  'leave-end': ['leave?', '', null, '?'],
  'dir-q': ['In which direction is', '¿En qué dirección está'],
  from: ['from', 'desde'],
  to: ['to', 'hasta'],
  'leg-q': [
    'Each leg takes half an hour. When does',
    'Cada tramo dura media hora. ¿A qué hora llega',
  ],
  'grid-a': ['Where is', '¿Dónde está'],
  'grid-b': [
    'on the map? Use the letters and numbers.',
    'en el mapa? Usa las letras y los números.',
  ],
  'road-piece': [
    'Each piece of road takes a quarter of an hour.',
    'Cada trozo de camino dura un cuarto de hora.',
  ],
  'red-route': ['follows the red route to', 'sigue la ruta roja hasta'],
  'when-q': ['When does', '¿A qué hora llega'],
  quickest: ['and takes the quickest route to', 'y toma el camino más rápido hasta'],
  count: ['Count the squares.', 'Cuenta los cuadros.'],
  scale: [
    'One square equals five minutes.',
    'Un cuadro son cinco minutos.',
    '1 square = 5 minutes.',
    '1 cuadro = 5 minutos.',
  ],
  'scale-look': ['Look at the scale:', 'Mira la escala:'],
  'how-long': ['How long does', '¿Cuánto tarda'],
  'walk-from': ['take to walk from', 'en caminar desde'],
  'must-be': ['must be at', 'debe estar en'],
  'walk-from-the': ['The walk from', 'El paseo desde'],
  'follows-red': ['follows the red route.', 'sigue la ruta roja.'],
  'leave-q': ['What time must', '¿A qué hora debe salir'],
  bridge: [
    'The bridge is closed, so use the hill road. What is the latest time',
    'El puente está cerrado, así que usa el camino de la colina. ¿A qué hora es lo más tarde que',
  ],
  'can-leave': ['can leave', 'puede salir desde'],
  'bus-1': ['Bus 1 goes to', 'El autobús 1 va hasta'],
  'bus-1b': ['and then', 'y luego'],
  'bus-2': ['changes to bus 2. When does', 'cambia al autobús 2. ¿A qué hora llega'],
  'arrive-at': ['arrive at', 'hasta'],
  // English only: before a clock time ("at 2:45"). Spanish uses the "a las …" time recordings.
  at: ['at', 'a las'],
  by: ['by', 'a las'],
};
function buildMapNarration() {
  const text = {};
  // Phrases with no Spanish words get the English words as a placeholder that is never played.
  for (const [id, p] of Object.entries(MAP_PHRASES))
    text['map-' + id] = { en: p[0], es: p[1] || p[0] };
  for (const n of MAP_NAMES) text['map-n-' + n] = { en: n, es: n };
  for (const p of MAP_PLACES) text['map-p-' + p[0]] = { en: p[4], es: p[5] };
  for (const d of MAP_DIRS) text['map-d-' + d.id] = { en: d.en, es: d.es };
  return text;
}
const MAP_NARRATION_TEXT = buildMapNarration();
const MAP_RECORDINGS_READY = true;
if (MAP_RECORDINGS_READY) INSTRUCTION_IDS.push(...Object.keys(MAP_NARRATION_TEXT));
// Clips are clip ids, or numbers for the recorded clock times (minutes since midnight).
function mapNarrationPlan({ mapClips }) {
  const ids = mapClips || [];
  return MAP_RECORDINGS_READY &&
    ids.length &&
    ids.every((id) => typeof id === 'number' || Object.hasOwn(MAP_NARRATION_TEXT, id))
    ? ids
    : [];
}

/*
 * Stopwatch & Timer narration. Every spoken question is one recorded sentence, listed here so
 * scripts/record-stopwatch.py can record them all with the usual voices. Until the recordings
 * exist (STOPWATCH_RECORDINGS_READY), the app speaks the same sentences with the device voice.
 * stopwatch.js builds its questions from this table, so the text and the audio cannot drift apart.
 */
const STOPWATCH_RECORDINGS_READY = true;
// Everyday activities: icon, typical length (n and unit s/m/h), short label, and the question.
const SW_ACTIVITIES = [
  {
    icon: '👁️',
    art: 'act-blink',
    n: 1,
    unit: 's',
    en: 'Blink once',
    es: 'Parpadear una vez',
    askEn: 'About how long does it take to blink once?',
    askEs: '¿Cuánto tarda aproximadamente en parpadear una vez?',
  },
  {
    icon: '👟',
    art: 'act-shoes',
    n: 15,
    unit: 's',
    en: 'Tie your shoes',
    es: 'Atarte los zapatos',
    askEn: 'About how long does it take to tie your shoes?',
    askEs: '¿Cuánto tarda aproximadamente en atarte los zapatos?',
  },
  {
    icon: '🧼',
    art: 'act-wash',
    n: 20,
    unit: 's',
    en: 'Wash your hands',
    es: 'Lavarte las manos',
    askEn: 'About how long should you wash your hands?',
    askEs: '¿Cuánto tiempo deberías lavarte las manos, aproximadamente?',
  },
  {
    icon: '🎶',
    art: 'act-birthday',
    n: 30,
    unit: 's',
    en: 'Sing Happy Birthday',
    es: 'Cantar el cumpleaños feliz',
    askEn: 'About how long does it take to sing Happy Birthday?',
    askEs: '¿Cuánto tarda aproximadamente en cantarse el cumpleaños feliz?',
  },
  {
    icon: '🪥',
    art: 'act-teeth',
    n: 2,
    unit: 'm',
    en: 'Brush your teeth',
    es: 'Cepillarte los dientes',
    askEn: 'About how long should you brush your teeth?',
    askEs: '¿Cuánto tiempo deberías cepillarte los dientes, aproximadamente?',
  },
  {
    icon: '🚿',
    art: 'act-shower',
    n: 10,
    unit: 'm',
    en: 'Take a shower',
    es: 'Ducharte',
    askEn: 'About how long does a shower take?',
    askEs: '¿Cuánto tarda aproximadamente una ducha?',
  },
  {
    icon: '🥪',
    art: 'act-lunch',
    n: 20,
    unit: 'm',
    en: 'Eat lunch',
    es: 'Almorzar',
    askEn: 'About how long does it take to eat lunch?',
    askEs: '¿Cuánto tarda aproximadamente en almorzar?',
  },
  {
    icon: '🎬',
    art: 'act-movie',
    n: 2,
    unit: 'h',
    en: 'Watch a movie',
    es: 'Ver una película',
    askEn: 'About how long is a movie?',
    askEs: '¿Cuánto dura aproximadamente una película?',
  },
  {
    icon: '🏫',
    art: 'act-school',
    n: 6,
    unit: 'h',
    en: 'A school day',
    es: 'Un día de escuela',
    askEn: 'About how long is a school day?',
    askEs: '¿Cuánto dura aproximadamente un día de escuela?',
  },
  {
    icon: '😴',
    art: 'act-sleep',
    n: 10,
    unit: 'h',
    en: 'Sleep at night',
    es: 'Dormir por la noche',
    askEn: 'About how long do you sleep at night?',
    askEs: '¿Cuánto duermes aproximadamente por la noche?',
  },
];
// Countdown questions: [timer start, seconds that pass]. Level 1 is tiny, level 2 uses fives.
const SW_COUNTDOWN_L1 = [6, 7, 8, 9, 10].flatMap((n) =>
  [1, 2, 3, 4, 5].filter((k) => k < n).map((k) => [n, k]),
);
const SW_COUNTDOWN_L2 = [10, 15, 20, 25, 30].flatMap((n) =>
  [5, 10, 15].filter((k) => k < n).map((k) => [n, k]),
);
// Timer set for 1 or 2 minutes, some seconds pass (level 3).
const SW_TIMER_SET = [1, 2].flatMap((m) => [10, 15, 20, 30, 40, 45].map((s) => [m, s]));
const STOPWATCH_NARRATION_TEXT = (() => {
  const t = {},
    p2 = (n) => String(n).padStart(2, '0'),
    add = (id, en, es) => (t['sw-' + id] = { en, es });
  add('longest', 'Which one takes the longest?', '¿Cuál tarda más?');
  add('quickest', 'Which one is the quickest?', '¿Cuál es el más rápido?');
  add(
    'read-seconds',
    'How many seconds does the stopwatch show?',
    '¿Cuántos segundos marca el cronómetro?',
  );
  add(
    'read-minsec',
    'Read the stopwatch. How many minutes and seconds does it show?',
    'Lee el cronómetro. ¿Cuántos minutos y segundos marca?',
  );
  for (const n of [5, 10])
    add(
      'tap-' + p2(n),
      `Tap Start. Then tap Stop when you think ${n} seconds have passed.`,
      `Toca Empezar. Luego toca Parar cuando creas que han pasado ${n} segundos.`,
    );
  for (const [n, k] of [...SW_COUNTDOWN_L1, ...SW_COUNTDOWN_L2])
    add(
      `cd-${p2(n)}-${p2(k)}`,
      `The timer shows ${n} seconds. ${k} ${k === 1 ? 'second passes' : 'seconds pass'}. What does the timer show now?`,
      `El temporizador marca ${n} segundos. ${k === 1 ? 'Pasa 1 segundo' : `Pasan ${k} segundos`}. ¿Qué marca ahora?`,
    );
  for (let n = 1; n <= 5; n++)
    add(
      'to-seconds-' + n,
      `How many seconds are in ${n} ${n === 1 ? 'minute' : 'minutes'}?`,
      `¿Cuántos segundos hay en ${n} ${n === 1 ? 'minuto' : 'minutos'}?`,
    );
  for (const s of [60, 120, 180, 240, 300])
    add(
      'to-minutes-' + s,
      `How many minutes are ${s} seconds?`,
      `¿Cuántos minutos son ${s} segundos?`,
    );
  for (const [m, s] of SW_TIMER_SET)
    add(
      `timer-set-${m}-${p2(s)}`,
      `The timer is set for ${m} ${m === 1 ? 'minute' : 'minutes'}. ${s} seconds have passed. How many seconds are left?`,
      `El temporizador está puesto para ${m} ${m === 1 ? 'minuto' : 'minutos'}. Han pasado ${s} segundos. ¿Cuántos segundos quedan?`,
    );
  add(
    'lap-total',
    'Add the two lap times. How many seconds in all?',
    'Suma los dos tiempos de vuelta. ¿Cuántos segundos son en total?',
  );
  add(
    'laps3-total',
    'Add the three lap times. What is the total time?',
    'Suma los tres tiempos de vuelta. ¿Cuál es el tiempo total?',
  );
  add(
    'diff-secs',
    'The stopwatch started and then stopped. How many seconds passed?',
    'El cronómetro empezó y luego se paró. ¿Cuántos segundos pasaron?',
  );
  add(
    'diff-time',
    'The stopwatch started and then stopped. How much time passed?',
    'El cronómetro empezó y luego se paró. ¿Cuánto tiempo pasó?',
  );
  add(
    'timer-left',
    'The timer was set for the full time. Some time has passed. How much time is left?',
    'El temporizador se puso para todo el tiempo. Ya ha pasado una parte. ¿Cuánto tiempo queda?',
  );
  add(
    'to-seconds-mix',
    'Change this time into seconds. How many seconds is it?',
    'Cambia este tiempo a segundos. ¿Cuántos segundos son?',
  );
  add('compare-longest', 'Which time is the longest?', '¿Qué tiempo es el más largo?');
  add('compare-shortest', 'Which time is the shortest?', '¿Qué tiempo es el más corto?');
  add(
    'bake',
    'The oven timer was set for the full baking time. Some time has passed. How many minutes are left?',
    'El temporizador del horno se puso para todo el tiempo de horneado. Ya ha pasado una parte. ¿Cuántos minutos quedan?',
  );
  SW_ACTIVITIES.forEach((a, i) => add('est-' + p2(i), a.askEn, a.askEs));
  return t;
})();
const STOPWATCH_RECORDING_IDS = Object.keys(STOPWATCH_NARRATION_TEXT);
// "The answer was" clip, spoken before the recorded time after a wrong answer.
// Record with: git pull && bash scripts/record-answer-was.sh
const ANSWER_NARRATION_TEXT = { 'answer-was': ['The answer was', 'La respuesta era'] };
const ANSWER_RECORDINGS_READY = true;
if (ANSWER_RECORDINGS_READY) INSTRUCTION_IDS.push('answer-was');
// Spoken after the first wrong check when setting a clock: "You set … The correct time is … Adjust …".
// Recorded by scripts/record-answer-was.py (part of scripts/record-everything.sh).
const RETRY_NARRATION_TEXT = {
  'clock-you-set': ['You set', 'Marcaste'],
  'clock-correct': ['The correct time is', 'La hora correcta es'],
  'clock-adjust': [
    'Adjust the hands and check again.',
    'Ajusta las manecillas y comprueba de nuevo.',
  ],
};
const RETRY_RECORDINGS_READY = false;
if (RETRY_RECORDINGS_READY) INSTRUCTION_IDS.push(...Object.keys(RETRY_NARRATION_TEXT));

// answer-labels:start (generated by scripts/build-answer-labels.cjs; do not edit by hand)
const ANSWER_LABEL_LINES = `
5 min|5 min
10 min|10 min
15 min|15 min
20 min|20 min
25 min|25 min
30 min|30 min
35 min|35 min
40 min|40 min
45 min|45 min
50 min|50 min
55 min|55 min
60 min|60 min
1 h|1 h
65 min|65 min
1 h 5 min|1 h 5 min
70 min|70 min
1 h 10 min|1 h 10 min
75 min|75 min
1 h 15 min|1 h 15 min
80 min|80 min
1 h 20 min|1 h 20 min
85 min|85 min
1 h 25 min|1 h 25 min
90 min|90 min
1 h 30 min|1 h 30 min
95 min|95 min
1 h 35 min|1 h 35 min
100 min|100 min
1 h 40 min|1 h 40 min
105 min|105 min
1 h 45 min|1 h 45 min
110 min|110 min
1 h 50 min|1 h 50 min
115 min|115 min
1 h 55 min|1 h 55 min
120 min|120 min
2 h|2 h
125 min|125 min
2 h 5 min|2 h 5 min
130 min|130 min
2 h 10 min|2 h 10 min
135 min|135 min
2 h 15 min|2 h 15 min
140 min|140 min
2 h 20 min|2 h 20 min
145 min|145 min
2 h 25 min|2 h 25 min
150 min|150 min
2 h 30 min|2 h 30 min
155 min|155 min
2 h 35 min|2 h 35 min
160 min|160 min
2 h 40 min|2 h 40 min
165 min|165 min
2 h 45 min|2 h 45 min
170 min|170 min
2 h 50 min|2 h 50 min
175 min|175 min
2 h 55 min|2 h 55 min
180 min|180 min
3 h|3 h
185 min|185 min
3 h 5 min|3 h 5 min
190 min|190 min
3 h 10 min|3 h 10 min
195 min|195 min
3 h 15 min|3 h 15 min
200 min|200 min
3 h 20 min|3 h 20 min
205 min|205 min
3 h 25 min|3 h 25 min
210 min|210 min
3 h 30 min|3 h 30 min
215 min|215 min
3 h 35 min|3 h 35 min
220 min|220 min
3 h 40 min|3 h 40 min
225 min|225 min
3 h 45 min|3 h 45 min
230 min|230 min
3 h 50 min|3 h 50 min
235 min|235 min
3 h 55 min|3 h 55 min
240 min|240 min
4 h|4 h
245 min|245 min
4 h 5 min|4 h 5 min
250 min|250 min
4 h 10 min|4 h 10 min
255 min|255 min
4 h 15 min|4 h 15 min
260 min|260 min
4 h 20 min|4 h 20 min
265 min|265 min
4 h 25 min|4 h 25 min
270 min|270 min
4 h 30 min|4 h 30 min
275 min|275 min
4 h 35 min|4 h 35 min
280 min|280 min
4 h 40 min|4 h 40 min
285 min|285 min
4 h 45 min|4 h 45 min
290 min|290 min
4 h 50 min|4 h 50 min
295 min|295 min
4 h 55 min|4 h 55 min
300 min|300 min
5 h|5 h
305 min|305 min
5 h 5 min|5 h 5 min
310 min|310 min
5 h 10 min|5 h 10 min
315 min|315 min
5 h 15 min|5 h 15 min
320 min|320 min
5 h 20 min|5 h 20 min
325 min|325 min
5 h 25 min|5 h 25 min
330 min|330 min
5 h 30 min|5 h 30 min
335 min|335 min
5 h 35 min|5 h 35 min
340 min|340 min
5 h 40 min|5 h 40 min
345 min|345 min
5 h 45 min|5 h 45 min
350 min|350 min
5 h 50 min|5 h 50 min
355 min|355 min
5 h 55 min|5 h 55 min
360 min|360 min
6 h|6 h
1 second|1 segundo
2 seconds|2 segundos
20 seconds|20 segundos
30 seconds|30 segundos
2 minutes|2 minutos
10 minutes|10 minutos
20 minutes|20 minutos
2 hours|2 horas
3 hours|3 horas
5 hours|5 horas
8 hours|8 horas
1|1
2|2
3|3
4|4
5|5
6|6
7|7
8|8
9|9
10|10
11|11
12|12
13|13
14|14
15|15
16|16
17|17
18|18
19|19
20|20
21|21
22|22
23|23
24|24
25|25
26|26
27|27
28|28
29|29
30|30
31|31
Monday|lunes
Tuesday|martes
Wednesday|miércoles
Thursday|jueves
Friday|viernes
Saturday|sábado
Sunday|domingo
Spring|Primavera
Summer|Verano
Autumn|Otoño
Winter|Invierno
January|enero
February|febrero
March|marzo
April|abril
May|mayo
June|junio
July|julio
August|agosto
September|septiembre
October|octubre
November|noviembre
December|diciembre
🏠 Home|🏠 Casa
🌳 Park|🌳 Parque
📚 Library|📚 Biblioteca
🥐 Bakery|🥐 Panadería
🏫 School|🏫 Escuela
🛶 Pond|🛶 Estanque
🌾 Mill|🌾 Molino
⛰️ Hill|⛰️ Colina
🏛️ Museum|🏛️ Museo
🛒 Market|🛒 Mercado
🚉 Station|🚉 Estación
🚜 Farm|🚜 Granja
🏰 Castle|🏰 Castillo
🏖️ Beach|🏖️ Playa
🗼 Lighthouse|🗼 Faro
⛺ Campsite|⛺ Campamento
🎬 Cinema|🎬 Cine
A1|A1
A2|A2
A3|A3
A4|A4
B1|B1
B2|B2
B3|B3
B4|B4
C1|C1
C2|C2
C3|C3
C4|C4
D1|D1
D2|D2
D3|D3
D4|D4
5 minutes|5 minutos
15 minutes|15 minutos
25 minutes|25 minutos
30 minutes|30 minutos
35 minutes|35 minutos
40 minutes|40 minutos
45 minutes|45 minutos
50 minutes|50 minutos
55 minutes|55 minutos
60 minutes|60 minutos
Blink once|Parpadear una vez
Tie your shoes|Atarte los zapatos
Wash your hands|Lavarte las manos
Sing Happy Birthday|Cantar el cumpleaños feliz
Brush your teeth|Cepillarte los dientes
Take a shower|Ducharte
Eat lunch|Almorzar
Watch a movie|Ver una película
A school day|Un día de escuela
Sleep at night|Dormir por la noche
1 s|1 s
2 s|2 s
3 s|3 s
4 s|4 s
5 s|5 s
6 s|6 s
7 s|7 s
8 s|8 s
9 s|9 s
10 s|10 s
11 s|11 s
12 s|12 s
13 s|13 s
14 s|14 s
15 s|15 s
16 s|16 s
17 s|17 s
18 s|18 s
19 s|19 s
20 s|20 s
21 s|21 s
22 s|22 s
23 s|23 s
24 s|24 s
25 s|25 s
26 s|26 s
27 s|27 s
28 s|28 s
29 s|29 s
30 s|30 s
31 s|31 s
32 s|32 s
33 s|33 s
34 s|34 s
35 s|35 s
36 s|36 s
37 s|37 s
38 s|38 s
39 s|39 s
40 s|40 s
41 s|41 s
42 s|42 s
43 s|43 s
44 s|44 s
45 s|45 s
46 s|46 s
47 s|47 s
48 s|48 s
49 s|49 s
50 s|50 s
51 s|51 s
52 s|52 s
53 s|53 s
54 s|54 s
55 s|55 s
56 s|56 s
57 s|57 s
58 s|58 s
59 s|59 s
1 min|1 min
1 min 1 s|1 min 1 s
1 min 2 s|1 min 2 s
1 min 3 s|1 min 3 s
1 min 4 s|1 min 4 s
1 min 5 s|1 min 5 s
1 min 6 s|1 min 6 s
1 min 7 s|1 min 7 s
1 min 8 s|1 min 8 s
1 min 9 s|1 min 9 s
1 min 10 s|1 min 10 s
1 min 11 s|1 min 11 s
1 min 12 s|1 min 12 s
1 min 13 s|1 min 13 s
1 min 14 s|1 min 14 s
1 min 15 s|1 min 15 s
1 min 16 s|1 min 16 s
1 min 17 s|1 min 17 s
1 min 18 s|1 min 18 s
1 min 19 s|1 min 19 s
1 min 20 s|1 min 20 s
1 min 21 s|1 min 21 s
1 min 22 s|1 min 22 s
1 min 23 s|1 min 23 s
1 min 24 s|1 min 24 s
1 min 25 s|1 min 25 s
1 min 26 s|1 min 26 s
1 min 27 s|1 min 27 s
1 min 28 s|1 min 28 s
1 min 29 s|1 min 29 s
1 min 30 s|1 min 30 s
1 min 31 s|1 min 31 s
1 min 32 s|1 min 32 s
1 min 33 s|1 min 33 s
1 min 34 s|1 min 34 s
1 min 35 s|1 min 35 s
1 min 36 s|1 min 36 s
1 min 37 s|1 min 37 s
1 min 38 s|1 min 38 s
1 min 39 s|1 min 39 s
1 min 40 s|1 min 40 s
1 min 41 s|1 min 41 s
1 min 42 s|1 min 42 s
1 min 43 s|1 min 43 s
1 min 44 s|1 min 44 s
1 min 45 s|1 min 45 s
1 min 46 s|1 min 46 s
1 min 47 s|1 min 47 s
1 min 48 s|1 min 48 s
1 min 49 s|1 min 49 s
1 min 50 s|1 min 50 s
1 min 51 s|1 min 51 s
1 min 52 s|1 min 52 s
1 min 53 s|1 min 53 s
1 min 54 s|1 min 54 s
1 min 55 s|1 min 55 s
1 min 56 s|1 min 56 s
1 min 57 s|1 min 57 s
1 min 58 s|1 min 58 s
1 min 59 s|1 min 59 s
2 min|2 min
2 min 1 s|2 min 1 s
2 min 2 s|2 min 2 s
2 min 3 s|2 min 3 s
2 min 4 s|2 min 4 s
2 min 5 s|2 min 5 s
2 min 6 s|2 min 6 s
2 min 7 s|2 min 7 s
2 min 8 s|2 min 8 s
2 min 9 s|2 min 9 s
2 min 10 s|2 min 10 s
2 min 11 s|2 min 11 s
2 min 12 s|2 min 12 s
2 min 13 s|2 min 13 s
2 min 14 s|2 min 14 s
2 min 15 s|2 min 15 s
2 min 16 s|2 min 16 s
2 min 17 s|2 min 17 s
2 min 18 s|2 min 18 s
2 min 19 s|2 min 19 s
2 min 20 s|2 min 20 s
2 min 21 s|2 min 21 s
2 min 22 s|2 min 22 s
2 min 23 s|2 min 23 s
2 min 24 s|2 min 24 s
2 min 25 s|2 min 25 s
2 min 26 s|2 min 26 s
2 min 27 s|2 min 27 s
2 min 28 s|2 min 28 s
2 min 29 s|2 min 29 s
2 min 30 s|2 min 30 s
2 min 31 s|2 min 31 s
2 min 32 s|2 min 32 s
2 min 33 s|2 min 33 s
2 min 34 s|2 min 34 s
2 min 35 s|2 min 35 s
2 min 36 s|2 min 36 s
2 min 37 s|2 min 37 s
2 min 38 s|2 min 38 s
2 min 39 s|2 min 39 s
2 min 40 s|2 min 40 s
2 min 41 s|2 min 41 s
2 min 42 s|2 min 42 s
2 min 43 s|2 min 43 s
2 min 44 s|2 min 44 s
2 min 45 s|2 min 45 s
2 min 46 s|2 min 46 s
2 min 47 s|2 min 47 s
2 min 48 s|2 min 48 s
2 min 49 s|2 min 49 s
2 min 50 s|2 min 50 s
2 min 51 s|2 min 51 s
2 min 52 s|2 min 52 s
2 min 53 s|2 min 53 s
2 min 54 s|2 min 54 s
2 min 55 s|2 min 55 s
2 min 56 s|2 min 56 s
2 min 57 s|2 min 57 s
2 min 58 s|2 min 58 s
2 min 59 s|2 min 59 s
3 min|3 min
3 min 1 s|3 min 1 s
3 min 2 s|3 min 2 s
3 min 3 s|3 min 3 s
3 min 4 s|3 min 4 s
3 min 5 s|3 min 5 s
3 min 6 s|3 min 6 s
3 min 7 s|3 min 7 s
3 min 8 s|3 min 8 s
3 min 9 s|3 min 9 s
3 min 10 s|3 min 10 s
3 min 11 s|3 min 11 s
3 min 12 s|3 min 12 s
3 min 13 s|3 min 13 s
3 min 14 s|3 min 14 s
3 min 15 s|3 min 15 s
3 min 16 s|3 min 16 s
3 min 17 s|3 min 17 s
3 min 18 s|3 min 18 s
3 min 19 s|3 min 19 s
3 min 20 s|3 min 20 s
3 min 21 s|3 min 21 s
3 min 22 s|3 min 22 s
3 min 23 s|3 min 23 s
3 min 24 s|3 min 24 s
3 min 25 s|3 min 25 s
3 min 26 s|3 min 26 s
3 min 27 s|3 min 27 s
3 min 28 s|3 min 28 s
3 min 29 s|3 min 29 s
3 min 30 s|3 min 30 s
3 min 31 s|3 min 31 s
3 min 32 s|3 min 32 s
3 min 33 s|3 min 33 s
3 min 34 s|3 min 34 s
3 min 35 s|3 min 35 s
3 min 36 s|3 min 36 s
3 min 37 s|3 min 37 s
3 min 38 s|3 min 38 s
3 min 39 s|3 min 39 s
3 min 40 s|3 min 40 s
3 min 41 s|3 min 41 s
3 min 42 s|3 min 42 s
3 min 43 s|3 min 43 s
3 min 44 s|3 min 44 s
3 min 45 s|3 min 45 s
3 min 46 s|3 min 46 s
3 min 47 s|3 min 47 s
3 min 48 s|3 min 48 s
3 min 49 s|3 min 49 s
3 min 50 s|3 min 50 s
3 min 51 s|3 min 51 s
3 min 52 s|3 min 52 s
3 min 53 s|3 min 53 s
3 min 54 s|3 min 54 s
3 min 55 s|3 min 55 s
3 min 56 s|3 min 56 s
3 min 57 s|3 min 57 s
3 min 58 s|3 min 58 s
3 min 59 s|3 min 59 s
4 min|4 min
4 min 1 s|4 min 1 s
4 min 2 s|4 min 2 s
4 min 3 s|4 min 3 s
4 min 4 s|4 min 4 s
4 min 5 s|4 min 5 s
4 min 6 s|4 min 6 s
4 min 7 s|4 min 7 s
4 min 8 s|4 min 8 s
4 min 9 s|4 min 9 s
4 min 10 s|4 min 10 s
4 min 11 s|4 min 11 s
4 min 12 s|4 min 12 s
4 min 13 s|4 min 13 s
4 min 14 s|4 min 14 s
4 min 15 s|4 min 15 s
4 min 16 s|4 min 16 s
4 min 17 s|4 min 17 s
4 min 18 s|4 min 18 s
4 min 19 s|4 min 19 s
4 min 20 s|4 min 20 s
4 min 21 s|4 min 21 s
4 min 22 s|4 min 22 s
4 min 23 s|4 min 23 s
4 min 24 s|4 min 24 s
4 min 25 s|4 min 25 s
4 min 26 s|4 min 26 s
4 min 27 s|4 min 27 s
4 min 28 s|4 min 28 s
4 min 29 s|4 min 29 s
4 min 30 s|4 min 30 s
4 min 31 s|4 min 31 s
4 min 32 s|4 min 32 s
4 min 33 s|4 min 33 s
4 min 34 s|4 min 34 s
4 min 35 s|4 min 35 s
4 min 36 s|4 min 36 s
4 min 37 s|4 min 37 s
4 min 38 s|4 min 38 s
4 min 39 s|4 min 39 s
4 min 40 s|4 min 40 s
4 min 41 s|4 min 41 s
4 min 42 s|4 min 42 s
4 min 43 s|4 min 43 s
4 min 44 s|4 min 44 s
4 min 45 s|4 min 45 s
4 min 46 s|4 min 46 s
4 min 47 s|4 min 47 s
4 min 48 s|4 min 48 s
4 min 49 s|4 min 49 s
4 min 50 s|4 min 50 s
4 min 51 s|4 min 51 s
4 min 52 s|4 min 52 s
4 min 53 s|4 min 53 s
4 min 54 s|4 min 54 s
4 min 55 s|4 min 55 s
4 min 56 s|4 min 56 s
4 min 57 s|4 min 57 s
4 min 58 s|4 min 58 s
4 min 59 s|4 min 59 s
5 min 1 s|5 min 1 s
5 min 2 s|5 min 2 s
5 min 3 s|5 min 3 s
5 min 4 s|5 min 4 s
5 min 5 s|5 min 5 s
5 min 6 s|5 min 6 s
5 min 7 s|5 min 7 s
5 min 8 s|5 min 8 s
5 min 9 s|5 min 9 s
5 min 10 s|5 min 10 s
5 min 11 s|5 min 11 s
5 min 12 s|5 min 12 s
5 min 13 s|5 min 13 s
5 min 14 s|5 min 14 s
5 min 15 s|5 min 15 s
5 min 16 s|5 min 16 s
5 min 17 s|5 min 17 s
5 min 18 s|5 min 18 s
5 min 19 s|5 min 19 s
5 min 20 s|5 min 20 s
5 min 21 s|5 min 21 s
5 min 22 s|5 min 22 s
5 min 23 s|5 min 23 s
5 min 24 s|5 min 24 s
5 min 25 s|5 min 25 s
5 min 26 s|5 min 26 s
5 min 27 s|5 min 27 s
5 min 28 s|5 min 28 s
5 min 29 s|5 min 29 s
5 min 30 s|5 min 30 s
5 min 31 s|5 min 31 s
5 min 32 s|5 min 32 s
5 min 33 s|5 min 33 s
5 min 34 s|5 min 34 s
5 min 35 s|5 min 35 s
5 min 36 s|5 min 36 s
5 min 37 s|5 min 37 s
5 min 38 s|5 min 38 s
5 min 39 s|5 min 39 s
5 min 40 s|5 min 40 s
5 min 41 s|5 min 41 s
5 min 42 s|5 min 42 s
5 min 43 s|5 min 43 s
5 min 44 s|5 min 44 s
5 min 45 s|5 min 45 s
5 min 46 s|5 min 46 s
5 min 47 s|5 min 47 s
5 min 48 s|5 min 48 s
5 min 49 s|5 min 49 s
5 min 50 s|5 min 50 s
5 min 51 s|5 min 51 s
5 min 52 s|5 min 52 s
5 min 53 s|5 min 53 s
5 min 54 s|5 min 54 s
5 min 55 s|5 min 55 s
5 min 56 s|5 min 56 s
5 min 57 s|5 min 57 s
5 min 58 s|5 min 58 s
5 min 59 s|5 min 59 s
5 seconds|5 segundos
10 seconds|10 segundos
15 seconds|15 segundos
25 seconds|25 segundos
35 seconds|35 segundos
40 seconds|40 segundos
45 seconds|45 segundos
50 seconds|50 segundos
55 seconds|55 segundos
60 seconds|60 segundos
65 seconds|65 segundos
70 seconds|70 segundos
75 seconds|75 segundos
80 seconds|80 segundos
85 seconds|85 segundos
90 seconds|90 segundos
95 seconds|95 segundos
100 seconds|100 segundos
105 seconds|105 segundos
110 seconds|110 segundos
115 seconds|115 segundos
120 seconds|120 segundos
Aim for 5 seconds.|La meta era 5 segundos.
Aim for 10 seconds.|La meta era 10 segundos.
Wake up → Breakfast → School|Despertarse → Desayuno → Escuela
Wake up → Breakfast → Dinner|Despertarse → Desayuno → Cena
Wake up → School → Dinner|Despertarse → Escuela → Cena
Breakfast → School → Dinner|Desayuno → Escuela → Cena
Wake up → Breakfast → School → Dinner|Despertarse → Desayuno → Escuela → Cena
Wake up → Breakfast → Bedtime|Despertarse → Desayuno → Hora de dormir
Wake up → School → Bedtime|Despertarse → Escuela → Hora de dormir
Breakfast → School → Bedtime|Desayuno → Escuela → Hora de dormir
Wake up → Breakfast → School → Bedtime|Despertarse → Desayuno → Escuela → Hora de dormir
Wake up → Dinner → Bedtime|Despertarse → Cena → Hora de dormir
Breakfast → Dinner → Bedtime|Desayuno → Cena → Hora de dormir
Wake up → Breakfast → Dinner → Bedtime|Despertarse → Desayuno → Cena → Hora de dormir
School → Dinner → Bedtime|Escuela → Cena → Hora de dormir
Wake up → School → Dinner → Bedtime|Despertarse → Escuela → Cena → Hora de dormir
Breakfast → School → Dinner → Bedtime|Desayuno → Escuela → Cena → Hora de dormir
Wake up → Breakfast → School → Dinner → Bedtime|Despertarse → Desayuno → Escuela → Cena → Hora de dormir
Breakfast → School → After-school soccer|Desayuno → Escuela → Fútbol después de clase
Breakfast → After-school soccer → Bedtime|Desayuno → Fútbol después de clase → Hora de dormir
School → After-school soccer → Bedtime|Escuela → Fútbol después de clase → Hora de dormir
Breakfast → School → After-school soccer → Bedtime|Desayuno → Escuela → Fútbol después de clase → Hora de dormir
Breakfast → Lunch → Dinner|Desayuno → Almuerzo → Cena
Breakfast → Lunch → Bedtime|Desayuno → Almuerzo → Hora de dormir
Lunch → Dinner → Bedtime|Almuerzo → Cena → Hora de dormir
Breakfast → Lunch → Dinner → Bedtime|Desayuno → Almuerzo → Cena → Hora de dormir
Clap once → Brush your teeth → Watch a movie|Dar una palmada → Cepillarte los dientes → Ver una película
Wash your hands → Eat lunch → Sleep overnight|Lavarte las manos → Almorzar → Dormir toda la noche
Tie your shoes → Read a short story → A long flight|Atarte los zapatos → Leer un cuento corto → Un vuelo largo
Blink → Play a soccer match → Spend a morning at school|Parpadear → Jugar un partido de fútbol → Pasar una mañana en la escuela
Breakfast → School → Lunch → Bedtime|Desayuno → Escuela → Almuerzo → Hora de dormir
Wake up → Library visit → After-school soccer → Dinner|Despertarse → Visita a la biblioteca → Fútbol después de clase → Cena
Breakfast → Picnic → Movie time → Bedtime|Desayuno → Pícnic → Hora de la película → Hora de dormir
`;
// answer-labels:end

// Spoken answers after a wrong answer. Each label the app can show as the correct answer has
// a recording (ans-0001 …); clock times reuse the recorded time clips. Record with:
//   git pull && bash scripts/record-answer-labels.sh
const ANSWER_LABELS_READY = true;
const ANSWER_LABEL_KEY = (text) =>
  String(text)
    .replace(/\s*(→|,)\s*/g, (m, c) => (c === '→' ? ' → ' : ', '))
    .replace(/\s+/g, ' ')
    .trim();
const ANSWER_LABELS = { en: [], es: [] };
const ANSWER_SPOKEN = { en: [], es: [] };
for (const line of ANSWER_LABEL_LINES.split('\n').filter(Boolean)) {
  const [en, es] = line.split('|');
  ANSWER_LABELS.en.push(ANSWER_LABEL_KEY(en));
  ANSWER_LABELS.es.push(ANSWER_LABEL_KEY(es));
  ANSWER_SPOKEN.en.push(answerSpokenText(en, 'en'));
  ANSWER_SPOKEN.es.push(answerSpokenText(es, 'es'));
}
const ANSWER_RECORDING_IDS = ANSWER_LABELS.en.map(
  (_, i) => 'ans-' + String(i + 1).padStart(4, '0'),
);
// How many of the labels above have recordings yet (the recorder updates this number).
const ANSWER_RECORDED_COUNT = 664;
if (ANSWER_LABELS_READY)
  INSTRUCTION_IDS.push(...ANSWER_RECORDING_IDS.slice(0, ANSWER_RECORDED_COUNT));
// What Kokoro should say for a label: no emoji, abbreviations spelled out.
function answerSpokenText(label, lang) {
  const es = lang === 'es',
    unit = (n, one, many) => n + ' ' + (+n === 1 ? one : many);
  let t = String(label)
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '')
    .replace(/\s*→\s*/g, ', ');
  t = t.replace(/\b(\d+) h\b/g, (m, n) =>
    es ? unit(n, 'hora', 'horas') : unit(n, 'hour', 'hours'),
  );
  t = t.replace(/\b(\d+) min\b/g, (m, n) =>
    es ? unit(n, 'minuto', 'minutos') : unit(n, 'minute', 'minutes'),
  );
  t = t.replace(/\b(\d+) s\b/g, (m, n) =>
    es ? unit(n, 'segundo', 'segundos') : unit(n, 'second', 'seconds'),
  );
  t = t.replace(/^([A-D])(\d)$/, '$1, $2');
  return t.replace(/\s+/g, ' ').trim();
}
// "The answer was …" clip list for a label, or [] when it has no recording.
function answerLabelClips(text, lang) {
  // Feel-the-time misses also say how long you took; only the target is recorded.
  const key = ANSWER_LABEL_KEY(text).replace(/^((?:Aim for|La meta era) \d+ \w+\.).*$/, '$1'),
    time = key.match(/^(\d{1,2}):(\d{2})(?:\s?(AM|PM|a\. ?m\.|p\. ?m\.))?$/i);
  if (time) {
    const clock = ((+time[1] % 12) * 60 + +time[2]) % 720;
    return time[3] ? [clock, /^p/i.test(time[3]) ? 'pm' : 'am'] : [clock];
  }
  const i = ANSWER_LABELS[lang === 'es' ? 'es' : 'en'].indexOf(key);
  if (i >= 0 && i < ANSWER_RECORDED_COUNT) return [ANSWER_RECORDING_IDS[i]];
  return composedAnswerClips(key, lang === 'es' ? 'es' : 'en');
}
// Answers made of recorded parts: "July 3", "3 de julio", "Thursday 12:15 AM", compass directions.
function composedAnswerClips(key, lang) {
  const low = key.toLowerCase(),
    timeOf = (t) => {
      const m = String(t).match(/^(\d{1,2}):(\d{2})(?:\s?(AM|PM|a\. ?m\.|p\. ?m\.))?$/i);
      if (!m) return null;
      const clock = ((+m[1] % 12) * 60 + +m[2]) % 720;
      return m[3] ? [clock, /^p/i.test(m[3]) ? 'pm' : 'am'] : [clock];
    };
  const dir = MAP_DIRS.find((d) => d[lang] === low);
  if (dir) return ['map-d-' + dir.id];
  const months = Array.from({ length: 12 }, (_, n) =>
      CALENDAR_NARRATION_TEXT['calendar-month-name-' + n][lang].toLowerCase(),
    ),
    parts = key.split(/\s*·\s*/),
    head = parts[0].toLowerCase(),
    tail = parts[1] ? timeOf(parts[1]) : [];
  if (parts[1] && !tail) return [];
  let date = null;
  const en = head.match(/^([a-z]+) (\d{1,2})$/),
    es = head.match(/^(\d{1,2}) de ([a-zñé]+)$/);
  if (lang === 'en' && en && months.includes(en[1]))
    date = ['calendar-month-name-' + months.indexOf(en[1]), 'calendar-date-day-' + +en[2]];
  if (lang === 'es' && es && months.includes(es[2]))
    date = [
      'calendar-date-day-' + +es[1],
      'calendar-of',
      'calendar-month-name-' + months.indexOf(es[2]),
    ];
  if (date) return [...date, ...tail];
  const wd = key.match(/^(\S+) (\d{1,2}:\d{2}.*)$/);
  if (wd && parts.length === 1) {
    const idx = ANSWER_LABELS[lang].findIndex((l) => l.toLowerCase() === wd[1].toLowerCase()),
      t = timeOf(wd[2]);
    if (idx >= 0 && idx < ANSWER_RECORDED_COUNT && t) return [ANSWER_RECORDING_IDS[idx], ...t];
  }
  return [];
}
