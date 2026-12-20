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
/* 🔇: un toque corto no hace nada; mantenido 1 s pasa a DISCRETA solo 2 h (sin tocar el modo de PARTIDA); la alerta sigue pidiendo 3 toques; cambia de lugar */
{await p.evaluate(()=>{localStorage.setItem('rm_almodo','normal');localStorage.removeItem('rm_almq');userT=Date.now();shieldUntil=0;fireAlert()});await p.waitForTimeout(100);
 const c=async()=>p.$eval('#almq',e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});const pos=[];
 let q=await c();pos.push(q);await p.mouse.move(q.x,q.y);await p.mouse.down();await p.waitForTimeout(350);await p.mouse.up();
 const corto=await p.evaluate(()=>({m:ALMODO(),q:localStorage.getItem('rm_almq')}));
 await p.mouse.move(q.x,q.y);await p.mouse.down();await p.waitForTimeout(500);const mitad=await p.$eval('#almq',e=>e.style.getPropertyValue('--p'));await p.waitForTimeout(700);await p.mouse.up();
 const largo=await p.evaluate(()=>({m:ALMODO(),base:ALMODO0(),h:(+localStorage.getItem('rm_almq')-Date.now())/3600e3,on:alertOn,g:ALM.g&&ALM.g.gain.value}));
 const tg=await p.$eval('#tgt',e=>{const r=e.getBoundingClientRect();return{x:r.x+44,y:r.y+44}});const lejos=Math.hypot(tg.x-q.x,tg.y-q.y);
 for(let i=0;i<3;i++){const t=await p.$eval('#tgt',e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});await p.mouse.click(t.x,t.y)}
 const fin=await p.evaluate(()=>alertOn);
 for(let i=0;i<6;i++){await p.evaluate(()=>{alarmaOff();shieldUntil=0;userT=Date.now();fireAlert()});pos.push(await c())}await p.evaluate(()=>alarmaOff());
 const vence=await p.evaluate(()=>{localStorage.setItem('rm_almq',Date.now()-1);return ALMODO()});
 const distintas=new Set(pos.map(o=>Math.round(o.x)+','+Math.round(o.y))).size;
 const r={corto,mitad,largo,lejos:Math.round(lejos),fin,vence,distintas};
 if(corto.m!=='normal'||corto.q||largo.m!=='discreta'||largo.base!=='normal'||!(largo.h>1.9&&largo.h<=2)||!largo.on||largo.g!==0||fin||vence!=='normal'||distintas<3||!(parseInt(mitad)>20&&parseInt(mitad)<90)||lejos<150){console.log('ALARMA 🔇: '+JSON.stringify(r));bad++}
 await p.evaluate(()=>{localStorage.removeItem('rm_almq');localStorage.setItem('rm_almodo','normal')})}
/* al volver a la pestaña sin tocar nada, el temporizador de inactividad se rearma y la alarma suena */
{const r=await p.evaluate(async()=>{localStorage.setItem('rm_almodo','normal');localStorage.removeItem('rm_almq');alarmaOff();unlockAudio();userT=Date.now();const il=idleLimit;idleLimit=()=>400;
 Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,700));const oculta=alertOn;
 Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,900));const suena=alertOn;alarmaOff();idleLimit=il;poke();return{oculta,suena}});
 if(r.oculta||!r.suena){console.log('ALARMA: no se rearma al volver visible '+JSON.stringify(r));bad++}}
/* DISCRETA en un dispositivo sin vibración: campana baja, no silencio */
{const r=await p.evaluate(()=>{const nv=navigator.vibrate;Object.defineProperty(navigator,'vibrate',{configurable:true,value:undefined});localStorage.setItem('rm_almodo','discreta');userT=Date.now();shieldUntil=0;fireAlert();const g=ALM.g&&ALM.g.gain.value,soft=ALM.soft;alarmaOff();
 Object.defineProperty(navigator,'vibrate',{configurable:true,value:nv});localStorage.setItem('rm_almodo','normal');return{g,soft}});
 if(!(r.g>0&&r.g<=.2&&r.soft)){console.log('ALARMA: discreta sin vibración quedó muda o fuerte '+JSON.stringify(r));bad++}}
