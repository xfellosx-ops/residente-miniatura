// Torre del Consejo: arma el examen de 300, lo responde completo y revisa el resultado; también un piso con explicación.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../dist/index.html','utf8');
const w=new JSDOM(html,{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse(w){
 w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:()=>()=>{},set:()=>true});w.speechSynthesis={cancel(){},speak(){}};w.requestAnimationFrame=()=>0;w.__errs=[];w.addEventListener('error',e=>w.__errs.push(e.message))}}).window;
const d=w.document,$=s=>d.querySelector(s),g=w.__G;let bad=0;const fail=m=>{console.log('TORRE: '+m);bad++};
const ids=g.torreBuild(300);if(ids.length!==300||new Set(ids).size!==300)fail('examen con '+ids.length+' preguntas ('+new Set(ids).size+' únicas)');
const temas=new Set(ids.map(i=>g.TB[i].tema_id));if(temas.size<24)fail('solo '+temas.size+' temas');
// series completas y en orden
for(let i=1;i<ids.length;i++){const a=g.TB[ids[i-1]],b=g.TB[ids[i]];if(a.serie_id===b.serie_id&&b.orden<a.orden)fail('serie desordenada '+b.id)}
$('#t4').click();$('#tw').click();
const voz=()=>{let t='',k=0;while($('#nx')&&k++<8){t+=$('#pn').textContent+' ';$('#nx').click()}return t};
d.querySelector('[data-ex="72"]').click();d.querySelector('.modal button').click();
// prólogo de la Torre (data/arco.json _final.prologo) la primera vez, con {tema} ya sustituido
const pro=voz();if(!/antes de tiempo/.test(pro))fail('sin el prólogo anticipado (21 sin superar): '+pro.slice(0,80));if(/comité|hoja/.test(pro))fail('el prólogo adelanta el giro del 21');if(/\{tema\}/.test(pro))fail('plantilla {tema} sin sustituir');
let n=0;while($('.q[data-torre]')&&n<400){const q=g.TB[$('.q').dataset.id];const wrong=n%10===0;const pick=wrong?Object.keys(q.opciones).find(k=>k!==q.clave):q.clave;d.querySelector('.opt[data-l="'+pick+'"]').click();n++}
if(n!==300)fail('respondidas '+n);if(!/270 \/ 300 \(90 %\)/.test($('#pn').textContent))fail('resultado: '+$('#pn').textContent.slice(0,80));
if(!/La Esclerosis cae/.test($('#pn').textContent))fail('sin desenlace');
// victoria: cierre (Valeria) → modal → epílogo
if(!$('#tep'))fail('sin botón de epílogo');else{$('#tep').click();const c=voz();if(!/Valeria/.test(c)&&!/porqué/.test(c))fail('cierre sin Valeria: '+c.slice(0,80));if(!$('.modal button'))fail('sin pausa antes del epílogo');else{$('.modal button').click();const e=voz();if(!/radio/.test(e))fail('sin epílogo')}}
if($('#tb'))$('#tb').click();if(!/Revancha de errores \(30\)/.test($('#pn').textContent))fail('revancha: '+$('#t0').textContent);
d.querySelector('[data-fl="1"]').click();const p1=voz();if(!/Esclerosis/.test(p1)||/\{tema\}/.test(p1))fail('piso 1 sin voz de La Esclerosis: '+p1.slice(0,80));n=0;while($('.q[data-torre]')&&n<60){const q=g.TB[$('.q').dataset.id];d.querySelector('.opt[data-l="'+q.clave+'"]').click();if(!$('#cont'))fail('sin explicación');$('#cont').click();n++}
if(n!==50||!/50 \/ 50/.test($('#pn').textContent))fail('piso: '+n+' '+$('#pn').textContent.slice(0,60));
// con el 21 superado, el prólogo verdadero (la hoja) sale una vez antes del piso 6
g.G.done['21']=1;let pv='';g.torreVoz({kind:'floor',floor:6},()=>{});pv=voz();if(!/comité/.test(pv))fail('sin prólogo verdadero tras el 21: '+pv.slice(0,80));
g.torreVoz({kind:'floor',floor:6},()=>{});const p6=voz();if(/comité/.test(p6))fail('el prólogo verdadero se repitió');
// epílogo: variante según cuántas decisiones frenaron o corrieron
const epi=dec=>{g.G.decT=dec;w.eval('dialog(EPILOGO,()=>{})');return voz()};
if(!/Frenaste/.test(epi({a:'frena',b:'frena',c:'corre'})))fail('epílogo sin la variante de frenar');
if(!/Todavía corres/.test(epi({a:'corre',b:'frena'})))fail('epílogo sin la variante de correr');
if(w.__errs.length)fail(w.__errs.join(' | '));
console.log(bad?'TORRE FALLA':'TORRE PASA','banco',Object.keys(g.TB).length,'temas',temas.size);process.exit(bad?1:0);
