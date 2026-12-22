/* ================= 🫧 TALLER: Diálisis peritoneal =================
   Herramienta de consulta/guardia (prescribir, PET, peritonitis) y aprendizaje con casos.
   Fuentes: Comprehensive Clinical Nephrology 7.ª ed., caps. 101 (Bargman & Auguste: principios, PET, tres poros,
   soluciones, Kt/V) y 102 (Davies & Wilkie: complicaciones, falla de UF, EPS); Rastogi, Lerma & Bargman,
   Applied Peritoneal Dialysis; Handbook of Dialysis 6.ª ed. (caps. de DP).
   Guías: ISPD prescripción de alta calidad dirigida a metas (Brown, Perit Dial Int 2020;40:244-253);
   ISPD peritonitis 2022 (Li, Perit Dial Int 2022;42:110-153, tabla 5 de dosis IP); ISPD infecciones del catéter 2023
   (Chow, Perit Dial Int 2023;43:201-219); ISPD disfunción de membrana 2021 (Morelle, Perit Dial Int 2021;41:352-372);
   ISPD acceso peritoneal 2019 (Crabtree, Perit Dial Int 2019;39:414-436); ISPD DP en LRA 2020 (Cullis, Perit Dial Int 2021;41:15-31);
   ISPD EPS 2017 (posición sobre tiempo en DP y EPS).
   Fórmulas: V de Watson (Am J Clin Nutr 1980); ASC de DuBois; PET de Twardowski (cortes clásicos a 4 h con 2.5 %);
   PNA de Bergström (20.1 + 7.5 × UNA). El modelo de UF/cinética es didáctico (calibrado a los valores del cap. 101 y de ISPD 2021:
   UF a 4 h con 4.25 % ≈ 600 mL en promedio, < 400 mL = UF insuficiente), no una predicción validada.
   Las pantallas imitan el ESTILO de una cicladora y de bolsas de DPCA con sus colores habituales: sin logotipos. Los nombres comerciales
   (Dianeal, Extraneal, Nutrineal, Physioneal, HomeChoice/Claria, stay•safe, balance, sleep•safe) aparecen solo como texto, con composición
   de insertos FDA/SmPC (ver DP_PROD). Duraciones de orificio/túnel: ISPD 2023 (Chow, PDI 2023;43:201). DP en LRA: Kt/V 2.2–3.5 (ISPD 2020). */

/* ---------- motor de cálculo ---------- */
function dpNum(x,d){if(x===null||x===""||x===undefined)return d;const n=+x;return isFinite(n)?n:d}
// soluciones: gl = g/L de glucosa anhidra (1.5 % de dextrosa monohidratada = 1.36 % de glucosa), mm = mmol/L
const DP_SOL={g15:{t:"1.5 %",gl:13.6,mm:75.5,c:"#f5d33a",osm:346},g25:{t:"2.5 %",gl:22.7,mm:126,c:"#3cbf5a",osm:396},
 g425:{t:"4.25 %",gl:38.6,mm:214,c:"#e0393e",osm:485},ico:{t:"ICO 7.5 %",ico:1,c:"#9b59d0",osm:284}};
const DP_SOLOP=[["g15","1.5 % (amarilla)"],["g25","2.5 % (verde; 2.3 % en Fresenius)"],["g425","4.25 % (roja)"],["ico","Icodextrina 7.5 % (morada)"]];
/* Línea comercial: Baxter/Vantive (Dianeal: % de glucosa MONOHIDRATADA, Na 132) o Fresenius (stay•safe/balance: % de glucosa ANHIDRA, Na 134).
   Fresenius 1.5/2.3/4.25 % = 15/22.7/42.5 g/L de glucosa anhidra = 83.2/126.1/235.8 mmol/L (SmPC balance, Medsafe/HPRA). */
const DP_LIN=[["bax","Baxter/Vantive · Dianeal (Na 132, lactato 40)"],["fme","Fresenius · stay•safe/balance (Na 134, lactato 35)"]];
const DP_FME={g15:{t:"1.5 %",gl:15,mm:83.2,osm:356},g25:{t:"2.3 %",gl:22.7,mm:126.1,osm:399},g425:{t:"4.25 %",gl:42.5,mm:235.8,osm:509}};
function dpS(s,lin){const S=DP_SOL[s]||DP_SOL.g15;return Object.assign({},S,{na0:lin==="fme"&&!S.ico?134:132},lin==="fme"&&DP_FME[s]?DP_FME[s]:{})}
const DP_TR=[["rapido","Rápido (alto) · D/P 0.88"],["pa","Promedio alto · D/P 0.73"],["pb","Promedio bajo · D/P 0.57"],["lento","Lento (bajo) · D/P 0.42"]];
const DP_DPV={rapido:.88,pa:.73,pb:.57,lento:.42};
const DP_MEM=[["normal","Membrana sin disfunción"],["aqp","Baja conductancia osmótica (acuaporinas/fibrosis)"],["linf","Reabsorción de líquido aumentada"]];
const DP_SEXO=[["H","Hombre"],["M","Mujer"]];
function dpPac(v){return{dp:DP_DPV[v.tr]||dpNum(v.dp,.65),aq:v.mem==="aqp"?.55:1,reab:v.mem==="linf"?1.7:1,na:dpNum(v.na,138),lin:v.lin||"bax"}}
// V de Watson (litros)
function dpWatson(v){const e=dpNum(v.edad,55),h=dpNum(v.talla,168),w=dpNum(v.peso,70);return v.sexo==="M"?-2.097+.1069*h+.2466*w:2.447-.09516*e+.1074*h+.3362*w}
function dpASC(v){return .007184*Math.pow(Math.max(20,dpNum(v.peso,70)),.425)*Math.pow(Math.max(100,dpNum(v.talla,168)),.725)}
/* Una permanencia: solución s, volumen V (L), t (min), paciente P. Devuelve UF (mL), volumen drenado, D/P, depuraciones (L), glucosa absorbida (g), Na removido (mmol).
   D/P creat = 1 − e^(−k·t), k fijado por el D/P a 4 h; urea difunde ≈2.2× más rápido; D/D0 glucosa = e^(−kg·t) con D/D0(4 h) ligado al D/P;
   UF = a·[glucosa]·(1 − e^(−kg·t))/kg − R·t (gradiente que se disipa menos reabsorción); icodextrina: UF casi lineal y sostenida (coloide). */
function dpDwell(s,V,t,P){const S=dpS(s,P.lin),N0=S.na0,dp=P.dp,fv=Math.pow(2/V,.3),k0=-Math.log(1-Math.min(.97,dp))/240*fv;
 const dpc=1-Math.exp(-k0*t),dpu=1-Math.exp(-2.2*k0*t);
 const R=.72*(dp/.65)*Math.sqrt(V/2)*(P.reab||1);let uf,dd=1,glu=0,ico=0,sv=0;
 if(S.ico){const tt=Math.min(t,1000);uf=((.95+.6*(dp-.65))*tt-.0004*tt*tt)*Math.pow(V/2,.7)-((P.reab||1)-1)*R*t*.6-(t>1000?R*(t-1000):0);ico=75*V*.4*(1-Math.exp(-t/600))}
 else{const dd4=tCl(.38-.75*(dp-.65),.1,.65),kg=-Math.log(dd4)/240*fv,a=.02346*Math.pow(V/2,.7)*(P.aq||1);
  uf=a*S.mm*(1-Math.exp(-kg*t))/kg-R*t;dd=Math.exp(-kg*t);sv=9*(S.mm/214)*((P.aq||1)<1?.3:1)}
 uf=Math.max(uf,-V*600);const Vo=V+uf/1000;
 if(!S.ico)glu=Math.max(0,S.gl*V-S.gl*dd*Vo);
 const kn=.5*k0,tm=t/60,dna=N0+(P.na-N0)*(1-Math.exp(-kn*t))-sv*tm*Math.exp(1-tm);
 return{uf,Vo,dpc,dpu,dd:S.ico?null:dd,urea:Vo*dpu,cr:Vo*dpc,glu,ico,na:Vo*dna-V*N0,dna}}
/* Simulación de un día completo: DPCA (bolsas) o DPA (cicladora) */
function dpSim(v){const P=dpPac(v),dw=[],mod=v.mod||"dpca";let tc=0,vol=0,bolsas=0;
 if(mod==="dpca"){const n=tCl(Math.round(dpNum(v.n,3)),0,5),V=tCl(dpNum(v.vol,2),.5,3.5),Vn=tCl(dpNum(v.voln,2),.5,3.5),noc=v.noc||"g25";
  const tn=noc==="no"?9:tCl(dpNum(v.tnoc,9),4,14),dia=noc==="no"?15:24-tn,h4=tCl(Math.round(dpNum(v.n425,0)),0,n);
  for(let i=0;i<n;i++){const s=(i>=n-h4)?"g425":(v.sold||"g15");dw.push({sol:s,V,t:dia*60/n,f:"día",d:dpDwell(s,V,dia*60/n,P)})}
  if(noc!=="no")dw.push({sol:noc,V:Vn,t:tn*60,f:"noche",d:dpDwell(noc,Vn,tn*60,P)});
  vol=n*V+(noc!=="no"?Vn:0);bolsas=dw.length}
 else{const n=tCl(Math.round(dpNum(v.cic,5)),1,20),tot=tCl(dpNum(v.vtot,10),1,30),tid=tCl(dpNum(v.tidal,100),50,100)/100,perm=tCl(dpNum(v.perm,90),10,600);
  const Vf=Math.min(3.5,tot/(1+(n-1)*tid)),ult=v.ult||"no",Vu=tCl(dpNum(v.vult,2),.5,3.5),sola=v.sola||"g15";
  if(ult!=="no")tc+=Vu*1000/120;                                    // drenaje inicial del día húmedo anterior
  for(let i=0;i<n;i++){const last=i===n-1,fillV=i&&tid<1?tid*Vf:Vf,d=dpDwell(sola,Vf,perm,P);tc+=fillV*1000/200+perm;
   const drV=Math.max(.05,(last||tid>=1?Vf:tid*Vf)+d.uf/1000);tc+=drV*1000/120;
   let e=Object.assign({},d);if(!last&&tid<1){const fx=drV/d.Vo;e.urea=drV*Math.min(1,d.dpu+(1-d.dpu)*(1-tid)*.4);e.cr=drV*Math.min(1,d.dpc+(1-d.dpc)*(1-tid)*.4);e.na=d.na*fx}
   dw.push({sol:sola,V:Vf,t:perm,f:"ciclo "+(i+1),d:e})}
  if(ult!=="no"){tc+=Vu*1000/200;const td=Math.max(60,1440-tc);dw.push({sol:ult,V:Vu,t:td,f:"día húmedo",d:dpDwell(ult,Vu,td,P)})}
  vol=tot+(ult!=="no"?Vu:0);bolsas=Math.ceil(tot/5)+(ult!=="no"?1:0)}
 const S=k=>dw.reduce((a,x)=>a+(x.d[k]||0),0);
 const uf=S("uf"),urea=S("urea"),cr=S("cr"),glu=S("glu"),ico=S("ico"),na=S("na");
 const Vw=Math.max(15,dpWatson(v)),bsa=dpASC(v),kru=Math.max(0,dpNum(v.kru,0)),krcr=Math.max(0,dpNum(v.krcr,kru*1.6)),diu=Math.max(0,dpNum(v.diu,0));
 const ktvP=urea*7/Vw,ktvR=kru*1.44*7/Vw,crclP=cr*7*1.73/bsa,crclR=(kru+krcr)/2*1.44*7*1.73/bsa;
 const n425=dw.filter(x=>x.sol==="g425").length;
 return{mod,dw,P,tc,vol,bolsas,uf,urea,cr,glu,ico,na,kcal:glu*3.75,sal:na*.0585,Vw,bsa,kru,diu,ktvP,ktvR,ktv:ktvP+ktvR,crclP,crclR,crcl:crclP+crclR,n425,liq:uf+diu}}
const dpNivKtv=k=>k>=1.7?"ok":k>=1.5?"warn":"bad";
const dpNivGlu=g=>g>=200?"bad":g>=130?"warn":"ok";
const dpH=m=>Math.floor(m/60)+":"+String(Math.round(m%60)).padStart(2,"0");
const dpSig=x=>(x>=0?"+":"")+tN(x,0);

/* ---------- dibujo (coordenadas lógicas 160×96; la lámina ya escala ×2, la pantalla usa dpEsc) ---------- */
function dpEsc(x){x.setTransform(2,0,0,2,0,0);x.imageSmoothingEnabled=false}
function dpR(x,X,Y,W,H,c){pR(x,X,Y,W,H,c)}
function dpT(x,s,X,Y,c,px){return pTxt(x,s,X,Y,c,px||4.5)}
function dpL(x,pts,c,w){pPoli(x,pts,c,Math.max(1,Math.round(w||1)))}
// bolsa de DPCA: cuerpo transparente, franja de color de la concentración y puerto
let dpLinAct="bax";
function dpBolsa(x,X,Y,s,lleno,et){const S=dpS(s,dpLinAct);lleno=lleno==null?1:lleno;
 dpR(x,X,Y,12,17,"#cfd9e2");dpR(x,X+1,Y+1,10,15,"#eef4f8");dpR(x,X+1,Y+1+15*(1-lleno),10,15*lleno,S.ico?"#e9dcf5":"#e3f0f7");
 dpR(x,X+1,Y+3,10,4,S.c);dpR(x,X+5,Y+17,2,3,"#9aa3ad");if(et!==false)dpT(x,S.ico?"ICO":S.t.replace(" %",""),X+1,Y+8,"#1c1f2b",4)}
// bolsa de drenaje: amarilla clara o turbia
function dpDren(x,X,Y,niv,turbio){dpR(x,X,Y,13,11,"#cfd9e2");dpR(x,X+1,Y+1,11,9,"#f4f4f4");dpR(x,X+1,Y+1+9*(1-niv),11,9*niv,turbio?"#d9cfa6":"#f6eeb0");
 if(turbio)for(let i=0;i<5;i++)dpR(x,X+2+(i*3)%9,Y+4+(i*5)%5,1,1,"#a89a6a")}
// paciente: abdomen con nivel de líquido, edema, hidrotórax, catéter
function dpPersona(x,X,Y,o){o=o||{};const piel="#e5b48f",ropa="#2f7de1";const e0=tCl(o.edema||0,0,3);pR(x,X+6,Y-1,10,10,PXO);pR(x,X+2,Y+8,18,21,PXO);pR(x,X,Y+9,23,15,PXO);pR(x,X+4-e0/2,Y+27,6+e0,12,PXO);pR(x,X+12-e0/2,Y+27,6+e0,12,PXO);if(o.hernia)pR(x,X+14,Y+25,8,6,PXO);
 dpR(x,X+7,Y,8,8,piel);dpR(x,X+7,Y,8,2,"#3a2a1c");dpR(x,X+9,Y+3,1,1,"#1c1f2b");dpR(x,X+12,Y+3,1,1,"#1c1f2b");
 dpR(x,X+3,Y+9,16,19,ropa);dpR(x,X+1,Y+10,3,13,piel);dpR(x,X+18,Y+10,3,13,piel);
 // pulmones (si hidrotórax, derrame derecho blanco)
 dpR(x,X+5,Y+10,5,7,"#2a5b9e");dpR(x,X+12,Y+10,5,7,"#2a5b9e");if(o.hidro)dpR(x,X+5,Y+13,5,4,"#e8f4ff");
 // abdomen con dializado
 const ab=o.abd==null?.5:o.abd,ex=o.hernia?2:0;dpR(x,X+4,Y+18,14,10,"#1d3550");dpR(x,X+5,Y+19+8*(1-ab),12,8*ab,o.turbio?"#cdbf86":"#7fd3f0");
 if(o.hernia){dpR(x,X+15,Y+26,4+ex,4,"#e5b48f");dpR(x,X+16,Y+27,3,2,"#7fd3f0")}
 if(o.cat!==false){dpR(x,X+16,Y+23,4,1,"#f4f4f4");dpR(x,X+19,Y+22,1,3,o.orificio?"#ff5d5d":"#f4f4f4")}
 // piernas (edema = más gruesas)
 const e=tCl(o.edema||0,0,3);dpR(x,X+5-e/2,Y+28,4+e,10,"#22344d");dpR(x,X+13-e/2,Y+28,4+e,10,"#22344d");
 if(e)dpR(x,X+5-e/2,Y+34,4+e,4,piel),dpR(x,X+13-e/2,Y+34,4+e,4,piel)}
// cicladora "estilo" de DPA (sin marca): cuerpo bajo, placa calefactora arriba, pantalla y casete
function dpCicladora(x,X,Y,l1,l2,s,t){dpR(x,X,Y+7,46,22,"#d9dee4");dpR(x,X,Y+27,46,3,"#9aa3ad");dpR(x,X+2,Y+2,42,5,"#b9c1ca");
 dpBolsa(x,X+14,Y-12,s,.8,false);dpR(x,X+12,Y+1,16,2,"#e0e5ea");
 dpR(x,X+3,Y+10,24,13,"#0b2a3a");dpR(x,X+4,Y+11,22,11,"#0f3d52");dpT(x,l1,X+5,Y+12,"#9fe8ff",3.6);dpT(x,l2,X+5,Y+17,"#d8f3ff",3.6);
 const on=Math.floor((t||0)/500)%2;dpR(x,X+31,Y+11,4,4,"#1d6a3a");dpR(x,X+37,Y+11,4,4,on?"#4fd18b":"#1d6a3a");dpR(x,X+31,Y+18,10,5,"#7a8796");dpR(x,X+32,Y+19,8,3,"#c7d0d9")}

/* Pantalla del simulador: bolsas o cicladora + paciente + línea de 24 h con UF por permanencia + HUD */
function dpPantalla(x,v,t){dpLinAct=v.lin||"bax";const R=dpSim(v);t=t||0;dpEsc(x);dpR(x,0,0,160,96,TPAL.scr);
 dpR(x,0,0,160,8,"#0b2338");
 const tit=R.mod==="dpca"?"DPCA · "+R.dw.length+" recambios · "+tN(R.vol,1)+" L":"DPA · "+R.dw.filter(d=>d.f.startsWith("ciclo")).length+" ciclos · "+dpH(R.tc)+" h";
 dpT(x,tit,3,1.6,"#9fe8ff",4.5);dpT(x,"UF "+dpSig(R.uf)+" mL",120,1.6,R.uf<0?TPAL.bad:R.uf<400?TPAL.warn:TPAL.ok,4.5);
 const n=Math.max(1,R.dw.length),per=2600,k=Math.floor(t/per)%n,fr=(t%per)/per,act=R.dw[k]||R.dw[0];
 const fase=fr<.25?"LLENADO":fr<.75?"PERMANENCIA":"DRENAJE",abd=fr<.25?fr/.25:fr<.75?1:1-(fr-.75)/.25;
 if(R.mod==="dpca"){
  R.dw.slice(0,6).forEach((d,i)=>{const X=4+i*15,a=i===k;dpBolsa(x,X,12+(a?0:3),d.sol,a&&fr<.25?1-fr/.25:i<k?0:1);if(a)dpR(x,X,32,12,1,"#9fe8ff");dpT(x,d.f==="noche"?"noche":"día",X,35,a?"#9fe8ff":TPAL.dim,3.6)});
  dpDren(x,96,40,fr>.75?(fr-.75)/.25:0,v.turbio);pTxt(x,"drenaje",94,46,TPAL.dim,4.5,{al:"r"});
  if(act){const X=4+k*15+6;dpL(x,[[X,32],[X,44],[118,44],[118,36]],fr<.25?"#9fe8ff":"#4a5664",1);dpL(x,[[118,40],[102,40]],fr>.75?"#f6eeb0":"#4a5664",1)}
 }else{const cic=R.dw.filter(d=>d.f.startsWith("ciclo")).length,l1=act?(act.f.startsWith("ciclo")?"CICLO "+(k+1)+"/"+cic:"DÍA HÚMEDO"):"",l2={LLENADO:"LLENA",PERMANENCIA:"PERM",DRENAJE:"DRENA"}[fase]+" "+tN(act?act.V*1000*(fase==="DRENAJE"?1:abd):0,0);
  dpCicladora(x,6,22,l1,l2,v.sola||"g15",t);
  for(let i=0;i<Math.min(3,R.bolsas);i++)dpBolsa(x,56+i*13,14,i<Math.ceil(R.bolsas)-(v.ult&&v.ult!=="no"?1:0)?(v.sola||"g15"):v.ult,1);
  if(v.ult&&v.ult!=="no")dpBolsa(x,56+Math.min(3,R.bolsas-1)*13,14,v.ult,1);
  dpL(x,[[52,40],[118,40],[118,36]],fase==="LLENADO"?"#9fe8ff":"#4a5664",1);dpL(x,[[30,52],[30,56],[96,56]],fase==="DRENAJE"?"#f6eeb0":"#4a5664",1);
  dpDren(x,96,50,fase==="DRENAJE"?1-abd:0,v.turbio)}
 dpPersona(x,128,12,{abd,edema:v.edema||0,turbio:v.turbio});pTxt(x,fase.toLowerCase(),158,52,"#d8f3ff",4.5,{al:"r"});
 // línea de 24 h: ancho proporcional al tiempo, barra de UF hacia arriba (+) o abajo (−)
 dpR(x,2,59,156,26,"#0a1a2c");dpT(x,"24 h · UF por permanencia",4,59.5,TPAL.dim,3.6);const y0=74;dpL(x,[[4,y0],[156,y0]],"#2b4a6b",.5);
 const tot=R.dw.reduce((a,d)=>a+d.t,0)||1;let X=4;R.dw.forEach((d,i)=>{const w=Math.max(2,152*d.t/(Math.max(1440,tot))),S=DP_SOL[d.sol],h=tCl(d.d.uf/40,-9,9);
  dpR(x,X,y0+.5,w-.5,2,S.c);dpR(x,X+w*.25,h>=0?y0-h:y0+2.5,Math.max(1,w*.5),Math.abs(h),h>=0?TPAL.ok:TPAL.bad);if(i===k)dpR(x,X,y0+3,w-.5,.6,"#ffffff");X+=w});
 dpR(x,0,87,160,9,"#0b2338");
 {const H=[["Kt/V "+tN(R.ktv,2),R.ktv>=1.7?TPAL.ok:TPAL.warn],["Glu "+tN(R.glu,0)+" g",R.glu>=130?TPAL.warn:"#9fe8ff"],["Na "+tN(R.na,0),R.na<70?TPAL.warn:"#9fe8ff"],[(R.mod==="dpa"?dpH(R.tc)+" h":R.dw.length+" bolsas"),"#9fe8ff"]];
  const ws=H.map(h=>pW(x,h[0],4.5)),gap=(156-ws.reduce((a,b)=>a+b,0))/3;let X=2;H.forEach((h,i)=>{pTxt(x,h[0],X,88.5,h[1],4.5);X+=ws[i]+gap})}
 x.setTransform(1,0,0,1,0,0)}

/* ---------- 1. SIMULADORES (DPCA con bolsas · DPA con cicladora) ---------- */
const DP_PACF=[{k:"sexo",lab:"Sexo",v:"H",opts:DP_SEXO},{k:"edad",lab:"Edad",u:"años",v:55,step:1},{k:"talla",lab:"Talla",u:"cm",v:168,step:1},{k:"peso",lab:"Peso seco",u:"kg",v:70,step:1},
 {k:"tr",lab:"Transporte (PET)",v:"pa",opts:DP_TR},{k:"mem",lab:"Membrana",v:"normal",opts:DP_MEM},
 {k:"diu",lab:"Diuresis",u:"mL/día",v:800,step:100},{k:"kru",lab:"Kru renal (urea)",u:"mL/min",v:2,step:.5},{k:"krcr",lab:"ClCr renal",u:"mL/min",v:3.5,step:.5},{k:"na",lab:"Na plasmático",u:"mmol/L",v:138,step:1}];
