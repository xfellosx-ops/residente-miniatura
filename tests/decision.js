// Decisión narrativa de zona (story.zones[i].decision): aparece al salir (o al entrar), guarda la elección en S.flags y G.dec,
// muestra la consecuencia, no da ataques ni XP, no se repite, y las líneas condicionales [quién, texto, "id=n"] la recuerdan después.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../dist/index.html','utf8');
const mk=(cur,pre)=>new JSDOM(html,{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse(w){
 w.localStorage.setItem('rm_cur',cur);if(pre)pre(w);
 w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:()=>()=>{},set:()=>true});w.speechSynthesis={cancel(){},speak(){}};w.requestAnimationFrame=()=>0;w.__errs=[];w.addEventListener('error',e=>w.__errs.push(e.message))}}).window;
let bad=0;const fail=m=>{console.log('DECISIÓN: '+m);bad++};
// 1) nivel 6, zona 1: decisión al salir
let w=mk('6');let d=w.document,$=s=>d.querySelector(s);
const z=w.__G.STORY.zones.findIndex(z=>z.decision);if(z<0)fail('el nivel 6 no tiene decisión');
const D=w.__G.STORY.zones[z].decision;
w.eval('enterZone('+z+')');let k=0;while(($('#nx')||$('.modal button'))&&k++<20)($('#nx')||$('.modal button')).click();
const xp0=JSON.stringify(w.__G.S.team.map(c=>c.xp)),st0=JSON.stringify(w.__G.S.stats);
w.eval('exitZone()');k=0;while($('#nx')&&!$('[data-dec]')&&k++<10)$('#nx').click();
const bs=[...d.querySelectorAll('[data-dec]')];if(bs.length!==D.options.length)fail('opciones en pantalla: '+bs.length);
if($('.q'))fail('la decisión no debe ser una pregunta calificada');
bs[0].click();
if(w.__G.S.flags['dec:'+D.id]!==0)fail('no quedó en S.flags');if(!w.__G.G.dec||w.__G.G.dec[D.id]!==0)fail('no quedó en G.dec');
if(D.options[0].tag&&(w.__G.G.decT||{})[D.id]!==D.options[0].tag)fail('no guardó la etiqueta (frena/corre) en G.decT');
if(!/\S/.test(d.querySelector('#pn').textContent)||!$('#nx'))fail('no mostró la consecuencia');
const cons=D.options[0].lines[0][1];if(!d.querySelector('#pn').textContent.includes(cons))fail('consecuencia equivocada');
k=0;while($('#nx')&&k++<10)$('#nx').click();if(!$('.modal button'))fail('tras la consecuencia no siguió la tarjeta de la zona');
if(JSON.stringify(w.__G.S.team.map(c=>c.xp))!==xp0||JSON.stringify(w.__G.S.stats)!==st0)fail('la decisión cambió XP o estadísticas');
// no se repite
w.eval('MAP.zi='+z);w.eval('decide(STORY.zones['+z+'].decision,()=>{window.__done=1})');if(!w.__done||$('[data-dec]'))fail('la decisión se repitió');
// 2) línea condicional: la recuerda un diálogo (nivel 6, desenlace con Don Rigo)
w.eval('dialog([["A","solo opción 0","'+D.id+'=0"],["B","solo opción 1","'+D.id+'=1"]],()=>{})');
if(!/solo opción 0/.test($('#pn').textContent)||/solo opción 1/.test($('#pn').textContent))fail('línea condicional mal filtrada');
if(w.__errs.length)fail(w.__errs.join(' | '));
// 3) nivel 7 recuerda la decisión del 6 (G.dec es global)
const g6=w.localStorage.getItem(Object.keys(w.localStorage).find(x=>x==='rm_global')||'rm_global');
w=mk('7',ww=>{if(g6)ww.localStorage.setItem('rm_global',g6)});d=w.document;
const rigo=w.__G.STORY.zones.flatMap(z=>z.npcs).find(n=>n.name==='Don Rigo');
if(!rigo)fail('Don Rigo no vuelve en el nivel 7');else{w.eval('dialog('+JSON.stringify(rigo.lines)+',()=>{})');let txt='';k=0;while(d.querySelector('#nx')&&k++<6){txt+=d.querySelector('#pn').textContent;d.querySelector('#nx').click()}
 if(!/ahogan con suero/.test(txt)||/cerró el suero a tiempo/.test(txt))fail('el nivel 7 no recordó la opción 0 del nivel 6: '+txt.slice(0,120))}
if(w.__errs.length)fail(w.__errs.join(' | '));
console.log(bad?'DECISIÓN FALLA':'DECISIÓN PASA');process.exit(bad?1:0);
