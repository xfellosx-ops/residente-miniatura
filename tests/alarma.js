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
 if(!(r.g>.2&&r.g<=.35&&r.soft)){console.log('ALARMA: discreta sin vibración quedó muda o fuerte '+JSON.stringify(r));bad++}}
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
/* r8: talleres del juego completo. Con calculadora/simulador/tabla/lámina abierta la alarma empieza DISCRETA y ESCALA TARDE:
   a los 60 s sigue blanda; a los 2 min sin toques, doble vibración, destello y campana a alDisc (también con vibración: Android);
   a los 3.5 min, fase 2 normal. En un CASO de taller es normal; al salir del taller vuelve a lo normal. Nunca se quita la alarma (regla 4). */
{const r=await p.evaluate(async()=>{const o={};localStorage.setItem('rm_almodo','normal');localStorage.removeItem('rm_almq');localStorage.setItem('rm_narco','1');
 const vibs=[],vb=navigator.vibrate;Object.defineProperty(navigator,'vibrate',{configurable:true,value:v=>{vibs.push(JSON.stringify(v));return true}});
 const prueba=async(abrir)=>{alarmaOff();abrir();shieldUntil=0;userT=Date.now();fireAlert();const x={tall:TALL,on:alertOn,soft:ALM.soft,g:ALM.g&&+ALM.g.gain.value.toFixed(2)};ALM.st=AC.currentTime-61;alarmPump();await new Promise(r=>setTimeout(r,250));x.esc=ALM.esc;x.soft2=ALM.soft;x.g2=+ALM.g.gain.value.toFixed(2);
  vibs.length=0;ALM.st=AC.currentTime-125;alarmPump();await new Promise(r=>setTimeout(r,250));x.esc2=ALM.esc;x.g3=+ALM.g.gain.value.toFixed(2);x.dest=$("#alert").classList.contains("dest");x.doble=vibs.includes('[500,140,500]');
  ALM.st=AC.currentTime-215;alarmPump();await new Promise(r=>setTimeout(r,250));x.esc3=ALM.esc;x.g4=+ALM.g.gain.value.toFixed(2);x.fase=+(AC.currentTime-ALM.t0).toFixed(1);alarmaOff();x.dest2=$("#alert").classList.contains("dest");return x};
 o.calc=await prueba(()=>tCalc({titulo:'Prueba',campos:[{k:'a',lab:'a',v:1}],calc:v=>[{lab:'x',val:v.a}]},title));
 o.sim=await prueba(()=>tSim({id:'pr',titulo:'Sim',grupos:[{t:'g',campos:[{k:'a',lab:'a',v:1}]}],acciones:[{t:'▶',fn:()=>{}}],init:()=>({}),res:()=>[],pantalla:()=>{}},title));
 o.tabla=await prueba(()=>tTabla({titulo:'T',cols:['','a'],filas:[['x','y']]},title));
 o.lamina=await prueba(()=>tLamina('L',[{t:'x',dib:()=>{}}],title));
 o.caso=await prueba(()=>tCaso({id:'pr',titulo:'C',nodos:{a:{t:'¿?',op:[{t:'sí',pts:1,fb:'bien'}]}}},title));
 o.menu=await prueba(()=>talleres(title));
 o.fuera=await prueba(()=>title());
 /* con DISCRETA elegida en PARTIDA sí escala aunque esté en el taller (la alarma no se puede quedar callada para siempre) */
 localStorage.setItem('rm_almodo','discreta');o.discTaller=await prueba(()=>tTabla({titulo:'T',cols:['','a'],filas:[['x','y']]},title));localStorage.setItem('rm_almodo','normal');Object.defineProperty(navigator,'vibrate',{configurable:true,value:vb});title();return o});
 /* escala tarde: blanda a los 61 s; a los 125 s doble vibración + destello + campana a ~0.3; a los 215 s fase 2 a todo volumen */
 const herr=['calc','sim','tabla','lamina'].every(k=>{const v=r[k];return v.tall==='herr'&&v.on&&v.soft===1&&v.esc===0&&v.soft2===1&&v.g2<=.35&&v.esc2===0&&v.dest&&v.doble&&v.g3>=.25&&v.g3<=.35&&v.esc3===1&&v.g4>.9&&v.fase>=5&&v.fase<6.5&&!v.dest2});
 const norm=k=>{const v=r[k];return v.on&&v.soft===0&&v.g===1};
 if(!herr||!norm('caso')||r.caso.tall!=='caso'||!norm('menu')||!norm('fuera')||r.fuera.tall!==0||r.discTaller.esc!==1){console.log('ALARMA en talleres: '+JSON.stringify(r));bad++}}
/* r7: PARTIDA explica la alarma en talleres */
{const tx=await p.evaluate(()=>{partida(title);const t=pn.innerText;title();return t});if(!/TALLERES[^\n]*DISCRETA[^\n]*escala tarde[^\n]*2 min[^\n]*CASOS/i.test(tx)){console.log('ALARMA: PARTIDA no explica la alarma en talleres');bad++}}
/* r7: si el navegador niega el Wake Lock en NORMAL con narcolepsia: un aviso por sesión que ofrece SEGUNDO PLANO */
{const c=await b.newPage({viewport:{width:400,height:860}});await c.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await c.addInitScript(()=>{window.__wlav=1;try{Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:()=>Promise.reject(new Error('NotAllowed'))}})}catch(e){}});
 await c.goto(p.url());await c.evaluate(()=>{localStorage.setItem('rm_almodo','normal');localStorage.setItem('rm_narco','1')});await c.reload();await c.waitForTimeout(300);
 await c.click('#t1');await c.waitForTimeout(200);const av=await c.evaluate(()=>{const d=document.querySelector('#wlav');return d?d.innerText:''});
 await c.evaluate(()=>{window._wl=null;unlockAudio()});await c.waitForTimeout(100);const n=await c.evaluate(()=>document.querySelectorAll('#wlav').length);
 if(await c.$('#wlS'))await c.click('#wlS');const modo=await c.evaluate(()=>localStorage.getItem('rm_almodo'));
 if(!/apagarse/.test(av)||!/SEGUNDO PLANO/.test(av)||n!==1||modo!=='fondo'){console.log('ALARMA: aviso de Wake Lock '+JSON.stringify({av,n,modo}));bad++}
 await c.evaluate(()=>localStorage.setItem('rm_almodo','normal'));await c.close()}
console.log(bad?'ALARMA FALLA':'ALARMA PASA');await b.close();process.exit(bad?1:0)})();