function dpSalida(R){const o=[];
 if(R.mod==="dpa")o.push({lab:"Tiempo total en la cicladora",val:dpH(R.tc),u:"h",nivel:R.tc>630?"warn":"ok",nota:"Llenado ≈200 mL/min y drenaje ≈120 mL/min estimados; día húmedo: "+dpH(Math.max(0,1440-R.tc))+" h."});
 o.push({lab:"UF peritoneal estimada",val:dpSig(R.uf),u:"mL/día",nivel:R.uf<0?"bad":R.liq<1000?"warn":"ok",nota:R.dw.map(d=>dpS(d.sol,R.P.lin).t+" "+dpH(d.t)+"h: "+dpSig(d.d.uf)).join(" · ")});
 o.push({lab:"Líquido total removido (UF + orina)",val:R.liq,u:"mL/día",d:0,nivel:R.liq<750?"bad":R.liq<1000?"warn":"ok",nota:"Compáralo con la ingesta y el peso: la meta es euvolemia, no un número."});
 o.push({lab:"Kt/V urea semanal",val:tN(R.ktv,2)+" (perit. "+tN(R.ktvP,2)+" + renal "+tN(R.ktvR,2)+")",nivel:dpNivKtv(R.ktv),nota:"ISPD 2020: 1.7 ya no es meta rígida. Si hay síntomas urémicos, sobrecarga o desnutrición, sube la dosis."});
 o.push({lab:"Depuración de creatinina semanal",val:R.crcl,u:"L/1.73 m²",d:0,nivel:R.crcl>=45?"ok":"warn",nota:"Peritoneal "+tN(R.crclP,0)+" + renal "+tN(R.crclR,0)+" (promedio urea-creatinina). Referencia histórica, no meta."});
 o.push({lab:"Glucosa absorbida",val:tN(R.glu,0)+" g ≈ "+tN(R.kcal,0)+" kcal",u:"/día",nivel:dpNivGlu(R.glu),nota:(R.ico?"Icodextrina absorbida ≈ "+tN(R.ico,0)+" g (pasa a maltosa). ":"")+(R.n425?R.n425+" bolsa(s) de 4.25 %: dañan membrana; busca alternativas. ":"Rango habitual 80–200 g/día. ")+"kcal con 3.75 kcal/g de glucosa anhidra."});
 o.push({lab:"Sodio removido (peritoneal)",val:tN(R.na,0)+" mmol ≈ "+tN(R.sal,1)+" g de sal",u:"/día",nivel:R.na<0?"bad":R.na<70&&R.diu<500?"warn":"ok",nota:"Ciclos cortos remueven poco sodio por el cribado; la icodextrina remueve más por mL de UF."});
 o.push({lab:"Volumen de solución",val:tN(R.vol,1)+" L · "+R.bolsas+" bolsa(s)",nivel:"ok",nota:"V de Watson "+tN(R.Vw,1)+" L · ASC "+tN(R.bsa,2)+" m²."});
 o.push({lab:"Así se pide en la receta",val:dpReceta(R),nivel:"ok",nota:R.P.lin==="fme"?"Fresenius: sistema stay•safe (DPCA) o cicladora sleep•safe; balance es bicameral de pH neutro. Confirma presentaciones locales.":"Baxter/Vantive: Dianeal PD-2 (Ca 1.75) o Low Calcium (Ca 1.25); DPCA con UltraBag, DPA con HomeChoice/Claria. Confirma presentaciones locales."});
 return o}
// receta en texto con nombres comerciales (sin logotipos)
function dpReceta(R){const fme=R.P.lin==="fme",cnt={};R.dw.forEach(d=>{const k=d.sol+"|"+tN(d.V,2);if(!d.f.startsWith("ciclo"))cnt[k]=(cnt[k]||0)+1});
 const nom=s=>s==="ico"?"Extraneal (icodextrina 7.5 %)":(fme?"stay•safe/balance ":"Dianeal ")+dpS(s,R.P.lin).t;
 const dia=Object.entries(cnt).map(([k,n])=>{const [s,v]=k.split("|");return n+" × "+nom(s)+" "+v+" L"}).join(" + ");
 if(R.mod==="dpa"){const c=R.dw.filter(d=>d.f.startsWith("ciclo"));const s=c[0]?c[0].sol:"g15";
  return (fme?"sleep•safe":"HomeChoice/Claria")+": "+c.length+" ciclos de "+tN(c[0]?c[0].V:0,2)+" L con "+nom(s)+" (bolsas de 5–6 L)"+(dia?" · último llenado: "+dia:" · día seco")}
 return dia+(fme?" · sistema stay•safe":" · sistema UltraBag (doble bolsa)")}
const DP_FORM='<b>D/P creat(t)</b> = 1 − e<sup>−k·t</sup>, k fijado por el D/P a 4 h; urea ≈2.2× más rápida.<br><b>UF</b> = a·[glucosa]·(1 − e<sup>−kg·t</sup>)/kg − R·t (gradiente que se disipa − reabsorción).<br>'+
 '<b>Kt/V semanal</b> = 7 × (Σ volumen drenado × D/P urea + Kru × 1.44) / V. <b>V (Watson)</b> hombre = 2.447 − 0.09516·edad + 0.1074·talla + 0.3362·peso; mujer = −2.097 + 0.1069·talla + 0.2466·peso.<br>'+
 '<b>ClCr semanal</b> = 7 × [Σ drenado × D/P creat + (Kru + ClCr renal)/2 × 1.44] × 1.73/ASC (DuBois).<br><b>Glucosa absorbida</b> = G<sub>0</sub>·V<sub>in</sub> − G<sub>0</sub>·D/D<sub>0</sub>·V<sub>out</sub> (glucosa anhidra: 1.5 % = 13.6 g/L), × 3.75 kcal/g.<br>'+
 '<b>Na removido</b> = V<sub>out</sub>·Na<sub>D</sub>(t) − V<sub>in</sub>·132; Na<sub>D</sub> cae por cribado (acuaporinas) y sube por difusión.<br><small>Modelo didáctico calibrado a CCN 7.ª ed. y ISPD 2021; confirma con mediciones reales (24 h, PET).</small>';
const DP_SIMA={id:"dp_sima",titulo:"Bolsas de DPCA",
 intro:'Arma la DPCA y mira la UF de cada recambio en la línea de 24 h. Colores del simulador: <b>amarilla 1.5 %</b>, <b>verde 2.5 %</b>, <b>roja 4.25 %</b>, <b>morada icodextrina</b>. Elige la línea (Dianeal o Fresenius): cambian glucosa y sodio.',
 campos:[{k:"lin",lab:"Línea de soluciones",v:"bax",opts:DP_LIN},{k:"n",lab:"Recambios de día",v:3,step:1},{k:"sold",lab:"Bolsa de día",v:"g15",opts:DP_SOLOP.slice(0,3)},{k:"n425",lab:"De ellos, con 4.25 %",v:0,step:1},{k:"vol",lab:"Volumen de día",u:"L",v:2,step:.25},
  {k:"noc",lab:"Recambio nocturno",v:"g25",opts:DP_SOLOP.concat([["no","Sin recambio (noche seca)"]])},{k:"voln",lab:"Volumen nocturno",u:"L",v:2,step:.25},{k:"tnoc",lab:"Permanencia nocturna",u:"h",v:9,step:.5}].concat(DP_PACF),
 pantalla:(x,v)=>dpPantalla(x,Object.assign({mod:"dpca"},v),Date.now()),anima:(x,v,t)=>dpPantalla(x,Object.assign({mod:"dpca"},v),t),
 calc:v=>dpSalida(dpSim(Object.assign({mod:"dpca"},v))),formula:DP_FORM,
 ref:"CCN 7.ª ed. caps. 101-102 · ISPD prescripción 2020 (Brown, PDI 2020;40:244) · ISPD membrana 2021 (Morelle, PDI 2021;41:352)"};
const DP_SIMB={id:"dp_simb",titulo:"Cicladora (DPA)",
 intro:'Programa la cicladora (HomeChoice/Claria o sleep•safe): volumen total, ciclos, permanencia, tidal y último llenado. Mira el tiempo de máquina y el sodio que se pierde con ciclos cortos. Pantalla genérica, sin logotipos.',
 campos:[{k:"lin",lab:"Línea de soluciones",v:"bax",opts:DP_LIN},{k:"vtot",lab:"Volumen total nocturno",u:"L",v:10,step:.5},{k:"cic",lab:"Ciclos",v:5,step:1},{k:"perm",lab:"Permanencia por ciclo",u:"min",v:90,step:5},{k:"tidal",lab:"Tidal (100 = sin tidal)",u:"%",v:100,step:5},
  {k:"sola",lab:"Bolsa nocturna",v:"g15",opts:DP_SOLOP.slice(0,3)},{k:"ult",lab:"Último llenado",v:"ico",opts:[["no","Día seco"]].concat(DP_SOLOP)},{k:"vult",lab:"Volumen del día húmedo",u:"L",v:2,step:.25}].concat(DP_PACF),
 pantalla:(x,v)=>dpPantalla(x,Object.assign({mod:"dpa"},v),Date.now()),anima:(x,v,t)=>dpPantalla(x,Object.assign({mod:"dpa"},v),t),
 calc:v=>{const R=dpSim(Object.assign({mod:"dpa"},v)),o=dpSalida(R),c=R.dw.find(d=>d.f==="ciclo 1");
  if(c)o.splice(1,0,{lab:"Llenado por ciclo",val:c.V*1000,u:"mL",d:0,nivel:c.V>3?"warn":"ok",nota:(dpNum(v.tidal,100)<100?"Tidal: drena "+tN(dpNum(v.tidal,100),0)+" % por ciclo; útil para dolor o alarmas de drenaje, no para depurar más. ":"")+"En decúbito se tolera más volumen."});
  if(dpNum(v.perm,90)<60)o.push({lab:"Ojo con los ciclos cortos",val:"< 60 min",nivel:"warn",nota:"Más tiempo de llenado/drenaje, más costo y menos sodio removido (cribado)."});
  return o},formula:DP_FORM,
 ref:"CCN 7.ª ed. cap. 101 (DPA, tidal) · ISPD prescripción 2020 · ISPD membrana 2021"};

/* ---------- 1b. SOLUCIONES Y SISTEMAS (composición verificada en insertos/SmPC; ver DP_PROD.ref) ----------
   g = % nominal en la etiqueta; gl = g/L de glucosa ANHIDRA; Ca/Mg en mmol/L (mEq = ×2); osm teórica mOsm/L. */
const DP_PROD={
 pd2:{n:"Dianeal PD-2",m:"Baxter/Vantive",na:132,ca:1.75,mg:.25,cl:96,buf:"lactato 40",ph:"5.2 (4.0–6.5)",g:["1.5","2.5","4.25"],gl:[13.6,22.7,38.6],osm:[346,396,485],c:["#f5d33a","#3cbf5a","#e0393e"],
  sis:"DPCA: UltraBag (doble bolsa, conexión en Y). DPA: bolsas para HomeChoice/Claria.",uso:"Estándar. Ca 1.75 mmol/L tiende a balance de calcio positivo (menos con 4.25 %, que arrastra Ca por convección); vigila Ca si usa quelantes cálcicos.",
  ref:"Inserto FDA Dianeal PD-2/Low Calcium (2023)"},
 lc:{n:"Dianeal Low Calcium",m:"Baxter/Vantive",na:132,ca:1.25,mg:.25,cl:95,buf:"lactato 40",ph:"5.2 (4.0–6.5)",g:["1.5","2.5","4.25"],gl:[13.6,22.7,38.6],osm:[344,395,483],c:["#f5d33a","#3cbf5a","#e0393e"],
  sis:"Igual que PD-2 (en Europa se llama PD-4).",uso:"Hipercalcemia, quelantes cálcicos o vitamina D, sospecha de enfermedad ósea adinámica. Vigila PTH y Ca.",ref:"Inserto FDA Dianeal Low Calcium (2023)"},
 ext:{n:"Extraneal (icodextrina 7.5 %)",m:"Baxter/Vantive",na:132,ca:1.75,mg:.25,cl:96,buf:"lactato 40",ph:"5.0–6.0",g:["7.5"],gl:[0],osm:[284],c:["#9b59d0"],ico:1,
  sis:"Bolsa de 2 o 2.5 L: una vez al día en la permanencia larga (8–16 h): noche en DPCA, día en DPA.",
  uso:"Rápidos, falla de UF, ahorro de glucosa. Ojo: glucómetros GDH-PQQ leen la maltosa como glucosa (hasta 2 semanas tras suspender); amilasa falsamente baja; exantema.",
  ref:"Inserto Extraneal (EUA, 282–286 mOsm/L calculada; SmPC UK: Na 133)"},
 nut:{n:"Nutrineal PD4 (aminoácidos 1.1 %)",m:"Baxter/Vantive",na:132,ca:1.25,mg:.25,cl:105,buf:"lactato 40",ph:"6.6",g:["AA 1.1"],gl:[0],osm:[365],c:["#f08a24"],aa:1,
  sis:"Una bolsa al día, permanencia ≥ 4–6 h. Disponibilidad en México variable.",uso:"Desnutrición proteica: aporta ~16–20 g de aminoácidos absorbidos. Sube la urea y puede acentuar la acidosis; no más de una al día.",
  ref:"SmPC Nutrineal PD4 (Baxter/HPRA)"},
 phy:{n:"Physioneal 40 (bicameral)",m:"Baxter/Vantive",na:132,ca:1.25,mg:.25,cl:95,buf:"bicarbonato 25 + lactato 15",ph:"7.4",g:["1.36","2.27","3.86"],gl:[13.6,22.7,38.6],osm:[344,395,483],c:["#f5d33a","#3cbf5a","#e0393e"],
  sis:"Dos cámaras: se mezclan al romper el sello. Physioneal 35: Ca 1.75. Disponibilidad en México variable.",uso:"pH fisiológico y menos productos de degradación de glucosa: menos dolor a la infusión. Se rotula con glucosa anhidra (1.36 % = 1.5 %).",
  ref:"SmPC Physioneal 40 (HPRA 2024; Baxter)"},
 fcapd:{n:"stay•safe CAPD/DPCA",m:"Fresenius",na:134,ca:1.75,mg:.5,cl:103.5,buf:"lactato 35",ph:"≈5.5 (ácida)",g:["1.5","2.3","4.25"],gl:[15,22.7,42.5],osm:[358,401,511],c:["#f5d33a","#3cbf5a","#e0393e"],
  sis:"DPCA con sistema stay•safe (disco organizador). Variantes con Ca 1.25 (CAPD 17/19).",uso:"Equivale a la Dianeal convencional. Fresenius rotula glucosa ANHIDRA: su 4.25 % tiene ~10 % más glucosa que la Dianeal 4.25 %.",
  ref:"SmPC Fresenius CAPD/DPCA (osmolaridad teórica calculada)"},
 fbal:{n:"balance (bicameral)",m:"Fresenius",na:134,ca:1.25,mg:.5,cl:100.5,buf:"lactato 35",ph:"≈7.0",g:["1.5","2.3","4.25"],gl:[15,22.7,42.5],osm:[356,399,509],c:["#f5d33a","#3cbf5a","#e0393e"],
  sis:"stay•safe (DPCA) o sleep•safe (DPA). También con Ca 1.75. bicaVera = versión con bicarbonato.",uso:"pH neutro y pocos productos de degradación de glucosa (balANZ: retrasó la anuria; la UF fue algo menor al inicio).",
  ref:"SmPC balance (Medsafe, HPRA, AEMPS)"}};
const DP_PRODOP=Object.keys(DP_PROD).map(k=>[k,DP_PROD[k].n+" · "+DP_PROD[k].m]);
function dpProdDib(x,v){dpEsc(x);dpR(x,0,0,160,96,TPAL.scr);const P=DP_PROD[v.prod]||DP_PROD.pd2,i=tCl(Math.round(dpNum(v.conc,0)),0,P.g.length-1),c=P.c[Math.min(i,P.c.length-1)];
 const t=Date.now(),lv=.55+.4*(.5+.5*Math.sin(t/900));
 // bolsa grande genérica con etiqueta de texto (sin logotipos)
 dpR(x,8,10,44,62,"#cfd9e2");dpR(x,9,11,42,60,"#eef4f8");dpR(x,9,11+60*(1-lv),42,60*lv,P.ico?"#e9dcf5":P.aa?"#fbe6d2":"#e3f0f7");
 dpR(x,9,16,42,12,c);dpT(x,P.m.split("/")[0],11,18,"#1c1f2b",4);dpT(x,(P.g[i]||"")+(P.ico||P.aa?"":" %"),11,23,"#1c1f2b",4.3);
 if(P.n.includes("bicameral")){dpL(x,[[9,46],[51,46]],"#9aa3ad",1);dpT(x,"sello",36,47,"#6f8aa3",3.4)}
 dpR(x,26,72,8,6,"#9aa3ad");dpR(x,29,78,2,8,"#9aa3ad");
 const L=[["Na",P.na],["Ca",P.ca],["Mg",P.mg],["Cl",P.cl]];dpT(x,P.n.slice(0,30),58,4,"#9fe8ff",4.5);
 L.forEach((z,k)=>{dpT(x,z[0],58,14+k*8,TPAL.dim,4.5);dpR(x,70,15+k*8,Math.max(1,z[1]/(z[0]==="Na"||z[0]==="Cl"?140:2)*60),4,z[0]==="Ca"?(z[1]<1.5?TPAL.ok:TPAL.warn):"#2f7de1");dpT(x,tN(z[1],2),134,14+k*8,"#d8f3ff",4.5)});
 dpT(x,"buffer: "+P.buf,58,48,"#d8f3ff",4);dpT(x,"pH "+P.ph,58,55,"#d8f3ff",4);dpT(x,"osm "+P.osm[Math.min(i,P.osm.length-1)]+" mOsm/L",58,62,"#d8f3ff",4);
 dpT(x,"mmol/L · etiquetas sin marca",4,88,TPAL.dim,4);x.setTransform(1,0,0,1,0,0)}
const DP_SOLS={id:"dp_sols",titulo:"Soluciones y sistemas",
 intro:'Composición de las bolsas más usadas (Baxter/Vantive y Fresenius) para recetar con nombre comercial. Las presentaciones cambian por país: confirma con tu farmacia y el inserto.',
 campos:[{k:"prod",lab:"Solución",v:"pd2",opts:DP_PRODOP},{k:"conc",lab:"Concentración (solo glucosa)",v:0,opts:[[0,"Baja (1.5 %)"],[1,"Media (2.5 / 2.3 %)"],[2,"Alta (4.25 %)"]]},
  {k:"vol",lab:"Volumen de la bolsa",u:"L",v:2,step:.5},{k:"nb",lab:"Bolsas al día de esta solución",v:1,step:1}],
 pantalla:(x,v)=>dpProdDib(x,v),anima:(x,v)=>dpProdDib(x,v),
 calc:v=>{const P=DP_PROD[v.prod]||DP_PROD.pd2,i=tCl(Math.round(dpNum(v.conc,0)),0,P.g.length-1),V=tCl(dpNum(v.vol,2),.5,6),nb=tCl(Math.round(dpNum(v.nb,1)),0,8),gl=P.gl[i]||0;
  const o=[{lab:P.n+(P.ico||P.aa?"":" "+P.g[i]+" %"),val:P.m,nivel:"ok",nota:P.sis},
   {lab:"Electrolitos (mmol/L)",val:"Na "+P.na+" · Ca "+tN(P.ca,2)+" · Mg "+tN(P.mg,2)+" · Cl "+tN(P.cl,1),nivel:P.ca>=1.75?"warn":"ok",nota:"Ca en mEq/L = ×2 ("+tN(P.ca*2,1)+"). Sin potasio: el K se repone por dieta o VO."},
   {lab:"Amortiguador · pH · osmolaridad",val:P.buf+" · pH "+P.ph+" · "+P.osm[Math.min(i,P.osm.length-1)]+" mOsm/L",nivel:"ok",nota:P.ico?"Isoosmolar: la UF es por presión coloidosmótica, no por osmolaridad.":"Plasma ≈ 290 mOsm/kg: la diferencia es el gradiente osmótico."}];
  if(P.ico)o.push({lab:"Icodextrina por bolsa",val:tN(75*V,0)+" g",nivel:"ok",nota:"Se absorbe 20–40 % en la permanencia larga (≈"+tN(75*V*.3,0)+" g) y pasa a maltosa."});
  else if(P.aa)o.push({lab:"Aminoácidos por bolsa",val:tN(11*V,0)+" g",nivel:"ok",nota:"Se absorbe ~70–80 %: suma a la ingesta proteica. Sin glucosa."});
  else o.push({lab:"Glucosa por bolsa",val:tN(gl*V,0)+" g ("+tN(gl,1)+" g/L anhidra)",nivel:i===2?"warn":"ok",nota:"Al día con "+nb+" bolsa(s): "+tN(gl*V*nb,0)+" g infundidos; se absorbe ~60–70 % en 4 h ≈ "+tN(gl*V*nb*.65*3.75,0)+" kcal."});
  o.push({lab:"Cuándo usarla",val:P.ico?"Permanencia larga":P.aa?"Desnutrición":i===2?"Rescate, no rutina":"Según UF necesaria",nivel:i===2&&!P.ico&&!P.aa?"warn":"ok",nota:P.uso});
  return o},
 formula:'Dianeal rotula <b>dextrosa monohidratada</b>: 1.5 % = 13.6 g/L de glucosa anhidra (75.5 mmol/L); 2.5 % = 22.7 g/L (126 mmol/L); 4.25 % = 38.6 g/L (214 mmol/L). Physioneal usa los mismos valores rotulados como 1.36/2.27/3.86 %.<br>'+
  'Fresenius rotula <b>glucosa anhidra</b>: 1.5 % = 15 g/L (83 mmol/L), 2.3 % = 22.7 g/L (126 mmol/L), 4.25 % = 42.5 g/L (236 mmol/L).<br>Ca: 1.75 mmol/L = 3.5 mEq/L; 1.25 mmol/L = 2.5 mEq/L. Ninguna trae potasio.',
 ref:"Insertos FDA Dianeal (2023) y Extraneal · SmPC Physioneal, Nutrineal (Baxter/HPRA) · SmPC balance y CAPD/DPCA (Fresenius; Medsafe, HPRA, AEMPS) · balANZ (Johnson, JASN 2012)"};

