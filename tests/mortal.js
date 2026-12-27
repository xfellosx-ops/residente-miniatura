// Examen Mortal: bloqueado hasta 60 % / fin del juego / 5 ene; bloque de 25 con reloj del Consejo, sin entrar al repaso, resultado por nivel y tema.
const path=require('path');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const fail=m=>{console.log('MORTAL: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 const clr=async()=>{for(let i=0;i<4&&await p.$('.modal button');i++)await p.click('.modal button')};
 const N=await p.evaluate(()=>window.__G.RETO.length);if(!N){console.log('MORTAL PASA (sin preguntas todavía)');await b.close();return}
 await clr();await p.evaluate(()=>{const d=document.querySelector('details.mas');if(d)d.open=true});await p.click('#t15');await p.waitForTimeout(150);
 const t0=await p.textContent('#pn');if(!/BLOQUEADO|ABRIR YA|Llevas/.test(t0))fail('no muestra el estado de bloqueo: '+t0.slice(0,80));
 if(await p.$('#mo8'))await p.click('#mo8');await p.waitForTimeout(150);
 await p.click('[data-mn="25"]');let k=0,labs=[];
 for(let g=0;g<120&&!(await p.$('#mo1'));g++){await clr();if(!(await p.$('.q'))){await p.waitForTimeout(100);continue}
  if(await p.$('#gen'))await p.click('#gen');labs.push(await p.textContent('#pn .who'));
  const l=await p.evaluate(r=>{const id=document.querySelector('.q').dataset.id;const q=window.__G.RETO.find(x=>x.id===id);return r?q.clave:Object.keys(q.opciones).find(x=>x!==q.clave)},k%3!==0);
  if(await p.$('#sabe'))await p.click('#sabe');await p.waitForTimeout(450);await p.click('.opt[data-l="'+l+'"]');await p.click('#cont');k++}
 const txt=await p.textContent('#pn');
 if(k<25)fail('solo se respondieron '+k);
 if(!/RESULTADO/.test(txt)||!/Por tema/.test(txt))fail('sin resultado por tema: '+txt.slice(0,100));
 if(!labs.every(t=>/☠️ \d+\/\d+ · ⏳ \d+:\d\d/.test(t)))fail('etiqueta sin reloj del bloque: '+labs[0]);
 const enRepaso=await p.evaluate(()=>{const ids=new Set(window.__G.RETO.map(q=>q.id));const k=Object.keys(localStorage).map(x=>localStorage.getItem(x)).join(' ');return [...ids].some(i=>k.includes('"'+i+'":{"b"'))});
 if(enRepaso)fail('una pregunta del Examen Mortal entró al repaso espaciado');
 if(errs.length)fail('errores: '+errs.join(' | '));
 await b.close();console.log(bad?'MORTAL FALLA':'MORTAL PASA');process.exit(bad?1:0)})();
