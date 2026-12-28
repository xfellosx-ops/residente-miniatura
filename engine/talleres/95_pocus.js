/* ================= 🔊 TALLER: POCUS PARA NEFROLOGÍA =================
   Para no ecocardiografistas: dónde poner el transductor y su marcador, qué se ve y por qué; mediciones, pulmón, VExUS,
   riñón/vejiga/injerto, accesos, calculadoras, casos con estado y reto rápido. Todo dibujado en canvas (pixel art), sin imágenes reales.
   Fuentes (dic 2026):
   · ASE 2025 corazón derecho: Mukherjee et al., J Am Soc Echocardiogr 2025;38:141-186 (TAPSE <17 mm, S′ <9.5 cm/s, PAD por VCI).
   · ASE 2025 función diastólica: Nagueh et al., J Am Soc Echocardiogr 2025;38:537-569 (algoritmo en 2 pasos; validación Lababidi et al.,
     Circulation 2025;152:424: paso 2 con ≥1 marcador anormal = presión alta). Ley anterior: ASE/EACVI 2016 (Nagueh, JASE 2016;29:277).
   · EPSS >7 mm: S 100 %, E 52 % para FEVI ≤30 % (McKaigney, Am J Emerg Med 2014;32:493).
   · Pericardio: ESC 2025 miocarditis y pericarditis (Schulz-Menger, Eur Heart J 2025;46:3952); ASE 2013 (E mitral >25 %, tricuspídeo >60 %).
   · Injerto: IR ≥0.80 (Radermacher, N Engl J Med 2003;349:115). VExUS en LRA de UCI: Beaubien-Souligny, Kidney Int Rep 2024;9:694 (mortalidad, no MAKE30).
   · Choque: Surviving Sepsis 2026 (ley anterior SSC 2021). TEP: ESC 2019 y AHA/ACC 2026 (categorías A–E).
   · Pulmón: consenso internacional 2012 (Volpicelli, Intensive Care Med 2012;38:577) y su actualización (Demi et al., J Ultrasound Med
     2023;42:309-344); BLUE (Lichtenstein, Chest 2008;134:117, parteaguas); LUST (Zoccali, Kidney Int 2021;100:1325).
   · VExUS: Beaubien-Souligny et al., Ultrasound J 2020;12:16; Beaubien-Souligny, Kidney Int Rep 2024;9:694; Abu-Naeima, BMC Nephrol 2025;26:157.
   · POCUS nefrológico: Argaiz, Koratala, Reisinger, Kidney360 2021;2:1326; Argaiz et al., Cardiorenal Med 2023;13:372;
     Galindo et al., World J Crit Care Med 2021;10:310; Koratala et al. (IAPN), Clin Kidney J 2024;17:sfae245;
     Gómez-Johnson et al., Diagnostics 2025;15:297; Aguirre-Villarreal et al., World J Crit Care Med 2024;13:91212.
   · Respuesta a volumen: Monnet et al., Intensive Care Med 2016;42:1935 (EPP); Mercadal et al., Ultrasound J 2022;14:36 (algoritmo por VTI; el corte <18 cm es de protocolos);
     Barbier y Feissel, Intensive Care Med 2004;30:1740 y 1834 (VCI en VM, parteaguas). Manual PoCUS de residentes (Drive de Alfredo).
   · Accesos: KDOQI 2019 accesos vasculares (Lok et al., Am J Kidney Dis 2020;75(4 Suppl 2):S1): maduración con vena ≥4–5 mm y Qa ≥400–500
     mL/min a las 4–6 semanas; alto flujo 1–1.5 L/min o Qa/GC >20 % (no validado). Regla de los 6 = KDOQI 2006. ASA 2020 acceso venoso central.
   · Comprehensive Clinical Nephrology 7.ª ed. (riñón, hidronefrosis, injerto). */
(()=>{
const P=TPAL;
const R=(x,X,Y,W,H,c)=>{x.fillStyle=c;x.fillRect(X,Y,W,H)};
const el=(x,cx,cy,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(cx,cy,Math.max(.3,rx),Math.max(.3,ry),0,0,7);x.fill()};
const els=(x,cx,cy,rx,ry,c,w)=>{x.strokeStyle=c;x.lineWidth=w||1;x.beginPath();x.ellipse(cx,cy,Math.max(.3,rx),Math.max(.3,ry),0,0,7);x.stroke()};
const ln=(x,pts,c,w)=>{x.strokeStyle=c;x.lineWidth=w||1;x.lineCap="round";x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()};
const lnd=(x,a,b,c)=>{x.setLineDash([2,2]);ln(x,[a,b],c||"#ffe680",1);x.setLineDash([])};
/* rótulos: dentro de una imagen pixelada se encolan y se pintan después, nítidos, a la escala del lienzo */
let LABQ=null,LABX=null;
const tx=(x,s,X,Y,c,px)=>{if(LABQ&&x===LABX){LABQ.push([s,X,Y,c||P.txt,px||6]);return}pTxt(x,s,X,Y,c||P.txt,px||6)};
const lab=(x,s,X,Y,c)=>tx(x,s,X,Y,c||"#ffe680",5);
const lp=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
const g=(p,c,w)=>{let d=p-c;if(d>.5)d-=1;if(d<-.5)d+=1;return Math.exp(-(d*d)/(w*w))};
const PER=900,RP=4000;
const fase=t=>(((t%PER)+PER)%PER)/PER;
const resp=t=>Math.sin(2*Math.PI*((((t%RP)+RP)%RP)/RP));   // >0 = inspiración
const sis=p=>p<.36?Math.sin(Math.PI*p/.36):0;
const ERR=[],err=e=>{if(ERR.length<30)ERR.push(String(e&&e.stack||e))};
const W2=(x,fn)=>{x.save();x.setTransform(2,0,0,2,0,0);x.imageSmoothingEnabled=false;R(x,0,0,160,96,P.bg);try{fn(x)}catch(e){err(e)}x.restore()};
let sd=12345;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
const SP=[];for(let i=0;i<520;i++)SP.push([rn()*96,rn()*88,rn(),rn()]);
const GRIS=["#262626","#3a3a3a","#575757","#7a7a7a"];
const hsh=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};

/* ---------- pantalla de ultrasonido: sector, convexo o lineal (caja 96×88 en x 64, y 4) ---------- */
function forma(x,f){x.beginPath();
 if(f==="lineal")x.rect(2,6,92,82);
 else if(f==="convexo"){x.arc(48,-46,134,Math.PI/2-.36,Math.PI/2+.36);x.arc(48,-46,56,Math.PI/2+.36,Math.PI/2-.36,true);x.closePath()}
 else{x.moveTo(48,2);x.arc(48,2,90,Math.PI/2-.78,Math.PI/2+.78);x.closePath()}}
/* dibuja fn en un lienzo de resolución lógica (1 px = 1 píxel de la lámina) y lo estampa sin suavizado; filtro opcional sobre los píxeles */
const OFF={};
function pixeliza(x,X,Y,W,H,fn,filtro){const k=W+"x"+H;let c=OFF[k];if(!c){c=document.createElement("canvas");c.width=W;c.height=H;OFF[k]=c}const o=c.getContext("2d");o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,W,H);o.globalAlpha=1;
 const q0=LABQ,x0=LABX;LABQ=[];LABX=o;let Q;try{fn(o)}catch(e){err(e)}finally{Q=LABQ;LABQ=q0;LABX=x0}
 if(filtro){try{const im=o.getImageData(0,0,W,H);filtro(im.data,W,H);o.putImageData(im,0,0)}catch(e){err(e)}}
 x.save();x.imageSmoothingEnabled=false;x.drawImage(c,X,Y);x.translate(X,Y);for(const q of Q)pTxt(x,q[0],q[1],q[2],q[3],q[4]);x.restore()}
/* ecógrafo: moteado (speckle) estable con centelleo leve, ganancia que cae con la profundidad, bordes ecogénicos realzados y 8 tonos de gris.
   Los píxeles de color (Doppler color, calibradores, compuerta) pasan sin tocar. */
const GR8=[4,18,36,58,86,118,160,214];
function ecoFiltro(f,t){const ft=(t/240)|0;return(d,W,H)=>{const L=new Float32Array(W*H);for(let i=0;i<W*H;i++)L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,j=i*4;if(d[j+3]<20)continue;const r=d[j],g2=d[j+1],b=d[j+2],mx=Math.max(r,g2,b),mn=Math.min(r,g2,b);if(mx-mn>40){d[j+3]=255;continue}
  const dep=f==="lineal"?y/H:f==="convexo"?Math.max(0,(Math.hypot(x-48,y+46)-56)/80):Math.hypot(x-48,y-2)/88;
  let v=L[i];const dx=x+1<W?L[i+1]-v:0,dy=y+1<H?L[i+W]-v:0,dyu=y>0?L[i-W]-v:0;
  const ed=Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dyu));if(ed>.18&&v>.12)v=Math.min(1,v+ed*.9);
  const n=.7*hsh(x*.73+1,y*1.31+2)+.3*hsh(x+ft*7.1,y-ft*3.3);
  if(v<.07)v=n>.965?.14:.02+.03*n;else v=Math.min(1,v*(.62+.95*n)*1.3);
  v*=1.12-.42*Math.min(1,dep);if(dep<.12)v+=.05*(1-dep/.12);
  const q=GR8[Math.max(0,Math.min(7,Math.round(v*7.4)))];d[j]=q;d[j+1]=q;d[j+2]=Math.min(255,q+4);d[j+3]=255}}}
function marco(x,f,t,dib,der){pixeliza(x,64,4,96,88,o=>{o.save();o.beginPath();o.rect(0,0,96,88);o.clip();forma(o,f);o.fillStyle="#2c2c2c";o.fill();forma(o,f);o.clip();dib(o);o.restore()},ecoFiltro(f,t));
 /* escala de profundidad (cm) y foco, como en el ecógrafo */
 x.save();x.translate(64,4);for(let y=10;y<88;y+=10)R(x,93,y,y%20?1:2,1,"#8a8a8a");R(x,90,40,2,1,"#ffe680");R(x,91,39,1,3,"#ffe680");x.restore()}

/* ---------- esquemas del cuerpo con transductor y marcador ---------- */
const BODY=[[10,16],[54,16],[57,23],[52,48],[50,66],[53,82],[53,96],[11,96],[11,82],[14,66],[12,48],[7,23]];
function cuerpo(x){x.fillStyle="#e8b896";x.beginPath();BODY.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill();
 x.strokeStyle="#b97c5c";x.lineWidth=1;x.stroke();el(x,32,8,6,6.5,"#e8b896");R(x,29,13,6,4,"#e0ad8a")}
function torso(x,pr,org,t){org=org||"";R(x,0,0,63,96,"#0b1220");cuerpo(x);
 for(let y=21;y<=45;y+=5){ln(x,[[13,y],[29,y+3]],"#d6a283");ln(x,[[35,y+3],[51,y]],"#d6a283")}
 R(x,31,18,2,22,"#d9a687");R(x,31.5,40,1,2,"#d9a687");
 const A=o=>org.indexOf(o)>=0?.95:.3;
 x.globalAlpha=A("pul");el(x,21,31,7,11,"#8cc4ea");el(x,43,31,7,11,"#8cc4ea");
 x.globalAlpha=A("hig");x.fillStyle="#9b4a2a";x.beginPath();x.moveTo(12,44);x.lineTo(34,43);x.lineTo(29,53);x.lineTo(14,56);x.closePath();x.fill();
 x.globalAlpha=A("rin");el(x,19,60,3,5,"#b5544e");el(x,45,58,3,5,"#b5544e");
 x.globalAlpha=A("vci");R(x,28,38,2,28,"#2f7de1");R(x,34,38,2,28,"#e0393e");
 x.globalAlpha=A("vej");el(x,32,86,5,3.5,"#f5d33a");
 if(org.indexOf("inj")>=0){x.globalAlpha=.95;x.save();x.translate(21,76);x.rotate(-.5);el(x,0,0,3.2,5.5,"#b5544e");x.restore()}
 x.globalAlpha=A("cor");const b=1+.1*sis(fase(t));el(x,37,36,6.5*b,5.5*b,"#e0393e");x.globalAlpha=1;
 tx(x,"der",2,2,"#9fb8cc",5);tx(x,"izq",48,2,"#9fb8cc",5);
 if(pr)sonda(x,pr,t)}
function sonda(x,pr,t){const a=pr.a*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a),X=pr.x,Y=pr.y;
 ln(x,[[X-dx*5,Y-dy*5],[X+dx*5,Y+dy*5]],"#33475b",4.5);ln(x,[[X-dx*5,Y-dy*5],[X+dx*5,Y+dy*5]],"#e6edf3",2.6);
 if(Math.floor(t/350)%3)el(x,X+dx*7,Y+dy*7,1.8,1.8,P.naranja);
 if(pr.m){const z=[];pr.m.split(" · ").forEach(s=>{let cur="";s.split(" ").forEach(w=>{const k=cur?cur+" "+w:w;if(pGlif(k,true).w>60&&cur){z.push(cur);cur=w}else cur=k});if(cur)z.push(cur)});const y0=96-z.length*7;R(x,0,y0-1,63,z.length*7+1,"#06121f");z.forEach((s,i)=>tx(x,s,1,y0+i*7,"#ffd49a",4.6))}}
function brazo(x,pr,org,t){R(x,0,0,63,96,"#0b1220");
 x.fillStyle="#e8b896";x.beginPath();x.moveTo(0,30);x.lineTo(46,34);x.lineTo(62,30);x.lineTo(62,58);x.lineTo(46,56);x.lineTo(0,62);x.closePath();x.fill();
 ln(x,[[2,52],[40,49],[52,46]],"#c0392b",2);ln(x,[[2,40],[30,40],[44,44],[52,46]],"#2f7de1",3.5);
 el(x,52,46,2,2,"#f5d33a");tx(x,"anastomosis",8,60,"#f5d33a",5);tx(x,"vena",2,17,"#8cc4ea",5);tx(x,"arterializada",2,23,"#8cc4ea",5);tx(x,"arteria radial",2,52,"#ff9d9d",5);
 if(pr)sonda(x,pr,t)}
function cuello(x,pr,org,t){R(x,0,0,63,96,"#0b1220");el(x,31,16,13,14,"#e8b896");R(x,20,26,22,50,"#e8b896");
 x.fillStyle="#e8b896";x.beginPath();x.moveTo(2,76);x.lineTo(60,76);x.lineTo(62,96);x.lineTo(0,96);x.closePath();x.fill();
 ln(x,[[22,30],[30,74]],"#c98a6a",2);ln(x,[[40,30],[33,74]],"#c98a6a",1);tx(x,"ECM",8,46,"#c98a6a",5);
 ln(x,[[26,30],[26,76]],"#2f7de1",2);ln(x,[[30,30],[30,76]],"#e0393e",1.5);tx(x,"der",2,2,"#9fb8cc",5);
 if(pr)sonda(x,pr,t)}

/* ---------- vistas ecográficas (coordenadas de la caja 96×88) ---------- */
const gate=(x,C)=>{if(!C.gate)return;const[X,Y]=C.gate;R(x,X-3,Y-1,6,1,"#ffe680");R(x,X-3,Y+2,6,1,"#ffe680");ln(x,[[48,2],[X,Y]],"rgba(255,230,128,.5)",.6)};
function usPEL(x,C,t){const p=fase(t),ef=C.ef==null?.6:C.ef,c=sis(p)*ef*.55,d=(C.derr||0)*4,vd=C.vd||1;
 R(x,0,8,96,3,"#6a6a6a");if(d)R(x,0,11,96,Math.max(1,d/3),"#030303");
 el(x,48,22,17,4*vd*(1-c*.3),"#050505");
 el(x,40,42,27,12-c*1.2,"#6e6e6e");el(x,40,42,21,6*(1-c*.8)+1,"#050505");
 R(x,60,28,36,8,"#050505");R(x,60,27,36,1,"#9a9a9a");R(x,60,36,36,1,"#9a9a9a");
 if(p<.36){ln(x,[[66,28],[73,28.5]],"#ddd");ln(x,[[66,36],[73,35.5]],"#ddd")}else{ln(x,[[66,28],[70,32]],"#ddd");ln(x,[[66,36],[70,32]],"#ddd")}
 el(x,74,51,11,8,"#050505");
 const o=Math.min(1,(g(p,.53,.07)+.6*g(p,.88,.045))*Math.min(1,.3+ef*1.2));
 ln(x,[[61,36],lp([57,43],[49,36.5],o)],"#ececec",1.3);ln(x,[[65,47],lp([58,44],[57,51],o)],"#cfcfcf",1.2);
 const yp=56+d;if(d)R(x,4,54,84,d+1,"#030303");
 ln(x,[[4,yp],[88,yp+2]],"#e6e6e6",2);el(x,70,yp+8,4,4,"#050505");els(x,70,yp+8,4,4,"#9a9a9a");
 if(C.cur)lnd(x,[48,2],[52,62]);
 if(C.lab!==false){lab(x,"VD",45,18);lab(x,"VI",30,39);lab(x,"Ao",80,29);lab(x,"AI",72,49);lab(x,"Ao desc",54,yp+13)}}
function usPEC(x,C,t){const p=fase(t),ef=C.ef==null?.6:C.ef,c=sis(p)*ef*.6,d=(C.derr||0)*4,vd=C.vd||1,D=C.dsig||0,cx=56,cy=52;
 if(d)el(x,46,48,31+d,28+d,"#030303");
 el(x,31-3*(vd-1),42,12+5*(vd-1),11+4*(vd-1),"#666");el(x,31-3*(vd-1),42,10+5*(vd-1),9+4*(vd-1),"#050505");
 el(x,cx,cy,16+c,16+c,"#6e6e6e");const rc=10.5*(1-c*.85)+.5;el(x,cx,cy,rc,rc,"#050505");
 if(D&&(D===2||p>.36))R(x,cx-rc-1,cy-rc-1,rc*.75,2*rc+2,"#6e6e6e");
 el(x,cx+5,cy+6,2,2,"#808080");el(x,cx-3,cy+7,2,2,"#808080");els(x,46,48,31+d,28+d,"#e6e6e6",1.6);
 if(C.lab!==false){lab(x,"VD",20,38);lab(x,"VI",cx-3,cy-3)}}