/* ---------- 2. PET ---------- */
function dpCat(d){return d>=.82?["Rápido (alto)","rapido"]:d>=.65?["Promedio alto","pa"]:d>=.50?["Promedio bajo","pb"]:["Lento (bajo)","lento"]}
function dpCatG(g){return g<=.25?"rápido":g<=.38?"promedio alto":g<.49?"promedio bajo":"lento"}
const DP_PETB=[1,.81,.65,.50,.34],DP_PETG=[.12,.26,.38,.49,.61],DP_PETC=["#5a2330","#5a4a23","#235a3a","#23405a"];
function dpPetDib(x,v,res,t){dpEsc(x);dpR(x,0,0,160,96,TPAL.scr);const mini=v.prueba==="mini",T=mini?1:4;
 const R0=dpPetCalc(v),gx=(X0,h)=>X0+h/4*64,gy=(Y0,val)=>Y0+60-val*58;
 [[8,"D/P creatinina"],[86,"D/D0 glucosa"]].forEach(([X0,tit],p)=>{dpR(x,X0,12,66,62,"#0a1a2c");dpT(x,tit,X0,4,"#9fe8ff",4.5);
  const B=p?DP_PETG:DP_PETB;for(let b=0;b<4;b++){x.fillStyle=DP_PETC[p?b:b];x.beginPath();
   for(let h=0;h<=4.01;h+=.25){const f=p?Math.pow(B[b],h/4):1-Math.pow(1-Math.min(.999,B[b]),h/4);x.lineTo(gx(X0,h),gy(12,f))}
   for(let h=4;h>=-.01;h-=.25){const f=p?Math.pow(B[b+1],h/4):1-Math.pow(1-B[b+1],h/4);x.lineTo(gx(X0,h),gy(12,f))}x.fill()}
  for(let h=0;h<=4;h++){dpT(x,h+"",gx(X0,h)-1,75,TPAL.dim,3.6)}dpT(x,"h",X0+62,80,TPAL.dim,3.6);
  const lab=p?["rápido","p. alto","p. bajo","lento"].reverse():["rápido","p. alto","p. bajo","lento"];
  const ys=p?[37,44,51,58]:[17,27,36,45];lab.forEach((s,i)=>dpT(x,s,X0+44,ys[i],"#d8f3ff",3.4))});
 // punto del paciente (si es mini-PET, se dibuja en 1 h)
 const blink=Math.floor((t||0)/400)%2;
 if(isFinite(R0.dpc)){const X=gx(8,T),Y=gy(12,tCl(R0.dpc,0,1.05));dpR(x,X-1.5,Y-1.5,3,3,blink?"#ffffff":TPAL.amar);
  const k=-Math.log(Math.max(.01,1-Math.min(.99,R0.dpc)))/T;x.strokeStyle="#ffffff";x.lineWidth=.6;x.beginPath();for(let h=0;h<=T;h+=.2)x.lineTo(gx(8,h),gy(12,1-Math.exp(-k*h)));x.stroke()}
 if(isFinite(R0.dd)){const X=gx(86,T),Y=gy(12,tCl(R0.dd,0,1));dpR(x,X-1.5,Y-1.5,3,3,blink?"#ffffff":TPAL.amar);
  const k=-Math.log(Math.max(.01,R0.dd))/T;x.strokeStyle="#ffffff";x.lineWidth=.6;x.beginPath();for(let h=0;h<=T;h+=.2)x.lineTo(gx(86,h),gy(12,Math.exp(-k*h)));x.stroke()}
 dpR(x,0,86,160,10,"#0b2338");
 dpT(x,(mini?"mini-PET 1 h":"PET "+(v.prueba==="pet425"?"4.25 %":"2.5 %"))+" · UF "+dpSig(R0.uf)+" mL"+(R0.dip!=null?" · dip Na "+tN(R0.dip,1):""),3,88,R0.ufbaja||(R0.dip!=null&&R0.dip<=5)?TPAL.warn:"#9fe8ff",4.3);
 x.setTransform(1,0,0,1,0,0)}
function dpPetCalc(v){const f=v.metodo==="jaffe"?dpNum(v.fac,.000531):0;
 const dcr=dpNum(v.dcr,6.5)-f*dpNum(v.dglu,1100),pcr=Math.max(.1,dpNum(v.pcr,9)),dpc=dcr/pcr;
 const g0=Math.max(1,dpNum(v.g0,2200)),dd=dpNum(v.dglu,1100)/g0,uf=dpNum(v.dren,2300)-dpNum(v.inf,2000);
 const hiper=v.prueba!=="pet25",ufbaja=v.prueba==="mini"?null:(hiper?uf<400:uf<100);
 const dip=hiper&&v.na0!==""&&v.na0!=null&&v.na60!=null&&v.na60!==""?dpNum(v.na0,132)-dpNum(v.na60,126):null;
 const pna=Math.max(100,dpNum(v.pna,138));let fwt=null;
 if(v.prueba==="mini"){const naRem=dpNum(v.dren,2300)/1000*dpNum(v.na60,126)-dpNum(v.inf,2000)/1000*dpNum(v.na0,132),ufsp=naRem/pna*1000;fwt=uf-ufsp}
 return{dcr,dpc,dd,uf,hiper,ufbaja,dip,fwt,pna}}
const DP_PET={id:"dp_pet",titulo:"PET y cribado de sodio",
 intro:'PET a 4 h (Twardowski): D/P creatinina y D/D0 glucosa. Con <b>4.25 %</b> agrega UF y <b>dip de sodio a 1 h</b> (ISPD 2021). Hazlo ≥4–6 semanas tras el catéter y lejos de una peritonitis.',
 campos:[{k:"prueba",lab:"Prueba",v:"pet425",opts:[["pet25","PET clásico 2.5 % (4 h)"],["pet425","PET modificado 4.25 % (4 h + Na 1 h)"],["mini","Mini-PET 4.25 % (1 h)"]]},
  {k:"dcr",lab:"Creatinina del dializado (final)",u:"mg/dL",v:6.5,step:.1},{k:"pcr",lab:"Creatinina plasmática",u:"mg/dL",v:9,step:.1},
  {k:"g0",lab:"Glucosa dializado 0 h",u:"mg/dL",v:3600,step:50},{k:"dglu",lab:"Glucosa dializado final",u:"mg/dL",v:1300,step:50},
  {k:"metodo",lab:"Método de creatinina",v:"enz",opts:[["enz","Enzimático (sin corrección)"],["jaffe","Jaffé (corrige por glucosa)"]]},{k:"fac",lab:"Factor de corrección del laboratorio",u:"mg/dL por mg/dL",v:.000531,step:.00001},
  {k:"inf",lab:"Volumen infundido",u:"mL",v:2000,step:50},{k:"dren",lab:"Volumen drenado",u:"mL",v:2450,step:10},
  {k:"na0",lab:"Na dializado 0 min",u:"mmol/L",v:132,step:.5},{k:"na60",lab:"Na dializado 60 min",u:"mmol/L",v:125,step:.5},{k:"pna",lab:"Na plasmático",u:"mmol/L",v:138,step:1}],
 pantalla:(x,v)=>dpPetDib(x,v,null,Date.now()),anima:(x,v,t)=>dpPetDib(x,v,null,t),
 calc:v=>{const R=dpPetCalc(v),o=[],mini=v.prueba==="mini";
  if(v.metodo==="jaffe")o.push({lab:"Creatinina del dializado corregida",val:R.dcr,u:"mg/dL",d:2,nivel:"ok",nota:"Cr − factor × glucosa. El factor es de cada laboratorio; con método enzimático no se corrige."});
  const c=dpCat(R.dpc);
  o.push({lab:mini?"D/P creatinina a 1 h":"D/P creatinina a 4 h",val:R.dpc,d:2,nivel:mini?"ok":c[1]==="rapido"?"bad":c[1]==="lento"?"warn":"ok",
   nota:mini?"El mini-PET no usa los cortes de 4 h: sirve para agua libre y sodio.":"Categoría: "+c[0]+". Cortes de Twardowski (2.5 %): ≥0.82 rápido · 0.65–0.81 promedio alto · 0.50–0.64 promedio bajo · <0.50 lento."+(v.prueba==="pet425"?" Con 4.25 % el D/P sale ~0.02–0.05 más alto; ISPD 2021 acepta ambos y prefiere hablar de PSTR rápido/lento como variable continua.":"")});
  if(!mini)o.push({lab:"D/D0 glucosa a 4 h",val:R.dd,d:2,nivel:"ok",nota:"Sugiere transporte "+dpCatG(R.dd)+(v.prueba==="pet425"?". Con 4.25 % el D/D0 no usa los mismos cortes; manda el D/P creatinina.":". Si discrepa del D/P creatinina, repite o revisa la muestra.")});
  o.push({lab:"UF neta",val:dpSig(R.uf),u:"mL",nivel:R.ufbaja?"bad":"ok",nota:mini?"UF a 60 min.":v.prueba==="pet425"?"< 400 mL con 4.25 % a 4 h = capacidad de UF baja (ISPD 2021). Pesa las bolsas: traen sobrellenado.":"< 100 mL con 2.5 % sugiere UF baja; confirma con 4.25 %."});
  if(R.dip!=null)o.push({lab:"Dip de sodio a 1 h",val:R.dip,u:"mmol/L",d:1,nivel:R.dip<=5?"bad":"ok",nota:"≤ 5 mmol/L y/o cribado ΔD/P Na ≤ 0.03 a 1 h = baja conductancia osmótica: acuaporinas o fibrosis (ISPD 2021). Cribado ΔD/P Na = "+tN(R.dip/R.pna,3)+"."});
  if(R.fwt!=null)o.push({lab:"Transporte de agua libre (1 h)",val:R.fwt,u:"mL",d:0,nivel:R.uf>0&&R.fwt/R.uf<.3?"warn":"ok",nota:"UF − UF por poros pequeños (Na removido / Na plasmático). "+(R.uf>0?tN(100*R.fwt/R.uf,0)+" % de la UF. ":"")+"Dato complementario, no rutinario (ISPD 2021)."});
  // interpretación de falla de UF
  if(R.ufbaja){let t;const cat=c[1];
   if(R.dip!=null&&R.dip<=5)t="Baja conductancia osmótica (ISPD 2021; clásico «tipo acuaporinas»): agua libre ausente por acuaporinas o fibrosis. Si es adquirida tras años, habla de EPS y planea HD o trasplante.";
   else if(cat==="rapido")t="PSTR rápido (clásico tipo 1): el gradiente de glucosa se disipa pronto. Ciclos cortos/DPA e icodextrina en la permanencia larga.";
   else if(cat==="lento")t="PSTR lento con poca UF (clásico tipo 2, área efectiva baja): adherencias o peritonitis previas. Poca UF y poca depuración: piensa en transferir.";
   else t="Transporte y cribado normales (clásico tipo 3): reabsorción de líquido alta o causa mecánica. Descarta fuga, catéter mal colocado y estreñimiento antes de culpar a la membrana.";
   o.push({lab:"Interpretación de la falla de UF",val:"UF insuficiente",nivel:"bad",nota:t})}
  else if(!mini)o.push({lab:"Capacidad de UF",val:"Conservada",nivel:"ok",nota:"Si clínicamente no ultrafiltra, revisa apego, sodio de la dieta, fugas y catéter."});
  return o},
 formula:'<b>D/P creat</b> = creatinina del dializado / plasmática (Jaffé: Cr<sub>D</sub> − factor × glucosa<sub>D</sub>). <b>D/D0</b> = glucosa final / glucosa a 0 h.<br>'+
  '<b>UF</b> = drenado − infundido. <b>Dip de Na</b> = Na<sub>D</sub>(0) − Na<sub>D</sub>(60 min) con 4.25 %. <b>Agua libre</b> = UF − [V<sub>out</sub>·Na<sub>60</sub> − V<sub>in</sub>·Na<sub>0</sub>]/Na<sub>P</sub>.<br>'+
  'Clasificación clásica de falla de UF (la numeración varía entre textos): 1 transporte rápido · 2 área efectiva baja · 3 reabsorción alta · acuaporinas. ISPD 2021 usa mecanismos: <b>PSTR rápido</b>, <b>baja conductancia osmótica a la glucosa</b> (dip ≤ 5) y <b>reabsorción alta / causas mecánicas</b> (fugas, catéter).<br>'+
  'Jaffé: la glucosa eleva falsamente la creatinina; el factor (≈0.0005 mg/dL por mg/dL de glucosa) lo da cada laboratorio. Con método enzimático no se corrige.',
 ref:"Twardowski (PET) · CCN 7.ª ed. caps. 101-102 · ISPD membrana 2021 (Morelle, PDI 2021;41:352-372)"};

/* ---------- 3. Kt/V y depuración medidas (recolección de 24 h) ---------- */
const DP_KTV={id:"dp_ktv",titulo:"Kt/V y ClCr medidos (24 h)",
 intro:'Con la recolección de 24 h de dializado y orina. Escribe urea en mg/dL (si tu laboratorio da BUN, elige BUN). <b>ISPD 2020</b>: guía, no meta; decide con síntomas, volumen y nutrición.',
 campos:[{k:"sexo",lab:"Sexo",v:"H",opts:DP_SEXO},{k:"edad",lab:"Edad",u:"años",v:55,step:1},{k:"talla",lab:"Talla",u:"cm",v:168,step:1},{k:"peso",lab:"Peso",u:"kg",v:70,step:.5},
  {k:"un",lab:"Unidad de nitrógeno",v:"urea",opts:[["urea","Urea (mg/dL)"],["bun","BUN (mg/dL)"]]},
  {k:"vd",lab:"Dializado drenado 24 h",u:"L",v:8.6,step:.1},{k:"du",lab:"Urea/BUN en dializado",u:"mg/dL",v:95,step:1},{k:"dc",lab:"Creatinina en dializado",u:"mg/dL",v:6.2,step:.1},
  {k:"pu",lab:"Urea/BUN plasmática",u:"mg/dL",v:110,step:1},{k:"pc",lab:"Creatinina plasmática",u:"mg/dL",v:9,step:.1},
  {k:"vo",lab:"Orina 24 h",u:"L",v:.6,step:.05},{k:"ou",lab:"Urea/BUN urinaria",u:"mg/dL",v:450,step:5},{k:"oc",lab:"Creatinina urinaria",u:"mg/dL",v:60,step:1}],
 calc:v=>{const Vw=dpWatson(v),bsa=dpASC(v),pu=Math.max(1,dpNum(v.pu,110)),pc=Math.max(.1,dpNum(v.pc,9)),vd=dpNum(v.vd,0),vo=dpNum(v.vo,0);
  const kp=vd*dpNum(v.du,0)/pu,kr=vo*dpNum(v.ou,0)/pu,cp=vd*dpNum(v.dc,0)/pc,cr=vo*dpNum(v.oc,0)/pc;
  const ktvP=7*kp/Vw,ktvR=7*kr/Vw,crP=7*cp*1.73/bsa,crR=7*(kr+cr)/2*1.73/bsa;
  const fN=v.un==="bun"?1:1/2.14,una=(vd*dpNum(v.du,0)+vo*dpNum(v.ou,0))*10*fN/1000,pna=20.1+7.5*una,npna=pna/(Vw/.58);
  const kru=kr*1000/1440,clcr=cr*1000/1440;
  return [{lab:"Kt/V urea semanal total",val:ktvP+ktvR,d:2,nivel:dpNivKtv(ktvP+ktvR),nota:"Peritoneal "+tN(ktvP,2)+" + renal "+tN(ktvR,2)+". ≥1.7 era la meta mínima; hoy es referencia (ISPD 2020)."},
   {lab:"ClCr semanal",val:crP+crR,u:"L/1.73 m²",d:0,nivel:crP+crR>=45?"ok":"warn",nota:"Peritoneal "+tN(crP,0)+" + renal "+tN(crR,0)+" (renal = promedio de urea y creatinina)."},
   {lab:"Función renal residual",val:tN(kru,1)+" / "+tN(clcr,1),u:"mL/min (Kru / ClCr)",nivel:vo>=.1?"ok":"warn",nota:"Mídela cada 3–6 meses y protégela: evita nefrotóxicos, hipotensión y depleción (ISPD 2020)."},
   {lab:"nPNA (Bergström)",val:npna,u:"g/kg/día",d:2,nivel:npna>=1?"ok":"warn",nota:"PNA = 20.1 + 7.5 × UNA (g N/día); normalizado a V/0.58. Bajo con Kt/V alto: mira apetito y peritoneo."},
   {lab:"V de Watson · ASC",val:tN(Vw,1)+" L · "+tN(bsa,2)+" m²",nivel:"ok",nota:"V estimada; en obesidad o amputación la incertidumbre es grande (Davies & Finkelstein, PDI 2020)."}]},
 formula:'<b>Kt/V</b> = 7 × [V<sub>D</sub>·U<sub>D</sub>/U<sub>P</sub> + V<sub>O</sub>·U<sub>O</sub>/U<sub>P</sub>] / V<sub>Watson</sub>.<br><b>ClCr</b> = 7 × [V<sub>D</sub>·Cr<sub>D</sub>/Cr<sub>P</sub> + (Kru + ClCr<sub>renal</sub>)/2] × 1.73/ASC.<br>'+
  '<b>UNA</b> (g/día) = nitrógeno ureico en dializado + orina (urea → BUN: ÷ 2.14). <b>PNA</b> = 20.1 + 7.5 × UNA; nPNA = PNA / (V/0.58).',
 ref:"CCN 7.ª ed. cap. 101 · ISPD prescripción 2020 (Brown, PDI 2020;40:244) · Watson, Am J Clin Nutr 1980 · Bergström (PNA en DP)"};

/* ---------- 4. Volumen de llenado y presión intraperitoneal ---------- */
const DP_VOL={id:"dp_vol",titulo:"Volumen de llenado y PIP",
 intro:'Volumen sugerido por superficie corporal y presión intraperitoneal (PIP). Mide la PIP en decúbito: altura de la columna en la línea de drenaje, cero en la línea axilar media.',
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"talla",lab:"Talla",u:"cm",v:168,step:1},{k:"vol",lab:"Volumen que planeas",u:"L",v:2,step:.25},
  {k:"pos",lab:"Posición durante la permanencia",v:"sup",opts:[["sup","Decúbito (DPA nocturna)"],["sen","Sentado/de pie (DPCA de día)"]]},
  {k:"pip",lab:"PIP medida (0 si no la tienes)",u:"cm H₂O",v:0,step:.5},{k:"her",lab:"Hernia, fuga o cirugía reciente",v:"no",opts:[["no","No"],["si","Sí"]]}],
 calc:v=>{const p=dpNum(v.peso,70),h=dpNum(v.talla,168),bsa=dpASC(v),imc=p/Math.pow(h/100,2),V=dpNum(v.vol,2);
  const sug=bsa<1.7?2:bsa<=2?2.5:3,est=6+3.5*V+.35*(imc-25)+(v.pos==="sen"?3:0),pip=dpNum(v.pip,0)>0?dpNum(v.pip,0):est;
  const lim=v.her==="si"?14:18;
  return [{lab:"Superficie corporal · IMC",val:tN(bsa,2)+" m² · "+tN(imc,1),nivel:imc>=35?"warn":"ok",nota:"DuBois. Obesidad: más PIP, más fugas y hernias; el volumen se sube por tolerancia y PIP, no por peso."},
   {lab:"Volumen de llenado de referencia",val:sug,u:"L",d:2,nivel:"ok",nota:"ASC < 1.7 → 2 L; 1.7–2.0 → 2.5 L; > 2.0 → 3 L. En decúbito (DPA) se tolera más; de pie, menos."},
   {lab:dpNum(v.pip,0)>0?"PIP medida":"PIP estimada (modelo didáctico)",val:pip,u:"cm H₂O",d:1,nivel:pip>=lim?"bad":pip>=lim-3?"warn":"ok",nota:"La mayoría tolera < 18 cm H₂O; ≥ 18 da molestias, fugas, hernias y menos UF por reabsorción (CCN cap. 101)."},
   {lab:"Inicio urgente o con hernia",val:v.her==="si"?"Volúmenes bajos en decúbito":"Sin restricción adicional",nivel:v.her==="si"?"warn":"ok",nota:"Empieza con 1–1.5 L en decúbito (DPA) y días secos; sube en 1–2 semanas según tolerancia (ISPD acceso 2019)."}]},
 formula:'<b>ASC</b> (DuBois) = 0.007184 × peso<sup>0.425</sup> × talla<sup>0.725</sup>.<br><b>PIP estimada</b> = 6 + 3.5 × V (L) + 0.35 × (IMC − 25) [+3 sentado]. Es una aproximación para enseñar; mide la real.<br>Medición (Durand): decúbito, cero en línea axilar media, promedio de la columna en inspiración y espiración.',
 ref:"CCN 7.ª ed. cap. 101 (PIP < 18 cm H₂O) · ISPD acceso peritoneal 2019 (Crabtree, PDI 2019;39:414) · ISPD prescripción 2020"};

/* ---------- 5. Peritonitis: diagnóstico, dosis IP y duración (ISPD 2022, tabla 5) ---------- */
const DP_GERMEN=[["pend","Sin cultivo todavía"],["scn","Estafilococo coagulasa negativo"],["sa","S. aureus"],["strep","Estreptococo"],["cory","Corynebacterium"],["ent","Enterococo"],
 ["pseu","Pseudomonas"],["gn","Enterobacteria (E. coli, Klebsiella…)"],["poli","Polimicrobiana entérica"],["neg","Cultivo negativo"],["hongo","Hongos (levaduras)"]];
const DP_DUR={pend:"Ajusta en cuanto tengas cultivo y sensibilidad (1C).",scn:"2 semanas con cefalosporina o vancomicina según sensibilidad; considera reentrenar la técnica.",
 sa:"3 semanas. Si es SAMS, cefazolina; SAMR, vancomicina. Busca infección del orificio/túnel.",strep:"2 semanas (p. ej., ampicilina IP); suele responder bien.",cory:"3 semanas con antibiótico eficaz (vancomicina IP); con infección de orificio/túnel por el mismo germen, considera retiro temprano.",
 ent:"3 semanas con vancomicina IP (ampicilina si es sensible); aminoglucósido IP si es grave. VRE: ampicilina si es sensible o linezolid/daptomicina.",pseu:"3 semanas con DOS antibióticos de mecanismo distinto. Con infección de orificio/túnel: retiro del catéter. Sin respuesta al día 5: retiro, no un tercer antibiótico.",
 gn:"Al menos 3 semanas con antibiótico eficaz; vigila BLEE.",poli:"Piensa en fuente intestinal: valoración quirúrgica urgente, cobertura de anaerobios (metronidazol) y al menos 3 semanas.",
 neg:"2 semanas si mejora pronto. Si a los 3 días no crece y no mejora: conteo y cultivos especiales (micobacterias, hongos).",hongo:"Retiro INMEDIATO del catéter (1C) y antifúngico ≥ 2 semanas después del retiro."};
