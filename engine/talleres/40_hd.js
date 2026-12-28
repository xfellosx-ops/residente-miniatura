/* ================= 🫀 TALLER: Hemodiálisis y hemodiafiltración =================
   Herramienta de guardia (prescribir / revisar) y aprendizaje con casos.
   Fuentes: Comprehensive Clinical Nephrology 7.ª ed., cap. 99 (Kuhlmann et al.: Daugirdas II, eKt/V por
   ecuación de tasa para FAV y catéter, metas de Kt/V, Na del baño ≤ 2–3 mmol/L sobre el sérico, K < 2 evitar,
   Ca 1.25–1.50, HCO3 35–40, UFR ideal < 10 mL/kg/h, HDF ≥ 23 L/1.73 m²); KDOQI HD adequacy 2015 (spKt/V meta 1.4,
   mínimo 1.2; stdKt/V meta 2.3, mínimo 2.1; HD 2×/sem si hay función residual relevante);
   Canaud & Davenport, Semin Dial 2022;35:413 (prescripción de HDF en línea); CONVINCE (Blankestijn, NEJM 2023;389:700);
   Dilaver & Ikizler, Clin Kidney J 2024;17:sfad210 (electrolitos personalizados); MyTEMP (Lancet 2022;400:1693);
   Depner & Daugirdas, JASN 1996;7:780 (nPCR); Leypoldt, Semin Dial 2004 (stdKt/V) y Daugirdas, Hemodial Int 2010 (corrección por UF);
   Watson, Am J Clin Nutr 1980 (agua corporal); Michaels 1966 (depuración con KoA); Hladunewich, JASN 2014 (embarazo);
   Armstrong, BMJ Open 2024;14:e075195 y Murea, Kidney Int Rep 2020;5:135 (HD incremental).
   Las pantallas imitan el ESTILO de un monitor de HD: sin logotipos ni marcas. Los modelos de Na/K/HCO3 post
   y el riesgo de hipotensión son DIDÁCTICOS: muestran tendencias, no sustituyen la medición. */

/* ---------- motor de cálculo (una sola fuente de verdad) ---------- */
function hdNum(x,d){const n=+x;return isFinite(n)?n:d}
// Dializadores genéricos (sin marcas). [id, texto, KoA urea in vitro (mL/min), superficie m², Kuf mL/h/mmHg]
const HD_DZ=[["bajo13","Bajo flujo 1.3 m² · KoA ~650",650,1.3,10],["af10","Alto flujo 1.0 m² · KoA ~700",700,1,45],
 ["af14","Alto flujo 1.4 m² · KoA ~1050",1050,1.4,55],["af17","Alto flujo 1.7 m² · KoA ~1250",1250,1.7,65],
 ["af19","Alto flujo 1.9 m² · KoA ~1400",1400,1.9,75],["af22","Alto flujo 2.2 m² · KoA ~1600",1600,2.2,80],
 ["mco","Corte medio (MCO) 1.7 m² · KoA ~1250",1250,1.7,50],["propio","El mío (abajo)",0,0,0]];
const HD_ACC=[["fav","FAV madura (aguja 15G)"],["favn","FAV nueva (aguja 17G)"],["injerto","Injerto (aguja 15–16G)"],["cvc","Catéter tunelizado"],["cvct","Catéter temporal"]];
const HD_MOD=[["hd","HD alto flujo"],["hdf","HDF postdilución"]];
const HD_ANTI=[["hnf","Heparina no fraccionada"],["hbpm","HBPM dosis única"],["sin","Sin heparina (lavados)"]];
function hdWatson(sexo,edad,talla,peso){return sexo==="f"?-2.097+.1069*talla+.2466*peso:2.447-.09516*edad+.1074*talla+.3362*peso}
function hdMichaels(qb,qd,koa){if(qb<=0||qd<=0||koa<=0)return 0;const z=qb/qd;if(Math.abs(1-z)<1e-4)return qb*koa/(qb+koa);
 const e=Math.exp(koa/qb*(1-z));return qb*(e-1)/(e-z)}
function hdDaugR(kv,th,uf,w){let R=.35;for(let i=0;i<40;i++)R=Math.min(.98,Math.max(.02,Math.exp(-(kv-(4-3.5*R)*uf/w))+.008*th));return R} // inversa de Daugirdas II
function hdDaug(R,th,uf,w){const a=R-.008*th;return a>0?-Math.log(a)+(4-3.5*R)*uf/w:NaN}
function hdStd(ekv,tmin,n,ufs,V){if(!(ekv>0))return 0;const e=1-Math.exp(-ekv),S=10080*e/tmin/(e/ekv+10080/(n*tmin)-1);const cor=1-(.74/n)*(ufs*n/V);return cor>.2?S/cor:S}
const hdK=x=>isFinite(x)?(+x).toFixed(1):"—"; // K siempre con un decimal (3.0, no 3)
function hdCalc(v){
 const peso=Math.max(20,hdNum(v.peso,70)),talla=Math.max(100,hdNum(v.talla,168)),edad=Math.max(16,hdNum(v.edad,55)),sexo=v.sexo||"m";
 const Vw=hdWatson(sexo,edad,talla,peso),V=Math.max(10,hdNum(v.vol,0)>0?+v.vol:Vw);
 const tmin=Math.max(30,hdNum(v.tmin,240)),th=tmin/60,qb=Math.max(50,hdNum(v.qb,350)),qd=Math.max(100,hdNum(v.qd,500));
 const dz=HD_DZ.find(d=>d[0]===v.dz)||HD_DZ[4],prop=dz[0]==="propio";
 const koa=prop?Math.max(100,hdNum(v.koa,1000)):dz[2],sup=prop?Math.max(.3,hdNum(v.sup,1.8)):dz[3],kuf=prop?Math.max(5,hdNum(v.kuf,60)):dz[4];
 const hto=Math.min(.6,Math.max(.15,hdNum(v.hto,33)/100)),acc=v.acc||"fav",cvc=acc==="cvc"||acc==="cvct";
 const qbw=qb*((1-hto)*.93+hto*.72);                                   // flujo de agua sanguínea
 const koaIv=koa*.85*(1+.1*Math.min(1,Math.max(0,(qd-500)/300)));    // KoA in vivo (~85 %); Qd 800 lo sube poco
 const kd=hdMichaels(qbw,qd,koaIv);
 const mod=v.mod||"hd",hdf=mod==="hdf",qsub=hdf?Math.max(0,hdNum(v.qsub,0)):0;
 const uf=Math.max(0,hdNum(v.uf,2.5)),qufn=uf*1000/tmin,qf=qsub+qufn;
 const kt=kd+qf*(1-kd/qbw);                                             // + convección (cribado de urea = 1)
 const rec=Math.min(.8,Math.max(0,hdNum(v.recirc,0)/100)),keff=kt*(1-rec)/(1-rec*kt/qb);
 const kru=Math.max(0,hdNum(v.kru,0)),n=Math.max(1,Math.min(7,hdNum(v.ses,3)));
 const kv=keff*tmin/(V*1000),R=hdDaugR(kv,th,uf,peso),urr=1-R;
 const ekv=cvc?kv-.47*kv/th+.02:kv-.6*kv/th+.03,etat=kv*tmin/(tmin+(cvc?22:35));
 const std=hdStd(ekv,tmin,n,uf,V),stdT=std+kru*10080/(V*1000);
 const ufr=uf*1000/th/peso;
 // Sodio: modelo de una poza; el Na sérico tiende al del baño. Donnan (≈0.95–0.97 sobre agua plasmática) y agua plasmática
 // (≈0.93) casi se cancelan: Na de equilibrio ≈ Na del baño (±2). Glucosada 5 % en la línea venosa = agua libre.
 const nap=hdNum(v.nap,140),nad=Math.min(160,Math.max(120,hdNum(v.nad,138)));
 const naEq=nad,dw=Math.max(0,hdNum(v.dw,0))/60,dna=keff;
 const naInf=dna*naEq/(dna+dw),nak=(dna+dw)/(V*1000),napost=naInf+(nap-naInf)*Math.exp(-nak*tmin),dna1=(naInf-nap)*(1-Math.exp(-nak*60));
 const kp=hdNum(v.kp,5.5),kdl=hdNum(v.kd,2),kpost=kdl+(kp-kdl)*Math.exp(-keff*tmin/(1.4*V*1000));
 const bp=hdNum(v.hco3p,21),bd=hdNum(v.hco3d,35),bpost=bd+(bp-bd)*Math.exp(-keff*tmin/(1.7*V*1000));
 const cad=hdNum(v.cad,1.25),temp=hdNum(v.temp,36.5),cond=nad/10+.03*(bd-32)/10;
 const ureaP=Math.max(1,hdNum(v.urea,150)),ureaPost=ureaP*R,bun=ureaP/2.14;
 // Presiones (didácticas): aguja/catéter, estenosis del retorno, coagulación
 const accf={fav:1,favn:1.45,injerto:1.05,cvc:1.15,cvct:1.3}[acc]||1,esten=Math.min(95,Math.max(0,hdNum(v.esten,0))),coag=Math.min(100,Math.max(0,hdNum(v.coag,0)));
 const pa=-Math.round(25+qb*.42*accf+(hdNum(v.flujoacc,0)?Math.max(0,qb-hdNum(v.flujoacc,0))*.8:0));
 const pv=Math.round(35+qb*.36*accf+esten*esten*.025+coag*1.3);
 const ffb=100*qf/qb,ffp=100*qf/(qb*(1-hto));
 const tmp=Math.round((qf*60)/(kuf*.5)+40+coag*1.6+(ffb>30?(ffb-30)*14:0)); // Kuf in vivo ≈ 50 % del in vitro (capa proteica)
 const vconv=(qsub*tmin+uf*1000)/1000,bsa=Math.sqrt(talla*peso/3600),vconvS=vconv*1.73/bsa;
 // Riesgo de hipotensión (puntaje didáctico 0–95)
 const pas=hdNum(v.pas,130),fr=v.fragil==="si";
 let rh=8+(ufr>13?35:ufr>10?20:ufr>8?8:0)+(temp>=36.5?10:temp<=35.5?-4:0)+(nad<nap-2?10:0)+(fr?15:0)+(pas<100?20:pas<120?8:0)+(bd>=38?4:0)-(hdf?3:0)+(cad<1.25?5:0);
 rh=Math.max(2,Math.min(95,rh));
 const dNa=napost-nap,desq=(v.primera==="si"||bun>100)&&urr>.45;
 const al=[];if(v.alarma)al.push(String(v.alarma));
 if(pa<-250)al.push("PRESIÓN ARTERIAL");if(pv>250)al.push("PRESIÓN VENOSA");if(tmp>300)al.push("TMP ALTA");
 if(hdf&&ffb>30)al.push("FF ALTA");if(ufr>13)al.push("UF RÁPIDA");if(Math.abs(dNa)>8)al.push("ΔNa > 8");
 if(kpost<3)al.push("K POST BAJO");if(bpost>30)al.push("ALCALOSIS POST");if(temp>37)al.push("TEMPERATURA");if(desq)al.push("DESEQUILIBRIO");
 return {peso,talla,edad,sexo,V,Vw,tmin,th,qb,qd,koa,koaIv,sup,kuf,hto,acc,cvc,qbw,kd,mod,hdf,qsub,uf,qufn,qf,kt,rec,keff,kru,n,kv,R,urr,ekv,etat,std,stdT,ufr,
  nap,nad,naEq,dw,napost,dna1,dNa,kp,kdl,kpost,bp,bd,bpost,cad,temp,cond,ureaP,ureaPost,bun,pa,pv,ffb,ffp,tmp,vconv,vconvS,bsa,pas,rh,desq,al,dzn:dz[1],anti:v.anti||"hnf",dwml:hdNum(v.dw,0)}
}
const hdNivKtv=k=>k<1.2?"bad":k<1.4?"warn":"ok";
const hdNivUfr=u=>u>13?"bad":u>10?"warn":"ok";
const hdNivRh=r=>r>=55?"bad":r>=30?"warn":"ok";
const hdNivNa=d=>Math.abs(d)>8?"bad":Math.abs(d)>6?"warn":"ok";

/* ---------- pantalla "estilo" monitor de HD (320×192; 160×96 lógicos ×2) ---------- */
function hdPx(x,X,Y,W,H,c){x.fillStyle=c;x.fillRect(X*2,Y*2,W*2,H*2)}
function hdTx(x,s,X,Y,c,px){return pTxt(x,s,X*2,Y*2,c,px||9)}
function hdLn(x,pts,c,w){x.strokeStyle=c;x.lineWidth=(w||2)*2;x.lineJoin="miter";x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0]*2,p[1]*2):x.moveTo(p[0]*2,p[1]*2));x.stroke()}
function hdGotas(x,pts,c,t,vel){ // puntos que viajan por la línea (flujo)
 let L=0;const seg=[];for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);L+=d}
 for(let k=0;k<4;k++){let s=((t*vel/1000)+k*L/4)%L;for(let i=0;i<seg.length;i++){if(s<=seg[i]){const f=s/seg[i],X=pts[i][0]+(pts[i+1][0]-pts[i][0])*f,Y=pts[i][1]+(pts[i+1][1]-pts[i][1])*f;hdPx(x,X-1,Y-1,2,2,c);break}s-=seg[i]}}}
function hdBomba(x,cx,cy,c,t,vel){hdPx(x,cx-7,cy-7,14,14,"#17283a");x.strokeStyle=c;x.lineWidth=3;x.beginPath();x.arc(cx*2,cy*2,12,0,7);x.stroke();
 const a=(t*vel/40000)%(Math.PI*2);for(let k=0;k<2;k++){const an=a+k*Math.PI;x.fillStyle=c;x.beginPath();x.arc(cx*2+Math.cos(an)*7,cy*2+Math.sin(an)*7,3,0,7);x.fill()}}
function hdMaq(x,v,t,oculta){
 const R=hdCalc(v),P=TPAL;t=t||0;x.fillStyle=P.scr;x.fillRect(0,0,320,192);
 hdPx(x,0,0,160,10,"#0b2338");hdTx(x,(R.hdf?"HDF POST":"HD")+" · "+tN(R.tmin,0)+" min",3,1.5,"#9fe8ff",9);
 const parp=R.al.length&&Math.floor(t/420)%2===0;
 if(R.al.length){hdPx(x,70,0,90,10,parp?"#7a1420":"#3a1018");pTxt(x,"⚠ "+R.al[0],230,3,parp?"#ffd2d2":"#ff8d8d",9,{al:"c",max:176})}
 else hdTx(x,oculta?"EN ESPERA":"EN TRATAMIENTO",oculta?116:106,1.5,oculta?"#9fe8ff":P.ok,9);
 // brazo / catéter
 hdPx(x,2,70,30,17,"#1d3550");hdPx(x,4,72,26,13,"#2b4a6b");
 if(R.cvc){hdPx(x,14,64,4,8,"#d8d8d8");hdTx(x,"CVC",8,78,"#bcd8f0",8)}else{x.strokeStyle="#8a3a5a";x.lineWidth=3;x.beginPath();x.moveTo(8,160);x.quadraticCurveTo(30,146,58,158);x.stroke();hdTx(x,"FAV",8,80,"#bcd8f0",8)}
 // línea arterial (roja) → bomba → dializador (entra arriba)
 const art=[[12,70],[12,30]],art2=[[20,15],[48,15],[48,20]];hdLn(x,art,P.rojo,2);hdGotas(x,art,"#ffb3b3",t,R.qb/8);
 hdBomba(x,16,24,P.rojo,t,R.qb);hdLn(x,[[20,17],[20,15],[48,15],[48,20]],P.rojo,2);hdGotas(x,art2,"#ffb3b3",t,R.qb/8);
 if(R.anti==="hnf"){hdPx(x,26,11,12,4,"#d8d8d8");hdPx(x,26,11,5,4,"#8fa7bd");hdTx(x,"HNF",26,5.5+5,"#d8d8d8",7);hdLn(x,[[32,15],[32,15]],"#d8d8d8",1)}
 // dializador (sangre arriba→abajo; dializado abajo→arriba)
 hdPx(x,43,20,12,50,"#132b40");const hc=R.hdf?Math.min(1,Math.max(0,(R.ffb-15)/20)):0,co=hdNum(v.coag,0)/100;
 for(let i=0;i<5;i++)hdPx(x,45+i*2,22,1,46,co>.5&&i%2===0?"#4a1118":hc>.7?"#7a1418":hc>.4?"#9e1f22":"#c42a2c");
 hdPx(x,43,20,12,2,"#2b4a6b");hdPx(x,43,68,12,2,"#2b4a6b");pTxt(x,tN(R.sup,1)+" m²",82,90,"#a8c4dc",8,{al:"r"});
 // dializado limpio (verde) entra abajo; efluente (amarillo) sale arriba: contracorriente
 const dlz=[[92,62],[58,62],[55,62]],efl=[[55,26],[58,26],[92,26]];hdLn(x,[[92,62],[55,62]],P.verde,2);hdLn(x,[[55,26],[92,26]],P.amar,2);
 hdGotas(x,dlz,"#bff5c8",t,R.qd/10);hdGotas(x,efl,"#fff2a8",t,R.qd/10);
 hdTx(x,"Qd "+tN(R.qd,0),62,65,"#9ff0b0",8);hdTx(x,"efluente",62,20,P.amar,8);
 // retorno venoso (azul) con cámara y pinza
 const ven=[[49,70],[49,82],[38,82],[38,76],[30,76]];hdLn(x,[[49,70],[49,82],[38,82]],P.azul,2);
 hdPx(x,34,74,8,12,"#17283a");hdPx(x,35,78,6,7,P.azul);if(co>.5)hdPx(x,36,79,4,3,"#4a1118");hdLn(x,[[34,79],[30,79],[30,72]],P.azul,2);
 hdGotas(x,[[49,70],[49,82],[42,82]],"#bcd8f0",t,R.qb/8);
 // sustitución postdilución (morada) hacia la cámara venosa
 if(R.hdf&&R.qsub>0){hdLn(x,[[86,62],[86,76],[38,76],[38,74]],P.morado,1.5);hdGotas(x,[[86,62],[86,76],[38,76]],"#d9b3ff",t,R.qsub/3);hdTx(x,"sust "+tN(R.qsub,0),60,78,"#d9b3ff",8)}
 hdTx(x,"Qb "+tN(R.qb,0),2,36,"#ffb3b3",8);
 // panel derecho de lecturas
 const fila=(i,lab,val,c)=>{hdTx(x,lab,96,12+i*9.5,"#8aa6c0",8);pTxt(x,val,316,(12+i*9.5)*2,c,9,{al:"r",max:126})};
 fila(0,"PA",R.pa+"",R.pa<-250?P.bad:R.pa<-200?P.warn:"#ffb3b3");
 fila(1,"PV",R.pv+"",R.pv>250?P.bad:R.pv>200?P.warn:"#a8d0ff");
 fila(2,"TMP",R.tmp+"",R.tmp>300?P.bad:R.tmp>250?P.warn:"#9fe8ff");
 fila(3,"COND",tN(R.cond,1),"#9fe8ff");fila(4,"TEMP",tN(R.temp,1)+"°",R.temp>37?P.bad:R.temp>=36.5?P.warn:P.ok);
 fila(5,"UF",tN(R.uf,1)+" L "+tN(R.uf*1000/R.th,0)+"/h",R.ufr>13?P.bad:R.ufr>10?P.warn:P.ok);
 fila(6,"Kt/V",oculta?"?":tN(R.kv,2),oculta?"#6f8aa3":hdNivKtv(R.kv)==="ok"?P.ok:hdNivKtv(R.kv)==="warn"?P.warn:P.bad);
 fila(7,"Na→",oculta?"?":tN(R.napost,0),oculta?"#6f8aa3":Math.abs(R.dNa)>8?P.bad:"#9fe8ff");
 // barra inferior
 hdPx(x,0,88.5,160,7.5,"#0b2338");
 if(oculta){pFila(x,[["URR ?","#6f8aa3"],["eKt/V ?","#6f8aa3"],["K→ ?","#6f8aa3"],["HCO₃→ ?","#6f8aa3"]],4,316,179,9);return}
 pFila(x,[["URR "+tN(R.urr*100,0)+"%",R.urr<.65?P.warn:P.ok],["eKt/V "+tN(R.ekv,2),R.ekv<1.05?P.warn:"#9fe8ff"],["K→"+R.kpost.toFixed(1),R.kpost<3?P.warn:"#9fe8ff"],["HCO₃→"+tN(R.bpost,0),R.bpost>30?P.warn:"#9fe8ff"]],4,316,179,9)}

/* ---------- 1. SIMULADOR ---------- */
const HD_CAMPOS_PX=[{k:"peso",lab:"Peso seco",u:"kg",v:70,step:1},{k:"talla",lab:"Talla",u:"cm",v:168,step:1},{k:"edad",lab:"Edad",u:"años",v:55,step:1},
 {k:"sexo",lab:"Sexo",v:"m",opts:[["m","Hombre"],["f","Mujer"]]}];
