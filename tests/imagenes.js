// IMÁGENES DE ESTUDIO: con un mapa de prueba, la figura guardada en IndexedDB aparece tras responder la pregunta del concepto.
// Se corre con un build que incluya data/imagenes_elegidas.json; si no hay mapa, la prueba solo comprueba que el cargador existe.
const path=require('path');const {chromium}=require('playwright');
// pares de oro: la imagen libre asignada a cada pregunta debe ser la esperada (o ninguna)
const fs=require('fs');let badOro=0;{const html=fs.readFileSync(path.join(__dirname,'..','dist','index.html'),'utf8');const m=html.match(/IMGMAP=(\{.*?\});/);const M=m?JSON.parse(m[1]):{};const O=JSON.parse(fs.readFileSync(path.join(__dirname,'imagenes_oro.json'),'utf8'));
 for(const [id,exp] of Object.entries(O)){if(id==='_')continue;const v=M[id],got=v&&v.libre?v.libre.u.split('/').pop().replace(/\.webp$/,''):null;if(got!==exp){console.log('IMAGENES: '+id+' esperaba '+exp+' y tiene '+got);badOro++}}}
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:400,height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=badOro;const fail=m=>{console.log('IMAGENES: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 await p.evaluate(()=>partida(title));if(!(await p.$('#pimg')))fail('sin botón 📷 CARGAR IMÁGENES en PARTIDA');
 const r=await p.evaluate(async()=>{const ids=Object.keys(IMGMAP);if(!ids.length)return{n:0};const id=ids.find(i=>IMGMAP[i].mas&&window.__G.TB[i])||ids.find(i=>IMGMAP[i].f)||ids[0],q=window.__G.TB[id]||window.__G.ALL[id];if(!q)return{n:ids.length,sinq:id};
  const png=await (await fetch('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')).blob();if(IMGMAP[id].f)await IDBI.put(IMGMAP[id].f,png);for(const x of IMGMAP[id].mas||[])await IDBI.put(x.f,png);
  renderQ(q,"T",0,()=>{},{glob:1});await new Promise(r=>setTimeout(r,500));document.querySelector('.opt[data-l="'+q.clave+'"]').click();await new Promise(r=>setTimeout(r,600));return{n:ids.length,img:!!document.querySelector('#qimg img'),mas:(IMGMAP[id].mas||[]).length,tabs:document.querySelectorAll('#qimg [data-gi]').length}});
 if(r.mas&&r.tabs<r.mas+1)fail('galería: '+r.tabs+' pestañas para '+(r.mas+1)+' figuras');if(r.n&&r.tabs){await p.click('#qimg [data-gi="1"]');await p.waitForTimeout(200)}
 if(r.n&&r.img){await p.click('#qimg img');await p.waitForTimeout(300);if(!(await p.$('#imgfull')))fail('tocar la imagen no la amplía');await p.keyboard.press('Escape');if(await p.$('#imgfull'))fail('Esc no cierra la imagen ampliada')}
 if(r.n&&!r.img)fail('la figura no apareció tras responder '+JSON.stringify(r));
 if(errs.length)fail(errs.join(' | '));console.log(bad?'IMAGENES FALLA':'IMAGENES PASA',r.n,'preguntas con imagen');await b.close();process.exit(bad?1:0)})();
