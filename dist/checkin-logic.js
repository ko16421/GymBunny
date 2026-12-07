// Adaptation rules transcribed without rule changes from bunny-checkin-module.html.
// The prototype's demo health data and voice helpers are available to the app,
// but its separate UI is intentionally not mounted here.
export const ORDER=['Legs','Back','Chest','Pull','Push','Rotation','Stretch'];
export const GRID={menstrual:['FFS','SSS','GGG'],follicular:['FFS','FSS','SGG'],ovulation:['FFS','FSS','SGG'],luteal:['FSS','SSG','GGG']};
const EN=['high','med','low'],MO=['good','neutral','low'];
export const TN={F:'Full',S:'Standard',G:'Gentle'};
const RANK={G:0,S:1,F:2};
const PH={menstrual:'Menstrual',follicular:'Follicular',ovulation:'Ovulation',luteal:'Luteal'};
const PHWHY={menstrual:'period week',follicular:'follicular phase',ovulation:'ovulation week',luteal:'luteal phase'};
const ELAB={high:'High',med:'Medium',low:'Low'};
export const AREA={legs:'legs',back:'back',chest:'chest',shoulders_arms:'shoulders/arms',core:'core'};
export const HURTS={legs:['Legs'],back:['Back','Rotation'],chest:['Chest','Push'],shoulders_arms:['Pull','Push'],core:['Rotation']};
export const TIMEFIT={F:{45:'4 rounds, with pauses',30:'3 rounds, with pauses',20:'2 rounds as supersets, short rest',10:'Express: 1 round of 3 key moves'},S:{45:'3 rounds + finisher',30:'3 rounds',20:'2 rounds as supersets',10:'Express: 1 round of 3 key moves'},G:{45:'2 rounds + mobility',30:'2 rounds',20:'2 rounds',10:'10-min Restore stretch'}};
export const DEMO_HEALTH_DATA={day:3,phase:'menstrual',sleep:[7.2,6.8,7.5,7.0,6.4,6.9,5.7],hrv:[46,44,47,45,43,44,38],rhr:[60,61,60,59,61,60,64]};
let queue=ORDER.slice();

function avg(a){return a.reduce((x,y)=>x+y,0)/a.length}
function hm(v){const h=Math.floor(v);return h+'h '+String(Math.round((v-h)*60)).padStart(2,'0')+'m'}
export function deriveHealth(HD){
 const sl=HD.sleep[HD.sleep.length-1],hv=HD.hrv[HD.hrv.length-1],base=avg(HD.hrv.slice(0,-1)),pct=Math.round((hv-base)/base*100);
 const energy=(sl<6||hv<base*.9)?'low':(sl>=7&&hv>=base)?'high':'med';
 const why=energy==='low'?'Slept '+hm(sl)+(hv<base*.9?' and HRV is '+(-pct)+'% below your usual':'')+'.':energy==='high'?'Slept '+hm(sl)+' and HRV is at or above your usual.':'Sleep and HRV are near your usual.';
 return {energy,phase:HD.phase,day:HD.day,sleep:sl,hrv:hv,hrvUsual:Math.round(base),pct,why};
}
export function deriveFromHealth(data){
 if(!data||!Array.isArray(data.sleep)||!Array.isArray(data.hrv)||data.sleep.length<1||data.hrv.length<2||!data.sleep.every(x=>Number.isFinite(x)&&x>=0)||!data.hrv.every(x=>Number.isFinite(x)&&x>0))return null;
 return deriveHealth(data);
}