const HD_SIM={id:"hd_sim",titulo:"Simulador de máquina de HD",
 intro:'Mueve la prescripción y mira el monitor. <b>Estilo de monitor, sin marcas.</b> Na, K y HCO₃ post son modelos didácticos: mide siempre.',
 campos:[{k:"mod",lab:"Modalidad",v:"hd",opts:HD_MOD},{k:"acc",lab:"Acceso",v:"fav",opts:HD_ACC},
  {k:"qb",lab:"Qb sangre",u:"mL/min",v:350,step:25},{k:"qd",lab:"Qd dializado",u:"mL/min",v:500,step:50},
  {k:"tmin",lab:"Tiempo",u:"min",v:240,step:15},{k:"uf",lab:"UF total",u:"L",v:2.5,step:.1},
  {k:"dz",lab:"Dializador",v:"af19",opts:HD_DZ.map(d=>[d[0],d[1]])},{k:"koa",lab:"KoA del mío",u:"mL/min",v:1000,step:50},
  {k:"sup",lab:"Superficie del mío",u:"m²",v:1.8,step:.1},{k:"kuf",lab:"Kuf del mío",u:"mL/h/mmHg",v:60,step:5},
  {k:"qsub",lab:"Sustitución (HDF)",u:"mL/min",v:90,step:5},{k:"anti",lab:"Anticoagulación",v:"hnf",opts:HD_ANTI},
  {k:"nad",lab:"Na del baño",u:"mmol/L",v:138,step:1},{k:"kd",lab:"K del baño",u:"mmol/L",v:2,step:1},
  {k:"hco3d",lab:"HCO₃ del baño",u:"mmol/L",v:32,step:1},{k:"cad",lab:"Ca del baño",u:"mmol/L",v:1.25,step:.25},
  {k:"temp",lab:"Temperatura",u:"°C",v:36.5,step:.5},{k:"nap",lab:"Na pre",u:"mmol/L",v:138,step:1},
  {k:"kp",lab:"K pre",u:"mmol/L",v:5.5,step:.1},{k:"hco3p",lab:"HCO₃ pre",u:"mmol/L",v:21,step:1},
  {k:"urea",lab:"Urea pre",u:"mg/dL",v:150,step:5},{k:"hto",lab:"Hematocrito",u:"%",v:33,step:1},
  {k:"pas",lab:"TAS pre",u:"mmHg",v:135,step:5},{k:"fragil",lab:"Cardiópata / diabético frágil",v:"no",opts:[["no","No"],["si","Sí"]]},
  {k:"recirc",lab:"Recirculación",u:"%",v:0,step:5},{k:"esten",lab:"Estenosis del retorno",u:"%",v:0,step:10},
  {k:"coag",lab:"Coagulación del circuito",u:"%",v:0,step:10},{k:"ses",lab:"Sesiones por semana",v:3,step:1},
  {k:"kru",lab:"Kru residual (urea)",u:"mL/min",v:0,step:.5}].concat(HD_CAMPOS_PX),
 pantalla:(x,v)=>{hdMaq(x,v,Date.now());try{tMaqAl(x.canvas,hdCalc(v).al)}catch(e){}},anima:(x,v,t)=>{hdMaq(x,v,t);try{tMaqAl(x.canvas,hdCalc(v).al)}catch(e){}},
 calc:v=>{const R=hdCalc(v),o=[];
  o.push({lab:"Depuración del dializador (Michaels)",val:R.kd,u:"mL/min",d:0,nivel:"ok",nota:"Con convección y recirculación: K efectiva "+tN(R.keff,0)+" mL/min. KoA in vivo ≈ "+tN(R.koaIv,0)+"."});
  o.push({lab:"spKt/V previsto",val:R.kv,d:2,nivel:hdNivKtv(R.kv),nota:"V de Watson "+tN(R.V,1)+" L. Meta 1.4; mínimo 1.2 (3×/sem)."});
  o.push({lab:"URR prevista",val:R.urr*100,u:"%",d:0,nivel:R.urr<.65?"warn":"ok",nota:"Urea post ≈ "+tN(R.ureaPost,0)+" mg/dL. Meta ≥ 65–70 %."});
  o.push({lab:"eKt/V (ecuación de tasa)",val:R.ekv,d:2,nivel:R.ekv<1.05?"warn":"ok",nota:"Tattersall: "+tN(R.etat,2)+". "+(R.cvc?"Catéter: menos rebote.":"FAV: incluye recirculación cardiopulmonar.")});
  o.push({lab:"stdKt/V semanal",val:R.stdT,d:2,nivel:R.stdT<2.1?"bad":R.stdT<2.3?"warn":"ok",nota:R.n+" sesiones, corregido por UF"+(R.kru?" + Kru":"")+". Meta 2.3; mínimo 2.1."});
  o.push({lab:"Tasa de UF",val:R.ufr,u:"mL/kg/h",d:1,nivel:hdNivUfr(R.ufr),nota:"Ideal < 10; > 13 se asocia a más mortalidad."});
  if(R.hdf){o.push({lab:"Volumen convectivo",val:R.vconv,u:"L/sesión",d:1,nivel:R.vconvS<23?"warn":"ok",nota:"= "+tN(R.vconvS,1)+" L/1.73 m². CONVINCE: meta ≥ 23 L."});
   o.push({lab:"Fracción de filtración (Qf/Qb)",val:R.ffb,u:"%",d:0,nivel:R.ffb>33?"bad":R.ffb>30?"warn":"ok",nota:"Sobre plasma: "+tN(R.ffp,0)+" %. Sustitución ≈ 25–30 % del Qb."})}
  o.push({lab:"Na post estimado",val:R.napost,u:"mmol/L",d:1,nivel:hdNivNa(R.dNa),nota:"Cambio "+(R.dNa>0?"+":"")+tN(R.dNa,1)+". Na de equilibrio "+tN(R.naEq,1)+"."});
  o.push({lab:"K post estimado",val:hdK(R.kpost),u:"mmol/L",nivel:R.kpost<3?"bad":R.kpost<3.5?"warn":"ok",nota:"Rebota 30 % o más en 1–2 h. Baño < 2 aumenta arritmias."});
  o.push({lab:"HCO₃ post estimado",val:R.bpost,u:"mmol/L",d:0,nivel:R.bpost>30?"warn":"ok",nota:"Alcalosis post: ↓ Ca iónico, ↓ K, arritmia."});
  o.push({lab:"Riesgo de hipotensión",val:R.rh>=55?"alto":R.rh>=30?"moderado":"bajo",nivel:hdNivRh(R.rh),nota:"Puntaje didáctico: UF, temperatura, Na, TAS, fragilidad."});
  o.push({lab:"Presiones PA / PV / TMP",val:R.pa+" / "+R.pv+" / "+R.tmp,u:"mmHg",nivel:R.pa<-250||R.pv>250||R.tmp>300?"bad":"ok",nota:"PA −80 a −250; PV +50 a +250. Vale la tendencia."});
  o.push({lab:"Conductividad",val:R.cond,u:"mS/cm",d:1,nivel:"ok",nota:"≈ Na del baño / 10."});
  if(R.al.length)o.push({lab:"Alarmas",val:R.al.join(" · "),nivel:"bad"});return o},
 formula:'<b>Agua sanguínea</b> Qbw = Qb × [(1−Hto)·0.93 + Hto·0.72].<br><b>Michaels</b>: K<sub>d</sub> = Qbw·(e<sup>Z</sup>−1)/(e<sup>Z</sup>−Qbw/Qd), Z = KoA/Qbw·(1−Qbw/Qd).<br>'+
  '<b>Convección</b>: K = K<sub>d</sub> + Q<sub>f</sub>·(1 − K<sub>d</sub>/Qbw). <b>Recirculación</b>: K<sub>ef</sub> = K·(1−R)/(1−R·K/Qb).<br>'+
  '<b>spKt/V</b> = K<sub>ef</sub>·t/V (V de Watson). <b>Daugirdas II</b>: −ln(R−0.008t) + (4−3.5R)·UF/P.<br>'+
  '<b>eKt/V</b> = spKt/V − 0.6·spKt/V/t + 0.03 (FAV) o − 0.47·…/t + 0.02 (catéter).<br>'+
  '<b>Na</b>(t) = Na<sub>eq</sub> + (Na<sub>0</sub>−Na<sub>eq</sub>)·e<sup>−D·t/V</sup>, D ≈ K<sub>ef</sub>; Na<sub>eq</sub> ≈ Na<sub>baño</sub> (Donnan y agua plasmática casi se cancelan).<br>'+
  '<small>K y HCO₃ post usan volúmenes aparentes de 1.4 y 1.7 × V; presiones, TMP y riesgo de hipotensión son modelos didácticos para ver tendencias.</small>',
 ref:"CCN 7.ª ed. cap. 99 · KDOQI HD adequacy 2015 · Canaud & Davenport, Semin Dial 2022 · CONVINCE, NEJM 2023 · Dilaver & Ikizler, CKJ 2024"};

/* ---------- 2. PRIMERA PRESCRIPCIÓN (paciente crónico que inicia) ---------- */
const HD_PRIMERA={id:"hd_primera",titulo:"Primera prescripción de HD",
 intro:'Paso a paso para el paciente que <b>inicia</b> HD crónica. La pantalla muestra la sesión que te propongo. Ajusta a tu unidad y a la clínica.',
 campos:[{k:"peso",lab:"Peso actual",u:"kg",v:74,step:.5},{k:"pseco",lab:"Peso seco estimado",u:"kg",v:70,step:.5},
  {k:"talla",lab:"Talla",u:"cm",v:168,step:1},{k:"edad",lab:"Edad",u:"años",v:55,step:1},{k:"sexo",lab:"Sexo",v:"m",opts:[["m","Hombre"],["f","Mujer"]]},
  {k:"acc",lab:"Acceso",v:"cvc",opts:HD_ACC},{k:"sesion",lab:"Sesión número",v:"1",opts:[["1","1.ª"],["2","2.ª"],["3","3.ª"],["cron","Ya crónica (≥ 4.ª)"]]},
  {k:"urea",lab:"Urea pre",u:"mg/dL",v:280,step:10},{k:"nap",lab:"Na sérico",u:"mmol/L",v:136,step:1},{k:"kp",lab:"K sérico",u:"mmol/L",v:5.6,step:.1},
  {k:"hco3p",lab:"HCO₃ sérico",u:"mmol/L",v:16,step:1},{k:"diur",lab:"Diuresis",u:"mL/día",v:900,step:100},{k:"kru",lab:"Kru medido (urea)",u:"mL/min",v:0,step:.5},
  {k:"sangra",lab:"Riesgo de sangrado",v:"no",opts:[["no","Habitual"],["alto","Alto / sangrado activo"]]},
  {k:"fragil",lab:"Cardiópata o frágil",v:"no",opts:[["no","No"],["si","Sí"]]},{k:"edema",lab:"Edema pulmonar",v:"no",opts:[["no","No"],["si","Sí"]]}],
 _plan:v=>{const peso=Math.max(20,hdNum(v.peso,74)),ps=Math.max(20,hdNum(v.pseco,70)),urea=hdNum(v.urea,280),bun=urea/2.14,acc=v.acc||"cvc",ses=String(v.sesion||"1");
  const cvc=acc==="cvc"||acc==="cvct",prim=ses!=="cron",alto=bun>100;
  const tmin=ses==="1"?(alto?120:150):ses==="2"?180:ses==="3"?210:240;
  const qbCron={fav:375,favn:250,injerto:350,cvc:325,cvct:300}[acc]||300;
  const dz=prim&&ses!=="3"?"af14":"af19",base={peso,talla:v.talla,edad:v.edad,sexo:v.sexo,acc,dz,tmin,qd:500,uf:0,primera:prim?"si":"no",urea};
  let qb=qbCron;if(prim&&alto){const meta=ses==="1"?.4:ses==="2"?.5:.6;qb=100;for(let q=100;q<=qbCron;q+=25){if(hdCalc(Object.assign({},base,{qb:q})).urr<=meta+.02)qb=q}}
  const exc=Math.max(0,peso-ps),ufMax=(v.fragil==="si"?8:10)*peso*tmin/60/1000;let uf=Math.min(exc+.3,ufMax);if(prim&&v.edema!=="si")uf=Math.min(uf,2);uf=Math.max(0,Math.floor(uf*10)/10);
  const kp=hdNum(v.kp,5.6),hp=hdNum(v.hco3p,16),nap=hdNum(v.nap,136);
  const kd=kp>5?2:kp>=4?(v.fragil==="si"?3:2):3,hd=hp<18&&prim?32:hp<22?35:hp<=26?32:30,nad=nap<130?Math.max(130,nap+4):nap>150?Math.min(150,nap-4):Math.min(140,Math.max(135,Math.round(nap)));
  return Object.assign(base,{qb,uf,kd,hco3d:hd,nad,nap,kp,hco3p:hp,cad:1.25,temp:36,anti:v.sangra==="alto"?"sin":"hnf",kru:hdNum(v.kru,0),fragil:v.fragil,exc,bun,alto,ses,prim,cvc})},
 pantalla:(x,v)=>hdMaq(x,HD_PRIMERA._plan(v),Date.now()),anima:(x,v,t)=>hdMaq(x,HD_PRIMERA._plan(v),t),
 calc:v=>{const p=HD_PRIMERA._plan(v),R=hdCalc(p),o=[],peso=p.peso;
  o.push({lab:"1 · Peso seco y UF",val:tN(p.uf,1)+" L hoy",nivel:R.ufr>10?"warn":"ok",nota:"Exceso "+tN(p.exc,1)+" kg. Tasa "+tN(R.ufr,1)+" mL/kg/h. Llega al peso seco en varias sesiones; reevalúa cada semana."});
  o.push({lab:"2 · Tiempo",val:p.tmin,u:"min",d:0,nivel:"ok",nota:p.prim?"Sube 30–60 min por sesión hasta ≥ 240 (≥ 12 h/semana).":"Crónico: ≥ 4 h; nunca < 3 h si la función residual es baja."});
  o.push({lab:"3 · Qb",val:p.qb,u:"mL/min",d:0,nivel:"ok",nota:(p.prim&&p.alto?"Elegido para URR ≈ "+tN(R.urr*100,0)+" % (desequilibrio). ":"")+
   ({fav:"FAV madura: aguja 15G, Qb 350–400.",favn:"FAV nueva: 17G y Qb 200–250; sube 50 por semana si no hay infiltración.",injerto:"Injerto: 15–16G, Qb 350–400.",cvc:"Catéter tunelizado: Qb 300–350 si las presiones lo permiten.",cvct:"Catéter temporal: Qb 250–300; vigila PA y recirculación."}[p.acc])});
  o.push({lab:"4 · Dializador",val:p.dz==="af14"?"alto flujo 1.4 m²":"alto flujo 1.8–1.9 m²",nivel:"ok",nota:"spKt/V previsto "+tN(R.kv,2)+"; crónico meta 1.4 (mínimo 1.2)."});
  o.push({lab:"5 · Baño",val:"Na "+p.nad+" · K "+p.kd+" · HCO₃ "+p.hco3d+" · Ca 1.25",nivel:"ok",
   nota:(p.nap<130||p.nap>150?"Disnatremia: no cambies > 8 mmol/L en 24 h (ve “Disnatremias”). ":"Na del baño ≤ 2–3 sobre el sérico. ")+(p.hco3p<15&&p.prim?"Acidosis grave: no la corrijas de golpe (tetania, hipoventilación).":"")});
  o.push({lab:"6 · Anticoagulación",val:p.anti==="sin"?"sin heparina":"HNF",nivel:p.anti==="sin"?"warn":"ok",
   nota:p.anti==="sin"?"Lavados de 100–200 mL de SSN cada 15–30 min y Qb alto; alternativa: citrato regional.":"Bolo 25–50 UI/kg (≈ "+tN(Math.round(peso*35/100)*100,0)+" UI) + 500–1500 UI/h (o bolos de 1000 UI); con FAV suspende 30–60 min antes del final. HBPM: dosis única por la línea arterial al inicio. TIH: sin heparina."});
  o.push({lab:"7 · Temperatura",val:"36.0–36.5 °C",nivel:"ok",nota:"Si hay hipotensión: 0.5 °C bajo su temperatura (mínimo 35.5). MyTEMP: enfriar a todos no redujo eventos CV."});
  const kru=p.kru||0,diur=hdNum(v.diur,900),cand=(kru>=3||(!kru&&diur>=500));
  const R2=hdCalc(Object.assign({},p,{tmin:240,qb:Math.max(p.qb,{fav:375,favn:250,injerto:350,cvc:325,cvct:300}[p.acc]||300),dz:"af19",ses:2,uf:Math.min(3,p.uf+1)}));
  const falta=Math.max(0,(2.1-R2.std)*R2.V*1000/10080),llega=R2.stdT>=2.1;
  o.push({lab:"8 · ¿HD incremental (2×/semana)?",val:cand?(llega?"candidato":"posible: falta Kru"):"3×/semana",nivel:cand&&llega?"ok":"warn",
   nota:cand?"stdKt/V 2 × 4 h"+(kru?" + Kru":"")+": "+tN(R2.stdT,2)+" (meta ≥ 2.1; requiere Kru ≈ "+tN(falta,1)+" mL/min). Sin sobrecarga ni K alto. Mide Kru cada 1–3 meses.":"Kru < 3 mL/min o diuresis < 500 mL/día: dosis completa."});
  o.push({lab:"9 · Desequilibrio",val:p.alto&&p.prim?"riesgo: URR ≤ "+(p.ses==="1"?"40":p.ses==="2"?"50":"60")+" %":"riesgo bajo",nivel:p.alto&&p.prim?"warn":"ok",
   nota:"BUN pre "+tN(p.bun,0)+" mg/dL. Sesiones cortas y diarias al inicio, Qb bajo, Na del baño ≥ sérico."});
  return o},
 formula:'<b>BUN</b> = urea / 2.14. <b>URR</b> prevista con Daugirdas II inverso y la V de Watson.<br><b>Qb para desequilibrio</b>: el mayor Qb que da URR ≈ 40 % (1.ª), 50 % (2.ª), 60 % (3.ª) con dializador de 1.4 m².<br>'+
  '<b>UF</b> ≤ 10 mL/kg/h (8 si es frágil); primeras sesiones ≤ 2 L salvo edema pulmonar.<br><b>K del baño</b>: K &gt; 5 → 2; 4–5 → 2–3; &lt; 4 → 3 o más (Dilaver & Ikizler 2024).<br>'+
  '<b>HCO₃ del baño</b>: sérico &lt; 22 → 34–35 (primeras sesiones con HCO₃ &lt; 18: 32); 22–26 → 32; &gt; 26 → &lt; 32.<br><b>Incremental</b>: Kru (urea) ≥ 3 mL/min o diuresis ≥ 500 mL/día, stdKt/V total ≥ 2.1.',
 ref:"CCN 7.ª ed. cap. 99 · KDOQI HD adequacy 2015 · Dilaver & Ikizler, CKJ 2024 · Murea, Kidney Int Rep 2020 · MyTEMP, Lancet 2022"};

/* ---------- 2b. PRIMERA SESIÓN / PREDICTOR ----------
   Predice lo que va a pasar en la sesión antes de conectarla: URR, BUN, Na, K y HCO₃ post,
   con cada fórmula a la vista. Pensado para el paciente que se dializa por PRIMERA vez
   (riesgo de desequilibrio) y para cualquier sesión en la que importe el sodio o el potasio. */
function hdPred(v){
 const peso=Math.max(20,hdNum(v.peso,70)),talla=Math.max(100,hdNum(v.talla,168)),edad=Math.max(16,hdNum(v.edad,55)),sexo=v.sexo||"m";
 const Vw=hdWatson(sexo,edad,talla,peso),V=Math.max(10,hdNum(v.vol,0)>0?+v.vol:Vw);
 const tmin=Math.max(30,hdNum(v.tmin,150)),th=tmin/60,qb=Math.max(50,hdNum(v.qb,250)),qd=Math.max(100,hdNum(v.qd,500));
 const dz=HD_DZ.find(d=>d[0]===v.dz)||HD_DZ[2],prop=dz[0]==="propio",koa=prop?Math.max(100,hdNum(v.koa,1000)):dz[2];
 const hto=Math.min(.6,Math.max(.15,hdNum(v.hto,30)/100));
 const qbw=qb*((1-hto)*.93+hto*.72);                 // flujo de agua sanguínea
 const koaIv=koa*.85;                                 // KoA in vivo ≈ 85 % del in vitro
 const kd=hdMichaels(qbw,qd,koaIv);                   // Michaels 1966
 const uf=Math.max(0,hdNum(v.uf,1.5)),qufn=uf*1000/tmin;
 const kt=kd+qufn*(1-kd/qbw);                         // + convección (cribado de urea = 1)
 const kv=kt*tmin/(V*1000);                           // spKt/V "de reloj"
 const R=hdDaugR(kv,th,uf,peso),urr=1-R;              // Daugirdas II (inversa) → R y URR
 const spkv=hdDaug(R,th,uf,peso);                     // Daugirdas II directa (comprobación)
 const cvc=(v.acc||"cvc")==="cvc"||v.acc==="cvct";
 const ekv=cvc?kv-.47*kv/th+.02:kv-.6*kv/th+.03;
 const bun=Math.max(5,hdNum(v.bun,100)),bunPost=bun*R,urea=bun*2.14;
 const nap=hdNum(v.nap,135),nad=Math.min(160,Math.max(120,hdNum(v.nad,138)));
 const donnan=v.donnan==="si",naEq=donnan?.967*nad:nad;     // Gibbs-Donnan sobre el agua plasmática (debatido)
 const fr=1-Math.exp(-kv);                                   // fracción de equilibrio alcanzada
 const napost=nap+(naEq-nap)*fr,dNa=napost-nap;
 const kp=hdNum(v.kp,5.5),kdl=hdNum(v.kd,2),kpost=kdl+(kp-kdl)*Math.exp(-kv/1.4),kreb=kpost+.3*(kp-kpost);
 const bp=hdNum(v.hco3p,18),bd=hdNum(v.hco3d,32),bpost=bd+(bp-bd)*Math.exp(-kv/1.7);
 const cron=v.cron||"cron",limNa=cron==="aguda"?12:cron==="cronb"?10:8;
 const ufr=uf*1000/th/peso;
 // Qb que deja la URR en la meta de la primera sesión (desequilibrio)
 const ses=String(v.sesion||"cron");
 const metaUrr=ses==="1"?(bun>100?.4:.5):ses==="2"?(bun>100?.5:.6):ses==="3"?(bun>100?.6:.65):.7;
 const qbMax=ses==="1"?250:ses==="2"?300:ses==="3"?350:400;   // primeras sesiones: Qb bajo
 let qbSug=150,qbCorto=true;
 for(let q=150;q<=qbMax;q+=25){const u=hdPredUrr(Object.assign({},v,{qb:q})),kq=-Math.log(Math.max(.01,1-u)),
  dq=Math.abs(naEq-nap)*(1-Math.exp(-kq));if(u<=metaUrr+.02&&dq<=limNa){qbSug=q;qbCorto=false}}
 const desq=bun>100&&urr>metaUrr+.05;
 return {peso,talla,edad,sexo,V,Vw,tmin,th,qb,qd,koa,koaIv,qbw,kd,uf,qufn,kt,kv,R,urr,spkv,ekv,cvc,bun,bunPost,urea,
  nap,nad,naEq,donnan,fr,napost,dNa,kp,kdl,kpost,kreb,bp,bd,bpost,limNa,cron,ufr,metaUrr,qbSug,qbCorto,desq,dzn:dz[1]}}
function hdPredUrr(v){try{const peso=Math.max(20,hdNum(v.peso,70)),talla=Math.max(100,hdNum(v.talla,168)),edad=Math.max(16,hdNum(v.edad,55));
 const V=Math.max(10,hdWatson(v.sexo||"m",edad,talla,peso)),tmin=Math.max(30,hdNum(v.tmin,150)),th=tmin/60;
 const dz=HD_DZ.find(d=>d[0]===v.dz)||HD_DZ[2],koa=dz[0]==="propio"?Math.max(100,hdNum(v.koa,1000)):dz[2];
 const hto=Math.min(.6,Math.max(.15,hdNum(v.hto,30)/100)),qb=Math.max(50,hdNum(v.qb,250)),qbw=qb*((1-hto)*.93+hto*.72);
 const kd=hdMichaels(qbw,Math.max(100,hdNum(v.qd,500)),koa*.85),uf=Math.max(0,hdNum(v.uf,1.5)),qufn=uf*1000/tmin;
 const kt=kd+qufn*(1-kd/qbw);return 1-hdDaugR(kt*tmin/(V*1000),th,uf,peso)}catch(e){return 1}}