function usA4C(x,C,t){const p=fase(t),ef=C.ef==null?.6:C.ef,c=sis(p)*ef*.5,vd=C.vd||1,d=(C.derr||0)*4,tp=C.tapse==null?22:C.tapse,e=vd-1;
 const dy=sis(p)*tp*.25,mc=C.mc;
 if(d)el(x,48,42,34+d,36+d,"#030303");els(x,48,42,34+d,36+d,"#d8d8d8",1.4);
 el(x,61,36,13,26,"#6e6e6e");el(x,35-2*e,38,11+4*e,22+4*e,"#666");
 el(x,61,37+c*2,9.5*(1-c*.5),21*(1-c*.25),"#050505");
 el(x,35-2*e+(mc?0:c*1.5),39+(mc?c*4:c*2),(8+5*e)*(mc?1:(1-c*.35)),(17+5*e)*(1-c*(mc?.3:.2)),"#050505");
 el(x,61,71,10,8,"#050505");el(x,35-e,71,9+3*e,8+2*e,"#050505");
 const o=Math.min(1,g(p,.53,.07)+.6*g(p,.88,.045)),ym=60-c*5,yt=60-dy,xl=26-4*e;
 ln(x,[[51,ym],lp([60,ym+1],[54,ym-8],o)],"#ececec",1.2);ln(x,[[71,ym],lp([62,ym+1],[68,ym-8],o)],"#ececec",1.2);
 ln(x,[[xl,yt],lp([34,yt+1],[29,yt-8],o)],"#d8d8d8",1.2);ln(x,[[44,yt],lp([36,yt+1],[41,yt-8],o)],"#d8d8d8",1.2);
 el(x,xl,yt,1.6,1.6,"#ffffff");if(C.cur)lnd(x,[48,2],[xl-(48-xl)*.6,yt+(yt-2)*.4]);
 gate(x,C);
 if(C.lab!==false){lab(x,"VI",58,30);lab(x,"VD",30,32);lab(x,"AI",58,69);lab(x,"AD",31,69)}}
function usSUB(x,C,t){const p=fase(t),c=sis(p)*.5,d=(C.derr||0)*4,tap=C.tap;
 x.fillStyle="#4c4c4c";x.beginPath();x.moveTo(0,0);x.lineTo(96,0);x.lineTo(96,14);x.quadraticCurveTo(50,22,0,30);x.closePath();x.fill();
 if(d)el(x,50,49,38+d,20+d,"#030303");
 el(x,24,52,10,8,"#5a5a5a");el(x,24,52,8,6*(tap&&p<.36?.3:1),"#050505");
 el(x,54,38,24,6.5,"#666");const rvc=tap&&p>.42?.2:1;el(x,54,38,21,4.3*rvc*(1-c*.3)+.4,"#050505");
 el(x,60,56,24,10,"#6e6e6e");el(x,60,56,20,7*(1-c*.6)+.5,"#050505");
 els(x,50,49,38+d,20+d,"#e6e6e6",1.6);
 if(C.lab!==false){lab(x,"hígado",42,14);lab(x,"VD",50,35);lab(x,"VI",56,53);lab(x,"AD",19,49)}}
function usVCI(x,C,t){const r=resp(t),ins=Math.max(0,r),dmx=C.dmax||2,dmn=C.dmin==null?dmx*.5:C.dmin;
 const dcm=C.vm?dmn+(dmx-dmn)*ins:dmx-(dmx-dmn)*ins,h=Math.max(1,dcm*7),cy=52;
 R(x,0,6,96,82,"#4a4a4a");for(let i=0;i<40;i++)R(x,(hsh(i,1)*96)|0,(6+hsh(i,2)*80)|0,2,1,"#5c5c5c");
 ln(x,[[20,6],[16,40],[20,88]],"#cfcfcf",2);el(x,6,cy-4,11,13,"#050505");
 R(x,8,cy-h/2,88,h,"#050505");R(x,8,cy-h/2-1,88,1,"#8a8a8a");R(x,8,cy+h/2,88,1,"#8a8a8a");
 ln(x,[[34,cy-h/2+1],[56,16]],"#050505",4);
 lnd(x,[24,cy-h/2],[24,cy+h/2]);
 if(C.lab!==false){lab(x,"AD",4,cy-6);lab(x,"VCI",60,cy-2);lab(x,"VH",52,20);lab(x,tN(dcm,1)+" cm",26,cy+h/2+3);lab(x,"cabeza ←",2,8,"#9fe8ff")}}
function usHIG(x,C,t){R(x,0,0,96,88,"#5a5a5a");for(let i=0;i<50;i++)R(x,(hsh(i,3)*96)|0,(hsh(i,4)*88)|0,2,1,"#6a6a6a");
 /* VCI arriba y tres venas hepáticas que convergen (sin pared brillante) */
 ln(x,[[60,4],[96,10]],"#050505",9);const r=1+.08*resp(t);[[8,34],[30,46],[50,40]].forEach(([X,Y],i)=>{ln(x,[[X,Y],[56+i*6,8]],"#050505",3.2*r);ln(x,[[X+8,Y-4],[X+3,Y+8]],"#050505",1.6)});
 /* porta: tubo con paredes ecogénicas y sus ramas */
 ln(x,[[8,72],[52,52],[88,48]],"#e8e8e8",7);ln(x,[[8,72],[52,52],[88,48]],"#050505",4.2);ln(x,[[52,52],[66,66]],"#e8e8e8",5);ln(x,[[52,52],[66,66]],"#050505",2.6);
 gate(x,C);if(C.lab!==false){lab(x,"porta",62,54);lab(x,"V. hep.",14,24);lab(x,"VCI",76,14)}}
function usRIN(x,C,t){const L=C.L||11,s=L/11,hn=C.hn||0,eco=C.eco||0,inj=C.inj,cx=48,cy=inj?36:52,rx=30*s,ry=13;
 if(!inj){x.fillStyle="#474747";x.beginPath();x.moveTo(0,8);x.lineTo(76,8);x.quadraticCurveTo(44,32,0,36);x.closePath();x.fill()}
 else R(x,0,8,96,8,"#555");
 el(x,cx,cy,rx+1.5,ry+1.5,"#cfcfcf");el(x,cx,cy,rx,ry,eco?"#9a9a9a":"#5c5c5c");el(x,cx,cy,rx-2,ry-2,eco?"#8a8a8a":"#4e4e4e");
 for(let i=0;i<6;i++){const a=i/6*2*Math.PI+.3;el(x,cx+Math.cos(a)*rx*.62,cy+Math.sin(a)*ry*.6,3.6,2.8,"#141414")}
 el(x,cx,cy,rx*.58,ry*.42,"#c8c8c8");
 if(hn===1)el(x,cx,cy,rx*.4,1.6,"#030303");
 if(hn===2){el(x,cx,cy,rx*.3,3.6,"#030303");[[-.38,-.3],[.38,-.3],[-.38,.3],[.38,.3]].forEach(q=>el(x,cx+q[0]*rx,cy+q[1]*ry*1.2,2.6,2.2,"#030303"))}
 if(hn===3){el(x,cx,cy,rx*.64,ry*.62,"#030303");[[-.66,-.35],[.66,-.35],[-.66,.4],[.66,.4],[0,-.66],[0,.66]].forEach(q=>el(x,cx+q[0]*rx,cy+q[1]*ry,4.4,3.6,"#030303"))}
 if(C.col){const p=fase(t),k=.4+.6*g(p,.15,.08);for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.6;R(x,(cx+Math.cos(a)*rx*.45)|0,(cy+Math.sin(a)*ry*.5)|0,2,3,`rgba(224,57,62,${k})`);R(x,(cx+Math.cos(a)*rx*.45+3)|0,(cy+Math.sin(a)*ry*.5)|0,2,3,"rgba(47,125,225,.8)")}}
 if(C.col2){ln(x,[[cx,cy+ry],[cx+6,cy+ry+20]],"rgba(224,57,62,.8)",2);ln(x,[[cx-3,cy+ry],[cx-4,cy+ry+20]],"rgba(47,125,225,.8)",2)}
 if(C.lin){el(x,76,66,12,8,"#050505");lab(x,"colección",58,76,"#ff9d9d")}
 gate(x,C);
 if(C.cal!==false){lnd(x,[cx-rx,cy+ry+4],[cx+rx,cy+ry+4]);lab(x,tN(L,1)+" cm",cx-8,cy+ry+6)}
 if(C.lab!==false){lab(x,inj?"injerto":"hígado",6,inj?9:12);lab(x,"seno",cx-6,cy-2,"#202020")}}
function usVEJ(x,C,t){const v=C.vol||300,k=Math.cbrt(v/300),w=26*k,h=16*k,cx=48,cy=36;
 R(x,cx-w,cy+h-2,2*w,14,"#5a5a5a");el(x,cx,cy,w,h,"#050505");R(x,cx-w+4,cy-h+2,2*w-8,2*h-4,"#050505");
 el(x,cx,cy+h+9,12,6,"#626262");
 lnd(x,[cx-w,cy],[cx+w,cy]);lnd(x,[cx,cy-h],[cx,cy+h]);
 if(C.lab!==false){lab(x,"vejiga",cx-10,cy-6);lab(x,C.sag?"sagital":"transversal",36,11,"#9fe8ff");lab(x,"realce posterior",cx-20,cy+h+1,"#bdbdbd")}}
function usPUL(x,C,t){const r=resp(t),b=C.b||0,ds=C.desl!==false,sh=ds?r*1.6:0,yp=24;
 R(x,2,6,92,17,"#3a3a3a");[10,14,18].forEach(y=>R(x,2,y,92,1,"#4e4e4e"));
 [12,84].forEach(cx=>{el(x,cx,22,8,3,"#d8d8d8");R(x,cx-8,24,16,64,"#060606")});
 for(let X=20;X<76;X++){const on=(X+(ds?Math.round(t/90+r*3):0))%3===0;R(x,X,yp,1,1.6,on?"#ffffff":"#b5b5b5")}
 if(b===3){x.fillStyle="#5f5f5f";x.beginPath();x.moveTo(20,yp+2);x.lineTo(76,yp+2);for(let X=76;X>=20;X-=4)x.lineTo(X,yp+30+hsh(X,5)*12);x.closePath();x.fill();
  for(let i=0;i<9;i++)R(x,(24+hsh(i,6)*48)|0,(yp+6+hsh(i,7)*22+Math.round(sh))|0,2,1,"#f0f0f0");lab(x,"consolidación",24,yp+48,"#ff9d9d")}
 else if(b===0){[44,64,84].forEach((y,i)=>R(x,22,y,52,1,i?"#6a6a6a":"#9a9a9a"));lab(x,"líneas A",56,48)}
 else if(b===1){[30,46,62].forEach(X0=>{const X=Math.round(X0+sh);for(let y=yp+1;y<88;y++)R(x,X,y,2,1,y%3?"#d6d6d6":"#bcbcbc")});lab(x,"líneas B",54,yp+6)}
 else{x.globalAlpha=.75;R(x,Math.round(24+sh),yp+1,48,64,"#cfcfcf");x.globalAlpha=1;lab(x,"B confluentes",40,yp+6,"#202020")}
 if(C.lab!==false){lab(x,"costilla",4,14);lab(x,"pleura",36,yp-7)}}
function usDER(x,C,t){const r=resp(t);x.fillStyle="#4a4a4a";x.beginPath();x.moveTo(96,30);x.quadraticCurveTo(50,40,30,88);x.lineTo(96,88);x.closePath();x.fill();
 x.strokeStyle="#e6e6e6";x.lineWidth=2;x.beginPath();x.moveTo(96,28);x.quadraticCurveTo(48,38,28,88);x.stroke();
 if(C.derr!==false){x.fillStyle="#040404";x.beginPath();x.moveTo(94,27);x.quadraticCurveTo(46,36,26,86);x.lineTo(6,86);x.lineTo(30,30);x.closePath();x.fill();
  x.fillStyle="#6a6a6a";x.beginPath();x.moveTo(18,40);x.quadraticCurveTo(34+r*4,46,44+r*5,60);x.quadraticCurveTo(26,56,14,52);x.closePath();x.fill();
  for(let y=46;y<86;y+=7)R(x,8+(86-y)*.02|0,y,4,3,"#dcdcdc");lab(x,"derrame",40,36,"#9fe8ff");lab(x,"signo de la columna",14,80)}
 else{x.fillStyle="#3a3a3a";x.beginPath();x.moveTo(94,27);x.quadraticCurveTo(46,36,26,86);x.lineTo(6,86);x.lineTo(30,30);x.closePath();x.fill();lab(x,"sin derrame: pulmón (cortina)",4,40)}
 if(C.lab!==false){lab(x,"hígado",66,60);lab(x,"diafragma",44,25)}}
function usFAV(x,C,t){const p=fase(t),q=C.qa||900;R(x,2,6,92,2,"#e0e0e0");R(x,2,8,92,12,"#3a3a3a");
 const d=Math.min(18,(C.d||6)*1.6);R(x,2,22,84,d,"#050505");R(x,2,21,84,1,"#bdbdbd");R(x,2,22+d,84,1,"#bdbdbd");
 R(x,80,22,8,36-22+2,"#050505");R(x,50,56,44,6,"#050505");
 const sp=t/(1600-Math.min(1200,q/2));for(let X=2;X<86;X+=3){const ph=(X/30+sp)%1;const al=X>66&&hsh(X,(t/120|0))>.5;
  R(x,X,23,3,d-2,al?(hsh(X,1+(t/100|0))>.5?"rgba(245,211,58,.75)":"rgba(47,125,225,.75)"):`rgba(224,57,62,${.35+.45*Math.abs(Math.sin(ph*6.28))*(.6+.4*g(p,.15,.1))})`)}
 R(x,81,22+d,6,56-22-d,`rgba(245,211,58,${.4+.4*g(p,.15,.07)})`);R(x,50,56,44,6,`rgba(224,57,62,${.4+.5*g(p,.15,.07)})`);
 gate(x,C);if(C.lab!==false){lab(x,"vena de salida",4,24+d+4);lab(x,"aliasing",62,14,"#f5d33a");lab(x,"arteria",52,64);lab(x,"anastomosis",40,46,"#f5d33a");lab(x,tN(C.d||6,1)+" mm",30,24);lab(x,"← proximal",4,10,"#9fe8ff")}}
function usYUG(x,C,t){const p=fase(t),pr=C.comp?Math.max(0,Math.sin(t/700)):0,tr=C.tromb;
 R(x,2,6,92,2,"#e0e0e0");R(x,2,10,92,12,"#555");
 const ry=Math.max(1,9*(1-(tr?0:pr*.9)));el(x,36,38,13,ry,tr?"#3e3e3e":"#050505");els(x,36,38,13,ry,"#8a8a8a",.8);
 if(tr){for(let i=0;i<20;i++)R(x,(26+hsh(i,8)*20)|0,(32+hsh(i,9)*12)|0,2,1,"#6a6a6a")}
 const rc=6.5+.8*sis(p);el(x,64,46,rc+1.5,rc+1.5,"#d0d0d0");el(x,64,46,rc,rc,"#050505");
 if(C.aguja){const k=(t%4000)/4000,Y=12+k*26;R(x,35,Y,3,2,"#ffffff");R(x,36,Y+2,1,86-Y,"rgba(0,0,0,.6)");if(k>.85)lab(x,"punta en la vena",4,80,P.ok)}
 if(C.lab!==false){lab(x,"VYI",30,26);lab(x,"carótida",56,56);lab(x,"ECM",40,12,"#202020")}}

/* ---------- registro de vistas ---------- */
const PR={pel:{x:37,y:31,a:-146,m:"paraesternal izq. · marca → hombro der."},pec:{x:37,y:31,a:-50,m:"paraesternal izq. · marca → hombro izq."},
 a4c:{x:45,y:43,a:0,m:"ápex · marca → izq. paciente"},sub:{x:32,y:46,a:0,m:"subxifoideo · marca → izq. paciente"},
 vci:{x:30,y:48,a:-90,m:"subxifoideo · marca → cabeza"},hig:{x:13,y:49,a:-80,m:"intercostal der. · marca → cabeza"},
 rin:{x:13,y:59,a:-90,m:"flanco der. · marca → cabeza"},inj:{x:21,y:76,a:-120,m:"fosa ilíaca der. · eje mayor"},vej:{x:32,y:84,a:180,m:"suprapúbico · marca → der. paciente"},
 pul:{x:22,y:28,a:-90,m:"anterior · marca → cabeza"},der:{x:11,y:44,a:-90,m:"base lateral · marca → cabeza"},
 fav:{x:30,y:40,a:180,m:"lineal longitudinal · marca → proximal"},yug:{x:31,y:50,a:180,m:"lineal transversal · marca → der. paciente"}};
const VIS={pel:{f:"sector",der:1,org:"cor",tit:"PARAESTERNAL EJE LARGO",dib:usPEL,pr:PR.pel},
 pec:{f:"sector",der:1,org:"cor",tit:"PARAESTERNAL EJE CORTO",dib:usPEC,pr:PR.pec},
 a4c:{f:"sector",der:1,org:"cor",tit:"APICAL 4 CÁMARAS",dib:usA4C,pr:PR.a4c},
 sub:{f:"sector",der:1,org:"cor hig",tit:"SUBCOSTAL 4 CÁMARAS",dib:usSUB,pr:PR.sub},
 vci:{f:"sector",der:0,org:"vci hig",tit:"VCI EJE LARGO",dib:usVCI,pr:PR.vci},
 hig:{f:"convexo",der:0,org:"hig",tit:"HÍGADO: PORTA Y HEPÁTICAS",dib:usHIG,pr:PR.hig},
 rin:{f:"convexo",der:0,org:"rin hig",tit:"RIÑÓN DERECHO (CORONAL)",dib:usRIN,pr:PR.rin},
 inj:{f:"convexo",der:0,org:"inj vej",tit:"INJERTO RENAL",dib:(x,C,t)=>usRIN(x,Object.assign({inj:1},C),t),pr:PR.inj},
 vej:{f:"convexo",der:0,org:"vej",tit:"VEJIGA",dib:usVEJ,pr:PR.vej},
 pul:{f:"lineal",der:0,org:"pul",tit:"PULMÓN ANTERIOR",dib:usPUL,pr:PR.pul},
 der:{f:"convexo",der:0,org:"pul hig",tit:"BASE PULMONAR DERECHA",dib:usDER,pr:PR.der},
 fav:{f:"lineal",der:0,izq:brazo,tit:"FAV (LONGITUDINAL)",dib:usFAV,pr:PR.fav},
 yug:{f:"lineal",der:0,izq:cuello,tit:"YUGULAR DERECHA (TRANSVERSAL)",dib:usYUG,pr:PR.yug}};

/* ---------- Doppler espectral y modo M (barrido que se dibuja en vivo) ---------- */
const ecg=p=>p<.02?p/.02:p<.04?1-(p-.02)/.02*1.3:p<.06?-.3+(p-.04)/.02*.3:.3*g(p,.3,.05)+.15*g(p,.9,.025);
const ONDA={
 hep:(tc,C)=>{const p=fase(tc),k=C.g||0,r=1+.1*resp(tc);const S=[-.85,-.4,.45][k],D=[-.5,-.8,-.8][k],A=[.28,.3,.4][k];return(A*g(p,.9,.035)+S*g(p,.22,.08)+.12*g(p,.43,.03)+D*g(p,.6,.07))*r},
 porta:(tc,C)=>{const p=fase(tc),pul=C.pul==null?.15:C.pul;return .62*(1-pul*g(p,.32,.13))},
 renal:(tc,C)=>{const p=fase(tc),k=C.g||0,art=.24+.48*g(p,.14,.05)+.12*Math.max(0,1-((p+1-.14)%1)/.86);
  const ven=k===0?-(.3+.05*Math.sin(2*Math.PI*p)):k===1?-(.42*g(p,.3,.08)+.42*g(p,.65,.08)):-.55*g(p,.66,.09);return[art,ven]},
 mitral:(tc,C)=>{const p=fase(tc),E=(C.E||80)/120,A=(C.A||60)/120,w=C.rest?.034:C.rel?.075:.06,rv=C.tap?1-.32*Math.max(0,resp(tc)):1;return E*rv*g(p,.53,w)+A*g(p,.88,.04)},
 tdi:(tc,C)=>{const p=fase(tc),e=(C.e||10)/18,a=(C.a||8)/18,s=(C.s||8)/18;return s*g(p,.2,.06)-e*g(p,.53,.05)-a*g(p,.88,.04)},
 tsvi:(tc,C)=>{const p=fase(tc),v=(C.vti||20)/32,q=(p-.05)/.3;return q>0&&q<1?-v*Math.sin(Math.PI*Math.pow(q,.8)):0},
 it:(tc,C)=>{const p=fase(tc),v=(C.vtr||2.6)/5,q=(p-.06)/.38;return q>0&&q<1?-v*Math.sin(Math.PI*q):0},
 fav:(tc,C)=>{const p=fase(tc),k=(C.qa||900)/2500;return .25+.35*k+.35*g(p,.15,.06)}};