const DP_PERIT={id:"dp_perit",titulo:"Peritonitis: diagnóstico y antibiótico IP",
 intro:'Diagnóstico ≥ 2 de 3 (ISPD 2022): dolor o efluente turbio · leucocitos > 100/µL con > 50 % PMN tras ≥ 2 h de permanencia · cultivo positivo. Inicia antibiótico <b>sin esperar</b> el cultivo.',
 campos:[{k:"cli",lab:"Dolor abdominal o efluente turbio",v:"si",opts:[["si","Sí"],["no","No"]]},{k:"leu",lab:"Leucocitos del efluente",u:"/µL",v:1200,step:10},{k:"pmn",lab:"Polimorfonucleares",u:"%",v:80,step:1},
  {k:"perm",lab:"Permanencia de la muestra",u:"h",v:4,step:.5},{k:"cult",lab:"Cultivo",v:"pend",opts:[["pend","Pendiente"],["pos","Positivo"],["neg","Negativo"]]},
  {k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"mod",lab:"Modalidad",v:"dpca",opts:[["dpca","DPCA"],["dpa","DPA"]]},{k:"diu",lab:"Función renal residual significativa",v:"no",opts:[["no","No / poca"],["si","Sí (considerar +25 %)"]]},
  {k:"gp",lab:"Gram positivos",v:"cfz",opts:[["cfz","Cefazolina"],["vanco","Vancomicina (SAMR frecuente)"]]},{k:"gn",lab:"Gram negativos",v:"cftz",opts:[["cftz","Ceftazidima"],["genta","Gentamicina"],["amika","Amikacina"],["cfp","Cefepima (monoterapia)"]]},
  {k:"esq",lab:"Esquema",v:"int",opts:[["int","Intermitente (1 permanencia ≥ 6 h/día)"],["cont","Continuo (todas las bolsas)"]]},{k:"vb",lab:"Volumen por bolsa",u:"L",v:2,step:.25},
  {k:"dia",lab:"Día de tratamiento",v:1,step:1},{k:"germ",lab:"Germen",v:"pend",opts:DP_GERMEN}],
 calc:v=>{const o=[],p=dpNum(v.peso,70),dpa=v.mod==="dpa",rr=v.diu==="si",vb=dpNum(v.vb,2),cont=v.esq==="cont",m25=1,leu=dpNum(v.leu,0),pmn=dpNum(v.pmn,0),perm=dpNum(v.perm,4),dia=dpNum(v.dia,1);
  const c1=v.cli==="si",c2=leu>100&&pmn>50,c3=v.cult==="pos",n=c1+c2+c3;
  o.push({lab:"Criterios ISPD 2022",val:n+" de 3",nivel:n>=2?"bad":n===1?"warn":"ok",nota:(n>=2?"Peritonitis: trata ya. ":n===1&&c1?"Efluente turbio = trátalo como peritonitis hasta descartarla (1C). ":"")+(perm<2?"Permanencia < 2 h (DPA): el % de PMN > 50 % pesa más que el conteo; repite tras 2 h.":"")});
  const R=(a,b)=>tN(a,0)+(b?"–"+tN(b,0):"")+" mg",F=rr?" Con función residual significativa puede requerirse +25 % (nota de la tabla ISPD 2022; dosis óptima incierta).":"";
  if(v.gp==="cfz")o.push({lab:"Cefazolina IP",val:cont?"Carga "+R(500*vb)+" · mant. "+R(125*vb*m25)+"/bolsa":R(p*(dpa?20:15)*m25)+" c/24 h",nivel:"ok",
   nota:cont?"Carga 500 mg/L, mantenimiento 125 mg/L."+F:(dpa?"20 mg/kg/día (permanencia corta, DPA)":"15 mg/kg/día en la permanencia larga")+"."+F});
  else o.push({lab:"Vancomicina IP",val:cont?"Carga "+R(p*20,p*25)+" · mant. "+R(25*vb)+"/bolsa":dpa?R(p*15)+" c/4 días":R(p*15,p*30)+" c/5–7 días",nivel:"ok",
   nota:cont?"Carga 20–25 mg/kg, mantenimiento 25 mg/L.":(dpa?"15 mg/kg c/4 días en DPA; puede requerir dosis extra. ":"15–30 mg/kg c/5–7 días en DPCA. ")+"Redosifica guiado por nivel sérico (muchos centros, si < 15 mg/L)."});
  const gn=v.gn;
  if(gn==="cftz")o.push({lab:"Ceftazidima IP",val:cont?"Carga "+R(500*vb)+" · mant. "+R(125*vb*m25)+"/bolsa":dpa?R(p*20*m25)+" c/24 h":R(1000*m25,1500*m25)+" c/24 h",nivel:"ok",nota:(cont?"Carga 500 mg/L, mant. 125 mg/L.":dpa?"20 mg/kg/día en permanencia corta.":"1–1.5 g/día en la permanencia larga.")+" Falla más con BLEE."+F});
  if(gn==="cfp")o.push({lab:"Cefepima IP (monoterapia)",val:cont?"Carga "+R(500*vb)+" · mant. "+R(125*vb*m25)+"/bolsa":R(1000*m25)+" c/24 h",nivel:"ok",nota:"Alternativa aceptable como esquema único (ISPD 2022)."+F});
  if(gn==="genta"||gn==="amika"){const mg=gn==="genta"?.6:2;o.push({lab:(gn==="genta"?"Gentamicina":"Amikacina")+" IP",val:cont?"Continuo NO aconsejado":R(p*mg)+" c/24 h",nivel:cont?"bad":"ok",
   nota:"Solo intermitente diaria; continuo no aconsejado. Evita cursos prolongados (ototoxicidad); N-acetilcisteína oral 600 mg c/12 h puede proteger el oído (ISPD 2022, 2B)."})}
  o.push({lab:"Muestra y cultivo",val:"5–10 mL en 2 frascos de hemocultivo",nivel:"ok",nota:"Aerobio y anaerobio, a la cabecera; centrifugar 50 mL aumenta el rendimiento. Cultivo negativo > 15 %: revisa la técnica (ISPD). Antes del antibiótico, sin retrasarlo."});
  o.push({lab:"Profilaxis antifúngica",val:"Nistatina 500 000 U c/6 h o fluconazol 200 mg c/48 h",nivel:"ok",nota:"Siempre que reciba antibióticos, por cualquier causa (ISPD 2022, 1B)."});
  if(dpa)o.push({lab:"En DPA",val:"Dosis intermitente en permanencia ≥ 6 h",nivel:"warn",nota:"Usa el día húmedo. No hay evidencia suficiente para pasar a DPCA durante el tratamiento (sin grado)."});
  o.push({lab:"Duración y conducta",val:(DP_GERMEN.find(g=>g[0]===v.germ)||DP_GERMEN[0])[1],nivel:v.germ==="hongo"||v.germ==="poli"?"bad":"ok",nota:DP_DUR[v.germ]||DP_DUR.pend});
  if(dia>=5&&leu>100)o.push({lab:"Peritonitis refractaria",val:"Día "+dia+" con "+tN(leu,0)+"/µL",nivel:"bad",nota:"Efluente que no aclara tras 5 días de antibiótico adecuado: retira el catéter (ISPD 2022) para proteger la membrana y la vida; algunos observan más si los leucocitos bajan con claridad."});
  else if(dia>=3&&leu>1000)o.push({lab:"Mal pronóstico",val:"> 1000/µL al día 3–4",nivel:"warn",nota:"Predice falla del tratamiento: repite cultivo, revisa orificio y túnel, ajusta."});
  return o},
 formula:'Dosis de la <b>tabla 5 de ISPD 2022</b> (intermitente = una permanencia diaria de ≥ 6 h). Continuo: carga en la primera bolsa, mantenimiento en cada bolsa.<br>'+
  'Función residual significativa: la tabla ISPD 2022 anota que puede necesitarse +25 % en fármacos de eliminación renal; la dosis óptima es incierta.<br>Aminoglucósidos: continuo no aconsejado. Recidivante (mismo germen o estéril < 4 semanas), recurrente (otro germen < 4 semanas) y repetida (mismo germen > 4 semanas): considera retiro oportuno (1C).',
 ref:"ISPD peritonitis 2022 (Li, Perit Dial Int 2022;42:110-153, tabla 5)"};

/* ---------- 6. LÁMINAS ---------- */
// capilar peritoneal (arriba sangre, abajo cavidad) con poros
/* pared peritoneal en corte: capilar con eritrocitos, endotelio con poros, intersticio, mesotelio y cavidad con dializado.
   poros: [[x,"p"|"g"|"a"]] (pequeño, grande, acuaporina) */
function dpPared(x,f,poros,o){o=o||{};if(!o.sinFondo)pFondo(x);pR(x,0,11,160,23,"#6a1a26");pR(x,0,13,160,19,"#8a2a36");for(let i=0;i<6;i++){const X=(i*30+f*2)%180-10;pG(x,()=>rbc(X,22,3))}
 pR(x,0,34,160,6,"#e898ac");pR(x,0,34,160,1,"#f8c8d4");for(let i=0;i<160;i+=20){pR(x,i,34,1,6,"#c27088");pO(x,i+10,37,4,1,"#6a3a8a")}
 for(const [X,t] of poros||[]){if(t==="p")pR(x,X-1,34,3,6,"#2a1a1a");else if(t==="g")pR(x,X-3,34,7,6,"#0a0a0a");else{pR(x,X-1,34,3,6,"#1d6a8a");pR(x,X,34,1,6,"#9fe8ff")}}
 pR(x,0,40,160,9,o.inter||"#f4dcc8");for(let i=0;i<8;i++)pL(x,i*22,42,i*22+14,47,"#e0b8a0");pR(x,0,49,160,2,"#d8a080");pR(x,0,51,160,35,o.cav||"#1f5a7a");for(let i=0;i<160;i+=8)pR(x,(i+f)%160,60+(i*7)%20,3,1,"#3a7a9a")}
function dpCapilar(x,f){dpPared(x,f,[[14,"p"],[31,"p"],[48,"p"],[65,"p"],[82,"p"],[99,"p"],[116,"p"],[133,"p"]],{sinFondo:1});pTxt(x,"capilar",4,14,"#ffc0c8",5);pTxt(x,"cavidad peritoneal",4,76,"#9fe8ff",5)}
function dpCurva(x,X,Y,W,H,fn,t0,t1,y0,y1,c,w){const P=[];for(let i=0;i<=40;i++){const t=t0+(t1-t0)*i/40,v=fn(t);P.push([X+W*i/40,Y+H-(v-y0)/(y1-y0)*H])}pPoli(x,P,PXO,3);pPoli(x,P,c,1)}
const DP_PAV={dp:.65,aq:1,reab:1,na:138};
const DP_L1=[
 {t:"<b>Modelo de tres poros</b>: el peritoneo funciona como la pared del capilar. Poros pequeños (40–50 Å, >95 %), poros grandes (~250 Å, muy escasos) y acuaporinas-1 (<4 Å, ~2 %).",
  dib:(x,f)=>{dpPared(x,f,[[18,"p"],[34,"p"],[50,"p"],[66,"a"],[82,"p"],[98,"a"],[114,"p"],[132,"g"]]);pTit(x,"TRES POROS");const p=(f%30)/30;
   pAct(x,"ion","urea",18,24+p*36);pAct(x,"ion","agua",66,24+p*36);pAct(x,"ion","agua",98,30+p*30);pAct(x,"alb","",132,22+p*38);
   pEti(x,"pequeño",18,62,"#f5d33a","#1c2a44",{al:"c"});pEti(x,"AQP-1",82,62,"#9fe8ff","#1c2a44",{al:"c"});pEti(x,"grande",136,62,"#f08a24","#1c2a44",{al:"c"});
   pTxt(x,">95 %",18,72,TPAL.txt,5,{al:"c"});pTxt(x,"~2 %, solo agua",82,72,TPAL.txt,5,{al:"c"});pTxt(x,"escasos",136,72,TPAL.txt,5,{al:"c"});pRot(x,"el peritoneo = pared capilar")}},
 {t:"<b>Acuaporinas</b>: solo pasa agua libre, sin sodio, empujada por la glucosa (σ ≈ 1 en este poro). Explican cerca de la mitad de la UF con glucosa.",
  dib:(x,f)=>{dpPared(x,f,[[76,"a"]]);pTit(x,"ACUAPORINA-1");for(let i=0;i<4;i++){const p=((f+i*8)%32)/32;pGota(x,76,16+p*44)}
   for(let i=0;i<5;i++){const b=(f+i*3)%10;pAct(x,"ion","na",22+i*10,26-(b<5?0:1))}pL(x,20,32,64,32,"#ffd166");pEti(x,"Na+ se queda",44,14,"#ffd166","#1c2a44",{al:"c"});
   for(let i=0;i<7;i++)pAct(x,"ion","glu",100+(i*9)%50,58+(i*5)%16);pEti(x,"glucosa jala",126,50,"#ffffff","#1c2a44",{al:"c"});pRot(x,"agua libre: cribado de Na")}},
 {t:"<b>Poros pequeños</b>: urea, creatinina y glucosa difunden; el agua va con su sodio (convección). Aquí también se <b>reabsorbe</b> líquido cuando se agota el gradiente.",
  dib:(x,f)=>{dpPared(x,f,[[14, "p"], [31, "p"], [48, "p"], [65, "p"], [82, "p"], [99, "p"], [116, "p"], [133, "p"]]);pTit(x,"POROS PEQUEÑOS");for(let i=0;i<4;i++){const p=((f+i*6)%30)/30;pAct(x,"ion",i%2?"cr":"urea",14+i*34,22+p*40);pAct(x,"ion","glu",31+i*34,62-p*40);pGota(x,48+i*34,22+p*40)}
   pEti(x,"urea, creat ↓",120,14,"#f5d33a","#1c2a44",{al:"c"});pEti(x,"glucosa ↑",120,64,"#ffffff","#1c2a44",{al:"c"});pTxt(x,"agua con su Na",40,74,"#9fe8ff",5);pRot(x,"difusión y convección")}},
 {t:"<b>Icodextrina</b> no cruza: actúa como coloide en los poros pequeños (σ ≈ 0.5) y sostiene la UF 12–16 h. No usa acuaporinas, por eso <b>no hay cribado de sodio</b>.",
  dib:(x,f)=>{dpPared(x,f,[[14, "p"], [31, "p"], [48, "p"], [65, "p"], [82, "p"], [99, "p"], [116, "p"], [133, "p"]]);pTit(x,"ICODEXTRINA");for(let i=0;i<9;i++){const X=12+(i*16)%136,Y=58+(i*7)%18;for(let k=0;k<4;k++)pR(x,X+k*3,Y+(k%2),3,3,k%2?"#b07ae0":"#9b59d0")}
   for(let i=0;i<4;i++){const p=((f+i*6)%30)/30;pGota(x,14+i*34,22+p*36);pAct(x,"ion","na",20+i*34,24+p*36)}pEti(x,"agua + Na",120,14,"#ffd166","#1c2a44",{al:"c"});pEti(x,"no cruza: coloide",80,76,"#c8a0f0","#2a1c44",{al:"c"});pRot(x,"UF de 12 a 16 h")}}];
const DP_L2=[
 {t:"<b>PET</b>: 2 L, 4 h. El D/P de creatinina sube conforme difunde; la glucosa del dializado (D/D0) baja porque se absorbe. Las dos curvas son espejo.",
  dib:(x,f)=>{pFondo(x);pTit(x,"PET · 4 HORAS");dpR(x,10,14,64,62,"#0a1a2c");dpR(x,86,14,64,62,"#0a1a2c");dpT(x,"D/P creat",12,16,"#f5d33a",5);dpT(x,"D/D0 gluc",88,16,"#f5f5f5",5);
   const h=Math.min(4,(f%60)/12);dpCurva(x,10,22,64*h/4,52,t=>1-Math.pow(.35,t/4),0,h,0,1,"#f5d33a",1.2);dpCurva(x,86,22,64*h/4,52,t=>Math.pow(.38,t/4),0,h,0,1,"#f5f5f5",1.2);
   dpT(x,tN(h,1)+" h",68,80,TPAL.dim,6)}},
 {t:"<b>Rápido (alto)</b>: D/P ≥ 0.82. Depura bien pero pierde pronto el gradiente de glucosa y reabsorbe en permanencias largas. Más mortalidad si no se ajusta.",
  dib:(x,f)=>{pFondo(x);pTit(x,"RÁPIDO vs LENTO");dpR(x,10,14,140,62,"#0a1a2c");
   dpCurva(x,10,16,140,56,t=>dpDwell("g25",2,t,{dp:.88,aq:1,reab:1,na:138}).uf,0,720,-600,900,TPAL.bad,1.3);
   dpCurva(x,10,16,140,56,t=>dpDwell("g25",2,t,{dp:.42,aq:1,reab:1,na:138}).uf,0,720,-600,900,TPAL.ok,1.3);
   dpL(x,[[10,16+56*900/1500],[150,16+56*900/1500]],"#2b4a6b",.5);dpT(x,"UF con 2.5 %, 0–12 h",14,66,TPAL.dim,5.5);dpT(x,"lento",120,22,TPAL.ok,5.5);dpT(x,"rápido",116,56,TPAL.bad,5.5);
   const k=(f%40)/40;dpR(x,10+140*k,16,.6,56,"#ffffff")}},
 {t:"<b>Lento (bajo)</b>: D/P < 0.50. Mantiene la UF pero depura poco. Necesita permanencias largas y más volumen; si la función residual se va, puede no alcanzar.",
  dib:(x,f)=>{pFondo(x);pTit(x,"LENTO");const c=[["rápido",.88,TPAL.bad],["p. alto",.73,TPAL.warn],["p. bajo",.57,TPAL.azul],["lento",.42,TPAL.ok]];
   c.forEach((z,i)=>{const on=Math.floor(f/14)%4===i;dpR(x,10,16+i*17,140,13,on?"#17283a":"#0e1c2c");dpT(x,z[0],14,19+i*17,z[2],6);
    dpR(x,60,20+i*17,80*z[1],5,z[2]);dpT(x,"D/P "+z[1],100,19+i*17,on?"#ffffff":TPAL.dim,5.5)})}},
 {t:"<b>Prescribe según el transporte</b>: rápido → ciclos cortos (DPA) e icodextrina en la permanencia larga. Lento → permanencias largas, más volumen. Repite el PET si cambia la UF.",
  dib:(x,f)=>{pFondo(x);pTit(x,"AJUSTE");dpBolsa(x,20,22,"ico",1);dpBolsa(x,36,22,"g15",1);dpT(x,"rápido:",14,46,TPAL.bad,6);dpT(x,"DPA + ICO",14,54,"#9fe8ff",6);
   dpBolsa(x,98,22,"g25",1);dpBolsa(x,114,22,"g25",1);dpT(x,"lento:",94,46,TPAL.ok,6);dpT(x,"más tiempo y L",86,54,"#9fe8ff",6);const b=Math.floor(f/8)%2;if(b)dpR(x,78,20,1,40,"#2b4a6b")}}];
const DP_L3=[
 {t:"<b>UF con glucosa</b>: el pico llega a las 2–4 h y luego se reabsorbe. A mayor concentración, más UF y más glucosa absorbida.",
  dib:(x,f)=>{pFondo(x);pTit(x,"UF · GLUCOSA");dpR(x,10,14,140,62,"#0a1a2c");const k=(f%50)/50;
   [["g15","#f5d33a"],["g25","#3cbf5a"],["g425","#e0393e"]].forEach(([s,c])=>dpCurva(x,10,16,140*k,56,t=>dpDwell(s,2,t,DP_PAV).uf,0,720*k,-400,1000,c,1.3));
   dpL(x,[[10,16+56*1000/1400],[150,16+56*1000/1400]],"#2b4a6b",.5);dpT(x,"0",4,52,TPAL.dim,5);dpT(x,"12 h",134,78,TPAL.dim,5);dpT(x,tN(720*k/60,1)+" h",70,78,"#ffffff",5)}},
 {t:"<b>Icodextrina</b>: UF lenta pero sostenida (12–16 h), sin pico ni reabsorción temprana. Por eso va en la permanencia larga: noche en DPCA, día en DPA.",
  dib:(x,f)=>{pFondo(x);pTit(x,"GLUCOSA vs ICODEXTRINA");dpR(x,10,14,140,62,"#0a1a2c");const k=(f%50)/50;
   dpCurva(x,10,16,140*k,56,t=>dpDwell("g25",2,t,DP_PAV).uf,0,900*k,-400,1000,"#3cbf5a",1.3);dpCurva(x,10,16,140*k,56,t=>dpDwell("ico",2,t,DP_PAV).uf,0,900*k,-400,1000,"#9b59d0",1.5);
   dpL(x,[[10,16+56*1000/1400],[150,16+56*1000/1400]],"#2b4a6b",.5);dpT(x,"ico",126,34,"#9b59d0",6);dpT(x,"2.5 %",122,54,"#3cbf5a",6);dpT(x,"15 h",134,78,TPAL.dim,5)}},
 {t:"<b>Precio de la glucosa</b>: 80–200 g absorbidos al día (300–800 kcal), hiperglucemia, dislipidemia y daño de membrana con bolsas hipertónicas. Ahorra glucosa: icodextrina, sal baja, diuréticos.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CARGA DE GLUCOSA");const n=Math.floor(f/10)%5;for(let i=0;i<4;i++)dpBolsa(x,14+i*16,22,i<2?"g15":i<3?"g25":"g425",1);
   for(let i=0;i<n*4;i++)dpR(x,90+(i%8)*7,64-Math.floor(i/8)*6,5,5,"#f5f5f5");dpT(x,"g/día ↑",94,24,TPAL.warn,6);dpT(x,"kcal, lípidos, membrana",14,74,TPAL.dim,5.5)}},
 {t:"<b>Glucómetros</b>: la icodextrina se vuelve maltosa. Los de GDH-PQQ la leen como glucosa y dan cifras falsamente altas: riesgo de hipoglucemia por insulina de más.",
  dib:(x,f)=>{pFondo(x);pTit(x,"MALTOSA ≠ GLUCOSA");dpR(x,30,22,40,48,"#2b4a6b");dpR(x,34,26,32,18,"#0f3d52");dpT(x,Math.floor(f/8)%2?"380":"???",38,30,TPAL.bad,9);
   dpT(x,"GDH-PQQ",34,50,"#d8f3ff",5.5);dpR(x,96,22,40,48,"#2b4a6b");dpR(x,100,26,32,18,"#0f3d52");dpT(x,"142",104,30,TPAL.ok,9);dpT(x,"laboratorio",98,50,"#d8f3ff",5.5)}}];
const DP_L4=[
 {t:"<b>Cribado de sodio</b>: en la primera hora con 4.25 % entra agua libre por acuaporinas; el sodio del dializado se diluye y cae (de 132 a ≈ 123 mmol/L).",
  dib:(x,f)=>{pFondo(x);pTit(x,"Na DEL DIALIZADO");dpR(x,10,14,140,62,"#0a1a2c");const k=(f%50)/50;
   dpCurva(x,10,16,140*k,56,t=>dpDwell("g425",2,t,DP_PAV).dna,0,360*k,118,140,"#ffd166",1.4);dpL(x,[[10+140/6,16],[10+140/6,72]],"#2b4a6b",.5);
   dpT(x,"1 h",22,72,TPAL.dim,5.5);dpT(x,"6 h",136,72,TPAL.dim,5.5);dpT(x,"dip",30,46,"#ffd166",6)}},
 {t:"Luego el sodio difunde desde la sangre y la curva sube. <b>Dip ≤ 5 mmol/L</b> a 1 h = baja conductancia osmótica: acuaporinas o fibrosis (ISPD 2021).",
  dib:(x,f)=>{pFondo(x);pTit(x,"DIP NORMAL vs BAJO");dpR(x,10,14,140,62,"#0a1a2c");
   dpCurva(x,10,16,140,56,t=>dpDwell("g425",2,t,DP_PAV).dna,0,360,118,140,"#ffd166",1.4);dpCurva(x,10,16,140,56,t=>dpDwell("g425",2,t,{dp:.65,aq:.55,reab:1,na:138}).dna,0,360,118,140,TPAL.bad,1.4);
   dpT(x,"normal",44,60,"#ffd166",5.5);dpT(x,"acuaporinas ↓",70,22,TPAL.bad,5.5);if(Math.floor(f/8)%2)dpR(x,10+140/6,16,.8,56,"#ffffff")}},
 {t:"<b>Consecuencia</b>: el agua libre sale sin sodio. Ciclos cortos de DPA quitan agua pero poco sodio: sed, hipertensión y edema. La icodextrina y las permanencias largas quitan más.",
  dib:(x,f)=>{pFondo(x);pTit(x,"Na REMOVIDO POR CICLO");const d=[[60,"g15"],[90,"g25"],[240,"g25"],[600,"ico"]];
   d.forEach(([t,s],i)=>{const r=dpDwell(s,2,t,DP_PAV),on=Math.floor(f/12)%4===i;dpR(x,12,16+i*16,136,12,on?"#17283a":"#0e1c2c");
    dpT(x,(s==="ico"?"ICO":DP_SOL[s].t)+" "+t+" min",15,19+i*16,DP_SOL[s].c,5.5);dpR(x,84,19+i*16,Math.max(1,r.na*.6),6,"#ffd166");dpT(x,tN(r.na,0),130,19+i*16,on?"#ffffff":TPAL.dim,5.5)})}}];
