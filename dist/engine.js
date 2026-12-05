export const uid = () => globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const clone = value => JSON.parse(JSON.stringify(value));
const ex = (name,sets,reps,kg,note) => ({id:uid(),name,sets,reps,kg,note});
export function initialState(){
  return {version:1,energy:3,time:35,cycle:'off',selected:'lower',routines:[
    {id:'lower',name:'Lower body love',tag:'Strength',description:'A steady session for legs, glutes & a little confidence.',color:'peach',exercises:[ex('Romanian deadlift',3,10,20,'Keep the movement slow and controlled.'),ex('Bulgarian split squat',3,8,6,'Reps per side. Use support for balance if helpful.'),ex('Hip thrust',3,12,20,'Pause briefly at the top.'),ex('Seated calf raise',3,12,10,'Move through a comfortable range.')]},
    {id:'upper',name:'Upper body glow',tag:'Strength',description:'Push, pull and build at your own pace.',color:'lilac',exercises:[ex('Lat pulldown',3,10,20,'Choose a comfortable grip.'),ex('Dumbbell shoulder press',3,10,5,'Keep the movement controlled.'),ex('Seated cable row',3,12,15,'Pause briefly as you pull.'),ex('Biceps curl',2,12,4,'Keep elbows close to your body.')]},
    {id:'full',name:'A little of everything',tag:'Strength',description:'A balanced full-body session for busy days.',color:'mint',exercises:[ex('Goblet squat',3,10,8,'Stay within a comfortable range.'),ex('Dumbbell bench press',3,10,6,'Move steadily without rushing.'),ex('Seated cable row',3,12,15,'Keep your torso steady.'),ex('Dead bug',2,10,0,'Reps per side. Slow and controlled.')]}
  ],session:null,history:[]};
}
export function recommend(state){
  const energy=Number(state.energy),time=Number(state.time);
  if(energy===1)return {title:'A softer kind of strong',type:'Recovery',minutes:Math.min(time,20),reason:'Your energy is low. Keep it optional: gentle movement, more rest, or a rest day.',sets:1,routineId:'recovery',exercises:[ex('Gentle standing stretch',1,5,0,'Five slow, comfortable repetitions. Skip anything that hurts.'),ex('Seated shoulder roll',1,8,0,'Keep your breathing relaxed.'),ex('Gentle ankle circle',1,8,0,'Reps per side. A little movement is enough.')]};
  const r=state.routines.find(x=>x.id===state.selected)||state.routines[0];
  if(!r)return null;
  const light=energy===2;
  const count=time===20?Math.min(3,r.exercises.length):r.exercises.length;
  return {title:r.name,type:light?'Lighter strength':'Strength',minutes:light?Math.min(time,30):time,reason:light?'A lighter version of your routine, with fewer sets and room to rest. Pick a comfortable weight.':energy>=4?'You’ve got some energy to work with. Follow your planned routine and focus on steady, controlled reps.':'A steady session at your pace. Follow your planned sets and adjust the weight to how you feel.',routineId:r.id,exercises:r.exercises.slice(0,count).map(x=>({...clone(x),sets:light?Math.min(x.sets,2):time===20?Math.min(x.sets,2):x.sets})),sets:light?2:3};
}
export function makeSession(plan,state){return {id:uid(),title:plan.title,startedAt:new Date().toISOString(),energy:state.energy,checkIn:state.checkIn?.date===new Date().toDateString()?{energy:state.energy,mood:state.checkIn.mood||null,cycle:state.checkIn.cycle||null}:null,plannedMinutes:plan.minutes,exercises:plan.exercises.map(x=>({...x,difficulty:null,sets:Array.from({length:x.sets},()=>({reps:x.reps,kg:x.kg,done:false}))}))};}
export function validSet(set){return Number.isFinite(Number(set.reps))&&Number(set.reps)>=1&&Number(set.reps)<=100&&Number.isInteger(Number(set.reps))&&set.reps!==''&&Number.isFinite(Number(set.kg))&&Number(set.kg)>=0&&Number(set.kg)<=1000&&set.kg!=='';}
export function sessionSummary(session){const sets=session.exercises.flatMap(x=>x.sets);return {done:sets.filter(x=>x.done).length,total:sets.length,volume:sets.filter(x=>x.done).reduce((n,x)=>n+Number(x.reps)*Number(x.kg),0),exercises:session.exercises.filter(x=>x.sets.some(s=>s.done)).length};}
export function isRoutineComplete(session){const sets=session?.exercises?.flatMap(x=>x.sets)||[];return sets.length>0&&sets.every(x=>x.done&&validSet(x));}
export function validCardio(data){if(!['Treadmill','Bike','Elliptical','Rower','Other'].includes(data.machine))return 'Choose a machine.';if(!Number.isFinite(Number(data.duration))||Number(data.duration)<=0||Number(data.duration)>600)return 'Enter a duration between 0.1 and 600 minutes.';for(const [key,max] of [['distance',500],['incline',30],['speed',60]]){if(data[key]!==''&&data[key]!=null&&(!Number.isFinite(Number(data[key]))||Number(data[key])<0||Number(data[key])>max))return `Check your ${key}; use a number from 0 to ${max}.`;}return '';}