const BASE={hep:.42,porta:.7,renal:.5,mitral:.82,tdi:.4,tsvi:.12,it:.1,fav:.85};
function espectro(x,X,Y,W,H,b,fn,t,o){o=o||{};R(x,X,Y,W,H,"#000");const eh=o.ecg?6:0,by=Y+Math.round((H-eh)*b),up=by-Y-2,dn=Y+H-eh-by-2,dt=o.dt||20,sw=Math.floor(t/dt)%W;
 for(let i=0;i<W;i++){if(i>sw&&i<=sw+3)continue;const age=i<=sw?sw-i:sw-i+W,tc=t-age*dt,v=fn(tc),vv=Array.isArray(v)?v:[v>0?v:0,v<0?v:0];
  const a=Math.round(tCl(vv[0],0,1)*up),bb=Math.round(tCl(-vv[1],0,1)*dn);
  if(a>0){R(x,X+i,by-a,1,a,"#77838c");R(x,X+i,by-a,1,1,"#ffffff")}
  if(bb>0){R(x,X+i,by+1,1,bb,"#77838c");R(x,X+i,by+bb,1,1,"#ffffff")}
  if(o.ecg)R(x,X+i,Y+H-2-Math.round(ecg(fase(tc))*4),1,1,P.ok)}
 R(x,X,by,W,1,"#4fa3d1")}
function modoM(x,X,Y,W,H,fn,t,dt){R(x,X,Y,W,H,"#000");const sw=Math.floor(t/dt)%W;
 for(let i=0;i<W;i++){if(i>sw&&i<=sw+3)continue;const age=i<=sw?sw-i:sw-i+W,tc=t-age*dt;
  for(const s of fn(tc,Math.floor(tc/dt))){const y0=Y+Math.round(s[0]*H),y1=Y+Math.round(s[1]*H);R(x,X+i,y0,1,Math.max(1,y1-y0),s[2])}}}
const smo=p=>p<.36?(1-Math.cos(Math.PI*p/.36))/2:p<.6?(1+Math.cos(Math.PI*(p-.36)/.24))/2:0;
const MM={
 tapse:(tc,C)=>{const y=.72-(C.tapse||20)/90*smo(fase(tc));return[[0,.07,"#8a8a8a"],[.07,.1,"#4a4a4a"],[y-.035,y+.035,"#e6e6e6"],[y+.035,y+.14,"#4e4e4e"],[.9,.93,"#6a6a6a"]]},
 epss:(tc,C)=>{const p=fase(tc),s=sis(p),ys=.3+.03*s,o=Math.min(1,g(p,.53,.06)+.65*g(p,.87,.04)),lim=.37+(C.epss||5)/70,y=.74-o*(.74-lim);
  return[[.04,.08,"#8a8a8a"],[ys,ys+.07,"#9a9a9a"],[y-.02,y+.02,"#f0f0f0"],[.78+o*.06,.8+o*.06,"#bdbdbd"],[.88-.04*s,.96,"#8a8a8a"]]},
 vci:(tc,C)=>{const ins=Math.max(0,resp(tc)),dmx=C.dmax||2,dmn=C.dmin==null?dmx*.5:C.dmin,d=(C.vm?dmn+(dmx-dmn)*ins:dmx-(dmx-dmn)*ins)*.11;
  return[[0,.5-d/2-.02,"#4a4a4a"],[.5-d/2-.02,.5-d/2,"#a0a0a0"],[.5+d/2,.5+d/2+.02,"#a0a0a0"],[.5+d/2+.02,1,"#4a4a4a"]]},
 pul:(tc,C,k)=>{const L=[[0,.04,"#555"],[.1,.12,"#666"],[.2,.22,"#666"],[.3,.32,"#f0f0f0"]];
  if(C.desl!==false){for(let j=0;j<14;j++){const y=.34+hsh(k,j)*.64;L.push([y,y+.015,j%2?"#8a8a8a":"#5a5a5a"])}}else{[.42,.5,.58,.66,.74,.82,.9].forEach(y=>L.push([y,y+.012,"#8a8a8a"]))}return L}};

/* ---------- escena completa: cuerpo + transductor + pantalla (o Doppler/modo M) ---------- */
function mini(x,v,C,t){const V=VIS[v];x.save();x.translate(64,4);x.scale(.42,.42);x.translate(-64,-4);marco(x,V.f,t,y=>V.dib(y,Object.assign({lab:false},C),t),V.der);x.restore()}
function esc(x,C,t){const V=VIS[C.v];let pr=C.pr||V.pr;
 if(C.giro){const k=Math.min(1,((t%3200)/3200)*1.6),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;pr=Object.assign({},pr,{a:C.giro[0]+(C.giro[1]-C.giro[0])*e})}
 pixeliza(x,0,0,63,96,o=>(V.izq||torso)(o,pr,V.org,t));
 if(C.m==="dop"){mini(x,C.v,C,t);const T=C.dop;espectro(x,64,44,96,50,C.base==null?BASE[T]:C.base,tc=>ONDA[T](tc,C),t,{ecg:T!=="fav",dt:C.dt||20});
  (C.txt||[]).forEach((s,i)=>tx(x,s,106,5+i*8,i?"#d8f3ff":"#9fe8ff",5));if(C.marca)C.marca(x,t)}
 else if(C.m==="mm"){mini(x,C.v,Object.assign({cur:1},C),t);const dt=C.mm==="vci"?45:C.mm==="pul"?30:14;modoM(x,64,44,96,50,(tc,k)=>MM[C.mm](tc,C,k),t,dt);
  (C.txt||[]).forEach((s,i)=>tx(x,s,106,5+i*8,i?"#d8f3ff":"#9fe8ff",5));if(C.marca)C.marca(x,t)}
 else{marco(x,V.f,t,y=>V.dib(y,C,t),V.der);R(x,64,89,96,7,"rgba(6,18,31,.8)");pTxt(x,C.tit||V.tit,66,90,"#9fe8ff",5,{max:92})}
 if(C.nota){R(x,64,0,96,8,"#501010");pTxt(x,C.nota,66,1,"#ffd0d0",5,{max:92})}}
const pinta=C=>(x,f)=>{try{esc(x,C,f*110)}catch(e){err(e)}};
const L=(t,C)=>({t,dib:pinta(C)});
const marcaTapse=mm=>(x)=>{const y1=44+Math.round(.72*50),y0=44+Math.round((.72-mm/90)*50);lnd(x,[64,y0],[160,y0],"#f5d33a");lnd(x,[64,y1],[160,y1],"#f5d33a");lab(x,"TAPSE "+tN(mm,0)+" mm",120,y0+2)};
const marcaEpss=mm=>(x)=>{const ys=44+Math.round(.37*50),ym=44+Math.round((.37+mm/70)*50);lnd(x,[64,ys],[160,ys],"#f5d33a");lnd(x,[64,ym],[160,ym],"#f5d33a");lab(x,"EPSS "+tN(mm,0)+" mm",112,ym+3)};

/* =============== LÁMINAS =============== */
const LV_PEL=[
 L("Transductor sectorial a la izquierda del esternón, 3.er–4.º espacio intercostal. Marcador hacia el hombro derecho. Decúbito lateral izquierdo: acerca el corazón a la pared.",{v:"pel"}),
 L("De arriba abajo: pared y cavidad del VD, septum, VI y pared posterior. A la derecha: raíz aórtica, válvula mitral y AI. La aorta descendente, en corte, sirve de referencia.",{v:"pel"}),
 L("El derrame pericárdico pasa por DELANTE de la aorta descendente; el pleural, por detrás. Grasa epicárdica anterior aislada no es derrame. Un corte oblicuo acorta el VI y engaña.",{v:"pel",derr:2,nota:"derrame: delante de Ao desc."})];
const LV_PEC=[
 L("Desde el eje largo, gira el transductor 90° en sentido horario: el marcador pasa al hombro izquierdo. Inclina de la base a la punta: mitral, papilares, ápex.",{v:"pec",giro:[-146,-50]}),
 L("A nivel de papilares el VI es una dona que se engrosa y cierra de forma concéntrica. El VD es una media luna a la izquierda de la pantalla. Ideal para FEVI visual.",{v:"pec"}),
 L("Si el VD tiene presión o volumen alto, empuja el septum: el VI toma forma de D. Cuidado: un corte oblicuo hace ver el VI ovalado y simula la D.",{v:"pec",vd:1.6,dsig:2,nota:"septum aplanado: VI en D"})];
const LV_A4C=[
 L("En el ápex (choque de la punta, 5.º espacio, línea medioclavicular o axilar anterior). Marcador hacia la izquierda del paciente; el haz apunta al hombro derecho.",{v:"a4c"}),
 L("VI a la derecha de la pantalla, VD a la izquierda, aurículas abajo. El VD normal mide menos de 2/3 del VI y el ápex es del VI. Aquí se miden TAPSE, E/A y e′.",{v:"a4c"}),
 L("Error frecuente: el ápex falso (acortamiento) hace ver un VI redondo y un VD grande. Baja un espacio y lateraliza. Alinea el Doppler con el flujo: más de 20° subestima.",{v:"a4c",vd:1.4,nota:"¿VD grande o corte acortado?"})];
const LV_SUB=[
 L("Bajo el xifoides, transductor casi plano sobre el abdomen, marcador a la izquierda del paciente. Rodillas flexionadas. Usa el hígado como ventana acústica.",{v:"sub"}),
 L("Hígado arriba, VD pegado al hígado, septum, VI y aurículas. Es la mejor vista para derrame y taponamiento, y a menudo la única en ventilación mecánica o EPOC.",{v:"sub"}),
 L("No midas el VD aquí: el corte lo alarga. La ascitis o la grasa pueden simular derrame; el derrame rodea al corazón dentro del pericardio brillante.",{v:"sub",derr:2,nota:"derrame: entre hígado y VD"})];
const LV_VCI=[
 L("Desde la subcostal, gira 90° antihorario: marcador hacia la cabeza, un poco a la derecha de la línea media. Sigue la VCI hasta que entra a la AD.",{v:"vci",giro:[0,-90]}),
 L("Tubo negro que atraviesa el hígado y recibe a las venas hepáticas. Mide 1–2 cm antes de la AD, perpendicular al eje del vaso, en espiración e inspiración.",{v:"vci",dmax:2,dmin:1}),
 L("Errores: confundir la aorta (pared gruesa, pulsátil, no recibe hepáticas) y medir un corte tangencial: el desplazamiento lateral simula colapso. Confirma en eje corto.",{v:"vci",dmax:2.2,dmin:.6,nota:"¿colapso o salió del plano?"})];
const LM_TAPSE=[
 L("TAPSE: apical 4 cámaras centrado en el VD. Cursor de modo M sobre el anillo tricuspídeo lateral, alineado con su movimiento hacia el ápex.",{v:"a4c",cur:1,tapse:22}),
 L("El VD se contrae sobre todo a lo largo: el anillo baja hacia la punta. La excursión entre valle y pico es el TAPSE. ASE 2025: <17 mm es anormal (13–17 leve, menos es moderada o grave).",{v:"a4c",m:"mm",mm:"tapse",tapse:22,txt:["MODO M","anillo","tricuspídeo"],marca:marcaTapse(22)}),
 L("TAPSE bajo (12 mm): VD que no se acorta. Depende del ángulo y de la carga y mide un solo segmento; tras cirugía cardiaca baja aunque la función global esté bien.",{v:"a4c",m:"mm",mm:"tapse",tapse:12,txt:["TAPSE BAJO","12 mm"],marca:marcaTapse(12)}),
 L("S′ tricuspídeo: Doppler tisular pulsado en el anillo lateral. La onda S′ (sistólica, arriba) es la velocidad de acortamiento. Normal ≥9.5 cm/s.",{v:"a4c",m:"dop",dop:"tdi",gate:[24,60],s:12,e:12,a:10,txt:["DOPPLER TISULAR","anillo tric.","S′ 12 cm/s"]})];
const LM_FEVI=[
 L("FEVI visual: mira cómo se engrosan las paredes y se cierra la cavidad en varias vistas. Clasifica: hiperdinámica, normal, reducida o muy reducida.",{v:"pec",ef:.65}),
 L("FEVI muy reducida: la dona casi no cambia de tamaño y las paredes no se engrosan. Compara siempre en dos vistas antes de concluir.",{v:"pec",ef:.15,nota:"FEVI muy reducida"}),
 L("EPSS: modo M en eje largo a la punta de la mitral; distancia mínima entre la valva anterior (punto E) y el septum. >7 mm: sensible para FEVI ≤30 %, pero poco específico.",{v:"pel",m:"mm",mm:"epss",epss:4,txt:["EPSS","normal","4 mm"],marca:marcaEpss(4)}),
 L("Con buen gasto, el llenado abre la mitral hasta casi tocar el septum. Si el VI está dilatado y débil, la valva se queda lejos (EPSS 16 mm). Falla en insuficiencia aórtica y estenosis mitral.",{v:"pel",m:"mm",mm:"epss",epss:16,ef:.2,txt:["EPSS","alto","16 mm"],marca:marcaEpss(16)})];
const LM_VCI=[
 L("Respiración espontánea: colapsabilidad = (máx − mín)/máx. VCI ≤2.1 cm que colapsa >50% → PAD ≈3 mmHg; >2.1 cm con colapso <50% → ≈15; intermedio → 8 (ASE).",{v:"vci",m:"mm",mm:"vci",dmax:1.8,dmin:.7,txt:["MODO M VCI","espontánea","colapsa 61 %"]}),
 L("Ventilación mecánica pasiva (sin esfuerzo, VT ≥8 mL/kg, ritmo sinusal): la VCI se DISTIENDE en inspiración. Distensibilidad = (máx − mín)/mín >18% sugiere respuesta a volumen.",{v:"vci",m:"mm",mm:"vci",vm:1,dmax:2,dmin:1.6,txt:["MODO M VCI","ventilación","distiende 25 %"]}),
 L("Limitaciones: presión intraabdominal alta aplasta la VCI (falsa VCI pequeña); VD dilatado, insuficiencia tricuspídea o PEEP la dilatan sin hipervolemia; el esfuerzo inspiratorio la colapsa.",{v:"vci",dmax:2.6,dmin:2.5,nota:"VCI plétora: ¿volumen o VD?"})];
const LM_DIAS=[
 L("Flujo mitral: Doppler pulsado en la punta de las valvas, apical 4. Onda E = llenado temprano; A = contracción auricular. Adulto normal: E/A 0.8–2.",{v:"a4c",m:"dop",dop:"mitral",gate:[61,56],E:80,A:55,txt:["FLUJO MITRAL","normal","E/A 1.5"]}),
 L("Relajación alterada (grado I): E pequeña y A grande, E/A ≤0.8, desaceleración lenta. Común con edad, HTA, diabetes y ERC. La presión de la AI suele ser normal.",{v:"a4c",m:"dop",dop:"mitral",gate:[61,56],E:50,A:85,rel:1,txt:["RELAJACIÓN","ALTERADA","E/A 0.6"]}),
 L("Restrictivo (grado III): E alta y picuda, A pequeña, E/A ≥2, desaceleración corta. Presión de llenado alta. El pseudonormal se parece al normal: lo desenmascaran e′ y E/e′.",{v:"a4c",m:"dop",dop:"mitral",gate:[61,56],E:110,A:40,rest:1,txt:["RESTRICTIVO","E/A 2.8"]}),
 L("e′ con Doppler tisular en el anillo mitral (septal y lateral): velocidad de relajación. Si es baja, el VI se relaja mal. E/e′ promedio >14 sugiere presión de llenado elevada.",{v:"a4c",m:"dop",dop:"tdi",gate:[71,60],s:8,e:6,a:9,txt:["TDI MITRAL","lateral","e′ 6 cm/s"]}),
 L("Ley anterior, ASE 2016 (FEVI normal): e′ septal <7 o lateral <10, E/e′ >14, IT >2.8 m/s y AI >34 mL/m². Más de la mitad = disfunción; la mitad = indeterminado.",{v:"a4c",m:"dop",dop:"it",gate:[36,64],vtr:3.1,txt:["IT (CONTINUO)","3.1 m/s"]}),
 L("ASE 2025, paso 1: e′ (septal ≤6, lateral ≤7), E/e′ >14 e IT ≥2.8 m/s. 3/3 concordantes deciden. Si discrepan, paso 2: strain de AI ≤18 %, S/D ≤0.67 o AI >34 mL/m²; uno anormal = presión alta.",{v:"a4c",m:"dop",dop:"mitral",gate:[61,56],E:90,A:60,txt:["ASE 2025","2 pasos"]})];
const LM_VTI=[
 L("Diámetro del TSVI en eje largo, en mesosístole, 0.5–1 cm antes de la válvula aórtica. Área = π × (d/2)². Un error de 1 mm cambia el área ≈10%.",{v:"pel",nota:"TSVI: junto a la v. aórtica"}),
 L("Apical 5 cámaras: Doppler pulsado en el TSVI bajo la válvula. Traza la envolvente: el VTI es la distancia que recorre la sangre en un latido. Normal ≈18–22 cm.",{v:"a4c",m:"dop",dop:"tsvi",gate:[54,42],vti:20,txt:["VTI TSVI","20 cm","normal"]}),
 L("VTI <18 cm sugiere volumen sistólico bajo; muy bajo si <14. GC = área × VTI × FC. El área del TSVI no cambia: el VTI solo ya sigue al volumen sistólico.",{v:"a4c",m:"dop",dop:"tsvi",gate:[54,42],vti:11,txt:["VTI TSVI","11 cm","gasto bajo"]}),
 L("Elevación pasiva de piernas: de semifowler a tronco plano y piernas a 45°; moviliza 150–300 mL. Mide el VTI antes y al minuto. Aumento ≥10 % = respondedor (Monnet 2016).",{v:"a4c",m:"dop",dop:"tsvi",gate:[54,42],vti:19,txt:["EPP","VTI 16 → 19","+19 %"]}),
 L("Responder no obliga a dar líquido: pregúntate también si lo tolera (líneas B, VExUS, oxigenación). Muchos sanos responden a volumen sin necesitarlo.",{v:"pul",b:1})];