const DP_L5=[
 {t:"<b>Peritonitis</b>: dolor o efluente turbio. Cuenta células tras ≥ 2 h: > 100/µL con > 50 % PMN. Gram y cultivo en frascos de hemocultivo. No esperes el resultado.",
  dib:(x,f)=>{pFondo(x);pTit(x,"EFLUENTE TURBIO");dpDren(x,20,22,1,true);dpDren(x,40,22,1,false);dpT(x,"turbio",18,36,TPAL.warn,5.5);dpT(x,"claro",40,36,TPAL.ok,5.5);
   dpR(x,80,18,64,52,"#e8e2d0");for(let i=0;i<16;i++){const X=84+(i*13+f)%56,Y=22+(i*7)%44;dpR(x,X,Y,3,3,"#7a5ea8");dpR(x,X+1,Y+1,1,1,"#2a1a4a")}dpT(x,"PMN",104,72,"#d8f3ff",6)}},
 {t:"<b>Empírico</b> del centro, cubre gram + (cefazolina o vancomicina) y gram − (ceftazidima o aminoglucósido); cefepima sola es alternativa. Vía <b>intraperitoneal</b>, en la bolsa.",
  dib:(x,f)=>{pFondo(x);pTit(x,"ANTIBIÓTICO EN LA BOLSA");dpBolsa(x,30,20,"g15",1);dpR(x,50,26,20,3,"#d8d8d8");dpR(x,50,26,8,3,"#8fa7bd");dpR(x,70,27,6,1,"#d8d8d8");
   const p=(f%20)/20;dpR(x,36,38+p*10,2,2,"#4fd18b");dpL(x,[[36,40],[36,58],[110,58],[110,40]],"#9fe8ff",1);dpPersona(x,104,18,{abd:.8,turbio:true})}},
 {t:"<b>Desde la cavidad</b> el antibiótico llega alto al sitio de infección y se absorbe a la sangre (la vancomicina ≈ 90 % con peritoneo inflamado). Intermitente: una permanencia ≥ 6 h al día.",
  dib:(x,f)=>{dpPared(x,f,[[14, "p"], [31, "p"], [48, "p"], [65, "p"], [82, "p"], [99, "p"], [116, "p"], [133, "p"]],{inter:"#f0b8a8"});pTit(x,"ABSORCIÓN");for(let i=0;i<8;i++){const p=((f+i*5)%30)/30;pGota(x,14+i*17,66-p*44,"#4fd18b")}for(let i=0;i<3;i++)pAct(x,"macro","",30+i*50,44);pEti(x,"inflamado = más absorción",80,72,TPAL.warn,"#3a2a1c",{al:"c"});pRot(x,"linfáticos y poros: vuelve")}},
 {t:"<b>Antifúngico</b> siempre que haya antibióticos: nistatina o fluconazol. Si hay hongos en el efluente, <b>retira el catéter</b> de inmediato. Sin mejoría al día 5: refractaria, retiro.",
  dib:(x,f)=>{pFondo(x);pTit(x,"HONGOS Y DÍA 5");for(let i=0;i<6;i++){dpR(x,16+i*8,30+(i%2)*6,4,4,"#f5f5f5");dpR(x,19+i*8,28+(i%2)*6,2,2,"#f5f5f5")}dpT(x,"levaduras",14,46,TPAL.warn,6);
   for(let d=1;d<=5;d++){const on=Math.floor(f/8)%5>=d-1;dpR(x,80+(d-1)*14,30,11,11,on?(d===5?TPAL.bad:"#2b4a6b"):"#0e1c2c");dpT(x,"D"+d,82+(d-1)*14,33,"#d8f3ff",5)}dpT(x,"turbio al día 5 → retiro",76,48,TPAL.bad,5.5)}}];
const DP_L6=[
 {t:"<b>ISPD 2020</b>: prescripción dirigida a metas y decidida en conjunto. Calidad de vida, volumen, nutrición y síntomas pesan más que un Kt/V.",
  dib:(x,f)=>{pFondo(x);pTit(x,"DP DIRIGIDA A METAS");["síntomas","volumen","nutrición","vida diaria","Kt/V"].forEach((s,i)=>{const on=Math.floor(f/12)%5===i;dpR(x,14,16+i*14,132,11,on?"#17283a":"#0e1c2c");dpT(x,s,18,18+i*14,i===4?TPAL.dim:"#9fe8ff",6)})}},
 {t:"<b>Kt/V ≥ 1.7</b> ya no es meta rígida: subir dosis solo para alcanzarlo no mejora supervivencia. Si hay síntomas urémicos, sobrecarga o desnutrición, sí se aumenta.",
  dib:(x,f)=>{pFondo(x);pTit(x,"Kt/V");const g=pGraf(x,8,14,92,34,{});pMed(x,14,26,80,8,Math.min(1,((f%50)/50)*1.3),"#2f7de1");const X=14+80*1.7/2.6;pR(x,X,20,1,20,TPAL.warn);pTxt(x,"1.7",X,40,TPAL.warn,4.5,{al:"c"});pTxt(x,"referencia",54,16,TPAL.dim,4.5,{al:"c"});
   dpPersona(x,120,16,{abd:.6,edema:(f/20|0)%2?2:0});pTxt(x,"¿síntomas?",132,56,TPAL.amar,4.5,{al:"c"});
   ["uremia","volumen","nutrición"].forEach((t,i)=>pChip(x,t,4+i*38,62,36,(f/14|0)%3===i,TPAL.warn));pRot(x,"trata al paciente, no el número")}},
 {t:"<b>Incremental</b>: con función residual, empieza con menos (1–2 recambios o pocas noches de DPA) y sube cuando baje la orina. Resultados al menos iguales y menos carga.",
  dib:(x,f)=>{pFondo(x);pTit(x,"DP INCREMENTAL");const m=Math.floor(f/16)%4;pRinon(x,22,40,1);for(let i=0;i<4;i++){const on=i<1+m;pGota(x,34,58+((f+i*5)%8));}
   pOrina(x,14,60,"#f2d24a",.9-m*.2);pTxt(x,"orina",20,78,"#f2d24a",4.5,{al:"c"});pFlecha(x,40,46,58,46,TPAL.txt);
   for(let i=0;i<4;i++){const on=i<1+m;if(on)dpBolsa(x,64+i*16,22,"g15",1);else pR(x,64+i*16,22,12,17,"#22324a")}
   pTxt(x,(1+m)+" recambio"+(m?"s":"")+"/día",94,46,TPAL.ok,7,{al:"c"});dpCal(x,64,58,4,m,TPAL.azul,i=>"M"+(i*3+1));pTxt(x,"meses",112,72,TPAL.dim,4.5);pRot(x,"menos orina → más bolsas")}},
 {t:"<b>Protege la función residual</b>: evita nefrotóxicos, hipotensión y depleción de volumen; usa diuréticos de asa en dosis altas si orina. Mídela cada 3–6 meses.",
  dib:(x,f)=>{pFondo(x);pTit(x,"FUNCIÓN RESIDUAL");pRinon(x,80,36,1.4);const b=Math.floor(f/4)%6;pGota(x,86,58+b*2);pOrina(x,80,66,"#f2d24a",.6);
   [["AINE",TPAL.bad],["contraste",TPAL.bad],["hipotensión",TPAL.bad]].forEach(([t,c],i)=>{pEti(x,t,4,18+i*14,c,"#3a1018");pTxt(x,"✗",62,18+i*14,TPAL.bad,8)});
   pEti(x,"furosemida",104,24,TPAL.ok,"#123a22");pTxt(x,"✓",150,24,TPAL.ok,8);pEti(x,"cada 3–6 m",104,44,"#9fe8ff","#14304a");pReloj(x,150,64,(f/4|0)%12);pRot(x,"protege cada gota de orina")}},
 {t:"<b>Inicio urgente</b> (< 2 semanas tras el catéter): DPA en decúbito con 1–1.5 L, días secos y aumento gradual. Así bajan fugas y desplazamientos del catéter.",
  dib:(x,f)=>{pFondo(x);pTit(x,"INICIO URGENTE");dpCama(x,8,52,76);dpAcostado(x,12,52,.25+.1*Math.sin(f/8));dpBolsa(x,92,16,"g15",1-((f%40)/40));pTxt(x,"1–1.5 L",98,36,"#9fe8ff",4.5,{al:"c"});
   pTxt(x,"decúbito",44,70,"#9fe8ff",4.5,{al:"c"});dpCal(x,110,22,4,(f/12|0)%4,TPAL.ok,i=>""+(1+i*4));pTxt(x,"volumen ↑",130,36,TPAL.ok,4.5,{al:"c"});
   pChip(x,"días secos",110,48,46,(f/20|0)%2,TPAL.amar);pRot(x,"<2 semanas: poco volumen y acostado")}}];
const DP_L7=[
 {t:"<b>Catéter que no drena</b>: lo más común es el estreñimiento. Luego fibrina (heparina 500 U/L en la bolsa), migración (radiografía) o atrapamiento por epiplón (laparoscopia).",
  dib:(x,f)=>{pFondo(x);pTit(x,"DISFUNCIÓN DEL CATÉTER");dpR(x,40,16,80,60,"#1d3550");dpL(x,[[120,30],[90,40],[70,62],[60,66]],"#f4f4f4",1.5);
   for(let i=0;i<6;i++)dpR(x,48+i*10,24+(i%2)*6,7,5,"#6a4a2a");dpT(x,"heces",48,18,"#c9a27a",5.5);if(Math.floor(f/8)%2)dpR(x,58,64,6,4,"#e8e2d0")}},
 {t:"<b>Fugas y hernias</b>: edema de la pared o genital, peso que sube sin UF. Confirma con glucosa en el líquido o TC con contraste IP. Reposo peritoneal, DPA supina o reparación.",
  dib:(x,f)=>{pFondo(x);pTit(x,"FUGA / HERNIA");dpPersona(x,68,20,{abd:.9,hernia:true,edema:1});const p=(f%20)/20;pGota(x,88,50+p*8);
   pTxt(x,"edema genital",4,24,TPAL.warn,6);pTxt(x,"peso ↑ sin UF",4,40,TPAL.warn,6);pFlecha(x,56,30,66,44,TPAL.warn);
   pTxt(x,"glucosa en",100,20,"#9fe8ff",5);pTxt(x,"el líquido",100,27,"#9fe8ff",5);pTxt(x,"TC contraste IP",100,40,"#9fe8ff",5);pChip(x,"DPA supina",104,58,52,(f/16|0)%2,TPAL.ok);pRot(x,"confirma, reposa o repara")}},
 {t:"<b>Hidrotórax</b>: derrame, casi siempre derecho, al iniciar DP. Glucosa pleural mayor que la sérica o gammagrama. Suspende o baja volúmenes; repara o pasa a HD.",
  dib:(x,f)=>{pFondo(x);pTit(x,"HIDROTÓRAX");dpPersona(x,66,16,{abd:.8,hidro:true});const p=(f%24)/24;pGota(x,73,40-p*10);
   pTxt(x,"derrame derecho",4,22,"#9fe8ff",6);pTxt(x,"glucosa pleural",4,40,TPAL.amar,6);pTxt(x,"> sérica",4,50,TPAL.amar,6);
   pTxt(x,"diafragma",100,30,TPAL.dim,5);pChip(x,"baja volumen",100,50,56,(f/16|0)%2,TPAL.ok);pChip(x,"repara o HD",100,66,56,!((f/16|0)%2),TPAL.warn);pRot(x,"líquido que sube al tórax")}},
 {t:"<b>Hemoperitoneo</b>: a menudo menstruación u ovulación, benigno. Lavados rápidos y heparina si hay coágulos. Si hay inestabilidad o persiste, busca causa intraabdominal.",
  dib:(x,f)=>{pFondo(x);pTit(x,"HEMOPERITONEO");dpDren(x,20,24,.9,false);pR(x,21,27,11,7,"#d86a6a");pTxt(x,"rosado",26,40,"#ffb3b3",4.5,{al:"c"});
   dpCal(x,50,20,7,(f/6|0)%7,"#d86a6a",i=>""+(i+1));pTxt(x,"menstruación u ovulación",88,34,TPAL.dim,4.5,{al:"c"});
   pChip(x,"lavados",50,48,48,(f/14|0)%2,TPAL.ok);pChip(x,"heparina IP",102,48,54,!((f/14|0)%2),TPAL.amar);pEti(x,"inestable → busca causa",14,66,TPAL.bad,"#3a1018");pRot(x,"casi siempre benigno")}},
 {t:"<b>Hipopotasemia</b> (10–60 %): poca ingesta y pérdida por el dializado sin potasio. Se asocia a peritonitis y muerte: dieta, potasio oral y revisar nutrición (ISPD 2022).",
  dib:(x,f)=>{pFondo(x);pTit(x,"HIPOPOTASEMIA");const k=3.5-.6*((f%40)/40);pDato(x,6,16,44,"K⁺ sérico",tN(k,1),k<3?TPAL.bad:TPAL.warn);dpBolsa(x,62,18,"g15",1);pTxt(x,"0 K",68,40,TPAL.bad,4.5,{al:"c"});pFlecha(x,78,26,92,26,TPAL.bad);
   /* plátano */pO(x,120,26,14,5,PXO);pO(x,120,25,13,4,"#f2d24a");pO(x,120,22,12,3,"#1c2a3a");pR(x,106,23,3,3,"#6a4a20");pTxt(x,"KCl VO",120,36,TPAL.ok,4.5,{al:"c"});
   pEti(x,"peritonitis ↑",10,50,TPAL.bad,"#3a1018");pEti(x,"mortalidad ↑",86,50,TPAL.bad,"#3a1018");pEti(x,"revisa nutrición",44,66,TPAL.ok,"#123a22");pRot(x,"10–60 % la tienen")}},
 {t:"<b>Turbio sin infección</b>: eosinófilos (catéter nuevo, aire), calcioantagonistas dihidropiridínicos, quilo (linfoma, trauma), muestra de abdomen seco o neoplasia. Igual: cuenta, Gram y cultivo antes de descartarla.",
  dib:(x,f)=>{pFondo(x);pTit(x,"TURBIO ≠ SIEMPRE INFECCIÓN");dpDren(x,14,24,1,true);["eosinófilos","calcioantagonista","quilo","abdomen seco"].forEach((z,i)=>{const on=Math.floor(f/10)%4===i;dpR(x,40,16+i*15,112,12,on?"#17283a":"#0e1c2c");dpT(x,z,44,18+i*15,on?"#ffffff":"#9fe8ff",6)})}},
 {t:"<b>EPS</b>: el intestino queda envuelto en un capullo fibroso. Riesgo mayor con años en DP (2–3 % a 5 años), peritonitis graves y al suspender DP. Cirugía experta y nutrición.",
  dib:(x,f)=>{pFondo(x);pTit(x,"PERITONITIS ESCLEROSANTE");x.strokeStyle="#e8e2d0";x.lineWidth=3;x.beginPath();x.ellipse(80,50,40,22,0,0,7);x.stroke();
   for(let i=0;i<5;i++){x.strokeStyle="#d98a8a";x.lineWidth=3;x.beginPath();x.arc(60+i*10,50+((i+Math.floor(f/8))%2)*4,5,0,7);x.stroke()}}}];
const DP_L8=[
 {t:"<b>Orificio infectado</b> = secreción purulenta (ISPD 2023). Eritema sin pus puede ser infección temprana. Cultiva y da antibiótico oral contra S. aureus (y Pseudomonas si ya la tuvo).",
  dib:(x,f)=>{pFondo(x);pTit(x,"ORIFICIO DE SALIDA");dpR(x,20,30,120,30,"#e5b48f");dpR(x,70,40,20,10,"#c96a5a");dpR(x,78,42,4,6,"#f4f4f4");dpL(x,[[80,45],[140,30]],"#f4f4f4",2);
   if(Math.floor(f/8)%2)dpR(x,74,38,4,3,"#e8d66a");dpT(x,"pus",64,62,TPAL.warn,6)}},
 {t:"<b>Túnel</b>: eritema, dolor o induración sobre el trayecto, con o sin colección por ultrasonido. Con peritonitis por el mismo germen, retira el catéter; reinserción diferida.",
  dib:(x,f)=>{pFondo(x);pTit(x,"TÚNEL Y MANGUITOS");dpR(x,10,26,140,34,"#e5b48f");dpL(x,[[20,50],[140,34]],"#f4f4f4",2);dpR(x,56,42,8,5,"#c9a27a");dpR(x,108,36,8,5,"#c9a27a");
   dpT(x,"manguito superficial",40,62,TPAL.dim,5);const p=(f%30)/30;dpR(x,30+p*70,47-p*9,4,3,"#e05a5a")}},
 {t:"<b>Duración (ISPD 2023)</b>: orificio, 2 semanas; puede acortarse a 7–10 días si a la semana ya resolvió (2D). <b>Pseudomonas ≥ 3 semanas</b> (1C). <b>Túnel ≥ 3 semanas</b> (1D).",
  dib:(x,f)=>{pFondo(x);pTit(x,"¿CUÁNTO TIEMPO?");[["orificio","2 sem (7–10 d si resolvió)",14],["Pseudomonas","≥ 3 semanas",21],["túnel","≥ 3 semanas",21]].forEach((z,i)=>{const k=Math.min(1,((f%40)/30));
   dpR(x,10,18+i*22,140,18,"#0e1c2c");dpT(x,z[0],14,20+i*22,"#9fe8ff",6);dpR(x,14,29+i*22,Math.max(1,(z[2]/21)*120*k),4,i?TPAL.warn:TPAL.ok);dpT(x,z[1],70,20+i*22,"#d8f3ff",5.5)})}},
 {t:"<b>Refractaria</b>: sin respuesta tras 2 semanas (3 con Pseudomonas) de antibiótico y curación intensificada. Opciones: rasurar o quitar el manguito externo, reubicar el orificio o retiro con reinserción simultánea.",
  dib:(x,f)=>{pFondo(x);pTit(x,"SI NO CEDE");["antibiótico","reevaluar","rasurar manguito","reubicar orificio","retiro"].forEach((s,i)=>{const on=Math.floor(f/12)%5===i;dpR(x,14,16+i*14,132,11,on?"#17283a":"#0e1c2c");dpT(x,(i+1)+". "+s,18,18+i*14,on?"#ffffff":"#9fe8ff",6)})}}];
const DP_L9=[
 {t:"<b>DPA</b>: la cicladora llena, espera y drena de noche. El <b>último llenado</b> deja líquido de día (día húmedo); sin él, el día queda seco y baja la depuración.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CICLADORA");dpCicladora(x,12,34,"CICLO "+(1+Math.floor(f/20)%5)+"/5",["LLENADO","PERMANENCIA","DRENAJE"][Math.floor(f/7)%3],"g15",f*110);
   dpPersona(x,110,22,{abd:[.3,1,.5][Math.floor(f/7)%3]});dpL(x,[[58,50],[116,50]],"#9fe8ff",1)}},
 {t:"<b>Tidal</b>: deja una reserva y drena solo una parte en cada ciclo. Sirve para el dolor al final del drenaje o alarmas de drenaje lento; no aumenta la depuración.",
  dib:(x,f)=>{pFondo(x);pTit(x,"TIDAL 75 %");dpR(x,50,20,60,50,"#1d3550");const p=(f%30)/30,lv=p<.5?.25+.75*p*2:1-.75*(p-.5)*2;dpR(x,52,22+46*(1-lv),56,46*lv,"#7fd3f0");
   dpL(x,[[50,22+46*.75],[110,22+46*.75]],TPAL.warn,1);dpT(x,"reserva 25 %",116,56,TPAL.warn,5.5)}},
 {t:"<b>Ciclos cortos</b> ganan UF en rápidos, pero ojo: más tiempo muerto de llenado/drenaje y menos sodio removido. Ajusta permanencia, volumen y el día húmedo juntos.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CICLOS: CORTO vs LARGO");for(let i=0;i<8;i++)dpR(x,14+i*16,26,12,10,i%2?"#2b4a6b":"#3cbf5a");for(let i=0;i<4;i++)dpR(x,14+i*32,50,28,10,i%2?"#2b4a6b":"#3cbf5a");
   dpT(x,"8 × 45 min: poco Na",14,38,TPAL.warn,5.5);dpT(x,"4 × 100 min",14,62,TPAL.ok,5.5)}}];
// lista animada de pasos (resalta uno a la vez)
/* cama de hospital (vista lateral) */
function dpCama(x,X,Y,W){pR(x,X,Y,W,6,PXO);pR(x,X+1,Y+1,W-2,4,"#e8eef4");pR(x,X+1,Y+4,W-2,1,"#b8c4d0");pR(x,X+2,Y+6,2,8,PXO);pR(x,X+W-4,Y+6,2,8,PXO);pR(x,X,Y-6,3,6,PXO);pR(x,X+1,Y-5,1,5,"#9aa3ad")}
/* paciente acostado en la cama, con abdomen y nivel de dializado */
function dpAcostado(x,X,Y,abd){pR(x,X,Y-6,9,7,PXO);pR(x,X+1,Y-5,7,5,"#e5b48f");pR(x,X+1,Y-5,2,5,"#3a2a1c");pR(x,X+9,Y-7,34,8,PXO);pR(x,X+10,Y-6,32,6,"#2f7de1");
 pR(x,X+18,Y-11,14,6,PXO);pR(x,X+19,Y-10,12,5,"#1d3550");const h=Math.round(4*tCl(abd==null?.5:abd,0,1));pR(x,X+19,Y-5-h,12,h,"#7fd3f0");pR(x,X+31,Y-8,6,1,"#f4f4f4")}
