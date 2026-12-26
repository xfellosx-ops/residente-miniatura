// EQUIPO y RESERVA: con 6 en el equipo, la criatura nueva va a la reserva, llega al nivel del equipo y se puede cambiar desde el menú.
const path=require('path');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:400,height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const fail=m=>{console.log('EQUIPO: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 const ids=await p.evaluate(()=>Object.keys(CREA).slice(0,8));
 await p.evaluate(ids=>{S.team=ids.slice(0,6).map(id=>{const c=mkCrea(id);c.lvl=15;c.max=30+4*12;c.hp=c.max;return c});S.box=[mkCrea(ids[6])];save();teamMenu(()=>title())},ids);
 if(!/RESERVA \(1\)/.test(await p.textContent('#pn')))fail('el menú EQUIPO no muestra la reserva');
 await p.click('[data-i="2"]');await p.click('[data-r="0"]');if(!(await p.$('#sw')))fail('sin botón para cambiar equipo ⇄ reserva');else await p.click('#sw');
 const r=await p.evaluate(ids=>({en:S.team.some(c=>c.id===ids[6]),sale:S.box.some(c=>c.id===ids[2]),n:S.team.length}),ids);if(!r.en||!r.sale||r.n!==6)fail('el cambio no se hizo '+JSON.stringify(r));
 if(errs.length)fail(errs.join(' | '));console.log(bad?'EQUIPO FALLA':'EQUIPO PASA');await b.close();process.exit(bad?1:0)})();
