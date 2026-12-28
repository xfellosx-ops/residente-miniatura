// Pasar la partida entre dos dispositivos con un archivo: A exporta (📤 ENVIAR), B lo abre (📥 ABRIR PARTIDA) y recibe el avance.
// Ida y vuelta: lo del día se suma sin contarse dos veces; nefronas, mecanismos y calibración no se pierden.
const path=require('path'),fs=require('fs'),os=require('os');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const fail=m=>{console.log('PARTIDA: '+m);bad++};const url='file://'+path.join(__dirname,'..','dist','index.html');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rm-'));
 const dev=async()=>{const c=await b.newContext({viewport:{width:400,height:860}}),p=await c.newPage();await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto(url);await p.waitForTimeout(300);return p};
const okm=async P=>{const m=await P.$('.modal button');if(m){await Promise.all([P.waitForNavigation({timeout:4000}).catch(()=>{}),m.click()]);await P.waitForTimeout(500)}};
 const abrir=async(P,data,n)=>{const f=path.join(dir,'p'+n+'.json');fs.writeFileSync(f,data);await P.evaluate(()=>partida(title));await P.setInputFiles('#pfile',f);await P.waitForTimeout(1500);await okm(P)};
 const A=await dev(),B=await dev();
 // A: 1 nivel, 20 preguntas hoy, 150 nefronas
 await A.evaluate(()=>{G.done["1"]=1;G.racha=4;G.rachaF=hoyF();const D=diaHoy();D.n=20;D.ok=15;G.nef=150;gsave();GS["PRUEBA-1"]={b:3,due:Date.now()+864e5,t:Date.now(),last:1};gssave()});
 await A.evaluate(()=>partida(title));if(!(await A.$('#p6'))||!(await A.$('#p7')))fail('sin botones ENVIAR/ABRIR');
 // B: 40 preguntas hoy, 310 nefronas, 1 mecanismo, calibración
 await B.evaluate(()=>{const D=diaHoy();D.n=40;D.ok=30;G.nef=310;G.mec={M01:{b:1,due:Date.now()+864e5,t:Date.now(),last:1}};G.cal={X:{s:[3,4],d:[1,2]}};gsave()});
 await abrir(A,await B.evaluate(()=>window.__G.exportar()),1);
 let r=await A.evaluate(()=>({done:!!G.done["1"],gs:!!GS["PRUEBA-1"],n:G.dia.n,ok:G.dia.ok,nef:G.nef,mec:Object.keys(G.mec||{}).length,cal:!!(G.cal||{}).X,racha:G.racha}));
 if(!r.done||!r.gs)fail('se perdió el avance propio '+JSON.stringify(r));if(r.n!==60||r.ok!==45)fail('el día no se sumó (esperaba 60/45) '+JSON.stringify(r));
 if(r.nef!==310||!r.mec||!r.cal)fail('se perdieron nefronas, mecanismo o calibración '+JSON.stringify(r));if(r.racha!==4)fail('se perdió la racha '+JSON.stringify(r));
 // vuelta: A envía a B; B no debe contar dos veces sus propias 40
 await abrir(B,await A.evaluate(()=>window.__G.exportar()),2);
 r=await B.evaluate(()=>({done:!!G.done["1"],gs:!!GS["PRUEBA-1"],n:G.dia.n}));if(!r.done||!r.gs)fail('el otro dispositivo no recibió el avance '+JSON.stringify(r));if(r.n!==60)fail('la vuelta contó doble o perdió (esperaba 60) '+JSON.stringify(r));
 // abrir el mismo archivo otra vez no cambia nada
 await abrir(B,await A.evaluate(()=>window.__G.exportar()),3);r=await B.evaluate(()=>G.dia.n);if(r!==60)fail('reabrir el archivo sumó otra vez: '+r);
 // código corto: el primero manda todo; el siguiente, solo lo nuevo (mucho más corto) y se junta igual
 const C=await dev(),Dd=await dev();
 await C.evaluate(()=>{for(let i=0;i<400;i++)GS["Q"+i]={b:2,due:Date.now()+864e5,t:Date.now()-5*864e5,last:1};gssave();G.done["2"]=1;gsave()});
 const full=await C.evaluate(async()=>{const c=await codigoCorto(true);localStorage.setItem("rm_mark",String(Date.now()));return c});
 await C.evaluate(()=>{GS["NUEVA-1"]={b:0,due:Date.now(),t:Date.now()+1000,last:0};gssave()});
 const delta=await C.evaluate(()=>codigoCorto(false)),raw=await C.evaluate(()=>window.__G.exportar().length);
 if(!/^RM[01]:/.test(full)||delta.length*3>full.length)fail('el código de cambios no es corto: '+delta.length+' vs '+full.length);if(full.length*2>raw)fail('el código completo no se comprimió: '+full.length+' vs '+raw);
 const imp=async(P,c)=>{await P.evaluate(()=>partida(title));await P.evaluate(c=>{document.querySelector('#pio').value=c},c);await P.evaluate(()=>document.querySelector('#p3').click());await P.waitForTimeout(1200);await okm(P)};
 await imp(Dd,full);await imp(Dd,delta);const rr=await Dd.evaluate(()=>({n:Object.keys(GS).filter(k=>/^Q\d/.test(k)).length,nueva:!!GS["NUEVA-1"],lv:!!G.done["2"]}));
 if(rr.n!==400||!rr.nueva||!rr.lv)fail('el código corto no trajo todo '+JSON.stringify(rr));
 const prot=await Dd.evaluate(async d=>{try{importar(await leerCodigo(d),true);return 'reemplazó'}catch(e){return e.message}},delta);if(prot!=='parcial')fail('un código parcial pudo reemplazar todo: '+prot);
 // «Hoy» por código corto: A juega 20 → B recibe → B juega 24 → A recibe (44 en ambos) → B pega su propio código (sigue en 44)
 {const X=await dev(),Y=await dev();const jugar=(P,n)=>P.evaluate(n=>{Object.values(window.__G.TB).filter(q=>!GS[q.id]).slice(0,n).forEach((q,i)=>grade(q,i%2===0,{glob:1,conf:1}));gsave();gssave()},n);
  const cop=P=>P.evaluate(async()=>{const c=await codigoCorto(!localStorage.getItem("rm_mark"));localStorage.setItem("rm_mark",String(Date.now()));return c});const hoy=P=>P.evaluate(()=>diaHoy().n);
  await jugar(X,20);await imp(Y,await cop(X));await jugar(Y,24);const cy=await cop(Y);await imp(X,cy);const hx=await hoy(X);await imp(Y,cy);const hy=await hoy(Y);
  if(hx!==44||hy!==44)fail('«Hoy» mal sumado por código corto: A='+hx+' B='+hy+' (esperado 44 y 44)');
  await X.evaluate(()=>partida(title));await X.evaluate(()=>{document.querySelector('#pio').value='RM1:basura123'});await X.evaluate(()=>document.querySelector('#p3').click());await X.waitForTimeout(600);
  if(!/INCOMPLETO O DAÑADO/.test(await X.evaluate(()=>(document.querySelector('.modal')||{}).textContent||'')))fail('código inválido sin aviso claro')}
 console.log(bad?'PARTIDA FALLA':'PARTIDA PASA');await b.close();process.exit(bad?1:0)})();