const LM_DERR=[
 L("Derrame: espacio anecoico entre las hojas del pericardio. Pequeño <1 cm, moderado 1–2 cm, grande >2 cm (en diástole). Lo que mata es la velocidad de acumulación.",{v:"sub",derr:2}),
 L("Taponamiento: la presión pericárdica vence a las cavidades derechas. Colapso sistólico de la AD (>1/3 del ciclo) y diastólico del VD; VCI plétora sin colapso.",{v:"sub",derr:3,tap:1,nota:"colapso diastólico del VD"}),
 L("Interdependencia: en inspiración entra más sangre a la derecha y el septum invade al VI. E mitral que cae >25 % (tricuspídeo >60 %) apoya taponamiento, pero no basta solo.",{v:"a4c",m:"dop",dop:"mitral",gate:[61,56],E:90,A:50,tap:1,dt:40,txt:["E MITRAL","varía >25 %","con la respiración"]})];
const LM_VD=[
 L("Apical 4: el VD normal mide ≤2/3 del VI. VD/VI ≥1 = dilatación importante y, en TEP, criterio de disfunción del VD. En TEP agudo el VD se dilata sin hipertrofiarse.",{v:"a4c",vd:1.8,tapse:11,nota:"VD/VI > 1"}),
 L("Signo de McConnell: pared libre del VD acinética y ápex que se mueve. Sugiere TEP agudo, pero también aparece en infarto del VD: no confirma ni descarta solo.",{v:"a4c",vd:1.7,mc:1,tapse:10,nota:"McConnell: pared libre quieta"}),
 L("Septum en D (eje corto): aplanado solo en diástole = sobrecarga de volumen del VD; en sístole y diástole = sobrecarga de presión. Estima la PSAP con la IT.",{v:"pec",vd:1.7,dsig:2,ef:.55}),
 L("PSAP = 4 × V² de la insuficiencia tricuspídea + PAD estimada por la VCI. IT >2.8 m/s hace probable la hipertensión pulmonar; >3.4 la hace muy probable.",{v:"a4c",m:"dop",dop:"it",gate:[36,64],vtr:3.6,txt:["IT 3.6 m/s","4V² = 52","+PAD 15 → 67"]})];
const LP=[
 L("Transductor convexo o lineal perpendicular a las costillas, marcador a la cabeza. Busca el signo del murciélago: dos costillas con sombra y, entre ellas, la pleura brillante.",{v:"pul",b:0}),
 L("Deslizamiento: la pleura visceral se desliza sobre la parietal con la respiración. Modo M: signo de la playa (arena bajo la pleura).",{v:"pul",m:"mm",mm:"pul",txt:["MODO M","signo de","la playa"]}),
 L("Sin deslizamiento: código de barras (líneas horizontales en todo el modo M). Piensa en neumotórax, intubación selectiva o adherencias. El punto pulmonar confirma neumotórax.",{v:"pul",m:"mm",mm:"pul",desl:false,txt:["MODO M","código","de barras"]}),
 L("Líneas A: reverberaciones horizontales de la pleura a distancias iguales. Con deslizamiento = pulmón aireado. Perfil A en disnea: EPOC, asma o TEP.",{v:"pul",b:0}),
 L("Líneas B: artefactos verticales desde la pleura hasta el fondo; borran las A y se mueven con el deslizamiento. ≥3 por espacio = zona positiva (síndrome intersticial).",{v:"pul",b:1}),
 L("B confluentes (pantalla blanca): edema más grave. Puntuación por zona: 0 líneas A, 1 ≥3 B separadas, 2 B confluentes, 3 consolidación.",{v:"pul",b:2}),
 L("8 zonas (Volpicelli): anterior y lateral, superior e inferior, de cada lado. ≥2 zonas positivas por lado = síndrome intersticial difuso: edema si la clínica cuadra.",{v:"pul",b:1,pr:{x:53,y:42,a:-90,m:"lateral izq. inferior"}}),
 L("LUS de 12 zonas: anterior, lateral y posterior, superior e inferior, de cada lado. Cada una de 0 a 3; total 0–36. Útil para seguir la congestión día a día.",{v:"pul",b:2,pr:{x:10,y:38,a:-90,m:"posterolateral der."}}),
 L("Derrame pleural: espacio anecoico sobre el diafragma; el signo de la columna (vértebras visibles por encima del diafragma) lo confirma. Pulmón colapsado flota dentro.",{v:"der"}),
 L("Consolidación: pulmón con aspecto de hígado y broncograma aéreo. Si los puntos brillantes se mueven con la respiración (dinámico), favorece neumonía sobre atelectasia.",{v:"pul",b:3}),
 L("BLUE: sin deslizamiento → busca punto pulmonar. B bilaterales → edema. Perfil A + TVP → TEP. Perfil A sin TVP: con consolidación posterolateral, neumonía; sin ella, EPOC o asma.",{v:"pul",b:0}),
 L("En hemodiálisis las B aparecen antes que el edema. LUST (2021): con >15 B en 28 sitios se intensificaba la UF; alivió la congestión, pero no redujo muerte, infarto ni IC descompensada.",{v:"pul",b:1})];
const LX=[
 L("Paso 1: VCI. Si mide <2 cm, VExUS 0: sin congestión venosa significativa por este método. Si mide ≥2 cm, sigue con el Doppler de tres venas.",{v:"vci",dmax:2.5,dmin:2.3}),
 L("Venas hepáticas, a 2–3 cm de la VCI, con ECG. Normal: S mayor que D, ambas bajo la línea (hacia el corazón), con pequeñas ondas retrógradas A y V.",{v:"hig",m:"dop",dop:"hep",g:0,gate:[38,20],txt:["V. HEPÁTICA","normal","S > D"]}),
 L("Congestión leve: la S se hace menor que la D. La AD llena frena el flujo sistólico. Ojo: fibrilación auricular e insuficiencia tricuspídea también achican la S.",{v:"hig",m:"dop",dop:"hep",g:1,gate:[38,20],txt:["V. HEPÁTICA","leve","S < D"]}),
 L("Congestión grave: la S se invierte (sobre la línea). Típico de PAD muy alta o insuficiencia tricuspídea grave. Solo queda la D anterógrada.",{v:"hig",m:"dop",dop:"hep",g:2,gate:[38,20],txt:["V. HEPÁTICA","grave","S invertida"]}),
 L("Porta (intercostal lateral derecho, en el hilio). Normal: flujo continuo hacia el hígado, casi plano. Pulsatilidad = (Vmáx − Vmín)/Vmáx <30%.",{v:"hig",m:"dop",dop:"porta",pul:.12,gate:[52,46],txt:["PORTA","normal","pulsatil. 12 %"]}),
 L("Pulsatilidad 30–49%: leve. La presión de la AD cruza los sinusoides. Ojo: en jóvenes delgados sanos puede haber algo de pulsatilidad sin congestión.",{v:"hig",m:"dop",dop:"porta",pul:.4,gate:[52,46],txt:["PORTA","leve","pulsatil. 40 %"]}),
 L("Pulsatilidad ≥50%: grave; puede tocar la línea o invertirse. En cirrosis la porta puede no pulsar pese a congestión (sinusoides rígidos): falso negativo.",{v:"hig",m:"dop",dop:"porta",pul:.85,gate:[52,46],txt:["PORTA","grave","pulsatil. 85 %"]}),
 L("Intrarrenal: Doppler de interlobares, arteria arriba y vena abajo en la misma ventana. Normal: flujo venoso continuo con poca ondulación.",{v:"rin",m:"dop",dop:"renal",g:0,col:1,gate:[40,46],txt:["INTRARRENAL","continuo"]}),
 L("Leve: flujo venoso discontinuo con componentes S y D (bifásico). La congestión del intersticio renal comprime las venas en sístole.",{v:"rin",m:"dop",dop:"renal",g:1,col:1,gate:[40,46],txt:["INTRARRENAL","bifásico"]}),
 L("Grave: solo queda la D (monofásico). Se asocia a LRA y a menor respuesta al diurético (índice de estasis venosa renal).",{v:"rin",m:"dop",dop:"renal",g:2,col:1,gate:[40,46],txt:["INTRARRENAL","monofásico"]}),
 L("Grados: 0 = VCI <2 cm. 1 = VCI ≥2 cm con patrones normales o leves. 2 = un patrón grave. 3 = dos o más graves. El grado 3 predijo LRA tras cirugía cardiaca.",{v:"hig",m:"dop",dop:"porta",pul:.7,gate:[52,46],txt:["VExUS 3","congestión","grave"]}),
 L("VExUS mide congestión, no respuesta a líquidos. En LRA grave de UCI no predijo MAKE30 pero sí mortalidad (2024). Úsalo para frenar líquido y descongestionar, y repítelo.",{v:"rin",m:"dop",dop:"renal",g:1,col:1,gate:[40,46],txt:["repite tras","descongestionar"]})];
const LR=[
 L("Riñón: convexo en el flanco, línea axilar media o posterior, marcador a la cabeza (coronal). Ventana: hígado a la derecha, bazo a la izquierda; pide inspiración profunda.",{v:"rin",L:11}),
 L("Eje mayor normal 10–12 cm. <9 cm con corteza delgada sugiere daño crónico. Riñones grandes con ERC: diabetes, amiloidosis, VIH o poliquistosis.",{v:"rin",L:8.4,eco:1,nota:"pequeño y ecogénico"}),
 L("Corteza normal: igual o menos ecogénica que el hígado. Más brillante que el hígado = enfermedad del parénquima (inespecífica). El seno central brilla por la grasa.",{v:"rin",L:10.5,eco:1}),
 L("Hidronefrosis grado I (leve): pelvis dilatada, cálices normales. Puede verse con vejiga llena o diuresis alta: repite tras vaciar.",{v:"rin",hn:1}),
 L("Grado II (moderada): pelvis y cálices dilatados, papilas y corteza conservadas.",{v:"rin",hn:2}),
 L("Grado III (grave): cálices en balón y corteza adelgazada. La obstrucción aguda puede no dilatar en las primeras horas ni con hipovolemia.",{v:"rin",hn:3}),
 L("Vejiga: suprapúbica, transversal (ancho y AP) y sagital (largo). Volumen = 0.52 × L × A × AP. Residuo >100–150 mL sugiere retención: una sonda puede resolver la LRA.",{v:"vej",vol:420}),
 L("Índice de resistencia = (VSM − VDF)/VSM en arterias interlobares. Normal <0.70. Sube con la edad, la rigidez arterial, la obstrucción y la congestión: es inespecífico.",{v:"rin",col:1,m:"dop",dop:"renal",g:0,gate:[40,46],txt:["IR","(45 − 13)/45","0.71"]}),
 L("Injerto: fosa ilíaca, superficial y nítido. Busca hidronefrosis, colecciones y flujo arterial y venoso. IR ≥0.80 tardío predice peor evolución, más por el receptor que por rechazo.",{v:"inj",hn:2,lin:1,L:11.5})];
const LA=[
 L("FAV: transductor lineal, mucho gel y poca presión para no colapsar la vena. Recorre arteria, anastomosis y vena de salida buscando estenosis (aliasing, salto de velocidad).",{v:"fav",d:6,qa:900}),
 L("Qa en la arteria braquial = VMPT × área × 60. KDOQI 2019: a las 4–6 semanas, vena ≥4–5 mm y flujo ≥400–500 mL/min. Ley anterior: regla de los 6.",{v:"fav",m:"dop",dop:"fav",gate:[62,58],qa:900,txt:["ARTERIA","diástole alta","baja resistencia"]}),
 L("Alto flujo (KDOQI 2019, umbral no validado): Qa 1–1.5 L/min o Qa/GC >20 %; >2 L/min o >30 % pesa más. Si al ocluir la FAV baja la FC (Nicoladoni-Branham), la fístula pesa en la hemodinamia.",{v:"fav",d:9,qa:2400,nota:"Qa 2.4 L/min: alto flujo"}),
 L("Catéter yugular: lineal transversal en el triángulo de Sedillot. Carótida: redonda, pulsátil, no colapsa. Yugular: lateral, ovalada, colapsa al comprimir.",{v:"yug",comp:1}),
 L("Eje corto con la punta de la aguja siempre a la vista. Confirma la guía dentro de la vena en eje largo antes de dilatar.",{v:"yug",aguja:1}),
 L("Antes de puncionar busca trombosis: la vena no colapsa y tiene material ecogénico. Cambia de sitio. La yugular distendida que no colapsa también sugiere PAD alta.",{v:"yug",tromb:1,comp:1,nota:"no colapsa: trombosis"})];

/* =============== CALCULADORAS =============== */
const ok=(c,a,b)=>c?a:b;
const pant=fn=>({pantalla:(x,v)=>W2(x,y=>fn(y,v,Date.now())),anima:(x,v,t)=>W2(x,y=>fn(y,v,t))});
const nv=x=>x!=null&&x!==""&&isFinite(x);
const C_GC=Object.assign({id:"pocus_gc",titulo:"Gasto cardiaco por VTI",
 intro:"Mide el TSVI una vez (eje largo) y el VTI en apical 5 cámaras. El VTI solo ya sigue al volumen sistólico.",
 campos:[{k:"d",lab:"Diámetro del TSVI",u:"cm",v:2},{k:"vti",lab:"VTI del TSVI",u:"cm",v:20},{k:"fc",lab:"FC",u:"lpm",v:80},{k:"peso",lab:"Peso",u:"kg",v:70},{k:"talla",lab:"Talla",u:"cm",v:170}],
 calc:v=>{const a=Math.PI*Math.pow(v.d/2,2),vs=a*v.vti,gc=vs*v.fc/1000,sc=Math.sqrt(v.peso*v.talla/3600),ic=gc/sc;
  return[{lab:"Área del TSVI",val:a,u:"cm²",d:2},{lab:"Volumen sistólico",val:vs,u:"mL",d:0,nivel:ok(vs>=50&&vs<=110,"ok","warn")},
   {lab:"Gasto cardiaco",val:gc,u:"L/min",d:1,nivel:ok(gc>=4&&gc<=8,"ok",gc<4?"bad":"warn")},
   {lab:"Índice cardiaco",val:ic,u:"L/min/m²",d:1,nivel:ic<2.2?"bad":ic<=4?"ok":"warn"},
   {lab:"VTI",val:v.vti<14?"muy bajo: gasto bajo":v.vti<18?"bajo":v.vti<=22?"normal":"alto: hiperdinámico",nivel:v.vti<14?"bad":v.vti<18||v.vti>22?"warn":"ok",nota:"Normal ≈18–22 cm; <18 cm sugiere volumen sistólico bajo. Corte de protocolos, no de guía."}]},
 formula:"Área = π × (d/2)²<br>VS = área × VTI<br>GC = VS × FC / 1000<br>IC = GC / SC (Mosteller)",
 ref:"Mercadal et al., Ultrasound J 2022;14:36 (algoritmo por VTI); Argaiz et al., Kidney360 2021;2:1326"},
 pant((x,v,t)=>esc(x,{v:"a4c",m:"dop",dop:"tsvi",gate:[54,42],vti:v.vti||20,txt:["VTI "+tN(v.vti,0)+" cm","GC "+tN(Math.PI*Math.pow((v.d||2)/2,2)*(v.vti||0)*(v.fc||0)/1000,1)+" L/min"]},t)));
const C_EPP=Object.assign({id:"pocus_epp",titulo:"Elevación pasiva de piernas (ΔVTI)",
 intro:"VTI basal en semifowler; luego tronco plano y piernas a 45°. Mide a los 60–90 s, en el mismo sitio y ángulo.",
 campos:[{k:"v0",lab:"VTI basal",u:"cm",v:16},{k:"v1",lab:"VTI tras EPP",u:"cm",v:19},{k:"f0",lab:"FC basal",u:"lpm",v:100},{k:"f1",lab:"FC tras EPP",u:"lpm",v:98}],
 calc:v=>{const d=(v.v1-v.v0)/v.v0*100,dg=(v.v1*v.f1-v.v0*v.f0)/(v.v0*v.f0)*100;
  return[{lab:"ΔVTI",val:d,u:"%",d:0,nivel:d>=12?"ok":d>=8?"warn":"bad",nota:d>=12?"Respondedor a volumen.":d>=8?"Zona gris (8–12 %): cerca del error de medición.":"No respondedor: más líquido no subirá el gasto."},
   {lab:"ΔGC estimado",val:dg,u:"%",d:0},{lab:"Antes de dar líquido",val:"¿lo tolera?",nivel:"warn",nota:"Revisa líneas B, VExUS y oxigenación: responder no es necesitar."}]},
 formula:"ΔVTI = (VTI tras EPP − VTI basal) / VTI basal × 100<br>Respondedor: ≥10 % (Monnet 2016: umbral 10 ± 2 %, S 85 %, E 91 %)",
 ref:"Monnet et al., Intensive Care Med 2016;42:1935 (EPP); Mercadal 2022"},
 pant((x,v,t)=>{R(x,0,0,63,96,"#0b1220");const k=(t%4000)/4000,a=k<.5?k*2:1,ang=a*45*Math.PI/180;R(x,4,70,56,4,"#6f8aa3");
  el(x,10,60,4,4,"#e8b896");R(x,12,60,22,6,"#2f7de1");const hx=34,hy=63;ln(x,[[hx,hy],[hx+Math.cos(-ang)*22,hy+Math.sin(-ang)*22]],"#e8b896",4);
  tx(x,a<1?"elevando…":"60–90 s",8,80,"#ffd49a",5);tx(x,"EPP 45°",8,6,"#9fe8ff",6);
  espectro(x,64,4,46,44,.12,tc=>ONDA.tsvi(tc,{vti:v.v0||16}),t,{dt:30});espectro(x,112,4,48,44,.12,tc=>ONDA.tsvi(tc,{vti:v.v1||19}),t,{dt:30});
  tx(x,"basal "+tN(v.v0,0),66,50,"#d8f3ff",5);tx(x,"EPP "+tN(v.v1,0),114,50,"#d8f3ff",5);const d=(v.v1-v.v0)/v.v0*100;
  tx(x,"ΔVTI "+tN(d,0)+" %",76,64,d>=12?P.ok:d>=8?P.warn:P.bad,9)}));
