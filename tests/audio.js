// Sonido: el botón 🔊/🔉/🔇 cambia y se recuerda; la música cambia con la situación; 🏠 INICIO vuelve al título desde el mundo y desde un combate.
const path=require('path');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:400,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const fail=m=>{console.log('AUDIO: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 const mus=()=>p.evaluate(()=>MUS.name);const AUD_TALL=await p.evaluate(()=>AUD.tall);if(!(AUD_TALL<=.3))fail('AUD.tall > 0.3');
 if(await mus()!=='title')fail('sin música de título');
 await p.click('#cv');await p.waitForTimeout(200);if(!(await p.evaluate(()=>!!AC)))fail('no se creó el audio');
 const s0=await p.textContent('#bSnd');await p.click('#bSnd');const s1=await p.textContent('#bSnd');await p.click('#bSnd');const s2=await p.textContent('#bSnd');await p.click('#bSnd');const s3=await p.textContent('#bSnd');
 if(!(s0==='🔊'&&s1==='🔉'&&s2==='🔇'&&s3==='🔊'))fail('ciclo del botón '+[s0,s1,s2,s3]);
 await p.click('#bSnd');await p.click('#bSnd');await p.reload();await p.waitForTimeout(300);if(await p.textContent('#bSnd')!=='🔇')fail('no recuerda el silencio');
 await p.click('#bSnd');
 await p.click('#t1');for(let i=0;i<12&&(await p.evaluate(()=>MODE))!=='world';i++){await p.evaluate(()=>{const d=document.querySelector("[data-dec]");d?d.click():pressA()});await p.waitForTimeout(80)}
 if(await mus()!=='walk')fail('sin música de caminata: '+await mus());
 await p.evaluate(()=>startWild());await p.waitForTimeout(100);if(await mus()!=='wild')fail('sin música de combate');
 /* identidad de región en combate: el tono y la variante de la región llegan a wild */
 {const r=await p.evaluate(()=>{const ro=regionOf;regionOf=()=>({id:9,musica:{pista:'walk',tp:3,lead:'p12',ritmo:'marcha'}});combatMusic('wild');const o={tp:MUS.tp,lead:MUS.tr.ch[0].w,bat:MUS.tr.ch.find(c=>c.d).s,bl:MUS.tr.ch.find(c=>c.d).p.len,orig:TR.wild.ch[0].w};regionOf=ro;music('wild');return o});
  if(r.tp!==3||r.lead!=='p12'||r.bat!==await p.evaluate(()=>RITMOS.marcha)||r.orig==='p12'||r.bl<256)fail('el combate no toma la identidad de la región: '+JSON.stringify(r))}
 await p.evaluate(()=>sfx.power('player','Alquilante'));
 await p.click('#bMenu');if(!(await p.$('#hY')))fail('sin opción de inicio en combate');await p.click('#hY');await p.waitForTimeout(100);
 if((await p.evaluate(()=>MODE))!=='title'||(await mus())!=='title')fail('no volvió al título desde combate');
 await p.click('#t1');for(let i=0;i<12&&(await p.evaluate(()=>MODE))!=='world';i++){await p.evaluate(()=>{const d=document.querySelector("[data-dec]");d?d.click():pressA()});await p.waitForTimeout(80)}
 await p.click('#bMenu');await p.click('#m9');if((await p.evaluate(()=>MODE))!=='title')fail('🏠 INICIO del menú no volvió al título');
 await p.evaluate(()=>mapa(title));if(await mus()!=='map')fail('sin música de mapa');
 await p.evaluate(()=>torre(title));if(await mus()!=='torre')fail('sin música de torre');
 await p.evaluate(()=>{['door','locked','travel','roar','heal','faint','chal','item'].forEach(k=>sfx[k]())});await p.waitForTimeout(300);
 /* menú: mover el cursor hace tick y la voz se configura */
 await p.evaluate(()=>partida(title));if(!(await p.$('#pvr'))||!(await p.$('#pvo')))fail('sin ajustes de voz en PARTIDA');
 {const n=await p.evaluate(()=>{if(!document.querySelector('#palp'))return -1;$("#palp").click();return almPrueba()});const tx=await p.evaluate(()=>pn.innerText);if(!(n>10))fail('PROBAR ALARMA no programa las fases: '+n);if(!/iPhone/.test(tx))fail('falta la advertencia de iPhone en SEGUNDO PLANO');if(await p.evaluate(()=>!VOZ)&&!/no tiene voz en español/.test(tx))fail('PARTIDA no avisa que falta la voz en español')}
 await p.click('#pvr');if(!(await p.evaluate(()=>Math.abs(vozCfg().r-1.1)<.01)))fail('la velocidad de voz no se guarda: '+await p.evaluate(()=>vozCfg().r));
 /* r7: volumen de la voz (3 niveles) con PROBAR */
 {if(!(await p.$('#pvv'))||!(await p.$('#pvp')))fail('sin volumen de voz o PROBAR en PARTIDA');else{const v=[];for(let i=0;i<3;i++){await p.click('#pvv');v.push(await p.evaluate(()=>vozCfg().v))}if(JSON.stringify(v)!=='[0.7,0.45,1]')fail('volumen de voz no rota en 3 niveles: '+v)}}
 /* duck y botón de sonido no chocan: con pregunta en pantalla la música queda baja aunque se toque 🔊 */
 const dk=await p.evaluate(()=>{SND=2;duck(1);sndApply();const a=musLevel();duck(0);return [a,musLevel()]});if(!(dk[0]<dk[1]*.5))fail('sndApply ignora el duck '+dk);
 /* r7: dentro de cualquier taller la música queda a 0.3 (sin sumarse con el duck de pregunta) y vuelve a su nivel al salir */
 {const r=await p.evaluate(()=>{SND=2;duck(0);title();const n0=musLevel();talleres(title);const hub=musLevel(),mn=MUS.name;tCalc({titulo:'P',campos:[{k:'a',lab:'a',v:1}],calc:v=>[]},title);const calc=musLevel();duck(1);const dq=musLevel();duck(0);title();return{n0,hub,mn,calc,dq,fuera:musLevel()}});
  /* r8: en las herramientas (calculadora, simulador…) la música queda en 0 como en la app aparte; en el menú y los casos, a 0.3; las pistas del taller rotan */
  const k=r.n0*AUD_TALL;if(!(Math.abs(r.hub-k)<1e-6&&r.calc===0&&r.dq===0&&r.fuera===r.n0&&r.n0>0&&['lab','torre','puzzle'].includes(r.mn)))fail('música en talleres (menú 0.3, herramientas 0) o no vuelve: '+JSON.stringify(r))}
 /* r8: rotación de pistas: talleres lab → torre → puzzle cada 2 vueltas; región: pista A y B alternan cada 2 vueltas */
 {const r=await p.evaluate(()=>{const seq=[];talleres(title);seq.push(MUS.name);for(let i=0;i<3;i++){MUS.step=AUD.rotN*MUS.tr.len;const ac=AC.state;musRot(MUS.rot,MUS.ri+1);seq.push(MUS.name)}title();
   const ro=regionOf;regionOf=()=>({id:3,musica:{pista:'walk2',tp:0,bpm:120}});walkMusic();const a=MUS.name,la=MUS.tr.ch[0].w;musRot(MUS.rot,MUS.ri+1);const bb=MUS.name,lb=MUS.tr.ch[0].w;walkMusic();const sigue=MUS.name;regionOf=ro;title();return{seq,a,bb,la,lb,sigue,rotN:AUD.rotN}});
  if(r.seq.join()!=='lab,torre,puzzle,lab'&&new Set(r.seq.slice(0,3)).size!==3)fail('las pistas del taller no rotan: '+JSON.stringify(r));if(r.a!=='walk2'||r.bb===r.a||!/^walk/.test(r.bb)||!['flauta','campana'].includes(r.lb)||r.sigue!==r.bb||r.rotN!==2)fail('pista B de región: '+JSON.stringify(r))}
 /* r8: respiro creciente: tras la primera hora, silencios de 60–90 s cada 6–8 min */
 {const r=await p.evaluate(()=>{SND=2;HIDE=0;DUCK=0;music('walk');const o=[];for(const tot of [3700,7300]){MUS.tot=tot;MUS.rj=1;MUS.play=7*60;RESP=0;musTick();o.push({seg:MUS.respSeg,resp:RESP>0});RESP=0;sndApply()}MUS.tot=3700;MUS.rj=1;MUS.play=5*60;RESP=0;musTick();o.push({antes:RESP>0});MUS.tot=0;RESP=0;sndApply();return o});
  if(!(r[0].resp&&r[0].seg>=60&&r[0].seg<=62&&r[1].resp&&r[1].seg>=88&&r[1].seg<=90&&!r[2].antes))fail('respiro creciente: '+JSON.stringify(r))}
 /* r8: dos timbres de melodía nuevos (flauta, campana) disponibles para las regiones */
 {const r=await p.evaluate(()=>{const v=walkVar('walk',{lead:'flauta'}),w=walkVar('walk',{lead:'campana'});return[v.ch[0].w,w.ch[0].w,!!LEADS.flauta&&!!LEADS.campana]});if(r[0]!=='flauta'||r[1]!=='campana'||!r[2])fail('timbres nuevos: '+r)}
 /* r8: vozNorm: siglas, unidades, símbolos, rangos, iones y decimales como se dicen en México (frases de referencia) */
 {const REF=[['TFGe 25 mL/min/1.73 m²','te efe ge estimada 25 mililitros por minuto por 1 punto 73 metros cuadrados'],
   ['K⁺ 6.5 mmol/L y HCO₃⁻ 14 mEq/L','potasio 6 punto 5 milimoles por litro y bicarbonato 14 miliequivalentes por litro'],
   ['IECA/ARA II si ERC G3a–G5','iéca o ara dos si e erre ce G3a a G5'],
   ['PTH ≥ 300 pg/mL; FGF23 alto','pe te hache mayor o igual a 300 picogramos por mililitro; efe ge efe veintitrés alto'],
   ['Na⁺ 120 → 128 en 24 h, máximo 8 mEq/L/d','sodio 120 a 128 en 24 horas, máximo 8 miliequivalentes por litro al día'],
   ['ADAMTS13 < 10 % en MAT; SHU','adamts trece menor de 10 % en mat; ese hache u'],
   ['PLA2R positivo, ANCA negativo, KDIGO 2024','pe ele a dos erre positivo, anca negativo, keidígo 2024'],
   ['HD o DP; TRRC 25 mL/kg/h; LRA','hache de o de pe; te erre erre ce 25 mililitros por kilo por hora; ele erre a'],
   ['Dosis 1 g/d; albúmina 3.5 g/dL','Dosis 1 gramo al día; albúmina 3 punto 5 gramos por decilitro'],
   ['SRAA → K⁺ ↑; pCO₂ 30 mmHg','ese erre a a lleva a potasio sube; pe ce o dos 30 milímetros de mercurio'],
   ['1,500 mL; Kt/V ≥ 1.2; 2 × 3; 5 ± 1; 140 µg','1500 mililitros; ka te sobre ve mayor o igual a 1 punto 2; 2 por 3; 5 más menos 1; 140 microgramos'],
   ['IgA 3-5 g/L y Ca²⁺ 1.1','i ge a 3 a 5 gramos por litro y calcio 1 punto 1']];
  const r=await p.evaluate(R=>R.map(([a,e])=>[a,vozNorm(a),e]),REF);for(const [a,o,e] of r)if(o!==e)fail('vozNorm «'+a+'» → «'+o+'» (esperado «'+e+'»)')}
 /* r8: PARTIDA dice qué voz quedó elegida y avisa del volumen en Android */
 {const tx=await p.evaluate(()=>{partida(title);const t=(document.querySelector('#pvinfo')||{}).innerText||'';title();return t});if(!/Voz elegida|Sin voz elegida/.test(tx)||!/Android/.test(tx))fail('PARTIDA no muestra la voz elegida: '+tx)}
 /* r8/r9: alarma de máquina: tonos de 500–1000 Hz (niveles en la prueba de niveles r9), prioridad alta (10 pulsos) y media (3); muda con la alarma de inactividad, con 🔕 y con 🔇 */
 {const r=await p.evaluate(async()=>{try{await AC.resume()}catch(e){}const SR=44100,db=x=>20*Math.log10(Math.max(x,1e-9)),keep={AC,MG,FG,AG,NZ,tr:MUS.tr,g:MUS.g,mg:MAQ.g};MUS.tr=null;SND=2;
   async function rend(sec,fn){const off=new OfflineAudioContext(1,Math.ceil((sec+.3)*SR),SR);audioGraph(off);off.suspend(.3).then(()=>{fn(off);off.resume()});return (await off.startRendering()).getChannelData(0).subarray(Math.floor(.3*SR))}
   const o={};for(const pr of ['alta','media']){const d=await rend(4,()=>maqEv(.31,pr,FG));let m=0,z=0,on=0,n=0;for(let i=1;i<d.length;i++){m=Math.max(m,Math.abs(d[i]));if((d[i-1]<0)!==(d[i]<0))z++;const a=Math.abs(d[i])>.003;if(a&&!on){n++;on=1;i+=400}else if(!a){let q=1;for(let k=i;k<Math.min(d.length,i+300);k++)if(Math.abs(d[k])>.003){q=0;break}if(q)on=0}}
    const [a,b]=(()=>{let a=0,b=d.length;while(a<b&&Math.abs(d[a])<1e-3)a++;while(b>a&&Math.abs(d[b-1])<1e-3)b--;return[a,b]})();o[pr]={pico:+db(m).toFixed(1),pulsos:n}}
   AC=keep.AC;MG=keep.MG;FG=keep.FG;AG=keep.AG;NZ=keep.NZ;MUS.tr=keep.tr;MUS.g=keep.g;MAQ.g=keep.mg;
   /* en el simulador real: la alarma de la máquina arranca, 🔕 la calla 2 min, la de inactividad y 🔇 la callan */
   tCalc({titulo:'Sim',campos:[{k:'a',lab:'a',v:1}],calc:v=>[],pantalla:x=>{}},title);const cv=pn.querySelector('.tscr')||document.createElement('canvas');if(!cv.isConnected)pn.appendChild(cv);
   tMaqAl(cv,['PRESIÓN VENOSA']);o.pr=MAQ.pr;o.btn=!!document.querySelector('#tmq');await new Promise(r=>setTimeout(r,200));o.g1=+MAQ.g.gain.value.toFixed(2);
   document.querySelector('#tmq').click();await new Promise(r=>setTimeout(r,250));o.mute=+MAQ.g.gain.value.toFixed(2);o.btnTx=document.querySelector('#tmq').textContent;MAQ.mute=0;
   await new Promise(r=>setTimeout(r,250));o.g2=+MAQ.g.gain.value.toFixed(2);ALM.on=1;await new Promise(r=>setTimeout(r,250));o.inact=+MAQ.g.gain.value.toFixed(2);ALM.on=0;
   SND=0;await new Promise(r=>setTimeout(r,250));o.snd0=+MAQ.g.gain.value.toFixed(2)+fxLevel();SND=2;sndApply();tMaqAl(cv,[]);o.sinAl=!document.querySelector('#tmq');title();await new Promise(r=>setTimeout(r,250));o.fin=MAQ.iv===0;return o});
  if(!(r.alta.pico<=-6&&r.media.pico<=-6&&r.alta.pulsos===10&&r.media.pulsos===3))fail('alarma de máquina (nivel/patrón): '+JSON.stringify(r));
  if(!(r.pr==='alta'&&r.btn&&r.g1>.9&&r.mute<.05&&/1:5\d|2:00/.test(r.btnTx)&&r.g2>.9&&r.inact<.05&&r.snd0<.05&&r.sinAl&&r.fin))fail('alarma de máquina (🔕, inactividad, 🔇): '+JSON.stringify(r))}
 /* r8: los simuladores de TRRC, HD y ECMO llaman al sonido de máquina; el caso de LVAD lo hace sonar */
 {const fs=require('fs'),T=f=>fs.readFileSync(path.join(__dirname,'..','engine','talleres',f),'utf8');if(!/tMaqAl\(/.test(T('30_trrc.js'))||!/tMaqAl\(/.test(T('40_hd.js'))||!/tMaqAl\(/.test(T('80_otras.js'))||!/tMaqSuena\(/.test(T('80_otras.js')))fail('falta el sonido de máquina en TRRC, HD, ECMO o LVAD')}
 /* r8: 🔈 LEER en calculadora y simulador: resultados principales con unidad y nivel (aunque VOZ esté apagada) */
 {const r=await p.evaluate(()=>{const s0=say,o=[];say=(t,w,f)=>o.push([t,!!f]);tCalc({titulo:'P',campos:[{k:'a',lab:'a',v:1}],calc:v=>[{lab:'TFGe',val:25,u:'mL/min/1.73 m²',nivel:'bad'},{lab:'K',val:4.2,u:'mmol/L',nivel:'ok'}]},title);const b1=document.querySelector('#tlee');b1&&b1.click();
   tSim({id:'pr',titulo:'Sim',grupos:[{t:'g',campos:[{k:'a',lab:'a',v:1}]}],acciones:[{t:'▶',fn:()=>{}}],init:()=>({}),res:()=>[{lab:'Kt/V',val:1.1,nivel:'warn'}],pantalla:()=>{}},title);const b2=document.querySelector('#tlee');b2&&b2.click();say=s0;title();return o});
  if(!(r.length===2&&/TFGe: 25 mL\/min\/1.73 m², alerta alta\. K: 4\.2 mmol\/L, normal/.test(r[0][0])&&r[0][1]&&/Kt\/V: 1\.1, alerta/.test(r[1][0])))fail('🔈 LEER: '+JSON.stringify(r))}
 /* r8: tCaso lee la pregunta del paso con VOZ activa */
 {const r=await p.evaluate(()=>{const s0=say,v0=S.voice,o=[];say=t=>o.push(t);S.voice=true;tCaso({id:'pr',titulo:'C',nodos:{a:{t:'¿Qué haces con el potasio?',op:[{t:'sí',pts:1,fb:'bien'}]}}},title);S.voice=false;tCaso({id:'pr',titulo:'C',nodos:{a:{t:'No se lee',op:[{t:'sí',pts:1,fb:'bien'}]}}},title);say=s0;S.voice=v0;title();return o});
  if(r.length!==1||!/^¿Qué haces con el potasio\?/.test(r[0]))fail('tCaso no lee la pregunta: '+JSON.stringify(r))}
 /* r8: SEGUNDO PLANO: señal a −60 dBFS + mediaSession; notificación persistente si la alarma suena con la página oculta */
 {const r=await p.evaluate(()=>{localStorage.setItem('rm_narco','1');localStorage.setItem('rm_almodo','fondo');fondoKeep();const o={on:!!SPLANO.o,db:SPLANO.g&&+(20*Math.log10(SPLANO.g.gain.value)).toFixed(1),ms:navigator.mediaSession?navigator.mediaSession.playbackState:'-'};
   localStorage.setItem('rm_almodo','normal');fondoKeep();o.off=!SPLANO.o;const N=window.Notification,got=[];window.Notification=function(t,op){got.push([t,op]);this.close=()=>{}};window.Notification.permission='granted';o.notif=almNotif();o.req=got[0]&&got[0][1].requireInteraction&&got[0][1].vibrate.length>0;window.Notification=N;localStorage.removeItem('rm_narco');return o});
  if(!(r.on&&r.db<=-59&&r.db>=-61&&r.off&&(r.ms==='playing'||r.ms==='-')&&r.notif===1&&r.req))fail('segundo plano: '+JSON.stringify(r))}
 {const sw=require('fs').readFileSync(path.join(__dirname,'..','engine','sw.js'),'utf8');if(!/notificationclick/.test(sw))fail('el service worker no atiende el toque de la notificación')}
 /* r7: silencio en un toque: mantener 🔊 ≥500 ms lleva a 🔇; el toque corto sigue rotando */
 {await p.evaluate(()=>{SND=2;sndApply()});const bx=await p.$eval('#bSnd',e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
  await p.mouse.move(bx.x,bx.y);await p.mouse.down();await p.waitForTimeout(650);await p.mouse.up();await p.waitForTimeout(50);const largo=await p.textContent('#bSnd'),gl=await p.evaluate(()=>localStorage.getItem('rm_snd'));
  await p.evaluate(()=>{SND=2;sndApply()});await p.mouse.down();await p.waitForTimeout(150);await p.mouse.up();await p.waitForTimeout(50);const corto=await p.textContent('#bSnd');
  if(largo!=='🔇'||gl!=='0'||corto!=='🔉')fail('pulsación larga en 🔊: '+JSON.stringify({largo,gl,corto}));await p.evaluate(()=>{SND=2;localStorage.setItem('rm_snd','2');sndApply()})}
 /* r7: programador de música: ~1 s adelante; tras un bloqueo no salta notas y sigue en la rejilla de pasos */
 {const r=await p.evaluate(async()=>{try{await AC.resume()}catch(e){}SND=2;RESP=0;HIDE=0;MUS.key='';music('walk');await new Promise(r=>setTimeout(r,300));const ade=MUS.next-AC.currentTime;
   const sp=60/MUS.bpm/4,s0=MUS.step,n0=MUS.next-3.37;MUS.next=n0;const pl=playN;let primero=null;playN=(c,n,d,w,o)=>{if(primero==null)primero=w;return pl(c,n,d,w,o)};musTick();playN=pl;
   const pasos=(MUS.next-n0)/sp;return{ade:+ade.toFixed(2),s0,step:MUS.step,primero:primero-AC.currentTime,rej:Math.abs(pasos-Math.round(pasos))}});
  if(!(r.ade>=.8&&r.primero>=0&&r.rej<1e-6&&r.step>r.s0))fail('programador de música: '+JSON.stringify(r))}
 /* pestaña oculta con alarma en segundo plano: no se suspende el audio */
 const vis=await p.evaluate(async()=>{localStorage.setItem('rm_almodo','fondo');Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,150));const st=AC.state,ml=musLevel();delete document.hidden;Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));localStorage.removeItem('rm_almodo');return{st,ml}});
 if(vis.st==='suspended'||vis.ml!==0)fail('con la pestaña oculta y modo narcolepsia el audio se suspendió o la música siguió: '+JSON.stringify(vis));
 /* fanfarria de victoria: suena una vez y se calla; respiro: tras ~20 min la música descansa; racha: ok sube de tono */
 const fan=await p.evaluate(async()=>{SND=2;sndApply();music("walk");await new Promise(r=>setTimeout(r,300));music("victory",{bpm:900});await new Promise(r=>setTimeout(r,2200));const v=MUS.tr;const r0=AUD.respMin;AUD.respMin=.001;MUS.play=0;music("walk");await new Promise(r=>setTimeout(r,400));const resp=RESP>0&&musLevel()===0;AUD.respMin=r0;RESP=0;sndApply();return{v,resp}});
 if(fan.v!==null)fail('la victoria se repite en bucle');if(!fan.resp)fail('no hay respiro de música');
 /* ---------- medición con OfflineAudioContext: el mismo grafo (buses, compresor, eco) que en el juego ---------- */
 const M=await p.evaluate(async()=>{alarmaOff();const SR=44100,keep={AC,MG,FG,AG,NZ,g:MUS.g,tp:MUS.tp,tr:MUS.tr};MUS.tr=null;const out={mus:{},fx:{}};SND=2;DUCK=0;SAYING=0;RESP=0;HIDE=0;
  const db=x=>20*Math.log10(Math.max(x,1e-9));
  /* el compresor arranca atenuando: se deja .3 s de silencio antes de sonar (en el juego el contexto ya está corriendo) */
  async function rend(sec,fn){const off=new OfflineAudioContext(1,Math.ceil((sec+.3)*SR),SR);audioGraph(off);off.suspend(.3).then(()=>{fn(off);off.resume()});return (await off.startRendering()).getChannelData(0).subarray(Math.floor(.3*SR))}
  const rms=(d,a=0,b=d.length)=>{let s=0;for(let i=a;i<b;i++)s+=d[i]*d[i];return Math.sqrt(s/Math.max(1,b-a))};
  const peak=d=>{let m=0;for(const x of d)m=Math.max(m,Math.abs(x));return m};
  const st100=d=>{const W=4400;let m=0;for(let o=0;o+W<=d.length;o+=W/4){let q=0;for(let i=o;i<o+W;i++)q+=d[i]*d[i];m=Math.max(m,Math.sqrt(q/W))}return m};
  const act=d=>{let a=0,b=d.length;while(a<b&&Math.abs(d[a])<1e-3)a++;while(b>a&&Math.abs(d[b-1])<1e-3)b--;return[a,b]};
  /* clics: salto entre muestras > .08 justo al empezar o terminar un sonido (2 ms antes o después en silencio) */
  const clicks=d=>{const W=88;let n=0,mx=0;for(let i=1;i<d.length;i++){const j=Math.abs(d[i]-d[i-1]);mx=Math.max(mx,j);if(j<=.08)continue;let pre=0,post=0;for(let k=Math.max(0,i-1-W);k<i-1;k++)pre=Math.max(pre,Math.abs(d[k]));for(let k=i+1;k<Math.min(d.length,i+1+W);k++)post=Math.max(post,Math.abs(d[k]));if(pre<.002||post<.002)n++}return{n,mx}};
  function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
   for(let l=2;l<=n;l<<=1){const a=-2*Math.PI/l;for(let i=0;i<n;i+=l)for(let k=0;k<l/2;k++){const c=Math.cos(a*k),s=Math.sin(a*k),xr=re[i+k+l/2]*c-im[i+k+l/2]*s,xi=re[i+k+l/2]*s+im[i+k+l/2]*c;re[i+k+l/2]=re[i+k]-xr;im[i+k+l/2]=im[i+k]-xi;re[i+k]+=xr;im[i+k]+=xi}}}
  const hi=(d,fc=300)=>{const N=4096;let tot=0,up=0;for(let o=0;o+N<=d.length;o+=N/2){const re=new Float64Array(N),im=new Float64Array(N);for(let i=0;i<N;i++)re[i]=d[o+i]*(.5-.5*Math.cos(2*Math.PI*i/N));fft(re,im);for(let k=1;k<N/2;k++){const e=re[k]*re[k]+im[k]*im[k];tot+=e;if(k*SR/N>fc)up+=e}}return tot?up/tot:0};
  for(const [name,tr] of Object.entries(TR)){const sp=60/tr.bpm/4,sec=tr.len*sp,R=Math.min(sec,36);
   const d=await rend(R+.6,()=>{MUS.tp=0;for(let st=0;st*sp<R;st++)tr.ch.forEach(c=>{const e=c.p.at[st%c.p.len];if(e)e.forEach(([n,du])=>playN(c,n,du*sp,.3+st*sp+.01,MG))})});
   out.mus[name]={lo:+(1-hi(d,500)).toFixed(2),seg:+sec.toFixed(1),rms:+db(rms(d,0,Math.floor(R*SR))).toFixed(1),pico:+db(peak(d)).toFixed(1),hi:+hi(d).toFixed(2),once:!!tr.once}}
  for(const k of ['ok','bad','small','lvlup','win','master','hit','step','bump','enc','chal','door','locked','travel','roar','heal','faint','item','tick','conf'])
   {OKR=0;const d=await rend(k==='master'?2.2:1.5,()=>sfx[k]());const [a,b]=act(d);const c=clicks(d);out.fx[k]={h500:+hi(d,500).toFixed(2),rms:+db(st100(d)).toFixed(1),pico:+db(peak(d)).toFixed(1),hi:+hi(d).toFixed(2),clics:c.n,salto:+c.mx.toFixed(3)}}
  {const d=await rend(1.2,()=>sting(.31,MG));const c=clicks(d),[a,b]=act(d);const W=441,pk=peak(d);let e=a;for(let o=a;o+W<=b;o+=W){if(rms(d,o,o+W)>pk*Math.pow(10,-24/20))e=o+W}
   /* rms durante el remate seco (STINGD); fin = último tramo de 10 ms a menos de 24 dB del pico (sin contar la cola del eco) */
   out.fx.sting={rms:+db(rms(d,a,a+Math.floor(STINGD*SR))).toFixed(1),pico:+db(pk).toFixed(1),clics:c.n,fin:+((e-a)/SR).toFixed(2)};out.stingd=STINGD}
  /* nivel de los efectos frente a la música real (para el informe) */
  {const d=await rend(1.2,()=>{SND=2});out.silencio=+db(peak(d)).toFixed(1)}
  /* racha: ok sube de tono */
  out.boss2dif=!!TR.boss2&&TR.boss2.ch[0].s!==TR.boss.ch[0].s&&TR.boss2.ch[1].s!==TR.boss.ch[1].s;
  out.canales=Object.fromEntries(Object.entries(TR).map(([k,t])=>[k,t.ch.filter(c=>!c.d).map(c=>c.p.len)]));
  {const w0=JSON.stringify(TR.walk2.ch.map(c=>[c.w,c.s])),v=walkVar('walk2',{lead:'p12',bajo:'triangle',ritmo:'bossa'}),x=walkVar('walk2',{lead:'<script>',ritmo:'k/4 rm -rf'});
   out.variante={lead:v.ch[0].w,bajo:v.ch[1].w,ritmo:v.ch.find(c=>c.d).s===RITMOS.bossa,intacta:JSON.stringify(TR.walk2.ch.map(c=>[c.w,c.s]))===w0,basura:x.ch[0].w==='p25'&&x.ch.find(c=>c.d).s===TR.walk2.ch.find(c=>c.d).s,nada:walkVar('walk',{})===null}}
  /* repetición: compases distintos de la melodía y largo de la batería */
  out.rep={};for(const [k,t] of Object.entries(TR)){if(t.once)continue;const c=t.ch[0],bars=[];for(let s=0;s<c.p.len;s+=16)bars.push(JSON.stringify(Array.from({length:16},(_,i)=>c.p.at[s+i]||0)));const d=t.ch.find(c=>c.d);out.rep[k]={mel:new Set(bars).size,de:bars.length,bat:d?d.p.len:0,cm:t.ch.some(c=>c.cm)}}
  /* material distinto en 4 vueltas (con la variación por vuelta): compases únicos × duración del compás */
  out.distinto={};for(const [k,t] of Object.entries(TR)){if(t.once)continue;const cb=!!COMBAT[k],u=new Set();for(let b=0;b<4*t.len/16;b++)u.add(JSON.stringify(t.ch.map(c=>Array.from({length:16},(_,i)=>musEv(t,c,b*16+i,cb)||0))));out.distinto[k]=+(u.size*16*60/t.bpm/4).toFixed(1)}
  out.timbre={env:new Set(Object.values(TR).map(t=>JSON.stringify(t.ch[0].env||ENV0))).size,leads:new Set(Object.values(TR).map(t=>t.ch[0].w)).size,pan:TR.walk.ch.find(c=>c.arp).pan,iv:/Ab4/.test(TR.title.ch[2].s),vv:/F#5/.test(TR.puzzle.ch[2].s)};
  /* pad en ciertas vueltas y redobles por región */
  {const t=TR.walk,pd=t.ch.find(c=>c.pad),son=[0,1,2,3].map(pv=>Object.keys(pd.p.at).some(k=>musEv(t,pd,pv*t.len+ +k,false)));const w1=walkVar('walk',{redoble:'tresillo'}),w2=walkVar('walk',{redoble:'platillo'}),b=v=>JSON.stringify([184,185,186,187,188,189,190,191].map(s=>v.ch.find(c=>c.d).p.at[s]||0));
   out.pad={son,redobles:b(w1)!==b(w2)&&b(w1)!==b(t),largo:w1.ch.find(c=>c.d).p.len}}
  out.racha=[0,1,2,3,4].map(i=>Math.min(7,2*i));
  /* alarma en un OfflineAudioContext AISLADO: el grafo se arma y todos los eventos se programan de forma síncrona con un azar con semilla,
     y las variables globales del audio vuelven a su lugar ANTES de renderizar. Así ningún temporizador del juego (música, alarma real, inactividad)
     puede tocar este grafo mientras se renderiza, y el resultado no depende del tiempo real ni de la carga de la máquina. */
  async function almIso(SRx,sec,sched){const sv={AC,MG,FG,AG,NZ,g:MUS.g},rnd=Math.random;let sd=12345;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;const k0=alarmEv.k;alarmEv.k=0;
   const off=new OfflineAudioContext(1,Math.ceil(sec*SRx),SRx);try{audioGraph(off);sched(off,AG)}finally{Math.random=rnd;alarmEv.k=k0;AC=sv.AC;MG=sv.MG;FG=sv.FG;AG=sv.AG;NZ=sv.NZ;MUS.g=sv.g}
   return (await off.startRendering()).getChannelData(0)}
  /* alarma 0–40 s con su programador real (aislada y determinista) */
  {const d=await almIso(SR,40,(o,g)=>{let t=.02;while(t<39.6)t+=alarmEv(t,t,g)});const f=s=>Math.floor(s*SR);
   out.alarma={pico:+db(peak(d)).toFixed(1),f1:+db(rms(d,f(0),f(5))).toFixed(1),f2:+db(rms(d,f(5),f(15))).toFixed(1),f3:+db(rms(d,f(15),f(30))).toFixed(1),f4:+db(rms(d,f(30),f(39.5))).toFixed(1),hi:+hi(d).toFixed(2),clics:clicks(d).n}}
  /* la alarma manda: mezcla caminata (sin apagar) + alarma; pico total y ventaja de la alarma por fase */
  {const playTr=(name,R)=>{const tr=TR[name],sp=60/tr.bpm/4;MUS.tp=0;for(let st=0;st*sp<R;st++)tr.ch.forEach(c=>{const e=c.p.at[st%c.p.len];if(e)e.forEach(([n,du])=>playN(c,n,du*sp,.3+st*sp+.01,MG))})};
   const al=()=>{let t=.02;while(t<39.6)t+=alarmEv(.3+t,t,AG)};
   const mx=await rend(40,()=>{playTr('walk',40);al()}),wo=await rend(40,()=>playTr('walk',40)),ao=await rend(40,al);const f=s=>Math.floor(s*SR);
   const ph=[[0,5],[5,15],[15,30],[30,39.5]];out.mezcla={pico:+db(peak(mx)).toFixed(1),ventaja:ph.map(([a,b])=>+(db(rms(ao,f(a),f(b)))-db(rms(wo,f(a),f(b)))).toFixed(1))}}
  AC=keep.AC;MG=keep.MG;FG=keep.FG;AG=keep.AG;NZ=keep.NZ;MUS.g=keep.g;MUS.tp=keep.tp;MUS.tr=keep.tr;
  {const a0=ALM.on;ALM.on=0;const fx0=fxLevel();ALM.on=1;out.alarmaManda={mus:musLevel(),fx:fxLevel(),fx0};ALM.on=a0}return out});
 const T=(c,m)=>{if(!c)fail(m)};const COMB=['wild','trainer','boss','boss2','boss3'];
 for(const k of ['title','walk','walk2','walk3','walk4','walk5','walk6','walk7','walk8','walk9','map','torre','puzzle'])T(M.mus[k].seg>=25,'bucle de juego corto: '+k+' '+M.mus[k].seg+' s');
 for(const k of ['wild','trainer','boss','boss2','boss3'])T(M.mus[k]&&M.mus[k].seg>=(k==='boss3'?30:22),'combate corto: '+k+' '+(M.mus[k]&&M.mus[k].seg)+' s');
 T(M.boss2dif,'la fase 2 del jefe no tiene material propio');
 const gm=['title','walk','walk2','walk3','walk4','walk5','walk6','walk7','walk8','walk9','map','torre'].map(k=>M.mus[k].rms),mm=gm.reduce((a,b)=>a+b)/gm.length;T(mm>-24&&mm<-16,'música fuera de −20 dBFS RMS: '+mm.toFixed(1));
 T(M.fx.ok.rms-mm>=3.8&&M.fx.bad.rms-mm>=3.8&&M.fx.ok.rms-mm<=8,'efectos no quedan por encima de la música: ok '+M.fx.ok.rms+' bad '+M.fx.bad.rms+' música '+mm.toFixed(1));
 for(const [k,v] of Object.entries(M.fx)){T(!v.clics,'clic en sfx.'+k+': '+v.clics);if(v.pico!=null)T(v.pico<=-0.5,'sfx.'+k+' satura: '+v.pico)}
 T(M.fx.roar.h500>=.5&&M.fx.hit.h500>=.5,'golpe/rugido sin presencia en la bocina (>500 Hz): '+M.fx.hit.h500+' / '+M.fx.roar.h500);
 T(M.fx.roar.hi>=.4&&M.fx.step.hi>=.2,'roar/step sin agudos para la bocina: '+M.fx.roar.hi+' / '+M.fx.step.hi);
 for(const k of ['ok','bad'])T(M.fx[k].hi>=.5,'sfx.'+k+' sin energía >300 Hz: '+M.fx[k].hi);
 /* r5: fanfarrias audibles en bocina de teléfono (≥65 % de energía sobre 300 Hz) */
 for(const k of ['lvlup','win','master'])T(M.fx[k].hi>=.65,'fanfarria sfx.'+k+' sin agudos para la bocina: '+M.fx[k].hi);
 /* r5: nivel parejo entre caminatas: todas dentro de ±1.5 dB de −20.5 dBFS RMS */
 for(const k of Object.keys(M.mus).filter(k=>/^walk\d*$/.test(k)))T(Math.abs(M.mus[k].rms+20.5)<=1.5,'caminata fuera de −20.5 ±1.5 dBFS: '+k+' '+M.mus[k].rms);
 /* r5: pistas que eran graves, con ≥65 % de energía sobre 300 Hz */
 for(const k of ['puzzle','walk6','walk9'])T(M.mus[k].hi>=.65,'pista grave para la bocina: '+k+' hi '+M.mus[k].hi);
 T(M.alarma.pico>=-8,'alarma floja: pico '+M.alarma.pico+' dBFS');T(M.alarma.hi>=.5,'alarma sin agudos: '+M.alarma.hi);T(M.alarma.f1<M.alarma.f2&&M.alarma.f2<M.alarma.f3&&M.alarma.f3<M.alarma.f4,'la alarma no escala: '+[M.alarma.f1,M.alarma.f2,M.alarma.f3,M.alarma.f4]);T(!M.alarma.clics,'clics en la alarma');T(M.alarma.f2-M.alarma.f1>=3,'fase 2 de la alarma no queda +3 dB RMS sobre la fase 1: '+M.alarma.f1+' → '+M.alarma.f2);
 /* peso en teléfono: combates con >35 % de energía sobre 300 Hz; jefe 2–3 dB por encima de la caminata tras un pasaaltos de 300 Hz */
 const hb=k=>M.mus[k].rms+10*Math.log10(Math.max(M.mus[k].hi,1e-6));
 for(const k of ['wild','trainer','boss','boss3'])T(M.mus[k].hi>.35,'combate sin presencia en teléfono: '+k+' hi '+M.mus[k].hi);
 {const d=hb('boss')-hb('walk');T(d>=2&&d<=3,'jefe vs caminata (>300 Hz) fuera de +2–3 dB: '+d.toFixed(1))}
 /* identidad por región: lead/bajo/ritmo sobre una copia; ninguna caminata en más de 2 regiones */
 T(M.variante.lead==='p12'&&M.variante.bajo==='triangle'&&M.variante.ritmo&&M.variante.intacta&&M.variante.basura&&M.variante.nada,'variante de región mal aplicada: '+JSON.stringify(M.variante));
 {const R=require('../data/regiones.json'),n={};R.forEach(r=>{const k=(r.musica||{}).pista||'walk';n[k]=(n[k]||0)+1});for(const [k,c] of Object.entries(n))T(c<=1&&M.mus[k],'la caminata '+k+' se repite en '+c+' regiones o no existe')}
 /* interfaz audible: tick ~1500 Hz y conf cerca de −24 dB; remate ≥ −15 dB y la pista entra cuando el remate termina */
 for(const k of ['tick','conf'])T(M.fx[k].rms>=-26&&M.fx[k].rms<=-21,'sfx.'+k+' fuera de ≈ −24 dB: '+M.fx[k].rms);
 /* r6: el nivel del remate se fija en teléfono (≈ −13.5 dB, más abajo); aquí solo que no quede flojo en banda completa */T(M.fx.sting.rms>=-18.5,'remate flojo: '+M.fx.sting.rms);T(M.fx.sting.fin<=M.stingd+.02,'la pista entra antes de que acabe el remate: '+M.fx.sting.fin+' > '+M.stingd);
 for(const [k,r] of Object.entries(M.rep))T(r.mel>=13&&r.bat>=256&&r.cm,'pista repetitiva '+k+': '+JSON.stringify(r));
 for(const [k,v] of Object.entries(M.distinto))T(v>=(k==='boss3'?106:['boss','boss2'].includes(k)?90:['wild','trainer'].includes(k)?80:COMB.includes(k)?40:60),'poco material distinto en '+k+': '+v+' s');
 T(M.timbre.env>=5&&M.timbre.leads>=3&&M.timbre.pan&&M.timbre.iv&&M.timbre.vv,'timbre/armonía sin variedad: '+JSON.stringify(M.timbre));
 /* bocina: en las pistas que se repiten, menos del 60 % de la energía bajo 500 Hz */
 for(const [k,v] of Object.entries(M.mus))if(!v.once)T(v.lo<.6,'demasiado grave para la bocina: '+k+' '+v.lo);
 /* r7: las dos pistas más graves, ≤45 % bajo 500 Hz; pasos y choques con presencia en la bocina (>500 Hz) */
 for(const k of ['walk5','map'])T(M.mus[k].lo<=.45,'pista grave (r7): '+k+' '+M.mus[k].lo);for(const k of ['step','bump'])T(M.fx[k].h500>=.5,'sfx.'+k+' sin agudos para la bocina: '+M.fx[k].h500);
 T(JSON.stringify(M.pad.son)==='[false,true,false,false]'&&M.pad.redobles&&M.pad.largo===256,'pad o redobles por región mal: '+JSON.stringify(M.pad));
 T(M.mezcla.pico<=-0.5,'caminata+alarma satura: '+M.mezcla.pico+' dBFS');M.mezcla.ventaja.forEach((v,i)=>T(v>=6,'la alarma (fase '+(i+1)+') no queda +6 dB sobre la música: '+v));
 T(M.alarmaManda.mus===0&&Math.abs(M.alarmaManda.fx-M.alarmaManda.fx0*.25)<.01,'con la alarma la música no se apaga o los efectos no bajan: '+JSON.stringify(M.alarmaManda));
 T(M.mus.victory.once&&M.mus.lose.once,'victoria y derrota se repiten en bucle');
 if(process.env.AUDIO_MEDIR)console.log(JSON.stringify(M,null,1));
 /* r6: jerarquía y poderes medidos como en una bocina de teléfono (pasaaltos 400 Hz 24 dB/oct, pasabajos 7 kHz, +4 dB en 3 kHz; RMS máximo en 400 ms) */
 const PH=await p.evaluate(async()=>{const SR=44100,keep={AC,MG,FG,AG,NZ,g:MUS.g,tr:MUS.tr};MUS.tr=null;SND=2;DUCK=0;SAYING=0;RESP=0;HIDE=0;const db=x=>20*Math.log10(Math.max(x,1e-9));
  async function rend(sec,fn){const off=new OfflineAudioContext(1,Math.ceil((sec+.3)*SR),SR);audioGraph(off);off.suspend(.3).then(()=>{fn(off);off.resume()});const buf=await off.startRendering();
   const o2=new OfflineAudioContext(1,buf.length,SR),s=o2.createBufferSource();s.buffer=buf;let n=s;
   for(const [t,f,q] of [["highpass",400,.707],["highpass",400,.707],["lowpass",7000,.707],["peaking",3000,1]]){const x=o2.createBiquadFilter();x.type=t;x.frequency.value=f;x.Q.value=q;if(t==="peaking")x.gain.value=4;n.connect(x);n=x}
   n.connect(o2.destination);s.start();return (await o2.startRendering()).getChannelData(0).subarray(Math.floor(.3*SR))}
  const st400=d=>{const W=17640;let m=0;for(let o=0;o+W<=d.length;o+=W/4){let q=0;for(let i=o;i<o+W;i++)q+=d[i]*d[i];m=Math.max(m,Math.sqrt(q/W))}return m};
  const out={fx:{},pow:{}};for(const k of ['tick','conf','ok','bad','small','lvlup','win','master','heal']){OKR=0;out.fx[k]=+db(st400(await rend(2.2,()=>sfx[k]()))).toFixed(1)}
  out.fx.sting=+db(st400(await rend(1.5,()=>sting(.31,MG)))).toFixed(1);
  for(const k of Object.keys(POW))out.pow[k]=+db(st400(await rend(1.5,()=>sfx.power('player',k)))).toFixed(1);
  AC=keep.AC;MG=keep.MG;FG=keep.FG;AG=keep.AG;NZ=keep.NZ;MUS.g=keep.g;MUS.tr=keep.tr;return out});
 {const f=PH.fx,ord=[['tick','conf'],['conf','ok'],['conf','bad'],['ok','small'],['bad','small'],['small','lvlup'],['lvlup','win'],['win','master']];
  for(const [a,c] of ord)T(f[a]<f[c],'jerarquía en teléfono: sfx.'+a+' ('+f[a]+') no queda debajo de sfx.'+c+' ('+f[c]+')');
  T(Math.abs(f.ok-f.bad)<=1.5,'ok y bad desparejos en teléfono: '+f.ok+' / '+f.bad);T(f.heal<=-15,'sfx.heal demasiado fuerte en teléfono: '+f.heal);T(f.sting<=-12.5&&f.sting>=-15,'remate fuera de ≈ −13.5 dB en teléfono: '+f.sting);
  const pv=Object.values(PH.pow),mx=Math.max(...pv),mn=Math.min(...pv);T(mx-mn<=4,'poderes desparejos en teléfono (>4 dB): '+JSON.stringify(PH.pow));for(const [k,v] of Object.entries(PH.pow))T(Math.abs(v+17)<=2,'poder '+k+' fuera de −17 ±2 dB en teléfono: '+v)}
 if(process.env.AUDIO_MEDIR)console.log(JSON.stringify(PH));
 /* voz: lee la retroalimentación (≤40 palabras tras el encabezado), 🔁 repite, la alarma la calla y se retoma */
 {const q=await b.newPage({viewport:{width:400,height:800}});q.on('pageerror',e=>errs.push(e.message));await q.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await q.addInitScript(()=>{window.__said=[];const ss={speak:u=>{window.__said.push(u.text);setTimeout(()=>{u.onstart&&u.onstart();setTimeout(()=>{u.onend&&u.onend()},300)},10)},cancel:()=>{window.__said.push('<cancel>')},getVoices:()=>[],addEventListener:()=>{}};Object.defineProperty(window,'speechSynthesis',{configurable:true,value:ss})});
  await q.goto('file://'+path.join(__dirname,'..','dist','index.html'));await q.waitForTimeout(300);
  await q.click('#t1');for(let i=0;i<15&&(await q.evaluate(()=>MODE))!=='world';i++){await q.evaluate(()=>{const d=document.querySelector("[data-dec]");d?d.click():pressA()});await q.waitForTimeout(60)}
  const rep0=await q.evaluate(()=>$("#bRep").hidden);await q.click('#bVoz');const rep1=await q.evaluate(()=>$("#bRep").hidden);
  await q.evaluate(()=>startWild());await q.waitForTimeout(100);await q.click('#bq');await q.waitForTimeout(150);
  await q.evaluate(()=>{window.__said=[];const o=[...document.querySelectorAll('.opt')];o[o.length-1].click()});for(let i=0;i<40&&!(await q.$('#cont,#whyb'));i++){await q.waitForTimeout(100);if(i===5)await q.evaluate(()=>{const o=[...document.querySelectorAll('.opt:not([disabled])')];if(o.length)o[o.length-1].click()})}await q.waitForTimeout(150);
  const temprano=await q.evaluate(()=>window.__said.filter(t=>t!=='<cancel>').length);await q.waitForTimeout(500);
  const fb=await q.evaluate(()=>{const a=window.__said,i=a.lastIndexOf('<cancel>');return a.slice(i+1).join(' ')});
  const n0=await q.evaluate(()=>window.__said.length);await q.click('#bRep');await q.waitForTimeout(50);const rp=await q.evaluate(n=>[window.__said.slice(n).filter(t=>t!=='<cancel>').join(' ')],n0);
  const fr=await q.evaluate(()=>{const t=Array.from({length:12},(_,i)=>'La frase número '+i+' explica algo largo sobre el glomérulo y la membrana basal, con detalle suficiente.').join(' ');const f=frases(t);return{n:f.length,max:Math.max(...f.map(x=>x.length)),igual:f.join(' ')===t.replace(/\s+/g,' ').trim()}});
  if(fr.n<4||fr.max>160||!fr.igual)fail('say() no parte por frases: '+JSON.stringify(fr));if(temprano)fail('la retroalimentación se lee antes de que termine el efecto');
  const al=await q.evaluate(async()=>{say("Prueba de alarma.");await new Promise(r=>setTimeout(r,50));window.__said=[];unlockAudio();alarmStart();const c=window.__said.includes('<cancel>');say("no debe sonar");const callado=!window.__said.includes('no debe sonar');alarmStop();await new Promise(r=>setTimeout(r,1100));const vuelve=window.__said.filter(t=>t!=='<cancel>').pop();
   const despierta=narco=>{localStorage.setItem('rm_narco',narco);localStorage.setItem('rm_almodo','normal');window.__said=[];alarmStart();almVozTick();const r=window.__said.includes('¡Despierta, Alfredo!');const arm=!!ALM.vs;alarmStop();if(!arm)return 'sin re-armar';localStorage.removeItem('rm_narco');return r};
   const dSi=despierta('1'),dNo=despierta('0');
   /* la alarma baja 12 dB mientras habla */
   localStorage.setItem('rm_narco','1');alarmStart();almVozTick();await new Promise(r=>setTimeout(r,80));const ducked=ALM.duck===1;await new Promise(r=>setTimeout(r,400));const back=ALM.duck===0;alarmStop();localStorage.removeItem('rm_narco');
   /* la frase la dispara el reloj de audio (fin de una fuente muda), sin temporizadores */
   localStorage.setItem('rm_narco','1');window.__said=[];alarmStart();try{ALM.vs.onended=null;ALM.vs.stop()}catch(e){}almVozArm(AC.currentTime+.2);const est=AC.state;await new Promise(r=>setTimeout(r,900));const reloj=window.__said.includes('¡Despierta, Alfredo!');alarmStop();localStorage.removeItem('rm_narco');
   return{c,callado,vuelve,dSi,dNo,ducked,back,reloj,est}});
  const hd=/^(Correcto\.|Incorrecta\. La correcta es [^.]+\.|Se acabó el tiempo\. La correcta es [^.]+\.)/.exec(fb),nw=hd?fb.slice(hd[0].length).trim().split(/\s+/).filter(Boolean).length:99;
  if(!rep0||rep1)fail('🔁 no aparece solo con la voz activa');if(!hd||nw>40||nw<3)fail('la voz no lee la retroalimentación: «'+fb+'» ('+nw+' palabras)');
  if(rp[0]!==fb)fail('🔁 no repite la última lectura: '+JSON.stringify(rp));if(!al.reloj)fail('la frase de la alarma no sale del reloj de audio: '+JSON.stringify(al));if(!al.ducked||!al.back)fail('la alarma no se aparta mientras habla: '+JSON.stringify(al));if(al.dSi!==true||al.dNo)fail('«¡Despierta, Alfredo!» no suena con narcolepsia o suena sin ella: '+JSON.stringify(al));if(!al.c||!al.callado||al.vuelve!=='no debe sonar')fail('la alarma no calla o no retoma la voz: '+JSON.stringify(al));await q.close()}
 if(errs.length)fail(errs.join(' | '));/* seguro de la voz: si speechSynthesis nunca dispara onend, la alarma recupera su volumen sola */
 {const g=await p.evaluate(async()=>{try{if(AC.state!=='running')await AC.resume()}catch(e){}alarmStart();await new Promise(r=>setTimeout(r,300));if(!ALM.dk)return null;almDuck(1);await new Promise(r=>setTimeout(r,800));const lo=ALM.dk.gain.value;await new Promise(r=>setTimeout(r,3200));const hi=ALM.dk.gain.value;try{alarmStop()}catch(e){}return[lo,hi]});
  if(!g)fail('sin nodo de baja de la alarma');else if(!(g[0]<.6&&g[1]>.9))fail('la alarma no recupera el volumen sin onend: '+g.map(x=>x.toFixed(2)))}
 /* r7: app aparte de talleres: preferencia propia rm_snd_t, empieza en 🔉 y no toca rm_snd del juego */
 {require('child_process').execSync('python3 build.py --talleres',{cwd:path.join(__dirname,'..'),stdio:'ignore'});const q=await b.newPage({viewport:{width:400,height:800}});await q.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await q.goto('file://'+path.join(__dirname,'..','dist','talleres.html'));await q.evaluate(()=>{localStorage.clear();localStorage.setItem('rm_snd','2')});await q.reload();await q.waitForTimeout(300);const s0=await q.textContent('#bSnd'),ml=await q.evaluate(()=>{unlockAudio();return musLevel()});
  await q.click('#bSnd');const s1=await q.textContent('#bSnd'),k=await q.evaluate(()=>[localStorage.getItem('rm_snd_t'),localStorage.getItem('rm_snd')]);
  await q.reload();await q.waitForTimeout(300);const s2=await q.textContent('#bSnd');
  if(s0!=='🔉'||ml!==0||s1!=='🔇'||k[0]!=='0'||k[1]!=='2'||s2!=='🔇')fail('sonido de la app de talleres: '+JSON.stringify({s0,ml,s1,k,s2}));await q.close()}
 /* r9: niveles con OfflineAudioContext y el grafo real (RMS máximo en 400 ms; bocina = pasaaltos de 350 Hz):
    rangos de las pistas, escala de efectos (los golpes de la guardia no quedan tapados), escalada de la alarma, máquina ALTA/MEDIA, voz y efectos */
 {const L=await p.evaluate(async()=>{const SR=48000,keep={AC,MG,FG,AG,NZ,g:MUS.g,tr:MUS.tr,key:MUS.key,ah:AUD.ahead,mq:typeof MAQ!=='undefined'?MAQ.g:null};const db=x=>20*Math.log10(Math.max(x,1e-9));
   SND=2;DUCK=0;SAYING=0;RESP=0;HIDE=0;const t0=TALL;TALL=0;
   async function hp(d){const o=new OfflineAudioContext(1,d.length,SR),b=o.createBuffer(1,d.length,SR);b.copyToChannel(d,0);const s=o.createBufferSource();s.buffer=b;let n=s;for(const q of [.541,1.307]){const f=o.createBiquadFilter();f.type='highpass';f.frequency.value=350;f.Q.value=q;n.connect(f);n=f}n.connect(o.destination);s.start();return (await o.startRendering()).getChannelData(0)}
   const st=d=>{const W=SR*.4|0;let ws=0,mx=0;for(let i=0;i<d.length;i++){ws+=d[i]*d[i];if(i>=W)ws-=d[i-W]*d[i-W];if(i>=W-1)mx=Math.max(mx,Math.sqrt(Math.max(0,ws)/W))}return +db(mx).toFixed(1)};
   async function meas(T,fn){const o=new OfflineAudioContext(1,SR*T|0,SR);Object.defineProperty(o,'state',{get:()=>'running',configurable:true});audioGraph(o);fn(o);const d=(await o.startRendering()).getChannelData(0);return{st:st(d),hp:st(await hp(d))}}
   const o={mus:{},fx:{},al:{},maq:{}};
   for(const k of ['walk','walk5','map','torre','lab','puzzle','wild','boss','lose','victory']){MUS.key='';MUS.g=null;AUD.ahead=12;o.mus[k]=await meas(12,()=>{MG.gain.value=musLevel();music(k,{ns:1});MUS.tot=0;MUS.play=0;musTick()})}
   /* tema propio de cada jefe (motivo + tono y redoble de la región): mismo nivel que el tema base */
   for(const id of ['6','9-5','21','r4']){MUS.key='';MUS.g=null;AUD.ahead=12;o.mus['boss@'+id]=await meas(12,()=>{MG.gain.value=musLevel();bossMusic('boss',id,id[0]==='r'?(REGIONS.find(r=>'r'+r.id===id)||{}).musica||{}:undefined,{ns:1});MUS.tot=0;MUS.play=0;musTick()})}
   {const ids=window.__G.LEVELS.map(l=>l.story.meta.id),bar=(t,b)=>JSON.stringify(Array.from({length:16},(_,i)=>t.ch[0].p.at[b+i]||0));o.motivos={};
    for(const n of ['boss','boss2','boss3']){const u=new Set(ids.map(id=>bar(bossVar(n,id,{}),0)));o.motivos[n]={unicos:u.size,de:ids.length,base:u.has(bar(TR[n],0))}}
    MUS.key='';bossMusic('boss','9-5');o.motivos.key=MUS.key;o.motivos.tr=MUS.tr!==TR.boss}
   AUD.ahead=keep.ah;MUS.tr=null;MUS.key='';
   for(const k of ['tick','ok','bad','small','lvlup','gAtk','gGolpe'])o.fx[k]=await meas(2,()=>sfx[k]());
   o.fx.okVoz=await meas(2,()=>{SAYING=1;FG.gain.value=fxLevel();sfx.ok()});SAYING=0;
   /* alarma en un OfflineAudioContext AISLADO: el grafo se arma y todos los eventos se programan de forma síncrona con un azar con semilla,
     y las variables globales del audio vuelven a su lugar ANTES de renderizar. Así ningún temporizador del juego (música, alarma real, inactividad)
     puede tocar este grafo mientras se renderiza, y el resultado no depende del tiempo real ni de la carga de la máquina. */
  async function almIso(SRx,sec,sched){const sv={AC,MG,FG,AG,NZ,g:MUS.g},rnd=Math.random;let sd=12345;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;const k0=alarmEv.k;alarmEv.k=0;
   const off=new OfflineAudioContext(1,Math.ceil(sec*SRx),SRx);try{audioGraph(off);sched(off,AG)}finally{Math.random=rnd;alarmEv.k=k0;AC=sv.AC;MG=sv.MG;FG=sv.FG;AG=sv.AG;NZ=sv.NZ;MUS.g=sv.g}
   return (await off.startRendering()).getChannelData(0)}
   for(const [e0,n] of [[0,'f1'],[5,'f2'],[15,'f3'],[30,'f4']]){const d=await almIso(SR,4,(x,ag)=>{const g=x.createGain();g.connect(ag);let e=e0;while(e<e0+3.9)e+=alarmEv(.02+(e-e0),e,g)});o.al[n]={st:st(d),hp:st(await hp(d))}}
   if(typeof maqEv==='function')for(const pr of ['alta','media'])o.maq[pr]=await meas(pr==='alta'?4:2,x=>{const g=x.createGain();g.connect(FG);maqEv(.02,pr,g)});
   AC=keep.AC;MG=keep.MG;FG=keep.FG;AG=keep.AG;NZ=keep.NZ;MUS.g=keep.g;MUS.tr=keep.tr;MUS.key=keep.key;if(keep.mq)MAQ.g=keep.mq;TALL=t0;return o});
  const m=L.mus,f=L.fx,a=L.al;
  for(const k of ['walk','walk5','map','torre','lab','puzzle'])T(m[k].st>=-22&&m[k].st<=-15,'pista fuera de −22…−15 dB (RMS 400 ms): '+k+' '+m[k].st);
  for(const k of ['wild','boss'])T(m[k].st>=-22&&m[k].st<=-14,'combate fuera de −22…−14 dB: '+k+' '+m[k].st);
  /* cada jefe con su motivo: casi todos distintos, ninguno igual al tema base y al mismo nivel (±1.5 dB) que el tema */
  for(const k of Object.keys(m).filter(k=>/^boss@/.test(k)))T(m[k].st>=-22&&m[k].st<=-14&&Math.abs(m[k].st-m.boss.st)<=1.5&&Math.abs(m[k].hp-m.boss.hp)<=1.5,'tema de jefe fuera de nivel: '+k+' '+JSON.stringify(m[k])+' base '+JSON.stringify(m.boss));
  for(const n of ['boss','boss2','boss3']){const x=L.motivos[n];T(x.unicos>=Math.ceil(.85*x.de)&&!x.base,'motivos de jefe poco variados en '+n+': '+JSON.stringify(x))}
  T(/jefe:9-5/.test(L.motivos.key)&&L.motivos.tr,'bossMusic no aplica el motivo del jefe: '+L.motivos.key);
  T(m.lose.st<=-16&&m.victory.st<=-14,'fanfarrias de victoria/derrota demasiado fuertes: '+m.lose.st+' / '+m.victory.st);
  T(f.ok.st>=-25&&f.ok.st<=-19&&f.bad.st>=-23&&f.bad.st<=-16,'ok/bad fuera de rango: '+f.ok.st+' / '+f.bad.st);
  T(f.tick.st<f.ok.st-15,'tick no queda muy por debajo de ok: '+f.tick.st);T(f.small.st>f.ok.st&&f.lvlup.st>f.small.st,'escala de efectos ok < small < lvlup: '+[f.ok.st,f.small.st,f.lvlup.st]);
  for(const k of ['gAtk','gGolpe'])T(f[k].st>=-23&&f[k].st<=-17&&f[k].st>=f.ok.st-2,'golpe de la guardia tapado (≈ −20 dB, no por debajo de ok −2): '+k+' '+f[k].st+' ok '+f.ok.st);
  T(f.okVoz.st<=f.ok.st-4,'los efectos no bajan con la voz: '+f.okVoz.st+' vs '+f.ok.st);
  T(a.f1.st>=-11,'seguridad: la fase 1 de la alarma no debe bajar de −11 dB RMS: '+a.f1.st);
  T(a.f2.st-a.f1.st>=3&&a.f3.st>a.f2.st&&a.f4.st>a.f3.st,'escalada de la alarma (f2 ≥ f1 + 3 dB, f2 < f3 < f4): '+JSON.stringify(a));
  if(L.maq.alta)T(L.maq.alta.st-L.maq.media.st>=2.5&&L.maq.alta.st-L.maq.media.st<=4.5&&L.maq.alta.st>f.ok.st,'máquina ALTA ≈ +3 dB sobre MEDIA y sobre ok: '+JSON.stringify(L.maq)+' ok '+f.ok.st);
  if(process.env.AUDIO_MEDIR)console.log(JSON.stringify(L))}
 console.log(bad?'AUDIO FALLA':'AUDIO PASA');await b.close();process.exit(bad?1:0)})();
