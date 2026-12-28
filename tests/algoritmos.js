// 🧩 ALGORITMOS: datos válidos; abre el minijuego, completa una lámina colocando bien los bloques (tocando y arrastrando),
// un bloque mal puesto rebota y cuenta error; «📖 VER LÁMINA COMPLETA» legible en 360×640; repaso rápido en secuencia.
const path=require('path'),fs=require('fs');const {chromium}=require('playwright');
(async()=>{let bad=0;const fail=m=>{console.log('ALGORITMOS: '+m);bad++};
 // ---- datos ----
 const temas=new Set(JSON.parse(fs.readFileSync(path.join(__dirname,'..','data','temario.json'),'utf8')).map(t=>t.id));
 const D=JSON.parse(fs.readFileSync(path.join(__dirname,'..','data','minijuegos','algoritmos.json'),'utf8'));const ids=new Set(),TIP=new Set(['inicio','pregunta','accion','resultado']);
 if(!Array.isArray(D)||D.length<2)fail('menos de 2 láminas');
 for(const A of D){if(ids.has(A.id))fail('id repetido '+A.id);ids.add(A.id);
  for(const k of ['id','titulo','tema','ref','nodos','aristas'])if(A[k]==null||A[k]==='')fail(A.id+': falta '+k);
  if(!temas.has(A.tema))fail(A.id+': tema '+A.tema+' no existe en el temario');if(!/Pocket Nephrology/.test(A.ref||''))fail(A.id+': la referencia no cita el libro');
  const N=new Map((A.nodos||[]).map(n=>[n.id,n]));if(N.size!==(A.nodos||[]).length)fail(A.id+': ids de nodo repetidos');
  const pos=new Set();for(const n of A.nodos||[]){if(!TIP.has(n.tipo))fail(A.id+'/'+n.id+': tipo '+n.tipo);if(!n.texto||n.texto.length>60)fail(A.id+'/'+n.id+': texto de '+(n.texto||'').length+' caracteres');
   if(typeof n.x!=='number'||typeof n.y!=='number')fail(A.id+'/'+n.id+': sin x, y');const k=n.x+','+n.y;if(pos.has(k))fail(A.id+': nodos encimados en '+k);pos.add(k)}
  const llega=new Set();for(const e of A.aristas||[]){if(!N.has(e.de)||!N.has(e.a))fail(A.id+': arista '+e.de+'→'+e.a+' apunta a un nodo inexistente');llega.add(e.a)}
  for(const n of A.nodos||[])if(n.tipo!=='inicio'&&!llega.has(n.id))fail(A.id+'/'+n.id+': nodo suelto (sin flecha que llegue)');
  if(!(A.nodos||[]).some(n=>n.tipo==='inicio'))fail(A.id+': sin nodo de inicio')}
 // ---- juego ----
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:640},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 const clr=async()=>{for(let i=0;i<4&&await p.$('.modal button');i++)await p.click('.modal button')};await clr();
 await p.evaluate(()=>window.__G.arcade());if(!(await p.$('[data-g="al"]')))fail('🧩 ALGORITMOS no aparece en MINIJUEGOS');await p.click('[data-g="al"]');
 if(!/ALGORITMOS/.test(await p.textContent('#pn')))fail('no abrió el selector');if(!(await p.$('#alr')))fail('sin «Repaso rápido: ver todas las láminas»');
 const A0=D[0];await p.evaluate(id=>{const d=[...document.querySelectorAll('details.altema')];d.forEach(x=>x.open=true)},A0.id);await p.click('[data-al="'+A0.id+'"]');await p.waitForTimeout(150);
 if(!(await p.$('#alver')))fail('sin botón 📖 VER LÁMINA COMPLETA en el juego');
 const holes=await p.$$eval('.aln.hole',h=>h.map(x=>x.dataset.n));if(holes.length<3)fail('menos de 3 huecos: '+holes.length);
 const nodo=id=>A0.nodos.find(n=>n.id===id);
 // un error a propósito: bloque equivocado en el primer hueco → rebota y cuenta
 {const want=nodo(holes[0]).texto;const blocks=await p.$$eval('.alb',bs=>bs.map(x=>[x.dataset.b,x.textContent]));const wrong=blocks.find(x=>x[1]!==want);
  if(wrong){await p.click('.alb[data-b="'+wrong[0]+'"]');await p.click('.aln.hole[data-n="'+holes[0]+'"]');await p.waitForTimeout(100);const e=await p.evaluate(()=>window.__G.ALG.err);if(e!==1)fail('el error no se registró ('+e+')');
   if(!(await p.$('.aln.hole[data-n="'+holes[0]+'"]')))fail('el bloque equivocado se quedó en el hueco')}}
 // coloca todos bien: el primero arrastrando con el dedo (puntero), los demás tocando
 let k=0;for(const h of holes){const want=nodo(h).texto;const bi=await p.$$eval('.alb',(bs,w)=>{const x=bs.find(y=>y.textContent===w);return x?x.dataset.b:null},want);if(bi==null){fail('falta el bloque «'+want+'»');continue}
  if(k===0){await p.$eval('.aln.hole[data-n="'+h+'"]',e=>e.scrollIntoView({block:'center',inline:'center'}));await p.$eval('.alb[data-b="'+bi+'"]',e=>e.scrollIntoView({block:'nearest',inline:'center'}));await p.waitForTimeout(100);const bb=await (await p.$('.alb[data-b="'+bi+'"]')).boundingBox(),hb=await (await p.$('.aln.hole[data-n="'+h+'"]')).boundingBox();
   if(hb.width<20){fail('hueco demasiado chico para el dedo')}await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.mouse.move(bb.x+30,bb.y-30,{steps:4});await p.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2,{steps:6});await p.mouse.up();await p.waitForTimeout(80);
   if(await p.$('.aln.hole[data-n="'+h+'"]'))fail('arrastrar no colocó el bloque')}
  if(await p.$('.aln.hole[data-n="'+h+'"]')){await p.click('.alb[data-b="'+bi+'"]');await p.click('.aln.hole[data-n="'+h+'"]')}k++;await p.waitForTimeout(60)}
 await p.waitForTimeout(200);const fin=await p.textContent('#pn');if(!/TERMINADO/.test(fin)||!/Lámina completa/.test(fin))fail('no terminó la lámina: '+fin.slice(0,120));if(!/1<\/b> errores|\b1 errores/.test(await p.innerHTML('#pn')))fail('el resultado no muestra el error');
 const st=await p.evaluate(id=>{const G=window.__G.G;return G.mj&&G.mj.alg&&G.mj.alg[id]?{alg:G.mj.alg[id],box:G.mj.box[id],best:G.mj.best.al}:null},A0.id);if(!st||!st.alg.b||!st.box||!st.best)fail('no guardó récord y repaso: '+JSON.stringify(st));
 // pistas: con errores acumulados vienen más nodos ya puestos
 const pis=async e=>{await p.evaluate(([id,e])=>{window.__G.G.mj.alg[id].e=e},[A0.id,e]);await p.evaluate(id=>{window.__G.algoritmos();},A0.id);await p.evaluate(()=>document.querySelectorAll('details.altema').forEach(x=>x.open=true));await p.click('.altema [data-al="'+A0.id+'"]');return (await p.$$('.aln.hole')).length};
 const h0=await pis(0),h9=await pis(9);if(!(h9<h0))fail('las pistas no aumentan con los errores: '+h0+' → '+h9);
 // VER LÁMINA COMPLETA en 360×640: todos los nodos con texto, referencia, zoom, botón CERRAR a la vista, pausa el reloj
 const t0=await p.evaluate(()=>window.__G.ALG.t0);await p.click('#alver');await p.waitForTimeout(700);
 const v=await p.evaluate(()=>{const m=document.querySelector('.modal.alvm');if(!m)return null;const r=m.querySelector('.alv').getBoundingClientRect(),x=m.querySelector('#alx').getBoundingClientRect(),n=[...m.querySelectorAll('.aln')];
  return {n:n.length,vac:n.filter(e=>!e.textContent.trim()||e.classList.contains('hole')).length,ref:/Pocket Nephrology/.test(m.textContent),w:r.right<=innerWidth+1&&r.left>=-1,xb:x.bottom<=innerHeight&&x.top>=0,z:+m.dataset.z,fs:parseFloat(getComputedStyle(n[0]).fontSize)}});
 if(!v)fail('no abrió la lámina completa');else{if(v.n!==A0.nodos.length||v.vac)fail('la lámina no muestra todos los recuadros: '+JSON.stringify(v));if(!v.ref)fail('lámina sin referencia');if(!v.w)fail('la lámina se sale de la pantalla');if(!v.xb)fail('CERRAR fuera de la pantalla');if(v.fs*v.z<6)fail('letra ilegible: '+v.fs*v.z)}
 const t1=await p.evaluate(()=>window.__G.ALG.t0);if(!(t1>t0))fail('el reloj no se pausó con la lámina abierta');
 const z1=await p.evaluate(()=>+document.querySelector('.modal.alvm').dataset.z);await p.click('.modal.alvm [data-z="+"]');const z2=await p.evaluate(()=>+document.querySelector('.modal.alvm').dataset.z);if(!(z2>z1))fail('el zoom no aumenta');
 await p.click('#alx');if(await p.$('.modal.alvm'))fail('CERRAR no cierra');
 // repaso rápido: recorre todas en secuencia
 await p.evaluate(()=>window.__G.algoritmos());await p.click('#alr');let seen=0;for(let i=0;i<D.length+2;i++){if(!(await p.$('.modal.alvm')))break;seen++;const nx=await p.$('.modal.alvm #aln:not([disabled])');if(!nx)break;await nx.click()}
 if(seen!==D.length)fail('repaso rápido mostró '+seen+'/'+D.length);await p.click('#alx');
 // MENÚ dentro: pregunta antes de salir
 await p.evaluate(()=>window.__G.algoritmos());await p.click('#alt');await p.click('#bMenu');await p.waitForTimeout(150);if(!(await p.$('#hN')))fail('MENÚ en el minijuego no pregunta antes de salir');else await p.click('#hN');
 if(errs.length)fail('errores: '+errs.slice(0,3).join(' | '));
 await b.close();console.log(bad?'ALGORITMOS FALLA':'ALGORITMOS PASA ('+D.length+' láminas, '+D.reduce((a,x)=>a+x.nodos.length,0)+' recuadros)');process.exit(bad?1:0)})();
