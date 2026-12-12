'use strict';
// Local bilingual narration assets; shared by the browser, service worker and native build.
const INSTRUCTION_IDS=["am","balloon-at","balloon-listen","balloon-read","balloon-set","books-at","books-listen","books-read","books-set","bubbles-at","bubbles-listen","bubbles-read","bubbles-set","bunny-at","bunny-listen","bunny-read","bunny-set","bus-at","bus-listen","bus-read","bus-set","cake-at","cake-listen","cake-read","cake-set","carnival-at","carnival-listen","carnival-read","carnival-set","chickens-at","chickens-listen","chickens-read","chickens-set","choose-answer","cookies-at","cookies-listen","cookies-read","cookies-set","digital-12","digital-24","dino-at","dino-listen","dino-read","dino-set","dog-at","dog-listen","dog-read","dog-set","dragon-at","dragon-listen","dragon-read","dragon-set","elapsed-advanced","elapsed-end","elapsed-intro","elapsed-start","fairy-at","fairy-listen","fairy-read","fairy-set","flowers-at","flowers-listen","flowers-read","flowers-set","food-005","food-010","food-015","food-020","food-025","food-030","food-045","food-060","food-090","food-120","giraffe-at","giraffe-listen","giraffe-read","giraffe-set","icecream-at","icecream-listen","icecream-read","icecream-set","memory","movie-at","movie-listen","movie-read","movie-set","pancakes-at","pancakes-listen","pancakes-read","pancakes-set","penguins-at","penguins-listen","penguins-read","penguins-set","picnic-at","picnic-listen","picnic-read","picnic-set","pirate-at","pirate-listen","pirate-read","pirate-set","pizza-at","pizza-listen","pizza-read","pizza-set","plane-at","plane-listen","plane-read","plane-set","pm","potion-at","potion-listen","potion-read","potion-set","quick","robot-at","robot-listen","robot-read","robot-set","rocket-at","rocket-listen","rocket-read","rocket-set","routine","sail-at","sail-listen","sail-read","sail-set","set-this-time","soccer-at","soccer-listen","soccer-read","soccer-set","speed","stars-at","stars-listen","stars-read","stars-set","time-limit-010","time-limit-015","time-limit-030","train-at","train-listen","train-read","train-set"];
// Contextual Spanish time recordings use "a la/a las" instead of "es la/son las".
const CONTEXT_TIME_FILES=Array.from({length:720},(_,t)=>'audio/es/context/'+String(Math.floor(t/60)||12).padStart(2,'0')+String(t%60).padStart(2,'0')+'.mp3');
function timedChallengeLimit(lvl){return [30,30,15,15,10][lvl]??10}
function instructionPlan({mode,questId,time,variant=0,level=0,wait,start,finish,...details}){
 const clock=t=>((t%720)+720)%720;
 const deadline='time-limit-'+String(timedChallengeLimit(level)).padStart(3,'0');
 const period=t=>((t%1440)+1440)%1440<720?'am':'pm';
 switch(mode){
  case 'read':return [questId+'-read','choose-answer'];
  case 'set':case 'listen':return [questId+'-at',clock(time),'set-this-time'];
  case 'digital':return [questId+'-read',variant===0?'digital-24':'digital-12','choose-answer'];
  case 'quick':return ['quick',clock(time),deadline];
  case 'memory':case 'routine':return [mode];
  case 'speed':return ['speed','choose-answer',deadline];
  case 'food':return ['food-'+String(wait).padStart(3,'0')];
  case 'duration':return DURATION_RECORDINGS_READY?durationNarrationPlan({start,...details}):[];
  case 'elapsed':return level===4?['elapsed-advanced','choose-answer']:['elapsed-intro','elapsed-start',clock(start),period(start),'elapsed-end',clock(finish),period(finish),'choose-answer'];
  default:return [];
 }
}

