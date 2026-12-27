// MEMORIA visual: valida cada escena de data/escenas.json (y las de story.escenas), la reproduce entera en un lienzo real sin errores ni destellos,
// y prueba los tres disparadores (zona, fase del jefe, «🎬 Ver cómo pasa» tras fallar) y la Memoria de la Nefrodex.
const path=require('path');const fs=require('fs');const {chromium}=require('playwright');
const root=path.join(__dirname,'..');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:400,height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const fail=m=>{console.log('ESCENAS: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());const url='file://'+path.join(root,'dist','index.html');await p.goto(url);await p.waitForTimeout(300);
 const lib=await p.evaluate(()=>({act:Object.keys(__G.ACT),fondo:Object.keys(__G.FONDO),f3:Object.keys(__G.F3).concat(Object.keys(__G.F3W)),mec:__G.MECAN.map(m=>m.id),cat:Object.values(__G.escCat())}));
 const ACT=new Set(lib.act),FON=new Set(lib.fondo),F3=new Set(lib.f3),MEC=new Set(lib.mec);
 const plain=c=>{try{return c.normalize('NFD').replace(/[̀-ͯ]/g,'')}catch(e){return c}};
 const OPS={'+':5,mv:4,ruta:3,une:3,st:3,div:3,'-':2,flujo:4,fl:6,tx:5,bar:8,fx:4,hl:2,sac:2,w:2,limpia:1};
 // 1) estructura
 const ids=new Set();
 for(const e of lib.cat){const W=m=>fail(e.id+': '+m);if(ids.has(e.id))W('id repetido');ids.add(e.id);
  if(!e.titulo)W('sin título');if(!FON.has(e.fondo))W('fondo desconocido '+e.fondo);if(!e.ref)W('sin referencia');
  if(!(e.pasos.length>=3&&e.pasos.length<=5))W('debe tener 3–5 pasos, tiene '+e.pasos.length);
  if(!(e.subtemas||[]).length&&!(e.claves||[]).length)W('sin subtemas ni claves para «Ver cómo pasa»');
  (e.mec||[]).forEach(m=>{if(!MEC.has(m))W('mecanismo desconocido '+m)});
  e.pasos.forEach((P,i)=>{const w=m=>W('paso '+(i+1)+': '+m);if(!P.r)w('sin rótulo');if([...(P.r||'')].length>38)w('rótulo >38 caracteres: '+P.r);
   [...(P.r||'')].forEach(c=>{if(!F3.has(c)&&!F3.has(plain(c)))w('carácter sin glifo 3×5 «'+c+'» en '+P.r)});
   if(!P.t||P.t.length>90)w('texto vacío o >90 caracteres ('+(P.t||'').length+')');if(P.t&&P.t.split(/\s+/).length>40)w('texto >40 palabras');
   if(P.f&&!FON.has(P.f))w('fondo desconocido '+P.f);
   (P.a||[]).forEach(op=>{if(!(op[0] in OPS))return w('acción desconocida '+op[0]);if(op.length<OPS[op[0]])w('faltan argumentos en '+JSON.stringify(op));
    if((op[0]==='+'&&!ACT.has(op[2]))||(op[0]==='flujo'&&!ACT.has(op[2])))w('actor desconocido '+op[2]);
    if(op[0]==='tx')[...op[2]].forEach(c=>{if(!F3.has(c)&&!F3.has(plain(c)))w('carácter sin glifo «'+c+'» en '+op[2])})})})}
 if(ids.size<20)fail('hay '+ids.size+' escenas; se esperan al menos 20');
 // escenas que piden los niveles
 for(const d of fs.readdirSync(path.join(root,'levels'))){const f=path.join(root,'levels',d,'story.json');if(!fs.existsSync(f))continue;const s=JSON.parse(fs.readFileSync(f,'utf8'));
  const own=new Set((s.escenas||[]).map(e=>e.id));const ok=x=>ids.has(x)||own.has(x);
  s.zones.forEach(z=>{if(z.escena&&!ok(z.escena))fail(d+' '+z.id+': escena desconocida '+z.escena)});s.boss.phases.forEach(ph=>{if(ph.escena&&!ok(ph.escena))fail(d+' jefe '+ph.name+': escena desconocida '+ph.escena)})}
 // 2) reproducción completa en lienzo real: sin errores y sin destellos (cambio de brillo medio >30 % entre cuadros, salvo al cambiar de paso)
 const sim=await p.evaluate(()=>{const out=[];const c=document.createElement('canvas');c.width=160;c.height=96;const g=c.getContext('2d',{willReadFrequently:true});
  const lum=()=>{const d=g.getImageData(0,0,160,86).data;let s=0;for(let i=0;i<d.length;i+=16)s+=.3*d[i]+.59*d[i+1]+.11*d[i+2];return s/(d.length/16)};
  for(const D of Object.values(__G.escCat())){const t0=performance.now();const E=escNew(D,g);let jumps=0,worst=0;
   /* RÓTULOS: con la escena ya asentada (t ≥ 60), ningún rótulo se encima con otro ni tapa ≥12 px² de un actor (salvo los que quedan bajo la lupa) */
   const ov=(a,b)=>Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])),lab=new Set();
   const chk=i=>{const L=E._lab||[],A=(E._drawn||[]).filter(d=>d.w<120&&d.al>.5).map(d=>({n:d.a.a,b:[Math.round(d.x-d.w/2),Math.round(d.y-d.h/2),d.w,d.h]}));
    /* las cajas de rótulo (del fondo, de la escena y de los actores) tampoco se tocan: 1 px de aire entre ellas */
    /* 2 px de aire entre cajas (con 1 px se leían como una sola palabra) y máximo 3 rótulos fuera de la lupa */
    for(let x=0;x<L.length;x++)for(let y=x+1;y<L.length;y++){const a=L[x].b;if(ov([a[0]-2,a[1]-2,a[2]+4,a[3]+4],L[y].b)>0)lab.add('paso '+(i+1)+': rótulos encimados o pegados «'+L[x].t+'» y «'+L[y].t+'»')}
    if(L.filter(l=>!l.lens).length>3)lab.add('paso '+(i+1)+': más de 3 rótulos ('+L.filter(l=>!l.lens).map(l=>l.t).join(', ')+')');
    /* RÓTULO CONTRA ACTOR: cualquier rótulo (de la escena, del fondo o de otro actor) que tape ≥8 px² de un actor */
    for(const l of L){if(l.lens)continue;for(const a of A)if(ov(l.b,a.b)>=8&&!(E._lens&&ov(a.b,E._lens)>0))lab.add('paso '+(i+1)+': «'+l.t+'» tapa al actor '+a.n)}};
   try{for(let i=0;i<D.pasos.length;i++){escGo(E,i);let prev=null;for(let t=0;t<260;t++){escTick(E);escDraw(E);if(t>=60&&t%20===0)chk(i);if(t%2===0){const L=lum();if(prev!=null){const d=Math.abs(L-prev)/255;worst=Math.max(worst,d);if(d>.3)jumps++}prev=L}}}}
   catch(e){out.push(D.id+': '+e.message)}
   lab.forEach(m=>out.push(D.id+' '+m));if(jumps>2)out.push(D.id+': '+jumps+' saltos de brillo (destello)');const ms=(performance.now()-t0)/(D.pasos.length*260);if(ms>4)out.push(D.id+': '+ms.toFixed(2)+' ms por cuadro')}
  return out});
 sim.forEach(fail);
 // 3) reproductor: ▶ hasta el final, la escena queda en la Memoria y llama al callback
 const ui=await p.evaluate(async()=>{let done=0;const id=Object.keys(__G.escCat())[0];__G.escena(id,()=>{done++});const n=__G.escCat()[id].pasos.length;
  if(!document.querySelector('.modal.esc canvas'))return'no abrió el reproductor';const h=document.querySelector('#esh').textContent;if(!/1\/\d/.test(h))return'cabecera sin paso: '+h;
  document.querySelector('#esr').click();document.querySelector('#esn').click();if(!/2\//.test(document.querySelector('#esh').textContent))return'▶ no avanzó';document.querySelector('#esb').click();if(!/1\//.test(document.querySelector('#esh').textContent))return'◀ no regresó';
  for(let i=0;i<n;i++)document.querySelector('#esn').click();if(document.querySelector('.modal.esc'))return'no se cerró al final';if(done!==1)return'callback '+done;if(!__G.G.mem||!__G.G.mem[id])return'no quedó en la Memoria';return''});
 if(ui)fail('reproductor: '+ui);
 // 4) «🎬 Ver cómo pasa» tras fallar una pregunta con escena asociada
 for(const lv of ['9-3','4']){await p.evaluate(l=>localStorage.setItem('rm_cur',l),lv);await p.reload();await p.waitForTimeout(300);
  const qid=await p.evaluate(()=>{const q=Object.values(__G.ALL).find(q=>!q.vf&&q.opciones&&__G.escDe(q));if(!q)return null;__G.renderQ(q,'PRUEBA',0,()=>{});return q.id});
  if(!qid){fail(lv+': ninguna pregunta del nivel tiene escena asociada');continue}
  await p.waitForTimeout(500);const wrong=await p.evaluate(id=>{const q=__G.ALL[id];return Object.keys(q.opciones).find(k=>k!==q.clave)},qid);await p.click('.opt[data-l="'+wrong+'"]');
  if(!await p.$('#escv'))fail(lv+': sin botón 🎬 tras fallar '+qid);else{await p.click('#escv');if(!await p.$('.modal.esc'))fail(lv+': el botón no abrió la escena');await p.click('#esx');if(!await p.$('#cont'))fail(lv+': se perdió CONTINUAR')}
  const okq=await p.evaluate(id=>{__G.renderQ(__G.ALL[id],'PRUEBA',0,()=>{});return id},qid);await p.waitForTimeout(500);await p.click('.opt[data-l="'+(await p.evaluate(id=>__G.ALL[id].clave,okq))+'"]');
  if(await p.$('#escv'))fail(lv+': 🎬 aparece también al acertar')}
 // 5) al entrar a una zona con escena (9-3, zona 2: membranosa)
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('rm_cur','9-3')});await p.reload();await p.waitForTimeout(300);
 await p.evaluate(()=>{enterZone(1)});let seen=false;for(let i=0;i<30&&!seen;i++){seen=!!(await p.$('.modal.esc'));if(seen)break;const nx=await p.$('#nx')||await p.$('.modal button');if(nx)await nx.click();await p.waitForTimeout(30)}
 if(!seen)fail('la escena de la zona no apareció al entrar');else{const t=await p.textContent('#esh');if(!/Membranosa/.test(t))fail('escena de zona equivocada: '+t);for(let i=0;i<8&&await p.$('.modal.esc');i++)await p.click('#esn')}
 // 6) en la fase del jefe (nivel 4, fase 2: tiazida), solo la primera vez
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('rm_cur','4')});await p.reload();await p.waitForTimeout(300);
 await p.evaluate(()=>{S.boss={hp:60,phase:2};MODE='dialog';startBoss()});if(!await p.$('.modal.esc'))fail('la escena del jefe no apareció');else{if(!/Tiazida/.test(await p.textContent('#esh')))fail('escena de jefe equivocada');for(let i=0;i<8&&await p.$('.modal.esc');i++)await p.click('#esn');if(!await p.$('#nx'))fail('tras la escena del jefe no siguió el diálogo de la fase')}
 await p.evaluate(()=>{BAT=null;MODE='dialog';startBoss()});if(await p.$('.modal.esc'))fail('la escena del jefe se repitió');
 // 7) Memoria desde la Nefrodex
 await p.evaluate(()=>{__G.nefrodex(()=>{})});if(!await p.$('#bmem'))fail('Nefrodex sin botón MEMORIA');else{await p.click('#bmem');const n=await p.$$('[data-esc]');if(n.length<1)fail('Memoria sin escenas vistas');else{await n[0].click();if(!await p.$('.modal.esc'))fail('Memoria no reproduce')}}
 if(errs.length)fail('errores de página: '+errs.slice(0,3).join(' | '));
 // la escena tras un fallo corresponde a la pregunta: palabras completas («mpo» no está en «tiempo») y nunca la de otra enfermedad
 {const m=await p.evaluate(()=>{const lup={subtema:'Nefritis lúpica',tema:'Enfermedades glomerulares',enunciado:'Al mismo tiempo, mujer con anti-ADN y hematuria. ¿Conducta?',opciones:{A:'Micofenolato y esteroide'},clave:'A'};
  const gen={subtema:'Trastornos del potasio',tema:'Electrolitos',enunciado:'Rabdomiólisis con potasio de 6.8 en poco tiempo',opciones:{A:'Gluconato de calcio'},clave:'A'};
  const x=escDe(lup),y=escDe(gen);let c=0;Object.values(window.__G.TB).forEach(q=>{const e=escDe(q);if(e&&e.id==='anca'&&/lup/i.test((q.subtema||'')+(q.tema||'')))c++});return{lup:x&&x.id,gen:y&&y.id,cruces:c}});
  if(m.lup!=='lupus')fail('pregunta de lupus con escena '+m.lup);if(m.gen==='tmp_k')fail('hiperpotasemia genérica con la escena del trimetoprim');if(m.cruces)fail(m.cruces+' preguntas de lupus con escena de ANCA')}
 // escenas de la ronda 2: cada una recibe preguntas, y solo de su tema (sin falsos positivos por palabras sueltas)
 {const TEMA={podocito:/cambios m|gefs|glomeruloesclerosis|podocit|pedicel|nefrina|podocina|apol1|nphs|barrera|selectiv|finland|colapsante|resistente a esteroides/i,
   nd_diabetica:/diab|nodular|kimmelstiel|tervaert|glp|finerenona|semaglutida|irbesart/i,
   mat:/microangiop|\bmat\b|shu|ptt|adamts|shiga|esquistoc|factor h|cfh|radiaci|gemcitabina|vegf|maligna/i,
   adpkd:/poliqu|pkd|adpkd|quist|volum|mayo/i,cilindros:/mieloma|cilindro|cadenas ligeras|gammapat|monoclonal/i,
   hiperk:/potas|hiperk|ciclosilicato|patir|lisis tumoral/i,preeclampsia:/preeclamp|eclamp|hellp|sflt|plgf|embaraz|gestant/i,
   rechazo_celular:/rechazo|tcmr|banff|tubulitis|arteritis/i,atr:/acidosis|atr\b|fanconi|tubul|brecha|anion|amoni|hipoaldo|sj[oö]gren|esponja|ifosfamida|cadmio|anfotericina|tenofovir|cistinosis/i,
   alport:/alport|col4|membrana basal|hematuria/i};
  const r=await p.evaluate(T=>{const out={},seen=new Set();for(const q of Object.values(window.__G.TB)){if(!q||q.vf||!q.opciones||seen.has(q.id))continue;seen.add(q.id);const e=escDe(q);if(!e||!(e.id in T))continue;
    (out[e.id]=out[e.id]||{n:0,mal:[]}).n++;const txt=(q.subtema||'')+' '+(q.tema||'')+' '+(q.enunciado||'')+' '+((q.opciones||{})[q.clave]||'');if(!new RegExp(T[e.id],'i').test(txt))out[e.id].mal.push(q.id)}
   /* falsos positivos conocidos: palabras de otra enfermedad que comparten una clave */
   const F=[[{subtema:'Hipocalcemia sintomática',tema:'Electrolitos',enunciado:'Tetania y QT largo',opciones:{A:'Gluconato de calcio IV'},clave:'A'},'hiperk'],
    [{subtema:'Amiloidosis AL: estadificación',tema:'Paraproteínas',enunciado:'Estadio de la Clínica Mayo',opciones:{A:'NT-proBNP y troponina'},clave:'A'},'adpkd'],
    [{subtema:'ADTKD por uromodulina',tema:'Hereditarias',enunciado:'Gota temprana y ERC familiar',opciones:{A:'Variante en UMOD'},clave:'A'},'cilindros'],
    [{subtema:'Trastornos del sodio',tema:'Electrolitos',enunciado:'Al mismo tiempo, hiponatremia en el embarazo',opciones:{A:'Restricción hídrica'},clave:'A'},'preeclampsia'],
    [{subtema:'Rechazo humoral',tema:'Trasplante',enunciado:'C4d positivo y anticuerpos donante específicos',opciones:{A:'Recambio plasmático e IgIV'},clave:'A'},'rechazo_celular']];
   out._fp=F.filter(([q,id])=>{const e=escDe(q);return e&&e.id===id}).map(([q,id])=>id+' en «'+q.subtema+'»');return out},Object.fromEntries(Object.entries(TEMA).map(([k,v])=>[k,v.source])));
  for(const id of Object.keys(TEMA)){const x=r[id];if(!x||x.n<3)fail(id+': recibe '+(x?x.n:0)+' preguntas (se esperan ≥3)');else if(x.mal.length)fail(id+': asignada fuera de su tema: '+x.mal.slice(0,5).join(', '))}
  r._fp.forEach(m=>fail('falso positivo: '+m))}
 console.log(bad?'ESCENAS FALLA':'ESCENAS PASA',ids.size,'escenas');await b.close();process.exit(bad?1:0)})();