const HD_PRED={id:"hd_pred",titulo:"Primera sesión / predictor",
 intro:'Antes de conectar: <b>qué va a pasar</b> con la urea, el sodio, el potasio y el bicarbonato con esta prescripción. Pensado para la <b>primera diálisis</b> (riesgo de desequilibrio) y para cualquier sesión con disnatremia. Cada resultado trae su fórmula; <b>mide siempre</b>.',
 campos:[{k:"sesion",lab:"Sesión",v:"1",opts:[["1","1.ª (nunca dializado)"],["2","2.ª"],["3","3.ª"],["cron","Ya crónica"]]},
  {k:"peso",lab:"Peso",u:"kg",v:70,step:.5},{k:"talla",lab:"Talla",u:"cm",v:168,step:1},
  {k:"edad",lab:"Edad",u:"años",v:55,step:1},{k:"sexo",lab:"Sexo",v:"m",opts:[["m","Hombre"],["f","Mujer"]]},
  {k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},{k:"acc",lab:"Acceso",v:"cvct",opts:HD_ACC},
  {k:"bun",lab:"BUN prediálisis",u:"mg/dL",v:120,step:5},{k:"nap",lab:"Na prediálisis",u:"mmol/L",v:132,step:1},
  {k:"kp",lab:"K prediálisis",u:"mmol/L",v:6,step:.1},{k:"hco3p",lab:"HCO₃ prediálisis",u:"mmol/L",v:16,step:1},
  {k:"tmin",lab:"Duración",u:"min",v:120,step:15},{k:"qb",lab:"Qb sangre",u:"mL/min",v:200,step:25},
  {k:"qd",lab:"Qd dializado",u:"mL/min",v:500,step:50},
  {k:"dz",lab:"Dializador (KoA)",v:"af14",opts:HD_DZ.map(d=>[d[0],d[1]])},
  {k:"koa",lab:"KoA del mío",u:"mL/min",v:1000,step:50,ver:v=>v.dz==="propio"},
  {k:"uf",lab:"UF total",u:"L",v:1.5,step:.1},
  {k:"nad",lab:"Na del baño",u:"mmol/L",v:138,step:1},{k:"kd",lab:"K del baño",u:"mmol/L",v:2,step:.5},
  {k:"hco3d",lab:"HCO₃ del baño",u:"mmol/L",v:32,step:1},
  {k:"cron",lab:"Hiponatremia",v:"cron",opts:[["cron","Crónica, alto riesgo (límite 8)"],["cronb","Crónica sin factores de riesgo (límite 10)"],["aguda","Aguda (&lt; 48 h) o Na normal"]]},
  {k:"donnan",lab:"Corrección de Gibbs-Donnan",v:"no",opts:[["no","No (Na equilibrio ≈ Na del baño)"],["si","Sí (× 0.967 sobre el agua plasmática)"]]}],
 pantalla:(x,v)=>hdMaq(x,hdPredSim(v),Date.now()),anima:(x,v,t)=>hdMaq(x,hdPredSim(v),t),
 botones:[{t:"▶ PASAR AL SIMULADOR",fn:(v,back)=>{const S=tS();S.calc=S.calc||{};S.calc.hd_sim=Object.assign({},S.calc.hd_sim||{},hdPredSim(v));save();tCalc(HD_SIM,back)}}],
 calc:v=>{const P=hdPred(v),o=[],prim=String(v.sesion||"1")!=="cron";
  o.push({lab:"Depuración del dializador (Michaels)",val:P.kd,u:"mL/min",d:0,nivel:"ok",
   nota:"K = Qbw·(e^Z − 1)/(e^Z − Qbw/Qd), Z = KoA/Qbw·(1 − Qbw/Qd). Qbw = Qb·[(1−Hto)·0.93 + Hto·0.72] = "+tN(P.qbw,0)+" mL/min; KoA in vivo ≈ 0.85 × "+tN(P.koa,0)+" = "+tN(P.koaIv,0)+". Con la UF: K total "+tN(P.kt,0)+" mL/min."});
  o.push({lab:"V por Watson",val:P.V,u:"L",d:1,nivel:"ok",
   nota:v.sexo==="f"?"Mujer: V = −2.097 + 0.1069·talla + 0.2466·peso.":"Hombre: V = 2.447 − 0.09516·edad + 0.1074·talla + 0.3362·peso."});
  o.push({lab:"spKt/V previsto",val:P.kv,d:2,nivel:prim?"ok":hdNivKtv(P.kv),
   nota:"Kt/V = K·t/V = "+tN(P.kt,0)+" × "+P.tmin+" / "+tN(P.V*1000,0)+". Daugirdas II: Kt/V = −ln(R − 0.008·t) + (4 − 3.5·R)·UF/P → "+tN(P.spkv,2)+". eKt/V ≈ "+tN(P.ekv,2)+". En crónico, meta 1.4 (mínimo 1.2)."});
  o.push({lab:"URR esperada",val:P.urr*100,u:"%",d:0,nivel:prim&&P.desq?"bad":(!prim&&P.urr<.65?"warn":"ok"),
   nota:"URR = 1 − R, con R de Daugirdas II. Crónico: ≥ 65–70 %. "+(prim?"Primera vez con BUN alto: ≤ "+tN(P.metaUrr*100,0)+" %.":"")});
  o.push({lab:"BUN postdiálisis predicho",val:P.bunPost,u:"mg/dL",d:0,nivel:"ok",
   nota:"BUN post = BUN pre × R = "+tN(P.bun,0)+" × "+tN(P.R,2)+". Urea pre "+tN(P.urea,0)+" mg/dL (BUN × 2.14). Rebote: a los 30–60 min sube un 10–20 %."});
  o.push({lab:"Na postdiálisis predicho",val:P.napost,u:"mmol/L",d:1,nivel:Math.abs(P.dNa)>P.limNa?"bad":Math.abs(P.dNa)>P.limNa*.75?"warn":"ok",
   nota:"Na post = Na pre + (Na baño − Na pre)·(1 − e^(−K·t/V)) = "+tN(P.nap,0)+" + ("+tN(P.naEq,1)+" − "+tN(P.nap,0)+")·"+tN(P.fr,2)+". "+(P.donnan?"Con Gibbs-Donnan: Na equilibrio = 0.967 × baño.":"Sin corrección: el factor de Donnan (0.967) y el agua plasmática (0.93) casi se cancelan.")});
  o.push({lab:"ΔNa de la sesión",val:(P.dNa>0?"+":"")+tN(P.dNa,1),u:"mmol/L",nivel:Math.abs(P.dNa)>P.limNa?"bad":Math.abs(P.dNa)>P.limNa*.75?"warn":"ok",
   nota:"Límite "+P.limNa+" mmol/L en 24 h ("+(P.cron==="cron"?"hiponatremia crónica de alto riesgo":P.cron==="cronb"?"crónica sin factores de riesgo":"aguda o Na normal")+"). "+(Math.abs(P.dNa)>P.limNa?"⚠ SE PASA: baja el Na del baño, acorta la sesión, usa Qb/Qd bajos o glucosada 5 % en la línea venosa; cuenta lo que suba después de la sesión.":"Mide el Na cada hora en disnatremia.")});
  o.push({lab:"K postdiálisis predicho",val:hdK(P.kpost),u:"mmol/L",nivel:P.kpost<3?"bad":P.kpost<3.5?"warn":"ok",
   nota:"K post ≈ K baño + (K pre − K baño)·e^(−K·t/(1.4·V)); el 1.4 es el volumen aparente del potasio. Rebote: a las 1–2 h ya subió ≈ 30 % y sigue hasta las 4–6 h → ≈ "+hdK(P.kreb)+" mmol/L. No persigas el K post."});
  o.push({lab:"HCO₃ postdiálisis predicho",val:P.bpost,u:"mmol/L",d:0,nivel:P.bpost>30?"warn":"ok",
   nota:"HCO₃ post ≈ HCO₃ baño + (pre − baño)·e^(−K·t/(1.7·V)). Con acidosis grave en la primera sesión, baño de 32 y no de 35: corregir de golpe da hipokalemia, hipocalcemia iónica y acidosis del líquido cefalorraquídeo."});
  o.push({lab:"Tasa de UF",val:P.ufr,u:"mL/kg/h",d:1,nivel:hdNivUfr(P.ufr),nota:"UF total / horas / peso. Ideal < 10 mL/kg/h; en la primera sesión, ≤ 2 L salvo edema pulmonar."});
  if(prim){
   o.push({lab:"Sugerencia · tiempo y Qb",val:(P.qbCorto?"acortar · ":"")+"Qb "+P.qbSug+" mL/min",nivel:P.desq||P.qbCorto?"warn":"ok",
    nota:(P.qbCorto?"Ni con Qb 150 se respetan la meta de URR (≤ "+tN(P.metaUrr*100,0)+" %) y el límite de Na (≤ "+P.limNa+" mEq/L) en "+P.tmin+" min: acorta la sesión o usa un dializador más pequeño. ":"Con "+P.tmin+" min y este dializador, Qb "+P.qbSug+" mL/min respeta URR ≤ "+tN(P.metaUrr*100,0)+" % y ΔNa ≤ "+P.limNa+" mEq/L. ")+"Primeras sesiones: 120–150 min y Qb 150–250; sube 30–60 min y 25–50 mL/min por sesión."});
   o.push({lab:"Sugerencia · desequilibrio",val:P.bun>100?"BUN "+tN(P.bun,0)+": URR ≤ "+tN(P.metaUrr*100,0)+" %":"riesgo bajo",nivel:P.desq?"bad":"ok",
    nota:"Con BUN > 100 mg/dL (o Na bajo, edad extrema, hepatopatía): sesiones cortas y diarias, dializador pequeño, Qb bajo, Na del baño ≥ el sérico. Vigila cefalea, náusea y desorientación."});
   o.push({lab:"Sugerencia · baño",val:"Na "+(Math.abs(P.nap-P.nad)>4&&(P.nap<135||P.nap>145)?tN(Math.round(P.nap),0)+"–"+tN(Math.round(P.nap)+2,0):tN(P.nad,0))+" · K "+hdK(P.kdl)+" · HCO₃ "+tN(P.bd,0),nivel:"ok",
    nota:"En disnatremia, baño cercano al sodio del paciente (± 2–3) y nunca más de 8–10 mmol/L de cambio en 24 h. K del baño: pre > 5 → 2; 4–5 → 2–3; < 4 → 3 o más; evita K < 2."});}
  return o},
 formula:'<b>Qbw</b> = Qb × [(1 − Hto)·0.93 + Hto·0.72] (mL/min).<br>'+
  '<b>Michaels</b>: K<sub>d</sub> = Qbw·(e<sup>Z</sup> − 1)/(e<sup>Z</sup> − Qbw/Qd), con Z = KoA/Qbw·(1 − Qbw/Qd); KoA in vivo ≈ 0.85 × in vitro (mL/min).<br>'+
  '<b>Convección</b>: K = K<sub>d</sub> + Q<sub>UF</sub>·(1 − K<sub>d</sub>/Qbw).<br>'+
  '<b>Watson</b> (L): hombre 2.447 − 0.09516·edad + 0.1074·talla + 0.3362·peso; mujer −2.097 + 0.1069·talla + 0.2466·peso.<br>'+
  '<b>spKt/V</b> = K·t/V; <b>Daugirdas II</b>: Kt/V = −ln(R − 0.008·t) + (4 − 3.5·R)·UF/peso, con R = BUN post/BUN pre; <b>URR</b> = 1 − R.<br>'+
  '<b>BUN post</b> = BUN pre × R (mg/dL). <b>eKt/V</b> = spKt/V − 0.6·spKt/V/t + 0.03 (FAV) o − 0.47·…/t + 0.02 (catéter).<br>'+
  '<b>Na post</b> = Na pre + (Na baño − Na pre)·(1 − e<sup>−K·t/V</sup>) (mmol/L); con Gibbs-Donnan, Na de equilibrio = 0.967 × Na del baño.<br>'+
  '<b>K post</b> ≈ K baño + (K pre − K baño)·e<sup>−K·t/(1.4·V)</sup>; rebote ≈ 30 % a las 1–2 h y meseta a las 4–6 h.<br>'+
  '<b>HCO₃ post</b> ≈ HCO₃ baño + (pre − baño)·e<sup>−K·t/(1.7·V)</sup>.<br>'+
  '<b>Tasa de UF</b> = UF (mL) / horas / peso (mL/kg/h).<br>'+
  '<small>Ejemplo: 70 kg, 168 cm, hombre de 55 años → V = 38.8 L; KoA 1050, Qb 200, Qd 500 → K ≈ 160 mL/min; 120 min → Kt/V ≈ 0.52 y URR ≈ 39 %. '+
  'Modelo de un solo compartimento: no incluye rebote de urea ni ingesta; sirve para elegir la intensidad, no para sustituir la medición.</small>',
 ref:"Michaels, Trans Am Soc Artif Intern Organs 1966 · Watson, Am J Clin Nutr 1980;33:27 · Daugirdas, JASN 1993;4:1205 (Daugirdas II) · CCN 7.ª ed. cap. 99 · KDOQI HD adequacy 2015 · Verbalis, Am J Med 2013 (límites de corrección del sodio) · Dilaver & Ikizler, CKJ 2024 (baño)"};
// Traduce el predictor a los campos del simulador de máquina
function hdPredSim(v){const P=hdPred(v);return {mod:"hd",acc:v.acc||"cvct",qb:P.qb,qd:P.qd,tmin:P.tmin,uf:P.uf,dz:v.dz||"af14",koa:hdNum(v.koa,1000),
 qsub:0,anti:"hnf",nad:P.nad,kd:P.kdl,hco3d:P.bd,cad:1.25,temp:36,nap:P.nap,kp:P.kp,hco3p:P.bp,urea:P.urea,hto:hdNum(v.hto,30),
 pas:130,fragil:"no",recirc:0,esten:0,coag:0,ses:3,kru:0,peso:P.peso,talla:P.talla,edad:P.edad,sexo:P.sexo,primera:String(v.sesion||"1")!=="cron"?"si":"no"}}

/* ---------- 3. DISNATREMIAS Y ELECTROLITOS DEL BAÑO ---------- */
const HD_NA={id:"hd_na",titulo:"Sodio en HD: predicción y estrategias",
 intro:'El Na sérico tiende al del baño. En hiponatremia crónica el riesgo es <b>corregir de más</b>: meta 4–8 y límite 10 mmol/L en 24 h; con alto riesgo, meta 4–6 y <b>límite 8</b>.',
 campos:[{k:"nap",lab:"Na pre",u:"mmol/L",v:112,step:1},{k:"nad",lab:"Na del baño",u:"mmol/L",v:130,step:1},
  {k:"qb",lab:"Qb",u:"mL/min",v:100,step:25},{k:"qd",lab:"Qd",u:"mL/min",v:300,step:50},{k:"tmin",lab:"Tiempo",u:"min",v:120,step:15},
  {k:"dz",lab:"Dializador",v:"af10",opts:HD_DZ.filter(d=>d[0]!=="propio").map(d=>[d[0],d[1]])},
  {k:"dw",lab:"Glucosada 5 % en línea venosa",u:"mL/h",v:0,step:50},{k:"uf",lab:"UF total",u:"L",v:0,step:.1},
  {k:"riesgo",lab:"Riesgo de desmielinización",v:"alto",opts:[["alto","Alto (alcohol, desnutrición, K bajo, hepatopatía)"],["hab","Habitual"]]},
  {k:"acc",lab:"Acceso",v:"cvct",opts:HD_ACC}].concat(HD_CAMPOS_PX),
 pantalla:(x,v)=>hdMaq(x,v,Date.now()),anima:(x,v,t)=>hdMaq(x,v,t),
 calc:v=>{const R=hdCalc(v),lim=v.riesgo==="hab"?10:8,meta=v.riesgo==="hab"?8:6,o=[];const hipo=R.nap<R.nad;
  // tiempo hasta el límite con esta prescripción
  const nak=(R.keff+R.dw)/(R.V*1000),naInf=R.keff*R.naEq/(R.keff+R.dw),gap=naInf-R.nap;let tl="no lo alcanza";
  if(Math.abs(gap)>lim){const f=1-Math.sign(gap)*lim/gap;tl=tN(-Math.log(f)/nak,0)+" min"}
  o.push({lab:"Na post estimado",val:R.napost,u:"mmol/L",d:1,nivel:Math.abs(R.dNa)>lim?"bad":Math.abs(R.dNa)>meta?"warn":"ok",nota:"Cambio "+(R.dNa>0?"+":"")+tN(R.dNa,1)+" (meta ≤ "+meta+", límite "+lim+" en 24 h)."});
  o.push({lab:"Cambio en la 1.ª hora",val:R.dna1,u:"mmol/L",d:1,nivel:Math.abs(R.dna1)>4?"warn":"ok"});
  o.push({lab:"Tiempo hasta el límite",val:tl,nivel:/min/.test(tl)?"warn":"ok",nota:"Mide Na cada hora; detén la sesión al llegar."});
  o.push({lab:"Na de equilibrio",val:R.naEq,u:"mmol/L",d:1,nivel:"ok",nota:"≈ Na del baño (±2 por Donnan y agua plasmática). Muchas máquinas no bajan de 130–135."});
  o.push({lab:"Depuración usada (≈ dialisancia de Na)",val:R.keff,u:"mL/min",d:0,nivel:"ok",nota:"Agua corporal (Watson) "+tN(R.V,1)+" L."});
  if(R.dw>0)o.push({lab:"Glucosada 5 % en la sesión",val:R.dwml*R.tmin/60,u:"mL",d:0,nivel:"ok",nota:"Agua libre que frena la subida; súmala a la UF si no quieres ganar volumen."});
  o.push({lab:"Estrategia",val:hipo?"frenar la corrección":R.nap>R.nad?"bajar sin pasar el límite":"neutral",nivel:"ok",
   nota:hipo?"Qb 50–150, Qd bajo, dializador pequeño, 1–2 h, Na de baño mínimo, glucosada 5 % en línea venosa; o TRRC con bolsa modificada.":"Hipernatremia: Na del baño cercano al sérico (≤ 3–5 abajo) o TRRC; corrige ≤ 10–12 mmol/L/24 h."});
  o.push({lab:"Después de la sesión",val:"el Na sigue moviéndose",nivel:"warn",nota:"Agua oral, sueros y diuresis cuentan. Ten listos D5 % y desmopresina si te pasas."});
  return o},
 formula:'<b>Na(t)</b> = Na<sub>∞</sub> + (Na<sub>0</sub> − Na<sub>∞</sub>)·e<sup>−(D+q)·t/V</sup>, con Na<sub>∞</sub> = D·Na<sub>eq</sub>/(D+q).<br>'+
  'D = dialisancia de Na ≈ K efectiva de urea; q = glucosada 5 % (mL/min); V = agua corporal.<br>'+
  '<b>Na<sub>eq</sub></b> ≈ Na<sub>baño</sub>: el factor de Donnan (≈ 0.95–0.97 sobre el agua plasmática) y el agua plasmática (≈ 93 %) casi se cancelan; error ± 2 mmol/L.<br>'+
  '<small>Modelo de una poza: no incluye ingesta, sueros ni diuresis. Úsalo para elegir la intensidad y mide el Na cada hora.</small>',
 ref:"CCN 7.ª ed. cap. 99 · Verbalis, Am J Med 2013;126:S1 (metas y límites) · Spasovski, Eur J Endocrinol 2014;170:G1 · Rosner & Connor, CJASN 2018;13:787 · Gross, Int J Artif Organs 2024;47:867 (Donnan)"};

const HD_BANO={id:"hd_bano",titulo:"Potasio, bicarbonato y calcio del baño",
 intro:'Personaliza el baño con el laboratorio pre. Evita <b>K del baño < 2</b> y la alcalosis post.',
 campos:[{k:"kp",lab:"K pre",u:"mmol/L",v:5.8,step:.1},{k:"kd",lab:"K del baño",u:"mmol/L",v:2,step:1},
  {k:"hco3p",lab:"HCO₃ pre",u:"mmol/L",v:19,step:1},{k:"hco3d",lab:"HCO₃ del baño",u:"mmol/L",v:35,step:1},
  {k:"cas",lab:"Ca sérico",u:"mg/dL",v:8.8,step:.1},{k:"cad",lab:"Ca del baño",u:"mmol/L",v:1.25,step:.25},
  {k:"qb",lab:"Qb",u:"mL/min",v:350,step:25},{k:"tmin",lab:"Tiempo",u:"min",v:240,step:15},
  {k:"dz",lab:"Dializador",v:"af19",opts:HD_DZ.filter(d=>d[0]!=="propio").map(d=>[d[0],d[1]])},
  {k:"arr",lab:"Arritmia / digoxina / QT largo",v:"no",opts:[["no","No"],["si","Sí"]]},
  {k:"hipo",lab:"Hipotensión intradiálisis",v:"no",opts:[["no","No"],["si","Sí"]]}].concat(HD_CAMPOS_PX),
 calc:v=>{const R=hdCalc(v),o=[],arr=v.arr==="si",cas=hdNum(v.cas,8.8),grad=R.kp-R.kdl;
  const kS=R.kp>5?(arr?"2 (y vigila monitor) o 3":"2"):R.kp>=4?(arr?"3":"2–3"):"3–4";
  o.push({lab:"K post estimado",val:hdK(R.kpost),u:"mmol/L",nivel:R.kpost<3?"bad":R.kpost<3.5?"warn":"ok",nota:"Gradiente sérico–baño "+tN(grad,1)+" mmol/L. Rebote 30 % o más en 1–2 h."});
  o.push({lab:"K del baño sugerido",val:kS,u:"mmol/L",nivel:R.kdl<2?"bad":"ok",nota:R.kdl<2?"K < 2: más muerte súbita y arritmias; solo en hiperpotasemia extrema y con monitor.":"K pre > 5 → 2; 4–5 → 2–3; < 4 → 3 o más."});
  o.push({lab:"HCO₃ post estimado",val:R.bpost,u:"mmol/L",d:0,nivel:R.bpost>30?"bad":R.bpost>28?"warn":"ok",nota:"HCO₃ pre ideal 20–23 (asociación con supervivencia)."});
  o.push({lab:"HCO₃ del baño sugerido",val:R.bp<22?"34–35":R.bp<=26?"32":"≤ 30",u:"mmol/L",nivel:"ok",nota:"Suma el acetato o citrato del ácido (3–4 mmol/L). DOPPS: baño > 38 se asoció a más mortalidad."});
  o.push({lab:"Ca del baño sugerido",val:cas>10.2?"1.0–1.25":v.hipo==="si"?"1.5":"1.25",u:"mmol/L",nivel:"ok",nota:"KDIGO: 1.25–1.50 mmol/L (2.5–3.0 mEq/L). Más bajo: más hipotensión y arritmia; más alto: balance de Ca positivo."});
  o.push({lab:"Ojo con el combo",val:R.bpost>28&&R.kpost<3.5?"alcalosis + K bajo":"sin combinación de riesgo",nivel:R.bpost>28&&R.kpost<3.5?"bad":"ok",nota:"La alcalosis mete K a la célula y baja el Ca iónico: riesgo de arritmia al final de la sesión."});
  return o},
 formula:'<b>K post</b> ≈ K<sub>baño</sub> + (K<sub>pre</sub> − K<sub>baño</sub>)·e<sup>−K·t/(1.4·V)</sup> (didáctico; el K sale de la célula despacio).<br>'+
  '<b>HCO₃ post</b> ≈ HCO₃<sub>baño</sub> + (pre − baño)·e<sup>−K·t/(1.7·V)</sup> (los amortiguadores amplían el volumen aparente).<br>'+
  '<small>1 mmol/L de Ca = 2 mEq/L = 4 mg/dL.</small>',
 ref:"CCN 7.ª ed. cap. 99 · Dilaver & Ikizler, CKJ 2024 · KDIGO CKD-MBD 2017 (Ca del baño) · Tentori, AJKD 2013 (DOPPS, bicarbonato)"};