const C_EE=Object.assign({id:"pocus_ee",titulo:"E/e′ y función diastólica",
 intro:"Ritmo sinusal, adulto. Captura E y A, e′ septal y lateral, IT y, si los tienes, AI indexada, strain de reservorio de la AI y S/D de venas pulmonares (0 = no medido).",
 campos:[{k:"E",lab:"E mitral",u:"cm/s",v:90},{k:"A",lab:"A mitral",u:"cm/s",v:70},{k:"es",lab:"e′ septal",u:"cm/s",v:6},{k:"el",lab:"e′ lateral",u:"cm/s",v:8},
  {k:"tr",lab:"Velocidad IT",u:"m/s",v:2.9},{k:"lavi",lab:"AI indexada",u:"mL/m²",v:38},{k:"lars",lab:"Strain reservorio AI",u:"%",v:0},{k:"sd",lab:"S/D venas pulmonares",v:0,step:.01}],
 calc:v=>{const em=(v.es+v.el)/2,ee=v.E/em,ea=v.E/v.A,ees=v.E/v.es,eel=v.E/v.el;
  const c16=[v.es<7||v.el<10,ee>14,v.tr>2.8,v.lavi>34],n16=c16.filter(Boolean).length;
  const ep=v.es<=6||v.el<=7||em<=6.5,eep=ee>14,trp=v.tr>=2.8,n1=[ep,eep,trp].filter(Boolean).length;
  let pai,paso;if(n1===3){pai=true;paso="paso 1: 3/3 anormales"}else if(n1===0){pai=false;paso="paso 1: 3/3 normales"}
  else if(n1===1&&ep&&ea<=.8){pai=false;paso="paso 1: solo e′ baja con E/A ≤0.8"}
  else if(n1===1&&ep&&ea>=2){pai=true;paso="paso 1: e′ baja con E/A ≥2"}
  else{const m2=[v.lavi>0,v.lars>0,v.sd>0].filter(Boolean).length,s2=[v.lavi>34,v.lars>0&&v.lars<=18,v.sd>0&&v.sd<=.67].filter(Boolean).length;pai=s2>0;
   paso="paso 2: "+(s2?s2+" marcador(es) anormal(es)":m2?"marcadores normales":"sin datos: mide strain, S/D o AI")}
  const gr=!pai?(ep?"grado I (relajación alterada)":"función normal"):ea>=2?"grado III (restrictivo)":"grado II";
  return[{lab:"E/e′ promedio",val:ee,d:1,nivel:ee>14?"bad":ee>=9?"warn":"ok"},{lab:"E/A",val:ea,d:2},{lab:"e′ promedio",val:em,u:"cm/s",d:1,nivel:ep?"warn":"ok"},
   {lab:"ASE 2025 · presión de AI",val:pai?"elevada":"normal",nivel:pai?"bad":"ok",nota:paso+" · "+gr+". Versión simplificada para estudio (Lababidi 2025)."},
   {lab:"Ley anterior ASE 2016",val:n16+"/4 criterios",nivel:n16>2?"bad":n16===2?"warn":"ok",nota:n16>2?"Disfunción diastólica.":n16===2?"Indeterminado.":"Normal."}]},
 formula:"E/e′ promedio = E / ((e′ septal + e′ lateral)/2)<br>ASE 2025 paso 1: e′ baja (septal ≤6, lateral ≤7 o promedio ≤6.5), E/e′ promedio >14 (septal >15, lateral >13), IT ≥2.8 m/s o PSAP ≥35.<br>3 normales → presión normal; 3 anormales → elevada. Solo e′ baja: E/A ≤0.8 → normal (grado I); E/A ≥2 → elevada.<br>Si no, paso 2: strain de AI ≤18 %, S/D venoso pulmonar ≤0.67 o AI >34 mL/m²; ≥1 anormal → elevada.<br>Grado: normal, I (presión normal con e′ baja), II (elevada), III (elevada con E/A ≥2).<br>ASE 2016: e′ septal <7 o lateral <10, E/e′ >14, IT >2.8, AI >34; >2 de 4 = disfunción.",
 ref:"Nagueh et al., J Am Soc Echocardiogr 2025;38:537 (ley anterior: JASE 2016;29:277); Lababidi et al., Circulation 2025;152:424"},
 pant((x,v,t)=>{const C={E:v.E,A:v.A,rest:v.E/v.A>=2,rel:v.E/v.A<=.8};torso(x,PR.a4c,"cor",t);
  espectro(x,64,4,96,44,.86,tc=>ONDA.mitral(tc,C),t,{ecg:true});tx(x,"E "+tN(v.E,0)+" · A "+tN(v.A,0),66,6,"#9fe8ff",5);
  espectro(x,64,50,96,44,.35,tc=>ONDA.tdi(tc,{e:(v.es+v.el)/2,a:8,s:8}),t,{ecg:true});tx(x,"e′ prom "+tN((v.es+v.el)/2,1)+" · E/e′ "+tN(v.E/((v.es+v.el)/2),1),66,84,"#9fe8ff",5)}));
const HEPO=[[0,"S > D (normal)"],[1,"S < D (leve)"],[2,"S invertida (grave)"]],RENO=[[0,"continuo (normal)"],[1,"bifásico discontinuo (leve)"],[2,"monofásico, solo D (grave)"]];
const vexus=v=>{const pg=v.pul<30?0:v.pul<50?1:2;if(!(v.vci>=2))return{g:0,pg};const sv=[v.hep===2,pg===2,v.ren===2].filter(Boolean).length;return{g:sv>=2?3:sv===1?2:1,pg,sv}};
const C_VX=Object.assign({id:"pocus_vexus",titulo:"VExUS",
 intro:"Elige lo que ves. La VCI decide si sigues; después cuentan los patrones graves de hepáticas, porta e intrarrenal.",
 campos:[{k:"vci",lab:"VCI (diámetro máx.)",u:"cm",v:2.4},{k:"hep",lab:"Venas hepáticas",opts:HEPO,v:1},{k:"pul",lab:"Pulsatilidad portal",u:"%",v:55},{k:"ren",lab:"Vena intrarrenal",opts:RENO,v:2}],
 calc:v=>{const r=vexus(v),T=["sin congestión significativa","congestión leve","congestión moderada","congestión grave"];
  return[{lab:"Grado VExUS",val:r.g,d:0,nivel:["ok","ok","warn","bad"][r.g],nota:T[r.g]+(r.g===0&&v.vci<2?" (VCI <2 cm: no se sigue)":"")},
   {lab:"Porta",val:["normal (<30 %)","leve (30–49 %)","grave (≥50 %)"][r.pg],nivel:["ok","warn","bad"][r.pg]},
   {lab:"Qué hacer",val:r.g>=2?"frena líquidos; descongestiona":r.g===1?"vigila; líquido con cautela":"VExUS no limita líquido",nivel:r.g>=2?"bad":r.g===1?"warn":"ok",nota:"VExUS mide congestión, no respuesta a volumen. Repite tras el tratamiento."}]},
 formula:"Grado 0: VCI <2 cm<br>Grado 1: VCI ≥2 cm con patrones normales o leves<br>Grado 2: VCI ≥2 cm + 1 patrón grave<br>Grado 3: VCI ≥2 cm + ≥2 patrones graves<br>Pulsatilidad portal = (Vmáx − Vmín)/Vmáx",
 ref:"Beaubien-Souligny et al., Ultrasound J 2020;12:16; Argaiz et al., Cardiorenal Med 2023;13:372"},
 pant((x,v,t)=>{const r=vexus(v);R(x,0,0,63,96,"#0b1220");x.save();x.translate(-64*.62+1,-4*.62+4);x.scale(.62,.62);marco(x,"sector",t,y=>usVCI(y,{dmax:v.vci||2,dmin:(v.vci||2)*.9,lab:false},t),0);x.restore();
  tx(x,"VCI "+tN(v.vci,1)+" cm",3,60,"#9fe8ff",6);tx(x,"VExUS",3,70,"#d8f3ff",7);tx(x,String(r.g),40,66,["#4fd18b","#4fd18b","#f2c14e","#ff5d5d"][r.g],16);
  espectro(x,64,2,96,29,.42,tc=>ONDA.hep(tc,{g:v.hep||0}),t,{});tx(x,"hepática",66,3,"#9fe8ff",5);
  espectro(x,64,33,96,29,.7,tc=>ONDA.porta(tc,{pul:(v.pul||0)/100}),t,{});tx(x,"porta "+tN(v.pul,0)+" %",66,34,"#9fe8ff",5);
  espectro(x,64,64,96,30,.5,tc=>ONDA.renal(tc,{g:v.ren||0}),t,{});tx(x,"intrarrenal",66,65,"#9fe8ff",5)}));
const C_VEJ=Object.assign({id:"pocus_vejiga",titulo:"Volumen vesical",
 intro:"Largo en sagital; ancho y anteroposterior en transversal. Úsalo para residuo posmiccional o para buscar retención en LRA.",
 campos:[{k:"l",lab:"Largo (sagital)",u:"cm",v:9},{k:"a",lab:"Ancho (transversal)",u:"cm",v:8},{k:"ap",lab:"Anteroposterior",u:"cm",v:7},{k:"k",lab:"Coeficiente",v:.52,step:.01}],
 calc:v=>{const vol=v.k*v.l*v.a*v.ap;return[{lab:"Volumen",val:vol,u:"mL",d:0,nivel:vol>400?"bad":vol>150?"warn":"ok"},
  {lab:"Si es posmiccional",val:vol>150?"retención significativa":vol>100?"limítrofe":"normal",nivel:vol>150?"bad":vol>100?"warn":"ok",nota:"Residuo >100–150 mL sugiere retención; en LRA, coloca sonda y repite el eco."}]},
 formula:"Volumen (mL) = 0.52 × L × A × AP (cm). El coeficiente 0.52 viene del elipsoide (π/6).",ref:"Comprehensive Clinical Nephrology 7.ª ed.; Gómez-Johnson et al., Diagnostics 2025;15:297"},
 pant((x,v,t)=>esc(x,{v:"vej",vol:Math.max(30,(v.k||.52)*v.l*v.a*v.ap),tit:"VEJIGA · "+tN((v.k||.52)*v.l*v.a*v.ap,0)+" mL"},t)));
const ZON=["Der. anterior sup.","Der. anterior inf.","Der. lateral sup.","Der. lateral inf.","Der. posterior sup.","Der. posterior inf.","Izq. anterior sup.","Izq. anterior inf.","Izq. lateral sup.","Izq. lateral inf.","Izq. posterior sup.","Izq. posterior inf."];
const PUNT=[[0,"0 · líneas A"],[1,"1 · ≥3 B separadas"],[2,"2 · B confluentes"],[3,"3 · consolidación"]];
const ZXY=[[24,26],[24,40],[14,30],[14,44],[100,30],[100,44],[40,26],[40,40],[50,30],[50,44],[124,30],[124,44]];
const C_LUS=Object.assign({id:"pocus_lus",titulo:"LUS de 12 zonas",
 intro:"Puntúa cada zona (0–3). Total 0–36. Sirve para seguir la congestión en el mismo paciente; los puntos de corte varían entre estudios.",
 campos:ZON.map((z,i)=>({k:"z"+i,lab:z,opts:PUNT,v:[0,1,1,2,1,2,0,1,1,2,1,2][i]})),
 calc:v=>{let s=0,pd=0,pi=0;for(let i=0;i<12;i++){const z=+v["z"+i]||0;s+=z;if(z>=1&&i<6)pd++;if(z>=1&&i>=6)pi++}
  return[{lab:"Puntuación LUS",val:s,d:0,nivel:s<=5?"ok":s<=15?"warn":"bad",nota:s<=5?"Poca o ninguna congestión pulmonar.":s<=15?"Congestión moderada.":"Congestión importante (o consolidaciones)."},
   {lab:"Zonas positivas",val:pd+" der. / "+pi+" izq.",nivel:pd>=2&&pi>=2?"bad":"ok",nota:pd>=2&&pi>=2?"Bilateral: patrón intersticial difuso.":"No bilateral difuso: piensa en causa focal."}]},
 formula:"Cada zona: 0 = líneas A; 1 = ≥3 líneas B separadas; 2 = B confluentes; 3 = consolidación.<br>Total = suma de 12 zonas (0–36).",
 ref:"Volpicelli, Intensive Care Med 2012;38:577; Demi et al., J Ultrasound Med 2023;42:309; Zoccali (LUST), Kidney Int 2021;100:1325"},
 pant((x,v,t)=>{R(x,0,0,160,96,"#0b1220");x.save();cuerpo(x);x.restore();x.save();x.translate(76,0);cuerpo(x);x.restore();
  tx(x,"FRENTE",20,88,"#9fe8ff",5);tx(x,"ESPALDA",94,88,"#9fe8ff",5);const col=["#4fd18b","#f5d33a","#f08a24","#e0393e"];let mx=0;
  ZXY.forEach((p,i)=>{const z=+v["z"+i]||0;mx=Math.max(mx,z);const X=i>=4&&i<6?p[0]+12:i>=10?p[0]-12:p[0];R(x,X-4,p[1]-4,9,9,col[z]);tx(x,String(z),X-1,p[1]-3,"#1c1f2b",6)});
  let s=0;for(let i=0;i<12;i++)s+=+v["z"+i]||0;tx(x,"LUS "+s,62,62,s<=5?P.ok:s<=15?P.warn:P.bad,10)}));
const C_8Z=Object.assign({id:"pocus_8z",titulo:"Pulmón de 8 zonas (Volpicelli)",
 intro:"Marca las zonas con ≥3 líneas B por espacio intercostal. ≥2 zonas positivas en cada lado = síndrome intersticial difuso.",
 campos:["Der. anterior sup.","Der. anterior inf.","Der. lateral sup.","Der. lateral inf.","Izq. anterior sup.","Izq. anterior inf.","Izq. lateral sup.","Izq. lateral inf."].map((z,i)=>({k:"b"+i,lab:z,opts:[[0,"negativa"],[1,"positiva (≥3 B)"]],v:[1,0,1,1,1,1,0,1][i]})),
 calc:v=>{let d=0,i=0;for(let k=0;k<8;k++){if(+v["b"+k]){k<4?d++:i++}}const pos=d>=2&&i>=2;
  return[{lab:"Zonas positivas",val:d+i,d:0,nota:d+" derecha · "+i+" izquierda"},{lab:"Síndrome intersticial difuso",val:pos?"sí":"no",nivel:pos?"bad":"ok",nota:pos?"Con clínica compatible: edema pulmonar (también fibrosis o neumonitis).":"No cumple: si hay B, son focales (neumonía, contusión, atelectasia)."}]},
 formula:"Positiva = ≥3 líneas B en un espacio. Difuso = ≥2 zonas positivas por hemitórax.",ref:"Volpicelli, Intensive Care Med 2012;38:577; Demi et al., J Ultrasound Med 2023;42:309"},
 pant((x,v,t)=>{let d=0,i=0;for(let k=0;k<8;k++)if(+v["b"+k]){k<4?d++:i++}esc(x,{v:"pul",b:d>=2&&i>=2?1:0,tit:"8 ZONAS: "+d+" der. · "+i+" izq."},t)}));
const C_VCI=Object.assign({id:"pocus_vci",titulo:"VCI: colapsabilidad y distensibilidad",
 intro:"Mide 1–2 cm antes de la AD, en modo M o 2D, máximo y mínimo del ciclo respiratorio. Elige cómo respira el paciente.",
 campos:[{k:"mx",lab:"Diámetro máximo",u:"cm",v:2.2},{k:"mn",lab:"Diámetro mínimo",u:"cm",v:1},{k:"modo",lab:"Respiración",opts:[[0,"espontánea"],[1,"VM controlada, sin esfuerzo"]],v:0}],
 calc:v=>{const ic=(v.mx-v.mn)/v.mx*100,id=(v.mx-v.mn)/v.mn*100,dd=(v.mx-v.mn)/((v.mx+v.mn)/2)*100;const R0=[];
  if(+v.modo===0){const pad=v.mx<=2.1&&ic>50?3:v.mx>2.1&&ic<50?15:8;
   R0.push({lab:"Colapsabilidad",val:ic,u:"%",d:0,nivel:ic>50?"ok":"warn"},{lab:"PAD estimada (ASE)",val:pad,u:"mmHg",d:0,nivel:pad===3?"ok":pad===8?"warn":"bad",nota:pad===3?"VCI ≤2.1 cm con colapso >50 %.":pad===15?"VCI >2.1 cm con colapso <50 %.":"Intermedio: usa otros datos (hepáticas, VYI)."})}
  else R0.push({lab:"Distensibilidad (Barbier)",val:id,u:"%",d:0,nivel:id>18?"ok":"warn",nota:id>18?">18 %: probable respondedor a volumen.":"≤18 %: respuesta poco probable."},{lab:"ΔD (Feissel)",val:dd,u:"%",d:0,nivel:dd>12?"ok":"warn",nota:dd>12?">12 %: respondedor probable.":"≤12 %."});
  R0.push({lab:"Limitaciones",val:"revísalas",nivel:"warn",nota:"Presión intraabdominal alta, VD dilatado, IT grave, PEEP alta, esfuerzo inspiratorio, arritmia o VT <8 mL/kg lo invalidan. Estudios posteriores, más grandes, dieron menor exactitud."});return R0},
 formula:"Colapsabilidad = (máx − mín)/máx<br>Distensibilidad (Barbier) = (máx − mín)/mín; >18 %<br>ΔD (Feissel) = (máx − mín)/media; >12 %",
 ref:"Mukherjee et al. (ASE corazón derecho), JASE 2025;38:141; Barbier, Intensive Care Med 2004;30:1740; Feissel, Intensive Care Med 2004;30:1834"},
 pant((x,v,t)=>esc(x,{v:"vci",m:"mm",mm:"vci",dmax:v.mx||2,dmin:v.mn||1,vm:+v.modo===1,txt:["MODO M VCI",+v.modo?"ventilación":"espontánea","máx "+tN(v.mx,1)+" · mín "+tN(v.mn,1)]},t)));
const C_PSAP=Object.assign({id:"pocus_psap",titulo:"PSAP por insuficiencia tricuspídea",
 intro:"Doppler continuo alineado con el chorro de IT (apical 4 o eje corto). Suma la PAD estimada por la VCI.",
 campos:[{k:"v",lab:"Velocidad máx. IT",u:"m/s",v:3},{k:"vci",lab:"VCI máx.",u:"cm",v:2.3},{k:"col",lab:"Colapso de la VCI",opts:[[1,"> 50 %"],[0,"< 50 %"]],v:0}],
 calc:v=>{const gr=4*v.v*v.v,pad=v.vci<=2.1&&+v.col===1?3:v.vci>2.1&&+v.col===0?15:8,ps=gr+pad;
  return[{lab:"Gradiente VD–AD",val:gr,u:"mmHg",d:0},{lab:"PAD estimada",val:pad,u:"mmHg",d:0},{lab:"PSAP",val:ps,u:"mmHg",d:0,nivel:ps<=35?"ok":ps<=50?"warn":"bad"},
   {lab:"Probabilidad de HP (velocidad IT)",val:v.v<=2.8?"baja":v.v<=3.4?"intermedia":"alta",nivel:v.v<=2.8?"ok":v.v<=3.4?"warn":"bad",nota:"Con baja probabilidad busca otros signos (VD/VI, septum en D, TSVP)."}]},
 formula:"Gradiente = 4 × V² (Bernoulli simplificada)<br>PSAP = 4V² + PAD<br>PAD: 3 (VCI ≤2.1 y colapsa >50 %), 15 (>2.1 y <50 %), 8 (intermedio)",
 ref:"Mukherjee et al., J Am Soc Echocardiogr 2025;38:141; ESC/ERS 2022 hipertensión pulmonar"},
 pant((x,v,t)=>esc(x,{v:"a4c",m:"dop",dop:"it",gate:[36,64],vtr:v.v||3,txt:["IT "+tN(v.v,1)+" m/s","4V² = "+tN(4*v.v*v.v,0),"PSAP ≈ "+tN(4*v.v*v.v+(v.vci<=2.1&&+v.col===1?3:v.vci>2.1&&+v.col===0?15:8),0)]},t)));