/* calendario: n casillas con días; marca hasta "hoy" */
function dpCal(x,X,Y,n,hoy,c,lab){for(let i=0;i<n;i++){const on=i<=hoy;pPanel(x,X+i*11,Y,10,10,on?(c||TPAL.ok):"#22324a");if(lab)pTxt(x,lab(i),X+i*11+5,Y+2,on?PXO:TPAL.dim,4.5,{al:"c",ol:false})}}
/* tubo de muestra */
function dpTubo(x,X,Y,c,lleno){pR(x,X-1,Y-1,6,16,PXO);pR(x,X,Y,4,14,"#e8f0f8");pR(x,X,Y+14-Math.round(10*(lleno==null?1:lleno)),4,Math.round(10*(lleno==null?1:lleno)),c);pR(x,X-1,Y-3,6,3,TPAL.rojo)}
function dpLista(x,f,tit,items,c){pFondo(x);pTit(x,tit);const n=items.length,h=Math.min(15,74/n);items.forEach((s,i)=>{const on=Math.floor(f/12)%n===i,Y=Math.round(13+i*h);pPanel(x,4,Y,152,Math.round(h)-1,on?"#22406a":"#16283f");pBola(x,10,Y+Math.round(h/2)-1,2,on?TPAL.amar:"#5a7a98");pTxt(x,s,16,Y+Math.round(h/2)-5,on?"#ffffff":(c||"#9fe8ff"),8,{max:136})})}
const DP_L10=[
 {t:"<b>PET paso a paso (1)</b>: la noche previa, permanencia de 8–12 h con su solución habitual. Drena sentado ≥ 20 min y anota el volumen.",
  dib:(x,f)=>{dpLista(x,f,"PET · PREPARACIÓN",["noche: 8–12 h","drenaje sentado ≥ 20 min","anota volumen","avisa al laboratorio"])}},
 {t:"<b>(2)</b> Infunde 2 L de 4.25 % (o 2.5 %) en decúbito en 10 min, girando de lado cada 2 min. El reloj empieza al terminar la infusión.",
  dib:(x,f)=>{pFondo(x);pTit(x,"INFUSIÓN · 0 MIN");dpBolsa(x,24,18,f%40<20?"g425":"g25",1-Math.min(1,(f%40)/40));dpR(x,60,54,70,8,"#d9dee4");dpPersona(x,84,26,{abd:Math.min(1,(f%40)/40)});dpT(x,"2 L en 10 min",20,64,"#9fe8ff",6)}},
 {t:"<b>(3)</b> Muestras de dializado a 0, 60 (sodio, si es 4.25 %), 120 y 240 min: drena 200 mL, toma 10 y reinfunde el resto. Sangre a 120 min: creatinina, glucosa, sodio.",
  dib:(x,f)=>{pFondo(x);pTit(x,"MUESTRAS");const on=Math.floor(f/10)%4;pR(x,10,50,140,2,"#5a7a98");[0,60,120,240].forEach((m,i)=>{const X=16+i*40;pR(x,X+1,46,1,8,"#5a7a98");pTxt(x,m+"'",X+2,56,i===on?"#ffffff":"#9fe8ff",7,{al:"c"});
    dpTubo(x,X,22,"#f6eeb0",i===on?1:.7);pTxt(x,i===1?"+Na":"D",X+2,40,TPAL.dim,4.5,{al:"c"});if(i===2){dpTubo(x,X+10,22,"#c03040",1);pTxt(x,"sangre",X+12,66,"#ffb3b3",4.5,{al:"c"})}});
   pReloj(x,148,22,on*3);pRot(x,"drena 200, toma 10, reinfunde")}},
 {t:"<b>(4)</b> A las 4 h drena sentado ≥ 20 min y <b>pesa</b> la bolsa: el sobrellenado de fábrica y el purgado alteran la UF. Si usan Jaffé, el laboratorio corrige la creatinina por glucosa.",
  dib:(x,f)=>{pFondo(x);pTit(x,"DRENAJE · 4 H");const k=Math.min(1,(f%40)/30);dpPersona(x,14,18,{abd:1-k});pTxt(x,"sentado",26,60,TPAL.dim,4.5,{al:"c"});pFlecha(x,40,44,54,50,"#7fd3f0");
   dpDren(x,58,42,k,false);pR(x,54,54,22,4,PXO);pR(x,55,55,20,2,"#9aa3ad");pDato(x,86,30,58,"peso de la bolsa",tN(2000+k*450,0)+" g","#9fe8ff");
   pReloj(x,66,24,(f/3|0)%12);pTxt(x,"≥20 min",80,22,TPAL.amar,4.5);pEti(x,"no confíes en la etiqueta",20,66,TPAL.warn,"#3a2a10");pRot(x,"pesa: la UF real")}},
 {t:"<b>Cuándo</b>: ≥ 4–6 semanas tras el catéter, ≥ 4 semanas lejos de una peritonitis, y de nuevo si cambia la UF o la clínica. Interprétalo en la calculadora «PET y falla de UF».",
  dib:(x,f)=>{dpLista(x,f,"CUÁNDO HACERLO",["basal: 4–6 sem del catéter","lejos de peritonitis","si cae la UF","si cambia la clínica"])}}];
const DP_L11=[
 {t:"<b>Diabetes en DP</b>: cada bolsa hipertónica sube la glucemia. Ajusta insulina los días con 4.25 % y prefiere icodextrina en la permanencia larga para ahorrar glucosa.",
  dib:(x,f)=>{pFondo(x);pTit(x,"GLUCOSA E INSULINA");dpBolsa(x,18,22,"g425",1);dpBolsa(x,34,22,"ico",1);const g=140+80*Math.max(0,Math.sin(f/8));dpT(x,tN(g,0)+" mg/dL",70,26,g>190?TPAL.warn:TPAL.ok,9);dpT(x,"4.25 % ↑   ICO ≈",14,50,"#d8f3ff",6)}},
 {t:"<b>Icodextrina y glucómetros</b>: la maltosa engaña a las tiras GDH-PQQ (cifras falsamente altas) hasta 2 semanas tras suspenderla. Usa glucómetro compatible o laboratorio; avisa en urgencias.",
  dib:(x,f)=>{pFondo(x);pTit(x,"MALTOSA ≠ GLUCOSA");dpR(x,24,22,44,46,"#2b4a6b");dpR(x,28,26,36,18,"#0f3d52");dpT(x,Math.floor(f/8)%2?"380":"???",32,30,TPAL.bad,9);dpT(x,"GDH-PQQ",28,50,"#d8f3ff",5.5);
   dpR(x,96,22,44,46,"#2b4a6b");dpR(x,100,26,36,18,"#0f3d52");dpT(x,"142",106,30,TPAL.ok,9);dpT(x,"laboratorio",98,50,"#d8f3ff",5.5)}},
 {t:"<b>Otros efectos de la icodextrina</b>: amilasa falsamente baja (la pancreatitis se puede pasar por alto), exantema y, rara vez, peritonitis estéril. Contraindicada con alergia al almidón o glucogenosis.",
  dib:(x,f)=>{dpLista(x,f,"ICODEXTRINA: OJO CON",["amilasa falsamente baja","exantema","peritonitis estéril (rara)","alergia al almidón"],"#c9a6ec")}}];
const DP_L12=[
 {t:"<b>DP en LRA (ISPD 2020)</b>: opción válida en todo entorno, sobre todo donde falta HD. Catéter flexible tunelizado si se puede; el rígido solo como recurso.",
  dib:(x,f)=>{pFondo(x);pTit(x,"DP EN LESIÓN RENAL AGUDA");dpCama(x,8,56,80);dpAcostado(x,12,56,.6+.3*Math.sin(f/6));dpBolsa(x,96,16,"g25",1-((f%40)/40));pDash(x,102,36,46,44,"#9fe8ff");
   pEti(x,"UCI",120,20,"#9fe8ff","#14304a");pEti(x,"sin HD",116,40,TPAL.amar,"#3a2a10");pEti(x,"catéter tunelizado",8,66,TPAL.ok,"#123a22");pRot(x,"válida en todo entorno (ISPD 2020)")}},
 {t:"<b>Dosis</b>: Kt/V semanal de 3.5 equivale a HD diaria en el crítico; más no mejora. En la mayoría basta 2.2, que mostró resultados equivalentes (ISPD 2020, 1B).",
  dib:(x,f)=>{pFondo(x);pTit(x,"Kt/V SEMANAL");const k=Math.min(1,(f%50)/40);pMed(x,14,32,132,10,k,"#2f7de1");[[2.2,TPAL.ok,"suficiente"],[3.5,TPAL.warn,"= HD diaria"]].forEach(([z,c,t],i)=>{const X=14+132*z/4.5;pR(x,X,26,1,22,c);pTxt(x,tN(z,1),X,18,c,7,{al:"c"});pTxt(x,t,X,46+i*8,c,5,{al:"c"})});
   pDato(x,40,60,80,"subir más la dosis","no mejora",TPAL.bad);pRot(x,"en LRA basta 2.2")}},
 {t:"<b>Cómo</b>: ciclos de 1–2 h con 1–2 L (manual o cicladora), ajusta glucosa por UF. Vigila hiperglucemia, hipopotasemia (agrega K a la bolsa), sodio y pérdida de proteínas.",
  dib:(x,f)=>{dpLista(x,f,"VIGILA",["glucosa capilar","K: agrégalo si baja","Na y volumen","proteínas y nutrición"])}}];
const DP_L13=[
 {t:"<b>Pérdida de proteínas</b>: 5–15 g/día por el dializado (más en peritonitis). Con poca ingesta aparece hipoalbuminemia, que predice muerte y sobrecarga.",
  dib:(x,f)=>{dpPared(x,f,[[40,"p"],[80,"p"],[122,"g"]]);pTit(x,"PROTEÍNAS AL DIALIZADO");for(let i=0;i<3;i++){const p=((f+i*10)%30)/30;pAct(x,"alb","",122,20+p*44)}for(let i=0;i<4;i++)pAct(x,"alb","",20+i*18,22);pEti(x,"poro grande",122,64,"#f08a24","#1c2a44",{al:"r"});pDato(x,4,56,60,"pérdida","5-15 g/día",TPAL.warn);pRot(x,"albúmina por el poro grande")}},
 {t:"<b>Metas (KDOQI 2020)</b>: proteínas 1.0–1.2 g/kg/día y 25–35 kcal/kg contando la glucosa del dializado. Mide nPNA, albúmina y valoración global subjetiva.",
  dib:(x,f)=>{dpLista(x,f,"NUTRICIÓN EN DP",["proteína 1.0–1.2 g/kg/d","25–35 kcal/kg (con glucosa)","nPNA y albúmina","valoración global subjetiva"])}},
 {t:"<b>Si la albúmina cae</b>: descarta inflamación y peritonitis, corrige acidosis, sube proteína oral; una bolsa de aminoácidos al día (Nutrineal) puede ayudar si está disponible.",
  dib:(x,f)=>{pFondo(x);pTit(x,"ALBÚMINA BAJA");const a=3.6-.8*((f%40)/40);pDato(x,4,16,48,"albúmina",tN(a,1)+" g/dL",a<3.2?TPAL.bad:TPAL.warn);pAct(x,"alb","",72,28,1);
   dpBolsa(x,120,16,"g15",1);pR(x,121,19,10,4,"#f08a24");pTxt(x,"aminoácidos",126,38,"#f08a24",4.5,{al:"c"});
   ["inflamación","peritonitis","acidosis","proteína oral"].forEach((t,i)=>pChip(x,t,4+(i%2)*78,46+(i>>1)*14,74,(f/12|0)%4===i,i<3?TPAL.warn:TPAL.ok));pRot(x,"busca la causa antes de suplementar")}}];
const DP_L14=[
 {t:"<b>Prevención (ISPD 2022/2023)</b>: entrenamiento y reentrenamiento, lavado de manos y antibiótico tópico diario en el orificio (mupirocina o gentamicina; en 2023 bajó a sugerencia).",
  dib:(x,f)=>{dpLista(x,f,"PREVENIR PERITONITIS",["entrenar y reentrenar","manos y cubrebocas","tópico en el orificio","mascotas fuera del cuarto"])}},
 {t:"<b>Contaminación</b>: seca (sistema cerrado) → cambia la línea; húmeda (se infundió o quedó abierta) → cambia la línea, cultiva y da antibiótico profiláctico (≈2 días).",
  dib:(x,f)=>{pFondo(x);pTit(x,"CONTAMINACIÓN");dpBolsa(x,20,20,"g15",1);dpL(x,[[26,40],[26,56],[80,56]],"#9fe8ff",1);if(Math.floor(f/6)%2)dpR(x,50,54,4,4,TPAL.bad);dpT(x,"seca: línea nueva",70,26,TPAL.ok,5.5);dpT(x,"húmeda: + antibiótico",70,40,TPAL.warn,5.5)}},
 {t:"<b>Procedimientos</b>: antes de colonoscopia (2C) o procedimiento ginecológico invasivo (2D), profilaxis antibiótica y abdomen vacío. Evita bloqueadores H2 innecesarios y corrige la hipopotasemia.",
  dib:(x,f)=>{dpLista(x,f,"ANTES DE PROCEDIMIENTOS",["drena el abdomen","colonoscopia: profilaxis","ginecológico invasivo: profilaxis","K normal, sin anti-H2 extra"])}}];
const DP_L15=[
 {t:"<b>Hernias</b>: repara con malla. Después, DPA en decúbito con volúmenes bajos (o días secos/HD breve) y sube en 2–4 semanas. Evita grandes volúmenes de pie.",
  dib:(x,f)=>{pFondo(x);pTit(x,"HERNIA: REPARAR");const h=Math.floor(f/16)%2===0;dpPersona(x,20,18,{abd:.4,hernia:h});pEti(x,h?"hernia":"malla",54,40,h?TPAL.warn:TPAL.ok,h?"#3a2a10":"#123a22");
   if(!h)pTrama(x,34,43,8,6,"#e8e8e8");dpCal(x,86,22,4,(f/10|0)%4,TPAL.ok,i=>"S"+(i+1));pTxt(x,"semanas",108,36,TPAL.dim,4.5,{al:"c"});
   [0,1,2,3].forEach(i=>pR(x,88+i*11,62-(4+i*4),8,4+i*4,"#7fd3f0"));pTxt(x,"volumen",108,64,"#9fe8ff",4.5,{al:"c"});pRot(x,"después: decúbito y volumen bajo")}},
 {t:"<b>Cirugía abdominal</b>: drena antes; tras cirugía mayor o de colon, suele pausarse la DP (HD puente) hasta que cierre la pared. Laparoscopia limpia: reinicio temprano con volúmenes bajos.",
  dib:(x,f)=>{dpLista(x,f,"CIRUGÍA Y DP",["drena antes","mayor/colon: HD puente","laparoscopia: volumen bajo","sube según tolerancia"])}},
 {t:"<b>Trasplante</b>: la DP previa no lo empeora. Drena antes de la cirugía; el catéter suele retirarse cuando el injerto funciona estable (semanas). Si el injerto falla, puede volver a DP.",
  dib:(x,f)=>{pFondo(x);pTit(x,"DP Y TRASPLANTE");pRinon(x,40,42,1.3,"#c86a6a");pTxt(x,"injerto",40,64,"#d8f3ff",4.5,{al:"c"});const b=Math.floor(f/6)%2;pGota(x,48,62+b*2);
   pEti(x,"drena antes",76,18,"#9fe8ff","#14304a");pEti(x,"retira en semanas",76,34,TPAL.ok,"#123a22");pEti(x,"si falla: DP otra vez",76,50,TPAL.amar,"#3a2a10");
   dpBolsa(x,10,18,"g15",(f/30|0)%2?0:1);pRot(x,"la DP previa no lo empeora")}}];
const DP_FUENTES=[
 {t:"<b>Base</b>: Comprehensive Clinical Nephrology 7.ª ed., caps. 101 (principios, PET, adecuación) y 102 (complicaciones); Applied Peritoneal Dialysis (Rastogi, Lerma, Bargman); Handbook of Dialysis 6.ª ed.",
  dib:(x,f)=>{pFondo(x);pTit(x,"FUENTES");for(let i=0;i<3;i++)dpR(x,30+i*36,24,28,40,["#2f7de1","#e0393e","#3cbf5a"][i]);dpT(x,"libros",64,70,TPAL.dim,6)}},
 {t:"<b>ISPD</b>: prescripción dirigida a metas 2020 (PDI 40:244) · peritonitis 2022 (PDI 42:110) · infecciones del catéter 2023 (PDI 43:201) · disfunción de membrana 2021 (PDI 41:352).",
  dib:(x,f)=>{pFondo(x);pTit(x,"GUÍAS ISPD");["2020 metas","2021 membrana","2022 peritonitis","2023 catéter"].forEach((s,i)=>{dpR(x,14,16+i*15,132,12,"#0e1c2c");dpT(x,s,18,18+i*15,"#9fe8ff",6)})}},
 {t:"<b>También</b>: ISPD acceso peritoneal 2019 (PDI 39:414), DP en LRA 2020 (PDI 41:15), posición sobre EPS 2017 y KDOQI nutrición 2020. El modelo de UF es didáctico; confirma con PET y 24 h.",
  dib:(x,f)=>{pFondo(x);pTit(x,"Y MÁS");dpBolsa(x,40,24,"g15",1);dpBolsa(x,56,24,"g25",1);dpBolsa(x,72,24,"g425",1);dpBolsa(x,88,24,"ico",1);dpT(x,"sin logotipos",50,58,TPAL.dim,6)}},
 {t:"<b>Soluciones</b>: insertos FDA de Dianeal PD-2/Low Calcium (2023) y Extraneal; SmPC de Physioneal y Nutrineal (Baxter/HPRA); SmPC de balance y CAPD/DPCA de Fresenius (Medsafe, HPRA, AEMPS).",
  dib:(x,f)=>{dpLista(x,f,"INSERTOS",["Dianeal / Extraneal","Physioneal / Nutrineal","stay•safe / balance"])}}];

/* ---------- 7. CASOS ---------- */
// monitor: lo que mide el simulador con la prescripción actual del caso + datos clínicos que el caso agregue.
// rx:false = aún no hay prescripción de DP: el monitor no muestra UF ni Kt/V hasta que una decisión la crea (no adelanta el resultado).
function dpMon(st){const m=[];if(st.rx!==false){const R=dpSim(st);
  m.push(["UF peritoneal",dpSig(R.uf)+" mL/d",R.uf<0?"bad":R.liq<1000?"warn":"ok"],["Kt/V semanal",tN(R.ktv,2),dpNivKtv(R.ktv)],["Glucosa abs.",tN(R.glu,0)+" g/d",dpNivGlu(R.glu)],["Na removido",tN(R.na,0)+" mmol/d",R.na<60?"warn":"ok"])}
 if(st.diu!=null)m.push(["Diuresis",tN(st.diu,0)+" mL/d",st.diu<100?"warn":"ok"]);
 if(st.edema!=null)m.push(["Edema",["no","+","++","+++"][tCl(st.edema,0,3)],st.edema>=2?"bad":st.edema?"warn":"ok"]);
 if(st.efl!=null)m.push(["Leucos efluente",tN(st.efl,0)+"/µL",st.efl>100?"bad":"ok"]);
 if(st.cult)m.push(["Cultivo",st.cult,/pend/.test(st.cult)?"warn":/neg|estéril/.test(st.cult)?"ok":"bad"]);
 if(st.cat)m.push(["Catéter",st.cat,/retir|purul|túnel/.test(st.cat)?"bad":/funciona|sano/.test(st.cat)?"ok":"warn"]);
 (st.x||[]).forEach(z=>m.push(z));return m}
// escena del caso: bolsas de la prescripción (o cicladora), paciente con edema/turbio/derrame, catéter
function dpCasoCv(x,st){dpLinAct="bax";dpEsc(x);dpR(x,0,0,160,96,TPAL.scr);dpR(x,0,0,160,8,"#0b2338");const t=Date.now();
 dpT(x,(st.hd?"HEMODIÁLISIS PUENTE":st.mod==="dpa"?"DPA · cicladora":"DPCA · bolsas")+(st.etq?" · "+st.etq:""),3,1.6,"#9fe8ff",4.5);
 if(st.rx!==false&&!st.hd){const R=dpSim(st);if(st.mod==="dpa")dpCicladora(x,6,40,"CICLOS "+R.dw.filter(d=>d.f.startsWith("ciclo")).length,dpH(R.tc)+" h",st.sola||"g15",t);
  else R.dw.slice(0,6).forEach((d,i)=>dpBolsa(x,4+i*15,14,d.sol,1));
  {const Y=st.mod==="dpa"?12:40;[["UF/día",dpSig(R.uf),R.uf<0?TPAL.bad:R.uf<400?TPAL.warn:TPAL.ok],["Kt/V",tN(R.ktv,2),R.ktv>=1.7?TPAL.ok:TPAL.warn],["orina",tN(dpNum(st.diu,0),0),dpNum(st.diu,0)<100?TPAL.bad:"#f2d24a"]].forEach(([l,v,c],i)=>pDato(x,4+i*31,Y,30,l,v,c))}
 let X=4;const y0=82;dpL(x,[[4,y0],[96,y0]],"#2b4a6b",.5);R.dw.forEach(d=>{const w=Math.max(2,92*d.t/1440),h=tCl(d.d.uf/50,-9,9);dpR(x,X,y0+.5,w-.5,2,DP_SOL[d.sol].c);dpR(x,X+w*.25,h>=0?y0-h:y0+2.5,Math.max(1,w*.5),Math.abs(h),h>=0?TPAL.ok:TPAL.bad);X+=w})}
 else if(st.hd){dpR(x,10,20,30,46,"#d9dee4");dpR(x,14,24,22,12,"#0f3d52");dpT(x,"HD",20,27,"#9fe8ff",6);dpL(x,[[40,40],[110,40]],TPAL.rojo,1.5)}
 dpPersona(x,116,16,{abd:st.hd||st.cat==="retirado"?0:.8,edema:st.edema||0,turbio:st.efl>100,hidro:st.hidro,hernia:st.hernia,cat:st.cat!=="retirado",orificio:/purul|túnel/.test(st.cat||"")});
 if(st.efl!=null)dpDren(x,100,58,1,st.efl>100);
 const et=[];if(st.edema)et.push("edema "+["","+","++","+++"][tCl(st.edema,0,3)]);if(st.efl>100)et.push("turbio");if(st.hidro)et.push("derrame");if(st.hernia)et.push("hernia");if(st.cat==="retirado")et.push("sin catéter");
 et.forEach((s,i)=>dpT(x,s,104,58-(et.length-1-i)*6+(st.efl!=null?-12:0),/turbio|derrame|hernia|edema \+\+/.test(s)?TPAL.bad:TPAL.warn,4.3));
 if(st.eps){x.strokeStyle="#e8e2d0";x.lineWidth=1.5;x.beginPath();x.ellipse(127,40,8,5,0,0,7);x.stroke()}
 x.setTransform(1,0,0,1,0,0)}
const dpB=o=>Object.assign({sexo:"H",edad:55,talla:168,peso:70,tr:"pa",mem:"normal",kru:2,krcr:3.5,diu:800,na:138,mod:"dpca",n:3,sold:"g15",n425:0,vol:2,noc:"g25",voln:2,tnoc:9,
 vtot:10,cic:5,perm:90,tidal:100,sola:"g15",ult:"ico",vult:2},o||{});