/* ---------- 4. CALCULADORAS ---------- */
const HD_UNID=[["urea","Urea (mg/dL)"],["bun","BUN (mg/dL)"],["mmol","Urea (mmol/L)"]];
const hdABun=(x,u)=>u==="bun"?x:u==="mmol"?x*2.8:x/2.14;
const HD_KTV={id:"hd_ktv",titulo:"Kt/V, URR, eKt/V, stdKt/V, nPCR y TAC",
 intro:'Con urea pre y post de la misma sesión. Toma la post a los 15 s de bajar el Qb a 50–100 (sin recirculación).',
 campos:[{k:"un",lab:"Unidad",v:"urea",opts:HD_UNID},{k:"c0",lab:"Pre",v:150,step:1},{k:"ct",lab:"Post",v:45,step:1},
  {k:"tmin",lab:"Tiempo",u:"min",v:240,step:5},{k:"uf",lab:"UF",u:"L",v:2.5,step:.1},{k:"peso",lab:"Peso post",u:"kg",v:70,step:.5},
  {k:"acc",lab:"Acceso",v:"fav",opts:[["fav","FAV o injerto"],["cvc","Catéter"]]},{k:"ses",lab:"Sesiones/semana",v:3,step:1},
  {k:"cuando",lab:"Muestra de",v:"mid",opts:[["ini","Inicio de semana"],["mid","Mitad de semana"],["fin","Fin de semana"]]},
  {k:"c0n",lab:"Pre de la siguiente sesión",v:140,step:1},{k:"inter",lab:"Intervalo interdiálisis",u:"h",v:44,step:1},
  {k:"kru",lab:"Kru residual (urea)",u:"mL/min",v:0,step:.5}].concat(HD_CAMPOS_PX.slice(1)),
 calc:v=>{const c0=Math.max(1,hdNum(v.c0,150)),ct=Math.max(.1,hdNum(v.ct,45)),t=Math.max(30,hdNum(v.tmin,240)),th=t/60,uf=Math.max(0,hdNum(v.uf,2.5)),w=Math.max(20,hdNum(v.peso,70));
  const Rr=ct/c0,sp=hdDaug(Rr,th,uf,w),cvc=v.acc==="cvc",ek=cvc?sp-.47*sp/th+.02:sp-.6*sp/th+.03,ta=sp*t/(t+(cvc?22:35));
  const n=Math.max(1,hdNum(v.ses,3)),V=hdWatson(v.sexo||"m",hdNum(v.edad,55),hdNum(v.talla,168),w),kru=Math.max(0,hdNum(v.kru,0));
  const std=hdStd(ek,t,n,uf,V),stdT=std+kru*10080/(V*1000);
  const bun=hdABun(c0,v.un),cf={ini:[36.3,5.48,53.5],mid:[25.8,1.15,56.4],fin:[16.3,4.3,56.6]}[v.cuando||"mid"];
  const npcr=sp>0?bun/(cf[0]+cf[1]*sp+cf[2]/sp)+.168:NaN;
  const c0n=Math.max(0,hdNum(v.c0n,140)),th2=Math.max(1,hdNum(v.inter,44))*60,tac=(t*(c0+ct)+th2*(ct+c0n))/(2*(t+th2));
  return [{lab:"URR",val:(1-Rr)*100,u:"%",d:1,nivel:Rr>.35?"warn":"ok",nota:"Meta ≥ 65–70 %. No cuenta UF ni generación de urea."},
   {lab:"spKt/V (Daugirdas II)",val:sp,d:2,nivel:hdNivKtv(sp),nota:"Validada para 0.8–2.0. Meta 1.4; mínimo 1.2 (3×/sem)."},
   {lab:"eKt/V (ecuación de tasa)",val:ek,d:2,nivel:ek<1.05?"warn":"ok",nota:"Tattersall: "+tN(ta,2)+". El rebote baja el Kt/V real ~0.15–0.2."},
   {lab:"stdKt/V semanal",val:stdT,d:2,nivel:stdT<2.1?"bad":stdT<2.3?"warn":"ok",nota:"Leypoldt con corrección por UF"+(kru?" + Kru":"")+". V Watson "+tN(V,1)+" L."},
   {lab:"nPCR",val:npcr,u:"g/kg/día",d:2,nivel:npcr<1?"warn":"ok",nota:"Depner-Daugirdas ("+({ini:"inicio",mid:"mitad",fin:"fin"}[v.cuando||"mid"])+" de semana). Meta ≥ 1.0–1.2."},
   {lab:"TAC de urea",val:tac,u:v.un==="mmol"?"mmol/L":"mg/dL",d:0,nivel:"ok",nota:"Promedio en el tiempo: la sesión y el intervalo, pesados por su duración."}]},
 formula:'<b>URR</b> = 1 − C<sub>t</sub>/C<sub>0</sub>.<br><b>spKt/V</b> = −ln(R − 0.008·t) + (4 − 3.5·R)·UF/P (t en h, UF en L, P post en kg).<br>'+
  '<b>eKt/V</b> = sp − 0.6·sp/t + 0.03 (FAV) · sp − 0.47·sp/t + 0.02 (catéter). <b>Tattersall</b>: sp·T/(T + 35) (FAV) o T/(T + 22) (catéter), T en min.<br>'+
  '<b>stdKt/V</b> = [10080·(1−e<sup>−eKt/V</sup>)/T] / [(1−e<sup>−eKt/V</sup>)/eKt/V + 10080/(N·T) − 1], ÷ [1 − (0.74/N)·(UF<sub>sem</sub>/V)]; + Kru·10080/V.<br>'+
  '<b>nPCR</b> = BUN<sub>0</sub>/(a + b·Kt/V + c/(Kt/V)) + 0.168; mitad 25.8/1.15/56.4, inicio 36.3/5.48/53.5, fin 16.3/4.3/56.6.<br>'+
  '<b>TAC</b> = [T·(C<sub>0</sub>+C<sub>t</sub>) + θ·(C<sub>t</sub>+C<sub>0</sub>′)] / [2·(T+θ)]. BUN = urea/2.14.',
 ref:"CCN 7.ª ed. cap. 99 (tabla 99.1) · KDOQI HD adequacy 2015 · Depner & Daugirdas, JASN 1996 · Daugirdas, Hemodial Int 2010 (stdKt/V con UF)"};

const HD_MICH={id:"hd_mich",titulo:"Depuración del dializador (Michaels)",
 intro:'Cuánto aclara el filtro según Qb, Qd y KoA. Verás que el Qb rinde menos cuanto más subes: el KoA pone el techo.',
 campos:[{k:"qb",lab:"Qb",u:"mL/min",v:350,step:25},{k:"qd",lab:"Qd",u:"mL/min",v:500,step:50},{k:"koa",lab:"KoA in vitro",u:"mL/min",v:1400,step:50},
  {k:"hto",lab:"Hematocrito",u:"%",v:33,step:1},{k:"uf",lab:"UF total",u:"L",v:2.5,step:.1},{k:"tmin",lab:"Tiempo",u:"min",v:240,step:15},
  {k:"recirc",lab:"Recirculación",u:"%",v:0,step:5}],
 pantalla:(x,v)=>hdCurvaK(x,v),
 calc:v=>{const R=hdCalc(Object.assign({},v,{dz:"propio",sup:1.8,kuf:60}));const up=hdCalc(Object.assign({},v,{dz:"propio",qb:R.qb+50})),dq=hdCalc(Object.assign({},v,{dz:"propio",qd:800}));
  return [{lab:"K difusiva (Michaels)",val:R.kd,u:"mL/min",d:0,nivel:"ok",nota:"Con agua sanguínea "+tN(R.qbw,0)+" mL/min y KoA in vivo "+tN(R.koaIv,0)+"."},
   {lab:"Extracción (K/Qbw)",val:100*R.kd/R.qbw,u:"%",d:0,nivel:"ok",nota:"Fracción de urea que sale en cada paso."},
   {lab:"K con UF y recirculación",val:R.keff,u:"mL/min",d:0,nivel:R.rec>.1?"warn":"ok"},
   {lab:"Si subes Qb 50",val:up.keff-R.keff,u:"mL/min más",d:0,nivel:"ok",nota:"Rendimiento decreciente: el KoA limita."},
   {lab:"Si Qd 800",val:dq.keff-R.keff,u:"mL/min más",d:0,nivel:"ok",nota:"Ganancia pequeña con filtros modernos."},
   {lab:"Litros depurados (K·t)",val:R.keff*R.tmin/1000,u:"L",d:1,nivel:"ok"}]},
 formula:'K<sub>d</sub> = Qb·(e<sup>Z</sup> − 1)/(e<sup>Z</sup> − Qb/Qd), Z = (KoA/Qb)·(1 − Qb/Qd); si Qb = Qd, K = Qb·KoA/(Qb + KoA).<br>Se usa el flujo de agua sanguínea y un KoA in vivo ≈ 85 % del in vitro.',
 ref:"Michaels, ASAIO Trans 1966 · CCN 7.ª ed. cap. 99 · Daugirdas, Handbook of Dialysis 6.ª ed. 2025"};
function hdCurvaK(x,v){x.fillStyle=TPAL.scr;x.fillRect(0,0,320,192);hdTx(x,"K vs Qb · KoA:",4,2,"#9fe8ff",9);
 const X0=18,Y0=84,W=136,H=68,qd=Math.max(100,hdNum(v.qd,500));hdLn(x,[[X0,Y0-H],[X0,Y0],[X0+W,Y0]],"#2b4a6b",1);
 let LX=62;[[600,TPAL.gris],[1000,TPAL.azul],[1600,TPAL.morado],[Math.max(100,hdNum(v.koa,1400)),TPAL.amar]].forEach((c,j)=>{const pts=[];for(let q=50;q<=600;q+=25)pts.push([X0+W*q/600,Y0-H*hdMichaels(q*.86,qd,c[0]*.85)/400]);hdLn(x,pts,c[1],j===3?1.5:1);
  const ls=(j===3?"tuyo ":"")+c[0];hdTx(x,ls,LX,3,c[1],8);LX+=pW(x,ls,8)/2+5});
 hdLn(x,[[X0,Y0],[X0+W*400/600,Y0-H]],"#3a4a5c",.5);hdTx(x,"K = Qb",X0+W*400/600-14,Y0-H+2,"#6f8aa3",8);hdTx(x,"400",X0-16,Y0-H,"#6f8aa3",8);
 const qb=Math.max(50,hdNum(v.qb,350));hdPx(x,X0+W*Math.min(600,qb)/600-1,Y0-H*hdMichaels(qb*.86,qd,Math.max(100,hdNum(v.koa,1400))*.85)/400-1,3,3,TPAL.bad);
 hdTx(x,"Qb 0–600 · Qd "+qd,X0+20,Y0+2,"#6f8aa3",8)}

const HD_IDWG={id:"hd_idwg",titulo:"Ganancia interdiálisis y tasa de UF",
 intro:'Cuánto quitar y en cuánto tiempo. La tasa importa tanto como el total: <b>ideal < 10 mL/kg/h</b>.',
 campos:[{k:"ppre",lab:"Peso pre",u:"kg",v:73.5,step:.1},{k:"ppost0",lab:"Peso post anterior",u:"kg",v:70.2,step:.1},{k:"pseco",lab:"Peso seco",u:"kg",v:70,step:.1},
  {k:"extra",lab:"Lavado + líquidos en sesión",u:"L",v:.3,step:.1},{k:"tmin",lab:"Tiempo",u:"min",v:240,step:15}],
 calc:v=>{const pre=hdNum(v.ppre,73.5),p0=hdNum(v.ppost0,70.2),ps=Math.max(20,hdNum(v.pseco,70)),ex=Math.max(0,hdNum(v.extra,.3)),t=Math.max(30,hdNum(v.tmin,240));
  const g=pre-p0,uf=Math.max(0,pre-ps+ex),ufr=uf*1000/(t/60)/ps,t10=uf*1000/(10*ps)*60,t13=uf*1000/(13*ps)*60;
  return [{lab:"Ganancia interdiálisis",val:g,u:"kg",d:1,nivel:g/ps>.04?"warn":"ok",nota:"= "+tN(100*g/ps,1)+" % del peso seco. > 4 % se asocia a más eventos."},
   {lab:"UF de la sesión",val:uf,u:"L",d:1,nivel:"ok"},{lab:"Tasa de UF",val:ufr,u:"mL/kg/h",d:1,nivel:hdNivUfr(ufr)},
   {lab:"Tiempo para ≤ 10 mL/kg/h",val:t10,u:"min",d:0,nivel:t10>t?"warn":"ok",nota:"Para ≤ 13: "+tN(t13,0)+" min."},
   {lab:"Si no alcanza",val:"alarga, añade sesión o acepta subir el peso",nivel:"ok",nota:"Revisa sal (no solo agua), diuréticos si hay diuresis y el peso seco."}]},
 formula:'<b>Tasa de UF</b> = UF (mL) / horas / peso seco. <b>UF</b> = peso pre − peso seco + lavado e ingesta en sesión.',
 ref:"CCN 7.ª ed. cap. 99 · Flythe, Kidney Int 2011;79:250 (UFR > 13 y mortalidad)"};

const HD_RES={id:"hd_res",titulo:"Función renal residual",
 intro:'Orina de todo el intervalo interdiálisis. El promedio de depuración de urea y creatinina estima el FG residual.',
 campos:[{k:"vu",lab:"Volumen de orina",u:"mL",v:1200,step:50},{k:"horas",lab:"Horas de recolección",u:"h",v:44,step:1},
  {k:"uu",lab:"Urea urinaria",u:"mg/dL",v:700,step:10},{k:"up",lab:"Urea plasmática post previa",u:"mg/dL",v:50,step:1},{k:"upre",lab:"Urea plasmática pre",u:"mg/dL",v:150,step:1},
  {k:"cu",lab:"Creatinina urinaria",u:"mg/dL",v:60,step:1},{k:"cp",lab:"Creatinina post previa",u:"mg/dL",v:4,step:.1},{k:"cpre",lab:"Creatinina pre",u:"mg/dL",v:8,step:.1}].concat(HD_CAMPOS_PX),
 calc:v=>{const vu=Math.max(0,hdNum(v.vu,1200)),min=Math.max(1,hdNum(v.horas,44))*60,uu=hdNum(v.uu,700),up=(hdNum(v.up,50)+hdNum(v.upre,150))/2,cu=hdNum(v.cu,60),cp=(hdNum(v.cp,4)+hdNum(v.cpre,8))/2;
  const ku=up>0?uu*vu/min/up:0,kc=cp>0?cu*vu/min/cp:0,m=(ku+kc)/2,peso=Math.max(20,hdNum(v.peso,70)),bsa=Math.sqrt(Math.max(100,hdNum(v.talla,168))*peso/3600),V=hdWatson(v.sexo||"m",hdNum(v.edad,55),hdNum(v.talla,168),peso);
  return [{lab:"Kru urea",val:ku,u:"mL/min",d:2,nivel:ku>=3?"ok":"warn",nota:"≥ 3 mL/min: candidato a HD incremental."},{lab:"Depuración de creatinina",val:kc,u:"mL/min",d:2,nivel:"ok",nota:"Sobreestima (secreción tubular)."},
   {lab:"FG residual (promedio)",val:m,u:"mL/min",d:2,nivel:"ok",nota:"= "+tN(m*1.73/bsa,2)+" mL/min/1.73 m²."},{lab:"Diuresis",val:vu/min*1440,u:"mL/día",d:0,nivel:vu/min*1440>=500?"ok":"warn"},
   {lab:"Aporte a stdKt/V",val:ku*10080/(V*1000),d:2,nivel:"ok",nota:"Kru·10080/V; súmalo al stdKt/V de la diálisis."},
   {lab:"Cómo protegerla",val:"evita hipotensión y nefrotóxicos",nivel:"ok",nota:"UF suave, sin AINE ni contraste innecesario; IECA/ARA2 y diuréticos si hay diuresis."}]},
 formula:'<b>K</b> = U × V<sub>orina</sub> / (minutos × P media), con P media = (post previa + pre actual)/2.<br><b>FG residual</b> = (K<sub>urea</sub> + K<sub>creat</sub>)/2. <b>SC</b> (Mosteller) = √(talla·peso/3600).',
 ref:"KDOQI HD adequacy 2015 · CCN 7.ª ed. cap. 99 · Murea, Kidney Int Rep 2020;5:135"};

const HD_HDF={id:"hd_hdf",titulo:"HDF: volumen convectivo y FF",
 intro:'Meta de CONVINCE: <b>≥ 23 L de volumen convectivo por sesión</b> en postdilución. Sube el Qb antes que la sustitución.',
 campos:[{k:"qb",lab:"Qb",u:"mL/min",v:400,step:25},{k:"qsub",lab:"Sustitución postdilución",u:"mL/min",v:100,step:5},{k:"uf",lab:"UF neta total",u:"L",v:2.5,step:.1},
  {k:"tmin",lab:"Tiempo",u:"min",v:240,step:15},{k:"hto",lab:"Hematocrito",u:"%",v:33,step:1},{k:"sup",lab:"Superficie del dializador",u:"m²",v:1.9,step:.1},
  {k:"kuf",lab:"Kuf del dializador",u:"mL/h/mmHg",v:75,step:5},{k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"talla",lab:"Talla",u:"cm",v:168,step:1}],
 calc:v=>{const R=hdCalc(Object.assign({},v,{mod:"hdf",dz:"propio",koa:1400}));const qmax=.3*R.qb-R.qufn;
  return [{lab:"Volumen convectivo",val:R.vconv,u:"L",d:1,nivel:R.vconv<23?"warn":"ok",nota:"Sustitución × tiempo + UF neta."},
   {lab:"Ajustado a 1.73 m²",val:R.vconvS,u:"L",d:1,nivel:R.vconvS<23?"warn":"ok",nota:"SC "+tN(R.bsa,2)+" m²."},
   {lab:"FF (Qf/Qb)",val:R.ffb,u:"%",d:0,nivel:R.ffb>33?"bad":R.ffb>30?"warn":"ok",nota:"Sobre plasma: "+tN(R.ffp,0)+" %. Mantén Qf ≈ 25–30 % del Qb."},
   {lab:"Sustitución máxima a FF 30 %",val:qmax,u:"mL/min",d:0,nivel:"ok"},
   {lab:"TMP estimada",val:R.tmp,u:"mmHg",d:0,nivel:R.tmp>300?"bad":R.tmp>250?"warn":"ok",nota:"Límite de seguridad habitual ≈ 350 mmHg."},
   {lab:"Plan escalonado",val:"50 → +25/sem → 100–125",u:"mL/min",nivel:"ok",nota:"Si el Qb es < 350, considera predilución o dilución mixta."}]},
 formula:'<b>V<sub>conv</sub></b> = Q<sub>sust</sub>·t + UF neta. <b>FF</b> = (Q<sub>sust</sub> + Q<sub>UF</sub>)/Qb; sobre plasma: ÷ (1 − Hto).<br><b>Ajuste</b> a 1.73 m²: V<sub>conv</sub>·1.73/SC.',
 ref:"CONVINCE, NEJM 2023;389:700 · Canaud & Davenport, Semin Dial 2022;35:413 · CCN 7.ª ed. cap. 99"};

const HD_RECI={id:"hd_reci",titulo:"Recirculación del acceso",
 intro:'Prueba de tres muestras de urea: arterial (A) y venosa (V) en la línea, y sistémica (S) tras bajar el Qb.',
 campos:[{k:"a",lab:"Urea arterial (A)",u:"mg/dL",v:100,step:1},{k:"vv",lab:"Urea venosa (V)",u:"mg/dL",v:40,step:1},{k:"s",lab:"Urea sistémica (S)",u:"mg/dL",v:110,step:1},
  {k:"acc",lab:"Acceso",v:"fav",opts:[["fav","FAV o injerto"],["cvc","Catéter"]]}],
 calc:v=>{const a=hdNum(v.a,100),vv=hdNum(v.vv,40),s=hdNum(v.s,110),r=s!==vv?100*(s-a)/(s-vv):NaN,lim=v.acc==="cvc"?10:10;
  return [{lab:"Recirculación",val:r,u:"%",d:1,nivel:r>lim?"bad":r>5?"warn":"ok",nota:"R = (S − A)/(S − V). Con este método, > 10 % es significativa."},
   {lab:"Qué buscar",val:v.acc==="cvc"?"líneas invertidas, catéter mal posicionado":"agujas juntas o invertidas, Qa < Qb (estenosis)",nivel:"ok",nota:"En FAV: estudia el flujo del acceso y la anatomía (Doppler)."},
   {lab:"Efecto en la dosis",val:"Kt/V cae aunque la máquina marque igual",nivel:"warn",nota:"Prueba: K efectiva en el simulador con la recirculación medida."}]},
 formula:'<b>R</b> = (S − A)/(S − V) × 100. S: baja el Qb a 120 mL/min 10 s, detén la bomba y toma de la línea arterial (flujo bajo). No uses el brazo contrario: sobrestima.',
 ref:"KDOQI acceso vascular 2019 · Daugirdas, Handbook of Dialysis 6.ª ed. 2025"};

/* ---------- 5. LÁMINAS ANIMADAS ---------- */
function hdFl(x,x0,y0,x1,c){x.strokeStyle=c;x.lineWidth=1;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y0);x.stroke();const s=x1>x0?-3:3;x.beginPath();x.moveTo(x1,y0);x.lineTo(x1+s,y0-2);x.lineTo(x1+s,y0+2);x.closePath();x.fillStyle=c;x.fill()}
function hdFibra(x,X,Y,W,H){pB(x,X,Y,W,H,"#132b40","#2b4a6b");pB(x,X,Y+H/2-1,W,2,"#9fe8ff")}
function hdGraf(x,X0,Y0,W,H,f,c,n){x.strokeStyle=c;x.lineWidth=1;x.beginPath();for(let i=0;i<=(n||60);i++){const u=i/(n||60),y=f(u);i?x.lineTo(X0+u*W,Y0-y*H):x.moveTo(X0+u*W,Y0-y*H)}x.stroke()}
const HD_L1=[
 {t:"La sangre corre en un sentido y el dializado en el <b>contrario</b>. Así, en cada punto de la fibra hay gradiente de urea y la difusión no se detiene.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CONTRACORRIENTE",TPAL.txt);hdFibra(x,10,24,140,40);
   for(let i=0;i<8;i++){const p=(f*1.6+i*17)%136;pB(x,12+p,30,3,3,TPAL.rojo);if(i%2===0)pB(x,12+p,36,2,2,p<70?TPAL.amar:"#8a7a20")}
   for(let i=0;i<8;i++){const p=(f*1.3+i*17)%136;pB(x,146-p,54,3,3,TPAL.verde);if(i%2)pB(x,146-p,50,2,2,p>70?TPAL.amar:"#4a5a20")}
   hdFl(x,12,20,60,TPAL.rojo);pTxt(x,"sangre",64,16,TPAL.rojo,7);hdFl(x,148,72,100,TPAL.verde);pTxt(x,"dializado",56,70,TPAL.verde,7)}},
 {t:"Si los dos flujos fueran en el mismo sentido, las concentraciones se igualarían a la mitad de la fibra. A contracorriente el gradiente se mantiene: más depuración con el mismo filtro.",
  dib:(x,f)=>{pTxt(x,"GRADIENTE A LO LARGO DE LA FIBRA",4,3,TPAL.txt,7);pB(x,10,16,140,64,"#0e1c2c","#2b4a6b");
   const co=Math.floor(f/30)%2;pTxt(x,co?"contracorriente":"mismo sentido",14,20,co?TPAL.ok:TPAL.warn,8);
   hdGraf(x,12,76,136,50,u=>co?.9-.6*u:.45+.45*Math.exp(-4*u),TPAL.rojo);hdGraf(x,12,76,136,50,u=>co?.6-.6*u:.45-.45*Math.exp(-4*u),TPAL.verde);
   pTxt(x,"sangre",112,26,TPAL.rojo,7);pTxt(x,"dializado",104,66,TPAL.verde,7)}},
 {t:"Pasan bien las moléculas pequeñas: urea, K, creatinina. El fosfato sale más lento (difunde despacio desde las células). La β2-microglobulina casi no pasa por difusión.",
  dib:(x,f)=>{pFondo(x);pTit(x,"QUÉ CRUZA POR DIFUSIÓN",TPAL.txt);const L=[["urea 60 Da",1,TPAL.ok],["K⁺",1,TPAL.ok],["creatinina",.85,TPAL.ok],["fosfato",.55,TPAL.warn],["β2M 11.8 kDa",.12,TPAL.bad]];
   L.forEach((e,i)=>{pTxt(x,e[0],6,18+i*14,TPAL.txt,7);pB(x,70,18+i*14,80,8,"#0e1c2c","#2b4a6b");pB(x,70,18+i*14,Math.round(80*e[1]*Math.min(1,f/30)),8,e[2])})}},
 {t:"La difusión va en los dos sentidos: el <b>bicarbonato</b> y, según el baño, el <b>calcio</b> pasan del dializado a la sangre. Por eso el baño es una receta, no un detalle.",
  dib:(x,f)=>{pFondo(x);pTit(x,"EL BAÑO TAMBIÉN ENTRA",TPAL.txt);hdFibra(x,10,26,140,36);
   for(let i=0;i<5;i++){const p=(f*1.4+i*26)%30;pB(x,22+i*26,58-p,3,3,TPAL.azul)}for(let i=0;i<5;i++){const p=(f*1.4+i*26)%30;pB(x,34+i*26,30+p,3,3,TPAL.amar)}
   pTxt(x,"HCO₃⁻ y Ca²⁺ ↑ a la sangre",16,68,TPAL.azul,7);pTxt(x,"urea y K⁺ ↓ al dializado",16,78,TPAL.amar,7)}}];
