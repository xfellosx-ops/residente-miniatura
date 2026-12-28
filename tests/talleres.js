// Talleres: el centro abre; cada taller abre su menú; cada sección (calculadora, casos, láminas) funciona sin errores;
// las calculadoras dan resultados numéricos; cada caso se puede jugar hasta el final por varias rutas.
// Uso: node tests/talleres.js [id_del_taller]
const path=require('path');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const fail=m=>{console.log('TALLERES: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 const only=process.argv[2]||'';
 const clr=async()=>{for(let i=0;i<4&&await p.$('.modal button');i++)await p.click('.modal button')};
 const ids=await p.evaluate(()=>window.__G.TALLERES.map(t=>t.id));if(!ids.length)fail('no hay talleres');
 let nCalc=0,nCaso=0,nLam=0;
 const abre=async(id)=>{await clr();await p.evaluate(()=>window.__G.talleres());await p.click('[data-t="'+id+'"]');await p.waitForTimeout(60)};
 const prueba=async(lab,reabrir)=>{
  if(await p.$('#tres')){nCalc++;const t=await p.textContent('#tres');if(!/\d/.test(t))fail(lab+': calculadora sin números: '+t.slice(0,80));if(/Revisa los datos/.test(t))fail(lab+': error con valores por defecto');
   for(const e of await p.$$('input[data-k]')){if(!(await e.isVisible()))continue;const v=+(await e.inputValue())||1;await e.fill(String(Math.round(v*1.2*100)/100))}
   const t2=await p.textContent('#tres');if(/NaN|Infinity|undefined/.test(t2))fail(lab+': NaN/Infinity al cambiar datos');return}
  if(await p.$('[data-c]')){const nc=(await p.$$('[data-c]')).length;
   for(let c=0;c<nc;c++)for(const ruta of [0,1,'u']){await reabrir();await p.click('[data-c="'+c+'"]');nCaso++;
    let k=0;for(;k<40&&!(await p.$('#tcr'));k++){if(await p.$('#tcn')){await p.click('#tcn');continue}const os=await p.$$('[data-o]:not([disabled])');if(!os.length)break;
     const j=ruta==='u'?os.length-1:Math.min(ruta,os.length-1);await os[j].click();await p.waitForTimeout(20)}
    if(!(await p.$('#tcr')))fail(lab+' caso '+c+' ruta '+ruta+': no llegó al final ('+k+' pasos)');
    if(/reto/i.test(lab)&&k<3)fail(lab+' caso '+c+': el reto terminó tras '+k+' paso(s)');
    const tx=await p.textContent('#pn');if(/undefined|NaN/.test(tx))fail(lab+' caso '+c+': texto con undefined/NaN')}return}
  if(await p.$('.tscr')){nLam++;for(let k=0;k<40&&await p.$('#tln');k++)await p.click('#tln');return}
  if(await p.$('[data-s]')){const n2=(await p.$$('[data-s]')).length;for(let j=0;j<n2;j++){await reabrir();if(!(await p.$('[data-s="'+j+'"]')))break;await p.click('[data-s="'+j+'"]');await p.waitForTimeout(60);
    const re2=async()=>{await reabrir();await p.click('[data-s="'+j+'"]');await p.waitForTimeout(40)};await prueba(lab+'/'+j,re2)}return}
  fail(lab+': sección sin contenido reconocible')};
 for(const id of ids){if(only&&id!==only)continue;
  await abre(id);const nsec=(await p.$$('[data-s]')).length;if(!nsec){fail(id+': menú sin secciones');continue}
  for(let s=0;s<nsec;s++){const re=async()=>{await abre(id);await p.click('[data-s="'+s+'"]');await p.waitForTimeout(60)};await re();const e0=errs.length;
   await prueba(id+'#'+s,re);if(errs.length>e0)fail(id+'#'+s+': errores: '+errs.slice(e0,e0+3).join(' | '))}}

 /* ---- pruebas específicas de TRRC y HD (quejas de Alfredo, dic 2026) ---- */
 if(!only||only==='trrc'||only==='hd'){
  // 1. El selector de anticoagulación oculta los campos de los otros modos
  if(!only||only==='trrc'){
   await clr();await p.evaluate(()=>{trrcAbre(TRRC_SIM,()=>{})});await p.waitForTimeout(80);
   const vis=async k=>await p.evaluate(k=>{const e=document.querySelector('#pn [data-f="'+k+'"]');return !!e&&getComputedStyle(e).display!=='none'},k);
   const pon=async(k,v)=>{await p.selectOption('#pn [data-k="'+k+'"]',v);await p.waitForTimeout(60)};
   await pon('anti','citrato');
   if(!await vis('qpbpin'))fail('TRRC: con citrato no se ve el flujo de la PBP');
   if(!await vis('ca'))fail('TRRC: con citrato no se ve la infusión de calcio');
   if(await vis('hepbolo'))fail('TRRC: con citrato se sigue viendo el bolo de heparina');
   await pon('anti','heparina');
   if(!await vis('hepbolo')||!await vis('ttpa'))fail('TRRC: con heparina faltan el bolo o el TTPa');
   for(const k of ['qpbpin','citc','citd','ca','camez'])if(await vis(k))fail('TRRC: con heparina se sigue viendo el campo de citrato '+k);
   await pon('anti','ninguna');
   for(const k of ['qpbpin','ca','hepbolo','hepinf','ttpa'])if(await vis(k))fail('TRRC sin anticoagulación: se sigue viendo '+k);
   if(!await vis('qpre'))fail('TRRC sin anticoagulación: no se ve el Qr PRE (predilución)');
   // 2. iCa del circuito con 3 mmol/L de sangre
   const ic=await p.evaluate(()=>[trrcICaPost(3,1.15),trrcCalc({peso:70,hto:30,anti:"citrato",qb:150,qd:500,quf:100,citmodo:"flujo",qpbpin:1500,citc:18}).icap]);
   ic.forEach((x,i)=>{if(!(x>=.25&&x<=.40))fail('TRRC: iCa postfiltro con 3 mmol/L de sangre fuera de 0.25–0.40 ('+i+'): '+x)});
   const bal=await p.evaluate(()=>{const R=trrcCalc({peso:70,hto:30,anti:"citrato",qb:150,qd:500,qpost:100,quf:100,citmodo:"flujo",qpbpin:1500,citc:18,ca:15,cac:186,bpbp:"pc18",bdial:"pkb22",bpost:"pkb22"});
    const B=trrcCaBal({catot:8.4,ucat:"mg",icasis:1.1,uicas:"mmol",bpbp:"pc18",bdial:"pkb22",bpost:"pkb22"},R);return {perd:B.perd,tend:B.tend,vec:B.vec}});
   if(!(bal.perd>1&&bal.perd<6))fail('TRRC: pérdida de calcio por el efluente fuera de rango: '+bal.perd);
   if(bal.vec!==14)fail('TRRC: el LEC no es el 20 % del peso: '+bal.vec);
   if(!/sube|baja|mantiene/.test(bal.tend))fail('TRRC: el balance de calcio no da tendencia');
  }
  // 3. El predictor de HD da URR y Na post coherentes
  if(!only||only==='hd'){
   const P=await p.evaluate(()=>{const base={peso:70,talla:168,edad:55,sexo:"m",hto:30,acc:"cvct",bun:120,nap:125,kp:6,hco3p:16,
     qb:300,qd:500,dz:"af19",uf:0,nad:140,kd:2,hco3d:32,cron:"cron",sesion:"cron",tmin:240};
    let best=null;for(let t=90;t<=300;t+=5){const q=hdPred(Object.assign({},base,{tmin:t}));if(!best||Math.abs(q.kv-1.2)<Math.abs(best.kv-1.2))best=q}
    return {kv:best.kv,urr:best.urr,na:best.napost,bun:best.bunPost,k:best.kpost}});
   if(Math.abs(P.kv-1.2)>.05)fail('HD predictor: no se pudo ajustar Kt/V ≈ 1.2 ('+P.kv+')');
   if(!(P.urr*100>=60&&P.urr*100<=70))fail('HD predictor: con Kt/V 1.2 la URR debería rondar 65 %, da '+(P.urr*100));
   if(!(P.na>=135&&P.na<=138))fail('HD predictor: baño 140 y Na pre 125 con K·t/V ≈ 1.2 debería dar 135–138, da '+P.na);
   if(Math.abs(P.bun-120*(1-P.urr))>1)fail('HD predictor: el BUN post no es BUN pre × R: '+P.bun);
   if(!(P.k>2&&P.k<6))fail('HD predictor: K post fuera de rango: '+P.k);
   await clr();await p.evaluate(()=>{tCalc(HD_PRED,()=>{})});await p.waitForTimeout(80);
   if(!(await p.$('[data-b="0"]')))fail('HD predictor: falta el botón para pasar al simulador');
   else{await p.click('[data-b="0"]');await p.waitForTimeout(80);
    const t=await p.textContent('#ttl');if(!/HD/i.test(t))fail('HD predictor: el botón no abre el simulador ('+t+')');
    const tx=await p.textContent('#tres');if(/NaN|undefined/.test(tx))fail('HD predictor → simulador: NaN/undefined')}
  }
 }
 if(errs.length)fail('errores totales: '+errs.length);
 console.log('calculadoras',nCalc,'casos jugados',nCaso,'láminas',nLam);
 console.log(bad?'TALLERES FALLA':'TALLERES PASA');await b.close();process.exit(bad?1:0)})();