const C_IR=Object.assign({id:"pocus_ir",titulo:"Índice de resistencia renal",
 intro:"Doppler pulsado en arterias interlobares de polos y tercio medio; promedia 3 mediciones.",
 campos:[{k:"vs",lab:"Velocidad sistólica máx.",u:"cm/s",v:45},{k:"vd",lab:"Velocidad diastólica final",u:"cm/s",v:13}],
 calc:v=>{const ir=(v.vs-v.vd)/v.vs;return[{lab:"Índice de resistencia",val:ir,d:2,nivel:ir<.7?"ok":ir<.8?"warn":"bad",nota:"Normal <0.70. Sube con edad, rigidez arterial, obstrucción y congestión: inespecífico. En injerto (≥3 meses), ≥0.80 predice peor evolución (Radermacher 2003)."}]},
 formula:"IR = (VSM − VDF) / VSM",ref:"Comprehensive Clinical Nephrology 7.ª ed.; Gómez-Johnson et al., Diagnostics 2025;15:297; Radermacher, N Engl J Med 2003;349:115"},
 pant((x,v,t)=>esc(x,{v:"rin",m:"dop",dop:"renal",g:0,col:1,gate:[40,46],txt:["IR "+tN((v.vs-v.vd)/v.vs,2),"VSM "+tN(v.vs,0),"VDF "+tN(v.vd,0)]},t)));
const C_FAV=Object.assign({id:"pocus_fav",titulo:"Flujo de la FAV",
 intro:"Mide en la arteria braquial (flujo laminar), con ángulo ≤60°. VMPT = velocidad media promediada en el tiempo.",
 campos:[{k:"d",lab:"Diámetro de la arteria",u:"mm",v:5},{k:"vm",lab:"VMPT",u:"cm/s",v:60},{k:"dv",lab:"Diámetro de la vena",u:"mm",v:6},{k:"pr",lab:"Profundidad de la vena",u:"mm",v:4},{k:"gc",lab:"Gasto cardiaco",u:"L/min",v:6}],
 calc:v=>{const qa=v.vm*Math.PI*Math.pow(v.d/20,2)*60,rel=qa/(v.gc*1000)*100;
  const mad=qa>=500&&v.dv>=5?"cumple":qa>=400&&v.dv>=4?"limítrofe":"no cumple";
  return[{lab:"Flujo del acceso (Qa)",val:qa,u:"mL/min",d:0,nivel:qa<400?"bad":qa<500?"warn":qa<=1500?"ok":qa<=2000?"warn":"bad"},
   {lab:"Maduración (KDOQI 2019)",val:mad,nivel:mad==="cumple"?"ok":mad==="limítrofe"?"warn":"bad",nota:"A las 4–6 semanas: vena ≥4–5 mm y Qa ≥400–500 mL/min. Para puncionar, profundidad ≤6 mm ("+(v.pr<=6?"sí":"no")+"). Ley anterior: regla de los 6."},
   {lab:"Qa / GC",val:rel,u:"%",d:0,nivel:rel>30||qa>2000?"bad":rel>20||qa>1500?"warn":"ok",nota:rel>30||qa>2000?"Alto flujo: riesgo de IC de alto gasto.":rel>20||qa>1500?"Posible alto flujo (KDOQI: 1–1.5 L/min o >20 %, umbral no validado).":"Sin datos de alto flujo."}]},
 formula:"Qa (mL/min) = VMPT (cm/s) × π × (d/2)² (cm²) × 60<br>Maduración (KDOQI 2019): vena ≥4–5 mm y Qa ≥400–500 mL/min a las 4–6 semanas<br>Alto flujo: Qa 1–1.5 L/min o Qa/GC >20 % (KDOQI 2019); >2 L/min o >30 % es más claro",
 ref:"KDOQI 2019 accesos vasculares (Lok et al., AJKD 2020;75 Supl 2:S1); Argaiz et al., Cardiorenal Med 2023"},
 pant((x,v,t)=>esc(x,{v:"fav",d:v.dv||6,qa:v.vm*Math.PI*Math.pow(v.d/20,2)*60,m:"dop",dop:"fav",gate:[62,58],txt:["Qa "+tN(v.vm*Math.PI*Math.pow(v.d/20,2)*60,0),"mL/min"]},t)));

/* =============== CASOS (las decisiones cambian al paciente y a la imagen) =============== */
const mon=st=>{const o=[];
 if(st.pam!=null)o.push(["PAM",st.pam+" mmHg",st.pam<65?"bad":"ok"]);
 if(st.fc!=null)o.push(["FC",st.fc+" lpm",st.fc>110?"bad":st.fc>100?"warn":"ok"]);
 if(st.sat!=null)o.push(["SpO₂",st.sat+" %",st.sat<90?"bad":st.sat<94?"warn":"ok"]);
 if(st.cr!=null)o.push(["Cr",tN(st.cr,1)+" mg/dL",st.cr>2?"bad":st.cr>1.3?"warn":"ok"]);
 if(st.uo!=null)o.push(["Uresis",st.uo+" mL/h",st.uo<30?"bad":st.uo<60?"warn":"ok"]);
 if(st.na!=null)o.push(["Na",st.na+" mmol/L",st.na<125||st.na>145?"bad":st.na<135?"warn":"ok"]);
 if(st.vx!=null)o.push(["VExUS",String(st.vx),st.vx>=2?"bad":st.vx===1?"warn":"ok"]);
 return o};