const HD_L2=[
 {t:"El <b>KoA</b> es la capacidad del filtro para la urea: la depuración que tendría con flujos infinitos. Depende de la superficie y de la permeabilidad de la membrana.",
  dib:(x,f)=>{pFondo(x);pTit(x,"KoA = K₀ × A",TPAL.txt);pB(x,20,22,30,56,"#132b40","#2b4a6b");pB(x,90,16,50,68,"#132b40","#2b4a6b");
   for(let i=0;i<4;i++)pB(x,24+i*7,24,2,52,"#c42a2c");for(let i=0;i<8;i++)pB(x,94+i*6,18,2,64,"#c42a2c");
   pTxt(x,"1.0 m²",20,82,TPAL.dim,7);pTxt(x,"2.0 m²",98,86,TPAL.dim,7);pTxt(x,Math.floor(f/14)%2?"KoA ~700":"",18,12,TPAL.gris,7);pTxt(x,Math.floor(f/14)%2?"KoA ~1500":"",96,8,TPAL.amar,7)}},
 {t:"Con <b>Michaels</b>, la depuración sube con el Qb pero se aplana: cerca del KoA cada 50 mL/min extra rinden poco. Con KoA alto, subir Qb rinde más.",
  dib:(x,f)=>{pFondo(x);pTit(x,"K vs Qb",TPAL.txt);pB(x,14,12,140,72,"#0e1c2c","#2b4a6b");
   [[600,TPAL.gris],[1000,TPAL.azul],[1600,TPAL.morado]].forEach(c=>hdGraf(x,16,82,136,66,u=>hdMichaels(u*600*.86,500,c[0]*.85)/400,c[1]));
   const u=(f%60)/60;pB(x,16+u*136-1,82-66*hdMichaels(u*600*.86,500,1600*.85)/400-1,3,3,TPAL.amar);pTxt(x,"Qb "+Math.round(u*600),110,16,TPAL.amar,7);
   pTxt(x,"KoA 600",120,60,TPAL.gris,6);pTxt(x,"1600",130,30,TPAL.morado,6)}},
 {t:"Subir el <b>Qd</b> de 500 a 800 da pocos mL/min con los filtros actuales. Antes de subirlo, revisa tiempo, Qb y superficie.",
  dib:(x,f)=>{pTxt(x,"Qd 500 vs 800 (Qb 400, KoA 1400)",4,3,TPAL.txt,7);const a=hdMichaels(344,500,1190),b=hdMichaels(344,800,1190*1.1);
   pB(x,20,30,Math.round(a/3),14,TPAL.azul);pTxt(x,"Qd 500 → "+Math.round(a),24,33,"#ffffff",7);
   pB(x,20,52,Math.round(b/3*Math.min(1,f/20)),14,TPAL.verde);pTxt(x,"Qd 800 → "+Math.round(b),24,55,"#ffffff",7);pTxt(x,"(+ "+Math.round(b-a)+" mL/min)",60,74,TPAL.warn,8)}},
 {t:"El KoA real cae con <b>coágulos</b>, fibras tapadas o reúso: el Kt/V baja sin que cambie la prescripción. Si cae el Kt/V, revisa filtro, acceso y tiempo efectivo.",
  dib:(x,f)=>{pFondo(x);pTit(x,"KoA QUE SE PIERDE",TPAL.bad);pB(x,50,16,40,64,"#132b40","#2b4a6b");const n=Math.floor(f/12)%7;
   for(let i=0;i<7;i++)pB(x,53+i*5,18,2,60,i<n?"#4a1118":"#c42a2c");pTxt(x,"fibras útiles "+(7-n)+"/7",48,84,n>3?TPAL.bad:TPAL.txt,7)}}];
const HD_L3=[
 {t:"En <b>convección</b>, el agua plasmática cruza la membrana y arrastra solutos medianos como la β2-microglobulina, que la difusión casi no mueve.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CONVECCIÓN",TPAL.txt);hdFibra(x,10,22,140,30);for(let i=0;i<8;i++){const p=(f*2+i*16)%120;pB(x,14+p,26+(i*5)%10,3,3,"#9fe8ff");pB(x,14+((p+30)%120),54+((f+i*7)%16),3,3,"#9fe8ff")}
   for(let i=0;i<4;i++){pB(x,28+i*30,56,4,10,TPAL.morado)}pTxt(x,"agua + β2M ↓",50,74,"#9fe8ff",7)}},
 {t:"En <b>postdilución</b> la sustitución entra después del filtro: cada litro depura al máximo, pero la sangre se concentra dentro. Mantén el filtrado ≈ 25–30 % del Qb.",
  dib:(x,f)=>{pFondo(x);pTit(x,"POSTDILUCIÓN",TPAL.txt);pB(x,40,22,50,40,"#132b40","#2b4a6b");const ff=[20,25,30,35][Math.floor(f/16)%4];
   pB(x,82,22,8,40,ff>30?"#5a0d12":ff>25?"#7a1418":"#c42a2c");hdFl(x,10,42,38,TPAL.rojo);hdFl(x,92,42,140,TPAL.azul);pB(x,110,24,3,12,TPAL.morado);
   pTxt(x,"sust",104,14,TPAL.morado,7);pTxt(x,"FF "+ff+" %",48,68,ff>30?TPAL.bad:ff>25?TPAL.warn:TPAL.ok,9)}},
 {t:"<b>CONVINCE</b> (2023): HDF de alto volumen (≥ 23 L) frente a HD de alto flujo redujo la mortalidad por cualquier causa (HR 0.77). El volumen convectivo es la dosis.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CONVINCE · NEJM 2023",TPAL.txt);pB(x,20,22,50,50,"#0e1c2c",TPAL.gris);pB(x,90,22,50,50,"#0e1c2c",TPAL.ok);
   pTxt(x,"HD alto",26,28,TPAL.gris,7);pTxt(x,"flujo",30,36,TPAL.gris,7);pTxt(x,"HDF",106,28,TPAL.ok,8);pTxt(x,"≥ 23 L",102,38,TPAL.ok,8);
   pTxt(x,"muerte: HR 0.77",44,78,Math.floor(f/12)%2?TPAL.ok:TPAL.txt,8)}},
 {t:"Para llegar a 23 L: Qb ≥ 350–400 (agujas 15G), 4 h sin acortar, dializador de 1.6–1.9 m² muy permeable y sustitución que sube 25 mL/min por semana.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CÓMO LLEGAR A 23 L",TPAL.txt);["Qb 350–400 mL/min","4 h (no acortar)","1.6–1.9 m², Kuf > 50","sust 50 → 125 mL/min"].forEach((s,i)=>{const on=Math.floor(f/14)%4===i;
   pB(x,10,18+i*18,140,14,on?"#17283a":"#0e1c2c",on?TPAL.morado:"#2b4a6b");pTxt(x,s,16,21+i*18,on?"#d9b3ff":TPAL.txt,8)})}}];
const HD_L4=[
 {t:"Durante la sesión el Na sérico se acerca al del <b>baño</b> de forma exponencial: rápido al principio y luego más lento. Qb, KoA y tiempo deciden cuánto llega.",
  dib:(x,f)=>{pFondo(x);pTit(x,"Na SÉRICO EN LA SESIÓN",TPAL.txt);pB(x,14,14,140,70,"#0e1c2c","#2b4a6b");
   hdGraf(x,16,80,136,60,u=>.1+.75*(1-Math.exp(-3*u)),TPAL.amar);hdGraf(x,16,80,136,60,u=>.1+.75*(1-Math.exp(-.8*u)),TPAL.ok);
   x.strokeStyle=TPAL.dim;x.setLineDash([2,2]);x.beginPath();x.moveTo(16,35);x.lineTo(152,35);x.stroke();x.setLineDash([]);
   pTxt(x,"Na del baño",100,26,TPAL.dim,7);pTxt(x,"Qb alto",110,46,TPAL.amar,7);pTxt(x,"Qb bajo",110,66,TPAL.ok,7)}},
 {t:"<b>Gibbs-Donnan</b>: las proteínas aniónicas retienen Na (factor ≈ 0.95–0.97), pero el plasma solo es 93 % agua. Los dos efectos casi se cancelan: el Na sérico tiende al del baño ± 2.",
  dib:(x,f)=>{pFondo(x);pTit(x,"GIBBS-DONNAN",TPAL.txt);pB(x,10,18,64,60,"#1d3550","#2b4a6b");pB(x,86,18,64,60,"#16402a","#2b4a6b");pB(x,78,18,2,60,"#9fe8ff");
   for(let i=0;i<4;i++)pTxt(x,"−",18+i*14,30+(i%2)*20,TPAL.bad,9);for(let i=0;i<7;i++)pB(x,16+((i*9+f)%50),24+(i*13)%48,2,2,TPAL.amar);
   for(let i=0;i<6;i++)pB(x,90+((i*9+f)%50),24+(i*13)%48,2,2,TPAL.amar);pTxt(x,"plasma",20,80,TPAL.txt,7);pTxt(x,"baño",104,80,TPAL.txt,7)}},
 {t:"Baño <b>más alto</b> que el sérico: carga de Na, sed, más ganancia de peso e hipertensión. <b>Más bajo</b>: calambres e hipotensión. Alinéalo, ±2–3 mmol/L.",
  dib:(x,f)=>{pFondo(x);pTit(x,"GRADIENTE DE SODIO",TPAL.txt);const s=Math.floor(f/24)%2;pB(x,10,20,140,26,"#0e1c2c",s?TPAL.warn:TPAL.azul);
   pTxt(x,s?"baño > sérico":"baño < sérico",16,24,s?TPAL.warn:TPAL.azul,8);pTxt(x,s?"sed · peso ↑ · TA ↑":"calambres · hipotensión",16,34,TPAL.txt,7);
   pB(x,10,52,140,24,"#0e1c2c",TPAL.ok);pTxt(x,"alinea con el Na del paciente",16,60,TPAL.ok,7)}},
 {t:"Na 112 que necesita diálisis: <b>frena</b>. Qb 50–150, dializador pequeño, 1–2 h, baño mínimo y glucosada 5 % en la línea venosa. Mide Na cada hora.",
  dib:(x,f)=>{pFondo(x);pTit(x,"HIPONATREMIA GRAVE",TPAL.bad);["Qb 50–150","dializador pequeño","1–2 h","baño 130 + D5 % venoso"].forEach((s,i)=>{const on=Math.floor(f/14)%4===i;
   pB(x,10,18+i*18,140,14,on?"#17283a":"#0e1c2c",on?TPAL.ok:"#2b4a6b");pTxt(x,s,16,21+i*18,on?TPAL.ok:TPAL.txt,8)})}}];
const HD_L5=[
 {t:"La urea vive en dos pozas: la sangre, que la diálisis limpia rápido, y las células y el músculo, que la sueltan despacio.",
  dib:(x,f)=>{pFondo(x);pTit(x,"DOS POZAS",TPAL.txt);pB(x,10,22,60,50,"#1d3550","#2b4a6b");pB(x,90,30,50,34,"#3a1018","#2b4a6b");
   pTxt(x,"células",22,74,TPAL.txt,7);pTxt(x,"sangre",100,66,TPAL.txt,7);const n=Math.max(1,12-Math.floor(f/5)%12);
   for(let i=0;i<14;i++)pB(x,14+(i*7)%52,26+(i*11)%42,2,2,TPAL.amar);for(let i=0;i<n/2;i++)pB(x,94+(i*9)%42,34+(i*7)%26,2,2,TPAL.amar);hdFl(x,72,46,88,TPAL.amar)}},
 {t:"Al terminar, la urea de las células vuelve a la sangre: el <b>rebote</b> dura 30–60 min. La muestra post inmediata subestima la urea real.",
  dib:(x,f)=>{pFondo(x);pTit(x,"REBOTE",TPAL.txt);pB(x,14,14,140,70,"#0e1c2c","#2b4a6b");
   hdGraf(x,16,80,90,60,u=>1-.7*(1-Math.exp(-1.6*u))/(1-Math.exp(-1.6)),TPAL.amar);hdGraf(x,106,80,46,60,u=>.3+.1*(1-Math.exp(-4*u)),TPAL.bad);
   pTxt(x,"sesión",40,16,TPAL.dim,7);pTxt(x,"+30–60 min",106,16,TPAL.bad,7)}},
 {t:"Por eso el spKt/V <b>sobrestima</b> la dosis. El eKt/V corrige el rebote: sp − 0.6·sp/t + 0.03 con FAV. Diferencia típica 0.15–0.25.",
  dib:(x,f)=>{pFondo(x);pTit(x,"spKt/V vs eKt/V",TPAL.txt);const sp=1.5,ek=sp-.6*sp/4+.03;pB(x,20,30,Math.round(sp*70),14,TPAL.amar);pTxt(x,"sp 1.50",Math.round(sp*70)+24,33,TPAL.amar,8);
   pB(x,20,52,Math.round(ek*70*Math.min(1,f/20)),14,TPAL.ok);pTxt(x,"e "+tN(ek,2),Math.round(ek*70)+24,55,TPAL.ok,8);pTxt(x,"4 h, FAV",60,74,TPAL.dim,7)}},
 {t:"Sesiones <b>cortas e intensas</b> tienen más rebote: un Qb altísimo en 2.5 h aparenta un Kt/V que no se entrega. El tiempo vale más que la velocidad.",
  dib:(x,f)=>{pFondo(x);pTit(x,"TIEMPO vs INTENSIDAD",TPAL.txt);[[2.5,1.5],[4,1.5]].forEach((c,i)=>{const ek=c[1]-.6*c[1]/c[0]+.03;pB(x,10,22+i*30,140,24,"#0e1c2c",i?TPAL.ok:TPAL.warn);
   pTxt(x,c[0]+" h · sp "+c[1],16,26+i*30,TPAL.txt,8);pTxt(x,"eKt/V "+tN(ek,2),16,36+i*30,i?TPAL.ok:TPAL.warn,8)})}}];
const HD_L6=[
 {t:"<b>Presión arterial</b> (antes de la bomba, negativa): refleja cuánto le cuesta al acceso dar el Qb. Muy negativa: aguja mal puesta, estenosis de entrada o catéter pegado.",
  dib:(x,f)=>{pFondo(x);pTit(x,"PRESIÓN ARTERIAL",TPAL.txt);pB(x,10,20,140,14,"#0e1c2c","#2b4a6b");const v=80+((f*4)%200);pB(x,10,20,Math.round(140*v/280),14,v>250?TPAL.bad:v>200?TPAL.warn:TPAL.rojo);
   pTxt(x,"−"+v+" mmHg",56,40,v>250?TPAL.bad:TPAL.txt,8);pTxt(x,"rango −80 a −250",36,56,TPAL.dim,7)}},
 {t:"<b>Presión venosa</b> alta: aguja infiltrada o cámara coagulada si es súbita; estenosis de salida si sube sesión tras sesión y sangra más al retirar las agujas.",
  dib:(x,f)=>{pFondo(x);pTit(x,"PRESIÓN VENOSA",TPAL.txt);pB(x,14,14,140,60,"#0e1c2c","#2b4a6b");x.strokeStyle=TPAL.azul;x.beginPath();
   for(let i=0;i<10;i++){const y=66-i*5-(i>6?(i-6)*4:0);i?x.lineTo(18+i*14,y):x.moveTo(18,y)}x.stroke();pTxt(x,"sesiones →",60,76,TPAL.dim,7);pTxt(x,"estenosis",100,18,TPAL.bad,7)}},
 {t:"<b>Recirculación</b>: sangre ya dializada vuelve a entrar. Ocurre con agujas invertidas o muy juntas, o si el flujo del acceso es menor que el Qb. Baja el Kt/V real.",
  dib:(x,f)=>{pFondo(x);pTit(x,"RECIRCULACIÓN",TPAL.txt);pB(x,10,40,140,14,"#3a1a2a","#8a3a5a");pB(x,40,30,4,12,TPAL.rojo);pB(x,60,30,4,12,TPAL.azul);
   const p=(f*2)%20;pB(x,62-p,46,3,3,"#bcd8f0");hdFl(x,64,62,40,TPAL.warn);pTxt(x,"agujas juntas o Qa < Qb",22,68,TPAL.warn,7);pTxt(x,"R = (S−A)/(S−V)",34,80,TPAL.txt,7)}}];

/* ---------- 6. CASOS ---------- */
const hdBase=o=>Object.assign({mod:"hd",acc:"fav",qb:350,qd:500,tmin:240,uf:2.5,dz:"af19",qsub:0,anti:"hnf",nad:138,kd:2,hco3d:32,cad:1.25,temp:36.5,
 nap:138,kp:5.2,hco3p:21,urea:150,hto:33,pas:130,fragil:"no",recirc:0,esten:0,coag:0,ses:3,kru:0,peso:70,talla:168,edad:55,sexo:"m",dw:0,sx:"estable"},o||{});
/* Valores posteriores a la sesión (spKt/V, URR, eKt/V, Na/K/HCO₃ post): son el RESULTADO de la prescripción, así que se
   muestran como «?» hasta que una decisión del caso cambia la prescripción (Qb, Qd, tiempo, UF, filtro, baño, temperatura…).
   Antes, el monitor solo enseña lo que se ve en la máquina y el paciente. Un caso cuya premisa es un Kt/V ya medido usa verPost:true. */
const HD_RX=["mod","qb","qd","tmin","uf","dz","qsub","nad","kd","hco3d","cad","temp","ses","recirc","esten","dw"];
const hdPost=st=>st._post!==false;
const hdFirma=st=>HD_RX.map(k=>st[k]).join("|");
function hdOcultaPost(casos){casos.forEach(c=>{if(typeof c.st==="object")c.st._post=c.verPost?true:false;
 Object.values(c.nodos).forEach(n=>{if(!Array.isArray(n.op))return;n.op.forEach(o=>{const ef0=o.ef;o.ef=st=>{const a=hdFirma(st);if(ef0)ef0(st);if(hdFirma(st)!==a)st._post=true}})})})}
function hdMon(st){const R=hdCalc(st),V=hdPost(st);return [["TA sistólica",st.pas+" mmHg",st.pas<90?"bad":st.pas<105?"warn":"ok"],["Paciente",st.sx,/estable|bien|sin/.test(st.sx)?"ok":"warn"],
 ["Qb / t",tN(R.qb,0)+" · "+tN(R.tmin,0)+" min","ok"],["UF",tN(R.ufr,1)+" mL/kg/h",hdNivUfr(R.ufr)],["spKt/V",V?tN(R.kv,2):"?",V?hdNivKtv(R.kv):""],
 ["Na post",V?tN(R.napost,0)+" ("+(R.dNa>0?"+":"")+tN(R.dNa,0)+")":"?",V?hdNivNa(R.dNa):""],["K post",V?hdK(R.kpost):"?",V?(R.kpost<3?"bad":"ok"):""],["HCO₃ post",V?tN(R.bpost,0):"?",V?(R.bpost>30?"warn":"ok"):""],
 ["PA / PV",R.pa+" / "+R.pv,R.pa<-250||R.pv>250?"bad":"ok"],["Riesgo hipot.",R.rh>=55?"alto":R.rh>=30?"medio":"bajo",hdNivRh(R.rh)]].concat(R.hdf?[["V conv",tN(R.vconv,1)+" L",R.vconv<23?"warn":"ok"],["FF",tN(R.ffb,0)+" %",R.ffb>30?"bad":"ok"]]:[])}
