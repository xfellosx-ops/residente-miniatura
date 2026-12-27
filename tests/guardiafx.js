// Guardia con combate: la franja de combate se ve en el teléfono, acertar ataca al rival y fallar hace que te golpee.
const path=require('path');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const fail=m=>{console.log('GUARDIAFX: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 const clr=async()=>{for(let i=0;i<4&&await p.$('.modal button');i++)await p.click('.modal button')};await clr();await p.click('#tg');await p.waitForTimeout(200);await clr();if(await p.$('[data-pr]'))await p.click('[data-pr]');
 const ev=[],fx=[];for(let k=0;k<4;k++){await clr();await p.waitForSelector('.q',{timeout:5000});if(await p.$('#gen'))await p.click('#gen');
  if(k===0){const cls=await p.evaluate(()=>document.body.className);if(!/qgf/.test(cls))fail('sin franja de combate: '+cls);const v=await p.evaluate(()=>getComputedStyle(document.querySelector('canvas')).display);if(v==='none')fail('lienzo oculto')}
  const l=await p.evaluate(r=>{const id=document.querySelector('.q').dataset.id;const q=window.__G.TB[id]||window.__G.ALL[id];return r?q.clave:Object.keys(q.opciones).find(x=>x!==q.clave)},k!==1);
  if(await p.$('#sabe'))await p.click('#sabe');await p.waitForTimeout(420);await p.click('.opt[data-l="'+l+'"]');await p.waitForTimeout(150);
  ev.push(await p.evaluate(()=>window.__G.GF&&window.__G.GF.ev&&window.__G.GF.ev.k));fx.push(await p.evaluate(()=>window.__G.GFX.log.slice(-1)[0]));await p.click('#cont')}
 if(ev[0]!=='atk'||ev[1]!=='hit')fail('eventos: '+ev.join(','));
 /* r9: golpes propios: ataque (gAtk) al acertar, golpe (gGolpe) al fallar, ≥300 ms tras ok/bad; al estabilizar al paciente, fanfarria breve (lvlup) */
 if(!['gAtk','lvlup'].includes(fx[0])||fx[1]!=='gGolpe'||(await p.evaluate(()=>window.__G.GFX.ms))<300)fail('efectos de la guardia: '+fx.join(','));
 {const r=await p.evaluate(()=>{const G=window.__G.GF;if(!G)return null;G.live=1;G.foe.hp=10;window.__G.GFX.log.length=0;const q={};window.QHOOK&&window.QHOOK(q,true);return window.__G.GFX.log.join(',')});if(r!==null&&r!=='gAtk,lvlup')fail('sin fanfarria de ¡ESTABLE!: '+r)}
 if(errs.length)fail('errores: '+errs.join(' | '));
 await b.close();console.log(bad?'GUARDIAFX FALLA':'GUARDIAFX PASA');process.exit(bad?1:0)})();