export function adaptationEngine(ck,q){
 q=q||queue;const tr=[],due=q[0],tm=ck.time_min,ei=EN.indexOf(ck.energy),mi=MO.indexOf(ck.mood);
 tr.push([2,'2',due+' is at the front of the rotation.']);
 let group=due,deep=false,skipped=null;const ac=ck.aches||[];
 if(ac.length>=3){deep=true;tr.push([3,'3b','Aches in 3+ areas: Deep Stretch.']);}
 else{const ok=q.find(g=>!ac.some(a=>HURTS[a].indexOf(g)>=0));
  if(!ok){deep=true;tr.push([3,'3b','No pain-free group: Deep Stretch.']);}
  else if(ok!==due){group=ok;skipped=due;tr.push([3,'3a','Sore '+ac.map(a=>AREA[a]).join(' & ')+' hit '+due+': skip to '+ok+'. '+due+' stays first in line.']);}
  else tr.push([3,'3',ac.length?'Aches don\'t affect '+due+'. Keep it.':'No aches. Keep '+due+'.']);}
 const base='FSG'[ei],t0=GRID.menstrual[ei][mi],cell=GRID[ck.cycle_phase][ei][mi],ph=ck.cycle_phase,tier=cell,why=[ELAB[ck.energy].toLowerCase()+' energy'];
 tr.push([4,'4a',ELAB[ck.energy]+' energy: base tier '+TN[base]+'.']);
 if(ck.mood==='low'){why.push('low mood');tr.push([4,'4b',t0!==base?'Low mood drops one tier: '+TN[t0]+'.':'Low mood noted. Mood alone never drops below Standard.']);}
 if(ph==='menstrual'){why.push(PHWHY[ph]);tr.push([4,'4d+','Menstrual: no automatic change.']);}
 else if(RANK[cell]>RANK[t0]){why.push('good mood in your '+PHWHY[ph]);tr.push([4,'4c',PH[ph]+' + good mood lifts one tier: '+TN[cell]+'.']);}
 else if(RANK[cell]<RANK[t0]){why.push(PHWHY[ph]);tr.push([4,'4d','Luteal drops one tier: '+TN[cell]+'.']);}
 else tr.push([4,ph==='luteal'?'4d':'4c',PH[ph]+': grid keeps '+TN[cell]+'.']);
 const offer=ei===2&&mi===2;if(offer)tr.push([4,'4e','Low energy + low mood: offer a swap to Deep Stretch.']);
 let kind,title,plan,cue=null;const tl=tm===45?'45+':tm;
 if(deep){kind='restore';group='Stretch';title='Deep Stretch · Restore';plan=tl+'-min slow stretch';}
 else if(group==='Stretch'){kind='restore';title='Deep Stretch';plan=tl+'-min stretch';}
 else if(group==='Rotation'){kind=tier==='G'?'restore':'flow';title=tier==='G'?'Rotation · Restore':'Rotation Flow';plan=kind==='flow'?(tm>=45?4:Math.max(1,Math.round(tm/10)))+' circuits, 40s on / 20s off':'slow stretch and breathing';}
 else if(tm===10&&tier==='G'){kind='restore';title='10-min Restore stretch';plan='Gentle at 10 min becomes a stretch';}
 else if(tm===10){kind='express';title=TN[tier]+' Express '+group;plan=TIMEFIT[tier][10];}
 else{kind='strength';title=TN[tier]+' '+group;plan=TIMEFIT[tier][tm];}
 tr.push([5,tm===10?'5b':'5a',tl+' min: '+plan+'. Time cuts rounds, never effort.']);
 if(ph==='ovulation'&&group==='Legs'&&kind!=='restore'){cue='Ovulation week: controlled tempo, soft landings, no jumping.';tr.push([5,'5a+','Ovulation + Legs: soft-landing cue.']);}
 const moves=tm>=20&&!deep&&!(kind==='restore'&&group!=='Stretch'&&group!=='Rotation');
 const qnote=moves?(skipped?group+' moves to the back. '+skipped+' stays first for tomorrow.':group+' moves to the back of the queue.'):'Counts for the streak. '+due+' stays first in line.';
 tr.push([6,moves?'6a':'6b',qnote]);
 let line=((kind==='strength'||kind==='express')?TN[tier]+' ':'')+tl+'-min '+title.replace(/^(Full|Standard|Gentle) /,'')+' session: '+why.join(' + ')+'.';
 if(skipped)line+=' '+skipped+' is off today since you\'re sore, so it stays first for tomorrow.';
 if(tm===10)line+=' 10 minutes counts!';
 return {tier:kind==='restore'?'G':tier,tierName:kind==='restore'?'Restore':TN[tier],group,kind,title,plan,line,cue,offer,skipped,moves,qnote,trace:tr};
}
function complete(result){const w=result.workout;if(w.moves)queue=queue.filter(g=>g!==w.group).concat([w.group]);return queue.slice();}
export function advanceRotation(current,workout){queue=current.slice();return complete({workout});}