// oculta los valores post de la pantalla hasta la decisión (lógica del caso)
const hdCv=(x,st)=>{hdMaq(x,st,Date.now(),!hdPost(st))};
const HD_CASOS=[
{id:"hd_c1",titulo:"Hipotensión a la mitad de la sesión",
 intro:'Mujer de 68 años, diabética. Ganó 4.2 kg; prescripción de 3.5 h. A las 2 h: TA 82/50, náusea y bostezos.',
 st:hdBase({uf:4.2,tmin:210,temp:36.8,nad:136,nap:140,pas:82,fragil:"si",peso:62,sexo:"f",sx:"náusea, mareo"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Qué haces ahora?",
  op:[
   {t:"Bolo de solución salina y seguir con la misma UF programada",pts:0,sig:"n2",ef:st=>{st.pas=88;st.sx="vuelve a caer"},fb:"La UF sigue por encima del rellenado vascular: la TA vuelve a caer en minutos."},
   {t:"Trendelenburg, pausar la UF y bolo de 100–250 mL de SSN",pts:2,sig:"n2",ef:st=>{st.uf=2.6;st.pas=108;st.sx="mejora"},fb:"Correcto. Pausar la UF permite el rellenado vascular; reanúdala más lenta cuando la TA se recupere."},
   {t:"Terminar ya la sesión y regresar toda la sangre del circuito",pts:1,sig:"n2",ef:st=>{st.tmin=120;st.uf=2.2;st.pas=104;st.sx="estable, sin terminar"},fb:"Resuelve el momento, pero pierde dosis y queda sobrecargada. Primero pausa la UF y repón."}]},
  n2:{t:"Para las próximas sesiones, ¿qué cambias?",
  op:[
   {t:"Na del baño fijo en 145 en todas las sesiones para sostener la TA",pts:1,sig:"fin",ef:st=>{st.nad=145;st.pas=112;st.sx="sed"},fb:"Sostiene la TA, pero carga Na: sed, más ganancia y más hipertensión. Úsalo poco y alinea el baño."},
   {t:"Midodrina antes de cada sesión, misma prescripción de UF",pts:1,sig:"fin",ef:st=>{st.pas=100;st.sx="mareo leve"},fb:"Puede ayudar, pero no corrige la causa: una tasa de UF de ≈ 19 mL/kg/h."},
   {t:"Dializado a 36 °C, 4 h y revisar peso seco y antihipertensivos",pts:2,sig:"fin",ef:st=>{st.temp=36;st.tmin=240;st.uf=3.2;st.nad=140;st.pas=118;st.sx="estable"},fb:"Baja la tasa de UF y el calor. MyTEMP no mostró beneficio general, pero enfriar ayuda al hipotenso."}]}},
 fin:st=>{const R=hdCalc(st);return "Tasa de UF final "+tN(R.ufr,1)+" mL/kg/h; riesgo "+(R.rh>=55?"alto":R.rh>=30?"medio":"bajo")+". La causa más común es UF rápida: tiempo, sal y peso seco."},
 ref:"CCN 7.ª ed. cap. 99 · MyTEMP, Lancet 2022;400:1693 · Flythe, Kidney Int 2011"},
{id:"hd_c2",titulo:"Síndrome de desequilibrio",
 intro:'Hombre de 34 años, primera HD por catéter temporal. Urea pre 380 mg/dL. Le prescribieron 4 h con Qb 350 y filtro grande.',
 st:hdBase({primera:"si",urea:380,acc:"cvct",uf:1.5,nap:134,pas:150,sx:"cefalea, vómito, confusión"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"A las 2.5 h: cefalea intensa, vómito y confusión. ¿Qué haces?",
  op:[
   {t:"Bajar el Qb a 250 mL/min y completar las 4 h que faltan",pts:0,sig:"n2",ef:st=>{st.qb=250;st.sx="convulsión"},fb:"La urea siguió cayendo y el gradiente osmótico creció: convulsionó."},
   {t:"Ondansetrón IV y seguir con la misma prescripción completa de hoy",pts:0,sig:"n2",ef:st=>{st.sx="estupor"},fb:"Tratas el síntoma, no la causa: la urea sigue cayendo rápido."},
   {t:"Detener la sesión y dar soporte; osmoterapia si convulsiona",pts:2,sig:"n2",ef:st=>{st.tmin=150;st.sx="somnoliento, mejora"},fb:"Correcto. Es edema cerebral por caída rápida de urea: se detiene la diálisis. Manitol o salina hipertónica si hay convulsiones."}]},
  n2:{t:"Ya está estable. ¿Cómo planeas la sesión de mañana? Urea pre 260.",pre:st=>{st.urea=260;st.tmin=240;st.qb=350},
  op:[
   {t:"4 h con la prescripción completa, porque ya pasó lo peor",pts:0,sig:"fin",ef:st=>{st.sx="cefalea otra vez"},fb:st=>"URR prevista "+tN(hdCalc(st).urr*100,0)+" % con urea aún alta: el riesgo persiste."},
   {t:"2 h, Qb 200 y filtro de 1.4 m² (URR ≈ 40 %); luego diario",pts:2,sig:"fin",ef:st=>{st.tmin=120;st.qb=200;st.dz="af14";st.sx="bien"},fb:st=>"URR prevista "+tN(hdCalc(st).urr*100,0)+" %. Luego 50 % y 60 %: la urea baja por pasos."},
   {t:"Esperar una semana sin diálisis para que se recupere del todo",pts:0,sig:"fin",ef:st=>{st.urea=420;st.tmin=0;st.sx="urémico, frote"},fb:"La uremia avanza. La solución es dializar poco y seguido, no dejar de dializar."}]}},
 fin:st=>"Prevención: URR ≤ 40 % la 1.ª vez, Qb bajo, filtro pequeño, Na del baño ≥ sérico y sesiones cortas diarias al inicio.",
 ref:"CCN 7.ª ed. cap. 99 · Daugirdas, Handbook of Dialysis 6.ª ed. 2025"},
{id:"hd_c3",titulo:"Hiperpotasemia de urgencia",
 intro:'Hombre de 61 años en HD, faltó a dos sesiones. K 7.8, ondas T picudas y QRS ancho. El equipo de HD tardará 40 min.',
 st:hdBase({kp:7.8,acc:"cvct",urea:210,pas:140,sx:"T picudas, QRS ancho"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Qué haces primero?",
  op:[
   {t:"Esperar la diálisis sin otro tratamiento; llega en 40 minutos",pts:0,sig:"n2",ef:st=>{st.sx="bradicardia"},fb:"40 minutos con QRS ancho es riesgo de paro. Estabiliza primero."},
   {t:"Bicarbonato de sodio IV solo, mientras se prepara la máquina",pts:0,sig:"n2",ef:st=>{st.sx="QRS ancho"},fb:"Efecto lento e inconstante sobre el K y no estabiliza la membrana."},
   {t:"Gluconato de calcio, insulina con glucosa y salbutamol",pts:2,sig:"n2",ef:st=>{st.kp=7;st.sx="QRS se angosta"},fb:"Correcto. El calcio estabiliza la membrana en minutos; insulina y β2 meten K a la célula. Solo la HD lo saca."}]},
  n2:{t:"Ya está conectado. ¿Baño y prescripción?",
  op:[
   {t:"K 2, Qb 325, 3.5 h; K a la hora y 2 h tras terminar",pts:2,sig:"fin",ef:st=>{st.kd=2;st.qb=325;st.tmin=210;st.sx="ritmo sinusal"},fb:st=>"K post ≈ "+hdK(hdCalc(st).kpost)+". Habrá rebote (más tras la insulina): mide después."},
   {t:"Baño sin K (K 0) para bajarlo lo más rápido posible",pts:0,sig:"fin",ef:st=>{st.kd=0;st.sx="extrasístoles"},fb:st=>"K post ≈ "+hdK(hdCalc(st).kpost)+". El gradiente enorme causa arritmias y muerte súbita: evita K < 2."},
   {t:"K 3 durante 2 h para no arriesgar una hipopotasemia",pts:1,sig:"fin",ef:st=>{st.kd=3;st.tmin=120;st.sx="estable"},fb:st=>"K post ≈ "+hdK(hdCalc(st).kpost)+": seguro, pero quita poco y volverá a subir."}]}},
 fin:st=>{const R=hdCalc(st);return "K post estimado "+hdK(R.kpost)+" mmol/L. Estabiliza, redistribuye y luego quita; nunca baño sin K de rutina."},
 ref:"CCN 7.ª ed. cap. 99 · KDIGO Controversies Conference on potassium, Kidney Int 2020;97:42 · Dilaver & Ikizler, CKJ 2024"},
{id:"hd_c4",titulo:"Hiponatremia de 112 que necesita diálisis",
 intro:'Mujer de 72 años en HD, desnutrida, faltó a dos sesiones. Na 112, K 6.4, urea 220, confusa sin convulsiones.',
 st:hdBase({nap:112,kp:6.4,urea:220,acc:"cvct",uf:1,peso:58,sexo:"f",edad:72,talla:155,sx:"confusa"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Cómo la dializas?",
  op:[
   {t:"Prescripción habitual: 4 h, Qb 350 y Na del baño 138",pts:0,sig:"n2",ef:st=>{},fb:st=>{const R=hdCalc(st);return "Na post ≈ "+tN(R.napost,0)+": sube "+tN(R.dNa,0)+" mmol/L. Riesgo alto de desmielinización osmótica."}},
   {t:"Qb 100, Qd 300, filtro pequeño, 2 h, Na del baño 130",pts:2,sig:"n2",ef:st=>{st.qb=100;st.qd=300;st.dz="af10";st.tmin=120;st.nad=130},fb:st=>{const R=hdCalc(st);return "Na post ≈ "+tN(R.napost,0)+" ("+(R.dNa>0?"+":"")+tN(R.dNa,1)+"). Bajas el K sin pasar el límite."}},
   {t:"No dializar todavía y corregir con NaCl 3 % intravenoso",pts:0,sig:"n2",ef:st=>{st.kp=6.9;st.sx="K 6.9, crepitantes"},fb:"Sin diálisis sube el K, y en anuria el 3 % solo carga volumen. Necesita HD lenta o TRRC."}]},
  n2:{t:st=>"A la hora el Na va en "+tN(st.nap+hdCalc(st).dna1,0)+". ¿Qué ajustas?",
  op:[
   {t:"Subir el Qb a 250 mL/min para terminar más pronto",pts:0,sig:"fin",ef:st=>{st.qb=250},fb:st=>"Na post ≈ "+tN(hdCalc(st).napost,0)+": más depuración también es más sodio."},
   {t:"Mantener todo igual y medir el Na solo al final",pts:1,sig:"fin",ef:st=>{},fb:st=>"Na post ≈ "+tN(hdCalc(st).napost,0)+". Sin medir cada hora no sabrás cuándo parar."},
   {t:"Glucosada 5 % a 300 mL/h en la línea venosa",pts:2,sig:"fin",ef:st=>{st.dw=300},fb:st=>"Na post ≈ "+tN(hdCalc(st).napost,0)+". El agua libre frena la subida; súmala a la UF."}]}},
 fin:st=>{const R=hdCalc(st);return "Na post "+tN(R.napost,0)+" (cambio "+tN(R.dNa,1)+"). Alto riesgo: meta 4–6, límite 8 en 24 h. La TRRC con bolsa de Na bajo es alternativa."},
 ref:"Verbalis, Am J Med 2013;126:S1 · Rosner & Connor, CJASN 2018;13:787 · CCN 7.ª ed. cap. 99"},
{id:"hd_c5",titulo:"Hipernatremia en paciente en HD",
 intro:'Hombre de 80 años en HD con neumonía, sin acceso libre al agua. Na 160, urea 180, mucosas secas. Le toca su sesión.',
 st:hdBase({nap:160,urea:180,pas:105,peso:62,edad:80,sx:"somnoliento, seco"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Qué baño y prescripción?",
  op:[
   {t:"Baño de 152 (cerca del sérico), Qb 250, 3 h; agua libre luego",pts:2,sig:"n2",ef:st=>{st.nad=152;st.qb=250;st.tmin=180},fb:st=>"Na post ≈ "+tN(hdCalc(st).napost,0)+". Bajas despacio y repones el agua que falta."},
   {t:"Baño habitual de 138 mmol/L para corregir el sodio lo más rápido",pts:0,sig:"n2",ef:st=>{},fb:st=>{const R=hdCalc(st);return "Na post ≈ "+tN(R.napost,0)+": baja "+tN(-R.dNa,0)+" en 4 h. En hipernatremia crónica eso es edema cerebral."}},
   {t:"TRRC con bolsa de Na ajustado, porque está inestable",pts:2,sig:"n2",ef:st=>{st.nad=155;st.qb=150;st.tmin=240;st.qd=300},fb:"Opción válida: la TRRC corrige de forma más predecible. Meta ≤ 10–12 mmol/L en 24 h."}]},
  n2:{t:"Está hipovolémico. ¿Cuánta UF?",
  op:[
   {t:"La UF habitual de 2.5 L, como en cada sesión",pts:0,sig:"fin",ef:st=>{st.uf=2.5;st.pas=84;st.sx="hipotenso"},fb:"Hipotensión: quitaste volumen a un paciente deshidratado."},
   {t:"Ninguna o mínima, porque está deshidratado",pts:2,sig:"fin",ef:st=>{st.uf=0;st.pas=115;st.sx="más despierto"},fb:"Correcto: está seco. Quitar volumen empeora la perfusión."},
   {t:"Quitar 1 L para dejar margen de volumen",pts:1,sig:"fin",ef:st=>{st.uf=1;st.pas=100;st.sx="estable"},fb:"Tolerado, pero no había razón para quitar líquido."}]}},
 fin:st=>{const R=hdCalc(st);return "Na post "+tN(R.napost,0)+". Hipernatremia = falta de agua: corrige despacio y repón agua libre."},
 ref:"CCN 7.ª ed. cap. 99 · Rosner & Connor, CJASN 2018"},
{id:"hd_c6",titulo:"Alcalosis por bicarbonato alto",
 intro:'Mujer de 52 años con vómito de tres días. HCO₃ pre 30, K 3.6. Baño HCO₃ 37 y K 2. Al final: palpitaciones y parestesias.',
 st:hdBase({hco3p:30,hco3d:37,kp:3.6,kd:2,nap:136,sexo:"f",peso:60,sx:"palpitaciones, parestesias"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Qué cambias del baño?",
  op:[
   {t:"Solo subir el K del baño a 3 y dejar el HCO₃ igual",pts:1,sig:"n2",ef:st=>{st.kd=3},fb:st=>"K post ≈ "+hdK(hdCalc(st).kpost)+", pero el HCO₃ post sigue en "+tN(hdCalc(st).bpost,0)+"."},
   {t:"Dejar el baño igual y dar gluconato de calcio IV",pts:0,sig:"n2",ef:st=>{},fb:"Tratas un síntoma; la alcalosis y el K bajo siguen."},
   {t:"HCO₃ del baño al mínimo (25–28) y K del baño 3",pts:2,sig:"n2",ef:st=>{st.hco3d=26;st.kd=3;st.sx="mejora"},fb:st=>{const R=hdCalc(st);return "HCO₃ post ≈ "+tN(R.bpost,0)+", K post ≈ "+hdK(R.kpost)+": menos alcalosis y menos hipopotasemia."}}]},
  n2:{t:"¿Por qué importa la alcalosis post?",
  op:[
   {t:"No importa: el HCO₃ alto protege el hueso del paciente",pts:0,sig:"fin",fb:"La acidosis pre daña, pero la alcalosis post también: se busca el punto medio."},
   {t:"Baja el Ca iónico y el K, y favorece arritmias",pts:2,sig:"fin",fb:"Además, en DOPPS los baños de HCO₃ > 38 se asociaron a más mortalidad."},
   {t:"Solo produce náusea y desaparece al terminar la sesión",pts:0,sig:"fin",fb:"Su riesgo principal es eléctrico: Ca iónico y K bajos."}]}},
 fin:st=>{const R=hdCalc(st);return "HCO₃ post "+tN(R.bpost,0)+", K post "+hdK(R.kpost)+". Personaliza el HCO₃ del baño con el valor pre."},
 ref:"Dilaver & Ikizler, CKJ 2024 · Tentori, AJKD 2013;62:738 (DOPPS) · CCN 7.ª ed. cap. 99"},
{id:"hd_c7",titulo:"Calambres al final de la sesión",
 intro:'Hombre de 45 años. En la última hora, calambres intensos en las piernas. Ya va 0.8 kg por debajo de su peso seco de hace un mes.',
 st:hdBase({uf:3.8,tmin:210,nad:135,nap:139,peso:68,pas:110,sx:"calambres"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Qué haces?",
  op:[
   {t:"Pausar la UF y dar SSN o solución hipertónica",pts:2,sig:"n2",ef:st=>{st.uf=3;st.sx="cede"},fb:"Correcto. Los calambres reflejan contracción de volumen e hipoosmolalidad."},
   {t:"Quinina por vía oral antes de cada sesión",pts:0,sig:"n2",ef:st=>{},fb:"No se recomienda: arritmias, trombocitopenia y hemólisis."},
   {t:"Masaje en las piernas y seguir con la misma UF",pts:0,sig:"n2",ef:st=>{st.sx="más calambres";st.pas=96},fb:"La causa sigue: más volumen sale del que se rellena."}]},
  n2:{t:"¿Y para la próxima semana?",
  op:[
   {t:"Na del baño fijo en 145 mmol/L en todas las sesiones",pts:1,sig:"fin",ef:st=>{st.nad=145;st.sx="sed"},fb:"Quita calambres, pero carga sodio: sed y más ganancia."},
   {t:"Acortar la sesión 30 min para que dure menos el malestar",pts:0,sig:"fin",ef:st=>{st.tmin=180},fb:st=>"La tasa de UF sube a "+tN(hdCalc(st).ufr,1)+" mL/kg/h: más calambres."},
   {t:"Subir el peso seco, alinear el Na del baño y menos sal",pts:2,sig:"fin",ef:st=>{st.nad=139;st.uf=2.6;st.tmin=240;st.sx="sin calambres"},fb:"Ataca las tres causas: peso seco bajo, Na del baño bajo y ganancia grande."}]}},
 fin:st=>{const R=hdCalc(st);return "Tasa de UF "+tN(R.ufr,1)+" mL/kg/h. Calambres frecuentes = revisa peso seco, Na del baño y ganancia."},
 ref:"CCN 7.ª ed. cap. 99 · Dilaver & Ikizler, CKJ 2024"},
{id:"hd_c8",verPost:true,titulo:"Presión venosa que sube",
 intro:'FAV braquiocefálica de 3 años. La PV sube sesión tras sesión: hoy 300 mmHg con Qb 400. Sangra más al retirar agujas y el Kt/V bajó.',
 st:hdBase({qb:400,esten:70,sx:"sangrado post punción"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Primer paso en esta sesión?",
  op:[
   {t:"Subir el límite de la alarma de PV para terminar la sesión",pts:0,sig:"n2",ef:st=>{},fb:"Silencias la señal y te arriesgas a perder el acceso."},
   {t:"Revisar aguja venosa, líneas y cámara por coágulos",pts:2,sig:"n2",ef:st=>{},fb:"Lo agudo primero. Si aguja y cámara están bien, el patrón progresivo apunta a estenosis de salida."},
   {t:"Bajar el Qb a 300 mL/min y seguir como si nada",pts:1,sig:"n2",ef:st=>{st.qb=300},fb:"Baja la PV, pero también la dosis, y no estudia la causa."}]},
  n2:{t:"Aguja y cámara sin problema. ¿Y luego?",
  op:[
   {t:"Doppler o fistulografía, y angioplastia si hay estenosis",pts:2,sig:"fin",ef:st=>{st.esten=10;st.qb=400;st.sx="sin sangrado prolongado"},fb:st=>"Tras la angioplastia la PV baja a "+hdCalc(st).pv+" mmHg."},
   {t:"Aumentar la dosis de heparina en bolo y en infusión continua",pts:0,sig:"fin",ef:st=>{st.sx="sangra más"},fb:"No es coagulación: es anatomía. Más heparina solo sangra más."},
   {t:"Esperar a que se trombose para mandarlo a cirugía",pts:0,sig:"fin",ef:st=>{st.esten=90;st.sx="thrill débil"},fb:"Una trombosis cuesta catéter y a veces el acceso."}]}},
 fin:st=>{const R=hdCalc(st);return "PV "+R.pv+" mmHg. La tendencia de PV, el sangrado prolongado y la caída del Kt/V juntos sugieren estenosis."},
 ref:"KDOQI acceso vascular 2019 · CCN 7.ª ed."},
{id:"hd_c9",verPost:true,titulo:"Kt/V que cae: recirculación",
 intro:'El Kt/V bajó de 1.5 a 1.1 sin cambiar la prescripción. FAV radiocefálica; enfermería coloca las agujas a 2 cm.',
 st:hdBase({recirc:30,sx:"estable"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Qué haces?",
  op:[
   {t:"Subir el Qb a 450 mL/min para recuperar la dosis",pts:0,sig:"n2",ef:st=>{st.qb=450},fb:st=>"K efectiva "+tN(hdCalc(st).keff,0)+" mL/min: el Qb extra regresa por el acceso."},
   {t:"Alargar la sesión 30 min y repetir el Kt/V en un mes",pts:1,sig:"n2",ef:st=>{st.tmin=270},fb:"Compensa en parte, pero no corrige la causa."},
   {t:"Medir la recirculación y revisar las agujas",pts:2,sig:"n2",ef:st=>{},fb:"Urea A 100, V 40, S 125: R = (125−100)/(125−40) = 29 %. Hay recirculación."}]},
  n2:{t:"¿Cómo lo corriges?",
  op:[
   {t:"Invertir las líneas arterial y venosa del circuito hoy",pts:0,sig:"fin",ef:st=>{st.recirc=40},fb:"Invertir las líneas aumenta la recirculación."},
   {t:"Separar las agujas, orientarlas bien y medir el Qa",pts:2,sig:"fin",ef:st=>{st.recirc=0;st.qb=350},fb:st=>"spKt/V vuelve a "+tN(hdCalc(st).kv,2)+"."},
   {t:"Dejarlo así y alargar la sesión a 5 horas cada vez",pts:1,sig:"fin",ef:st=>{st.tmin=300},fb:"Sube la dosis con un costo de tiempo; el acceso sigue sin estudiar."}]}},
 fin:st=>{const R=hdCalc(st);return "spKt/V "+tN(R.kv,2)+" con recirculación "+tN(R.rec*100,0)+" %. Más de 10 % por urea es significativa."},
 ref:"KDOQI acceso vascular 2019 · Daugirdas, Handbook of Dialysis 6.ª ed. 2025"},
{id:"hd_c10",titulo:"Primera sesión de un paciente urémico",
 intro:'Hombre de 50 años, ERC G5 sin control: urea 320, K 6.0, HCO₃ 13, Na 132; edema de piernas sin edema pulmonar. Catéter tunelizado nuevo.',
 st:hdBase({primera:"si",urea:320,kp:6,hco3p:13,nap:132,nad:138,acc:"cvc",uf:4,peso:72,sx:"náusea, edema"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Cuál es su primera prescripción?",
  op:[
   {t:"4 h, Qb 400, filtro de 1.9 m² y UF de 4 L completos",pts:0,sig:"n2",ef:st=>{st.qb=400;st.sx="cefalea, hipotensión";st.pas=88},fb:st=>"URR ≈ "+tN(hdCalc(st).urr*100,0)+" % y UF rápida: desequilibrio e hipotensión."},
   {t:"Solo ultrafiltración aislada de 4 L, sin difusión",pts:0,sig:"n2",ef:st=>{st.qd=100;st.tmin=120;st.pas=90;st.sx="hipotenso, K igual"},fb:"Quita líquido, pero no trata el K ni la acidosis; 4 L en 2 h baja la TA."},
   {t:"2 h, Qb 200, filtro 1.4 m², K 2, HCO₃ 32, UF 1.5 L",pts:2,sig:"n2",ef:st=>{st.tmin=120;st.qb=200;st.dz="af14";st.nad=135;st.kd=2;st.hco3d=32;st.uf=1.5;st.sx="tolera bien"},fb:st=>"URR ≈ "+tN(hdCalc(st).urr*100,0)+" %, sin cambios bruscos de Na ni de HCO₃."}]},
  n2:{t:"¿Cómo sigues los próximos días?",
  op:[
   {t:"Saltar mañana a 4 h con Qb 400 y la dosis ya completa",pts:1,sig:"fin",ef:st=>{st.tmin=240;st.qb=400;st.urea=250;st.qd=500},fb:"Con urea aún alta todavía hay riesgo de desequilibrio: mejor escalonar."},
   {t:"Diario: 3 h, luego 3.5–4 h; medir función residual",pts:2,sig:"fin",ef:st=>{st.tmin=210;st.qb=300;st.dz="af19";st.uf=2;st.qd=500;st.urea=180;st.sx="mejor"},fb:"Así llegas a la dosis completa sin desequilibrio y decides si es candidato a HD incremental."},
   {t:"Pasar ya a dos sesiones de 2 h por semana (incremental)",pts:0,sig:"fin",ef:st=>{st.ses=2;st.tmin=120;st.qd=500},fb:"Dosis insuficiente. La incremental exige Kru ≥ 3 mL/min y sesiones de duración normal."}]}},
 fin:st=>"Primera semana: sesiones cortas y diarias, URR 40 → 50 → 60 %, UF ≤ 2 L y corrección gradual de la acidosis.",
 ref:"CCN 7.ª ed. cap. 99 · KDOQI HD adequacy 2015"},
{id:"hd_c11",titulo:"HD en el embarazo (resumen)",
 intro:'Mujer de 28 años en HD 3 × 4 h. Prueba de embarazo positiva, 14 SDG. Urea pre 120 mg/dL.',
 st:hdBase({sexo:"f",edad:28,peso:60,talla:160,kp:4.2,hco3p:24,urea:120,uf:1.5,sx:"14 SDG"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Cómo cambias la dosis?",
  op:[
   {t:"Mantener las 12 h por semana que ya recibe",pts:0,sig:"n2",ef:st=>{},fb:"Con 12 h/semana el pronóstico fetal es claramente peor."},
   {t:"Subir a 4 sesiones por semana de 4 h cada una",pts:1,sig:"n2",ef:st=>{st.ses=4;st.urea=100},fb:"Mejora, pero queda lejos de las ≥ 36 h asociadas a mejores resultados."},
   {t:"≥ 36 h/semana, con BUN pre < 50 mg/dL",pts:2,sig:"n2",ef:st=>{st.ses=6;st.tmin=360;st.urea=80;st.uf=.8},fb:"Más horas se asociaron a más nacidos vivos y mayor peso al nacer (Hladunewich 2014)."}]},
  n2:{t:"Con diálisis casi diaria, ¿qué ajustas del baño?",
  op:[
   {t:"HCO₃ 25–28, K 3–4, Ca 1.5 y vigilar el fósforo",pts:2,sig:"fin",ef:st=>{st.hco3d=26;st.kd=3;st.cad=1.5},fb:"Evitas alcalosis (ya hay alcalosis respiratoria), hipopotasemia e hipofosfatemia."},
   {t:"Mantener el mismo baño estándar que ya usaba antes",pts:0,sig:"fin",ef:st=>{},fb:st=>"HCO₃ post ≈ "+tN(hdCalc(st).bpost,0)+" y K post ≈ "+hdK(hdCalc(st).kpost)+": alcalosis e hipopotasemia."},
   {t:"K 2 y HCO₃ 38 para compensar la diálisis diaria",pts:0,sig:"fin",ef:st=>{st.kd=2;st.hco3d=38},fb:"Lo contrario: más alcalosis y más K bajo."}]}},
 fin:st=>"UF suave, ganancia 0.3–0.5 kg/semana en 2.º–3.er trimestre, heparina sí, más eritropoyetina, hierro y ácido fólico. Equipo con obstetricia.",
 ref:"Hladunewich, JASN 2014;25:1103 · CCN 7.ª ed. (embarazo y diálisis)"},
{id:"hd_c12",titulo:"Cambio a HDF postdilución",
 intro:'Hombre de 58 años, estable, FAV con agujas 16G y Qb 300. Tu unidad empieza HDF en línea.',
 st:hdBase({qb:300,dz:"af17",sx:"estable"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Cómo lo preparas?",
  op:[
   {t:"Sustitución de 150 mL/min desde hoy, con el mismo Qb de 300",pts:0,sig:"n2",ef:st=>{st.mod="hdf";st.qsub=150},fb:st=>"FF "+tN(hdCalc(st).ffb,0)+" %: hemoconcentración, TMP alta y filtro coagulado."},
   {t:"Agujas 15G, Qb 375–400, 4 h; sustitución 50 → +25/sem",pts:2,sig:"n2",ef:st=>{st.mod="hdf";st.qb=390;st.dz="af19";st.qsub=100},fb:st=>{const R=hdCalc(st);return "A las 2 semanas: volumen convectivo "+tN(R.vconv,1)+" L, FF "+tN(R.ffb,0)+" %."}},
   {t:"HDF y acortar a 3 h, porque depura más por hora",pts:0,sig:"n2",ef:st=>{st.mod="hdf";st.qb=350;st.qsub=100;st.tmin=180},fb:st=>"Volumen convectivo "+tN(hdCalc(st).vconv,1)+" L: no llega a 23. El tiempo no se recorta."}]},
  n2:{t:"La TMP sube y alarma la FF. ¿Qué haces?",pre:st=>{st.coag=Math.max(st.coag,25)},
  op:[
   {t:"Subir el límite de TMP para no perder volumen convectivo",pts:0,sig:"fin",ef:st=>{st.coag=70},fb:"El filtro se coaguló y perdiste la sangre del circuito."},
   {t:"Más heparina, sin tocar los flujos programados",pts:1,sig:"fin",ef:st=>{st.coag=15},fb:"Ayuda poco: el problema es la hemoconcentración, no la anticoagulación."},
   {t:"Bajar la sustitución; si no alcanza, predilución",pts:2,sig:"fin",ef:st=>{st.coag=5;st.qsub=Math.max(40,Math.min(st.qsub,Math.round(.28*st.qb-st.uf*1000/st.tmin)))},fb:st=>"FF "+tN(hdCalc(st).ffb,0)+" %; TMP "+hdCalc(st).tmp+" mmHg."}]}},
 fin:st=>{const R=hdCalc(st);return R.hdf?"Volumen convectivo "+tN(R.vconv,1)+" L, FF "+tN(R.ffb,0)+" %. Meta CONVINCE ≥ 23 L con FF ≤ 30 %.":"Sigue en HD."},
 ref:"Canaud & Davenport, Semin Dial 2022;35:413 · CONVINCE, NEJM 2023;389:700"}];

