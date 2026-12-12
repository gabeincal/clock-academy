'use strict';
// Local bilingual narration assets; shared by the browser, service worker and native build.
const INSTRUCTION_IDS=["am","balloon-at","balloon-listen","balloon-read","balloon-set","books-at","books-listen","books-read","books-set","bubbles-at","bubbles-listen","bubbles-read","bubbles-set","bunny-at","bunny-listen","bunny-read","bunny-set","bus-at","bus-listen","bus-read","bus-set","cake-at","cake-listen","cake-read","cake-set","carnival-at","carnival-listen","carnival-read","carnival-set","chickens-at","chickens-listen","chickens-read","chickens-set","choose-answer","cookies-at","cookies-listen","cookies-read","cookies-set","digital-12","digital-24","dino-at","dino-listen","dino-read","dino-set","dog-at","dog-listen","dog-read","dog-set","dragon-at","dragon-listen","dragon-read","dragon-set","elapsed-advanced","elapsed-end","elapsed-intro","elapsed-start","fairy-at","fairy-listen","fairy-read","fairy-set","flowers-at","flowers-listen","flowers-read","flowers-set","food-005","food-010","food-015","food-020","food-025","food-030","food-045","food-060","food-090","food-120","giraffe-at","giraffe-listen","giraffe-read","giraffe-set","icecream-at","icecream-listen","icecream-read","icecream-set","memory","movie-at","movie-listen","movie-read","movie-set","pancakes-at","pancakes-listen","pancakes-read","pancakes-set","penguins-at","penguins-listen","penguins-read","penguins-set","picnic-at","picnic-listen","picnic-read","picnic-set","pirate-at","pirate-listen","pirate-read","pirate-set","pizza-at","pizza-listen","pizza-read","pizza-set","plane-at","plane-listen","plane-read","plane-set","pm","potion-at","potion-listen","potion-read","potion-set","quick","robot-at","robot-listen","robot-read","robot-set","rocket-at","rocket-listen","rocket-read","rocket-set","routine","sail-at","sail-listen","sail-read","sail-set","set-this-time","soccer-at","soccer-listen","soccer-read","soccer-set","speed","stars-at","stars-listen","stars-read","stars-set","time-limit-010","time-limit-015","time-limit-030","train-at","train-listen","train-read","train-set"];
// Contextual Spanish time recordings use "a la/a las" instead of "es la/son las".
const CONTEXT_TIME_FILES=Array.from({length:720},(_,t)=>'audio/es/context/'+String(Math.floor(t/60)||12).padStart(2,'0')+String(t%60).padStart(2,'0')+'.mp3');
function timedChallengeLimit(lvl){return [30,30,15,15,10][lvl]??10}
function instructionPlan({mode,questId,time,variant=0,level=0,wait,start,finish}){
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
  case 'elapsed':return level===4?['elapsed-advanced','choose-answer']:['elapsed-intro','elapsed-start',clock(start),period(start),'elapsed-end',clock(finish),period(finish),'choose-answer'];
  default:return [];
 }
}
