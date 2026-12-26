// Minijuegos de apoyo: el centro de minijuegos abre, cada juego termina con su pantalla de resultado y guarda récord y repaso.
const path=require('path');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const fail=m=>{console.log('MINIJUEGOS: '+m);bad++};
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 const clr=async()=>{for(let i=0;i<4&&await p.$('.modal button');i++)await p.click('.modal button')};
 // si un mazo aún no existe, el test le pone 30 ítems de prueba para poder jugar
 await p.evaluate(()=>{const M=window.__G.MJ;for(const k of ['rapidas','farmacos','estudios','hla'])if(!(M[k]||[]).length)M[k]=Array.from({length:30},(_,i)=>({id:k+'-t'+i,tema_id:1+i%26,q:'Prueba '+i,opts:['uno','dos','tres'].slice(0,2+i%2),a:i%2,x:'x',ref:'r'}))});
 const jugar=async(g,n,timeout)=>{await clr();await p.evaluate(()=>window.__G.arcade());await p.click('[data-g="'+g+'"]');if(g==='fo')await p.click('[data-f=""]');let k=0;
  for(let t=0;t<200&&!(await p.$('#mj1'));t++){await clr();if(await p.$('#mjc')){await p.click('#mjc');continue}if(await p.$('#fxc')){await p.click('#fxc');continue}
   const o=await p.$('[data-o]:not([disabled]),.opt[data-i]:not([disabled])');if(!o){await p.waitForTimeout(120);continue}await o.click();k++}
  const txt=await p.textContent('#pn');if(!/TERMINADO/.test(txt))fail(g+': no terminó ('+k+' respuestas) '+txt.slice(0,100));if(!/récord/i.test(txt))fail(g+': sin récord');return k};
 for(const g of ['fo','pa','hl','fa','es'])await jugar(g);
 const k=await jugar('fx');if(k<3)fail('fixie: '+k+' respuestas');
 const st=await p.evaluate(()=>{const G=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>{try{return !!JSON.parse(localStorage.getItem(k)).mj}catch(e){return false}}))||'{}');return G.mj?{best:Object.keys(G.mj.best),box:Object.keys(G.mj.box).length}:null});
 if(!st)fail('no se guardó G.mj');else{if(st.best.length<6)fail('récords guardados: '+st.best.join(','));if(st.box<20)fail('repaso con '+st.box+' ítems')}
 // fórmulas: todas las nuevas generan pregunta válida (respuesta entre las opciones y fórmula)
 const fb=await p.evaluate(()=>{const C=window.__G.CALC,out=[];for(const k in C)for(let i=0;i<30;i++){const P=C[k]();if(!P||P.a==null||!P.f||P.d.map(String).includes(String(P.a))&&P.d.length<2||[P.a,...P.d].some(x=>String(x).includes('NaN')||String(x).includes('Infinity')))out.push(k)}return [...new Set(out)]});
 if(fb.length)fail('fórmulas con valores inválidos: '+fb.join(','));
 // no responder en la Fixie NO acierta: se acaba el tiempo y cuenta como error con explicación
 await clr();await p.evaluate(()=>window.__G.arcade());await p.click('[data-g="fx"]');await p.waitForTimeout(200);
 await p.evaluate(()=>{const F=window.__G.FXG;F.t0-=F.T+50});await p.waitForTimeout(400);
 const fx=await p.evaluate(()=>{const F=window.__G.FXG;return F?{ok:F.ok,res:F.res.length,lives:F.lives}:null});
 if(!fx||fx.ok!==0||fx.res!==1||fx.lives!==2)fail('Fixie sin respuesta: '+JSON.stringify(fx));
 if(!(await p.$('#fxx'))||!/tiempo/i.test(await p.textContent('#fxx')))fail('Fixie: sin explicación de tiempo agotado');
 const vis=await p.evaluate(()=>{const r=document.querySelector('#fxc').getBoundingClientRect();return r.bottom<=innerHeight+2&&r.top>=0});if(!vis)fail('Fixie: SEGUIR fuera de la pantalla en 360×640');
 // MENÚ dentro de un minijuego: pregunta antes de salir, SEGUIR vuelve al juego, sin errores
 const e0=errs.length;await p.click('#bMenu').catch(async()=>{await p.keyboard.press('Escape')});await p.waitForTimeout(200);
 if(!(await p.$('#hN')))fail('MENÚ en minijuego no pregunta antes de salir');else{await p.click('#hN');await p.waitForTimeout(200);if(!(await p.evaluate(()=>!!window.__G.FXG)))fail('SEGUIR no regresó al minijuego')}
 if(errs.length>e0)fail('MENÚ en minijuego dio errores: '+errs.slice(e0).join(' | '));
 if(errs.length)fail('errores: '+errs.slice(0,3).join(' | '));
 await b.close();console.log(bad?'MINIJUEGOS FALLA':'MINIJUEGOS PASA');process.exit(bad?1:0)})();