/* ---------- 7. GUARDIA: ACCESO VASCULAR Y FÁRMACOS ---------- */
const HD_ACCESO={id:"hd_acceso",titulo:"Acceso vascular: vigilancia y catéter",
 intro:'La base es la <b>exploración física</b> cada sesión (KDOQI 2019). El Qa y las presiones ayudan; ninguna cifra sola manda a angioplastia.',
 campos:[{k:"tipo",lab:"Acceso",v:"fav",opts:[["fav","FAV"],["injerto","Injerto (PTFE)"],["cvc","Catéter tunelizado"]]},
  {k:"qa",lab:"Qa medido (0 = no medido)",u:"mL/min",v:700,step:50},{k:"qa0",lab:"Qa previo (0 = no hay)",u:"mL/min",v:1000,step:50},
  {k:"qb",lab:"Qb que logras",u:"mL/min",v:350,step:25},{k:"pa",lab:"Presión arterial prebomba",u:"mmHg",v:-180,step:10},
  {k:"gc",lab:"Gasto cardiaco (0 = no medido)",u:"L/min",v:0,step:.5},{k:"recirc",lab:"Recirculación medida",u:"%",v:0,step:1},
  {k:"sangra",lab:"Sangrado al retirar agujas > 20 min",v:"no",opts:[["no","No"],["si","Sí"]]}],
 calc:v=>{const t=v.tipo||"fav",qa=Math.max(0,hdNum(v.qa,0)),qa0=Math.max(0,hdNum(v.qa0,0)),qb=hdNum(v.qb,350),pa=hdNum(v.pa,-180),gc=Math.max(0,hdNum(v.gc,0)),rc=Math.max(0,hdNum(v.recirc,0)),o=[];
  if(t==="cvc"){const dis=qb<300&&pa<-250;
   o.push({lab:"Función del catéter",val:dis?"disfunción":"adecuada",nivel:dis?"bad":"ok",nota:"Disfunción: no sostiene el Qb sin alargar la sesión (en la práctica < 300 mL/min con PA < −250)."});
   o.push({lab:"Qué hacer",val:dis?"lavado → reposición → alteplasa":"vigila tendencia",nivel:dis?"warn":"ok",nota:"Lavado enérgico, cambiar posición; si no cede: alteplasa 1–2 mg por luz 30–60 min. Si recurre: vaina de fibrina, recambio."});
   o.push({lab:"No inviertas las líneas de rutina",val:"recircula ~10–20 %",nivel:"warn",nota:"Solo como recurso temporal; baja el Kt/V entregado."});
   o.push({lab:"Plan",val:"FAV o injerto",nivel:"ok",nota:"KDOQI 2019: acceso AV preferido sobre catéter en la mayoría por menos infección. El catéter necesita plan de salida."});return o}
  const caida=qa&&qa0?100*(qa0-qa)/qa0:0,lim=t==="injerto"?600:500;
  o.push({lab:"Qa",val:qa?qa:"no medido",u:qa?"mL/min":"",d:0,nivel:!qa?"ok":qa<lim||caida>25?"bad":qa>2000?"warn":"ok",
   nota:qa?(qa<lim?"Bajo: estudia con Doppler o fistulografía. ":"")+(caida>25?"Cayó "+tN(caida,0)+" %: >25 % sugiere estenosis. ":"")+"Umbral clásico: injerto < 600, FAV < 400–500 mL/min.":"La exploración física sigue siendo la base."});
  if(qa&&qa<qb)o.push({lab:"Qa menor que Qb",val:"recirculación obligada",nivel:"bad",nota:"El circuito pide más sangre de la que llega al acceso: estenosis de entrada o agujas mal puestas."});
  o.push({lab:"Recirculación",val:rc,u:"%",d:0,nivel:rc>10?"bad":rc>5?"warn":"ok",nota:"> 10 % (flujo bajo): revisa agujas y estudia el acceso."});
  const ratio=qa&&gc?qa/(gc*1000):0;
  o.push({lab:"Alto flujo (corazón)",val:ratio?tN(100*ratio,0)+" % del GC":qa>2000?"Qa > 2 L/min":"sin datos de alto flujo",nivel:ratio>.3||qa>2000?"warn":"ok",nota:"Qa > 1.5–2 L/min o > 30 % del gasto: riesgo de IC de gasto alto; considera reducir flujo."});
  o.push({lab:"Exploración que no falla",val:v.sangra==="si"?"sangrado prolongado: estenosis de salida":"pulso, thrill, elevación del brazo",nivel:v.sangra==="si"?"warn":"ok",
   nota:"Pulso saltón, thrill solo sistólico o brazo elevado que no colapsa sugieren estenosis. Punción en escalera; ojal (buttonhole) solo en casos selectos por infección."});
  return o},
 formula:'<b>Umbrales clásicos de Qa</b>: injerto &lt; 600 mL/min o caída &gt; 25 %; FAV &lt; 400–500 mL/min. KDOQI 2019 no recomienda vigilancia rutinaria con Qa añadida a la exploración para mejorar permeabilidad: úsalos como apoyo.<br>'+
  '<b>Alto flujo</b>: Qa &gt; 1.5–2 L/min o Qa/GC &gt; 0.3. <b>Recirculación</b> &gt; 10 % por urea (flujo bajo).',
 ref:"KDOQI acceso vascular 2019 (Lok, Am J Kidney Dis 2020;75:S1) · CCN 7.ª ed. · Daugirdas, Handbook of Dialysis 6.ª ed. 2025"};

const HD_FARM={id:"hd_farm",titulo:"Antibióticos alrededor de la HD",
 intro:'Los fármacos pequeños, hidrosolubles y poco unidos a proteínas <b>se dializan</b>: dalos al final de la sesión. Confirma con farmacia y niveles.',
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"f",lab:"Antibiótico",v:"vanco",opts:[["vanco","Vancomicina"],["cefaz","Cefazolina"],["ceftaz","Ceftazidima"],["genta","Gentamicina / tobramicina"]]},
  {k:"niv",lab:"Nivel pre-HD de vancomicina (0 = sin nivel)",u:"mg/L",v:0,step:1}],
 calc:v=>{const p=Math.max(20,hdNum(v.peso,70)),f=v.f||"vanco",r=(x,s)=>Math.round(x/s)*s,o=[];
  if(f==="vanco"){const niv=hdNum(v.niv,0);
   o.push({lab:"Carga",val:r(20*p,250),u:"mg",d:0,nivel:"ok",nota:"20 mg/kg (peso real) en la última hora de la HD o al terminar."});
   o.push({lab:"Mantenimiento",val:"500 mg",nivel:"ok",nota:"En los últimos 30 min de cada sesión (IDSA 2009). Con filtros de alto flujo suele necesitarse más: guíate por el nivel."});
   o.push({lab:"Nivel pre-HD",val:niv?niv:"pídelo antes de la 3.ª dosis",u:niv?"mg/L":"",d:0,nivel:!niv?"ok":niv<15?"warn":niv>25?"bad":"ok",
    nota:niv?(niv<15?"Bajo: aumenta la dosis post-HD.":niv>25?"Alto: omite o reduce la siguiente dosis.":"En rango habitual 15–20 (hasta 25 en infección grave)."):"Meta habitual pre-HD 15–20 mg/L."})}
  else if(f==="cefaz"){o.push({lab:"Cefazolina",val:r(20*p,500),u:"mg tras cada HD",d:0,nivel:"ok",nota:"20 mg/kg al final de cada sesión. De elección para S. aureus sensible a meticilina."})}
  else if(f==="ceftaz"){o.push({lab:"Ceftazidima",val:"1 g tras cada HD",nivel:"ok",nota:"Cobertura de gram negativos en bacteriemia por catéter, junto con vancomicina."})}
  else {o.push({lab:"Gentamicina",val:Math.min(100,r(p,10)),u:"mg tras cada HD",d:0,nivel:"warn",nota:"1 mg/kg (máximo 100 mg). Ototóxica: evita cursos largos y si hay función residual."})}
  o.push({lab:"Bacteriemia por catéter",val:"vancomicina + gram negativo",nivel:"ok",nota:"Hemocultivos de catéter y periferia antes de iniciar. S. aureus, Pseudomonas o Candida: retira el catéter."});
  o.push({lab:"Regla general",val:"dosis después de dializar",nivel:"ok",nota:"Si la HD cae en el horario de una dosis, dala al terminar; la HDF y el alto flujo quitan más."});return o},
 formula:'Dosis de la guía IDSA de bacteriemia por catéter (2009, vigente sin actualización), en pacientes en HD: vancomicina 20 mg/kg de carga y 500 mg al final de cada sesión; cefazolina 20 mg/kg; ceftazidima 1 g; gentamicina 1 mg/kg (máx 100 mg); todas después de la HD.',
 ref:"Mermel, Clin Infect Dis 2009;49:1 (IDSA, bacteriemia por catéter) · Rybak, Am J Health Syst Pharm 2020;77:835 (vancomicina) · KDOQI acceso vascular 2019"};

const hdLista=(tit,c,items)=>(x,f)=>{pFondo(x);pTit(x,tit,c);items.forEach((s,i)=>{const on=Math.floor(f/14)%items.length===i,Y=15+i*17;
 pPanel(x,4,Y,152,15,on?"#22406a":"#16283f");pPanel(x,7,Y+2,11,11,on?c:"#2a3a52");pTxt(x,String(i+1),12.5,Y+4,on?PXO:TPAL.dim,7,{al:"c",ol:false});pTxt(x,s,22,Y+4,on?"#ffffff":"#c8d8e8",7,{max:132})})};
const HD_L7=[
 {t:"<b>Embolia aérea</b>: pinza la línea venosa, para la bomba, decúbito lateral izquierdo con la cabeza abajo y O₂ al 100 %. Cámara hiperbárica si hay déficit neurológico.",
  dib:hdLista("EMBOLIA AÉREA",TPAL.bad,["pinza venosa · para bomba","decúbito lateral izquierdo","cabeza abajo","O₂ 100 % · hiperbárica"])},
 {t:"<b>Hemólisis</b> (sangre color vino, dolor torácico o lumbar): para y <b>no regreses la sangre</b>. Trata el K. Revisa temperatura, conductividad, agua y líneas acodadas.",
  dib:hdLista("HEMÓLISIS",TPAL.rojo,["para y no regreses la sangre","K, Hb, LDH, ECG","temperatura · conductividad","agua: cloraminas · líneas"])},
 {t:"<b>Reacción tipo A</b> (minutos, anafilaxia): para, no regreses la sangre, adrenalina. <b>Tipo B</b> (20–40 min, dolor torácico o lumbar leve): sigue la sesión y vigila.",
  dib:hdLista("REACCIÓN AL DIALIZADOR",TPAL.warn,["A: minutos · anafilaxia","A: para · adrenalina IM","B: 20–40 min · dolor leve","B: continúa y vigila"])},
 {t:"<b>Hipoglucemia</b>: el baño sin glucosa saca glucosa, más con insulina o sulfonilureas. Usa baño con glucosa 100 mg/dL en diabéticos y mide glucemia si hay síntomas.",
  dib:hdLista("HIPOGLUCEMIA",TPAL.amar,["baño con glucosa 100 mg/dL","insulina: ajusta el día de HD","glucemia capilar si síntomas","no comer en la sesión ≠ ayuno"])},
 {t:"<b>Dolor torácico o arritmia</b>: baja Qb y UF, O₂, ECG y troponina. Piensa en hipotensión, K o Ca bajos al final, y en isquemia por UF rápida.",
  dib:hdLista("DOLOR TORÁCICO",TPAL.naranja,["baja Qb y UF · O₂","ECG · troponina · K · Ca","¿UF rápida? ¿K post bajo?","alcalosis post: ↓ Ca iónico"])}];
const HD_L8=[
 {t:"<b>Exploración</b> cada sesión: mira, palpa y ausculta. Thrill continuo es normal; pulso saltón, thrill solo sistólico o brazo elevado que no colapsa sugieren estenosis.",
  dib:hdLista("EXPLORA LA FAV",TPAL.morado,["mira: aneurisma · piel","palpa: thrill continuo","pulso saltón = salida","eleva el brazo: ¿colapsa?"])},
 {t:"<b>Punción</b> en escalera (rotar sitios). El ojal (buttonhole) se reserva a casos selectos por más infecciones. Agujas separadas y en sentido del flujo.",
  dib:hdLista("PUNCIÓN",TPAL.azul,["escalera: rota los sitios","ojal: solo casos selectos","agujas separadas","15G para Qb ≥ 350"])},
 {t:"<b>Catéter</b> disfuncional: no da el Qb sin alargar la sesión. Lavado, reposición y alteplasa por luz. Fiebre al conectar: hemocultivos y antibiótico después de la HD.",
  dib:hdLista("CATÉTER",TPAL.gris,["Qb < 300 con PA < −250","lavado · reposición","alteplasa 1–2 mg por luz","fiebre: cultivos + vanco"])},
 {t:"<b>Alto flujo</b>: Qa > 1.5–2 L/min o > 30 % del gasto cardiaco puede causar IC de gasto alto. Se trata reduciendo el flujo, no ligando de entrada.",
  dib:hdLista("FAV DE ALTO FLUJO",TPAL.bad,["Qa > 1.5–2 L/min","Qa/GC > 30 %","disnea · FEVI conservada","reducción de flujo"])}];
const HD_L9=[
 {t:"<b>Incremental</b>: con Kru ≥ 3 mL/min, 2 sesiones por semana y aumentar al caer la función residual. Mide Kru cada 1–3 meses y protégela.",
  dib:hdLista("HD INCREMENTAL",TPAL.ok,["Kru ≥ 3 mL/min","2 × 4 h por semana","stdKt/V total ≥ 2.1","mide Kru cada 1–3 meses"])},
 {t:"<b>Frecuente</b>: FHN (6 por semana en centro) mejoró masa del VI o muerte, con más intervenciones del acceso. La <b>nocturna</b> no logró sus desenlaces principales.",
  dib:hdLista("FRECUENTE Y NOCTURNA",TPAL.azul,["FHN: 6×/sem en centro","stdKt/V 3.5 vs 2.5","↓ masa VI, TA y fósforo","más eventos del acceso"])},
 {t:"<b>LRA en HD intermitente</b>: Kt/V 3.9 por semana (1.3 × 3) y mídelo. La V real es mayor por edema. Inestable: TRRC o SLED.",
  dib:hdLista("LRA · HD INTERMITENTE",TPAL.warn,["Kt/V 3.9/sem (KDIGO)","mide la dosis entregada","catéter yugular derecho","inestable: TRRC o SLED"])},
 {t:"<b>Insuficiencia cardiaca</b>: UF lenta (≤ 10 mL/kg/h), sesiones más largas o una extra, Na del baño sin carga y revisar Qa. Evita hipotensión: aturde al miocardio.",
  dib:hdLista("HD E INSUFICIENCIA CARDIACA",TPAL.bad,["UF ≤ 10 mL/kg/h","más tiempo o 4.ª sesión","Na del baño ≤ sérico","revisa el Qa de la FAV"])}];

