// modo narcolepsia apagado: sin botones de sueño y sin alarma
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../dist/index.html'));await p.waitForTimeout(800);
const ok=[];const vis=async s=>p.evaluate(s=>{const e=document.querySelector(s);return !!(e&&e.offsetParent)},s);
await p.evaluate(()=>partida(title));await p.waitForTimeout(200);
ok.push(['interruptor visible',await vis('#pnar')]);
await p.click('#pnar');await p.waitForTimeout(200);
ok.push(['dice NO',(await p.textContent('#pnar')).includes('NO')]);
ok.push(['clase sinnarco',await p.evaluate(()=>document.body.classList.contains('sinnarco'))]);
ok.push(['lowA apagado',await p.evaluate(()=>{setLow(20,'x');return !lowA()})]);
ok.push(['alarma no suena',await p.evaluate(()=>{fireAlert();return !alertOn})]);
await p.evaluate(()=>title());await p.waitForTimeout(300);
ok.push(['sin SIESTA en portada',!(await vis('#t7'))]);
await p.evaluate(()=>partida(title));await p.click('#pnar');await p.waitForTimeout(200);
ok.push(['vuelve a SÍ',(await p.textContent('#pnar')).includes('SÍ')&&!(await p.evaluate(()=>document.body.classList.contains('sinnarco')))]);
const bad=ok.filter(x=>!x[1]);bad.forEach(x=>console.log('falla:',x[0]));if(errs.length)console.log(errs);
console.log(bad.length||errs.length?'NARCO FALLA':'NARCO PASA');await b.close()})();
