// Por tema: lista de los 26 temas, un tema abre nuevas/pendientes, falladas y subtemas; un subtema juega su ronda y califica.
const path=require('path');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const fail=m=>{console.log('PORTEMA: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 const clr=async()=>{for(let i=0;i<4&&await p.$('.modal button');i++)await p.click('.modal button')};
 await clr();await p.evaluate(()=>{const d=document.querySelector('details.mas');if(d)d.open=true});await p.click('#t16');await p.waitForTimeout(150);
 const n=await p.$$eval('[data-tm]',x=>x.length);if(n<20)fail('solo '+n+' temas');
 await p.click('[data-tm]');await p.waitForTimeout(150);
 if(!(await p.$('#pa1'))||!(await p.$('[data-st]')))fail('el tema no muestra modos ni subtemas');
 await p.click('[data-st]');let k=0;
 for(let g=0;g<80&&!(await p.$('#pr1'));g++){await clr();if(!(await p.$('.q'))){await p.waitForTimeout(100);continue}
  if(await p.$('#gen'))await p.click('#gen');
  const l=await p.evaluate(()=>{const id=document.querySelector('.q').dataset.id;const q=window.__G.TB[id]||window.__G.ALL[id];return q.clave});
  if(await p.$('#sabe'))await p.click('#sabe');await p.waitForTimeout(420);await p.click('.opt[data-l="'+l+'"]');await p.click('#cont');k++}
 if(!k)fail('el subtema no jugó preguntas');if(!(await p.$('#pr1')))fail('sin pantalla final');
 if(errs.length)fail('errores: '+errs.join(' | '));
 await b.close();console.log(bad?'PORTEMA FALLA':'PORTEMA PASA');process.exit(bad?1:0)})();
