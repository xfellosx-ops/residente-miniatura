// Alarma de inactividad: los toques de más al apagarla no deben contestar la pregunta de abajo.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:400,height:860}});let bad=0;
await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+require('path').join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
await p.click('#t1');for(let i=0;i<15&&(await p.evaluate(()=>MODE))!=='world';i++){await p.evaluate(()=>{const d=document.querySelector("[data-dec]");d?d.click():pressA()});await p.waitForTimeout(60)}
await p.evaluate(()=>startWild());await p.waitForTimeout(100);await p.click('#bq');await p.waitForTimeout(100);
const before=await p.evaluate(()=>S.stats.n);await p.evaluate(()=>{unlockAudio();fireAlert()});if(!(await p.evaluate(()=>ALM.on&&!!ALM.g)))bad++,console.log('ALARMA: el bus de alarma no arrancó');
const box=await p.$eval('#tgt',e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
const o=await p.$eval('.opt',e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
for(let i=0;i<3;i++){const t=await p.$eval('#tgt',e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});await p.mouse.click(t.x,t.y)}
if(await p.evaluate(()=>ALM.on)){console.log('ALARMA: sigue sonando tras apagarla');bad++}await p.mouse.click(o.x,o.y);await p.waitForTimeout(200);await p.mouse.click(o.x,o.y);
const after=await p.evaluate(()=>({n:S.stats.n,dis:!!document.querySelector('.opt[disabled]')}));
if(!(after.n===before&&!after.dis)){console.log('ALARMA FALLA '+JSON.stringify(after));bad++}
await p.waitForTimeout(1300);await p.mouse.click(o.x,o.y);await p.waitForTimeout(100);if(!(await p.evaluate(()=>!!document.querySelector('.opt[disabled]')))){console.log('ALARMA: el juego no responde tras el escudo');bad++}const q=await b.newPage();await q.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await q.goto(p.url());await q.waitForTimeout(300);const nadie=await q.evaluate(()=>{unlockAudio();const a0=(G.alh||[]).length;fireAlert();return{on:alertOn,alh:(G.alh||[]).length-a0}});if(nadie.on||nadie.alh){console.log('ALARMA: sonó o contó sueño sin que nadie tocara '+JSON.stringify(nadie));bad++}
{const r=await p.evaluate(async()=>{const o={};unlockAudio();userT=Date.now();
 localStorage.setItem('rm_almodo','normal');Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});fireAlert();o.normalOculta=alertOn;
 Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});
 localStorage.setItem('rm_almodo','discreta');fireAlert();o.discretaSuena=alertOn;o.discretaMuda=!!(ALM.g&&ALM.g.gain.value===0);
 Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));o.seApagaAlSalir=!alertOn&&!ALM.on;
 Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));
 localStorage.setItem('rm_almodo','normal');return o});
 if(r.normalOculta||!r.discretaSuena||!r.discretaMuda||!r.seApagaAlSalir){console.log('ALARMA modos: '+JSON.stringify(r));bad++}}
console.log(bad?'ALARMA FALLA':'ALARMA PASA');await b.close();process.exit(bad?1:0)})();