const dpFin=st=>{const R=dpSim(st);return st.rx===false||st.hd?"El paciente quedó fuera de DP por ahora; la meta fue resolver la complicación y proteger la membrana.":"Prescripción final: UF "+dpSig(R.uf)+" mL/d, Kt/V "+tN(R.ktv,2)+", glucosa "+tN(R.glu,0)+" g/d, Na "+tN(R.na,0)+" mmol/d. Ensaya variantes en el simulador."};
const DP_CASOS=[
{id:"dp_c1",titulo:"Inicio con función residual",
 intro:'Hombre de 58 años, ERC 5 por nefroesclerosis, eTFG 7, orina 1.2 L/día y Kru 4 mL/min. Quiere seguir trabajando. Catéter listo hace 3 semanas.',
 st:dpB({kru:4,krcr:6,diu:1200,n:0,noc:"no",rx:false,edema:1,etq:"inicio"}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"¿Con qué prescripción empiezas?",
  op:[{t:"DPCA incremental: dos recambios diurnos de 2 L al 1.5 %, noche seca",pts:2,sig:"n2",ef:st=>{st.rx=undefined;st.n=2;st.sold="g15";st.noc="no";st.edema=0},
    fb:"Bien: con esa función residual el Kt/V total ronda 1.75 con poca glucosa. ISPD 2020: incremental, resultados comparables y menos carga."},
   {t:"DPCA completa: cuatro recambios de 2 L al 2.5 % desde el inicio",pts:1,sig:"n2",ef:st=>{st.rx=undefined;st.n=3;st.sold="g25";st.noc="g25";st.edema=0},
    fb:"Funciona, pero triplica la glucosa absorbida y el tiempo dedicado sin ganancia clara mientras orine bien."},
   {t:"Hemodiálisis por catéter venoso yugular hasta que la orina caiga del todo",pts:0,sig:"n2",ef:st=>{st.hd=true;st.rx=false;st.kru=2.5;st.diu=700},
    fb:"Pierde la ventaja de la DP: la HD acelera la pérdida de función residual y suma un catéter venoso."}]},
  n2:{t:st=>st.hd?"A los 6 meses decide pasar a DP. Orina 500 mL, Kru 1.5, náusea y edema leve. ¿Qué indicas?":"A los 6 meses: orina 500 mL, Kru 1.5 mL/min, náusea y edema leve. ¿Qué cambias?",
   pre:st=>{st.kru=1.5;st.krcr=2.5;st.diu=500;st.edema=1;if(st.hd){st.hd=false;st.rx=undefined;st.n=2;st.noc="no"}},
  op:[{t:"Agrego recambios hasta cuatro y furosemida oral a dosis alta",pts:2,sig:"fin",ef:st=>{st.n=3;st.sold="g15";st.noc="g25";st.diu=700;st.edema=0},
    fb:"Correcto: con síntomas y menos orina se escala la dosis; el diurético de asa mantiene la diuresis."},
   {t:"Sigo igual, porque el Kt/V total todavía queda cerca de la meta de 1.7",pts:0,sig:"fin",ef:st=>{st.edema=2},
    fb:"La náusea y el edema mandan: ISPD 2020 pide subir la dosis con síntomas aunque el número parezca suficiente."},
   {t:"Cambio todas sus bolsas a 4.25 % para sacar más líquido",pts:0,sig:"fin",ef:st=>{st.sold="g425";st.noc="g425";st.n=Math.max(1,st.n);st.edema=0},
    fb:"Saca líquido, pero la glucosa daña la membrana y la sobrecarga metabólica; además no mejora la depuración."}]}},
 fin:dpFin,ref:"ISPD prescripción 2020 (Brown, PDI 2020;40:244) · Blake, incremental PD (PDI 2020;40:320)"},
{id:"dp_c2",titulo:"Transportador rápido con sobrecarga",
 intro:'Mujer de 46 años, 2 años en DPCA (3 × 2 L 1.5 % + noche 2.5 %). Anúrica. Edema ++, TA 158/96. La bolsa de la noche sale con menos de lo que entró.',
 st:dpB({sexo:"M",edad:46,talla:158,peso:64,tr:"rapido",kru:0,krcr:0,diu:50,edema:2}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"PET: D/P creatinina 0.86. ¿Qué explica mejor la sobrecarga?",
  op:[{t:"Reabsorbe en la permanencia larga por transporte rápido",pts:2,sig:"n2",fb:"Exacto: el gradiente de glucosa se disipa en 2–3 h y luego reabsorbe por poros pequeños y linfáticos."},
   {t:"Come demasiada sal en casa y eso explica todo su edema",pts:1,sig:"n2",fb:"La sal suma, pero la UF negativa nocturna es de la membrana; corrige ambas."},
   {t:"El catéter drena lento y deja líquido dentro",pts:0,sig:"n2",fb:"El drenaje fue completo; el líquido 'faltante' se reabsorbió."}]},
  n2:{t:"¿Qué cambio haces?",
  op:[{t:"Icodextrina en la noche, sin tocar el resto",pts:2,sig:"fin",ef:st=>{st.noc="ico";st.edema=1},fb:"La icodextrina sostiene la UF en rápidos (1A) y mejora el volumen. Mira la UF nocturna en el monitor."},
   {t:"DPA con ciclos cortos y día húmedo con icodextrina",pts:2,sig:"fin",ef:st=>{st.mod="dpa";st.vtot=10;st.cic=5;st.perm=80;st.ult="ico";st.edema=1},fb:"También correcto: ciclos cortos aprovechan el pico de UF y la icodextrina cubre el día."},
   {t:"Todas las bolsas a 4.25 % y permanencias más largas",pts:0,sig:"fin",ef:st=>{st.sold="g425";st.noc="g425";st.n425=3;st.tnoc=11},fb:"Saca agua, pero a costa de ~250 g de glucosa al día: hiperglucemia, lípidos y daño de membrana. Hay opciones mejores."}]}},
 fin:dpFin,ref:"ISPD membrana 2021 (Morelle, PDI 2021;41:352) · CCN 7.ª ed. cap. 102"},
{id:"dp_c3",titulo:"Peritonitis por S. aureus",
 intro:'Hombre de 62 años en DPCA. Dolor abdominal y bolsa turbia desde la mañana. Orificio con pus. Efluente: 1800 leucocitos/µL, 85 % PMN.',
 st:dpB({efl:1800,cult:"pendiente",cat:"orificio purulento",edema:0}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"Son las 22 h en urgencias. ¿Qué haces?",
  op:[{t:"Cultivo y antibiótico IP contra gram + y gram − ya",pts:2,sig:"n2",ef:st=>{st.efl=900},fb:"Correcto: cada hora de retraso sube la falla. Cefazolina o vancomicina más ceftazidima o aminoglucósido."},
   {t:"Solo cultivo; antibiótico cuando llegue el resultado",pts:0,sig:"n2",ef:st=>{st.efl=2600},fb:"Error: cada hora de retraso se asocia a más falla del tratamiento. Si nadie puede aplicar IP, inicia IV ya."},
   {t:"Ciprofloxacino oral solo y alta a su casa",pts:0,sig:"n2",ef:st=>{st.efl=2000},fb:"La monoterapia con quinolona no se recomienda: resistencia y menor eficacia (ISPD 2022)."}]},
  n2:{t:"Cultivo: S. aureus meticilino-sensible, el mismo del orificio. Día 3, efluente aclarando. ¿Ajuste?",pre:st=>{st.cult="SAMS"},
  op:[{t:"Cefazolina IP 3 semanas, retiro el gram − y nistatina",pts:2,sig:"n3",ef:st=>{st.efl=120},fb:"Bien: S. aureus 3 semanas (2C), dirigido por sensibilidad y con profilaxis antifúngica (1B)."},
   {t:"Vancomicina 2 semanas y suspendo la nistatina",pts:0,sig:"n3",ef:st=>{st.efl=300},fb:"Duración corta para S. aureus y sin antifúngico: riesgo de recaída y de peritonitis fúngica."},
   {t:"Retiro hoy mismo el catéter, aunque el efluente ya aclara",pts:1,sig:"n3",ef:st=>{st.efl=150},fb:"Prematuro: está respondiendo. Pero vigila el túnel: si está infectado, el retiro sí se discute."}]},
  n3:{t:"Día 6: efluente 60/µL, pero el túnel duele y el ultrasonido muestra colección. ¿Qué haces?",pre:st=>{st.efl=60;st.cat="túnel infectado"},
  op:[{t:"Retiro el catéter; HD puente y reinserción diferida",pts:2,sig:"fin",ef:st=>{st.cat="retirado";st.hd=true;st.rx=false},fb:"Correcto: túnel con colección tras peritonitis por el mismo germen obliga a retirar. La reinserción diferida es la opción más conservadora."},
   {t:"Retiro y coloco otro catéter nuevo en el mismo acto quirúrgico",pts:2,sig:"fin",ef:st=>{st.cat="nuevo, funciona"},fb:"También válido: con efluente < 100/µL, ISPD acepta retiro y reinserción simultánea (nuevo trayecto) bajo antibiótico; evita la HD puente."},
   {t:"Sigo cefazolina seis semanas sin otra medida",pts:0,sig:"fin",ef:st=>{st.efl=400},fb:"Un túnel con colección rara vez cura solo con antibiótico; arriesgas recaída."}]}},
 fin:dpFin,ref:"ISPD peritonitis 2022 (Li, PDI 2022;42:110) · ISPD catéter 2023 (Chow, PDI 2023;43:201)"},
{id:"dp_c4",titulo:"Peritonitis por Pseudomonas",
 intro:'Mujer de 50 años en DPA. Tuvo infección del orificio por Pseudomonas hace 2 meses. Hoy, efluente turbio con 2400 leucocitos/µL.',
 st:dpB({sexo:"M",edad:50,talla:160,peso:62,mod:"dpa",efl:2400,cult:"P. aeruginosa",cat:"orificio sano",diu:300,kru:.8,krcr:1.5}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"Cultivo: P. aeruginosa sensible a ceftazidima, aminoglucósidos y ciprofloxacino. ¿Esquema?",
  op:[{t:"Dos antibióticos de mecanismo distinto, tres semanas",pts:2,sig:"n2",ef:st=>{st.efl=1500},fb:"Correcto (2C): por ejemplo ceftazidima IP más ciprofloxacino oral o aminoglucósido diario."},
   {t:"Ceftazidima IP sola durante dos semanas completas",pts:0,sig:"n2",ef:st=>{st.efl=1900},fb:"Pseudomonas recae con monoterapia y cursos cortos."},
   {t:"Ceftazidima con gentamicina continua por seis semanas",pts:0,sig:"n2",ef:st=>{st.efl=1600},fb:"Aminoglucósido continuo no se aconseja y los cursos largos dan ototoxicidad (1C)."}]},
  n2:{t:"Día 5: efluente sigue turbio, 900 leucocitos/µL. ¿Siguiente paso?",pre:st=>{st.efl=900},
  op:[{t:"Retiro el catéter, sigo antibióticos y paso a HD",pts:2,sig:"fin",ef:st=>{st.cat="retirado";st.hd=true;st.rx=false;st.efl=200},fb:"Refractaria por Pseudomonas: retiro temprano (2D) protege la membrana y la vida."},
   {t:"Agrego un tercer antibiótico para salvar el catéter",pts:0,sig:"fin",ef:st=>{st.efl=700},fb:"ISPD 2022 sugiere retirar, no agregar un tercer antibiótico (2D)."},
   {t:"Sigo igual y reviso otra vez al décimo día",pts:0,sig:"fin",ef:st=>{st.efl=800},fb:"Persistir más allá del día 5 sin descenso claro aumenta muerte y pérdida de membrana."}]}},
 fin:dpFin,ref:"ISPD peritonitis 2022 (Li, PDI 2022;42:110)"},
{id:"dp_c5",titulo:"Peritonitis fúngica",
 intro:'Hombre de 67 años, diabético, terminó hace 10 días 3 semanas de antibióticos por neumonía, sin antifúngico. Bolsa turbia; Gram: levaduras.',
 st:dpB({edad:67,efl:1400,cult:"levaduras",cat:"funciona",diu:400,kru:1,krcr:1.8}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"¿Qué haces?",
  op:[{t:"Retiro inmediato del catéter y antifúngico dos semanas o más",pts:2,sig:"n2",ef:st=>{st.cat="retirado";st.hd=true;st.rx=false;st.efl=150},fb:"Correcto (1C): retirar pronto baja la mortalidad. El antifúngico sigue ≥ 2 semanas tras el retiro."},
   {t:"Fluconazol IP y conservar el catéter, vigilando la respuesta cinco días",pts:0,sig:"n2",ef:st=>{st.efl=1600},fb:"Conservar el catéter en peritonitis fúngica eleva muerte y fracaso."},
   {t:"Anfotericina B IP por el catéter durante dos semanas",pts:0,sig:"n2",ef:st=>{st.efl=1500},fb:"La anfotericina IP irrita el peritoneo (peritonitis química) y no evita el retiro."}]},
  n2:{t:"¿Qué habría evitado este episodio?",
  op:[{t:"Nistatina o fluconazol cada vez que reciba antibióticos",pts:2,sig:"fin",fb:"Sí (1B): por cualquier indicación, no solo por peritonitis."},
   {t:"Mupirocina nasal cada semana en todos los pacientes en diálisis",pts:0,sig:"fin",fb:"La mupirocina apunta a S. aureus; no previene hongos."},
   {t:"Cambiar a icodextrina en todas las bolsas del día",pts:0,sig:"fin",fb:"La solución no se relaciona con la peritonitis fúngica."}]}},
 fin:dpFin,ref:"ISPD peritonitis 2022 (Li, PDI 2022;42:110)"},
{id:"dp_c6",titulo:"Falla de ultrafiltración",
 intro:'Hombre de 52 años, 8 años en DP, anúrico, con varias peritonitis. UF diaria 200 mL, edema ++. Usa ya dos bolsas de 4.25 %.',
 st:dpB({edad:52,tr:"pa",mem:"aqp",kru:0,krcr:0,diu:0,n425:2,edema:2}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"¿Cuál es tu primer paso?",
  op:[{t:"Descarto fuga, catéter mal colocado y estreñimiento",pts:2,sig:"n2",fb:"Bien: ISPD 2021 pide excluir causas mecánicas antes de culpar a la membrana."},
   {t:"Asumo transporte rápido y lo paso a DPA desde hoy mismo",pts:0,sig:"n2",fb:"Sin PET no sabes el tipo; además el PET de hace años no sirve."},
   {t:"Le agrego una tercera bolsa de 4.25 % al día",pts:0,sig:"n2",ef:st=>{st.n425=3},fb:"Más glucosa acelera el daño de membrana sin corregir la causa."}]},
  n2:{t:"Sin fugas. PET 4.25 %: UF 250 mL, D/P creatinina 0.70, dip de sodio 2 mmol/L. ¿Interpretación?",pre:st=>{st.x=[["PET","UF 250 · D/P 0.70","bad"],["Dip Na","2 mmol/L","bad"]]},
  op:[{t:"Baja conductancia osmótica: acuaporinas o fibrosis",pts:2,sig:"n3",fb:"Correcto: transporte casi promedio con dip ≤ 5 mmol/L. Tras 8 años y peritonitis, piensa en fibrosis."},
   {t:"Transporte rápido: el gradiente se disipa muy pronto",pts:0,sig:"n3",fb:"D/P 0.70 es promedio alto, no rápido; el dato clave es el dip casi nulo."},
   {t:"Reabsorción linfática alta con membrana sana",pts:0,sig:"n3",fb:"Con reabsorción aislada el dip se conserva; aquí falta el agua libre."}]},
  n3:{t:"¿Qué le propones?",
  op:[{t:"Planear HD o trasplante y hablar del riesgo de EPS",pts:2,sig:"fin",ef:st=>{st.hd=true;st.rx=false;st.edema=1},fb:"Sin función residual y con membrana dañada, la transferencia oportuna evita sobrecarga y EPS (ISPD 2021)."},
   {t:"Seguir con más 4.25 % hasta que aparezca obstrucción",pts:0,sig:"fin",ef:st=>{st.n425=3;st.edema=3},fb:"Prolonga la exposición a glucosa y aumenta el riesgo de EPS."},
   {t:"Icodextrina nocturna y revalorar en un año sin más",pts:1,sig:"fin",ef:st=>{st.noc="ico";st.edema=2},fb:"La icodextrina ayuda algo (usa poros pequeños), pero sin un plan de transferencia te quedas corto."}]}},
 fin:dpFin,ref:"ISPD membrana 2021 (Morelle, PDI 2021;41:352) · CCN 7.ª ed. cap. 102"},
{id:"dp_c7",titulo:"Hidrotórax",
 intro:'Mujer de 44 años, inició DPCA hace 2 semanas. Disnea progresiva; derrame pleural derecho grande. Sin insuficiencia cardiaca.',
 st:dpB({sexo:"M",edad:44,talla:156,peso:60,hidro:true,diu:900,kru:3,krcr:5,edema:0,x:[["SpO₂","90 %","bad"]]}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"¿Cómo confirmas la causa?",
  op:[{t:"Toracocentesis: glucosa pleural mucho mayor que la sérica",pts:2,sig:"n2",ef:st=>{st.x=[["Glucosa pleural","480 mg/dL","bad"]]},fb:"Así se confirma la fuga de dializado; el gammagrama con isótopo IP también sirve."},
   {t:"Diurético intravenoso y seguir la DP igual que antes",pts:0,sig:"n2",ef:st=>{st.x=[["SpO₂","88 %","bad"]]},fb:"El derrame es dializado; el diurético no lo quita mientras siga entrando."},
   {t:"Pleurodesis inmediata con talco, sin estudiar antes el líquido pleural",pts:0,sig:"n2",fb:"Primero confirma; hay otras causas de derrame en ERC."}]},
  n2:{t:"Confirmado. ¿Manejo inicial?",
  op:[{t:"Suspendo la DP o bajo a volúmenes pequeños en decúbito",pts:2,sig:"n3",ef:st=>{st.hidro=false;st.mod="dpa";st.vtot=6;st.cic=4;st.ult="no";st.x=[["SpO₂","96 %","ok"]]},fb:"Baja la presión que empuja el líquido por el diafragma; HD temporal si hace falta."},
   {t:"Subo el volumen de las bolsas para compensar la UF que se pierde",pts:0,sig:"n3",ef:st=>{st.vol=2.5;st.voln=2.5},fb:"Más volumen = más presión intraperitoneal y más fuga."},
   {t:"Agrego icodextrina en la noche y sigo igual de día",pts:0,sig:"n3",ef:st=>{st.noc="ico"},fb:"No cierra el defecto diafragmático."}]},
  n3:{t:"Al reiniciar volúmenes completos, el derrame vuelve. ¿Opciones?",
  op:[{t:"Reparación por toracoscopia o pleurodesis, o pasar a HD",pts:2,sig:"fin",ef:st=>{st.hd=true;st.rx=false},fb:"Hay reportes de éxito con reparación; si no es posible, la HD es lo más seguro (CCN cap. 102)."},
   {t:"Toracocentesis seriadas cada semana y seguir con la DP sin cambios",pts:0,sig:"fin",ef:st=>{st.hidro=true},fb:"Expone a neumotórax e infección y no resuelve la fuga."},
   {t:"Diálisis con cicladora de noche y volúmenes completos",pts:0,sig:"fin",ef:st=>{st.hidro=true},fb:"El decúbito ayuda solo con volúmenes bajos; con volumen completo recurre."}]}},
 fin:dpFin,ref:"CCN 7.ª ed. cap. 102 (hidrotórax) · Applied Peritoneal Dialysis"},
{id:"dp_c8",titulo:"Diabético con carga de glucosa",
 intro:'Hombre de 60 años, diabético, en DPCA con 2 bolsas de 4.25 % para controlar volumen. HbA1c 9.4 %, triglicéridos 380 mg/dL, orina 300 mL.',
 st:dpB({edad:60,peso:82,talla:172,sold:"g25",n425:2,noc:"g25",diu:300,kru:1,krcr:1.6,edema:1}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"¿Cómo bajas la glucosa sin perder UF?",
  op:[{t:"Icodextrina en la noche, menos sal y furosemida oral",pts:2,sig:"n2",ef:st=>{st.noc="ico";st.n425=0;st.sold="g25";st.diu=600;st.edema=1},fb:"Ahorra glucosa sin perder volumen: icodextrina, sal baja y diurético mientras haya orina."},
   {t:"Más insulina basal y conservar las dos bolsas diarias de 4.25 %",pts:1,sig:"n2",fb:"Trata la glucemia pero no la carga de glucosa sobre la membrana ni los lípidos."},
   {t:"Todas a 1.5 %, aunque se quede con edema",pts:0,sig:"n2",ef:st=>{st.n425=0;st.sold="g15";st.noc="g15";st.edema=3},fb:"Cambias un problema por otro: la sobrecarga mata más que la glucosa."}]},
  n2:{t:"Con icodextrina, su glucómetro marca 380 mg/dL sin síntomas. ¿Qué haces?",
  op:[{t:"Verifico con laboratorio o glucómetro sin GDH-PQQ",pts:2,sig:"fin",ef:st=>{st.x=[["Glucosa sérica","148 mg/dL","ok"]]},fb:"La maltosa da lecturas falsas altas en GDH-PQQ; corregir con insulina puede causar hipoglucemia grave."},
   {t:"Subo la insulina rápida según su esquema de escala",pts:0,sig:"fin",ef:st=>{st.x=[["Glucosa sérica","48 mg/dL","bad"]]},fb:"Hipoglucemia: el glucómetro leía maltosa."},
   {t:"Suspendo la icodextrina por hiperglucemia grave",pts:0,sig:"fin",ef:st=>{st.noc="g425";st.n425=1},fb:"La glucosa real era normal; perdiste la mejor herramienta para ahorrar glucosa."}]}},
 fin:dpFin,ref:"CCN 7.ª ed. caps. 101-102 · ISPD prescripción 2020"},
{id:"dp_c9",titulo:"Cambio a DPA",
 intro:'Hombre de 34 años en DPCA, trabaja de día y no puede hacer recambios en la oficina. Transporte promedio alto. Orina 300 mL.',
 st:dpB({edad:34,peso:74,talla:175,diu:300,kru:1,krcr:1.6,edema:0}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"¿Qué prescripción de DPA propones?",
  op:[{t:"Cinco ciclos de 2 L en 9 h y día húmedo con icodextrina",pts:2,sig:"n2",ef:st=>{st.mod="dpa";st.vtot=10;st.cic=5;st.perm=90;st.ult="ico"},fb:"Buen equilibrio: el día húmedo sostiene depuración y UF sin recambios en la oficina."},
   {t:"Cinco ciclos de 2 L en 9 h y dejar el día completamente seco",pts:1,sig:"n2",ef:st=>{st.mod="dpa";st.vtot=10;st.cic=5;st.perm=90;st.ult="no"},fb:"Cómodo, pero con poca orina el Kt/V y la UF caen: mira el monitor."},
   {t:"Quince ciclos de 30 minutos para depurar mucho más",pts:0,sig:"n2",ef:st=>{st.mod="dpa";st.vtot=20;st.cic=15;st.perm=10;st.ult="no"},fb:"Tiempo muerto de llenado/drenaje, más costo y muy poco sodio removido."}]},
  n2:{t:"A los 3 meses: TA 162/98, sed, edema +. UF nocturna buena pero sodio removido bajo. ¿Ajuste?",pre:st=>{st.edema=1;st.x=[["TA","162/98","bad"]]},
  op:[{t:"Menos sal y alargo las permanencias de la noche",pts:2,sig:"fin",ef:st=>{st.cic=4;st.perm=110;st.edema=0;st.x=[["TA","138/84","ok"]]},fb:"Permanencias más largas recuperan sodio tras el cribado; la sal es la otra mitad."},
   {t:"Más ciclos cortos para sacar más agua de noche",pts:0,sig:"fin",ef:st=>{st.cic=8;st.perm=40;st.x=[["TA","168/100","bad"]]},fb:"Más agua libre sin sodio: más sed y más hipertensión."},
   {t:"Cambio todos los ciclos nocturnos a la bolsa de 2.5 %",pts:1,sig:"fin",ef:st=>{st.sola="g25";st.x=[["TA","150/92","warn"]]},fb:"Saca más agua, pero sube la glucosa y el sodio sigue rezagado si los ciclos son cortos."}]}},
 fin:dpFin,ref:"CCN 7.ª ed. cap. 101 (DPA) · ISPD membrana 2021 (cribado de sodio)"},
{id:"dp_c10",titulo:"Hipopotasemia",
 intro:'Mujer de 71 años en DPCA, come poco. K 2.8 mEq/L, albúmina 2.9 g/dL. Estreñimiento y debilidad.',
 st:dpB({sexo:"M",edad:71,talla:152,peso:52,diu:400,kru:1,krcr:1.5,edema:0,x:[["K sérico","2.8 mEq/L","bad"],["Albúmina","2.9 g/dL","warn"]]}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"¿Qué haces?",
  op:[{t:"Potasio oral, dieta con potasio y evaluar nutrición",pts:2,sig:"n2",ef:st=>{st.x=[["K sérico","3.7 mEq/L","ok"],["Albúmina","3.1 g/dL","warn"]]},fb:"ISPD 2020 y 2022: suplementa por dieta o vía oral; refleja mala ingesta."},
   {t:"Cloruro de potasio en cada bolsa como rutina fija",pts:1,sig:"n2",ef:st=>{st.x=[["K sérico","3.5 mEq/L","ok"],["Albúmina","2.9 g/dL","warn"]]},fb:"Puede usarse en casos seleccionados, pero no trata la causa nutricional."},
   {t:"Nada: en diálisis peritoneal el potasio bajo es frecuente y benigno",pts:0,sig:"n2",ef:st=>{st.x=[["K sérico","2.6 mEq/L","bad"],["Albúmina","2.8 g/dL","bad"]]},fb:"Frecuente sí, benigno no: se asocia a peritonitis y muerte."}]},
  n2:{t:"¿Por qué importa además del riesgo de arritmia?",
  op:[{t:"Se asocia a peritonitis entérica por menor motilidad",pts:2,sig:"fin",fb:"Hipomotilidad y sobrecrecimiento bacteriano favorecen la translocación (ISPD 2022, 2C)."},
   {t:"Acelera la pérdida de la función renal residual",pts:0,sig:"fin",fb:"No es el mecanismo descrito; el riesgo clave es infeccioso y nutricional."},
   {t:"Disminuye la depuración peritoneal de la creatinina",pts:0,sig:"fin",fb:"El transporte de solutos no depende del potasio sérico."}]}},
 fin:dpFin,ref:"ISPD peritonitis 2022 (hipopotasemia, 2C) · ISPD prescripción 2020"},
{id:"dp_c11",titulo:"Obesidad, presión y hernia",
 intro:'Hombre de 49 años, IMC 36, en DPCA con 2.5 L. Molestia abdominal, PIP 21 cm H₂O, aumento de volumen inguinal y edema genital.',
 st:dpB({edad:49,peso:105,talla:171,vol:2.5,voln:2.5,hernia:true,edema:1,diu:600,kru:2,krcr:3,x:[["PIP","21 cm H₂O","bad"]]}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"¿Qué sugiere el edema genital?",
  op:[{t:"Hernia inguinal o conducto peritoneovaginal permeable",pts:2,sig:"n2",fb:"Correcto; la TC con contraste IP o el gammagrama muestran el trayecto."},
   {t:"Sobrecarga generalizada por mala adherencia a la dieta",pts:0,sig:"n2",fb:"La sobrecarga da edema simétrico; el genital aislado orienta a fuga."},
   {t:"Trombosis venosa pélvica por compresión del catéter",pts:0,sig:"n2",fb:"Poco probable; primero descarta fuga por hernia."}]},
  n2:{t:"TC: hernia inguinal derecha con dializado. ¿Manejo?",
  op:[{t:"Reparar la hernia; mientras, DPA supina con volúmenes bajos",pts:2,sig:"fin",ef:st=>{st.hernia=false;st.mod="dpa";st.vtot=9;st.cic=6;st.perm=70;st.ult="no";st.x=[["PIP","13 cm H₂O","ok"]]},fb:"Se repara; baja la PIP en decúbito y sube volúmenes en semanas. El Kt/V cae unos días: vigila K y síntomas."},
   {t:"Subo a 3 L por recambio para compensar la UF que se va por la hernia",pts:0,sig:"fin",ef:st=>{st.vol=3;st.voln=3;st.x=[["PIP","24 cm H₂O","bad"]]},fb:"Más presión, más fuga y riesgo de estrangulación."},
   {t:"Faja abdominal y sigo la misma prescripción de DPCA",pts:0,sig:"fin",fb:"No corrige el defecto; la fuga continúa."}]}},
 fin:dpFin,ref:"CCN 7.ª ed. caps. 101-102 (PIP, fugas, hernias) · ISPD acceso 2019"},
{id:"dp_c12",titulo:"Peritonitis esclerosante encapsulante",
 intro:'Mujer de 41 años, 9 años en DP con 4 peritonitis; pasó a HD hace 4 meses. Vómito, distensión, pérdida de 8 kg. TC: asas agrupadas con peritoneo engrosado y calcificado.',
 st:dpB({sexo:"M",edad:41,talla:158,peso:48,rx:false,hd:true,eps:true,cat:"retirado",diu:0,x:[["Peso","−8 kg","bad"],["PCR","45 mg/L","warn"]]}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"¿Diagnóstico más probable?",
  op:[{t:"Peritonitis esclerosante encapsulante tras dejar la DP",pts:2,sig:"n2",fb:"Clínica de obstrucción + imagen de capullo. Muchas aparecen tras pasar a HD o trasplante."},
   {t:"Adherencias simples por cirugías abdominales previas",pts:0,sig:"n2",fb:"El engrosamiento y calcificación peritoneal con encapsulamiento orientan a EPS."},
   {t:"Peritonitis bacteriana tardía por un catéter residual",pts:0,sig:"n2",fb:"No hay catéter ni datos de infección activa."}]},
  n2:{t:"¿Manejo?",
  op:[{t:"Nutrición y equipo quirúrgico experto en enterólisis",pts:2,sig:"fin",ef:st=>{st.x=[["Peso","estable","ok"]]},fb:"Nutrición (a menudo parenteral) y enterólisis en un centro con experiencia: es lo que mejora la supervivencia."},
   {t:"Tamoxifeno como única terapia y alta a domicilio",pts:0,sig:"fin",fb:"Tamoxifeno y esteroides se usan, pero sin evidencia sólida; no reemplazan nutrición ni cirugía."},
   {t:"Reiniciar la DP para lavar la fibrina y los restos de la cavidad",pts:0,sig:"fin",fb:"Con EPS en DP el consenso es suspenderla, no reiniciarla."}]}},
 fin:st=>"La EPS es rara pero grave; el tiempo en DP es el mayor factor de riesgo (≈2–3 % a 5 años y más del 5 % tras 8 años en series japonesas y británicas).",ref:"CCN 7.ª ed. cap. 102 · ISPD posición EPS 2017"},
{id:"dp_c13",titulo:"DP de inicio urgente",
 intro:'Hombre de 39 años, ERC 5 sin acceso, K 6.1, sin edema pulmonar, náusea. Se colocó catéter por laparoscopía ayer. Quiere evitar el catéter venoso.',
 st:dpB({edad:39,peso:68,talla:170,diu:900,kru:3,krcr:4.5,n:0,noc:"no",rx:false,edema:0,x:[["K sérico","6.1 mEq/L","bad"]]}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"¿Cómo inicias?",
  op:[{t:"DPA en decúbito con 1 L por ciclo y días secos",pts:2,sig:"n2",ef:st=>{st.rx=undefined;st.mod="dpa";st.vtot=8;st.cic=8;st.perm=50;st.ult="no";st.x=[["K sérico","4.9 mEq/L","ok"]]},fb:"Inicio urgente seguro: baja presión, menos fugas; sube a 2 L en 1–2 semanas."},
   {t:"DPCA de 4 × 2 L desde hoy con el paciente caminando",pts:0,sig:"n2",ef:st=>{st.rx=undefined;st.n=3;st.noc="g15";st.x=[["K sérico","4.8 mEq/L","ok"],["Fuga","pericatéter","bad"]]},fb:"Volumen alto de pie con catéter recién puesto: fuga pericatéter frecuente."},
   {t:"Esperar dos semanas sin diálisis aunque suba el K",pts:0,sig:"n2",ef:st=>{st.x=[["K sérico","6.8 mEq/L","bad"]]},fb:"Con hiperpotasemia y síntomas no se espera; el inicio urgente en DP es una opción válida."}]},
  n2:{t:"Día 5: sale líquido claro por el orificio; glucosa del líquido alta. ¿Qué haces?",
  op:[{t:"Reposo o volúmenes más bajos unos días, cultivo y vigilar",pts:2,sig:"fin",ef:st=>{st.vtot=6;st.x=[["Fuga","cediendo","ok"]]},fb:"La mayoría de las fugas tempranas cierran con reposo; la fuga aumenta el riesgo de infección."},
   {t:"Sigo igual: es normal que se moje un poco el orificio al inicio de la DP",pts:0,sig:"fin",ef:st=>{st.x=[["Fuga","persistente","bad"]]},fb:"Glucosa alta = dializado. Ignorarla favorece infección del túnel."},
   {t:"Retiro el catéter y lo paso a hemodiálisis definitiva",pts:0,sig:"fin",ef:st=>{st.hd=true;st.rx=false},fb:"Excesivo: la fuga temprana suele resolverse sin perder la modalidad."}]}},
 fin:dpFin,ref:"ISPD acceso peritoneal 2019 (Crabtree, PDI 2019;39:414) · CCN 7.ª ed. cap. 102 (fugas)"},
{id:"dp_c14",titulo:"Orificio infectado por Pseudomonas",
 intro:'Hombre de 57 años en DPA. Orificio con secreción purulenta y eritema de 1 cm; túnel sin dolor y ultrasonido normal. Efluente claro, 20 leucocitos/µL.',
 st:dpB({edad:57,mod:"dpa",efl:20,cult:"pendiente",cat:"orificio purulento",diu:500,kru:1.5,krcr:2.5}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"Cultivo del orificio: P. aeruginosa sensible a quinolonas. ¿Tratamiento?",pre:st=>{st.cult="P. aeruginosa"},
  op:[{t:"Ciprofloxacino oral al menos tres semanas y curación diaria",pts:2,sig:"n2",ef:st=>{st.cat="orificio mejorando"},fb:"Correcto: Pseudomonas en el orificio requiere ≥ 3 semanas de antibiótico eficaz (ISPD 2023, 1C)."},
   {t:"Cefalexina oral por siete días y revisión en un mes",pts:0,sig:"n2",ef:st=>{st.cat="orificio purulento"},fb:"No cubre Pseudomonas y el curso es corto: recae y puede llegar al túnel o al peritoneo."},
   {t:"Solo mupirocina tópica en el orificio, sin antibiótico oral",pts:0,sig:"n2",ef:st=>{st.cat="orificio purulento"},fb:"La mupirocina previene S. aureus; no trata una infección establecida por Pseudomonas."}]},
  n2:{t:"Día 10: menos secreción, pero persiste costra purulenta. ¿Qué haces?",
  op:[{t:"Agrego un segundo antipseudomónico, como ceftazidima IP",pts:2,sig:"n3",ef:st=>{st.cat="orificio mejorando"},fb:"ISPD 2023: con respuesta insatisfactoria a Pseudomonas, agrega un segundo fármaco antipseudomónico."},
   {t:"Suspendo el antibiótico porque ya mejoró bastante",pts:0,sig:"n3",ef:st=>{st.cat="orificio purulento"},fb:"Ni curó ni cumplió 3 semanas: alta probabilidad de recaída."},
   {t:"Retiro el catéter hoy y lo paso a hemodiálisis",pts:0,sig:"n3",ef:st=>{st.cat="retirado";st.hd=true;st.rx=false},fb:"Prematuro: aún no es refractaria y hay pasos intermedios."}]},
  n3:{t:"Semana 3: secreción persistente; ultrasonido con líquido alrededor del manguito externo. ¿Opción?",pre:st=>{st.cat="túnel: manguito externo"},
  op:[{t:"Retiro y reinserción simultánea, o rasurar el manguito",pts:2,sig:"fin",ef:st=>{st.cat="nuevo, funciona"},fb:"Refractaria a 3 semanas: ISPD 2023 sugiere intervenir el catéter; si el efluente está limpio, el cambio simultáneo evita la HD."},
   {t:"Sigo el mismo esquema doble otras seis semanas más",pts:0,sig:"fin",ef:st=>{st.cat="túnel infectado"},fb:"Prolongar sin control de la fuente rara vez cura y aumenta la resistencia."},
   {t:"Espero a que aparezca peritonitis para decidir el retiro",pts:0,sig:"fin",ef:st=>{st.efl=1800;st.cat="túnel infectado"},fb:"La peritonitis por Pseudomonas con túnel infectado obliga a retiro y pone en riesgo la membrana."}]}},
 fin:dpFin,ref:"ISPD infecciones del catéter 2023 (Chow, PDI 2023;43:201)"},
{id:"dp_c15",titulo:"Contaminación y colonoscopia",
 intro:'Mujer de 63 años en DPCA. Al conectar se le cayó la tapa de la línea de transferencia al piso y aun así infundió la bolsa. Llega asintomática.',
 st:dpB({sexo:"M",edad:63,talla:155,peso:60,efl:15,cat:"sano",diu:600,kru:2,krcr:3}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"Contaminación húmeda, efluente claro. ¿Qué indicas?",
  op:[{t:"Cambio de línea, cultivo del efluente y antibiótico profiláctico",pts:2,sig:"n2",fb:"Contaminación húmeda: cambia la línea, cultiva y da profilaxis breve (≈2 días). Revisa la técnica."},
   {t:"Nada, porque está asintomática y el líquido sale claro",pts:0,sig:"n2",ef:st=>{st.efl=900;st.cult="S. epidermidis"},fb:"Tres días después: efluente turbio por estafilococo coagulasa negativo. Se podía prevenir."},
   {t:"Vancomicina IP por tres semanas como si fuera peritonitis",pts:0,sig:"n2",fb:"Excesivo: sin peritonitis basta profilaxis breve; el curso largo favorece resistencia y hongos."}]},
  n2:{t:"Un mes después le programan colonoscopia con polipectomía. ¿Qué preparas?",
  op:[{t:"Abdomen vacío y profilaxis antibiótica antes del estudio",pts:2,sig:"fin",fb:"ISPD 2022: profilaxis antes de colonoscopia (2C) y procedimiento con el abdomen drenado."},
   {t:"Nada especial, porque es un procedimiento ambulatorio",pts:0,sig:"fin",ef:st=>{st.efl=1500;st.cult="E. coli + anaerobios"},fb:"Peritonitis entérica tras la polipectomía: la translocación es frecuente sin profilaxis."},
   {t:"Suspender la DP dos semanas antes y pasar a hemodiálisis",pts:0,sig:"fin",fb:"Innecesario: basta drenar y dar profilaxis; la DP sigue después."}]}},
 fin:dpFin,ref:"ISPD peritonitis 2022 (Li, PDI 2022;42:110)"},
{id:"dp_c16",titulo:"LRA en UCI sin hemodiálisis",
 intro:'Hombre de 45 años con choque séptico resuelto y LRA oligúrica. K 6.4, BUN 110, acidosis. El hospital no tiene máquina de HD disponible hoy.',
 st:dpB({edad:45,peso:75,talla:172,rx:false,diu:200,kru:.5,krcr:1,x:[["K sérico","6.4 mEq/L","bad"],["BUN","110 mg/dL","bad"]]}),monitor:dpMon,canvas:dpCasoCv,
 nodos:{n1:{t:"¿Qué haces?",
  op:[{t:"DP aguda con catéter flexible tunelizado, en decúbito",pts:2,sig:"n2",ef:st=>{st.rx=undefined;st.mod="dpa";st.vtot=24;st.cic=16;st.perm=50;st.ult="no";st.etq="LRA";st.x=[["K sérico","5.1 mEq/L","ok"],["BUN","88 mg/dL","warn"]]},fb:"ISPD 2020: la DP es válida en LRA; catéter flexible tunelizado si es posible (rígido solo como recurso)."},
   {t:"Esperar el traslado a otro hospital mañana con medidas médicas",pts:0,sig:"n2",ef:st=>{st.x=[["K sérico","7.0 mEq/L","bad"],["BUN","130 mg/dL","bad"]]},fb:"Con K 6.4, oliguria y acidosis no conviene esperar si hay una terapia disponible."},
   {t:"DP con catéter rígido de punción y bolsas de 3 L de pie",pts:0,sig:"n2",ef:st=>{st.rx=undefined;st.mod="dpa";st.vtot=24;st.cic=8;st.perm=90;st.ult="no";st.x=[["K sérico","5.3 mEq/L","ok"],["Fuga","pericatéter","bad"]]},fb:"El rígido es recurso de último momento y 3 L de pie con catéter nuevo favorecen fugas."}]},
  n2:{t:"Día 3: estable. ¿Qué dosis buscas y qué vigilas?",
  op:[{t:"Kt/V semanal ≥ 2.2, glucosa, potasio y proteínas",pts:2,sig:"fin",ef:st=>{st.x=[["K sérico","4.2 mEq/L","ok"],["BUN","60 mg/dL","ok"]]},fb:"ISPD 2020: 2.2 equivale a dosis mayores en la mayoría; 3.5 en el crítico. Vigila hiperglucemia, K y nutrición."},
   {t:"Kt/V semanal de 1.7, como en la DP crónica",pts:0,sig:"fin",ef:st=>{st.x=[["BUN","95 mg/dL","bad"]]},fb:"Es la referencia de la DP crónica; en LRA catabólica se queda corta."},
   {t:"La máxima posible, con ciclos de 20 minutos",pts:0,sig:"fin",ef:st=>{st.x=[["Na sérico","149 mEq/L","bad"]]},fb:"Más dosis no mejora y los ciclos ultracortos causan hipernatremia por cribado."}]}},
 fin:dpFin,ref:"ISPD DP en LRA 2020 (Cullis, PDI 2021;41:15)"}];