export const QUESTIONS=[
 {key:'energy',text:"Hey you! 🐰 How's your energy right now?",chips:[['High','high'],['Medium','med'],['Low','low']]},
 {key:'mood',text:'How are you feeling in yourself today?',chips:[['Good','good'],['Okay','neutral'],['Low','low']]},
 {key:'cycle_phase',text:"My notes say day 3, so your period's here. Sound right?",chips:[['Yes, menstrual','menstrual'],['Follicular','follicular'],['Ovulation','ovulation'],['Luteal','luteal']]},
 {key:'aches',text:'Anything sore or achy? Just tell me where.',chips:[['Legs',['legs']],['Back',['back']],['Shoulders/arms',['shoulders_arms']],['Core',['core']],['Chest',['chest']],['Nothing!',[]]]},
 {key:'time_min',text:'Last one! How much time have you got today?',chips:[['10 min',10],['20 min',20],['30 min',30],['45+ min',45]]}];
export const REPLIES={energy:{high:'Love that energy! ⚡',med:'Nice and steady 👌',low:"Totally fair. We'll keep it kind today 💛"},mood:{good:'Yay! 😊',neutral:'Got it 👍',low:'Thanks for telling me. Moving a little can help 💛'},cycle_phase:{menstrual:'Noted 🌸 Gentle movement can help with cramps.',follicular:"Energy's on the rise this week! 🌱",ovulation:'Peak week 💪 Proper warm-up today.',luteal:'Noted 🌙 Steady and kind this week.'},aches:v=>v.length?"Okay, I'll protect your "+v.map(a=>AREA[a]).join(' & ')+' 🩹':'Great, all systems go! 🐰',time_min:v=>v<=10?"10 minutes counts. Let's make it a good one!":(v===45?'45+':v)+' minutes, perfect ⏱️'};
function first(t,rules){for(let i=0;i<rules.length;i++)if(rules[i][1].test(t))return rules[i][0];return null;}
export function parseAnswer(key,raw){const t=raw.toLowerCase();
 if(key==='energy')return first(t,[['low',/not (great|good|much)|tired|knackered|exhausted|drained|sleepy|rough|flat|low/],['high',/buzz|great|amazing|ready|pumped|energetic|loads|lots|high/],['med',/ok|fine|normal|alright|medium|so so|not bad|average|middle/]]);
 if(key==='mood')return first(t,[['low',/not (great|good)|sad|stress|down|anxious|rubbish|awful|bad|low|upset/],['good',/good|great|happy|amazing|brilliant|positive/],['neutral',/ok|fine|meh|alright|so so|neutral|normal/]]);
 if(key==='cycle_phase')return first(t,[['ovulation',/ovulat|mid|middle|peak/],['follicular',/follic|after my period|just finished/],['luteal',/luteal|pms|before my period|late/],['menstrual',/yes|yeah|yep|right|correct|period|bleed|menstrua/]]);
 if(key==='aches'){const map=[['legs',/leg|knee|calf|calves|quad|hamstring|thigh|glute/],['back',/back/],['chest',/chest/],['shoulders_arms',/shoulder|arm|wrist|elbow/],['core',/stomach|abs|core|tummy|period cramp/]];const hits=map.filter(m=>m[1].test(t)).map(m=>m[0]);if(hits.length)return hits;return /\b(no|nope|nothing|none|fine|all good|not really)\b/.test(t)?[]:null;}
 if(key==='time_min'){let m=(t.match(/\d+/)||[])[0];m=m?+m:first(t,[[30,/half an hour|thirty/],[45,/hour|ages|loads|plenty|forty/],[20,/twenty/],[15,/fifteen/],[10,/ten|quick|not much|short|little/]]);if(m==null)return null;return m>=40?45:[10,20,30].reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a);}
 return null;
}
