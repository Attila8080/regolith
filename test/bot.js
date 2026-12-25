const fs=require('fs');eval(['rules','trees','events','people','needs'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n')+`
function bot(opts){newGame(opts);const FAV=pick(LAB),WANT={mars:pick(['conquer','peace','sealoff']),end:pick(['heal','stars','stay'])};const t={};const mark=k=>t[k]=t[k]||Math.round(S.day);
 while(!S.over&&S.day<1500){tick();
  if(S.raid){ const at=S.raid.at; auto(); continue}
  if(S.ev){const e=EVENTS[S.ev.id];const o=e.c.map((c,i)=>i).filter(i=>!e.c[i].need||!e.c[i].need());choose(S.ev.id==='mars'||S.ev.id==='free'?0:S.ev.id==='breach'?0:pick(o));S.ev=null;continue}
  if(S.day%1)continue;
  if(S.day%6===0){for(const c of S.crew)if(!c.post){const j=Object.keys(POSTS).find(j=>!S.crew.some(o=>o.post===j));if(j)assign(c,j)} for(const w in S.sites){const c=S.crew.find(fit);if(c)sendOfficer(c,w)} const l=pick(Object.keys(DECREES));if(Math.random()<.4)sign(l)}
  if(S.plagueSeen&&!topicBlock('vaccine')&&S.topic!=='vaccine')studyNow('vaccine');
  if(S.day%3===0){for(const k of inTree('story'))if(TOPICS[k].act&&!topicBlock(k)&&(!TOPICS[k].fork||k===WANT[TOPICS[k].fork]))decide(k);const b=pick(Object.keys(BRANCH));if(points()>0)buyCmd(b,pick([0,1]));for(const c of S.crew)buySkill(c,c.sk&&c.sk[1]?1:c.id%2);while(S.tech.envoy&&!won()&&can(GIFT)&&S.stock.Ti>90)gift();}
  if(S.over)break;
  if(!S.topic){for(const k of['terra','starship','sky','ark','carrier','envoy','mines'])if(!shutOut(k)&&TOPICS[k].req.every(r=>studied(r)||S.tech[r])&&!S.plan.length)plan(k);nextTopic();}
  if(!S.topic){const o=['probe','solar2','hopper','gun','seed','mine','skiff','cells','radar','fighter','dome','lab','hauler','ion','solar3','clinic','hydro','plasma','robots','bunk','tools','belts','laser','helium','arm','grid','smelter','gene','solar4','drill','cast'].filter(canStudy);const all=Object.keys(TOPICS).filter(canStudy).sort((a,b)=>costOf(a)-costOf(b));const k=o[0]||(Math.random()<.7?all.find(q=>TOPICS[q].t===FAV):0)||all[0];if(k)studyNow(k)}
  const p=maxPower()-lifePower();const g=Math.min(guardNeed(),p*.25)|0;const L=S.topic?.35:0;S.alloc={guard:g,lab:(p-g)*L|0,build:(p-g)*(S.queue.length?.3:0)|0,mining:0};S.alloc.mining=Math.max(0,sparePower()|0);
  const cargo=S.ships.filter(s=>['skiff','hauler'].includes(s.t)).length;
  const tryB=k=>{if(S.tech[k]&&!itemBlock(k)&&S.queue.length<3){order(k);return 1}};
  const unk=Object.keys(WORLDS).filter(w=>!S.known[w]&&!['mars','venus','earth','belt','pluto'].includes(w));
  const need=['Cr','Ag','U'].filter(e=>!alive().some(w=>mins(w)[e]));
  const targets=Object.keys(S.known).filter(w=>!WORLDS[w].no&&!S.col[w]&&!S.ships.some(s=>s.to===w)&&Object.keys(mins(w)).some(e=>need.includes(e)));
  if(S.tech.terra&&!S.terra){tryB('terra')} 
  if(S.green>=1)tryB('ark');
  if(alive().some(k=>S.col[k].sick)&&!S.vacc&&!S.queue.some(q=>q.k==='vaccine'))tryB('vaccine');
  if(!have('solar2'))tryB('solar2'); if(count('hopper')<2)tryB('hopper'); if(need.length&&unk.length&&count('probe')<2)tryB('probe');
  if(targets.length&&count('seed')<1)tryB('seed'); if(cargo<alive().length)(tryB('hauler')||tryB('skiff'));
  if(S.war&&S.arms.gun<Math.min(8,2+S.raids))tryB('gun'); if(count('laser')<2)tryB('laser');
  if(S.tech.mines)tryB('mines');if(S.tech.starship)tryB('starship');if(S.tech.sky)tryB('sky'); if(!['terra','starship','sky'].some(k=>S.tech[k]&&!count(k)))for(const k in ITEMS)if(TOPICS[k].last)tryB(k); for(const k of['solar3','solar4','mine','lab','dome'])if(!count(k)||have(k)<2)tryB(k);
  if(count('carrier')<1&&!won())tryB('carrier'); if(S.war&&S.arms.fighter<(S.tech.carrier?20:6)&&S.last!==2&&(S.stock.Ti>50))tryB('fighter');
  for(const s of [...S.ships]){if(!free(s)||s.at!=='moon'||s.run)continue;
   if(s.t==='probe'&&unk.length){const e=need.find(e=>!rareSeen(e));const l=unk.filter(w=>!S.ships.some(o=>o.to===w)&&(!e||RARE[e].includes(w)));if(l.length)send(s,l.sort((a,b)=>dist('moon',a)-dist('moon',b))[0])}
   if(s.t==='hopper')send(s,'belt',1); if(s.t==='seed'&&targets.length)send(s,targets[0]);
   if(['skiff','hauler'].includes(s.t)){const a=alive().filter(w=>w!=='mars').sort((a,b)=>S.ships.filter(o=>o.run===a).length-S.ships.filter(o=>o.run===b).length);const k=a.find(w=>S.col[w].sick&&S.vacc)||a[0];if(k)send(s,k,1)}
   if(s.t==='carrier'&&S.arms.fighter>=12)send(s,'mars'); if(s.t==='terra')send(s,'earth'); if(s.t==='ark')send(s,'earth');}
  if(S.vacc){const s=S.ships.find(s=>s.t==='skiff'||s.t==='hauler');const k=alive().find(w=>S.col[w].sick);if(s&&k&&s.run!==k&&!S.ships.some(o=>o.vacc))s.run=k}
  {const p=journey().pc;for(const q of [10,20,30,40,50,60,70,80,90])if(p>=q)mark('p'+q)}
  if(S.war)mark('war');if(won())mark('mars');if(S.pick.mars)mark('pm');if(S.tech.carrier||S.tech.envoy||S.tech.mines)mark('tm');if(S.pick.end)mark('pe');if(S.tech.terra||S.tech.starship||S.tech.sky)mark('te');if(have('starship')||have('sky')||S.terra)mark('be');if(S.founded)mark('col1');if(S.founded>=3)mark('col3');if(S.tech.hauler)mark('hauler');if(S.tech.carrier)mark('carrT');if(count('carrier'))mark('carr');if(S.tech.terra)mark('terraT');if(S.terra)mark('terra');
 }
 return{techs:Object.keys(S.tech).length,techn:techs(),chap:LAB.map(chapters).join(''),want:WANT,prac:Object.keys(TRACKS).map(t=>S.prac[t].length).join(''),cnt:[S.shot,Math.round(S.dug),S.flown,S.made],mast:LAB.filter(mastered).length,hope:S.hope|0,done:S.done,perks:Object.keys(S.perks).length,myst:S.myst.ch,kind:S.myst.kind,crew:S.crew.length,rk:S.crew.map(c=>c.rk).join(''),fallen:S.fallen.length,law:Object.keys(S.law).length,trip:S.tripped,med:medalSum(),why:S.over&&S.over.why,dbg:S.over?'':JSON.stringify({rare:S.rare,known:Object.keys(S.known),col:Object.fromEntries(Object.entries(S.col).map(([k,c])=>[k,[c.pop|0,c.sick,c.stock]])),ships:S.ships.map(s=>[s.t,s.at,s.to,s.run,s.wait,s.wing]),q:S.queue}),win:S.over?S.over.win:'time',day:Math.round(S.day),pop:Math.round(S.pop),raids:S.raids,hull:Math.round(S.hull),...t,st:Object.entries(S.stock).map(([k,v])=>k+Math.round(v)).join(' ')}}
const N=+process.argv[2]||40,OPT={lv:process.argv[3]?+process.argv[3]:1,cmd:process.argv[4]};const o=[];for(let i=0;i<N;i++)o.push(bot(OPT));const av=f=>+(o.reduce((a,x)=>a+f(x),0)/N).toFixed(1),W=o.filter(x=>x.win===1),D=W.map(x=>x.day).sort((a,b)=>a-b);
console.log(JSON.stringify(OPT),'won',W.length,'lost',o.filter(x=>x.win===0).length,'stuck',o.filter(x=>x.win==='time').length,'median day',D[D.length>>1],'hope',av(x=>x.hope),'requests',av(x=>x.done),'perks',av(x=>x.perks),'officers lost',av(x=>x.fallen),'medals',av(x=>x.med),'raids',av(x=>x.raids),'pop',av(x=>x.pop),'techs',av(x=>x.techn),'chapters',av(x=>[...x.chap].reduce((a,b)=>a+ +b,0)),'practice',[0,1,2,3].map(i=>av(x=>+x.prac[i])).join('/'),'counts',[0,1,2,3].map(i=>av(x=>x.cnt[i])).join('/'),'mastered',av(x=>x.mast),'median mars/terra',W.map(x=>x.mars).sort((a,b)=>a-b)[W.length>>1],W.map(x=>x.day).sort((a,b)=>a-b)[W.length>>1]);
for(const f of['mars','end'])console.log(f,Object.entries(o.reduce((a,x)=>{const k=x.want[f];(a[k]=a[k]||[]).push(x);return a},{})).map(([k,l])=>k+' won '+l.filter(x=>x.win===1).length+'/'+l.length+' day '+l.filter(x=>x.win===1).map(x=>x.day).sort((a,b)=>a-b)[l.filter(x=>x.win===1).length>>1]).join(', '));
console.log('median day of',['pm','tm','mars','pe','te','be','day'].map(k=>k+' '+W.map(x=>x[k]).sort((a,b)=>a-b)[W.length>>1]).join(', '));
console.log('bar reaches',[10,20,30,40,50,60,70,80,90].map(q=>q+'% day '+W.map(x=>x['p'+q]||x.day).sort((a,b)=>a-b)[W.length>>1]).join(', '));
const y={};o.filter(x=>x.win===0).forEach(x=>{const k=x.why.slice(0,30)+(x.day/50|0)*50;y[k]=(y[k]||0)+1});if(Object.keys(y).length)console.log(y);
if(process.argv[5])o.filter(x=>x.win==='time').slice(0,2).forEach(x=>console.log(x.st,x.dbg.slice(x.dbg.indexOf('"ships"'))))`);
