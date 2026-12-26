// Contrarreloj: 20 preguntas de peso alto sin reingreso, reloj de respuesta, récord guardado y comparación en la segunda vuelta.
const path=require('path');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const fail=m=>{console.log('CONTRARRELOJ: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 const clr=async()=>{for(let i=0;i<4&&await p.$('.modal button');i++)await p.click('.modal button')};
 const vuelta=async(nOk)=>{await clr();await p.evaluate(()=>{document.querySelector('details.mas').open=true});await p.click('#t12');let k=0,labs=[];
  for(let g=0;g<80&&!(await p.$('#cr1'));g++){await clr();if(!(await p.$('.q'))){await p.waitForTimeout(100);continue}
   if(await p.$('#gen'))await p.click('#gen');labs.push(await p.textContent('#pn .who'));
   const l=await p.evaluate(r=>{const id=document.querySelector('.q').dataset.id;const q=window.__G.TB[id]||window.__G.ALL[id];return r?q.clave:Object.keys(q.opciones).find(x=>x!==q.clave)},k<nOk);
   if(await p.$('#sabe'))await p.click('#sabe');await p.waitForTimeout(480);await p.click('.opt[data-l="'+l+'"]');await p.click('#cont');k++}
  return {k,labs,txt:await p.textContent('#pn')}};
 const A=await vuelta(15);
 if(A.k!==20)fail('se respondieron '+A.k+' (esperaba 20 sin reingresos)');
 if(!/15\/20 correctas/.test(A.txt))fail('resultado: '+A.txt.slice(0,120));
 if(!/Primer récord/.test(A.txt))fail('sin primer récord');
 if(!A.labs.every(t=>/⏱ \d+\/20 · \d+:\d\d/.test(t)))fail('etiqueta sin reloj: '+A.labs[0]);
 // segunda vuelta: ya hay récord, la etiqueta compara y 18/20 lo supera
 await clr();await p.click('#cr2');await p.waitForTimeout(200);await clr();
 const B=await vuelta(18);
 if(!B.labs.slice(1).some(t=>/récord [−+]\d+:\d\d/.test(t)))fail('sin comparación con el récord: '+B.labs[2]);
 if(!/Nuevo récord/.test(B.txt))fail('18/20 no superó el récord de 15/20');
 const G=await p.evaluate(()=>{try{return JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/glob|rm_g/.test(k))||'')||'{}').crr}catch(e){return null}});
 if(errs.length)fail('errores: '+errs.join(' | '));
 await b.close();console.log(bad?'CONTRARRELOJ FALLA':'CONTRARRELOJ PASA');process.exit(bad?1:0)})();
