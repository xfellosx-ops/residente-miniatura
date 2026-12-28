// 🔬 PRUEBAS DIAGNÓSTICAS: valida data/pruebas.json (texto visible ≤40 palabras, umbrales, rendimiento y referencia), la asignación a preguntas
// (palabras completas, sin falsos positivos) y la tarjeta tras responder y desde la Nefrodex.
const path=require('path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:400,height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const fail=m=>{console.log('PRUEBAS: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(root,'dist','index.html'));await p.waitForTimeout(300);
 // 1) estructura
 const cat=await p.evaluate(()=>Object.values(__G.prbCat()));const ids=new Set();
 if(cat.length<15)fail('hay '+cat.length+' pruebas; se esperan al menos 15');
 for(const P of cat){const W=m=>fail(P.id+': '+m);if(ids.has(P.id))W('id repetido');ids.add(P.id);
  for(const k of ['nombre','mide','porque','rendimiento','ref'])if(!P[k])W('falta '+k);
  if(!(P.umbrales||[]).length)W('sin umbrales');if(!(P.claves||[]).length)W('sin claves');if(typeof P.enunciado!=='boolean')W('falta enunciado: true/false');
  const vis=(P.mide+' '+P.porque).split(/\s+/).filter(Boolean).length;if(vis>40)W('texto visible de '+vis+' palabras (máx. 40)')}
 // 2) asignación: cada prueba recibe preguntas; falsos positivos conocidos y controles positivos
 const asg=await p.evaluate(()=>{const n={},seen=new Set();for(const q of Object.values(window.__G.TB)){if(!q||!q.opciones||seen.has(q.id))continue;seen.add(q.id);const e=__G.prbDe(q);if(e)n[e.id]=(n[e.id]||0)+1}
  const Q=(subtema,enunciado,cor)=>({subtema,tema:'',enunciado,opciones:{A:cor},clave:'A'});
  const F=[[Q('Trastornos del potasio','Al mismo tiempo, potasio de 6.8 mEq/L','Gluconato de calcio'),'anca'],
   [Q('Rechazo humoral','C4d positivo en capilares peritubulares','Recambio plasmático e IgIV'),'complemento'],
   [Q('Congestión venosa y VEXUS','Doppler venoso portal pulsátil','Descongestionar con diurético'),'ir_doppler'],
   [Q('Mieloma: nefropatía por cilindros','Cadenas ligeras libres de 4000 mg/L','Bortezomib y dexametasona'),'sedimento'],
   [Q('Acidosis hiperclorémica','Brecha aniónica urinaria de +40','ATR distal'),'brecha_anionica'],
   [Q('Hiponatremia','Brecha osmolar urinaria baja','Restricción hídrica'),'brecha_osmolal']];
  const fp=F.filter(([q,id])=>{const e=__G.prbDe(q);return e&&e.id===id}).map(([q,id])=>id+' en «'+q.subtema+'»');
  const ok=[[Q('Acidosis hiperclorémica','Brecha aniónica urinaria de +40','ATR distal'),'brecha_urinaria'],[Q('Hipertensión','MAPA con patrón non-dipper','Buscar apnea'),'mapa'],
   [Q('Vasculitis','Mujer con GN rápidamente progresiva','Pedir ANCA por inmunoensayo (MPO y PR3)'),'anca']].filter(([q,id])=>{const e=__G.prbDe(q);return!e||e.id!==id}).map(([q,id])=>id);
  const vf=__G.prbDe({vf:true,enunciado:'La FENa <1 % indica prerrenal',subtema:'LRA'});return{n,fp,ok,vf:!!vf}});
 for(const P of cat)if(!asg.n[P.id])fail(P.id+': ninguna pregunta del banco recibe esta prueba');
 asg.fp.forEach(m=>fail('falso positivo: '+m));asg.ok.forEach(id=>fail('no se asignó '+id+' a su pregunta de control'));if(asg.vf)fail('las V/F no deben llevar tarjeta');
 // 3) tras responder (bien o mal): botón 🔬, tarjeta con ≤40 palabras visibles y «Ver más» cerrado; se cierra y sigue CONTINUAR
 for(const lv of ['5','23']){await p.evaluate(l=>{localStorage.clear();localStorage.setItem('rm_cur',l)},lv);await p.reload();await p.waitForTimeout(300);
  const qid=await p.evaluate(()=>{const q=Object.values(__G.ALL).find(q=>!q.vf&&q.opciones&&__G.prbDe(q));return q?q.id:null});
  if(!qid){fail(lv+': ninguna pregunta del nivel tiene prueba');continue}
  for(const bien of [true,false]){await p.evaluate(id=>__G.renderQ(__G.ALL[id],'PRUEBA',0,()=>{}),qid);await p.waitForTimeout(1200);
   const l=await p.evaluate(([id,bien])=>{const q=__G.ALL[id];return bien?q.clave:Object.keys(q.opciones).find(k=>k!==q.clave)},[qid,bien]);await p.click('.opt[data-l="'+l+'"]');await p.waitForTimeout(300);
   if(await p.$('#whyb'))await p.click('#whyb');
   if(!await p.$('#prbv')){fail(lv+': sin botón 🔬 tras '+(bien?'acertar ':'fallar ')+qid);if(process.env.DBG)console.log((await p.evaluate(()=>document.body.innerText)).slice(-900));continue}
   await p.click('#prbv');if(!await p.$('.modal.prb')){fail(lv+': el botón no abrió la tarjeta');continue}
   const t=await p.evaluate(()=>{const m=document.querySelector('.modal.prb');const det=m.querySelector('details');const vis=[...m.querySelectorAll('.box > div.small')].map(d=>d.textContent.replace(/^(Qué mide|Por qué es diagnóstica):/,'')).join(' ');
    return{w:vis.split(/\s+/).filter(Boolean).length,det:!!det,open:!!(det&&det.open),ref:/Ref\./.test(det?det.textContent:'')}});
   if(t.w>40)fail(lv+': tarjeta con '+t.w+' palabras visibles');if(!t.det||t.open)fail(lv+': «Ver más» ausente o abierto');if(!t.ref)fail(lv+': tarjeta sin referencia');
   await p.click('#prbx');if(await p.$('.modal.prb'))fail(lv+': la tarjeta no se cerró');if(!await p.$('#cont'))fail(lv+': se perdió CONTINUAR')}
  if(!await p.evaluate(()=>Object.keys(__G.G.prb||{}).length))fail(lv+': la tarjeta vista no quedó en G.prb')}
 // 4) Nefrodex → 🔬 PRUEBAS: todas en la lista y se abren
 await p.evaluate(()=>{__G.nefrodex(()=>{})});if(!await p.$('#bprb'))fail('Nefrodex sin botón PRUEBAS');else{await p.click('#bprb');const n=await p.$$('[data-prb]');if(n.length!==cat.length)fail('lista con '+n.length+' de '+cat.length);else{await n[0].click();if(!await p.$('.modal.prb'))fail('la lista no abre la tarjeta');else{await p.click('#prbx');if(!await p.$('[data-prb]'))fail('al cerrar no volvió a la lista')}}}
 if(errs.length)fail('errores de página: '+errs.slice(0,3).join(' | '));
 console.log(bad?'PRUEBAS FALLA':'PRUEBAS PASA',cat.length,'pruebas',JSON.stringify(asg.n));await b.close();process.exit(bad?1:0)})();