const lien=(x,st,t)=>W2(x,y=>esc(y,st.esc,t));
const caso=(o)=>Object.assign({monitor:mon,canvas:lien,anima:true},o);
const CASOS=[
 caso({id:"pocus_c1",titulo:"LRA con VExUS 3: ¿diurético o líquido?",
  intro:"Hombre de 67 años con IC (FEVI 35 %), ingresó por neumonía y recibió 5 L de cristaloide en 48 h. Cr 1.2 → 2.9 mg/dL. Te piden un “reto de líquido porque es prerrenal”.",
  st:{pam:72,fc:92,sat:91,cr:2.9,uo:15,vx:3,esc:{v:"hig",m:"dop",dop:"porta",pul:.8,gate:[52,46],txt:["PORTA","pulsatil. 80 %"]}},
  nodos:{
   n1:{t:"VCI 2.6 cm sin colapso; hepáticas con S invertida; porta con pulsatilidad 80 %; intrarrenal monofásico. ¿Cómo lo lees?",
    op:[{t:"Grado 1: VCI dilatada pero flujos sin gravedad real",pts:0,sig:"n2",fb:"Tres patrones graves con VCI ≥2 cm es grado 3, no 1. La S invertida y la porta >50 % ya son graves."},
     {t:"VExUS 3: congestión grave que contribuye a la LRA",pts:2,sig:"n2",fb:"Correcto: VCI ≥2 cm y ≥2 patrones graves. La presión venosa alta baja la presión de perfusión renal."},
     {t:"No interpretable: con neumonía nunca se usa el VExUS",pts:0,sig:"n2",fb:"La neumonía no invalida el VExUS. Sí lo limitan cirrosis, IT aislada o hipertensión intraabdominal."}]},
   n2:{t:"¿Qué indicas?",
    op:[{t:"Bolo de 500 mL y revalorar la uresis en una hora",pts:0,sig:"n3",ef:st=>{st.sat=86;st.cr=3.3;st.uo=10;st.esc={v:"pul",b:2}},fb:"Más líquido empeora la congestión: SpO₂ 86 %, B confluentes y la Cr sube. La LRA congestiva no responde a volumen."},
     {t:"Esperar 24 h sin cambios mientras se resuelve la neumonía",pts:0,sig:"n3",ef:st=>{st.cr=3.2;st.uo=12},fb:"La congestión persiste y la Cr sigue subiendo. La espera también es una decisión."},
     {t:"Furosemida IV a dosis alta y Na urinario a las 2 h",pts:2,sig:"n3",ef:st=>{st.uo=60;st.esc={v:"hig",m:"dop",dop:"porta",pul:.55,gate:[52,46],txt:["PORTA","pulsatil. 55 %"]}},fb:"Bien: descongestionar y medir la respuesta natriurética temprana (Na urinario >50–70 mmol/L a las 2 h es buena respuesta)."}]},
   n3:{t:"A las 2 h: Na urinario 45 mmol/L y uresis 60 mL/h. ¿Siguiente paso?",
    op:[{t:"Duplicar el asa y añadir bloqueo secuencial de la nefrona",pts:2,sig:"fin",ef:st=>{st.uo=180;st.cr=2.4;st.vx=1;st.sat=95;st.esc={v:"hig",m:"dop",dop:"porta",pul:.2,gate:[52,46],txt:["PORTA","pulsatil. 20 %"]}},fb:"Respuesta insuficiente: se intensifica (acetazolamida, ADVOR; o tiazida, CLOROTIC, que sube más la Cr). A las 72 h, VExUS 1 y la Cr baja."},
     {t:"Suspender el diurético porque la Cr subió 0.2 mg/dL",pts:0,sig:"fin",ef:st=>{st.cr=3.1;st.uo=20},fb:"Una Cr que sube un poco durante la descongestión no es daño tubular. Suspender deja al riñón congestionado."},
     {t:"Iniciar albúmina al 20 % con cada dosis de furosemida",pts:0,sig:"fin",ef:st=>{st.uo=70},fb:"La albúmina con furosemida no tiene beneficio claro fuera de la hipoalbuminemia grave y suma volumen."}]}},
  fin:st=>"Cr final "+tN(st.cr,1)+" mg/dL, VExUS "+st.vx+". En la LRA con congestión, el problema no es la falta de volumen sino el exceso de presión venosa.",
  ref:"Beaubien-Souligny, Ultrasound J 2020;12:16 · Abu-Naeima, BMC Nephrol 2025;26:157 · ADVOR, NEJM 2022;387:1185 · CLOROTIC, Eur Heart J 2023;44:411 · ESC IC 2021/2023"}),
 caso({id:"pocus_c2",titulo:"Choque: VCI pequeña, VTI que no responde",
  intro:"Mujer de 54 años con choque séptico por pielonefritis obstructiva ya drenada. Recibió 30 mL/kg. Norepinefrina 0.15 µg/kg/min, lactato 4 mmol/L.",
  st:{pam:60,fc:118,sat:95,uo:20,esc:{v:"vci",dmax:1.2,dmin:.45}},
  nodos:{
   n1:{t:"VCI 1.2 cm con colapso de 60 % (respiración espontánea). VTI 21 cm; con elevación de piernas, 22 cm (+5 %). ¿Interpretación?",
    pre:st=>{st.esc={v:"vci",dmax:1.2,dmin:.45}},
    op:[{t:"Hipovolemia: la VCI pequeña pide otros 2 L de cristaloide IV",pts:0,sig:"n2",ef:st=>{st.esc={v:"a4c",m:"dop",dop:"tsvi",gate:[54,42],vti:22,txt:["VTI 21 → 22","+5 %"]}},fb:"La VCI colapsable no predice respuesta. El VTI no subió con las piernas: el gasto no aumentará con líquido."},
     {t:"ΔVTI de 5 %: es respondedora, da otro bolo de 500 mL",pts:0,sig:"n2",ef:st=>{st.esc={v:"a4c",m:"dop",dop:"tsvi",gate:[54,42],vti:22,txt:["VTI 21 → 22","+5 %"]}},fb:"El corte es ≥10 % (Monnet 2016). Un 5 % está dentro del error de medición."},
     {t:"VCI pequeña, pero el VTI no sube: no responde a volumen",pts:2,sig:"n2",ef:st=>{st.esc={v:"a4c",m:"dop",dop:"tsvi",gate:[54,42],vti:22,txt:["VTI 21 → 22","+5 %"]}},fb:"Exacto: la prueba dinámica manda. VTI de 21 cm con FEVI hiperdinámica: gasto conservado."}]},
   n2:{t:"¿Qué haces con la hipotensión?",
    op:[{t:"Norepinefrina a PAM 65; vasopresina si la dosis sube",pts:2,sig:"n3",ef:st=>{st.pam=68;st.fc=104;st.uo=40},fb:"SSC 2026: vasopresina si la norepinefrina va en aumento (SSC 2021: al llegar a 0.25–0.5 µg/kg/min). PAM 68 y mejora la uresis."},
     {t:"Bolo de 1 L de cristaloide guiado por la VCI que colapsa",pts:0,sig:"n3",ef:st=>{st.pam=61;st.sat=91},fb:"No sube la PAM y aparecen líneas B: líquido que no aumenta el gasto solo se acumula."},
     {t:"Dobutamina, porque el corazón ya no responde al líquido",pts:0,sig:"n3",ef:st=>{st.pam=56;st.fc=130},fb:"Con VTI de 21 cm el gasto no es bajo. La dobutamina vasodilata y taquicardiza: la PAM cae."}]},
   n3:{t:"VTI 21 cm, FEVI hiperdinámica, VCI pequeña y PAM baja. ¿Qué fenotipo es?",
    op:[{t:"Obstructivo: el VTI alto y la VCI pequeña indican taponamiento",pts:0,sig:"fin",fb:"En taponamiento el VTI es bajo y la VCI está plétora."},
     {t:"Cardiogénico con gasto bajo por miocardiopatía",pts:0,sig:"fin",fb:"El VTI de 21 cm y la FEVI alta descartan bajo gasto."},
     {t:"Vasopléjico: gasto conservado con resistencias bajas",pts:2,sig:"fin",fb:"Correcto: el problema es el tono vascular. Se trata con vasopresor y control de la fuente."}]}},
  fin:st=>"PAM final "+st.pam+" mmHg. Una VCI pequeña no es una orden de dar líquido: confírmalo con una prueba dinámica (VTI con elevación de piernas).",
  ref:"Monnet, Intensive Care Med 2016;42:1935 · Surviving Sepsis 2026 (ley anterior: SSC 2021, Crit Care Med 2021;49:e1063) · Mercadal, Ultrasound J 2022;14:36"}),
 caso({id:"pocus_c3",titulo:"Hiponatremia: ¿cuánto volumen tiene?",
  intro:"Mujer de 72 años con náusea; toma clortalidona. Na 121 mmol/L, osmolalidad urinaria 410, Na urinario 28 mmol/L. La exploración no es concluyente.",
  st:{na:121,fc:96,pam:70,esc:{v:"vci",dmax:.8,dmin:.3}},
  nodos:{
   n1:{t:"VCI 0.8 cm con colapso >50 %, perfil A pulmonar, VTI 14 cm que sube a 17 cm con elevación de piernas (+21 %). ¿Qué piensas?",
    op:[{t:"SIADH: el Na urinario >20 lo confirma pese a la VCI",pts:0,sig:"n2",fb:"Con tiazida el Na urinario no sirve para el volumen. El POCUS muestra hipovolemia real."},
     {t:"Depleción de volumen por tiazida que responde a líquido",pts:2,sig:"n2",fb:"VCI pequeña colapsable, sin congestión, VTI bajo que responde: hipovolemia por diurético."},
     {t:"Hipervolemia oculta: el VTI bajo indica falla cardiaca izquierda",pts:0,sig:"n2",fb:"Sin líneas B, con VCI pequeña y respuesta a la EPP, no hay datos de IC."}]},
   n2:{t:"¿Tratamiento inicial?",
    op:[{t:"Restringir el agua a 800 mL al día, como en el SIADH",pts:0,sig:"n3",ef:st=>{st.na=121;st.pam=64},fb:"En hipovolemia la restricción no corrige y empeora la perfusión."},
     {t:"Tolvaptán 15 mg para corregir el sodio rápido",pts:0,sig:"n3",ef:st=>{st.na=133;st.pam=62},fb:"Contraindicado en hipovolemia: más pérdida de agua, hipotensión y riesgo de sobrecorrección."},
     {t:"Suspender tiazida; isotónica y Na sérico cada 4 h",pts:2,sig:"n3",ef:st=>{st.na=125;st.pam=78;st.esc={v:"vci",dmax:1.6,dmin:1}},fb:"Correcto. Vigila de cerca: al reponer volumen se apaga la ADH y llega una diuresis acuosa."}]},
   n3:{t:"A las 6 h: Na 127 y uresis de 300 mL/h de orina diluida. ¿Qué haces?",
    op:[{t:"Mantener igual: la uresis alta indica buena respuesta renal",pts:0,sig:"fin",ef:st=>{st.na=136},fb:"El Na llega a 136 en 24 h (+15): riesgo de desmielinización osmótica."},
     {t:"Riesgo de sobrecorrección: desmopresina y/o agua libre",pts:2,sig:"fin",ef:st=>{st.na=129},fb:"Bien: límite de 10 mmol/L en 24 h (8 si hay alto riesgo). Termina en 129 mmol/L."},
     {t:"Furosemida IV para frenar la uresis y el aumento",pts:0,sig:"fin",ef:st=>{st.na=134},fb:"El asa aumenta la pérdida de agua libre y el Na sigue subiendo."}]}},
  fin:st=>"Na final "+st.na+" mmol/L. El POCUS aclara el volumen cuando la tiazida invalida el sodio urinario.",
  ref:"Adrogué, Tucker, Madias, JAMA 2022;328:280 · Spasovski, Eur J Endocrinol 2014;170:G1 · Argaiz, Kidney360 2021;2:1326"}),
 caso({id:"pocus_c4",titulo:"Hemodiálisis con disnea: ¿líneas B o derrame?",
  intro:"Hombre de 45 años en HD 3 veces por semana; faltó a una sesión. Disnea, TA 168/96, ganancia de 4.5 kg. Anúrico.",
  st:{fc:104,sat:89,esc:{v:"pul",b:2}},
  nodos:{
   n1:{t:"B confluentes en ≥3 zonas por lado, derrame pericárdico de 8 mm sin colapso de cavidades, VCI 2.4 cm sin colapso. ¿Cómo lo integras?",
    op:[{t:"Taponamiento: cualquier derrame con VCI dilatada lo indica",pts:0,sig:"n2",ef:st=>{st.esc={v:"sub",derr:1}},fb:"Sin colapso de AD ni de VD no hay taponamiento. La VCI dilatada aquí es sobrecarga."},
     {t:"Neumonía bilateral: las líneas B señalan infección",pts:0,sig:"n2",ef:st=>{st.esc={v:"sub",derr:1}},fb:"B bilaterales, simétricas y con sobrecarga son edema. La neumonía da B focales o consolidación."},
     {t:"Sobrecarga y edema pulmonar; derrame pequeño sin taponar",pts:2,sig:"n2",ef:st=>{st.esc={v:"sub",derr:1}},fb:"Correcto: el problema que mata hoy es el agua en el pulmón."}]},
   n2:{t:"¿Plan?",
    op:[{t:"HD urgente con UF y vigilar el derrame tras la sesión",pts:2,sig:"n3",ef:st=>{st.sat=96;st.fc=88;st.esc={v:"pul",b:0}},fb:"Tras 3 L de UF la SpO₂ sube a 96 % y desaparecen las B."},
     {t:"Pericardiocentesis antes de dializar al paciente",pts:0,sig:"n3",ef:st=>{st.sat=87},fb:"Un derrame de 8 mm sin taponamiento no se punciona: el riesgo supera el beneficio."},
     {t:"Furosemida IV a dosis alta y diálisis mañana",pts:0,sig:"n3",ef:st=>{st.sat=85},fb:"Es anúrico: el diurético no hará nada. La SpO₂ cae a 85 %."}]},
   n3:{t:"Después de la UF el derrame sigue en 8 mm. ¿Qué haces con él?",
    pre:st=>{st.esc={v:"sub",derr:1}},
    op:[{t:"Ignorarlo: los derrames urémicos nunca progresan",pts:0,sig:"fin",fb:"Pueden crecer y taponar, sobre todo con diálisis insuficiente o anticoagulación."},
     {t:"Más diálisis, menos heparina y repetir el eco",pts:2,sig:"fin",fb:"Derrame asociado a diálisis insuficiente: más diálisis y menos heparina. Reevalúa en días."},
     {t:"Subir la heparina para que se reabsorba el derrame",pts:0,sig:"fin",fb:"La heparina aumenta el riesgo de hemopericardio."}]}},
  fin:st=>"SpO₂ final "+st.sat+" %. En HD, las líneas B miden el agua del pulmón; el derrame sin colapso de cavidades se vigila.",
  ref:"Zoccali (LUST), Kidney Int 2021;100:1325 · ESC 2025 miocarditis y pericarditis (Schulz-Menger, Eur Heart J 2025;46:3952) · Koratala (IAPN), Clin Kidney J 2024;17:sfae245"}),
 caso({id:"pocus_c5",titulo:"Taponamiento urémico",
  intro:"Mujer de 38 años con ERC 5 sin diálisis (BUN 160 mg/dL). TA 84/60, FC 120, pulso paradójico de 18 mmHg e ingurgitación yugular.",
  st:{pam:68,fc:120,sat:93,esc:{v:"sub",derr:3,tap:1}},
  nodos:{
   n1:{t:"Derrame circunferencial de 25 mm, colapso diastólico del VD, VCI 2.5 cm plétora y variación respiratoria del E mitral de 35 %. ¿Diagnóstico?",
    op:[{t:"Taponamiento: derrame con colapso del VD y VCI plétora",pts:2,sig:"n2",fb:"Correcto: hallazgos ecográficos y clínicos de taponamiento."},
     {t:"Derrame grande sin taponamiento: falta el colapso de la AI",pts:0,sig:"n2",fb:"El colapso de la AI no es necesario. El del VD en diástole, con la clínica, basta."},
     {t:"Hipovolemia: la taquicardia y la hipotensión lo explican",pts:0,sig:"n2",fb:"Con VCI plétora no hay hipovolemia."}]},
   n2:{t:"¿Manejo inmediato?",
    op:[{t:"Diurético IV porque la VCI plétora indica sobrecarga",pts:0,sig:"n3",ef:st=>{st.pam=52;st.fc=136},fb:"Bajar la precarga en taponamiento precipita el colapso."},
     {t:"Pericardiocentesis guiada por eco y líquido IV",pts:2,sig:"n3",ef:st=>{st.pam=88;st.fc=96;st.esc={v:"sub",derr:0}},fb:"Se drenan 600 mL; la TA sube a 118/72."},
     {t:"HD urgente con UF de 2 L para bajar la presión venosa",pts:0,sig:"n3",ef:st=>{st.pam=50;st.fc=138},fb:"La UF en taponamiento reduce la precarga: paro inminente."}]},
   n3:{t:"Tras el drenaje, ¿qué sigue?",
    op:[{t:"Alta con colchicina e ibuprofeno sin iniciar diálisis",pts:0,sig:"fin",ef:st=>{st.esc={v:"sub",derr:2}},fb:"La causa es la uremia: sin diálisis el derrame vuelve."},
     {t:"Esperar a que el derrame recurra para decidir diálisis",pts:0,sig:"fin",ef:st=>{st.esc={v:"sub",derr:2}},fb:"La pericarditis urémica es indicación de iniciar diálisis."},
     {t:"Iniciar HD sin UF agresiva y con heparina mínima",pts:2,sig:"fin",fb:"Correcto: la diálisis trata la causa. Vigila la recurrencia con eco."}]}},
  fin:st=>"PAM final "+st.pam+" mmHg. En taponamiento: drenar y dar precarga; nunca UF ni diurético.",
  ref:"ESC 2025 miocarditis y pericarditis (Schulz-Menger, Eur Heart J 2025;46:3952) · ASE 2013 pericardio (Klein, JASE 2013;26:965) · Argaiz, Kidney360 2021;2:1326 · Comprehensive Clinical Nephrology 7.ª ed."}),
 caso({id:"pocus_c6",titulo:"Síndrome nefrótico y disnea súbita: VD dilatado",
  intro:"Hombre de 58 años con nefropatía membranosa (albúmina 1.8 g/dL). Disnea súbita, SpO₂ 91 %, TA 112/70, FC 110.",
  st:{pam:84,fc:110,sat:91,esc:{v:"a4c",vd:1.8,mc:1,tapse:11}},
  nodos:{
   n1:{t:"VD/VI 1.3 con McConnell, septum en D en sístole y diástole, TAPSE 12 mm y perfil A bilateral. ¿Interpretación?",
    op:[{t:"Edema pulmonar del nefrótico: el perfil A lo confirma",pts:0,sig:"n2",ef:st=>{st.esc={v:"pec",vd:1.7,dsig:2}},fb:"El perfil A descarta edema pulmonar. El VD habla de otra cosa."},
     {t:"Sobrecarga aguda del VD compatible con TEP; busca TVP",pts:2,sig:"n2",ef:st=>{st.esc={v:"pec",vd:1.7,dsig:2}},fb:"El nefrótico con albúmina <2.5 tiene alto riesgo trombótico. VD dilatado + perfil A + disnea súbita = TEP."},
     {t:"Taponamiento: el septum en D indica compresión externa",pts:0,sig:"n2",ef:st=>{st.esc={v:"pec",vd:1.7,dsig:2}},fb:"No hay derrame. El septum en D es sobrecarga de presión del VD."}]},
   n2:{t:"TVP femoral confirmada, troponina alta, TA 112/70 sostenida. ¿Riesgo y conducta?",
    op:[{t:"Bajo riesgo: rivaroxabán y alta a su domicilio hoy",pts:0,sig:"n3",ef:st=>{st.pam=56},fb:"Con disfunción del VD y troponina alta no es de bajo riesgo."},
     {t:"Alto riesgo: trombólisis sistémica inmediata",pts:0,sig:"n3",fb:"Sin hipotensión (<90 sostenida) es intermedio-alto: se vigila y se reserva la reperfusión."},
     {t:"Intermedio-alto: heparina no fraccionada y vigilar",pts:2,sig:"n3",fb:"Correcto (ESC 2019; AHA/ACC 2026: categoría C). La HNF se prefiere si quizá necesite reperfusión; si no, HBPM."}]},
   n3:{t:"A las 3 h: TA 78/50 con norepinefrina. ¿Qué haces?",
    pre:st=>{st.pam=58;st.fc=128},
    op:[{t:"Ahora es de alto riesgo: reperfusión sin demora",pts:2,sig:"fin",ef:st=>{st.pam=76;st.sat=93;st.esc={v:"a4c",vd:1.2,tapse:16}},fb:"Trombólisis de rescate. A las 2 h, TA 112/70 y el VD se reduce."},
     {t:"Bolo de 2 L de cristaloide para llenar el VD",pts:0,sig:"fin",ef:st=>{st.pam=50},fb:"El VD dilatado no tolera volumen: el septum comprime más al VI."},
     {t:"Mantener heparina y esperar 24 h la respuesta",pts:0,sig:"fin",ef:st=>{st.pam=48},fb:"El choque obstructivo no espera."}]}},
  fin:st=>"PAM final "+st.pam+" mmHg. VD/VI >1, McConnell y perfil A orientan a TEP; la hemodinámica decide la reperfusión.",
  ref:"ESC 2019 TEP (Konstantinides, Eur Heart J 2020;41:543) · AHA/ACC 2026 TEP (categorías A–E) · Mukherjee (ASE), JASE 2025;38:141 · KDIGO 2021 glomerulares (anticoagulación en membranosa)"}),
 caso({id:"pocus_c7",titulo:"Hidronefrosis en el injerto",
  intro:"Mujer de 41 años, trasplante renal hace 3 semanas. Cr 1.1 → 2.0 mg/dL en 4 días, sin fiebre, uresis baja.",
  st:{cr:2,uo:25,esc:{v:"inj",hn:2,L:11.5}},
  nodos:{
   n1:{t:"Hidronefrosis grado II nueva en el injerto y vejiga con 380 mL después de orinar. ¿Primer paso?",
    op:[{t:"Biopsia del injerto urgente por sospecha de rechazo",pts:0,sig:"n2",fb:"Antes de biopsiar, descarta lo simple: la vejiga llena puede dilatar el injerto."},
     {t:"Subir el tacrolimus ante un probable rechazo agudo",pts:0,sig:"n2",fb:"Sin diagnóstico, más tacrolimus puede empeorar la función (vasoconstricción)."},
     {t:"Sonda vesical y repetir el eco: puede ser retención",pts:2,sig:"n2",ef:st=>{st.esc={v:"vej",vol:60}},fb:"Correcto: el injerto denervado se dilata con la vejiga llena."}]},
   n2:{t:"Con la vejiga vacía, la hidronefrosis persiste; IR 0.72. ¿Siguiente?",
    pre:st=>{st.esc={v:"inj",hn:2,L:11.5}},
    op:[{t:"Obstrucción probable: busca la causa con urología",pts:2,sig:"n3",ef:st=>{st.esc={v:"inj",hn:2,lin:1,L:11.5}},fb:"Encuentras una colección perirrenal que comprime el uréter."},
     {t:"El IR de 0.72 confirma rechazo: bolos de esteroide",pts:0,sig:"n3",ef:st=>{st.esc={v:"inj",hn:2,lin:1,L:11.5}},fb:"El IR es inespecífico. Al revisar mejor aparece una colección perirrenal."},
     {t:"La dilatación leve del injerto es normal: dar de alta",pts:0,sig:"n3",ef:st=>{st.cr=2.6;st.esc={v:"inj",hn:3,lin:1,L:11.5}},fb:"Nueva y con Cr en ascenso no es normal: a los días, grado III y Cr 2.6."}]},
   n3:{t:"Colección anecoica de 8 cm, sin flujo, que comprime el uréter, a las 3 semanas. ¿Qué es lo más probable?",
    op:[{t:"Urinoma: siempre se resuelve sin intervenir",pts:0,sig:"fin",fb:"El urinoma suele ser más temprano y casi siempre requiere derivación o reparación."},
     {t:"Linfocele: drenaje percutáneo o fenestración",pts:2,sig:"fin",ef:st=>{st.cr=1.3;st.uo=80;st.esc={v:"inj",hn:1,L:11.5}},fb:"Típico entre 2 semanas y 6 meses. Tras el drenaje, la Cr baja a 1.3."},
     {t:"Hematoma agudo: transfundir y observar sin drenar",pts:0,sig:"fin",fb:"El hematoma es más temprano y ecogénico, no anecoico a las 3 semanas."}]}},
  fin:st=>"Cr final "+tN(st.cr,1)+" mg/dL. En el injerto: vejiga primero, luego obstrucción y colecciones; el IR solo no diagnostica.",
  ref:"KDIGO trasplante 2009 (vigente) · Comprehensive Clinical Nephrology 7.ª ed. (complicaciones quirúrgicas del trasplante)"}),
 caso({id:"pocus_c8",titulo:"Síndrome cardiorrenal: frío y húmedo",
  intro:"Hombre de 70 años con IC (FEVI 25 %). Disnea, extremidades frías, TA 98/62, lactato 2.8 mmol/L. Cr 1.6 → 2.4 mg/dL.",
  st:{pam:74,fc:106,sat:90,cr:2.4,uo:20,vx:3,esc:{v:"pel",m:"mm",mm:"epss",epss:16,ef:.2,txt:["EPSS 16 mm"],marca:marcaEpss(16)}},
  nodos:{
   n1:{t:"EPSS 16 mm, VTI 11 cm, B bilaterales y VExUS 3. ¿Fenotipo?",
    op:[{t:"Hipovolemia: el VTI bajo pide líquido",pts:0,sig:"n2",fb:"VExUS 3 y líneas B: está congestionado, no seco."},
     {t:"Choque distributivo con gasto cardiaco alto",pts:0,sig:"n2",fb:"VTI 11 cm es gasto bajo, no alto."},
     {t:"Bajo gasto con congestión: frío y húmedo",pts:2,sig:"n2",fb:"Correcto: falla de bomba con congestión venosa y pulmonar."}]},
   n2:{t:"¿Qué haces?",
    op:[{t:"Dobutamina y diurético de asa en infusión",pts:2,sig:"n3",ef:st=>{st.uo=120;st.pam=76;st.esc={v:"a4c",m:"dop",dop:"tsvi",gate:[54,42],vti:17,txt:["VTI 11 → 17"]}},fb:"El gasto sube (VTI 17) y aparece la respuesta diurética."},
     {t:"Bolo de 1 L para mejorar la perfusión renal",pts:0,sig:"n3",ef:st=>{st.sat=84;st.cr=2.8},fb:"Más presión venosa y edema: SpO₂ 84 % y la Cr sube."},
     {t:"Ultrafiltración de 300 mL/h sin soporte inotrópico",pts:0,sig:"n3",ef:st=>{st.pam=58},fb:"Sin gasto, retirar volumen rápido baja la PAM (CARRESS-HF: la UF no superó al diurético)."}]},
   n3:{t:"A las 48 h: VTI 17 cm, VExUS 1, Cr 1.9. ¿Qué significa?",
    pre:st=>{st.vx=1;st.cr=1.9},
    op:[{t:"La Cr alta todavía obliga a suspender el diurético",pts:0,sig:"fin",fb:"La Cr va bajando con la descongestión: no hay que frenar."},
     {t:"Mejor gasto y menos congestión: el riñón mejora",pts:2,sig:"fin",fb:"Correcto: menos presión venosa y más flujo anterógrado."},
     {t:"VExUS 1 significa hipovolemia: hay que dar líquido",pts:0,sig:"fin",fb:"VExUS 1 es poca congestión, no hipovolemia."}]}},
  fin:st=>"Cr final "+tN(st.cr,1)+" mg/dL. En el cardiorrenal, el POCUS separa el gasto (VTI, EPSS) de la congestión (VExUS, pulmón).",
  ref:"Argaiz, Cardiorenal Med 2023;13:372 · ESC IC 2021 y 2023 · CARRESS-HF, NEJM 2012;367:2296"}),
 caso({id:"pocus_c9",titulo:"Ventilación mecánica: distensibilidad de la VCI",
  intro:"Hombre de 60 años con neumonía, sedado, en VM controlada sin esfuerzo: VT 8 mL/kg, PEEP 8, ritmo sinusal. PAM 60 mmHg.",
  st:{pam:60,fc:104,sat:93,esc:{v:"vci",m:"mm",mm:"vci",vm:1,dmax:2,dmin:1.6,txt:["VCI EN VM","mín 1.6 · máx 2.0"]}},
  nodos:{
   n1:{t:"VCI 1.6 cm en espiración y 2.0 cm en inspiración. Distensibilidad (2.0 − 1.6)/1.6 = 25 %. ¿Interpretación?",
    op:[{t:"VCI de 2 cm: PAD alta, no responderá a volumen",pts:0,sig:"n2",fb:"En VM con presión positiva el diámetro absoluto no estima la PAD."},
     {t:"Distensibilidad >18 %: probable respondedor",pts:2,sig:"n2",fb:"Correcto (Barbier): en ventilación pasiva y VT ≥8 mL/kg."},
     {t:"No sirve: en VM solo vale la colapsabilidad",pts:0,sig:"n2",fb:"Al revés: en VM la VCI se distiende en inspiración."}]},
   n2:{t:"Antes de dar volumen, ¿qué revisas?",
    op:[{t:"Nada más: un índice positivo obliga a dar 2 L",pts:0,sig:"n3",ef:st=>{st.sat=88;st.esc={v:"pul",b:2}},fb:"Tras 2 L, B confluentes y la SpO₂ cae a 88 %."},
     {t:"Que tolere volumen: pulmón, VExUS y oxigenación",pts:2,sig:"n3",ef:st=>{st.pam=68;st.esc={v:"pul",b:0}},fb:"Perfil A y VExUS 0: das 500 mL y la PAM sube a 68."},
     {t:"Subir la PEEP a 15 para mejorar el retorno venoso",pts:0,sig:"n3",ef:st=>{st.pam=54},fb:"Más PEEP reduce el retorno venoso: la PAM baja."}]},
   n3:{t:"Al día siguiente, en presión soporte, respira con esfuerzo vigoroso; la VCI cambia 40 %. ¿Interpretación?",
    pre:st=>{st.esc={v:"vci",m:"mm",mm:"vci",dmax:2,dmin:1.2,txt:["VCI","respiración","con esfuerzo"]}},
    op:[{t:"Confirma que responde más: da otro bolo de líquido",pts:0,sig:"fin",fb:"Con esfuerzo inspiratorio los índices de VCI pierden validez."},
     {t:"Indica congestión venosa: inicia un diurético",pts:0,sig:"fin",fb:"Un cambio grande de diámetro no indica congestión."},
     {t:"No interpretable: el esfuerzo invalida el índice",pts:2,sig:"fin",fb:"Correcto: usa elevación de piernas con VTI."}]}},
  fin:st=>"PAM final "+st.pam+" mmHg. La VCI en VM solo vale con ventilación pasiva; aun así, pregunta si el paciente tolera el líquido.",
  ref:"Barbier, Intensive Care Med 2004;30:1740 · Feissel, Intensive Care Med 2004;30:1834 · Monnet, Intensive Care Med 2016;42:1935"}),
 caso({id:"pocus_c10",titulo:"VCI engañosa por presión abdominal alta",
  intro:"Mujer de 50 años con pancreatitis grave, 8 L de cristaloide, abdomen tenso, oliguria. VCI de 0.9 cm aplanada: “está seca”.",
  st:{pam:66,fc:112,sat:91,uo:10,esc:{v:"vci",dmax:.9,dmin:.8,nota:"VCI: ¿seca o comprimida?"}},
  nodos:{
   n1:{t:"¿Qué revisas antes de dar más líquido?",
    op:[{t:"Presión intravesical: la HIA aplasta la VCI",pts:2,sig:"n2",fb:"Correcto: la presión abdominal alta comprime la VCI y simula hipovolemia."},
     {t:"Nada: VCI <1 cm siempre es hipovolemia",pts:0,sig:"n2",fb:"No siempre: la compresión externa la achica."},
     {t:"Solo la TA: si es normal, basta para decidir",pts:0,sig:"n2",fb:"La TA no dice si el líquido ayuda o daña."}]},
   n2:{t:"Presión intravesical 24 mmHg, B bilaterales, yugular distendida sin colapso y porta pulsátil. ¿Diagnóstico?",
    pre:st=>{st.esc={v:"yug",lab:true}},
    op:[{t:"Hipovolemia con edema pulmonar no cardiogénico",pts:0,sig:"n3",fb:"La yugular distendida y la porta pulsátil contradicen la hipovolemia."},
     {t:"Síndrome compartimental abdominal con congestión",pts:2,sig:"n3",fb:"PIA >20 con disfunción orgánica nueva. La yugular confirma la congestión."},
     {t:"Hipertensión intraabdominal leve, sin repercusión",pts:0,sig:"n3",fb:"24 mmHg con oliguria es síndrome compartimental."}]},
   n3:{t:"¿Manejo?",
    op:[{t:"Descompresión: SNG, sedación, drenaje y balance negativo",pts:2,sig:"fin",ef:st=>{st.uo=45;st.pam=72;st.esc={v:"vci",dmax:1.9,dmin:1.6}},fb:"La PIA baja a 14 mmHg, la uresis mejora y la VCI ya se puede valorar."},
     {t:"Más cristaloide para vencer la compresión",pts:0,sig:"fin",ef:st=>{st.uo=5;st.sat=85},fb:"Más líquido sube la PIA: anuria y SpO₂ 85 %."},
     {t:"Vasopresor a dosis alta sin tocar el abdomen",pts:0,sig:"fin",ef:st=>{st.uo=8},fb:"La perfusión abdominal es PAM − PIA: sin descomprimir no mejora."}]}},
  fin:st=>"Uresis final "+st.uo+" mL/h. Si la VCI no es confiable, usa la yugular, el Doppler venoso y la presión intravesical.",
  ref:"WSACS 2013 (Kirkpatrick, Intensive Care Med 2013;39:1190) · Koratala y Argaiz, Am J Med 2024;137:e107 · Argaiz, Kidney360 2021;2:1326"}),
 caso({id:"pocus_c11",titulo:"FAV de alto flujo e insuficiencia cardiaca",
  intro:"Hombre de 52 años con trasplante renal funcional hace 4 años; conserva una FAV humerocefálica. Disnea progresiva y edema.",
  st:{fc:92,sat:94,esc:{v:"fav",d:9,qa:2600}},
  nodos:{
   n1:{t:"Flujo de la FAV 2.6 L/min; GC por VTI 8.4 L/min (Qa/GC 31 %). ¿Interpretación?",
    op:[{t:"Flujo bajo con alto riesgo de trombosis",pts:0,sig:"n2",fb:"2.6 L/min es flujo alto, no bajo."},
     {t:"Alto flujo: posible IC de gasto alto",pts:2,sig:"n2",fb:"Qa >2 L/min y Qa/GC >30 %: la fístula puede sostener la IC."},
     {t:"Normal para una FAV humeral",pts:0,sig:"n2",fb:"Una FAV humeral suele dar 1–1.5 L/min."}]},
   n2:{t:"Al ocluir la FAV, la FC baja de 92 a 74 lpm. ¿Qué indica?",
    op:[{t:"Repercusión hemodinámica real de la FAV",pts:2,sig:"n3",fb:"Signo de Nicoladoni-Branham positivo."},
     {t:"Estenosis de la vena de salida",pts:0,sig:"n3",fb:"La estenosis no produce esa respuesta de la FC."},
     {t:"Respuesta normal sin valor clínico",pts:0,sig:"n3",fb:"Una caída de 18 lpm es significativa."}]},
   n3:{t:"Tiene un trasplante funcional y no usa la fístula. ¿Plan?",
    op:[{t:"Angioplastia para aumentar todavía más el flujo",pts:0,sig:"fin",fb:"Aumentaría el problema."},
     {t:"Solo diurético, sin tocar la FAV",pts:1,sig:"fin",ef:st=>{st.sat=95},fb:"Alivia síntomas pero deja la causa."},
     {t:"Ligar la FAV o reducir su flujo (banding)",pts:2,sig:"fin",ef:st=>{st.fc=74;st.sat=97},fb:"Correcto: si no la necesita, la ligadura resuelve la sobrecarga."}]}},
  fin:st=>"FC final "+st.fc+" lpm. Una FAV de alto flujo puede causar IC de gasto alto; mide Qa y GC con el mismo equipo.",
  ref:"KDOQI 2019 accesos (Lok, AJKD 2020;75 Supl 2:S1) · Argaiz, Cardiorenal Med 2023;13:372 · Soler-Majoral, Cardiorenal Med 2026;16:37"}),
 caso({id:"pocus_c12",titulo:"Catéter yugular guiado por ultrasonido",
  intro:"Paciente con LRA que necesita TRRC urgente. Vas a colocar un catéter de hemodiálisis en la yugular interna derecha.",
  st:{esc:{v:"yug",comp:1}},
  nodos:{
   n1:{t:"En transversal: A redonda, pulsátil, no colapsa; B ovalada, lateral, colapsa al comprimir. ¿Cuál es cuál?",
    op:[{t:"B es la yugular interna; A, la carótida",pts:2,sig:"n2",fb:"Correcto: la vena es lateral y compresible; la carótida, medial y pulsátil."},
     {t:"A es la yugular: es redonda porque va llena",pts:0,sig:"n2",fb:"La estructura redonda, pulsátil y no compresible es la carótida."},
     {t:"Ambas son venas: punciona la mayor",pts:0,sig:"n2",fb:"Confundirlas lleva a punción carotídea."}]},
   n2:{t:"Al comprimir, la yugular no colapsa y tiene material ecogénico. ¿Qué haces?",
    pre:st=>{st.esc={v:"yug",tromb:1,comp:1}},
    op:[{t:"Es normal con presión venosa alta: sigue adelante",pts:0,sig:"n3",fb:"La PVC alta no deja material ecogénico: es trombo."},
     {t:"Puncionas igual con una aguja más gruesa",pts:0,sig:"n3",fb:"Puncionar un trombo arriesga embolia y falla del catéter."},
     {t:"Trombosis: cambia de sitio (izquierda o femoral)",pts:2,sig:"n3",ef:st=>{st.esc={v:"yug",aguja:1}},fb:"Correcto. En la yugular izquierda la vena colapsa bien."}]},
   n3:{t:"Ya en la vena, ¿cómo confirmas antes de dilatar?",
    op:[{t:"Sangre oscura en la jeringa basta",pts:0,sig:"fin",fb:"En hipoxemia o choque, la sangre arterial también se ve oscura."},
     {t:"Guía dentro de la vena en eje corto y largo",pts:2,sig:"fin",fb:"Correcto: ver la guía en la vena antes de dilatar evita canular la carótida."},
     {t:"La radiografía después de dilatar",pts:0,sig:"fin",fb:"Demasiado tarde: el dilatador ya lesionó la arteria si te equivocaste."}]}},
  fin:st=>"La ecografía en tiempo real reduce punciones arteriales y fallas; confirma siempre la guía en la vena.",
  ref:"KDOQI 2019 accesos · ASA 2020 acceso venoso central, Anesthesiology 2020;132:8"})];

