import {adaptationEngine,deriveFromHealth,advanceRotation,ORDER} from './checkin-logic.js';

const groups={Legs:/squat|deadlift|thrust|lunge|calf|glute|hamstring/i,Back:/row|pulldown|pullover|superman/i,Chest:/bench|floor press|push.up|fly|chest/i,Pull:/row|pulldown|curl|reverse fly|pull.apart/i,Push:/press|lateral raise|triceps|push.up/i,Rotation:/dead bug|woodchop|bird dog|twist|thread the needle/i};
const phases={period:'menstrual',menstrual:'menstrual',follicular:'follicular',ovulation:'ovulation',luteal:'luteal'};
const energyCode=v=>['high','med','low'].includes(v)?v:Number(v)<=2?'low':Number(v)>=4?'high':'med';
const moodCode=v=>({Happy:'good',Calm:'good',Okay:'neutral',Low:'low',Stressed:'low',good:'good',neutral:'neutral',low:'low'})[v]||'neutral';
const queueFor=state=>Array.isArray(state.rotationQueue)&&state.rotationQueue.length===ORDER.length&&new Set(state.rotationQueue).size===ORDER.length&&state.rotationQueue.every(g=>ORDER.includes(g))?state.rotationQueue.slice():ORDER.slice();
const roundCount={F:{45:4,30:3,20:2,10:1},S:{45:3,30:3,20:2,10:1},G:{45:2,30:2,20:2,10:0}};

export function normalizeCheckin(state){
 const c=state.checkIn||{},derived=deriveFromHealth(c.health||state.health),energy=c.energy??(derived?.energy||state.energy),phase=phases[c.cycle_phase||c.cycle];
 const rawTime=Number(c.time_min??c.time??state.time),time=[45,30,20,10].find(t=>rawTime>=t)||10;
 const allowed=['legs','back','chest','shoulders_arms','core'];
 return {checkin:{cycle_phase:phase||'menstrual',energy:energyCode(energy),mood:moodCode(c.mood),aches:[...new Set((Array.isArray(c.aches)?c.aches:[]).filter(a=>allowed.includes(a)))],time_min:time},derived,phaseRecorded:!!phase,requestedMinutes:rawTime};
}
const recovery=()=>[{id:'adapt-stretch',name:'Gentle standing stretch',sets:1,reps:5,kg:0,note:'Five slow, comfortable repetitions. Skip anything that hurts.'},{id:'adapt-shoulders',name:'Seated shoulder roll',sets:1,reps:8,kg:0,note:'Keep your breathing relaxed.'},{id:'adapt-ankles',name:'Gentle ankle circle',sets:1,reps:8,kg:0,note:'Reps per side. A little movement is enough.'}];
function routineMovements(state,group,aches,desired){
 const chosen=state.routines.find(r=>r.id===state.selected)||state.routines[0],recipes=[...(chosen?[chosen]:[]),...state.routines.filter(r=>r!==chosen)];let preferred=null;
 for(const routine of recipes){const comfortable=routine.exercises.filter(ex=>!affected(ex,aches));if(comfortable.length>=desired)return {routine,exercises:comfortable.map(ex=>({...ex}))};if(!preferred&&comfortable.length)preferred={routine,exercises:comfortable.map(ex=>({...ex}))};}
 if(preferred)return preferred;
 for(const routine of recipes){if(routine.exercises.length)return {routine,exercises:routine.exercises.map(ex=>({...ex}))};}
 return preferred||{routine:chosen,exercises:[]};
}
function affected(ex,aches){return aches.some(area=>({legs:groups.Legs,back:/row|deadlift|pulldown|pullover|superman|woodchop|twist/i,chest:groups.Chest,shoulders_arms:/press|row|pulldown|curl|fly|triceps|raise|push.up|pull.apart/i,core:groups.Rotation})[area]?.test(ex.name));}

export function adaptedRecommendation(state){
 if(!state.routines?.length)return null;
 const normalized=normalizeCheckin(state),{checkin,derived}=normalized,rotation=queueFor(state),result=adaptationEngine(checkin,rotation);
 const trace=result.trace.map(row=>row.slice());
 if(!normalized.phaseRecorded)trace.unshift([1,'adapter-phase','Cycle phase not recorded: use the baseline grid without inferring a phase.']);
 if(normalized.requestedMinutes!==checkin.time_min)trace.unshift([1,'adapter-time',`${normalized.requestedMinutes} minutes available: use the ${checkin.time_min}-minute time band without exceeding it.`]);
 if(derived)trace.unshift([1,'adapter-health',`Health-derived energy: ${derived.energy}. Explicit check-in energy takes precedence.`]);
 let exercises,kind=result.kind,moves=result.moves;const desired=checkin.time_min>=45?4:checkin.time_min>=30?3:checkin.time_min>=20?2:1,source=routineMovements(state,result.group,checkin.aches,desired);
 if(!source.exercises.length){exercises=recovery();kind='restore';moves=false;trace.push([5,'adapter-movements','No comfortable movement remains in the saved routines. Offer gentle recovery movements and keep the rotation unchanged.']);}
 else if(kind==='restore')exercises=source.exercises.slice(0,3).map(ex=>({...ex,sets:1,note:[ex.note,'One easy set, at a comfortable pace.'].filter(Boolean).join(' ')}));
 else{const rounds=kind==='flow'?(checkin.time_min>=45?4:Math.max(1,Math.round(checkin.time_min/10))):roundCount[result.tier][checkin.time_min];exercises=source.exercises.slice(0,kind==='express'?Math.min(3,desired):desired).map(ex=>({...ex,sets:rounds,note:[ex.note,result.cue].filter(Boolean).join(' ')}));}
 const restore=kind==='restore',title=restore?'A softer kind of strong':`${result.tierName} ${source.routine?.name||result.group}`;
 let reason=normalized.phaseRecorded?result.line:result.line.replace(' + period week','');
 if(normalized.requestedMinutes!==checkin.time_min)reason+=` Fitted to ${checkin.time_min} minutes within your ${normalized.requestedMinutes}-minute window.`;
 if(restore&&result.kind!=='restore')reason='Your saved routine had no comfortable movements for today, so gentle recovery movements are ready instead.';
 const workout={...result,kind,moves,title,trace};
 const sourceRoutineId=source.exercises.length?source.routine?.id||state.selected:null;
 return {title,type:restore?'Recovery':result.tierName,minutes:checkin.time_min,reason,routineId:source.routine?.id||state.selected,sourceRoutineId,exercises,adaptation:{checkin,derived,workout,queue:rotation,phaseRecorded:normalized.phaseRecorded,sourceRoutineId}};
}
export function completedRotation(state,session){
 const a=session.adaptation;if(!a?.workout)return queueFor(state);
 return advanceRotation(queueFor(state),a.workout);
}