HD_CASOS.push(
{id:"hd_c13",titulo:"Sangre color vino: hemólisis",
 intro:'Hombre de 66 años con FAV. A los 40 min: dolor torácico y lumbar, disnea; la sangre de la línea venosa se ve color vino. Otros dos del turno tienen náusea.',
 st:hdBase({peso:72,sx:"dolor torácico, disnea"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Qué haces?",
  op:[
   {t:"Bajar el Qb a 200 mL/min y seguir vigilando la presión",pts:0,sig:"n2",ef:st=>{st.qb=200;st.kp=7.4;st.sx="bradicardia"},fb:"La hemólisis sigue: libera K y puede causar paro. Hay que detener."},
   {t:"Parar la bomba, pinzar y no regresar la sangre del circuito",pts:2,sig:"n2",ef:st=>{st.qb=50;st.tmin=40;st.kp=7.1;st.sx="monitorizado"},fb:"Correcto: la sangre hemolizada trae K alto. Pide K, Hb, LDH y ECG; oxígeno y monitor."},
   {t:"Regresar la sangre del circuito y terminar la sesión",pts:0,sig:"n2",ef:st=>{st.tmin=40;st.kp=7.6;st.sx="T picudas"},fb:"Devuelves sangre hemolizada cargada de K: riesgo de arritmia grave."}]},
  n2:{t:"K 7.1. Varios pacientes del turno con síntomas. ¿Qué buscas?",
  op:[
   {t:"Una aguja delgada con un Qb alto en este paciente",pts:1,sig:"fin",fb:"Causa mecánica real (aguja, líneas acodadas), pero explica un caso, no todo el turno."},
   {t:"Temperatura, conductividad y agua: cloraminas, cobre",pts:2,sig:"fin",fb:"Varios afectados = causa común: baño sobrecalentado o hipotónico, o agua contaminada. Cierra el turno y avisa."},
   {t:"Un error de tipificación de sangre del paciente",pts:0,sig:"fin",fb:"No hubo transfusión; varios pacientes a la vez apuntan al agua o al baño."}]}},
 fin:st=>"K "+hdK(st.kp)+". Hemólisis: para, no regreses la sangre, trata el K y revisa agua, temperatura, conductividad y líneas.",
 ref:"Daugirdas, Handbook of Dialysis 6.ª ed. 2025 (complicaciones agudas) · CCN 7.ª ed."},
{id:"hd_c14",titulo:"Disnea a los 5 minutos: reacción al dializador",
 intro:'Mujer de 47 años, primera sesión con un dializador nuevo. A los 5 min: prurito, urticaria, sibilancias y TA 80/40.',
 st:hdBase({sexo:"f",peso:60,pas:80,sx:"urticaria, sibilancias"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Qué haces?",
  op:[
   {t:"Antihistamínico IV y continuar la sesión con el mismo filtro",pts:0,sig:"n2",ef:st=>{st.pas=70;st.sx="estridor"},fb:"Es anafilaxia: seguir expone más al alérgeno y puede progresar a paro."},
   {t:"Bajar Qb a 150 y la UF a cero, y observar 15 minutos",pts:0,sig:"n2",ef:st=>{st.pas=74;st.sx="peor"},fb:"No trata la anafilaxia. Detén y da adrenalina."},
   {t:"Parar sin regresar la sangre y aplicar adrenalina IM",pts:2,sig:"n2",ef:st=>{st.pas=112;st.tmin=30;st.sx="mejora"},fb:"Reacción tipo A: minutos tras iniciar. No devuelvas la sangre; adrenalina, antihistamínico, esteroide y soporte."}]},
  n2:{t:"Ya estable. ¿Qué cambias para la próxima sesión?",
  op:[
   {t:"El mismo filtro, con premedicación de esteroide",pts:0,sig:"fin",fb:"Repetir la exposición al mismo material arriesga otra anafilaxia."},
   {t:"Otra membrana y otra esterilización; enjuague amplio",pts:2,sig:"fin",fb:"Causas: óxido de etileno, membrana (PAN con IECA) o heparina. Cambia membrana y esterilización (vapor o rayos γ) y enjuaga bien."},
   {t:"Suspender la diálisis hasta que la valore alergología",pts:0,sig:"fin",fb:"La uremia no espera: dializa con otro filtro y monitor."}]}},
 fin:st=>"Tipo A: minutos, anafilaxia, se detiene sin regresar sangre. Tipo B: dolor torácico o lumbar leve a los 20–40 min; se continúa.",
 ref:"Daugirdas, Handbook of Dialysis 6.ª ed. 2025 · CCN 7.ª ed."},
{id:"hd_c15",titulo:"Alarma de aire: embolia aérea",
 intro:'Hombre de 59 años con catéter yugular. Se aflojó la conexión arterial prebomba; suena el detector de aire. Tose, disnea súbita y dolor torácico.',
 st:hdBase({acc:"cvc",alarma:"DETECTOR DE AIRE",pas:92,sx:"disnea súbita, tos"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Qué haces?",
  op:[
   {t:"Sentarlo erguido para que respire, O₂ por puntas y reanudar despacio",pts:0,sig:"n2",ef:st=>{st.pas=78;st.sx="confuso"},fb:"Sentado, el aire puede subir por las venas al cerebro. Y reanudar mete más aire."},
   {t:"Pinzar, parar la bomba; decúbito lateral izquierdo, cabeza abajo, O₂",pts:2,sig:"n2",ef:st=>{st.alarma="";st.pas=104;st.sx="mejora"},fb:"Correcto: así el aire queda en el ventrículo derecho. O₂ al 100 %; hiperbárica si hay déficit neurológico."},
   {t:"Purgar el aire por la cámara venosa con la bomba en marcha",pts:0,sig:"n2",ef:st=>{st.pas=70;st.sx="cianosis"},fb:"Más aire entra al paciente. Primero pinza y para la bomba."}]},
  n2:{t:"¿Cómo lo previenes?",
  op:[
   {t:"Bajar la sensibilidad del detector para evitar alarmas",pts:0,sig:"fin",fb:"Nunca: el detector es la última barrera."},
   {t:"Usar solo FAV; nunca se deben usar catéteres",pts:1,sig:"fin",fb:"La FAV reduce el riesgo, pero muchos necesitan catéter: la técnica es la prevención."},
   {t:"Catéter pinzado y tapado; Valsalva al abrirlo",pts:2,sig:"fin",fb:"La mayoría ocurre al conectar o retirar el catéter. Pinzas cerradas, Valsalva o Trendelenburg y detector activo."}]}},
 fin:st=>"Embolia aérea: pinza, para, decúbito lateral izquierdo con cabeza abajo y O₂ al 100 %.",
 ref:"Daugirdas, Handbook of Dialysis 6.ª ed. 2025 · KDOQI acceso vascular 2019"},
{id:"hd_c16",titulo:"Fiebre al conectar: bacteriemia por catéter",
 intro:'Hombre de 63 años, 70 kg, catéter tunelizado. Al conectar: escalofrío, 39 °C, TA 100/60. Sin otro foco aparente.',
 st:hdBase({acc:"cvc",peso:70,pas:100,sx:"fiebre, escalofrío"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Qué haces?",
  op:[
   {t:"Hemocultivos de catéter y periferia; vancomicina y ceftazidima",pts:2,sig:"n2",ef:st=>{st.sx="en tratamiento"},fb:"Correcto: empírico contra gram positivos y negativos, dosis al final de la HD."},
   {t:"Paracetamol y seguir la sesión; cultivos si sigue la fiebre",pts:0,sig:"n2",ef:st=>{st.pas=86;st.sx="hipotenso"},fb:"Retrasas una bacteriemia con riesgo de choque, endocarditis y osteomielitis."},
   {t:"Retirar hoy el catéter y colocar uno femoral temporal",pts:1,sig:"n2",ef:st=>{st.acc="cvct";st.sx="nuevo catéter"},fb:"Se retira si hay choque, túnel infectado o S. aureus, Pseudomonas o Candida; estable, cultiva primero."}]},
  n2:{t:"Crece S. aureus sensible a meticilina. ¿Esquema?",
  op:[
   {t:"Cefazolina 1 g cada 8 h, como con función renal normal",pts:0,sig:"fin",fb:"Se acumula: en HD se da 20 mg/kg al final de cada sesión."},
   {t:"Vancomicina y sellos del catéter, sin cambiarlo",pts:0,sig:"fin",fb:"Para S. aureus sensible la cefazolina es mejor, y S. aureus obliga a retirar el catéter."},
   {t:"Cefazolina tras cada HD, retirar catéter y ecocardiograma",pts:2,sig:"fin",fb:st=>"Cefazolina "+tN(Math.round(20*st.peso/500)*.5,1)+" g (20 mg/kg) tras cada HD. Retira el catéter y busca endocarditis: 4–6 semanas si hay complicación."}]}},
 fin:st=>"En HD, tras la sesión: vancomicina 20 mg/kg y luego 500 mg; cefazolina 20 mg/kg; ceftazidima 1 g; gentamicina 1 mg/kg (máx 100).",
 ref:"Mermel, Clin Infect Dis 2009;49:1 (IDSA) · KDOQI acceso vascular 2019 (Lok, AJKD 2020;75:S1)"},
{id:"hd_c17",titulo:"LRA en terapia intensiva: HD intermitente",
 intro:'Hombre de 64 años, choque séptico que mejora (norepinefrina 0.05). LRA anúrica, K 6.2, urea 210; pesa 90 kg (habitual 80).',
 st:hdBase({acc:"cvct",peso:90,talla:172,edad:64,urea:210,kp:6.2,hco3p:16,uf:2,pas:105,fragil:"si",sx:"edema, en UCI"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Modalidad y dosis?",
  op:[
   {t:"HD de 4 h con UF de 5 L cada sesión para quitar el exceso",pts:0,sig:"n2",ef:st=>{st.uf=5;st.pas=78;st.sx="hipotenso"},fb:st=>"Tasa de UF "+tN(hdCalc(st).ufr,1)+" mL/kg/h con norepinefrina: hipotensión y más lesión renal."},
   {t:"TRRC o SLED; si es HD intermitente, Kt/V 1.3 tres veces",pts:2,sig:"n2",ef:st=>{st.qb=300;st.tmin=240;st.uf=2;st.ses=3},fb:"KDIGO: Kt/V 3.9 por semana en HD intermitente; TRRC si hay inestabilidad. La V real es mayor por edema: mide la dosis."},
   {t:"HD dos veces por semana, como en un crónico con Kru",pts:0,sig:"n2",ef:st=>{st.ses=2},fb:"Insuficiente: en LRA hipercatabólica se necesitan ≥ 3 sesiones (Kt/V 3.9 por semana)."}]},
  n2:{t:"La spKt/V medida fue 0.9 con catéter femoral. ¿Por qué?",pre:st=>{st.recirc=15;st._post=true},
  op:[
   {t:"Error de laboratorio: la diálisis aguda siempre llega a la meta",pts:0,sig:"fin",fb:"En LRA la dosis entregada suele ser menor que la prescrita: hay que medirla."},
   {t:"El dializador de alto flujo no sirve en el paciente agudo",pts:0,sig:"fin",fb:"El filtro es el mismo; el problema es acceso, volumen y tiempo."},
   {t:"Recirculación del catéter, V mayor por edema y tiempo perdido",pts:2,sig:"fin",ef:st=>{st.recirc=5;st.tmin=270},fb:"Las tres son típicas en UCI. Catéter yugular derecho de buena longitud y más tiempo o frecuencia."}]}},
 fin:st=>{const R=hdCalc(st);return "spKt/V prevista "+tN(R.kv,2)+" × "+R.n+" sesiones. KDIGO: Kt/V 3.9 por semana; mide lo entregado."},
 ref:"KDIGO LRA 2012 §5.8.3 · CCN 7.ª ed. · Daugirdas, Handbook of Dialysis 6.ª ed. 2025"},
{id:"hd_c18",titulo:"Insuficiencia cardiaca y FAV de alto flujo",
 intro:'Hombre de 52 años, FAV braquiocefálica de 6 años. Disnea de esfuerzo progresiva con peso seco estable. FEVI 55 %, gasto cardiaco alto; Qa 2.6 L/min.',
 st:hdBase({peso:75,pas:128,sx:"disnea de esfuerzo"}),monitor:hdMon,canvas:hdCv,
 nodos:{n1:{t:"¿Qué piensas?",
  op:[
   {t:"Sobrecarga de volumen: bajar 2 kg el peso seco y nada más",pts:1,sig:"n2",ef:st=>{st.uf=3.5},fb:"Revisa el peso seco, pero aquí la clave es el flujo del acceso."},
   {t:"IC de gasto alto por la FAV: Qa > 2 L/min y > 30 % del GC",pts:2,sig:"n2",fb:"Al ocluir la FAV baja la frecuencia cardiaca (signo de Nicoladoni-Branham). Descarta otras causas y mide Qa/GC."},
   {t:"Cardiopatía isquémica: coronariografía antes que nada",pts:0,sig:"n2",fb:"Con FEVI conservada y gasto alto, el acceso es el principal sospechoso."}]},
  n2:{t:"¿Tratamiento?",
  op:[
   {t:"Subir el Qb a 500 para aprovechar el flujo del acceso",pts:0,sig:"fin",ef:st=>{st.qb=500},fb:"El Qb no cambia el flujo de la FAV ni el gasto cardiaco."},
   {t:"Ligar ya la FAV y dializar por un catéter tunelizado",pts:1,sig:"fin",ef:st=>{st.acc="cvc"},fb:"Resuelve el gasto, pero pierde el acceso y suma infecciones del catéter."},
   {t:"Reducir el flujo (banding u otra cirugía) y conservarla",pts:2,sig:"fin",fb:"Banding o reconstrucción bajan el Qa y conservan el acceso. Ligar solo si falla o ya hay otro acceso."}]}},
 fin:st=>"En IC: UF lenta, sesiones más largas, Na del baño sin carga y Qa del acceso. Qa > 1.5–2 L/min o > 30 % del GC: piensa en el acceso.",
 ref:"KDOQI acceso vascular 2019 (Lok, AJKD 2020;75:S1) · CCN 7.ª ed."});

hdOcultaPost(HD_CASOS);

/* ---------- registro ---------- */
/* ---------- 📐 TODAS LAS FÓRMULAS DEL TALLER DE HD ---------- */
const HD_FORM={titulo:"📐 Fórmulas de HD",
 intro:'Las ecuaciones del taller con sus <b>unidades</b> y un <b>ejemplo numérico</b> (hombre de 55 años, 70 kg, 168 cm, Hto 30 %, Qb 300, Qd 500, dializador KoA 1400, 240 min, UF 2 L). Toca una fila para fijarla.',
 cols:["Qué","Ecuación","Unidades","Ejemplo"],
 filas:[
 ["Agua sanguínea","Qbw = Qb × [(1 − Hto)·0.93 + Hto·0.72]","mL/min","300 × (0.7·0.93 + 0.3·0.72) = <b>260 mL/min</b>"],
 ["Depuración del dializador (Michaels)","K<sub>d</sub> = Qbw·(e<sup>Z</sup> − 1)/(e<sup>Z</sup> − Qbw/Qd), Z = KoA/Qbw·(1 − Qbw/Qd)<br><small>KoA in vivo ≈ 0.85 × in vitro</small>","mL/min","KoA 1400 → in vivo 1190; Z = 2.19 → K<sub>d</sub> ≈ <b>233 mL/min</b>"],
 ["Depuración con convección","K = K<sub>d</sub> + Q<sub>f</sub>·(1 − K<sub>d</sub>/Qbw)","mL/min","Q<sub>f</sub> = 2000/240 = 8.3 → K ≈ <b>234 mL/min</b>"],
 ["Recirculación del acceso","K<sub>ef</sub> = K·(1 − R)/(1 − R·K/Qb) · R = (periférico − arterial)/(periférico − venoso)","mL/min y fracción","R 10 % → K<sub>ef</sub> ≈ 216 mL/min. FAV &gt; 10 % o catéter &gt; 15 %: investiga"],
 ["Agua corporal (Watson)","Hombre: 2.447 − 0.09516·edad + 0.1074·talla + 0.3362·peso<br>Mujer: −2.097 + 0.1069·talla + 0.2466·peso","L","2.447 − 5.23 + 18.04 + 23.53 = <b>38.8 L</b>"],
 ["spKt/V (de reloj)","spKt/V = K<sub>ef</sub>·t / V","adimensional","234 × 240 / 38 800 = <b>1.45</b>"],
 ["Daugirdas II (de laboratorio)","Kt/V = −ln(R − 0.008·t) + (4 − 3.5·R)·UF/peso, R = BUN post/BUN pre","t en horas; UF en L; peso en kg","R 0.26, t 4 h, UF 2 L: −ln(0.228) + 3.09·0.0286 = <b>1.57</b>"],
 ["URR","URR = (BUN pre − BUN post)/BUN pre = 1 − R","%","1 − 0.26 = <b>74 %</b> (meta ≥ 65–70 %)"],
 ["eKt/V (ecuación de tasa)","eKt/V = spKt/V − 0.6·spKt/V/t + 0.03 (FAV) · − 0.47·spKt/V/t + 0.02 (catéter)","t en horas","1.45 − 0.6·1.45/4 + 0.03 = <b>1.26</b>"],
 ["stdKt/V semanal","stdKt/V = (10080/t)·(1 − e<sup>−eKt/V</sup>) / [(1 − e<sup>−eKt/V</sup>)/eKt/V + 10080/(n·t) − 1], corregido por UF","semanal","3 sesiones de 4 h con eKt/V 1.26 → <b>≈ 2.3</b> (meta 2.3; mínimo 2.1)"],
 ["nPCR","nPCR = (BUN interdiálisis) por el modelo cinético de urea (Depner-Daugirdas)","g/kg/día","Meta 1.0–1.2 g/kg/día; &lt; 0.8 sugiere desnutrición"],
 ["Tasa de UF","UFR = UF (mL) / horas / peso","mL/kg/h","2000 / 4 / 70 = <b>7.1 mL/kg/h</b> (ideal &lt; 10; &gt; 13 peor desenlace)"],
 ["Ganancia interdiálisis","IDWG % = (peso pre − peso seco)/peso seco × 100","%","2 kg sobre 70 → <b>2.9 %</b> (meta &lt; 3–4 %)"],
 ["Sodio postdiálisis","Na post = Na pre + (Na baño − Na pre)·(1 − e<sup>−K·t/V</sup>)","mmol/L","Na pre 125, baño 140, Kt/V 1.2: 125 + 15 × 0.70 = <b>135.5</b>"],
 ["Sodio con glucosada en la línea venosa","Na(t) = Na<sub>∞</sub> + (Na<sub>0</sub> − Na<sub>∞</sub>)·e<sup>−(D+q)·t/V</sup>, Na<sub>∞</sub> = D·Na<sub>eq</sub>/(D + q)","mmol/L; q en mL/min","La glucosada 5 % es agua libre: frena la subida del sodio"],
 ["Gibbs-Donnan","Na de equilibrio ≈ 0.967 × Na del baño (agua plasmática 0.93: casi se cancelan)","mmol/L","Baño 140 → equilibrio 135–140; error ± 2 mmol/L"],
 ["Potasio postdiálisis","K post ≈ K baño + (K pre − K baño)·e<sup>−K·t/(1.4·V)</sup>; rebote ≈ 30 % a las 1–2 h","mmol/L","K pre 6, baño 2, Kt/V 1.2: <b>≈ 3.8</b>; a las 4–6 h ≈ 4.5"],
 ["Bicarbonato postdiálisis","HCO₃ post ≈ HCO₃ baño + (pre − baño)·e<sup>−K·t/(1.7·V)</sup>","mmol/L","Pre 16, baño 32, Kt/V 1.2: <b>≈ 24</b>"],
 ["HDF: volumen convectivo","V<sub>conv</sub> = (Q<sub>sub</sub> × t + UF)/1000; normalizado = V<sub>conv</sub> × 1.73 / SC<br><small>SC (Mosteller) = √(talla × peso / 3600)</small>","L y L/1.73 m²","90 mL/min × 240 + 2 L = 23.6 L; SC 1.81 → <b>22.6 L/1.73 m²</b> (CONVINCE ≥ 23)"],
 ["HDF: fracción de filtración","FF = Q<sub>f</sub> / Qb (o sobre el plasma: Q<sub>f</sub>/[Qb·(1 − Hto)])","%","Sustitución 25–30 % del Qb; FF sobre sangre ≤ 30 %"],
 ["Función renal residual","Kru = (volumen de orina × urea urinaria) / (tiempo × BUN medio)","mL/min","Kru ≥ 3 mL/min o diuresis ≥ 500 mL/día permite HD incremental"],
 ["Conductividad","Conductividad ≈ Na del baño / 10","mS/cm","Baño 138 → <b>13.8 mS/cm</b>"],
 ["Conversiones","Urea = BUN × 2.14 · BUN (mg/dL) = urea (mmol/L) × 2.8 · Ca: 1 mmol/L = 2 mEq/L = 4 mg/dL","—","Urea 280 mg/dL = <b>BUN 131 mg/dL</b>"]],
 nota:'<b>Estimaciones, no mediciones:</b> Na, K y HCO₃ post, las presiones, la TMP y el riesgo de hipotensión son <b>modelos de un solo compartimento</b> para ver tendencias. El Kt/V que vale es el de la urea medida antes y después.',
 dib:(x,f)=>{pFondo(x,"pizarra");pTit(x,"FÓRMULAS · HD");
  const eq=[["Qbw = Qb x (0.93-0.21Hto)","260 mL/min"],["Michaels: KoA, Qb, Qd","Kd 233 mL/min"],["spKt/V = K x t / V","1.45"],
   ["URR = 1 - BUNpost/BUNpre","74 %"],["Na post = pre + dif x (1-e^-Kt/V)","135.5 mmol/L"],["UFR = UF / h / peso","7.1 mL/kg/h"],
   ["Vconv x 1.73 / SC","22.6 L/1.73m2"]];
  const i=Math.floor(f/22)%eq.length;
  for(let k=0;k<3;k++){const j=(i+k)%eq.length,Y=20+k*22,on=k===0;
   pB(x,8,Y,144,18,on?"#17283a":"#0e1c2c",on?"#4fd18b":"#2b4a6b");
   tTxt(x,eq[j][0],12,Y+3,on?"#d8f3ff":"#6f8aa3",7);tTxt(x,eq[j][1],12,Y+10,on?"#4fd18b":"#45607a",7)}},
 ref:"CCN 7.ª ed. cap. 99 · KDOQI HD adequacy 2015 · Michaels 1966 · Watson, Am J Clin Nutr 1980 · Daugirdas, JASN 1993;4:1205 · Leypoldt, Semin Dial 2004 y Daugirdas, Hemodial Int 2010 (stdKt/V) · CONVINCE, NEJM 2023"};

taller({id:"hd",icon:"🫀",titulo:"Hemodiálisis y hemodiafiltración",
 desc:"Simulador de máquina, primera prescripción, sodio, cálculos, guardia (acceso, complicaciones, antibióticos), casos y láminas.",grupo:"2 · Terapias extracorpóreas",orden:40,
 abrir:back=>tMenu("🫀 HEMODIÁLISIS Y HDF",
  'Para prescribir y revisar en la guardia, y para estudiar. Meta: <b>spKt/V 1.4</b> (mínimo 1.2), <b>UF &lt; 10–13 mL/kg/h</b>, HDF <b>≥ 23 L</b>. Pantallas estilo monitor, sin marcas.',
  [{icon:"🆕",t:"Primera sesión / predictor",d:"Antes de conectar: URR, BUN, Na, K y HCO₃ post con su fórmula; pasa el plan al simulador.",fn:b=>tCalc(HD_PRED,b)},
   {icon:"🖥️",t:"Simulador de máquina",d:"Qb, Qd, baño, dializador, HDF: Kt/V, Na, K, presiones y alarmas en vivo.",fn:b=>tCalc(HD_SIM,b)},
   {icon:"🧭",t:"Primera prescripción",d:"Paso a paso: peso seco, tiempo, Qb, filtro, baño, heparina, incremental.",fn:b=>tCalc(HD_PRIMERA,b)},
   {icon:"🧂",t:"Disnatremias y baño",d:"Na post previsto, hipo e hipernatremia, K, HCO₃ y Ca del baño.",fn:b=>tMenu("🧂 Sodio y baño","",
    [{icon:"🧂",t:"Sodio: predicción y estrategias",fn:c=>tCalc(HD_NA,c)},{icon:"⚡",t:"K, HCO₃ y Ca del baño",fn:c=>tCalc(HD_BANO,c)},
     {icon:"📖",t:"Lámina: dinámica del sodio",fn:c=>tLamina("Dinámica del sodio",HD_L4,c)}],b)},
   {icon:"🧮",t:"Cálculos",d:"Kt/V, eKt/V, stdKt/V, nPCR, TAC, Michaels, UF, residual, HDF, recirculación.",fn:b=>tMenu("🧮 Cálculos de HD","",
    [{icon:"📐",t:"Kt/V, URR, eKt/V, stdKt/V, nPCR, TAC",fn:c=>tCalc(HD_KTV,c)},{icon:"🧽",t:"Depuración del dializador (Michaels)",fn:c=>tCalc(HD_MICH,c)},
     {icon:"⚖️",t:"Ganancia interdiálisis y tasa de UF",fn:c=>tCalc(HD_IDWG,c)},{icon:"💧",t:"Función renal residual",fn:c=>tCalc(HD_RES,c)},
     {icon:"🌀",t:"HDF: volumen convectivo y FF",fn:c=>tCalc(HD_HDF,c)},{icon:"🔁",t:"Recirculación del acceso",fn:c=>tCalc(HD_RECI,c)}],b)},
   {icon:"🚨",t:"Guardia: acceso, complicaciones y fármacos",d:"Vigilancia de FAV y catéter, antibióticos post-HD, complicaciones agudas.",fn:b=>tMenu("🚨 Guardia de HD","",
    [{icon:"🩸",t:"Acceso vascular: vigilancia y catéter",fn:c=>tCalc(HD_ACCESO,c)},{icon:"💊",t:"Antibióticos alrededor de la HD",fn:c=>tCalc(HD_FARM,c)},
     {icon:"⚠️",t:"Lámina: complicaciones agudas",fn:c=>tLamina("Complicaciones agudas",HD_L7,c)},{icon:"🦾",t:"Lámina: acceso vascular",fn:c=>tLamina("Acceso vascular",HD_L8,c)},
     {icon:"🗓️",t:"Lámina: incremental, frecuente, LRA e IC",fn:c=>tLamina("Modalidades y situaciones",HD_L9,c)}],b)},
   {icon:"📐",t:"Fórmulas",d:"Todas las ecuaciones del taller con unidades y ejemplo numérico.",fn:b=>tTabla(HD_FORM,b)},
   {icon:"🩺",t:"Casos",d:"18 casos donde tus decisiones cambian la máquina y al paciente.",fn:b=>tCasos("Casos de hemodiálisis",HD_CASOS,b)},
   {icon:"📖",t:"Láminas",d:"Contracorriente, Michaels, HDF, sodio, rebote de urea y presiones.",fn:b=>tMenu("📖 Láminas de HD","",
    [{icon:"🔀",t:"Difusión a contracorriente",fn:c=>tLamina("Difusión a contracorriente",HD_L1,c)},
     {icon:"📈",t:"KoA y ecuación de Michaels",fn:c=>tLamina("KoA y Michaels",HD_L2,c)},
     {icon:"🌀",t:"Convección: HDF postdilución",fn:c=>tLamina("HDF postdilución",HD_L3,c)},
     {icon:"🧂",t:"Dinámica del sodio",fn:c=>tLamina("Dinámica del sodio",HD_L4,c)},
     {icon:"↩️",t:"Rebote de urea y eKt/V",fn:c=>tLamina("Rebote de urea",HD_L5,c)},
     {icon:"🩸",t:"Presiones y recirculación",fn:c=>tLamina("Presiones y recirculación",HD_L6,c)}],b)}],back)});