/* =============== RETO RÁPIDO: se anima un patrón y lo nombras =============== */
const RX={
 hep:[["Hepática con S > D (normal)",{v:"hig",m:"dop",dop:"hep",g:0,gate:[38,20],txt:["V. HEPÁTICA"]},"S y D bajo la línea, S mayor."],
  ["Hepática con S < D (leve)",{v:"hig",m:"dop",dop:"hep",g:1,gate:[38,20],txt:["V. HEPÁTICA"]},"La S se achica frente a la D."],
  ["Hepática grave: S invertida",{v:"hig",m:"dop",dop:"hep",g:2,gate:[38,20],txt:["V. HEPÁTICA"]},"La S sube sobre la línea."]],
 porta:[["Porta normal (<30 %)",{v:"hig",m:"dop",dop:"porta",pul:.12,gate:[52,46],txt:["PORTA"]},"Flujo casi plano."],
  ["Porta leve (30–49 %)",{v:"hig",m:"dop",dop:"porta",pul:.4,gate:[52,46],txt:["PORTA"]},"Ondula, sin llegar a la mitad."],
  ["Porta grave (≥50 %)",{v:"hig",m:"dop",dop:"porta",pul:.85,gate:[52,46],txt:["PORTA"]},"Cae a menos de la mitad o toca la línea."]],
 ren:[["Intrarrenal continuo (sano)",{v:"rin",m:"dop",dop:"renal",g:0,col:1,gate:[40,46],txt:["INTRARRENAL"]},"Vena continua bajo la línea."],
  ["Intrarrenal bifásico (leve)",{v:"rin",m:"dop",dop:"renal",g:1,col:1,gate:[40,46],txt:["INTRARRENAL"]},"Vena con dos ondas, S y D."],
  ["Intrarrenal monofásico (D)",{v:"rin",m:"dop",dop:"renal",g:2,col:1,gate:[40,46],txt:["INTRARRENAL"]},"Solo queda la onda D."]],
 mit:[["Llenado normal (E/A ≈ 1.5)",{v:"a4c",m:"dop",dop:"mitral",E:80,A:55,gate:[61,56],txt:["FLUJO MITRAL"]},"E algo mayor que A."],
  ["Relajación lenta (E/A <0.8)",{v:"a4c",m:"dop",dop:"mitral",E:50,A:85,rel:1,gate:[61,56],txt:["FLUJO MITRAL"]},"A mayor que E."],
  ["Patrón restrictivo (E/A ≥2)",{v:"a4c",m:"dop",dop:"mitral",E:110,A:40,rest:1,gate:[61,56],txt:["FLUJO MITRAL"]},"E alta y picuda, A mínima."]],
 cor:[["TAPSE normal (≥17 mm)",{v:"a4c",m:"mm",mm:"tapse",tapse:23,txt:["MODO M"],marca:marcaTapse(23)},"Excursión ≥17 mm."],
  ["TAPSE bajo (<17 mm)",{v:"a4c",m:"mm",mm:"tapse",tapse:11,txt:["MODO M"],marca:marcaTapse(11)},"Excursión <17 mm."],
  ["EPSS alto (FEVI baja)",{v:"pel",m:"mm",mm:"epss",epss:16,ef:.2,txt:["MODO M"],marca:marcaEpss(16)},"La valva queda lejos del septum."]],
 vd:[["VD dilatado (VD/VI >1)",{v:"a4c",vd:1.8,tapse:11,lab:false},"El VD es más grande que el VI."],
  ["Taponamiento con derrame",{v:"sub",derr:3,tap:1,lab:false},"Derrame con colapso diastólico del VD."],
  ["Septum en D (sobrecarga)",{v:"pec",vd:1.6,dsig:2,lab:false},"El VI pierde su forma redonda."]],
 pul:[["Líneas A, horizontales",{v:"pul",b:0,lab:false},"Horizontales, repetidas: aire normal."],
  ["Líneas B, verticales",{v:"pul",b:1,lab:false},"Verticales desde la pleura."],
  ["Consolidación (tejido)",{v:"pul",b:3,lab:false},"Pulmón con aspecto de tejido."]],
 mm:[["Signo de la orilla del mar",{v:"pul",m:"mm",mm:"pul",txt:["MODO M"]},"Arena bajo la pleura: hay deslizamiento."],
  ["Signo del código de barras",{v:"pul",m:"mm",mm:"pul",desl:false,txt:["MODO M"]},"Solo líneas: no hay deslizamiento."],
  ["Derrame pleural (columna)",{v:"der",lab:false},"Anecoico sobre el diafragma, signo de la columna."]],
 rin:[["Hidronefrosis grado 1",{v:"rin",hn:1,lab:false,cal:false},"Solo la pelvis."],
  ["Hidronefrosis grado 2",{v:"rin",hn:2,lab:false,cal:false},"Pelvis y cálices, corteza conservada."],
  ["Hidronefrosis grado 3",{v:"rin",hn:3,lab:false,cal:false},"Cálices en balón, corteza delgada."]]};
const mezcla=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function reto(id,titulo,fams,n){
 const nodos={};for(let k=0;k<n;k++){nodos["r"+k]={pre:st=>{st.i=k;st.esc=st.q[k].esc},t:st=>"Ronda "+(k+1)+" de "+n+": ¿qué hallazgo se dibuja?",
  op:st=>{const q=st.q[k];return q.ops.map((o,j)=>({t:o,pts:j===q.ok?2:0,sig:k<n-1?"r"+(k+1):"fin",ef:s=>{s.bien+=j===q.ok?1:0},
   fb:(j===q.ok?"✔ ":"✘ Era: "+q.ops[q.ok]+". ")+q.exp}))}}}
 return{id,titulo,canvas:lien,anima:true,monitor:st=>[["Aciertos",st.bien+" / "+st.i,"ok"]],
  st:()=>{const q=[];for(let k=0;k<n;k++){const f=RX[fams[k%fams.length]],c=Math.floor(Math.random()*f.length),ord=mezcla([0,1,2]);
    q.push({esc:f[c][1],ops:ord.map(i=>f[i][0]),ok:ord.indexOf(c),exp:f[c][2]})}return{q:mezcla(q),i:0,bien:0}},
  nodos,inicio:"r0",fin:st=>"Acertaste "+st.bien+" de "+n+". Repite: cada vez salen patrones distintos.",
  ref:"Beaubien-Souligny 2020 · Nagueh (ASE) 2025 · Volpicelli 2012 / Demi 2023 · Mukherjee (ASE) 2025"}}
const RETOS=[reto("pocus_r1","Doppler venoso (VExUS)",["hep","porta","ren"],6),reto("pocus_r2","Corazón: E/A, TAPSE, EPSS, VD",["mit","cor","vd"],6),
 reto("pocus_r3","Pulmón y riñón",["pul","mm","rin"],6),reto("pocus_r4","Mixto",["hep","mit","pul","porta","cor","rin","ren","vd","mm"],9)];

/* =============== REGISTRO =============== */
const lam=(t,p)=>c=>tLamina(t,p,c);
taller({id:"pocus",icon:"🔊",titulo:"POCUS para nefrología",desc:"vistas con transductor y marcador, mediciones, pulmón, VExUS, riñón, accesos, calculadoras, casos y reto",grupo:"3 · Clínica",orden:95,
 abrir:back=>tMenu("🔊 POCUS PARA NEFROLOGÍA",'Para no ecocardiografistas. Cada lámina muestra <b>dónde va el transductor</b> (punto naranja = marcador) y la imagen que debes ver, animada. Integra siempre: <b>¿responde?</b> (VTI), <b>¿tolera?</b> (pulmón, VExUS) y <b>¿por qué?</b> (corazón).',[
  {icon:"🫀",t:"Vistas básicas",d:"paraesternal largo y corto, apical 4, subcostal y VCI",fn:b=>tMenu("🫀 VISTAS BÁSICAS","",[
   {icon:"1️⃣",t:"Paraesternal eje largo",fn:lam("Paraesternal eje largo",LV_PEL)},{icon:"2️⃣",t:"Paraesternal eje corto",fn:lam("Paraesternal eje corto",LV_PEC)},
   {icon:"3️⃣",t:"Apical 4 cámaras",fn:lam("Apical 4 cámaras",LV_A4C)},{icon:"4️⃣",t:"Subcostal",fn:lam("Subcostal",LV_SUB)},{icon:"5️⃣",t:"Vena cava inferior",fn:lam("Vena cava inferior",LV_VCI)}],b)},
  {icon:"📏",t:"Mediciones y su porqué",d:"TAPSE, S′, FEVI/EPSS, VCI, diastólica, VTI, derrame, VD",fn:b=>tMenu("📏 MEDICIONES","",[
   {icon:"📐",t:"TAPSE y S′ (función del VD)",fn:lam("TAPSE y S′",LM_TAPSE)},{icon:"💪",t:"FEVI visual y EPSS",fn:lam("FEVI y EPSS",LM_FEVI)},
   {icon:"🫙",t:"VCI: colapso y distensibilidad",fn:lam("VCI",LM_VCI)},{icon:"🌊",t:"Función diastólica (E/A, e′, E/e′, ASE 2025)",fn:lam("Función diastólica",LM_DIAS)},
   {icon:"⏱️",t:"VTI, gasto y elevación de piernas",fn:lam("VTI y gasto cardiaco",LM_VTI)},{icon:"💧",t:"Derrame y taponamiento",fn:lam("Derrame y taponamiento",LM_DERR)},
   {icon:"↔️",t:"VD/VI, McConnell y septum en D",fn:lam("Ventrículo derecho",LM_VD)}],b)},
  {icon:"🫁",t:"Pulmón",d:"líneas A y B, deslizamiento, 8 y 12 zonas, derrame, consolidación, BLUE",fn:lam("Pulmón",LP)},
  {icon:"🌊",t:"VExUS",d:"VCI, hepáticas, porta e intrarrenal, con Doppler animado",fn:lam("VExUS",LX)},
  {icon:"🫘",t:"Riñón, vejiga e injerto",d:"tamaño, ecogenicidad, hidronefrosis, volumen vesical, IR",fn:lam("Riñón y vejiga",LR)},
  {icon:"🩸",t:"Accesos: FAV y catéter yugular",d:"flujo, diámetro, alto flujo y punción guiada",fn:lam("Accesos vasculares",LA)},
  {icon:"🧮",t:"Calculadoras",d:"GC, ΔVTI, E/e′, VExUS, vejiga, LUS, VCI, PSAP, IR, FAV",fn:b=>tMenu("🧮 CALCULADORAS POCUS","",[
   {icon:"❤️",t:"Gasto cardiaco por VTI",fn:c=>tCalc(C_GC,c)},{icon:"🦵",t:"ΔVTI con elevación de piernas",fn:c=>tCalc(C_EPP,c)},
   {icon:"🌊",t:"E/e′ y función diastólica",fn:c=>tCalc(C_EE,c)},{icon:"🟣",t:"VExUS",fn:c=>tCalc(C_VX,c)},
   {icon:"🫗",t:"Volumen vesical",fn:c=>tCalc(C_VEJ,c)},{icon:"🫁",t:"LUS de 12 zonas",fn:c=>tCalc(C_LUS,c)},{icon:"8️⃣",t:"Pulmón de 8 zonas",fn:c=>tCalc(C_8Z,c)},
   {icon:"🫙",t:"VCI: colapsabilidad y distensibilidad",fn:c=>tCalc(C_VCI,c)},{icon:"📈",t:"PSAP por IT",fn:c=>tCalc(C_PSAP,c)},
   {icon:"🫘",t:"Índice de resistencia renal",fn:c=>tCalc(C_IR,c)},{icon:"🩸",t:"Flujo de la FAV",fn:c=>tCalc(C_FAV,c)}],b)},
  {icon:"🩺",t:"Casos",d:CASOS.length+" pacientes: el POCUS cambia la decisión",fn:b=>tCasos("Casos de POCUS",CASOS,b)},
  {icon:"🎯",t:"Reto rápido",d:"se anima un patrón y lo nombras",fn:b=>tCasos("Reto rápido POCUS",RETOS,b)}],back)});
if(typeof window!=="undefined")window.__POCUS={CASOS,RETOS,LAMINAS:{LV_PEL,LV_PEC,LV_A4C,LV_SUB,LV_VCI,LM_TAPSE,LM_FEVI,LM_VCI,LM_DIAS,LM_VTI,LM_DERR,LM_VD,LP,LX,LR,LA},esc,W2,ERR};
})();
