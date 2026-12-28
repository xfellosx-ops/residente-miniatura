// Rótulos de los lienzos de talleres: ningún texto se sale del lienzo ni se encima más del 30 % con otro del mismo cuadro.
// Registra la caja de cada texto (pTxt de engine/talleres/05_pixel.js y cualquier fillText) en los lienzos .tscr,
// recorre láminas, calculadoras, simuladores y casos (una ruta) y reporta los choques.
// Uso: node tests/rotulos.js [id_del_taller] [-v]
const path=require('path');const {chromium}=require('playwright');
(async()=>{const only=process.argv.slice(2).find(a=>!a.startsWith('-'))||'',verb=process.argv.includes('-v');
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p.addInitScript(()=>{const F=new WeakMap(),BAD=[];window.__ROTBAD=BAD;window.__ROTLAB='';window.__ROTN=0;
  const fr=cv=>{let s=F.get(cv);const t=performance.now();if(!s||t-s.t>25){s={t,L:[]};F.set(cv,s)}s.t=t;return s};
  const reg=(cv,s,x,y,w,h)=>{if(!cv||!cv.classList||!cv.classList.contains('tscr'))return;s=String(s).trim();if(!s||w<=0)return;window.__ROTN++;const S=fr(cv);
   const W=cv.width,H=cv.height;if(x<-1||y<-1||x+w>W+1||y+h>H+1)BAD.push({k:'fuera',lab:window.__ROTLAB,s,b:[x,y,w,h].map(Math.round)});
   for(const o of S.L){if(o.s===s&&Math.abs(o.x-x)<=3&&Math.abs(o.y-y)<=3)continue;const ix=Math.min(x+w,o.x+o.w)-Math.max(x,o.x),iy=Math.min(y+h,o.y+o.h)-Math.max(y,o.y);
    if(ix>0&&iy>0){const k=ix*iy/Math.min(w*h,o.w*o.h);if(k>.3)BAD.push({k:'encima',lab:window.__ROTLAB,s,s2:o.s,pc:Math.round(k*100)})}}
   S.L.push({s,x,y,w,h})};
  window.__ROTH=reg;window.__RTRUNC=(cv,s)=>{if(cv&&cv.classList&&cv.classList.contains('tscr'))BAD.push({k:'recorte',lab:window.__ROTLAB,s})};
  const P=CanvasRenderingContext2D.prototype,ft=P.fillText,fr2=P.fillRect;
  P.fillText=function(s,x,y){try{const m=this.getTransform(),w=this.measureText(String(s)).width,fs=parseFloat(this.font)||10;const X=m.a*x+m.e,Y=m.d*y+m.f;
   reg(this.canvas,s,X,this.textBaseline==='top'?Y:Y-fs*m.d*.8,w*m.a,fs*m.d*.8)}catch(e){}return ft.apply(this,arguments)};
  P.fillRect=function(x,y,w,h){try{const cv=this.canvas;if(cv&&cv.classList&&cv.classList.contains('tscr')){const m=this.getTransform();if(m.a*x+m.e<=0&&m.d*y+m.f<=0&&m.a*(x+w)+m.e>=cv.width&&m.d*(y+h)+m.f>=cv.height){const s=F.get(cv);if(s)s.L=[]}}}catch(e){}return fr2.apply(this,arguments)}});
 await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 const clr=async()=>{for(let i=0;i<4&&await p.$('.modal button');i++)await p.click('.modal button')};
 const ids=await p.evaluate(()=>window.__G.TALLERES.map(t=>t.id));let nv=0;
 const ve=async lab=>{await p.evaluate(l=>{window.__ROTLAB=l},lab);await p.waitForTimeout(260);nv++};
 const abre=async(id)=>{await clr();await p.evaluate(()=>window.__G.talleres());await p.click('[data-t="'+id+'"]');await p.waitForTimeout(60)};
 const recorre=async(lab,reabrir)=>{
  if(await p.$('#tres')||(await p.$('.tscr')&&await p.$('[data-a]'))){await ve(lab);for(const a of (await p.$$('[data-a]')).slice(0,3)){await a.click();await ve(lab+' (acción)')}
   for(const e of (await p.$$('input[data-k]')).slice(0,6)){const v=+(await e.inputValue())||1;await e.fill(String(Math.round(v*1.5*100)/100))}await ve(lab+' (datos ×1.5)');return}
  if(await p.$('[data-c]')){const nc=(await p.$$('[data-c]')).length;for(let c=0;c<nc;c++){await reabrir();await p.click('[data-c="'+c+'"]');let k=0;await ve(lab+' caso '+c+' paso 0');
    for(;k<30&&!(await p.$('#tcr'));k++){if(await p.$('#tcn')){await p.click('#tcn');await ve(lab+' caso '+c+' paso '+(k+1));continue}const os=await p.$$('[data-o]:not([disabled])');if(!os.length)break;await os[k%os.length].click();await ve(lab+' caso '+c+' decisión '+(k+1))}}return}
  if(await p.$('.tscr')){let k=0;await ve(lab+' paso 1');for(;k<40&&await p.$('#tln');k++){await p.click('#tln');await ve(lab+' paso '+(k+2))}return}
  if(await p.$('[data-s]')){const n2=(await p.$$('[data-s]')).length;for(let j=0;j<n2;j++){await reabrir();if(!(await p.$('[data-s="'+j+'"]')))break;await p.click('[data-s="'+j+'"]');await p.waitForTimeout(60);
    await recorre(lab+'/'+j,async()=>{await reabrir();await p.click('[data-s="'+j+'"]');await p.waitForTimeout(40)})}}};
 for(const id of ids){if(only&&id!==only)continue;await abre(id);const ns=(await p.$$('[data-s]')).length;
  for(let s=0;s<ns;s++){const re=async()=>{await abre(id);await p.click('[data-s="'+s+'"]');await p.waitForTimeout(60)};await re();await recorre(id+'#'+s,re)}}
 const R=await p.evaluate(()=>({bad:window.__ROTBAD,n:window.__ROTN}));const vis=new Set(),U=[];
 for(const r of R.bad){const k=r.k+'|'+r.lab.replace(/ (paso|decisión) \d+/,'')+'|'+r.s+'|'+(r.s2||'');if(vis.has(k))continue;vis.add(k);U.push(r)}
 U.slice(0,verb?1e4:60).forEach(r=>console.log('ROTULOS: '+r.lab+': '+(r.k==='fuera'?'«'+r.s+'» se sale del lienzo '+JSON.stringify(r.b):r.k==='recorte'?'«'+r.s+'» no cabe y se recortó':'«'+r.s+'» encima de «'+r.s2+'» ('+r.pc+' %)')));
 if(U.length>60&&!verb)console.log('… y '+(U.length-60)+' más (usa -v)');
 if(errs.length)console.log('ROTULOS: errores de página: '+errs.slice(0,3).join(' | '));
 console.log('vistas',nv,'textos',R.n,'problemas',U.length);
 if(!R.n)console.log('ROTULOS: no se registró ningún texto');
 const bad=U.length||errs.length||!R.n;console.log(bad?'ROTULOS FALLA':'ROTULOS PASA');await b.close();process.exit(bad?1:0)})();