// Equilibra la letra de la respuesta correcta: rota las opciones de cada nodo (posiciones A/B/C repartidas).
(function dpMezcla(casos){let k=0;casos.forEach(c=>Object.values(c.nodos).forEach(n=>{if(!Array.isArray(n.op))return;const L=n.op.length,r=(k++*2)%L;if(r)n.op=n.op.slice(L-r).concat(n.op.slice(0,L-r))}))})(DP_CASOS);

/* ---------- registro ---------- */
taller({id:"dp",icon:"🫧",titulo:"Diálisis peritoneal",desc:"Bolsas Dianeal/Fresenius, cicladora, PET, peritonitis, LRA, casos y láminas.",grupo:"2 · Terapias extracorpóreas",orden:50,
 abrir:back=>tMenu("🫧 DIÁLISIS PERITONEAL",
  'Para prescribir y revisar en consulta o guardia, y para estudiar. ISPD 2020: prescripción <b>dirigida a metas</b>; Kt/V 1.7 es referencia, no meta rígida. Nombres comerciales como texto (Baxter/Vantive y Fresenius), sin logotipos: confirma con el inserto local.',
  [{icon:"🧴",t:"Bolsas de DPCA",d:"Recambios, volúmenes, concentraciones e icodextrina: UF, Kt/V, glucosa y sodio.",fn:b=>tCalc(DP_SIMA,b)},
   {icon:"🖥️",t:"Cicladora (DPA)",d:"Volumen, ciclos, permanencia, tidal y último llenado; tiempo de máquina.",fn:b=>tCalc(DP_SIMB,b)},
   {icon:"🏷️",t:"Soluciones y sistemas",d:"Dianeal, Extraneal, Nutrineal, Physioneal, stay•safe/balance: composición y uso.",fn:b=>tCalc(DP_SOLS,b)},
   {icon:"🧪",t:"PET y falla de UF",d:"D/P creatinina, D/D0, dip de sodio, mini-PET, tipo de falla y PET paso a paso.",fn:b=>tMenu("🧪 PET","",
    [{icon:"🧮",t:"Calculadora del PET",fn:c=>tCalc(DP_PET,c)},{icon:"👩‍⚕️",t:"PET paso a paso (enfermería)",fn:c=>tLamina("PET paso a paso",DP_L10,c)}],b)},
   {icon:"📝",t:"Prescripción",d:"Kt/V medido, volumen de llenado/PIP y metas ISPD 2020.",fn:b=>tMenu("📝 Prescripción de DP","",
    [{icon:"📏",t:"Kt/V y ClCr medidos (24 h)",fn:c=>tCalc(DP_KTV,c)},
     {icon:"🎈",t:"Volumen de llenado y PIP",fn:c=>tCalc(DP_VOL,c)},
     {icon:"🎯",t:"Metas, incremental e inicio urgente",fn:c=>tLamina("Prescripción ISPD 2020",DP_L6,c)},
     {icon:"🔁",t:"DPA: ciclos, tidal y último llenado",fn:c=>tLamina("DPA",DP_L9,c)},
     {icon:"🍬",t:"Diabetes, insulina e icodextrina",fn:c=>tLamina("Diabetes en DP",DP_L11,c)},
     {icon:"🥩",t:"Nutrición y pérdida de proteínas",fn:c=>tLamina("Nutrición en DP",DP_L13,c)},
     {icon:"🚑",t:"DP en lesión renal aguda (ISPD 2020)",fn:c=>tLamina("DP en LRA",DP_L12,c)}],b)},
   {icon:"🦠",t:"Peritonitis e infecciones",d:"Diagnóstico, dosis IP ISPD 2022, duración; orificio y túnel.",fn:b=>tMenu("🦠 Infecciones en DP","",
    [{icon:"💉",t:"Diagnóstico y antibiótico IP",fn:c=>tCalc(DP_PERIT,c)},
     {icon:"🩹",t:"Orificio de salida y túnel (ISPD 2023)",fn:c=>tLamina("Orificio y túnel",DP_L8,c)},
     {icon:"🛡️",t:"Prevención, contaminación y procedimientos",fn:c=>tLamina("Prevención de infecciones",DP_L14,c)}],b)},
   {icon:"⚠️",t:"Complicaciones",d:"Catéter, fugas, hernias, hidrotórax, turbio sin infección, EPS, cirugía y trasplante.",fn:b=>tMenu("⚠️ Complicaciones","",
    [{icon:"🔧",t:"Catéter, fugas, hidrotórax, K, EPS",fn:c=>tLamina("Complicaciones de la DP",DP_L7,c)},
     {icon:"🏥",t:"Hernias, cirugía y trasplante",fn:c=>tLamina("Cirugía y trasplante",DP_L15,c)}],b)},
   {icon:"🩺",t:"Casos",d:DP_CASOS.length+" casos donde tus decisiones cambian UF, Kt/V, edema, cultivo y catéter.",fn:b=>tCasos("Casos de DP",DP_CASOS,b)},
   {icon:"📖",t:"Láminas",d:"Tres poros, PET, glucosa vs icodextrina, cribado de sodio y peritonitis.",fn:b=>tMenu("📖 Láminas de DP","",
    [{icon:"🫧",t:"Modelo de tres poros",fn:c=>tLamina("Modelo de tres poros",DP_L1,c)},
     {icon:"📈",t:"Transporte y curvas del PET",fn:c=>tLamina("Transporte y PET",DP_L2,c)},
     {icon:"🍬",t:"UF: glucosa vs icodextrina",fn:c=>tLamina("Glucosa vs icodextrina",DP_L3,c)},
     {icon:"🧂",t:"Cribado de sodio",fn:c=>tLamina("Cribado de sodio",DP_L4,c)},
     {icon:"🦠",t:"Peritonitis y antibióticos IP",fn:c=>tLamina("Peritonitis y vía IP",DP_L5,c)},
     {icon:"📚",t:"Fuentes",fn:c=>tLamina("Fuentes del taller",DP_FUENTES,c)}],b)}],back)});