// Recorded duration narration is enabled only after every bilingual file is generated.
const DURATION_RECORDINGS_READY=false;
const DURATION_NARRATION_TEXT={
 "duration-estimate-00": {
  "en": "About how long does it take to brush your teeth?",
  "es": "¿Cuánto tiempo tardas aproximadamente en cepillarte los dientes?"
 },
 "duration-estimate-01": {
  "en": "About how long does it take to blink your eyes?",
  "es": "¿Cuánto tiempo tardas aproximadamente en parpadear?"
 },
 "duration-estimate-02": {
  "en": "About how long does it take to watch a full movie?",
  "es": "¿Cuánto tiempo se tarda aproximadamente en ver una película completa?"
 },
 "duration-estimate-03": {
  "en": "About how long does it take to wash your hands?",
  "es": "¿Cuánto tiempo tardas aproximadamente en lavarte las manos?"
 },
 "duration-estimate-04": {
  "en": "About how long does it take to eat lunch?",
  "es": "¿Cuánto tiempo tardas aproximadamente en almorzar?"
 },
 "duration-estimate-05": {
  "en": "About how long does a long flight to Grandma's take?",
  "es": "¿Cuánto tiempo dura aproximadamente un vuelo largo para visitar a la abuela?"
 },
 "duration-estimate-06": {
  "en": "About how long does it take to tie your shoes?",
  "es": "¿Cuánto tiempo tardas aproximadamente en atarte los zapatos?"
 },
 "duration-estimate-07": {
  "en": "About how long does it take to read a short story?",
  "es": "¿Cuánto tiempo tardas aproximadamente en leer un cuento corto?"
 },
 "duration-estimate-08": {
  "en": "About how long do you sleep at night?",
  "es": "¿Cuánto tiempo duermes aproximadamente durante la noche?"
 },
 "duration-estimate-09": {
  "en": "About how long does it take to clap your hands once?",
  "es": "¿Cuánto tiempo tardas aproximadamente en dar una palmada?"
 },
 "duration-estimate-10": {
  "en": "About how long does it take to walk to a nearby shop?",
  "es": "¿Cuánto tiempo tardas aproximadamente en caminar a una tienda cercana?"
 },
 "duration-estimate-11": {
  "en": "About how long does a morning at school last?",
  "es": "¿Cuánto tiempo dura aproximadamente una mañana en la escuela?"
 },
 "duration-sort": {
  "en": "Tap the activities from shortest to longest.",
  "es": "Toca las actividades de menor a mayor duración."
 },
 "duration-timeline": {
  "en": "Put the events on the timeline, from earliest to latest.",
  "es": "Coloca los eventos en la línea del tiempo, del primero al último."
 },
 "duration-start-movie-0780": {
  "en": "The movie starts at one in the afternoon.",
  "es": "La película empieza a la una de la tarde."
 },
 "duration-start-movie-0840": {
  "en": "The movie starts at two in the afternoon.",
  "es": "La película empieza a las dos de la tarde."
 },
 "duration-start-movie-0900": {
  "en": "The movie starts at three in the afternoon.",
  "es": "La película empieza a las tres de la tarde."
 },
 "duration-start-movie-0960": {
  "en": "The movie starts at four in the afternoon.",
  "es": "La película empieza a las cuatro de la tarde."
 },
 "duration-start-movie-1020": {
  "en": "The movie starts at five in the afternoon.",
  "es": "La película empieza a las cinco de la tarde."
 },
 "duration-start-soccer-0480": {
  "en": "Soccer practice starts at eight in the morning.",
  "es": "El entrenamiento de fútbol empieza a las ocho de la mañana."
 },
 "duration-start-soccer-0540": {
  "en": "Soccer practice starts at nine in the morning.",
  "es": "El entrenamiento de fútbol empieza a las nueve de la mañana."
 },
 "duration-start-soccer-0900": {
  "en": "Soccer practice starts at three in the afternoon.",
  "es": "El entrenamiento de fútbol empieza a las tres de la tarde."
 },
 "duration-start-soccer-0960": {
  "en": "Soccer practice starts at four in the afternoon.",
  "es": "El entrenamiento de fútbol empieza a las cuatro de la tarde."
 },
 "duration-start-train-0480": {
  "en": "The train ride starts at eight in the morning.",
  "es": "El viaje en tren empieza a las ocho de la mañana."
 },
 "duration-start-train-0540": {
  "en": "The train ride starts at nine in the morning.",
  "es": "El viaje en tren empieza a las nueve de la mañana."
 },
 "duration-start-train-0600": {
  "en": "The train ride starts at ten in the morning.",
  "es": "El viaje en tren empieza a las diez de la mañana."
 },
 "duration-start-train-0780": {
  "en": "The train ride starts at one in the afternoon.",
  "es": "El viaje en tren empieza a la una de la tarde."
 },
 "duration-start-train-0900": {
  "en": "The train ride starts at three in the afternoon.",
  "es": "El viaje en tren empieza a las tres de la tarde."
 },
 "duration-start-plane-0420": {
  "en": "The flight starts at seven in the morning.",
  "es": "El vuelo empieza a las siete de la mañana."
 },
 "duration-start-plane-0480": {
  "en": "The flight starts at eight in the morning.",
  "es": "El vuelo empieza a las ocho de la mañana."
 },
 "duration-start-plane-0600": {
  "en": "The flight starts at ten in the morning.",
  "es": "El vuelo empieza a las diez de la mañana."
 },
 "duration-start-plane-0780": {
  "en": "The flight starts at one in the afternoon.",
  "es": "El vuelo empieza a la una de la tarde."
 },
 "duration-start-plane-0840": {
  "en": "The flight starts at two in the afternoon.",
  "es": "El vuelo empieza a las dos de la tarde."
 },
 "duration-start-picnic-0660": {
  "en": "The picnic starts at eleven in the morning.",
  "es": "El pícnic empieza a las once de la mañana."
 },
 "duration-start-picnic-0720": {
  "en": "The picnic starts at noon.",
  "es": "El pícnic empieza al mediodía."
 },
 "duration-start-picnic-0780": {
  "en": "The picnic starts at one in the afternoon.",
  "es": "El pícnic empieza a la una de la tarde."
 },
 "duration-start-picnic-0840": {
  "en": "The picnic starts at two in the afternoon.",
  "es": "El pícnic empieza a las dos de la tarde."
 },
 "duration-start-cookies-0540": {
  "en": "The baking lesson starts at nine in the morning.",
  "es": "La clase de repostería empieza a las nueve de la mañana."
 },
 "duration-start-cookies-0600": {
  "en": "The baking lesson starts at ten in the morning.",
  "es": "La clase de repostería empieza a las diez de la mañana."
 },
 "duration-start-cookies-0840": {
  "en": "The baking lesson starts at two in the afternoon.",
  "es": "La clase de repostería empieza a las dos de la tarde."
 },
 "duration-start-cookies-0900": {
  "en": "The baking lesson starts at three in the afternoon.",
  "es": "La clase de repostería empieza a las tres de la tarde."
 },
 "duration-lasts-030": {
  "en": "It lasts thirty minutes. When does it end?",
  "es": "Dura treinta minutos. ¿Cuándo termina?"
 },
 "duration-lasts-035": {
  "en": "It lasts thirty-five minutes. When does it end?",
  "es": "Dura treinta y cinco minutos. ¿Cuándo termina?"
 },
 "duration-lasts-040": {
  "en": "It lasts forty minutes. When does it end?",
  "es": "Dura cuarenta minutos. ¿Cuándo termina?"
 },
 "duration-lasts-045": {
  "en": "It lasts forty-five minutes. When does it end?",
  "es": "Dura cuarenta y cinco minutos. ¿Cuándo termina?"
 },
 "duration-lasts-050": {
  "en": "It lasts fifty minutes. When does it end?",
  "es": "Dura cincuenta minutos. ¿Cuándo termina?"
 },
 "duration-lasts-055": {
  "en": "It lasts fifty-five minutes. When does it end?",
  "es": "Dura cincuenta y cinco minutos. ¿Cuándo termina?"
 },
 "duration-lasts-060": {
  "en": "It lasts one hour. When does it end?",
  "es": "Dura una hora. ¿Cuándo termina?"
 },
 "duration-lasts-065": {
  "en": "It lasts one hour and five minutes. When does it end?",
  "es": "Dura una hora y cinco minutos. ¿Cuándo termina?"
 },
 "duration-lasts-070": {
  "en": "It lasts one hour and ten minutes. When does it end?",
  "es": "Dura una hora y diez minutos. ¿Cuándo termina?"
 },
 "duration-lasts-075": {
  "en": "It lasts one hour and fifteen minutes. When does it end?",
  "es": "Dura una hora y quince minutos. ¿Cuándo termina?"
 },
 "duration-lasts-090": {
  "en": "It lasts one hour and thirty minutes. When does it end?",
  "es": "Dura una hora y treinta minutos. ¿Cuándo termina?"
 },
 "duration-lasts-095": {
  "en": "It lasts one hour and thirty-five minutes. When does it end?",
  "es": "Dura una hora y treinta y cinco minutos. ¿Cuándo termina?"
 },
 "duration-lasts-100": {
  "en": "It lasts one hour and forty minutes. When does it end?",
  "es": "Dura una hora y cuarenta minutos. ¿Cuándo termina?"
 },
 "duration-lasts-105": {
  "en": "It lasts one hour and forty-five minutes. When does it end?",
  "es": "Dura una hora y cuarenta y cinco minutos. ¿Cuándo termina?"
 },
 "duration-lasts-120": {
  "en": "It lasts two hours. When does it end?",
  "es": "Dura dos horas. ¿Cuándo termina?"
 },
 "duration-lasts-125": {
  "en": "It lasts two hours and five minutes. When does it end?",
  "es": "Dura dos horas y cinco minutos. ¿Cuándo termina?"
 },
 "duration-lasts-130": {
  "en": "It lasts two hours and ten minutes. When does it end?",
  "es": "Dura dos horas y diez minutos. ¿Cuándo termina?"
 },
 "duration-lasts-135": {
  "en": "It lasts two hours and fifteen minutes. When does it end?",
  "es": "Dura dos horas y quince minutos. ¿Cuándo termina?"
 },
 "duration-lasts-150": {
  "en": "It lasts two hours and thirty minutes. When does it end?",
  "es": "Dura dos horas y treinta minutos. ¿Cuándo termina?"
 },
 "duration-lasts-155": {
  "en": "It lasts two hours and thirty-five minutes. When does it end?",
  "es": "Dura dos horas y treinta y cinco minutos. ¿Cuándo termina?"
 },
 "duration-lasts-160": {
  "en": "It lasts two hours and forty minutes. When does it end?",
  "es": "Dura dos horas y cuarenta minutos. ¿Cuándo termina?"
 },
 "duration-lasts-165": {
  "en": "It lasts two hours and forty-five minutes. When does it end?",
  "es": "Dura dos horas y cuarenta y cinco minutos. ¿Cuándo termina?"
 }
};
const DURATION_RECORDING_IDS=Object.keys(DURATION_NARRATION_TEXT);
if(DURATION_RECORDINGS_READY)INSTRUCTION_IDS.push(...DURATION_RECORDING_IDS);
function durationNarrationPlan({durationKind,estimateIndex,art,start,duration}){
 const pad=(n,w)=>String(n).padStart(w,'0');
 if(durationKind==='estimate')return ['duration-estimate-'+pad(estimateIndex,2)];
 if(durationKind==='sort'||durationKind==='timeline')return ['duration-'+durationKind];
 if(durationKind==='story')return ['duration-start-'+art+'-'+pad(start,4),'duration-lasts-'+pad(duration,3)];
 return [];
}
