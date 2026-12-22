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
   for(const e of await p.$$('input[data-k]')){const v=+(await e.inputValue())||1;await e.fill(String(Math.round(v*1.2*100)/100))}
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
 if(errs.length)fail('errores totales: '+errs.length);
 console.log('calculadoras',nCalc,'casos jugados',nCaso,'láminas',nLam);
 console.log(bad?'TALLERES FALLA':'TALLERES PASA');await b.close();process.exit(bad?1:0)})();
