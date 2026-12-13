// IMÁGENES DE ESTUDIO: con un mapa de prueba, la figura guardada en IndexedDB aparece tras responder la pregunta del concepto.
// Se corre con un build que incluya data/imagenes_elegidas.json; si no hay mapa, la prueba solo comprueba que el cargador existe.
const path=require('path');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:400,height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const fail=m=>{console.log('IMAGENES: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 await p.evaluate(()=>partida(title));if(!(await p.$('#pimg')))fail('sin botón 📷 CARGAR IMÁGENES en PARTIDA');
 const r=await p.evaluate(async()=>{const ids=Object.keys(IMGMAP);if(!ids.length)return{n:0};const id=ids[0],q=window.__G.TB[id]||window.__G.ALL[id];if(!q)return{n:ids.length,sinq:id};
  const png=await (await fetch('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')).blob();await IDBI.put(IMGMAP[id].f,png);
  renderQ(q,"T",0,()=>{},{glob:1});await new Promise(r=>setTimeout(r,500));document.querySelector('.opt[data-l="'+q.clave+'"]').click();await new Promise(r=>setTimeout(r,600));return{n:ids.length,img:!!document.querySelector('#qimg img')}});
 if(r.n&&r.img){await p.click('#qimg img');await p.waitForTimeout(300);if(!(await p.$('#imgfull')))fail('tocar la imagen no la amplía');await p.keyboard.press('Escape');if(await p.$('#imgfull'))fail('Esc no cierra la imagen ampliada')}
 if(r.n&&!r.img)fail('la figura no apareció tras responder '+JSON.stringify(r));
 if(errs.length)fail(errs.join(' | '));console.log(bad?'IMAGENES FALLA':'IMAGENES PASA',r.n,'preguntas con imagen');await b.close();process.exit(bad?1:0)})();
