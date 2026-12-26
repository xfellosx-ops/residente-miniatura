// Sesgo de longitud en los casos de los talleres (tCaso): ¿la mejor opción es la más larga?
// El motor baraja las opciones, así que la única pista que queda es la longitud del texto.
// Meta por sección de casos: mejor opción = la más larga en ≤ 25 % de los nodos. «Más larga» = una mejor opción es
// estrictamente más larga que todas las demás (si empata con un distractor, la longitud ya no la delata;
// entre paréntesis se informa también la cifra que cuenta los empates como «más larga»),
// y todas las opciones dentro de ±25 % de la longitud media del nodo.
// Uso: python3 build.py && node tools/sesgo_talleres.js [id_taller] [--detalle] [--estricto]
//   --detalle   lista los nodos sesgados y los que tienen opciones fuera de ±25 %
//   --estricto  sale con código 1 si alguna sección pasa del 25 %
// Los retos con datos al azar (st o op como función) se muestrean 40 veces; cada muestra pesa 1/40.
const path=require('path');const {chromium}=require('playwright');
const args=process.argv.slice(2),solo=args.find(a=>!a.startsWith('--'))||'',DET=args.includes('--detalle'),EST=args.includes('--estricto');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 const res=await p.evaluate((solo)=>{
  const secs=[];let cur='';
  // se sustituyen las pantallas por funciones que solo recorren los menús y capturan las listas de casos
  window.tCasos=(tit,casos)=>secs.push({taller:cur,tit,casos});
  window.tMenu=(tit,intro,items)=>(items||[]).forEach(s=>{try{s.fn(()=>{})}catch(e){}});
  ['tCalc','tLamina','tSim','tTabla','tCaso'].forEach(f=>{window[f]=()=>{}});
  window.__G.TALLERES.forEach(t=>{if(solo&&t.id!==solo)return;cur=t.id;try{t.abrir(()=>{})}catch(e){}});
  const L=s=>[...String(s||'')].length,out=[];
  for(const S of secs){let n=0,larga=0,largaE=0,fuera=0;const malos=[],anchos=[];
   for(const c of S.casos){const azar=typeof c.st==='function'||Object.values(c.nodos).some(x=>typeof x.op==='function');const R=azar?40:1;
    for(const [id,nd] of Object.entries(c.nodos))for(let r=0;r<R;r++){
     let st;try{st=JSON.parse(JSON.stringify((typeof c.st==='function'?c.st():c.st)||{}));if(nd.pre)nd.pre(st)}catch(e){st={}}
     let ops;try{ops=typeof nd.op==='function'?nd.op(st):nd.op}catch(e){continue}
     if(!Array.isArray(ops)||ops.length<2)continue;
     const P=o=>{try{return +(typeof o.pts==='function'?o.pts(st):(o.pts||0))}catch(e){return 0}};
     const mp=Math.max(...ops.map(P)),len=ops.map(o=>L(typeof o.t==='function'?o.t(st):o.t)),m=len.reduce((a,x)=>a+x,0)/len.length;
     const best=ops.map((o,i)=>P(o)>=mp?i:-1).filter(i=>i>=0);if(best.length===ops.length)continue; // sin opción mejor: no cuenta
     const lb=Math.max(...best.map(i=>len[i])),lo=Math.max(...len.filter((_,i)=>!best.includes(i)));
     const w=1/R;n+=w;
     if(lb>=lo)largaE+=w;
     if(lb>lo){larga+=w;if(r===0)malos.push(c.id+'/'+id+' ['+len.join(',')+'] mejor='+best.map(i=>'ABCDEF'[i]).join(''))}
     const dev=Math.max(...len.map(x=>Math.abs(x-m)/m));if(dev>.25){fuera+=w;if(r===0)anchos.push(c.id+'/'+id+' ['+len.join(',')+'] ±'+Math.round(dev*100)+'%')}}}
   out.push({taller:S.taller,tit:S.tit,n,larga,largaE,fuera,malos,anchos})}
  return out},solo);
 let bad=0;
 for(const r of res){if(!r.n)continue;const pc=100*r.larga/r.n,pf=100*r.fuera/r.n,ok=pc<=25;if(!ok)bad++;
  console.log((r.taller+' · '+r.tit).padEnd(44)+' nodos '+String(Math.round(r.n)).padStart(4)+' · mejor = más larga '+pc.toFixed(0).padStart(3)+' % (con empates '+(100*r.largaE/r.n).toFixed(0)+' %)'+' · fuera de ±25 % '+pf.toFixed(0).padStart(3)+' %  '+(ok?'PASA':'FALLA'));
  if(DET){r.malos.forEach(m=>console.log('   larga  '+m));r.anchos.forEach(m=>console.log('   ancha  '+m))}}
 console.log(bad?'SESGO TALLERES FALLA ('+bad+' secciones > 25 %)':'SESGO TALLERES PASA');
 await b.close();process.exit(EST&&bad?1:0)})();
