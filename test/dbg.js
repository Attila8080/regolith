const fs=require('fs');eval(['rules','events'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n')+`
function bot(){newGame();const t={};const mark=k=>t[k]=t[k]||Math.round(S.day);
 while(!S.over&&S.day<1500){const B=JSON.stringify(S.ships);tick();{const z=S.ships.find(s=>['skiff','hauler'].includes(s.t)&&s.at&&s.at!=='moon'&&!s.to);if(z&&!globalThis.DD){globalThis.DD=1;console.log('STUCK',S.day,JSON.stringify(z),B,JSON.stringify(S.col),JSON.stringify(S.news.slice(0,4)))}}
  if(S.raid){ const at=S.raid.at; auto(); if(at==='mars'&&S.mars==='ours')mark('mars');continue}
  if(S.ev){const e=EVENTS[S.ev.id];const o=e.c.map((c,i)=>i).filter(i=>!e.c[i].need||!e.c[i].need());choose(S.ev.id==='mars'||S.ev.id==='free'?0:pick(o));S.ev=null;continue}
  if(S.day%1)continue;
  if(!S.topic){const o=['probe','solar2','hopper','gun','seed','mine','skiff','fighter','dome','vaccine','lab','hauler','solar3','laser','solar4','carrier','terra','ark'].filter(k=>!topicBlock(k)&&!(TOPICS[k].hide&&TOPICS[k].hide()));if(S.plagueSeen&&o.includes('vaccine'))S.topic='vaccine';else S.topic=o[0]||null}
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
  for(const k of['solar3','solar4','mine','lab','dome'])if(!count(k)||have(k)<2)tryB(k);
  if(count('carrier')<1&&S.mars!=='ours')tryB('carrier'); if(S.war&&S.arms.fighter<(S.tech.carrier?20:6)&&S.last!==2&&(S.stock.Ti>50))tryB('fighter');
  for(const s of [...S.ships]){if(!free(s)||s.at!=='moon'||s.run)continue;
   if(s.t==='probe'&&unk.length){const e=need.find(e=>!rareSeen(e));const l=unk.filter(w=>!S.ships.some(o=>o.to===w)&&(!e||RARE[e].includes(w)));if(l.length)send(s,l.sort((a,b)=>dist('moon',a)-dist('moon',b))[0])}
   if(s.t==='hopper')send(s,'belt',1); if(s.t==='seed'&&targets.length)send(s,targets[0]);
   if(['skiff','hauler'].includes(s.t)){const a=alive().filter(w=>w!=='mars').sort((a,b)=>S.ships.filter(o=>o.run===a).length-S.ships.filter(o=>o.run===b).length);const k=a.find(w=>S.col[w].sick&&S.vacc)||a[0];if(k)send(s,k,1)}
   if(s.t==='carrier'&&S.arms.fighter>=12)send(s,'mars'); if(s.t==='terra')send(s,'earth'); if(s.t==='ark')send(s,'earth');}
  if(S.vacc){const s=S.ships.find(s=>s.t==='skiff'||s.t==='hauler');const k=alive().find(w=>S.col[w].sick);if(s&&k&&s.run!==k&&!S.ships.some(o=>o.vacc))s.run=k}
  if(S.war)mark('war');if(S.founded)mark('col1');if(S.founded>=3)mark('col3');if(S.tech.hauler)mark('hauler');if(S.tech.carrier)mark('carrT');if(count('carrier'))mark('carr');if(S.tech.terra)mark('terraT');if(S.terra)mark('terra');
 }
 return{dbg:S.over?'':JSON.stringify({rare:S.rare,known:Object.keys(S.known),col:Object.fromEntries(Object.entries(S.col).map(([k,c])=>[k,[c.pop|0,c.sick,c.stock]])),ships:S.ships.map(s=>[s.t,s.at,s.to,s.run,s.wait,s.wing]),q:S.queue}),win:S.over?S.over.win:'time',day:Math.round(S.day),pop:Math.round(S.pop),raids:S.raids,hull:Math.round(S.hull),...t,st:Object.entries(S.stock).map(([k,v])=>k+Math.round(v)).join(' ')}}
const o=[];for(let i=0;i<40;i++)o.push(bot());console.log('wins',o.filter(x=>x.win===1).length,'lost',o.filter(x=>x.win===0).length,'time',o.filter(x=>x.win==='time').length,'days',o.filter(x=>x.win===1).map(x=>x.day).sort((a,b)=>a-b).join(' '));o.slice(0,6).forEach(x=>console.log(JSON.stringify(x)));
o.filter(x=>x.win!==1).slice(0,4).forEach(x=>console.log('BAD',JSON.stringify(x),x.dbg))`);
