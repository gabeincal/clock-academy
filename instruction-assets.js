'use strict';
// Local bilingual narration assets; shared by the browser, service worker and native build.
const INSTRUCTION_IDS=["am","balloon-listen","balloon-read","balloon-set","books-listen","books-read","books-set","bubbles-listen","bubbles-read","bubbles-set","bunny-listen","bunny-read","bunny-set","bus-listen","bus-read","bus-set","cake-listen","cake-read","cake-set","carnival-listen","carnival-read","carnival-set","chickens-listen","chickens-read","chickens-set","choose-answer","cookies-listen","cookies-read","cookies-set","digital-12","digital-24","dino-listen","dino-read","dino-set","dog-listen","dog-read","dog-set","dragon-listen","dragon-read","dragon-set","elapsed-advanced","elapsed-end","elapsed-intro","elapsed-start","fairy-listen","fairy-read","fairy-set","flowers-listen","flowers-read","flowers-set","food-005","food-010","food-015","food-020","food-025","food-030","food-045","food-060","food-090","food-120","giraffe-listen","giraffe-read","giraffe-set","icecream-listen","icecream-read","icecream-set","memory","movie-listen","movie-read","movie-set","pancakes-listen","pancakes-read","pancakes-set","penguins-listen","penguins-read","penguins-set","picnic-listen","picnic-read","picnic-set","pirate-listen","pirate-read","pirate-set","pizza-listen","pizza-read","pizza-set","plane-listen","plane-read","plane-set","pm","potion-listen","potion-read","potion-set","quick","robot-listen","robot-read","robot-set","rocket-listen","rocket-read","rocket-set","routine","sail-listen","sail-read","sail-set","soccer-listen","soccer-read","soccer-set","speed","stars-listen","stars-read","stars-set","time-limit-010","time-limit-015","time-limit-030","train-listen","train-read","train-set"];
function timedChallengeLimit(lvl){return [30,30,15,15,10][lvl]??10}
function instructionPlan({mode,questId,time,variant=0,level=0,wait,start,finish}){
 const clock=t=>((t%720)+720)%720;
 const deadline='time-limit-'+String(timedChallengeLimit(level)).padStart(3,'0');
 const period=t=>((t%1440)+1440)%1440<720?'am':'pm';
 switch(mode){
  case 'read':return [questId+'-read','choose-answer'];
  case 'set':case 'listen':return [questId+'-'+mode,clock(time)];
  case 'digital':return [questId+'-read',variant===0?'digital-24':'digital-12','choose-answer'];
  case 'quick':return ['quick',clock(time),deadline];
  case 'memory':case 'routine':return [mode];
  case 'speed':return ['speed','choose-answer',deadline];
  case 'food':return ['food-'+String(wait).padStart(3,'0')];
  case 'elapsed':return level===4?['elapsed-advanced','choose-answer']:['elapsed-intro','elapsed-start',clock(start),period(start),'elapsed-end',clock(finish),period(finish),'choose-answer'];
  default:return [];
 }
}