/* DISCRETA escala: sin respuesta en 60 s pasa a fase 2 a todo volumen (también con 🔇 de 2 h) */
{const r=await p.evaluate(async()=>{const o={};for(const modo of ['fijo','almq']){alarmaOff();shieldUntil=0;userT=Date.now();if(modo==='fijo'){localStorage.setItem('rm_almodo','discreta');localStorage.removeItem('rm_almq')}else{localStorage.setItem('rm_almodo','normal');localStorage.setItem('rm_almq',Date.now()+3600e3)}
  fireAlert();const s0=ALM.soft;ALM.st=AC.currentTime-30;alarmPump();const s30=ALM.soft;ALM.st=AC.currentTime-61;alarmPump();await new Promise(r=>setTimeout(r,250));o[modo]={s0,s30,soft:ALM.soft,esc:ALM.esc,g:+ALM.g.gain.value.toFixed(2),fase:+(AC.currentTime-ALM.t0).toFixed(1)};alarmaOff()}
 localStorage.removeItem('rm_almq');localStorage.setItem('rm_almodo','normal');return o});
 for(const [k,v] of Object.entries(r))if(!(v.s0===1&&v.s30===1&&v.soft===0&&v.esc===1&&v.g>.9&&v.fase>=5&&v.fase<6.5)){console.log('ALARMA: DISCRETA no escala a los 60 s ('+k+') '+JSON.stringify(v));bad++}}
/* voz de alarma: alterna frases sin repetir la anterior; la primera es «¡Despierta, Alfredo!» */
{const r=await p.evaluate(()=>{const sa=sayAl,out=[];sayAl=t=>out.push(t);localStorage.setItem('rm_narco','1');localStorage.setItem('rm_almodo','normal');alarmaOff();userT=Date.now();shieldUntil=0;fireAlert();for(let i=0;i<20;i++)almVozTick();alarmaOff();sayAl=sa;localStorage.removeItem('rm_narco');return out});
 const rep=r.some((t,i)=>i&&t===r[i-1]),dis=new Set(r.map(t=>t.replace(/\d+/g,'#'))).size;
 if(r[0]!=='¡Despierta, Alfredo!'||rep||dis<3||!r.some(t=>/Son las \d+ y \d\d/.test(t))){console.log('ALARMA: la voz no alterna frases '+JSON.stringify(r.slice(0,8)));bad++}}
/* iPhone: con el modo narcolepsia la sesión de audio pasa a «playback» (suena con el interruptor de silencio) */
/* comprobación diaria: primera sesión del día suena ~1 s y pregunta (no bloquea); NO da el consejo del volumen; una vez al día */
{const c=await b.newPage({viewport:{width:400,height:860}});await c.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await c.addInitScript(()=>{window.__almchk=1;try{Object.defineProperty(navigator,'audioSession',{configurable:true,value:{type:'auto'}})}catch(e){}});
 await c.goto(p.url());await c.evaluate(()=>{localStorage.removeItem('rm_almchk');localStorage.removeItem('rm_narco');localStorage.setItem('rm_almodo','normal')});await c.reload();await c.waitForTimeout(300);
 await c.click('#t1');await c.waitForTimeout(1900);const sess=await c.evaluate(()=>navigator.audioSession.type);
 const ban=await c.evaluate(()=>{const d=document.querySelector('#almchk');return d?d.textContent:''});const modo=await c.evaluate(()=>MODE);
 if(await c.$('#acN'))await c.click('#acN');const no=await c.evaluate(()=>{const d=document.querySelector('#almchk');return d?d.textContent:''});
 await c.reload();await c.waitForTimeout(300);await c.click('#t1');await c.waitForTimeout(1900);const otra=await c.evaluate(()=>!!document.querySelector('#almchk'));
 const r={sess,ban,modo,no,otra};
 if(sess!=='playback'||!/¿La oíste\?/.test(ban)||modo==='title'||!/volumen multimedia/.test(no)||!/silencio/.test(no)||otra){console.log('ALARMA: comprobación diaria / iPhone '+JSON.stringify(r));bad++}await c.close()}
console.log(bad?'ALARMA FALLA':'ALARMA PASA');await b.close();process.exit(bad?1:0)})();
