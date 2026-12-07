// Estudio: GUARDIA de hoy con predicción, apuesta de confianza (SEGURO/DUDÉ) y reaprendizaje en la misma sesión; repaso global, DOMINIO,
// SIESTA, despertar con alerta baja, diario de cierre, caso del día, jefe de región y prueba de entrada.
const path=require('path');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:400,height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const fail=m=>{console.log('ESTUDIO: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 if(!/Faltan \d+ días/.test(await p.textContent('#pn')))fail('sin cuenta regresiva');
 if(!/ritmo necesario \d+\/día/.test(await p.textContent('#pn')))fail('sin meta dinámica en HOY');
 if(!/Logros/.test(await p.textContent('#pn')))fail('sin logros en el título');
 const warn=async()=>{const m=await p.$('.modal');if(m&&/LO SABÍAS/.test(await m.textContent()))await p.click('.modal button')};
 const live=async()=>(await warn(),true)&&!!(await p.$('.q'))&&(!!(await p.$('.opt[data-l]:not([disabled])'))||!!(await p.$('#gen')))&&!(await p.$('.modal'));
 const clr=async()=>{for(let i=0;i<4&&await p.$('.modal button');i++)await p.click('.modal button')};
 const answer=async(right,conf='#cont')=>{if(await p.$('#gen'))await p.click('#gen');const l=await p.evaluate(r=>{const id=document.querySelector('.q').dataset.id;const q=window.__G.TB[id]||window.__G.ALL[id];return r?q.clave:Object.keys(q.opciones).find(k=>k!==q.clave)},right);const o='.opt[data-l="'+l+'"]';
  if(!(await p.$('#dudo')))fail('sin ficha ? ADIVINO antes de la respuesta');if(conf==='#dud')await p.click('#dudo');else if(conf!=='nada'){if(!(await p.$('#sabe')))fail('sin ficha ✔ LO SÉ');else await p.click('#sabe')}await p.waitForTimeout(470);await p.click(o);
  if(!(await p.$('#cont')))fail('sin CONTINUAR');await p.click('#cont')};
 // GUARDIA: predicción → 20 camas; los fallos (con SEGURO = error confiado) vuelven 3–5 preguntas después
 await p.click('#tg');if(!(await p.$('[data-pr]')))fail('sin predicción antes de la guardia');else await p.click('[data-pr="14"]');
 const seen=new Set();let n=0,re=0;while(await live()&&n<60){const id=await p.$eval('.q',e=>e.dataset.id);const again=seen.has(id);if(again)re++;seen.add(id);await answer(again||n%3!==0);n++}
 if(seen.size<20)fail('la guardia no tuvo 20 preguntas distintas: '+seen.size);if(re<3)fail('sin reaprendizaje en la sesión: '+re+' reingresos');
 const txt=await p.textContent('#pn');if(!/\/20 pacientes estables/.test(txt))fail('sin pacientes estables: '+txt.slice(0,80));if(!/Predijiste 14/.test(txt))fail('sin predicho vs real');
 const st=await p.evaluate(()=>({gs:gsIds().length,dia:G.dia.n,ec:gsIds().filter(i=>GS[i].ec).length,cal:Object.keys(G.cal||{}).length}));if(st.gs<20||st.dia<20)fail('no alimentó el repaso global '+JSON.stringify(st));
 if(!st.ec)fail('el error con SEGURO no quedó como error confiado');if(!st.cal)fail('sin calibración por tema');
 // 👑 jefe de turno: la segunda guardia (ya con temas vistos) termina con una serie recordada de examen del tema más débil
 {await clr();await p.evaluate(()=>{G.lowUntil=0;gsave();guardia(title)});if(await p.$('[data-pr]'))await p.click('[data-pr="14"]');let jt=false,ic=false,gen=0,g=0;
  while(await live()&&g<70){const w=await p.textContent('#pn');if(/JEFE DE TURNO/.test(w))jt=true;if(/INTERCONSULTA URGENTE/.test(w))ic=true;if(await p.$('#gen'))gen++;await answer(true);g++}
  if(!jt)fail('la guardia no mostró el 👑 JEFE DE TURNO');if(!ic)fail('la guardia no mostró la 🚨 INTERCONSULTA URGENTE');if(!gen)fail('la guardia nunca ocultó las opciones (🧠 PIENSA TU RESPUESTA)');const camas=await p.evaluate(()=>(document.querySelector('#pn').textContent.match(/(\d+)\/(\d+) pacientes/)||[])[2]);if(camas&&+camas>21)fail('la guardia creció a '+camas+' camas');if(!/Jefe de turno/.test(await p.textContent('#pn')))fail('sin resultado del jefe de turno');await clr()}
 // sin marcar confianza: un error no cuenta como error confiado ni entra a la calibración
 {const ec0=await p.evaluate(()=>gsIds().filter(i=>GS[i].ec).length);await p.evaluate(()=>casoDia(title));if(await live()){await answer(false,'nada');const ec1=await p.evaluate(()=>gsIds().filter(i=>GS[i].ec).length);if(ec1!==ec0)fail('sin marcar contó como error confiado')}await clr();await p.evaluate(()=>{G.cdd=null;gsave()})}
 // DUDÉ: acierto con duda no sube de caja y vuelve pronto
 const du=await p.evaluate(()=>{const q=Object.values(window.__G.TB).find(q=>!GS[q.id]);GS[q.id]={b:3,due:Date.now()-1,t:Date.now()-5*864e5,last:1};grade(q,true,{glob:1,conf:0});const r=GS[q.id];return{b:r.b,d:(r.due-Date.now())/864e5,ln:r.ln}});
 if(du.b!==3||du.d>2.01)fail('DUDÉ promovió la pregunta '+JSON.stringify(du));if(du.ln!==1)fail('sin exactitud a largo plazo');
 await p.evaluate(()=>{Object.values(GS).forEach(r=>{if(r&&r.due)r.due=Date.now()-1})});
 if(await p.evaluate(()=>dueCount())<5)fail('sin vencidas globales');
 await p.evaluate(()=>review(title));let k=0;const rs=new Set();while(await live()&&k<45){rs.add(await p.$eval('.q',e=>e.dataset.id));await answer(true);k++}if(rs.size<1||rs.size>20)fail('repaso global sin tope: '+rs.size);await clr();
 await p.evaluate(()=>dominio(title));if(!(await p.$('#d1')))fail('sin DOMINIO');if(!/Pronóstico|Calibración/.test(await p.textContent('#pn')))fail('DOMINIO sin pronóstico/calibración');if(!(await p.$('#dall')))fail('DOMINIO sin ver todos');
 await p.evaluate(()=>siesta(title));if(await p.$('#z1')){await p.click('#z1');let z=0;while(await live()&&z<20){await answer(true);z++}}
 if(!(await p.$('#zw')))fail('la siesta no llegó a dormir');if(!(await p.evaluate(()=>G.siesta&&G.siesta.hasta>Date.now())))fail('sin pausa de alarma');
 await p.click('#zw');await p.click('.modal button');if(!(await p.$('#pv')))fail('sin chequeo al despertar');
 const low=await p.evaluate(()=>({low:lowA(),nuevas:guardiaList(20).filter(q=>!GS[q.id]).length}));if(!low.low)fail('al despertar no hay alerta baja');if(low.nuevas)fail('con alerta baja la guardia trae nuevas: '+low.nuevas);
 await p.evaluate(()=>{G.lowUntil=0;gsave()});
 await p.evaluate(()=>{S.done=true;ending()});const dj=await p.$$('[data-dj]');if(dj.length!==3)fail('sin diario');else{await dj[0].click();await p.click('.modal button');if(!(await p.$('#e5')))fail('sin PRÓXIMO CASO')}
 // nivel terminado con <70 %: no se cierra sin examen de salida de lo fallado
 await clr();await p.evaluate(()=>{const ids=Object.keys(window.__G.TB).filter(i=>!window.__G.TB[i].vf).slice(0,5);S.fl=ids;S.stats={n:10,ok:5};S.done=true;S.salida=1;S.flags.diario=1;delete G.done[META.id];G.salT={};gsave();ending()});
 if(!(await p.$('#es')))fail('nivel con 50 % sin examen de salida');if(await p.$('#e5'))fail('nivel no dominado ofrece el siguiente caso');
 if(await p.$('#es')){await p.click('#es');let s=0;while(await live()&&s<12){await answer(true);s++}await clr();if(!(await p.evaluate(()=>!!G.done[META.id])))fail('aprobar el examen de salida no cerró el nivel ('+s+' preguntas)')}
 // caso del día
 await p.evaluate(()=>casoDia(title));let c=0;while(await live()&&c<10){await answer(true);c++}await clr();if(!(await p.evaluate(()=>G.cdd&&G.cdd.f===hoyF()&&G.cddR>=1)))fail('sin caso del día');
 // prueba de entrada: el nivel 2 está tras el 1; 5 aciertos lo saltan
 await p.evaluate(()=>{G.done={};G.skip={};gsave();mapa(title)});const lk=await p.$eval('[data-lv="2"]',e=>e.dataset.lock||'');if(lk!=='1')fail('el nivel 2 no espera al 1: '+lk);
 await p.click('[data-lv="2"]');await p.click('#pe');let e=0;while(await live()&&e<8){await answer(true);e++}if(e!==5)fail('prueba de entrada de '+e);await clr();
 if(!(await p.evaluate(()=>G.skip&&G.skip["1"])))fail('la prueba de entrada no saltó el nivel 1');if(await p.$eval('[data-lv="2"]',e=>e.dataset.lock||''))fail('el nivel 2 sigue cerrado');
 // jefe de región 1 (opcional): se abre al superar la región y paga con nefronas y ficha
 const leg=await p.evaluate(()=>{const id=Object.keys(CREA).find(k=>!S.team.concat(S.box).some(c=>c.id===k));REGIONS[0].legendaria=id;return id});let fases=0;
 await p.evaluate(()=>{G.done={"1":1,"2":1,"3":1};G.fichas=0;gsave();mapa(title)});if(!(await p.$('[data-rb="1"]')))fail('sin jefe de región');else{const nef0=await p.evaluate(()=>G.nef||0);await p.click('[data-rb="1"]');
  let r=0;while(r<120&&!(await p.evaluate(()=>!!(G.rboss&&G.rboss[1])))){r++;if(await p.$('.modal button')){if(/cambia: FASE/.test(await p.textContent('.modal')))fases++;await p.click('.modal button');continue}if(await p.$('#nx')){await p.click('#nx');continue}if(await live()){await answer(true);continue}if(await p.$('#bq')){await p.click('#bq');continue}await p.waitForTimeout(150)}
  const R=await p.evaluate(()=>({rb:G.rboss&&G.rboss[1],f:G.fichas,nef:G.nef}));if(!R.rb)fail('no se venció al jefe de región: '+(await p.evaluate(()=>MODE+' '+JSON.stringify(BAT&&{a:BAT.asked,h:BAT.hits,hp:BAT.foes[0].hp})+' '+document.querySelector('#pn').textContent.slice(0,150))));else if(!(R.f>=1&&R.nef>nef0))fail('sin recompensa del jefe de región '+JSON.stringify(R))}
 if(fases<2)fail('el jefe de región no pasó por 3 fases: '+fases);if(!(await p.evaluate(l=>S.team.concat(S.box).some(c=>c.id===l),leg)))fail('la legendaria no se unió');
 // prueba de entrada fallida: espera de 24 h y lo fallado a caja 0
 await clr();await p.evaluate(()=>{G.done={};G.skip={};G.entT={};gsave();entrada("4",title)});let f=0;const badIds=[];while(await live()&&f<8){badIds.push(await p.$eval('.q',e=>e.dataset.id));await answer(f>0);f++}await clr();
 const ent=await p.evaluate(ids=>({skip:!!(G.skip||{})["4"],t:!!(G.entT||{})["4"],b0:GS[ids[0]]&&GS[ids[0]].b===0}),badIds); if(!ent.t)fail('sin espera de 24 h tras fallar la prueba '+JSON.stringify(ent));if(!ent.b0)fail('lo fallado no quedó en caja 0');
 await p.evaluate(()=>entrada("4",title));if(!/Vuelve en \d+ h/.test(await p.textContent('.modal')))fail('reintento sin espera');await clr();
 // plan, simulacros, semana, logros por tema, diario de J., toast
 const H=await p.evaluate(()=>{DIARIO_J["3"]="Fragmento de prueba";G.done["6"]=1;G.racha=3;G.rachaF=hoyF();G.dj={};diarioJ();const m=!!document.querySelector('.modal');document.querySelectorAll('.modal').forEach(x=>x.remove());toast("x");title();
  return{plan:/Para 70 %|encima de 70/.test(planTxt()),sim:simInfo().txt,sem:semTxt(),lt:logros().filter(x=>x[0]==="📗").length,dj:m&&!!G.dj[3],bt:!!document.querySelector('#t10'),toast:document.querySelectorAll('.toast').length,min:/min<\/b>|faltan/.test(document.querySelector('#pn').innerHTML)}});
 if(!H.plan)fail('sin plan ligado al pronóstico');if(!/simulacro/.test(H.sim))fail('sin simulacro fechado');if(!/Semana/.test(H.sem))fail('sin récord semanal');if(H.lt<20)fail('logros por tema: '+H.lt);if(!H.dj||!H.bt)fail('sin diario de J. '+JSON.stringify(H));if(H.toast)fail('el toast no se fue al cambiar de pantalla');
 // 🧠 mecanismo del día: recuerdo libre → ideas clave → repaso espaciado propio
 await clr();await p.evaluate(()=>mecanismo(title));if(!(await p.$('#mver')))fail('sin mecanismo del día');else{await p.fill('#mectx','prueba');await p.click('#mver');const mi=await p.$$('[data-mi]');if(mi.length<4)fail('sin ideas clave');else{await mi[0].click();await p.click('#mok');const r=await p.evaluate(()=>{const k=Object.keys(G.mec||{});return k.length?G.mec[k[0]]:null});if(!r||!(r.due>Date.now()))fail('el mecanismo no quedó en repaso');await p.click('.modal button')}}
 if(errs.length)fail(errs.join(' | '));console.log(bad?'ESTUDIO FALLA':'ESTUDIO PASA');await b.close();process.exit(bad?1:0)})();
