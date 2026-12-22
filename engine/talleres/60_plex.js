/* ================= 🧫 TALLER: Recambio plasmático (PLEX/TPE) =================
   Herramienta de guardia (prescribir / revisar una sesión) y aprendizaje con casos.
   Fuentes: Guía ASFA 9.ª ed. (Connelly-Smith, J Clin Apher 2023;38:77-278) y su ficha interina de vasculitis ANCA
   (Balogun, J Clin Apher 2020;35:493). La 10.ª ed. (Zantek, J Clin Apher 2026;41 Suppl 2:e70141; 93 fichas, 183 indicaciones)
   cambió la categoría de 9 indicaciones; confirmado en fuentes secundarias (Cai, Zhongguo Shuxue Zazhi 2026): falla hepática
   aguda TPE y TPE de alto volumen → II; cambios en ANCA, NMOSD y subgrupos de sepsis (sentido no confirmado: verifica la ficha). Cervantes, Bloch & Sperati, "Therapeutic Plasma Exchange: Core Curriculum 2023",
   Am J Kidney Dis 2023;81:475 (técnica, reposición, citrato, complicaciones, fármacos). Kaplan, ASAIO Trans 1990;36:M597
   (VP = 0.065 × peso × [1 − Hto]); Nadler, Surgery 1962 (volemia). KDIGO 2024 ANCA (Kidney Int 2024;105:S71) y PEXIVAS
   (Walsh, NEJM 2020;382:622); KDIGO 2021 GN (anti-MBG); ISTH 2020 PTT (Zheng, J Thromb Haemost 2020;18:2496) y
   HERCULES (Scully, NEJM 2019;380:335); fichas técnicas de eculizumab, ravulizumab y caplacizumab (dosis tras TPE);
   Banff 2022 (Naesens, Am J Transplant 2024;24:338). ACD-A ≈ 113 mmol/L de citrato (21.3 mg/mL); PFC ≈ 15–20 mmol/L.
   Gluconato de calcio 10 %: 1 g = 10 mL = 93 mg de Ca elemental = 2.3 mmol. Calcio profiláctico: Weinstein/Zhao,
   J Clin Apher 2019;34:656 (infusión 1.6 g/h evitó reacciones en TPE de 1 VP); Kankirawatana, J Clin Apher 2007;22:265.
   Sanna, Am J Respir Crit Care Med 2026;212:757 (TPE sin menor mortalidad en HAD grave por ANCA, ensayo emulado).
   Las pantallas imitan el ESTILO de un equipo de aféresis (centrífuga o membrana): sin logotipos ni marcas.
   Los modelos de citrato, fibrinógeno y rebote son DIDÁCTICOS: muestran tendencias, no sustituyen la medición. */

/* ---------- motor de cálculo ---------- */
const plxN=(x,d)=>{const n=+x;return isFinite(n)?n:d};
// Enfermedades con esquema habitual [id, texto, sesiones, reposición sugerida, PFC obligatorio, nota]
const PLX_ENF=[
 ["mbg","Anti-MBG (Goodpasture)","diaria · 10–20 o hasta anti-MBG negativo","albumina",0,"PFC al final si hay hemorragia alveolar o biopsia reciente."],
 ["anca","Vasculitis ANCA (Cr > 5.7 o HAD)","7 en 14 días (PEXIVAS: 60 mL/kg)","albumina",0,"KDIGO 2024: considerar, no rutinaria."],
 ["ptt","PTT inmune (ADAMTS13 < 10 %)","diaria hasta plaquetas > 150 mil ×2 días","pfc",1,"Repón con plasma: aporta ADAMTS13."],
 ["shua","SHU atípico / MAT por complemento","diaria con PFC hasta iniciar anti-C5","pfc",1,"Puente hasta eculizumab o ravulizumab."],
 ["hvisc","Hiperviscosidad (IgM, Waldenström)","1–3 sesiones","albumina",0,"Una sesión suele aliviar síntomas."],
 ["rma","Rechazo humoral / desensibilización","c/24–48 h · 5–6 + IVIG","albumina",0,"IVIG 100 mg/kg tras cada sesión."],
 ["gefs","GEFS recurrente postrasplante","diaria o c/48 h al inicio; luego según proteinuria","albumina",0,"Ej. de centro: 3 diarias y luego 3/semana. Muchos añaden rituximab."],
 ["crio","Crioglobulinemia grave","c/1–3 días · 3–8","albumina",0,"Calienta la reposición."],
 ["gbs","Guillain-Barré / MG / PDIC","5–6 en 10–14 días","albumina",0,"Igual de eficaz que IVIG en GBS."],
 ["otro","Otra","según la ficha ASFA","albumina",0,""]];
const PLX_REP=[["albumina","Albúmina 5 %"],["mezcla","Albúmina 5 % + PFC al final"],["pfc","PFC (plasma fresco congelado)"],["albss","Albúmina 5 % / SSN 70:30"]];
const PLX_RIESGO=[["no","Ninguno"],["biopsia","Biopsia o cirugía < 72 h"],["had","Hemorragia alveolar"],["sangrado","Sangrado activo / coagulopatía"]];
function plxNadler(sexo,talla,peso){const h=talla/100;return sexo==="f"?.3561*h*h*h+.03308*peso+.1833:.3669*h*h*h+.03219*peso+.6041}
function plxCalc(v){
 const peso=Math.max(5,plxN(v.peso,70)),talla=Math.max(60,plxN(v.talla,168)),sexo=v.sexo||"m";
 const hto=tCl(plxN(v.hto,35),10,65)/100,tec=v.tec||"cen";
 const vpK=.065*peso*(1-hto),vbN=plxNadler(sexo,talla,peso),vpN=vbN*(1-hto);
 const vp=(v.form==="nadler"?vpN:vpK);
 const nv=tCl(plxN(v.nv,1),.5,2),vex=nv*vp,rem=1-Math.exp(-nv);
 const enf=PLX_ENF.find(e=>e[0]===v.enf)||PLX_ENF[0],rsg=v.riesgo||"no";
 const rep=v.rep||"albumina",fpfc=rep==="pfc"?1:rep==="mezcla"?tCl(plxN(v.fpfc,30),0,100)/100:0;
 const pfcObl=enf[4]||rsg!=="no",pfcFalta=pfcObl&&fpfc===0;
 // flujo de plasma retirado
 const qin=tCl(plxN(v.qin,tec==="cen"?80:120),20,250);
 const ff=tCl(plxN(v.ff,25),5,40)/100;
 const qp=tec==="cen"?qin*(1-hto)*.8:qin*(1-hto)*ff;  // centrífuga: eficiencia ≈ 80 %; membrana: FF de plasma
 const tmin=vex*1000/qp;
 // composición de la reposición
 const lPfc=vex*fpfc,lAlb=rep==="albss"?vex*.7:vex-lPfc,lSsn=rep==="albss"?vex*.3:0;
 const gAlb=lAlb*50,uPfc=Math.ceil(lPfc*1000/250);
 // anticoagulación y citrato
 const anti=v.anti||(tec==="cen"?"acd":"hep"),acr=tCl(plxN(v.acr,13),6,25);
 const qac=anti==="acd"?qin/acr:0;                          // mL/min de ACD-A
 const fRet=1-qp/(qin*(1-hto)+qac);                          // parte del citrato que regresa (el resto se va con el plasma)
 const citAcd=qac*tmin*.113*Math.max(0,fRet);                // mmol al paciente desde ACD-A
 const citPfc=lPfc*17.5;                                     // mmol desde el PFC (≈ 15–20 mmol/L)
 const cit=citAcd+citPfc,citMgKgMin=cit*189/peso/Math.max(1,tmin); // mg de citrato /kg/min
 const caG=Math.max(1,Math.round(vex*(1+fpfc)));            // g de gluconato: 1 g/L de reposición (+1 g/L de PFC)
 // fibrinógeno (didáctico): tiende a la concentración de la reposición
 const fib0=plxN(v.fib,300),fibRep=fpfc*250,fibPost=fibRep+(fib0-fibRep)*Math.exp(-nv);
 const fv=v.ac==="igm"?.75:.45;                              // fracción intravascular IgG 45 %, IgM 75 %
 const acPost=1-rem,ac48=1-fv*rem;                           // inmediato y tras redistribución (sin síntesis)
 const ecaI=v.ieca==="si";
 const al=[];if(pfcFalta)al.push("PFC REQUERIDO");if(citMgKgMin>1.8)al.push("CITRATO ALTO");if(fibPost<100)al.push("FIBRINÓGENO");if(ecaI)al.push("IECA: SUSPENDE");
 if(tec==="mem"&&ff>.3)al.push("FF > 30 %");if(tmin>240)al.push("SESIÓN LARGA");
 return {peso,talla,sexo,hto,tec,vpK,vbN,vpN,vp,nv,vex,rem,enf,rsg,rep,fpfc,pfcObl,pfcFalta,qin,ff,qp,tmin,lPfc,lAlb,lSsn,gAlb,uPfc,anti,acr,qac,fRet,
  citAcd,citPfc,cit,citMgKgMin,caG,fib0,fibPost,fv,acPost,ac48,ecaI,al,form:v.form||"kaplan"}
}
const plxNivCit=c=>c>1.8?"bad":c>1.2?"warn":"ok";

/* ---------- dibujo pixelado (160×96 lógicos ×2) ---------- */
function plxPx(x,X,Y,W,H,c){x.fillStyle=c;x.fillRect(Math.round(X*2),Math.round(Y*2),Math.round(W*2),Math.round(H*2))}
function plxTx(x,s,X,Y,c,px){return pTxt(x,s,X*2,Y*2,c,px||9)}
function plxLn(x,pts,c,w){x.strokeStyle=c;x.lineWidth=(w||2)*2;x.lineJoin="round";x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0]*2,p[1]*2):x.moveTo(p[0]*2,p[1]*2));x.stroke()}
function plxGotas(x,pts,c,t,vel,n){let L=0;const seg=[];for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);L+=d}
 n=n||4;for(let k=0;k<n;k++){let s=((t*vel/1000)+k*L/n)%L;for(let i=0;i<seg.length;i++){if(s<=seg[i]){const f=s/seg[i];plxPx(x,pts[i][0]+(pts[i+1][0]-pts[i][0])*f-1,pts[i][1]+(pts[i+1][1]-pts[i][1])*f-1,2,2,c);break}s-=seg[i]}}}
function plxBolsa(x,X,Y,W,H,c,nivel,lab){plxPx(x,X+W/2-1,Y-3,2,3,"#8fa7bd");plxPx(x,X,Y,W,H,"#1b3048");const h=Math.max(0,Math.min(1,nivel))*(H-2);
 plxPx(x,X+1,Y+H-1-h,W-2,h,c);plxPx(x,X+1,Y+1,1,H-2,"rgba(255,255,255,.25)");if(lab)plxTx(x,lab,X+1,Y+H+1,c,8)}
const PLX_C={sangre:"#d8333a",oscura:"#9e2430",plasma:"#f3d35b",alb:"#f4f4f4",pfc:"#f0a23a",acd:"#8fe3c8",hep:"#b9c7ff",panel:"#0b2338"};
function plxMaq(x,v,t){
 const R=plxCalc(v),P=TPAL;t=t||0;x.fillStyle=P.scr;x.fillRect(0,0,320,192);
 const ciclo=16000,p=(t%ciclo)/ciclo,n=R.nv*p,remN=1-Math.exp(-n);
 // barra superior
 plxPx(x,0,0,160,10,PLX_C.panel);plxTx(x,"TPE · "+(R.tec==="cen"?"CENTRÍFUGA":"MEMBRANA"),3,1.5,"#9fe8ff",9);
 const parp=R.al.length&&Math.floor(t/450)%2===0;
 if(R.al.length){plxPx(x,80,0,80,10,parp?"#7a1420":"#3a1018");pTxt(x,"⚠ "+R.al[Math.floor(t/2400)%R.al.length],240,3,parp?"#ffd2d2":"#ff8d8d",9,{al:"c",max:156})}
 else plxTx(x,"RECAMBIANDO",108,1.5,P.ok,9);
 // brazo
 plxPx(x,2,66,26,16,"#1d3550");plxPx(x,4,68,22,12,"#2b4a6b");plxTx(x,v.acc==="vp"?"VP×2":"CVC",6,70,"#bcd8f0",8);
 // entrada (roja) → bomba
 const ent=[[10,66],[10,22],[22,22]];plxLn(x,ent,PLX_C.sangre,2);plxGotas(x,ent,"#ffb3b3",t,R.qin/5);
 plxPx(x,18,16,10,12,"#17283a");x.strokeStyle=PLX_C.sangre;x.lineWidth=3;x.beginPath();x.arc(46,44,9,0,7);x.stroke();
 const ab=(t*R.qin/30000)%(Math.PI*2);for(let k=0;k<2;k++){x.fillStyle=PLX_C.sangre;x.beginPath();x.arc(46+Math.cos(ab+k*Math.PI)*5,44+Math.sin(ab+k*Math.PI)*5,2.5,0,7);x.fill()}
 // anticoagulante
 if(R.anti==="acd"){plxBolsa(x,4,13,8,12,PLX_C.acd,1-.6*p,"");plxTx(x,"AC",1,33,PLX_C.acd,8);plxLn(x,[[8,25],[8,30],[10,30]],PLX_C.acd,1);if(Math.floor(t/300)%2)plxPx(x,7.5,27,1,1.5,PLX_C.acd)}
 else if(R.anti==="hep"){plxPx(x,28,12,12,4,"#d8d8d8");plxPx(x,28,12,4,4,"#8fa7bd");plxLn(x,[[34,16],[34,22]],PLX_C.hep,1);plxTx(x,"HEP",41,11,PLX_C.hep,7)}
 plxLn(x,[[28,22],[40,22],[40,28]],PLX_C.sangre,2);
 // separador
 if(R.tec==="cen"){const cx=52,cy=42,a=t/90;
  x.fillStyle="#17283a";x.beginPath();x.arc(cx*2,cy*2,30,0,7);x.fill();
  x.fillStyle=PLX_C.sangre;x.beginPath();x.arc(cx*2,cy*2,27,0,7);x.fill();
  x.fillStyle="#f0e6d8";x.beginPath();x.arc(cx*2,cy*2,17,0,7);x.fill();
  x.fillStyle=PLX_C.plasma;x.beginPath();x.arc(cx*2,cy*2,15.5,0,7);x.fill();
  x.fillStyle="#17283a";x.beginPath();x.arc(cx*2,cy*2,4,0,7);x.fill();
  for(let k=0;k<6;k++){const an=a+k*Math.PI/3;x.fillStyle=k%2?"#ffd0d0":"#7a1418";x.fillRect(cx*2+Math.cos(an)*22-1.5,cy*2+Math.sin(an)*22-1.5,3,3);
   x.fillStyle="#fff7c0";x.fillRect(cx*2+Math.cos(-an)*10-1,cy*2+Math.sin(-an)*10-1,2,2)}
  plxTx(x,"GR",68,26,"#ffb3b3",7);plxTx(x,"plasma",24,59,PLX_C.plasma,7);plxLn(x,[[40,28],[44,32]],PLX_C.sangre,2)}
 else{plxPx(x,40,26,14,38,"#132b40");for(let i=0;i<5;i++)plxPx(x,42+i*2.2,28,1,34,i%2?"#c42a2c":PLX_C.sangre);
  for(let k=0;k<5;k++){const yy=28+((t/60+k*7)%34);plxPx(x,53,yy,1,1,PLX_C.plasma)}plxPx(x,54,26,3,38,"rgba(243,211,91,.45)");
  plxPx(x,40,26,14,2,"#2b4a6b");plxPx(x,40,62,14,2,"#2b4a6b");plxTx(x,"filtro",40,65,"#6f8aa3",7)}
 // plasma retirado (amarillo) → bolsa de desecho
 const pl=R.tec==="cen"?[[56,38],[72,38],[72,60]]:[[57,44],[72,44],[72,60]];plxLn(x,pl,PLX_C.plasma,1.5);plxGotas(x,pl,"#fff2a8",t,R.qp/2,3);
 plxBolsa(x,66,60,13,22,PLX_C.plasma,.1+.85*p,"");pTxt(x,"desecho",130,152,PLX_C.plasma,7,{al:"r"});
 // reposición → retorno
 const cRep=R.fpfc>=1?PLX_C.pfc:R.fpfc>0?(p>1-R.fpfc?PLX_C.pfc:PLX_C.alb):PLX_C.alb;
 plxBolsa(x,78,13,11,20,cRep,1-.85*p,"");plxTx(x,R.fpfc>=1?"PFC":R.fpfc>0?(p>1-R.fpfc?"PFC":"ALB"):(R.rep==="albss"?"A+S":"ALB"),78,34,cRep,7);
 const rp=[[83,40],[83,50],[60,50]];plxLn(x,rp,cRep,1.5);plxGotas(x,rp,cRep,t,R.qp/2,3);
 const ret=R.tec==="cen"?[[52,56],[52,74],[28,74]]:[[47,64],[47,74],[28,74]];plxLn(x,ret,PLX_C.oscura,2);plxGotas(x,ret,"#ff9aa0",t,R.qin/5);
 plxPx(x,58,48,4,4,cRep);
 // panel derecho
 const fila=(i,lab,val,c)=>{plxTx(x,lab,96,12+i*9.4,"#8aa6c0",8);pTxt(x,val,316,(12+i*9.4)*2,c,9,{al:"r",max:120})};
 fila(0,"VP",tN(R.vp,2)+" L","#9fe8ff");fila(1,"REC",tN(R.vex*p,2)+"/"+tN(R.vex,1),"#9fe8ff");
 fila(2,"Qp",tN(R.qp,0)+" mL/m","#fff2a8");fila(3,"TIEMPO",tN(R.tmin*p,0)+"/"+tN(R.tmin,0),R.tmin>240?P.warn:"#9fe8ff");
 fila(4,"CITR",tN(R.citMgKgMin,2),R.citMgKgMin>1.8?P.bad:R.citMgKgMin>1.2?P.warn:P.ok);
 fila(5,"FIB→",tN(R.fibPost,0),R.fibPost<100?P.bad:R.fibPost<150?P.warn:P.ok);
 fila(6,"REPO",R.fpfc>=1?"PFC":R.fpfc>0?"MEZCLA":"ALB",R.pfcFalta?P.bad:cRep);
 fila(7,"Ac 48h",tN(R.ac48*100,0)+" %","#d9b3ff");
 // barra inferior: curva de remoción en vivo
 plxPx(x,0,87,160,9,PLX_C.panel);plxTx(x,"ELIMINADO "+tN(remN*100,0)+"%",2,88.5,P.ok,9);
 plxPx(x,72,89.5,84,4,"#17283a");plxPx(x,72,89.5,84*remN,4,P.ok);plxPx(x,72+84*R.rem,88.5,1,6,"#ffffff")}

/* ---------- 1. SIMULADOR / CALCULADORA DE SESIÓN ---------- */
const PLX_SIM={id:"plx_sim",titulo:"Sesión de recambio plasmático",
 intro:'Prescribe la sesión y mira el equipo. <b>Estilo de equipo de aféresis, sin marcas.</b> Citrato, fibrinógeno y rebote son modelos didácticos: mide Ca iónico y fibrinógeno.',
 campos:[{k:"enf",lab:"Indicación",v:"mbg",opts:PLX_ENF.map(e=>[e[0],e[1]])},{k:"riesgo",lab:"Riesgo de sangrado",v:"no",opts:PLX_RIESGO},
  {k:"tec",lab:"Técnica",v:"cen",opts:[["cen","Centrífuga"],["mem","Membrana (filtro de plasma)"]]},{k:"acc",lab:"Acceso",v:"cvc",opts:[["cvc","Catéter de doble luz"],["vp","Dos venas periféricas"]]},
  {k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"talla",lab:"Talla",u:"cm",v:168,step:1},{k:"sexo",lab:"Sexo",v:"m",opts:[["m","Hombre"],["f","Mujer"]]},
  {k:"hto",lab:"Hematocrito",u:"%",v:35,step:1},{k:"form",lab:"Fórmula del VP",v:"kaplan",opts:[["kaplan","Kaplan (0.065 × peso)"],["nadler","Nadler (volemia)"]]},
  {k:"nv",lab:"Volúmenes a recambiar",u:"× VP",v:1,step:.25},{k:"rep",lab:"Reposición",v:"albumina",opts:PLX_REP},{k:"fpfc",lab:"PFC en la mezcla",u:"%",v:30,step:10},
  {k:"qin",lab:"Flujo de entrada (Qb)",u:"mL/min",v:80,step:10},{k:"ff",lab:"FF de plasma (membrana)",u:"%",v:25,step:5},
  {k:"anti",lab:"Anticoagulación",v:"acd",opts:[["acd","Citrato ACD-A"],["hep","Heparina"],["sin","Ninguna"]]},{k:"acr",lab:"Relación sangre:ACD-A",u:"1:x",v:13,step:1},
  {k:"fib",lab:"Fibrinógeno pre",u:"mg/dL",v:300,step:10},{k:"ac",lab:"Anticuerpo blanco",v:"igg",opts:[["igg","IgG (45 % intravascular)"],["igm","IgM (75 % intravascular)"]]},
  {k:"ieca",lab:"¿Toma IECA?",v:"no",opts:[["no","No"],["si","Sí"]]}],
 pantalla:(x,v)=>plxMaq(x,v,Date.now()),anima:(x,v,t)=>plxMaq(x,v,t),
 calc:v=>{const R=plxCalc(v),o=[];
  o.push({lab:"Volumen plasmático (VP)",val:R.vp,u:"L",d:2,nivel:"ok",nota:"Kaplan "+tN(R.vpK,2)+" L · Nadler "+tN(R.vpN,2)+" L (volemia "+tN(R.vbN,1)+" L)."});
  o.push({lab:"Volumen a recambiar",val:R.vex,u:"L",d:2,nivel:R.nv>1.5?"warn":"ok",nota:tN(R.nv,2)+" VP. Más de 1.5 VP añade poco y alarga la sesión."});
  o.push({lab:"Fracción eliminada (intravascular)",val:R.rem*100,u:"%",d:0,nivel:"ok",nota:"1 − e^−"+tN(R.nv,2)+". 1 VP ≈ 63 %; 1.5 VP ≈ 78 %; 2 VP ≈ 86 %."});
  o.push({lab:"Plasma retirado (Qp)",val:R.qp,u:"mL/min",d:0,nivel:R.tec==="mem"&&R.ff>.3?"bad":"ok",nota:R.tec==="cen"?"Centrífuga: Qb × (1 − Hto) × ≈ 0.8.":"Membrana: Qb × (1 − Hto) × FF; FF ≤ 30 % evita hemólisis y coagulación."});
  o.push({lab:"Duración estimada",val:R.tmin,u:"min",d:0,nivel:R.tmin>240?"warn":"ok",nota:"Sube Qb (catéter) o acepta 1 VP si es muy larga."});
  o.push({lab:"Reposición",val:R.fpfc>=1?"PFC "+R.uPfc+" U":R.fpfc>0?tN(R.lAlb,1)+" L alb + "+R.uPfc+" U PFC":tN(R.lAlb,1)+" L albúmina 5 %"+(R.lSsn?" + "+tN(R.lSsn,1)+" L SSN":""),
   nivel:R.pfcFalta?"bad":"ok",nota:(R.gAlb?"Albúmina "+tN(R.gAlb,0)+" g ("+Math.ceil(R.gAlb/10)+" frascos de 10 g; 250 mL al 20 % + 750 mL SSN = 1 L al 5 %). ":"")+(R.uPfc?"PFC ≈ 250 mL por unidad.":"")});
  if(R.pfcObl)o.push({lab:"¿PFC obligatorio?",val:R.pfcFalta?"SÍ: falta":"sí, incluido",nivel:R.pfcFalta?"bad":"ok",nota:R.enf[4]?R.enf[5]:"Biopsia reciente, hemorragia alveolar o sangrado: termina con PFC para reponer factores."});
  o.push({lab:"Fibrinógeno post (estimado)",val:R.fibPost,u:"mg/dL",d:0,nivel:R.fibPost<100?"bad":R.fibPost<150?"warn":"ok",nota:"Con albúmina cae ≈ 60–70 % y tarda 48–72 h en volver. < 100: PFC parcial o espacia."});
  o.push({lab:"Citrato al paciente",val:R.citMgKgMin,u:"mg/kg/min",d:2,nivel:plxNivCit(R.citMgKgMin),nota:tN(R.cit,0)+" mmol ("+tN(R.citAcd,0)+" del ACD-A"+(R.citPfc?", "+tN(R.citPfc,0)+" del PFC":"")+"). Umbral didáctico: > 1.2 vigila, > 1.8 alto."});
  if(R.anti==="acd")o.push({lab:"ACD-A",val:R.qac,u:"mL/min",d:1,nivel:"ok",nota:"1:"+tN(R.acr,0)+" del flujo de entrada; "+tN((1-R.fRet)*100,0)+" % se va con el plasma."});
  if(R.anti==="hep")o.push({lab:"Heparina (membrana)",val:"bolo ≈ 50 U/kg, luego ≈ 1000 U/h",nivel:R.rsg!=="no"?"warn":"ok",nota:R.rsg!=="no"?"Riesgo de sangrado: dosis baja o citrato.":"Esquema habitual de centro, no de guía. Parte de la heparina se va con el plasma."});
  o.push({lab:"Gluconato de calcio 10 %",val:R.caG+" g",u:"("+R.caG*10+" mL)",nivel:R.fpfc>0||R.citMgKgMin>1.2?"warn":"ok",nota:"Práctica de centro: ≈ 1 g/L de albúmina (más con PFC) o infusión 1–1.6 g/h (Zhao 2019). Ca iónico cada 30–60 min."});
  o.push({lab:"Anticuerpo "+(v.ac==="igm"?"IgM":"IgG")+" post / a 48 h",val:tN(R.acPost*100,0)+" % / "+tN(R.ac48*100,0)+" %",nivel:"ok",nota:"Rebote por redistribución desde el espacio extravascular ("+tN(R.fv*100,0)+" % intravascular), sin contar síntesis."});
  if(R.enf[0]==="anca")o.push({lab:"Volumen PEXIVAS (60 mL/kg)",val:.06*R.peso,u:"L",d:2,nivel:"ok",nota:"= "+tN(.06*R.peso/R.vp,2)+" VP con tus datos. Siete sesiones en 14 días."});
  o.push({lab:"Esquema habitual",val:R.enf[2],nivel:"ok",nota:R.enf[5]||"Revisa la ficha ASFA."});
  if(R.ecaI)o.push({lab:"IECA",val:"suspender 24–48 h antes",nivel:"bad",nota:"Bradicinina: rubor, hipotensión y bradicardia con albúmina y algunas membranas o columnas."});
  o.push({lab:"Fármacos",val:"dalos al terminar",nivel:"ok",nota:"Rituximab, IVIG, eculizumab y otros anticuerpos se retiran: después de la sesión (ver Fármacos)."});return o},
 formula:'<b>Kaplan</b>: VP (L) = 0.065 × peso (kg) × (1 − Hto).<br><b>Nadler</b> (volemia, L): hombre 0.3669·T³ + 0.03219·P + 0.6041; mujer 0.3561·T³ + 0.03308·P + 0.1833 (T en m, P en kg); VP = volemia × (1 − Hto).<br>'+
  '<b>Fracción eliminada</b> = 1 − e<sup>−n</sup>, n = volumen recambiado / VP (mezcla instantánea, sin redistribución ni síntesis durante la sesión).<br>'+
  '<b>Qp</b>: centrífuga ≈ Qb·(1 − Hto)·0.8; membrana = Qb·(1 − Hto)·FF. <b>Tiempo</b> = volumen / Qp.<br>'+
  '<b>Citrato</b>: ACD-A 113 mmol/L (21.3 mg/mL); PFC ≈ 15–20 mmol/L; mg/kg/min = mmol × 189 / peso / min. <b>Fibrinógeno</b>: F<sub>post</sub> = F<sub>rep</sub> + (F<sub>0</sub> − F<sub>rep</sub>)·e<sup>−n</sup>.<br>'+
  '<b>Rebote</b> (sin síntesis) = 1 − f·(1 − e<sup>−n</sup>), f = fracción intravascular.<br><small>Citrato, fibrinógeno y rebote: modelos didácticos.</small>',
 ref:"ASFA 9.ª ed., J Clin Apher 2023;38:77 · Cervantes, AJKD 2023;81:475 · Kaplan, ASAIO Trans 1990;36:M597 · Nadler, Surgery 1962;51:224 · Zhao, J Clin Apher 2019;34:656 (calcio)"};

/* ---------- 2. CINÉTICA: anticuerpos, rebote y número de sesiones ---------- */
function plxCinetica(v){
 const tipo=v.ac||"igg",f=tipo==="igm"?.75:tipo==="propio"?tCl(plxN(v.f,50),10,95)/100:.45;
 const th=tipo==="igm"?5:tipo==="propio"?tCl(plxN(v.th,21),1,60):21,kc=Math.LN2/(th*24); // vida media en días → /h
 const nv=tCl(plxN(v.nv,1),.5,2),ns=Math.round(tCl(plxN(v.ns,5),1,20)),iv=tCl(plxN(v.iv,48),12,168);
 const fs={normal:1,alta:2.5,sup:.2}[v.sin||"normal"]||1,dias=Math.max(ns*iv/24+4,7),k=.06; // re-equilibrio ≈ 6 %/h
 let I=f,E=1-f;const pts=[],ses=[];let nad=1,post=1;const fin=(ns-1)*iv;
 for(let h=0;h<=dias*24;h++){
  if(h%iv===0&&h<=fin){I*=Math.exp(-nv);ses.push(h)}
  const tot=I+E;nad=Math.min(nad,I/f);pts.push([h,I/f]);if(h===fin+48)post=I/f;
  const dI=k*(f*tot-I);I+=dI-kc*I+kc*fs;E+=-dI-kc*E}
 return {f,th,nv,ns,iv,fs,pts,ses,nad,post,dias,tot:I+E}}
const PLX_CIN={id:"plx_cin",titulo:"Cinética: remoción, rebote y sesiones",
 intro:'Cada sesión baja el anticuerpo en plasma; en 24–48 h <b>rebota</b> desde el espacio extravascular y por síntesis. Por eso se repite la TPE y se da inmunosupresión.',
 campos:[{k:"ac",lab:"Molécula",v:"igg",opts:[["igg","IgG (45 % intravascular, t½ 21 d)"],["igm","IgM (75 % intravascular, t½ 5 d)"],["propio","Personalizada"]]},
  {k:"f",lab:"Intravascular (personalizada)",u:"%",v:50,step:5},{k:"th",lab:"Vida media (personalizada)",u:"días",v:21,step:1},
  {k:"nv",lab:"Volúmenes por sesión",u:"× VP",v:1,step:.25},{k:"ns",lab:"Número de sesiones",v:5,step:1},{k:"iv",lab:"Intervalo entre sesiones",u:"h",v:48,step:12},
  {k:"sin",lab:"Síntesis del anticuerpo",v:"normal",opts:[["normal","Basal"],["alta","Alta (sin inmunosupresión)"],["sup","Suprimida (CFM, rituximab)"]]}],
 pantalla:(x,v)=>{const R=plxCinetica(v),P=TPAL;x.fillStyle=P.scr;x.fillRect(0,0,320,192);plxTx(x,"% DEL BASAL EN PLASMA",3,2,"#9fe8ff",9);
  const X0=16,Y0=84,W=140,H=70,mx=R.dias*24,ymax=Math.max(1.1,...R.pts.map(p=>p[1]));
  plxPx(x,X0,Y0-H,W,H,"#0e1c2c");plxPx(x,X0,Y0-H/ymax,W,.5,"#2b4a6b");plxTx(x,"100",1,Y0-H/ymax-3,"#6f8aa3",7);plxTx(x,"0",8,Y0-4,"#6f8aa3",7);
  R.ses.forEach(h=>{plxPx(x,X0+W*h/mx,Y0-H,.5,H,"rgba(243,211,91,.35)")});
  x.strokeStyle="#d9b3ff";x.lineWidth=2;x.beginPath();R.pts.forEach((p,i)=>{const X=(X0+W*p[0]/mx)*2,Y=(Y0-H*p[1]/ymax)*2;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke();
  plxTx(x,"días →",120,86,"#6f8aa3",7);plxTx(x,tN(R.dias,0),150,86,"#6f8aa3",7);plxTx(x,"sesión",X0+2,Y0-H+1,PLX_C.plasma,7)},
 calc:v=>{const R=plxCinetica(v);return [
  {lab:"Nadir en plasma",val:R.nad*100,u:"% del basal",d:0,nivel:"ok",nota:"Justo después de la última sesión."},
  {lab:"48 h después de la última",val:R.post*100,u:"% del basal",d:0,nivel:R.post>.6?"warn":"ok",nota:"Incluye redistribución y síntesis. Si sube, el blanco no está controlado."},
  {lab:"Carga corporal total al final",val:R.tot*100,u:"% del basal",d:0,nivel:R.tot>.5?"warn":"ok",nota:"IgG: ≈ 5 sesiones de 1 VP en 7–10 días retiran la mayor parte; IgM: 1–2 sesiones bastan."},
  {lab:"Intravascular / vida media",val:tN(R.f*100,0)+" % · "+tN(R.th,0)+" d",nivel:"ok",nota:"Más intravascular y más grande = mejor candidato a TPE."}]},
 formula:'Modelo de dos compartimientos: cada sesión multiplica el intravascular por e<sup>−n</sup>; luego se re-equilibra (≈ 6 %/h, didáctico) hacia la fracción intravascular f; catabolismo k = ln2/t½; síntesis basal = catabolismo (× 2.5 sin inmunosupresión, × 0.2 suprimida).',
 ref:"Cervantes, AJKD 2023;81:475 · ASFA 9.ª ed., J Clin Apher 2023 (principios de cinética)"};

/* ---------- 3. FÁRMACOS Y TPE ---------- */
const PLX_FARM={id:"plx_farm",titulo:"Fármacos alrededor de la TPE",
 intro:'Se retiran los fármacos con <b>volumen de distribución pequeño</b> (< 0.2 L/kg) y <b>alta unión a proteínas</b> (> 80 %), sobre todo los anticuerpos. Regla: dalos <b>después</b> de la sesión.',
 campos:[{k:"f",lab:"Fármaco",v:"rtx",opts:[["rtx","Rituximab"],["ivig","IVIG"],["ecu","Eculizumab"],["rav","Ravulizumab"],["cap","Caplacizumab"],["atg","Globulina antitimocito"],["cfm","Ciclofosfamida"],["otro","Otro (regla general)"]]},
  {k:"h",lab:"Horas entre la dosis y la siguiente TPE",u:"h",v:48,step:6},{k:"ult",lab:"Última dosis de anti-C5",u:"mg",v:900,step:300}],
 calc:v=>{const f=v.f||"rtx",h=plxN(v.h,48),u=plxN(v.ult,900),o=[];
  if(f==="rtx")o.push({lab:"Rituximab",val:h<24?"se perdería buena parte":h<48?"aceptable":"bien",nivel:h<24?"bad":h<48?"warn":"ok",nota:"Dalo al terminar la sesión y deja al menos 24 h, idealmente 48–72 h, antes de la siguiente TPE."});
  if(f==="ivig")o.push({lab:"IVIG",val:"al final de la serie",nivel:h<24?"warn":"ok",nota:"La TPE la retira. En rechazo humoral: 100 mg/kg tras cada sesión; la dosis alta, al terminar la serie."});
  if(f==="ecu")o.push({lab:"Eculizumab suplementario",val:(u>=600?600:300)+" mg",nivel:"warn",nota:"Dentro de los 60 min después de cada TPE (300 mg si la última dosis fue 300; 600 mg si fue ≥ 600). Vacuna meningococo."});
  if(f==="rav"){const s=u>=3300?1800:u>=2700?1500:u>=2400?1200:null;o.push({lab:"Ravulizumab suplementario",val:s?s+" mg":"según ficha técnica",nivel:"warn",nota:"Dentro de las 4 h tras cada TPE según la última dosis: 2400 → 1200 mg; 2700 o 3000 → 1500; 3300 o 3600 → 1800."})}
  if(f==="cap")o.push({lab:"Caplacizumab",val:"10–11 mg IV antes de la 1.ª TPE",nivel:"ok",nota:"Después, 10–11 mg SC diario tras cada sesión y 30 días después de la última; prolonga según ADAMTS13."});
  if(f==="atg")o.push({lab:"Globulina antitimocito",val:"después de la sesión",nivel:"ok",nota:"Es IgG policlonal: la TPE la retira. Dala al terminar y vigila linfocitos CD3."});
  if(f==="cfm")o.push({lab:"Ciclofosfamida",val:"poco afectada",nivel:"ok",nota:"Vd mayor y poca unión a proteínas: remoción menor. Aun así, se acostumbra darla después de la sesión."});
  o.push({lab:"Regla general",val:"Vd < 0.2 L/kg + unión > 80 %",nivel:"ok",nota:"Esos se retiran. Si la TPE coincide con una dosis, dala al terminar."});
  o.push({lab:"Dosis de anticuerpos en plasma",val:tN(100*(1-Math.exp(-1)),0)+" % por 1 VP",nivel:"warn",nota:"Un anticuerpo recién infundido está casi todo intravascular: una sesión de 1 VP retira ≈ 63 %."});return o},
 formula:'Remoción ≈ 1 − e<sup>−n</sup> de la fracción intravascular. Eculizumab (ficha UE/EUA): 300 mg si la última fue 300; 600 mg si fue ≥ 600, en los 60 min tras la TPE. Ravulizumab: según la última dosis, en las 4 h tras la TPE. Caplacizumab: HERCULES (10 mg UE; 11 mg EUA).',
 ref:"Cervantes, AJKD 2023;81:475 · HERCULES, NEJM 2019;380:335 · Fichas técnicas de eculizumab y ravulizumab · ISTH PTT 2020"};

/* ---------- 4. CITRATO Y CALCIO (unidades de México: mg/dL; gasometría en mmol/L) ---------- */
const PLX_CA={id:"plx_ca",titulo:"Citrato, calcio y dilución del gluconato",
 intro:'Ca total en <b>mg/dL</b> y Ca iónico de la gasometría en <b>mmol/L</b>. Gluconato de calcio 10 %: 1 ámpula = 10 mL = 1 g = <b>93 mg</b> de Ca elemental.',
 campos:[{k:"cat",lab:"Ca total",u:"mg/dL",v:8.6,step:.1},{k:"alb",lab:"Albúmina",u:"g/dL",v:3.2,step:.1},{k:"cai",lab:"Ca iónico (gasometría)",u:"mmol/L",v:1.02,step:.01},
  {k:"amp",lab:"Ámpulas de gluconato 10 %",u:"ámpulas",v:10,step:1},{k:"dil",lab:"Diluidas en",v:250,opts:[[0,"Directo (sin diluir)"],[100,"100 mL"],[250,"250 mL"],[500,"500 mL"],[1000,"1000 mL"]]},
  {k:"vel",lab:"Velocidad",u:"mL/h",v:50,step:5},{k:"peso",lab:"Peso",u:"kg",v:70,step:1}],
 calc:v=>{const cat=plxN(v.cat,8.6),alb=plxN(v.alb,4),cai=plxN(v.cai,1.1),amp=Math.max(0,plxN(v.amp,10)),dil=plxN(v.dil,250),vel=Math.max(0,plxN(v.vel,50)),peso=Math.max(5,plxN(v.peso,70));
  const corr=cat+.8*(4-alb),caiMg=cai*4.008,vtot=amp*10+dil,mgml=vtot?amp*93/vtot:0,mgh=mgml*vel,mmolh=mgh/40.08,gh=vtot?amp*vel/vtot:0,dur=vel?vtot/vel:0;
  return [{lab:"Ca corregido por albúmina",val:corr,u:"mg/dL",d:1,nivel:corr<8.4?"warn":"ok",nota:"Ca + 0.8 × (4 − albúmina). Con citrato, el Ca total engaña: usa el iónico."},
   {lab:"Ca iónico",val:tN(cai,2)+" mmol/L = "+tN(caiMg,2)+" mg/dL",nivel:cai<.9?"bad":cai<1.1?"warn":"ok",nota:"× 4.008 para mg/dL. < 0.9 con síntomas: bolo y baja el flujo de citrato."},
   {lab:"Concentración de la infusión",val:mgml,u:"mg Ca/mL",d:2,nivel:dil===0?"warn":"ok",nota:amp+" ámp. en "+tN(vtot,0)+" mL totales. "+(dil===0?"Directo: solo por vena central.":"Volumen total = ámpulas + diluyente.")},
   {lab:"Calcio que pasa",val:tN(mgh,0)+" mg/h · "+tN(mmolh,2)+" mmol/h",nivel:"ok",nota:"= "+tN(gh,2)+" g de gluconato por hora ("+tN(mgh/peso,1)+" mg/kg/h)."},
   {lab:"Duración de la mezcla",val:dur,u:"h",d:1,nivel:"ok",nota:"A "+tN(vel,0)+" mL/h."},
   {lab:"Síntomas en la sesión",val:"1–2 g en 10–20 min",nivel:"warn",nota:"Parestesias peribucales o calambres: baja el flujo de entrada o sube la relación sangre:ACD-A, y da gluconato IV."}]},
 formula:'<b>Ca corregido</b> = Ca total + 0.8 × (4 − albúmina g/dL). <b>Ca iónico</b> mg/dL = mmol/L × 4.008.<br>Gluconato de calcio 10 %: 93 mg Ca elemental por ámpula de 10 mL (0.23 mmol/mL); mg/mL = ámpulas × 93 / (ámpulas × 10 + diluyente).',
 ref:"Cervantes, AJKD 2023;81:475 · ASFA 9.ª ed. 2023 · Payne, BMJ 1973;4:643 (corrección por albúmina)"};

/* ---------- 5. INDICACIONES ASFA (tabla buscable) ----------
   [enfermedad, situación, procedimiento, categoría, grado, esquema/nota]. ASFA 9.ª ed. 2023 salvo nota.
   * = grado no confirmado con la ficha original en esta revisión. */
const PLX_ASFA=[
 ["Anti-MBG (Goodpasture)","Hemorragia alveolar","TPE","I","1C","Diaria 1–1.5 VP; 10–20 sesiones o hasta anti-MBG negativo. PFC si hay HAD."],
 ["Anti-MBG (Goodpasture)","Sin diálisis","TPE","I","1B","Con CFM y glucocorticoides (KDIGO 2021)."],
 ["Anti-MBG (Goodpasture)","En diálisis, sin HAD","TPE","III","2B","100 % de semilunas y diálisis: poca recuperación renal."],
 ["Vasculitis ANCA (MPA/GPA/limitada al riñón)","Cr ≥ 5.7 mg/dL o diálisis","TPE","II","1B","Ficha interina 2020 (bajó de I 1A tras PEXIVAS). KDIGO 2024: considerar si Cr > 5.7. La 10.ª ed. cambió la ficha ANCA: verifica."],
 ["Vasculitis ANCA (MPA/GPA/limitada al riñón)","Hemorragia alveolar","TPE","III","2C*","Interina 2020: aún I (1C); bajó en 2023. Sanna 2026: sin menos mortalidad en HAD grave. KDIGO 2024: considerar si hay hipoxemia."],
 ["PTT inmune","ADAMTS13 < 10 %","TPE","I","1A","Diaria con PFC + esteroides + caplacizumab ± rituximab."],
 ["MAT por complemento (SHU atípico)","Autoanticuerpos anti-factor H","TPE","I","2C","Con inmunosupresión; anti-C5 según caso."],
 ["MAT por complemento (SHU atípico)","Variantes genéticas del complemento","TPE","III","2C","Puente hasta eculizumab o ravulizumab."],
 ["SHU por E. coli productora de Shiga","Grave (neurológico)","TPE","III","2C","No de rutina."],
 ["MAT por fármacos","Ticlopidina","TPE","I","2B*","Clopidogrel: III; gemcitabina y quinina: IV (por confirmar)."],
 ["MAT asociada a trasplante de células hematopoyéticas","—","TPE","III","2C","Considera anti-C5."],
 ["Hiperviscosidad por gammapatía","Sintomática","TPE","I","1B","1–3 sesiones de 1–1.5 VP; no transfundir antes."],
 ["Hiperviscosidad por gammapatía","Profilaxis antes de rituximab (IgM alta)","TPE","I","1C","Evita el brote de IgM."],
 ["Mieloma: riñón de cilindros","—","TPE","II","2B","Junto con quimioterapia; la evidencia es mixta."],
 ["Crioglobulinemia","Grave o sintomática","TPE","II","2A","Cada 1–3 días, 3–8 sesiones; reposición tibia. DFPP también."],
 ["Trasplante renal ABO compatible","Rechazo humoral","TPE","I","1B","C/24–48 h, 5–6 sesiones + IVIG 100 mg/kg tras cada una."],
 ["Trasplante renal ABO compatible","Desensibilización, donante vivo","TPE","I","1B","Hasta prueba cruzada negativa."],
 ["Trasplante renal ABO incompatible","Desensibilización, donante vivo","TPE","I","1B","Meta de título de isoaglutininas según el centro."],
 ["Trasplante renal ABO incompatible","Rechazo humoral","TPE","II","1B","Vigila títulos."],
 ["GEFS recurrente en el injerto","—","TPE","I","1B","3 diarias, luego espaciar por proteinuria; a menudo con rituximab."],
 ["GEFS en riñón nativo","Resistente a esteroides","TPE","III","2C","Poca evidencia."],
 ["Nefropatía IgA","Semilunar (rápidamente progresiva)","TPE","III","2B","Sin beneficio claro."],
 ["Lupus","Grave, extrarrenal","TPE","II","2C","Nefritis lúpica: IV (1B)."],
 ["Síndrome antifosfolípido catastrófico","—","TPE","I","2C","Con anticoagulación y esteroides."],
 ["Guillain-Barré","Primario","TPE","I","1A","5–6 sesiones en 10–14 días; igual que IVIG. No las sumes."],
 ["Polineuropatía desmielinizante inflamatoria crónica","—","TPE","I","1B","Mantenimiento según respuesta."],
 ["Miastenia gravis","Aguda / corto plazo","TPE","I","1B","Crisis o antes de timectomía; largo plazo: II (1B)."],
 ["Lambert-Eaton","—","TPE","II","2C",""],
 ["Neuromielitis óptica (NMOSD)","Brote agudo","TPE","II","1B","9.ª ed. La 10.ª ed. (2026) cambió esta ficha; sentido no confirmado: verifica."],
 ["Esclerosis múltiple","Brote agudo sin respuesta a esteroides","TPE","II","1B",""],
 ["Encefalitis anti-receptor NMDA","—","TPE","I","1C",""],
 ["Falla hepática aguda","—","TPE de alto volumen","II","—*","10.ª ed. 2026: bajó de I (1A). 8–12 L o 15 % del peso ideal por sesión."],
 ["Falla hepática aguda","—","TPE de volumen estándar","II","—*","10.ª ed. 2026: subió de III. Puente a trasplante."],
 ["Enfermedad de Wilson","Fulminante","TPE","I","1C","Puente a trasplante."],
 ["Pancreatitis por hipertrigliceridemia","Grave","TPE","III","1C",""],
 ["Tormenta tiroidea","—","TPE","II","2C","Si falla el tratamiento médico."],
 ["Intoxicación por Amanita","—","TPE","II","2C",""],
 ["Anemia hemolítica por crioaglutininas","Grave","TPE","II","2C","Mantén al paciente tibio."],
 ["Sepsis con falla orgánica múltiple","—","TPE","III","2A*","9.ª ed. La 10.ª ed. separó subgrupos de sepsis: verifica. Sin beneficio demostrado en ECA."],
 ["Hipercolesterolemia familiar homocigota","—","Aféresis de LDL","I","1A","No es TPE: columna selectiva."]];
const PLX_CATTX={I:"1.ª línea",II:"2.ª línea",III:"individualizar",IV:"ineficaz o dañino"};
function plxTabla(back){held=null;MODE="dialog";clearAll();tallSet("herr");KEYNAV=null;$("#ttl").textContent="📋 Indicaciones ASFA";OVER=drawTitle;let q="",cat="";
 pn.innerHTML='<div class="who" data-mj>📋 INDICACIONES ASFA</div><div class="box small">Categoría I: primera línea · II: segunda línea · III: individualizar · IV: ineficaz o dañino. Grado 1–2 (fuerza) y A–C (calidad). Base: ASFA 9.ª ed. 2023. ⚠ La 10.ª ed. (sep 2026) cambió 9 categorías; las filas marcadas 10.ª ya lo reflejan, el resto: verifica.</div>'+
  '<input class="tin" type="search" id="plq" placeholder="Busca: anti-MBG, PTT, rechazo…" autocomplete="off">'+
  '<div class="row">'+["","I","II","III"].map(c=>'<button class="btn alt" data-cat="'+c+'">'+(c||"Todas")+'</button>').join("")+'</div><div id="tres"></div>'+
  '<div class="small">📖 Connelly-Smith, J Clin Apher 2023;38:77 · Balogun, J Clin Apher 2020;35:493 · Zantek, J Clin Apher 2026;41 Suppl 2:e70141 · Cai, Zhongguo Shuxue Zazhi 2026 (cambios de la 10.ª) · * por confirmar en la ficha original.</div><div class="row"><button class="btn alt" id="tcb">ATRÁS</button></div>';
 const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const pinta=()=>{const Q=norm(q),L=PLX_ASFA.filter(r=>(!cat||r[3]===cat)&&(!Q||norm(r.join(" ")).includes(Q)));
  $("#tres").innerHTML=(L.length?L:[]).map(r=>'<div class="tres '+(r[3]==="I"?"ok":r[3]==="II"?"warn":"bad")+'"><span><b>'+esc(r[0])+'</b> · '+esc(r[1])+'</span><b>Cat. '+r[3]+' · '+esc(r[4])+'</b><div class="small">'+esc(r[2])+' · '+esc(PLX_CATTX[r[3]])+(r[5]?' · '+esc(r[5]):'')+'</div></div>').join("")||'<div class="tres warn"><span>Sin coincidencias en 0 filas</span><b>prueba otra palabra</b></div>'};
 $("#plq").oninput=e=>{q=e.target.value;pinta()};pn.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;pinta()});pinta();
 $("#tcb").onclick=back;KEYA=back}

/* ---------- 6. TÉCNICA, ACCESOS Y COMPLICACIONES (láminas de lista) ---------- */
const plxLista=(tit,c,items)=>(x,f)=>{pFondo(x);pTit(x,tit,c);items.forEach((s,i)=>{const on=Math.floor(f/14)%items.length===i,Y=15+i*17;
 pPanel(x,4,Y,152,15,on?"#22406a":"#16283f");pPanel(x,7,Y+2,11,11,on?c:"#2a3a52");pTxt(x,String(i+1),12.5,Y+4,on?PXO:TPAL.dim,7,{al:"c",ol:false});pTxt(x,s,22,Y+4,on?"#ffffff":"#c8d8e8",7,{max:132})})};
const PLX_LT=[
 {t:"<b>Centrífuga</b>: separa por densidad; saca ≈ 80 % del plasma que pasa, funciona con Qb bajo y venas periféricas. Usa citrato ACD-A. Baja un poco las plaquetas.",
  dib:plxLista("CENTRÍFUGA",PLX_C.plasma,["separa por densidad","Qb 50–120 mL/min","venas periféricas posibles","anticoagulante: ACD-A"])},
 {t:"<b>Membrana</b> (filtro de plasma, poro ≈ 0.3 µm): se monta en una máquina de diálisis o TRRC. Necesita catéter y Qb 100–150; FF ≤ 30 %. Suele usar heparina.",
  dib:plxLista("MEMBRANA",PLX_C.hep,["poro ≈ 0.3 µm","catéter · Qb 100–150","FF de plasma ≤ 30 %","heparina (o citrato)"])},
 {t:"<b>Acceso</b>: venas periféricas de buen calibre (centrífuga) o catéter de doble luz rígido. Para series largas, catéter tunelizado. El catéter suma infección y trombosis.",
  dib:plxLista("ACCESO",TPAL.azul,["periférico: centrífuga","catéter doble luz","serie larga: tunelizado","riesgo: infección, trombo"])},
 {t:"<b>Complicaciones</b>: hipocalcemia por citrato (la más común), hipotensión, reacciones al PFC (urticaria, anafilaxia, TRALI), coagulopatía, infección y trombosis del catéter.",
  dib:plxLista("COMPLICACIONES",TPAL.bad,["hipocalcemia (citrato)","hipotensión · vasovagal","PFC: alergia, TRALI","coagulopatía · infección"])},
 {t:"<b>IECA</b>: la albúmina (activador de precalicreína) y algunas membranas o columnas liberan bradicinina; el IECA impide degradarla: rubor, hipotensión. Suspende el IECA 24–48 h antes.",
  dib:plxLista("IECA Y BRADICININA",TPAL.naranja,["albúmina, columnas","bradicinina ↑","IECA: no se degrada","suspende 24–48 h antes"])}];
/* Hoja de guardia: antes, durante y después de la sesión */
const PLX_GUARDIA=[
 {t:"<b>Antes de conectar</b>: indicación y categoría ASFA, consentimiento, acceso, Hb, plaquetas, fibrinógeno, Ca iónico, K y Mg. Suspende el IECA 24–48 h. Anticuerpos y fármacos: al terminar.",
  dib:plxLista("ANTES",TPAL.azul,["indicación · consentimiento","Hb, plaq., fibrinógeno, Ca","IECA fuera 24–48 h","fármacos: después"])},
 {t:"<b>Reposición</b>: albúmina 5 % de base. PFC si es el tratamiento (PTT, SHUa como puente) o al final si hay HAD, biopsia o cirugía < 72 h o fibrinógeno < 100 mg/dL.",
  dib:plxLista("¿CON QUÉ REPONGO?",PLX_C.pfc,["albúmina 5 %: base","PTT / SHUa: PFC","HAD, biopsia: PFC al final","fibrinógeno < 100: PFC"])},
 {t:"<b>Durante</b>: TA y FC cada 15 min; Ca iónico cada 30–60 min. Hipotensión: pausa, volumen y busca la causa: vasovagal, IECA, sangrado, anafilaxia o TRALI.",
  dib:plxLista("DURANTE",TPAL.warn,["TA y FC c/15 min","Ca iónico c/30–60 min","parestesias: citrato","hipotensión: pausa"])},
 {t:"<b>Reacción grave</b> (estridor, hipotensión, urticaria extensa): detén la bomba, adrenalina IM 0.5 mg, O₂ y cristaloide. Urticaria aislada: pausa y antihistamínico.",
  dib:plxLista("REACCIÓN",TPAL.bad,["detén la bomba","adrenalina IM 0.5 mg","O₂ · cristaloide","urticaria sola: pausa"])},
 {t:"<b>Después</b>: fibrinógeno antes de la siguiente sesión; si < 100 mg/dL, espacia o usa PFC parcial. Anota volumen, reposición, eventos y el blanco (anticuerpo, plaquetas).",
  dib:plxLista("DESPUÉS",TPAL.ok,["fibrinógeno pre-sesión","< 100: espacia o PFC","anota eventos","mide el blanco"])}];

/* ---------- 7. CASOS ---------- */
function plxMon(st){const r=[];
 if(st.tas!=null)r.push(["TA sistólica",st.tas+" mmHg",st.tas<90?"bad":st.tas<105?"warn":"ok"]);
 if(st.spo2!=null)r.push(["SpO₂",st.spo2+" %",st.spo2<88?"bad":st.spo2<93?"warn":"ok"]);
 if(st.cai!=null)r.push(["Ca iónico",tN(st.cai,2)+" mmol/L",st.cai<.9?"bad":st.cai<1.05?"warn":"ok"]);
 if(st.fib!=null)r.push(["Fibrinógeno",st.fib+" mg/dL",st.fib<100?"bad":st.fib<150?"warn":"ok"]);
 if(st.plt!=null)r.push(["Plaquetas",tN(st.plt,0)+" mil",st.plt<50?"bad":st.plt<150?"warn":"ok"]);
 if(st.cr!=null)r.push(["Creatinina",tN(st.cr,1)+" mg/dL",st.cr>4?"bad":st.cr>1.5?"warn":"ok"]);
 if(st.ac!=null)r.push([st.acl||"Anticuerpo",st.ac+" % basal",st.ac>60?"bad":st.ac>30?"warn":"ok"]);
 if(st.sx)r.push(["Paciente",st.sx,/estable|mejor|sin |recupera|remisi/.test(st.sx)?"ok":"warn"]);return r}
function plxCv(x,st){const P=TPAL;x.fillStyle=P.scr;x.fillRect(0,0,320,192);plxPx(x,0,0,160,10,PLX_C.panel);plxTx(x,"MONITOR DE AFÉRESIS",3,1.5,"#9fe8ff",9);
 const t=Date.now(),bars=[["Ac",st.ac,100,"#d9b3ff",v=>v>60?P.bad:v>30?P.warn:P.ok],["Fib",st.fib,400,"#f3d35b",v=>v<100?P.bad:v<150?P.warn:P.ok],["Ca",st.cai==null?null:st.cai*100,130,"#8fe3c8",v=>v<90?P.bad:v<105?P.warn:P.ok],
  ["Plt",st.plt,300,"#ffb3b3",v=>v<50?P.bad:v<150?P.warn:P.ok],["Cr",st.cr==null?null:st.cr*10,80,"#9fe8ff",v=>v>40?P.bad:v>15?P.warn:P.ok]].filter(b=>b[1]!=null);
 bars.forEach((b,i)=>{const X=8+i*30,H=54,h=Math.max(1,Math.min(1,b[1]/b[2])*H);plxTx(x,b[0],X+3,14,b[3],8);plxPx(x,X,22,18,H,"#0e1c2c");plxPx(x,X+1,22+H-h,16,h,b[4](b[1]));plxTx(x,b[0]==="Ca"?tN(b[1]/100,2):b[0]==="Cr"?tN(b[1]/10,1):tN(b[1],0),X+1,77,b[4](b[1]),8)});
 const rep=st.rep||"alb",c=rep==="pfc"?PLX_C.pfc:PLX_C.alb;plxBolsa(x,138,30,12,24,c,.8,"");plxTx(x,rep==="pfc"?"PFC":rep==="mez"?"ALB+P":"ALB",132,56,c,7);
 if(st.hem){for(let k=0;k<3;k++)plxPx(x,140+((t/200+k*5)%10)-2,66+k*4,2,2,PLX_C.sangre);plxTx(x,"HAD",134,80,PLX_C.sangre,7)}
 plxPx(x,0,86,160,10,PLX_C.panel);plxTx(x,st.sx?String(st.sx).slice(0,30):"",3,87.5,"#bcd8f0",8)}
const plxSt=o=>Object.assign({rep:"alb"},o);
const PLX_CASOS=[
{id:"plx_c1",titulo:"Anti-MBG con hemorragia alveolar",
 intro:'Hombre de 24 años, fumador. Hemoptisis, SpO₂ 86 % con O₂, Cr 4.1 mg/dL, anti-MBG positivo. Biopsia renal hace 24 h.',
 st:plxSt({tas:118,spo2:86,fib:320,plt:210,cr:4.1,ac:100,acl:"Anti-MBG",hem:1,sx:"hemoptisis, disnea"}),monitor:plxMon,canvas:plxCv,
 nodos:{n1:{t:"¿Qué indicas hoy?",
  op:[{t:"TPE diaria con PFC al final, CFM y metilprednisolona",pts:2,sig:"n2",ef:st=>{st.ac=40;st.spo2=91;st.fib=210;st.rep="mez";st.sx="menos hemoptisis"},fb:"Correcto. ASFA I (1C). El PFC al final repone factores por la HAD y la biopsia de ayer."},
   {t:"Esperar el informe de la biopsia antes de la TPE",pts:0,sig:"n2",ef:st=>{st.spo2=80;st.cr=5.2;st.sx="más hemoptisis"},fb:"Retrasar la TPE en anti-MBG empeora el pronóstico renal y pulmonar. El anticuerpo positivo con HAD basta para iniciar."},
   {t:"TPE en días alternos con albúmina y rituximab hoy",pts:0,sig:"n2",ef:st=>{st.ac=70;st.fib=150;st.spo2=85;st.sx="sangrado persiste"},fb:"Con HAD y biopsia reciente, la albúmina sola deja sin factores. El rituximab antes de la TPE se pierde."}]},
  n2:{t:"Día 3: fibrinógeno 90 mg/dL antes de la sesión. ¿Qué haces?",pre:st=>{st.fib=90},
  op:[{t:"Crioprecipitado y continuar la sesión solo con albúmina",pts:1,sig:"n3",ef:st=>{st.fib=120;st.ac=Math.max(15,st.ac-20)},fb:"Corrige el fibrinógeno, pero la albúmina vuelve a bajarlo y no repone otros factores."},
   {t:"Suspender la TPE hasta normalizar el fibrinógeno",pts:0,sig:"n3",ef:st=>{st.fib=240;st.ac=Math.min(100,st.ac+25);st.spo2=86;st.sx="rebote de anticuerpo"},fb:"El anticuerpo rebota y vuelve la hemorragia. Mejor reponer con PFC que suspender."},
   {t:"Reponer en parte con PFC y repetir el fibrinógeno",pts:2,sig:"n3",ef:st=>{st.fib=170;st.rep="mez";st.ac=Math.max(15,st.ac-20)},fb:"Correcto. Fibrinógeno < 100 con HAD: repón con plasma (parcial o total) y sigue la serie."}]},
  n3:{t:"¿Hasta cuándo sigues la TPE?",
  op:[{t:"Hasta que el anti-MBG sea negativo (unos 14 días)",pts:2,sig:"fin",ef:st=>{st.ac=5;st.spo2=96;st.cr=2.6;st.hem=0;st.sx="estable, sin hemoptisis"},fb:"Correcto. KDIGO 2021: TPE diaria hasta anti-MBG negativo (≈ 14 días) con CFM y esteroides."},
   {t:"Cinco sesiones fijas y luego solo inmunosupresión",pts:0,sig:"fin",ef:st=>{st.ac=45;st.sx="anti-MBG aún positivo"},fb:"Cinco sesiones pueden no bastar. La guía pide seguir hasta que el anticuerpo sea negativo."},
   {t:"Solo hasta que ceda la hemoptisis, sin medir el anticuerpo",pts:0,sig:"fin",ef:st=>{st.ac=55;st.sx="riesgo de recaída"},fb:"Sin medir el anticuerpo no sabes si hay actividad. Mídelo cada 1–3 días."}]}},
 fin:st=>"Anti-MBG "+st.ac+" % del basal; Cr "+tN(st.cr,1)+". Regla: TPE diaria con PFC si hay HAD o biopsia reciente, hasta anticuerpo negativo.",
 ref:"ASFA 9.ª ed. 2023 (anti-MBG: HAD I 1C) · KDIGO 2021 GN, Kidney Int 2021;100:S1 · Cervantes, AJKD 2023"},
{id:"plx_c2",titulo:"Vasculitis ANCA con creatinina alta (PEXIVAS)",
 intro:'Mujer de 66 años, MPO-ANCA positivo. Cr 6.2 mg/dL (basal 0.9 hace 2 meses), oliguria, sin hemorragia alveolar. Biopsia: semilunas en 60 %.',
 st:plxSt({tas:150,spo2:97,fib:380,plt:330,cr:6.2,ac:100,acl:"MPO-ANCA",sx:"oliguria"}),monitor:plxMon,canvas:plxCv,
 nodos:{n1:{t:"¿Cuál es tu plan de inducción?",
  op:[{t:"Siete sesiones de TPE obligatorias y esteroide a dosis plena",pts:1,sig:"n2",ef:st=>{st.ac=50;st.sx="infección urinaria"},fb:"La TPE es opcional aquí y la dosis plena de esteroide da más infecciones sin más eficacia (PEXIVAS)."},
   {t:"Esteroide reducido + rituximab o CFM; valorar la TPE",pts:2,sig:"n2",ef:st=>{st.ac=60;st.sx="inducción iniciada"},fb:"Correcto. KDIGO 2024: TPE no rutinaria; considérala con Cr > 5.7 o HAD. PEXIVAS apoya el esquema reducido de esteroide."},
   {t:"Solo TPE diaria; inmunosupresión si no responde",pts:0,sig:"n2",ef:st=>{st.ac=85;st.cr=7;st.sx="sin respuesta"},fb:"La TPE sin inmunosupresión no detiene la producción de ANCA: el rebote es la regla."}]},
  n2:{t:"Decides TPE. ¿Con qué repones?",
  op:[{t:"Albúmina 5 %: no hay sangrado ni biopsia reciente",pts:2,sig:"n3",ef:st=>{st.fib=150;st.rep="alb"},fb:"Correcto. Sin HAD ni biopsia en 72 h, la albúmina basta; vigila el fibrinógeno."},
   {t:"Solución salina sola: más barata y no reacciona",pts:0,sig:"n3",ef:st=>{st.tas=88;st.sx="hipotensión, edema"},fb:"La salina sola no sostiene la presión oncótica: hipotensión y edema. Como mucho, 30 % de la mezcla."},
   {t:"PFC en todas las sesiones para no perder inmunoglobulinas",pts:0,sig:"n3",ef:st=>{st.fib=330;st.rep="pfc";st.cai=.88;st.sx="parestesias"},fb:"El PFC añade citrato, alergias y TRALI sin beneficio aquí. No se usa para reponer IgG."}]},
  n3:{t:"¿Cuándo das el rituximab respecto a la TPE?",
  op:[{t:"Al terminar una sesión, dejando 48 h hasta la siguiente",pts:2,sig:"fin",ef:st=>{st.ac=20;st.cr=3.4;st.sx="mejor, diuresis"},fb:"Correcto. Así la TPE no retira el rituximab recién infundido."},
   {t:"Una hora antes de la sesión, para cuidar el horario",pts:0,sig:"fin",ef:st=>{st.ac=45;st.cr=4.6;st.sx="respuesta lenta"},fb:"La sesión retira ≈ 60 % del rituximab que acabas de poner."},
   {t:"Diferirlo hasta terminar las 7 sesiones de la serie",pts:1,sig:"fin",ef:st=>{st.ac=30;st.cr=3.9;st.sx="mejora lenta"},fb:"Es seguro, pero retrasa la inducción dos semanas. Mejor intercalarlo después de una sesión."}]}},
 fin:st=>"Cr final "+tN(st.cr,1)+" mg/dL. KDIGO 2024: TPE no rutinaria en ANCA; considerar con Cr > 5.7 o HAD con hipoxemia. Ley anterior: TPE de rutina (MEPEX).",
 ref:"KDIGO 2024 ANCA, Kidney Int 2024;105:S71 · PEXIVAS, NEJM 2020;382:622 · ASFA ficha interina, J Clin Apher 2020;35:493"},
{id:"plx_c3",titulo:"PTT inmune: plasma y caplacizumab",
 intro:'Mujer de 34 años. Confusión, plaquetas 11 mil, esquistocitos, LDH 1900 U/L, Cr 1.4. PLASMIC 7. ADAMTS13 pendiente.',
 st:plxSt({tas:128,fib:310,plt:11,cr:1.4,ac:100,acl:"Anti-ADAMTS13",sx:"confusión"}),monitor:plxMon,canvas:plxCv,
 nodos:{n1:{t:"¿Qué inicias mientras llega ADAMTS13?",
  op:[{t:"TPE diaria con PFC, metilprednisolona y caplacizumab",pts:2,sig:"n2",ef:st=>{st.plt=78;st.rep="pfc";st.cai=.96;st.sx="más alerta"},fb:"Correcto. ASFA I (1A). ISTH 2020: TPE + esteroide + caplacizumab, y considera rituximab."},
   {t:"Transfundir plaquetas para colocar el catéter y luego TPE",pts:0,sig:"n2",ef:st=>{st.plt=14;st.sx="cefalea, más confusión"},fb:"Las plaquetas pueden avivar la trombosis; solo si hay sangrado grave. Un operador experto coloca el catéter sin ellas."},
   {t:"TPE con albúmina 5 % hasta confirmar la deficiencia",pts:0,sig:"n2",ef:st=>{st.plt=15;st.rep="alb";st.sx="sin mejoría"},fb:"En PTT el beneficio viene del ADAMTS13 del plasma: la albúmina no lo aporta."}]},
  n2:{t:"Día 5: plaquetas 165 mil y 172 mil dos días seguidos, LDH casi normal. ¿Ahora?",pre:st=>{st.plt=168},
  op:[{t:"Suspender TPE y caplacizumab el mismo día por remisión",pts:0,sig:"fin",ef:st=>{st.plt=40;st.ac=70;st.sx="recaída al día 9"},fb:"Sin caplacizumab ni inmunosupresión, la recaída temprana es frecuente (HERCULES)."},
   {t:"Seguir con TPE diaria hasta normalizar ADAMTS13",pts:1,sig:"fin",ef:st=>{st.cai=.9;st.sx="catéter, parestesias"},fb:"Muchas sesiones de más: más catéter y citrato. ADAMTS13 se sigue con caplacizumab e inmunosupresión."},
   {t:"Parar la TPE; seguir caplacizumab y dar rituximab",pts:2,sig:"fin",ef:st=>{st.ac=10;st.sx="remisión"},fb:"Correcto. Caplacizumab ≥ 30 días tras la última TPE y hasta ADAMTS13 > 20–30 %."}]}},
 fin:st=>"Plaquetas "+tN(st.plt,0)+" mil. PTT: TPE con plasma diaria hasta plaquetas > 150 mil × 2 días, más esteroide, caplacizumab y rituximab.",
 ref:"ASFA 9.ª ed. 2023 (PTT I 1A) · ISTH PTT, J Thromb Haemost 2020;18:2496 · HERCULES, NEJM 2019;380:335"},
{id:"plx_c4",titulo:"SHU atípico posparto",
 intro:'Mujer de 29 años, 6 días posparto. MAT con plaquetas 42 mil, LDH 1400, Cr 5.8 mg/dL y anuria. ADAMTS13 llega en 58 %. Ya recibió 2 TPE con PFC.',
 st:plxSt({tas:162,plt:42,cr:5.8,fib:300,rep:"pfc",sx:"anuria, en HD"}),monitor:plxMon,canvas:plxCv,
 nodos:{n1:{t:"ADAMTS13 58 %. ¿Qué cambias?",
  op:[{t:"Seguir TPE diaria con PFC por tiempo indefinido",pts:1,sig:"n2",ef:st=>{st.plt=70;st.sx="MAT parcial, anuria"},fb:"La TPE es puente; en SHU por complemento el tratamiento de base es el bloqueo de C5."},
   {t:"Rituximab y esteroide como si fuera PTT y seguir PFC",pts:0,sig:"n2",ef:st=>{st.plt=55;st.sx="sin mejoría"},fb:"No es PTT: con ADAMTS13 58 %, el rituximab no bloquea el complemento."},
   {t:"Anti-C5 con vacuna y profilaxis, y parar la TPE",pts:2,sig:"n2",ef:st=>{st.plt=150;st.cr=3.1;st.sx="diuresis, mejor"},fb:"Correcto. ADAMTS13 > 10 % descarta PTT: eculizumab o ravulizumab, vacuna antimeningocócica y antibiótico."}]},
  n2:{t:"Hoy le toca eculizumab y también una última TPE ya programada. ¿Cómo?",
  op:[{t:"Eculizumab antes de la sesión y no agregar dosis después",pts:0,sig:"fin",ef:st=>{st.plt=110;st.sx="LDH vuelve a subir"},fb:"La TPE retira el eculizumab recién puesto: bloqueo incompleto del complemento."},
   {t:"Hacer la TPE y dar una dosis extra al terminar",pts:2,sig:"fin",ef:st=>{st.plt=180;st.cr=2.4;st.sx="estable, sin diálisis"},fb:"Correcto. Ficha técnica: 300–600 mg de eculizumab en los 60 min tras la TPE."},
   {t:"Cancelar la TPE y dar el eculizumab a la dosis habitual",pts:2,sig:"fin",ef:st=>{st.plt=175;st.cr=2.5;st.sx="estable, sin diálisis"},fb:"También válido: si ya inicia anti-C5 y no hay otra indicación, la TPE ya no aporta."}]}},
 fin:st=>"Cr "+tN(st.cr,1)+" mg/dL. SHU atípico: TPE con PFC solo como puente; anti-C5 en cuanto ADAMTS13 > 10 %.",
 ref:"ASFA 9.ª ed. 2023 (MAT por complemento) · KDIGO Controversies aHUS, Kidney Int 2017;91:539 · Fichas técnicas de eculizumab y ravulizumab"},
{id:"plx_c5",titulo:"Hiperviscosidad por Waldenström",
 intro:'Hombre de 71 años. Cefalea, visión borrosa, epistaxis; fondo de ojo con venas en salchicha. IgM 6.8 g/dL, Hb 7.4 g/dL.',
 st:plxSt({tas:146,fib:290,plt:160,cr:1.3,ac:100,acl:"IgM",sx:"visión borrosa, cefalea"}),monitor:plxMon,canvas:plxCv,
 nodos:{n1:{t:"¿Qué haces primero?",
  op:[{t:"Transfundir dos paquetes globulares primero",pts:0,sig:"n2",ef:st=>{st.sx="somnolencia, peor"},fb:"Transfundir antes de bajar la IgM sube aún más la viscosidad. Primero TPE."},
   {t:"TPE urgente con albúmina y luego tratar el clon",pts:2,sig:"n2",ef:st=>{st.ac=35;st.sx="ve mejor, sin cefalea"},fb:"Correcto. ASFA I (1B). La IgM es 75 % intravascular: una sesión la baja mucho."},
   {t:"Rituximab inmediato para frenar la producción de la IgM",pts:0,sig:"n2",ef:st=>{st.ac=120;st.sx="confusión"},fb:"Con IgM alta, el rituximab solo puede provocar un brote de IgM. Primero TPE."}]},
  n2:{t:"Tras una sesión, sin síntomas. ¿Plan?",
  op:[{t:"Tratar el clon ya; TPE si recurren los síntomas",pts:2,sig:"fin",ef:st=>{st.ac=30;st.sx="estable"},fb:"Correcto. La TPE es puente; el tratamiento es del clon. Profilaxis con TPE antes de rituximab si la IgM sigue alta."},
   {t:"Iniciar rituximab solo, sin quimioterapia",pts:1,sig:"fin",ef:st=>{st.ac=70;st.sx="brote de IgM"},fb:"Con IgM aún alta, el rituximab solo puede dar brote. Combina o protege con TPE."},
   {t:"TPE semanal como tratamiento único y vigilar la IgM",pts:0,sig:"fin",ef:st=>{st.ac=80;st.sx="síntomas recurrentes"},fb:"Sin tratar el clon, la IgM vuelve a subir en días."}]}},
 fin:st=>"IgM "+st.ac+" % del basal. Hiperviscosidad: TPE primero, no transfundir antes, y tratar el clon.",
 ref:"ASFA 9.ª ed. 2023 (hiperviscosidad I 1B; profilaxis antes de rituximab I 1C) · Cervantes, AJKD 2023"},
{id:"plx_c6",titulo:"Rechazo humoral agudo del injerto",
 intro:'Receptora de trasplante renal de donante vivo, 4 meses. Cr 1.2 → 2.5 mg/dL. DSA clase II MFI 11 000, biopsia con glomerulitis y capilaritis, C4d+.',
 st:plxSt({tas:138,fib:330,cr:2.5,ac:100,acl:"DSA",sx:"Cr en ascenso"}),monitor:plxMon,canvas:plxCv,
 nodos:{n1:{t:"Banff 2022: rechazo humoral activo. ¿Qué indicas?",
  op:[{t:"Solo subir el tacrolimus y repetir la biopsia en un mes",pts:0,sig:"n2",ef:st=>{st.cr=3.3;st.ac=110;st.sx="Cr sigue subiendo"},fb:"El rechazo humoral activo necesita retirar anticuerpos y frenar su producción."},
   {t:"IVIG 2 g/kg hoy y empezar la TPE al día siguiente",pts:0,sig:"n2",ef:st=>{st.ac=70;st.cr=2.6;st.sx="respuesta parcial"},fb:"La TPE de mañana retira gran parte de la IVIG que pusiste. La dosis alta va al final."},
   {t:"TPE c/48 h × 5 con IVIG a dosis baja tras cada una",pts:2,sig:"n2",ef:st=>{st.ac=40;st.cr=1.8;st.sx="Cr bajando"},fb:"Correcto. ASFA I (1B). IVIG a dosis baja después de cada sesión."}]},
  n2:{t:"La paciente tomaba enalapril. En la 1.ª sesión: rubor e hipotensión a los 10 min. ¿Qué haces?",
  op:[{t:"Cambiar todo a PFC para evitar la albúmina",pts:0,sig:"fin",ef:st=>{st.tas=120;st.cai=.9;st.sx="parestesias"},fb:"El problema es el IECA. El PFC suma citrato, alergias y TRALI."},
   {t:"Pausar, dar líquidos y suspender el IECA 24–48 h",pts:2,sig:"fin",ef:st=>{st.tas=132;st.sx="estable"},fb:"Correcto. Reacción por bradicinina: el IECA impide degradarla. Sin IECA, las sesiones siguientes van bien."},
   {t:"Seguir igual con antihistamínico y paracetamol cada sesión",pts:1,sig:"fin",ef:st=>{st.tas=96;st.sx="hipotensión recurrente"},fb:"No es alergia: el antihistamínico no evita la reacción por bradicinina."}]}},
 fin:st=>"Cr "+tN(st.cr,1)+" mg/dL; DSA "+st.ac+" % del basal. TPE + IVIG baja después de cada sesión; suspende IECA antes.",
 ref:"ASFA 9.ª ed. 2023 (trasplante renal) · Banff 2022, Am J Transplant 2024;24:338 · Cervantes, AJKD 2023"},
{id:"plx_c7",titulo:"GEFS recurrente postrasplante",
 intro:'Hombre de 27 años con GEFS primaria que llegó a diálisis en 3 años. Trasplante de donante vivo; día 4: proteinuria 9 g/día, albúmina 2.4 g/dL.',
 st:plxSt({tas:142,fib:350,cr:1.6,ac:100,acl:"Proteinuria",sx:"edema, orina espumosa"}),monitor:plxMon,canvas:plxCv,
 nodos:{n1:{t:"¿Qué indicas?",
  op:[{t:"TPE diaria × 3, luego espaciada, más rituximab",pts:2,sig:"n2",ef:st=>{st.ac=40;st.fib=160;st.sx="proteinuria baja"},fb:"Correcto. ASFA I (1B). Cuanto antes, mejor respuesta. Muchos centros añaden rituximab."},
   {t:"Bolos de metilprednisolona y vigilar",pts:0,sig:"n2",ef:st=>{st.ac=95;st.sx="sin cambio"},fb:"Los esteroides solos rara vez inducen remisión en recurrencia de GEFS."},
   {t:"IECA a dosis máxima y biopsia a los 3 meses",pts:0,sig:"n2",ef:st=>{st.ac=110;st.cr=2.2;st.sx="síndrome nefrótico"},fb:"La recurrencia temprana destruye el injerto en meses: es urgente."}]},
  n2:{t:"Tras 6 sesiones, proteinuria 1.2 g/día, fibrinógeno 95 mg/dL. ¿Siguiente paso?",pre:st=>{st.fib=95},
  op:[{t:"Suspender de golpe porque ya respondió",pts:0,sig:"fin",ef:st=>{st.ac=60;st.sx="recaída"},fb:"La suspensión brusca se asocia a recaída. Retírala de forma gradual."},
   {t:"Mantener TPE diaria igual otras dos semanas con albúmina",pts:1,sig:"fin",ef:st=>{st.ac=10;st.fib=70;st.sx="hematoma del catéter"},fb:"La proteinuria baja, pero la albúmina diaria deja el fibrinógeno en 70: sangrado."},
   {t:"Espaciar según proteinuria y vigilar fibrinógeno",pts:2,sig:"fin",ef:st=>{st.ac=12;st.fib=180;st.sx="remisión parcial"},fb:"Correcto. Se reduce la frecuencia según la respuesta; con fibrinógeno < 100, espacia o usa PFC parcial."}]}},
 fin:st=>"Proteinuria "+st.ac+" % del basal. GEFS recurrente: TPE temprana, retiro gradual y vigilancia de fibrinógeno.",
 ref:"ASFA 9.ª ed. 2023 (GEFS recurrente I 1B) · KDIGO 2021 GN · Cervantes, AJKD 2023"},
{id:"plx_c8",titulo:"Crioglobulinemia con vasculitis grave",
 intro:'Mujer de 58 años con hepatitis C. Púrpura, úlceras en piernas, neuropatía y GN membranoproliferativa; Cr 2.9 mg/dL, C4 muy bajo.',
 st:plxSt({tas:150,fib:340,cr:2.9,ac:100,acl:"Criocrito",sx:"úlceras, púrpura"}),monitor:plxMon,canvas:plxCv,
 nodos:{n1:{t:"¿Qué tratamiento inicias?",
  op:[{t:"Solo antivirales de acción directa y esperar",pts:1,sig:"n2",ef:st=>{st.cr=3.4;st.sx="úlceras progresan"},fb:"Los antivirales son base, pero en vasculitis grave con GN tardan: añade rituximab y TPE."},
   {t:"TPE tibia + rituximab + antivirales de acción directa",pts:2,sig:"n2",ef:st=>{st.ac=40;st.cr=2.2;st.sx="púrpura cede"},fb:"Correcto. ASFA II (2A). Calienta la reposición: las crioglobulinas precipitan con el frío."},
   {t:"TPE con PFC a temperatura ambiente sin inmunosupresión",pts:0,sig:"n2",ef:st=>{st.ac=85;st.sx="acrocianosis"},fb:"Reposición fría precipita crioglobulinas y, sin rituximab, rebotan."}]},
  n2:{t:"En la 2.ª sesión aparece acrocianosis y la línea se ve espesa. ¿Qué haces?",
  op:[{t:"Calentar la línea y la albúmina, y bajar el flujo",pts:2,sig:"fin",ef:st=>{st.ac=25;st.sx="mejor, manos tibias"},fb:"Correcto. El calentador de línea evita la precipitación en el circuito."},
   {t:"Suspender la serie; solo rituximab y antivirales",pts:1,sig:"fin",ef:st=>{st.ac=55;st.sx="úlceras lentas"},fb:"Es seguro, pero pierdes el beneficio rápido de la TPE en enfermedad grave."},
   {t:"Seguir igual y dar heparina extra para que no se coagule",pts:0,sig:"fin",ef:st=>{st.ac=50;st.sx="hematoma"},fb:"La crioglobulina precipita por frío, no por falta de heparina: el problema es la temperatura."}]}},
 fin:st=>"Criocrito "+st.ac+" % del basal; Cr "+tN(st.cr,1)+". Crioglobulinemia grave: TPE tibia + rituximab + tratar la causa.",
 ref:"ASFA 9.ª ed. 2023 (crioglobulinemia II 2A) · KDIGO 2021 GN (GN por crioglobulinas) · Cervantes, AJKD 2023"},
{id:"plx_c9",titulo:"Guillain-Barré (resumen)",
 intro:'Hombre de 45 años, debilidad ascendente de 5 días, ya no camina sin ayuda. Capacidad vital 2.1 L. Sin disautonomía grave.',
 st:plxSt({tas:126,fib:300,cr:.9,sx:"no camina solo"}),monitor:plxMon,canvas:plxCv,
 nodos:{n1:{t:"¿Qué tratamiento inmunomodulador indicas?",
  op:[{t:"Metilprednisolona en bolos por 5 días",pts:0,sig:"n2",ef:st=>{st.sx="sigue igual"},fb:"Los esteroides no aceleran la recuperación en Guillain-Barré."},
   {t:"TPE: 5 sesiones en 10–14 días, con albúmina 5 %",pts:2,sig:"n2",ef:st=>{st.sx="mejoría en 2 semanas"},fb:"Correcto. ASFA I (1A). Igual de eficaz que IVIG."},
   {t:"IVIG 0.4 g/kg/día por 5 días (2 g/kg en total)",pts:2,sig:"n2",ef:st=>{st.sx="mejoría en 2 semanas"},fb:"También correcto: IVIG y TPE son equivalentes. Escoge según acceso y riesgos."}]},
  n2:{t:"Recibió IVIG completa y sigue igual al día 7. ¿Agregas TPE?",
  op:[{t:"Sí: TPE ya para sumar ambos efectos",pts:0,sig:"fin",ef:st=>{st.sx="sin beneficio extra"},fb:"La TPE tras IVIG la retira y no mejora el desenlace. No se combinan en serie."},
   {t:"Repetir IVIG completa de inmediato el mismo día",pts:0,sig:"fin",ef:st=>{st.sx="sin beneficio, trombosis"},fb:"Una segunda dosis temprana no mejoró el desenlace (SID-GBS) y suma eventos adversos."},
   {t:"No: soporte, capacidad vital y rehabilitación",pts:2,sig:"fin",ef:st=>{st.sx="recupera en semanas"},fb:"Correcto. La combinación secuencial no mostró beneficio; la recuperación puede tardar."}]}},
 fin:st=>"Guillain-Barré: TPE o IVIG, no ambas en serie. Inicia dentro de 2–4 semanas del inicio.",
 ref:"ASFA 9.ª ed. 2023 (GBS I 1A) · Walgaard, Lancet Neurol 2021;20:275 (SID-GBS)"},
{id:"plx_c11",titulo:"Reacción al plasma durante la TPE",
 intro:'Mujer de 41 años con PTT inmune, 3.ª TPE con PFC por centrífuga. A los 25 min: urticaria y prurito; TA 124/78, SpO₂ 97 %, sin estridor.',
 st:plxSt({tas:124,spo2:97,cai:1.05,plt:64,rep:"pfc",sx:"urticaria, prurito"}),monitor:plxMon,canvas:plxCv,
 nodos:{n1:{t:"¿Qué haces?",
  op:[{t:"Pausar, antihistamínico IV y reanudar lento si cede",pts:2,sig:"n2",ef:st=>{st.sx="urticaria cede"},fb:"Correcto. La urticaria aislada es la reacción más común al PFC: pausa, antihistamínico y reanuda si se resuelve."},
   {t:"Suspender la serie y reponer con albúmina desde hoy",pts:0,sig:"n2",ef:st=>{st.rep="alb";st.plt=48;st.sx="urticaria cede"},fb:"En PTT el plasma es el tratamiento: la albúmina no aporta ADAMTS13. Una urticaria leve no obliga a suspender."},
   {t:"Seguir al mismo flujo; la urticaria sola no importa",pts:0,sig:"n2",ef:st=>{st.tas=104;st.sx="angioedema labial"},fb:"Sin pausa ni tratamiento la reacción puede progresar. Pausa y trata antes de seguir."}]},
  n2:{t:"A los 10 min de reanudar: estridor, SpO₂ 84 %, TA 82/50. ¿Qué haces?",pre:st=>{st.spo2=84;st.tas=82;st.sx="estridor, hipotensión"},
  op:[{t:"Antihistamínico y esteroide IV, y seguir con el PFC lento",pts:0,sig:"n3",ef:st=>{st.tas=70;st.spo2=80;st.sx="choque"},fb:"En anafilaxia la adrenalina es el primer fármaco; antihistamínico y esteroide no revierten el choque ni el edema laríngeo."},
   {t:"Detener la bomba, adrenalina IM 0.5 mg, O₂ y volumen",pts:2,sig:"n3",ef:st=>{st.tas=112;st.spo2=95;st.sx="estable"},fb:"Correcto. Anafilaxia: detén la infusión, adrenalina IM 0.5 mg (repite en 5–15 min si hace falta), oxígeno y cristaloide."},
   {t:"Gluconato de calcio IV: es toxicidad por citrato",pts:0,sig:"n3",ef:st=>{st.cai=1.15;st.tas=76;st.sx="estridor persiste"},fb:"El citrato da parestesias y calambres, no estridor ni urticaria. Esto es anafilaxia: adrenalina."}]},
  n3:{t:"Ya estable. Mañana necesita otra TPE por la PTT. ¿Cómo sigues?",
  op:[{t:"Seguir con el mismo PFC: no suele repetirse",pts:0,sig:"fin",ef:st=>{st.tas=88;st.sx="nueva reacción"},fb:"Puede repetirse con el siguiente lote. Premedica, cambia el tipo de plasma y ten adrenalina a la mano."},
   {t:"Premedicar, plasma S/D si lo hay y medir IgA",pts:2,sig:"fin",ef:st=>{st.plt=120;st.sx="sesión sin reacción"},fb:"Correcto. El plasma tratado con solvente/detergente da menos reacciones. Si hay déficit de IgA con anti-IgA, pide plasma sin IgA."},
   {t:"Solo caplacizumab e inmunosupresión, sin plasma",pts:1,sig:"fin",ef:st=>{st.plt=95;st.sx="mejoría lenta"},fb:"Hay series sin TPE en centros expertos, pero la evidencia es limitada: el estándar sigue siendo el plasma."}]}},
 fin:st=>"TA "+st.tas+" mmHg. Urticaria: pausa y antihistamínico. Anafilaxia: adrenalina IM. En PTT el plasma sigue siendo el tratamiento.",
 ref:"Cervantes, AJKD 2023;81:475 · WAO anafilaxia, World Allergy Organ J 2020;13:100472 · ISTH PTT, J Thromb Haemost 2020;18:2496"},
{id:"plx_c10",titulo:"Hipocalcemia sintomática durante la sesión",
 intro:'Mujer de 52 años, 50 kg, en TPE por centrífuga con ACD-A y PFC (PTT). A los 40 min: parestesias peribucales, calambres; Ca iónico 0.82 mmol/L.',
 st:plxSt({tas:108,cai:.82,fib:280,plt:60,rep:"pfc",sx:"parestesias, calambres"}),monitor:plxMon,canvas:plxCv,
 nodos:{n1:{t:"¿Qué haces ahora?",
  op:[{t:"Diazepam para calambres; mismo flujo",pts:0,sig:"n2",ef:st=>{st.cai=.7;st.tas=86;st.sx="tetania, hipotensión"},fb:"El citrato sigue quelando calcio: tetania, hipotensión y riesgo de arritmia."},
   {t:"Bajar flujo y citrato, y dar gluconato 1–2 g IV",pts:2,sig:"n2",ef:st=>{st.cai=1.02;st.sx="sin parestesias"},fb:"Correcto. Menos citrato por minuto y calcio IV resuelven en minutos; vigila ECG si hay arritmia."},
   {t:"Suspender la sesión y retirar el catéter por reacción",pts:0,sig:"n2",ef:st=>{st.cai=.9;st.plt=45;st.sx="sesión perdida"},fb:"No es reacción alérgica: es citrato. Corregir y continuar salva la sesión que la PTT necesita."}]},
  n2:{t:"¿Cómo previenes en las siguientes sesiones?",
  op:[{t:"Cambiar el PFC por albúmina porque tiene menos citrato",pts:0,sig:"fin",ef:st=>{st.cai=1.1;st.plt=30;st.sx="PTT recae"},fb:"Menos citrato, pero en PTT el PFC es el tratamiento: no lo cambies."},
   {t:"Calcio oral 1 g antes de cada sesión",pts:1,sig:"fin",ef:st=>{st.cai=.95;st.sx="parestesias leves"},fb:"El calcio oral ayuda algo, pero con PFC suele hacer falta IV y monitoreo."},
   {t:"Gluconato en infusión y Ca iónico cada 30–60 min",pts:2,sig:"fin",ef:st=>{st.cai=1.08;st.sx="estable"},fb:"Correcto. Con PFC la carga de citrato es mayor: calcio profiláctico y medir."}]}},
 fin:st=>"Ca iónico "+tN(st.cai,2)+" mmol/L. Citrato: baja el flujo, gluconato IV, profilaxis con PFC y mide.",
 ref:"Cervantes, AJKD 2023;81:475 · ASFA 9.ª ed. 2023 · ISTH PTT 2020"}];

/* ---------- 8. LÁMINAS ---------- */
function plxFl(x,x0,y0,x1,c){x.strokeStyle=c;x.lineWidth=1;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y0);x.stroke();const s=x1>x0?-3:3;x.beginPath();x.moveTo(x1,y0);x.lineTo(x1+s,y0-2);x.lineTo(x1+s,y0+2);x.closePath();x.fillStyle=c;x.fill()}
function plxCurva(x,X0,Y0,W,H,f,c,n){x.strokeStyle=c;x.lineWidth=1;x.beginPath();for(let i=0;i<=(n||60);i++){const u=i/(n||60),y=f(u);i?x.lineTo(X0+u*W,Y0-y*H):x.moveTo(X0+u*W,Y0-y*H)}x.stroke()}
function plxRotor(x,cx,cy,r,f){x.fillStyle="#17283a";x.beginPath();x.arc(cx,cy,r+2,0,7);x.fill();x.fillStyle=PLX_C.sangre;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
 x.fillStyle="#f0e6d8";x.beginPath();x.arc(cx,cy,r*.62,0,7);x.fill();x.fillStyle=PLX_C.plasma;x.beginPath();x.arc(cx,cy,r*.56,0,7);x.fill();x.fillStyle="#17283a";x.beginPath();x.arc(cx,cy,r*.15,0,7);x.fill();
 for(let k=0;k<8;k++){const a=f/5+k*Math.PI/4;pB(x,cx+Math.cos(a)*r*.8-1,cy+Math.sin(a)*r*.8-1,2,2,"#7a1418");pB(x,cx+Math.cos(-a)*r*.35-1,cy+Math.sin(-a)*r*.35-1,2,2,"#fff7c0")}}
const PLX_L1=[
 {t:"La <b>centrífuga</b> gira y separa por densidad: glóbulos rojos afuera, capa leucoplaquetaria en medio y plasma adentro. Se aspira el plasma y regresan las células con la reposición.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CENTRÍFUGA: POR DENSIDAD",TPAL.txt);plxRotor(x,50,52,30,f);
   pTxt(x,"GR",86,24,PLX_C.sangre,7);pTxt(x,"leucos/plaq",86,36,"#f0e6d8",7);pTxt(x,"plasma →",86,48,PLX_C.plasma,7);
   for(let i=0;i<4;i++){const p=(f*1.5+i*12)%48;pB(x,104+p*.6,60,2,2,PLX_C.plasma)}pTxt(x,"a desecho",104,66,PLX_C.plasma,7)}},
 {t:"La <b>membrana</b> filtra: el plasma cruza poros de ≈ 0.3 µm y las células se quedan en la fibra. Si la fracción de filtración pasa de 30 %, la sangre se concentra: hemólisis y coagulación.",
  dib:(x,f)=>{pFondo(x);pTit(x,"MEMBRANA: POR TAMAÑO",TPAL.txt);pB(x,10,30,140,30,"#132b40","#2b4a6b");pB(x,10,44,140,2,"#9fe8ff");
   for(let i=0;i<10;i++){const p=(f*1.4+i*14)%136;pB(x,12+p,34,4,4,PLX_C.sangre)}
   for(let i=0;i<8;i++){const p=(f*1.2+i*17)%130,y=46+((f+i*5)%12);pB(x,14+p,y,2,2,PLX_C.plasma)}
   plxFl(x,12,22,60,PLX_C.sangre);pTxt(x,"sangre",64,18,PLX_C.sangre,7);pTxt(x,"plasma cruza ↓",50,64,PLX_C.plasma,7);pTxt(x,"FF ≤ 30 %",110,74,TPAL.warn,7)}},
 {t:"Comparación: la centrífuga saca más plasma por minuto y no depende del tamaño de la molécula; la membrana usa la máquina de diálisis que ya tienes, pero necesita catéter.",
  dib:(x,f)=>{pFondo(x);pTit(x,"¿CUÁL USO?",TPAL.txt);const L=[["eficiencia",.8,.3],["Qb bajo/periférico",.9,.2],["sin citrato",.3,.8],["en la unidad de HD",.3,.95]];
   pTxt(x,"centr.",84,14,PLX_C.plasma,7);pTxt(x,"membr.",118,14,PLX_C.hep,7);
   L.forEach((e,i)=>{const y=24+i*16,k=Math.min(1,f/25);pTxt(x,e[0],4,y,TPAL.txt,7);pB(x,84,y,30*e[1]*k,7,PLX_C.plasma);pB(x,118,y,30*e[2]*k,7,PLX_C.hep)})}}];
const PLX_L2=[
 {t:"Al recambiar, el plasma nuevo diluye al viejo: no sale todo. Tras 1 volumen plasmático queda 37 % (sale 63 %); tras 1.5 queda 22 %; tras 2, 14 %. Rinde cada vez menos.",
  dib:(x,f)=>{pFondo(x);pTit(x,"1 − e^−n",TPAL.txt);pB(x,14,14,136,66,"#0e1c2c","#2b4a6b");const k=Math.min(1,f/40);
   plxCurva(x,16,78,130*k,60,u=>Math.exp(-u*2*k),"#d9b3ff");[[.5,"1 VP: 37 %"],[.75,"1.5: 22 %"],[1,"2: 14 %"]].forEach((m,i)=>{if(k>=m[0]){const X=16+130*m[0]*1;pB(x,X,78-60*Math.exp(-2*m[0])-1,2,2,TPAL.warn);pTxt(x,m[1],X-36+i*4,20+i*9,TPAL.warn,7)}});pTxt(x,"volúmenes →",90,82,TPAL.dim,7)}},
 {t:"El <b>rebote</b>: la IgG está 45 % en vasos y 55 % fuera. Tras la sesión, el anticuerpo regresa del intersticio en 24–48 h. La IgM (75 % en vasos) rebota poco.",
  dib:(x,f)=>{pFondo(x);pTit(x,"REBOTE POR REDISTRIBUCIÓN",TPAL.txt);const c=(f%90)/90;pB(x,10,20,60,50,"#13253a","#2b4a6b");pB(x,90,20,60,50,"#0e1c2c","#2b4a6b");
   pTxt(x,"vascular",14,22,TPAL.txt,7);pTxt(x,"intersticio",94,22,TPAL.txt,7);const nv=c<.3?Math.round(9*(1-c/.3*0.63)):Math.round(3.3+5.7*.55*Math.min(1,(c-.3)/.6)),ne=c<.3?11:Math.round(11-5.7*.55*Math.min(1,(c-.3)/.6));
   for(let i=0;i<nv;i++)pB(x,16+(i%5)*10,34+Math.floor(i/5)*10,5,5,"#d9b3ff");for(let i=0;i<ne;i++)pB(x,96+(i%5)*10,34+Math.floor(i/5)*10,5,5,"#a07ad0");
   if(c>.3)plxFl(x,88,58,72,"#d9b3ff");pTxt(x,c<.3?"sesión: sale 63 %":"24–48 h: regresa",30,76,TPAL.warn,7)}},
 {t:"Por eso la IgG necesita <b>5 o más sesiones</b> cada 24–48 h, y siempre inmunosupresión: si no, la síntesis repone el anticuerpo. Mide el blanco (anti-MBG, DSA) para decidir cuándo parar.",
  dib:(x,f)=>{pFondo(x);pTit(x,"SERIE DE SESIONES",TPAL.txt);pB(x,10,14,140,66,"#0e1c2c","#2b4a6b");x.strokeStyle="#d9b3ff";x.lineWidth=1;x.beginPath();let y=1;const k=Math.min(1,f/50);
   for(let s=0;s<5;s++){const X=12+s*27;if(X>12+136*k)break;x.lineTo(X,78-60*y);y*=.37;x.lineTo(X,78-60*y);y=1-(1-y)*.45;y=Math.min(1,y);x.lineTo(X+26,78-60*(y-.04))}x.stroke();pTxt(x,"con inmunosupresión baja",34,70,TPAL.ok,7)}}];
const PLX_L3=[
 {t:"El <b>citrato</b> (ACD-A y PFC) atrapa el calcio iónico y así evita la coagulación en el circuito. En el paciente baja el Ca iónico: parestesias, calambres, arritmia.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CITRATO + Ca²⁺",TPAL.txt);for(let i=0;i<6;i++){const p=(f*1.6+i*24)%140,cerca=Math.abs(((f*1.6+i*24)%140)-70)<20;
   pB(x,10+p,34,5,5,PLX_C.acd);pB(x,10+((p+(cerca?4:20))%140),cerca?34:52,4,4,"#ffffff")}pTxt(x,"citrato",10,22,PLX_C.acd,7);pTxt(x,"Ca²⁺ libre",10,62,"#ffffff",7);pTxt(x,"quelado = no coagula",70,72,TPAL.ok,7)}},
 {t:"El hígado convierte cada citrato en bicarbonato. Con <b>falla hepática</b> o muchas sesiones con PFC, el citrato se acumula: hipocalcemia y alcalosis metabólica.",
  dib:plxLista("HÍGADO Y CITRATO",PLX_C.acd,["citrato → HCO₃⁻ (hígado)","↑ PFC = ↑ citrato","falla hepática: acumula","alcalosis · ↓ K · ↓ Mg"])},
 {t:"Prevención: gluconato de calcio en infusión (≈ 1 g por litro de albúmina o 1–1.6 g/h; más con PFC), flujo moderado y Ca iónico seriado. Síntomas: baja el flujo y da 1–2 g IV.",
  dib:(x,f)=>{pFondo(x);pTit(x,"Ca IÓNICO EN LA SESIÓN",TPAL.txt);pB(x,10,14,140,64,"#0e1c2c","#2b4a6b");pB(x,10,14+64*(1-.9/1.3),140,1,TPAL.bad);pTxt(x,"0.9",12,14+64*(1-.9/1.3)+2,TPAL.bad,7);
   const k=Math.min(1,f/50);plxCurva(x,12,78,136*k,64,u=>(1.15-.38*(1-Math.exp(-4*u*k)))/1.3,TPAL.warn);plxCurva(x,12,78,136*k,64,u=>(1.15-.1*(1-Math.exp(-4*u*k)))/1.3,TPAL.ok);
   pTxt(x,"sin calcio",100,52,TPAL.warn,7);pTxt(x,"con infusión",96,22,TPAL.ok,7)}}];
const PLX_L4=[
 {t:"La <b>albúmina 5 %</b> es la reposición estándar: sin riesgo de infección ni TRALI y casi sin citrato. Pero no trae factores de coagulación ni inmunoglobulinas.",
  dib:(x,f)=>{pFondo(x);pTit(x,"ALBÚMINA 5 %: ESTÁNDAR",TPAL.txt);plxBolsa(x,14,22,24,40,PLX_C.alb,.8-.2*((f%60)/60),"");
   ["sin TRALI","sin infección","casi sin citrato","sin factores ni IgG"].forEach((s,i)=>pTxt(x,(i<3?"✓ ":"✗ ")+s,52,22+i*12,i<3?TPAL.ok:TPAL.bad,7))}},
 {t:"<b>PFC obligatorio</b> cuando el plasma ES el tratamiento: PTT (aporta ADAMTS13) y SHU atípico mientras llega el anti-C5.",
  dib:(x,f)=>{pFondo(x);pTit(x,"PFC: EL TRATAMIENTO",TPAL.txt);plxBolsa(x,14,22,24,40,PLX_C.pfc,.8,"");for(let i=0;i<4;i++){const p=(f*1.2+i*15)%60;pB(x,48+p,40,3,3,"#fff2a8")}
   pTxt(x,"PTT → ADAMTS13",50,24,PLX_C.pfc,7);pTxt(x,"SHUa → puente",50,56,PLX_C.pfc,7)}},
 {t:"<b>PFC al final</b> de la sesión cuando hay riesgo de sangrado: hemorragia alveolar, biopsia o cirugía en las últimas 72 h, o fibrinógeno < 100 mg/dL tras sesiones diarias.",
  dib:plxLista("PFC AL FINAL SI…",PLX_C.pfc,["hemorragia alveolar","biopsia/cirugía < 72 h","fibrinógeno < 100 mg/dL","sangrado o coagulopatía"])},
 {t:"El PFC tiene costo: urticaria, anafilaxia, TRALI, sobrecarga y más citrato (≈ 15–20 mmol/L). Úsalo cuando hace falta, no para reponer IgG.",
  dib:plxLista("RIESGOS DEL PFC",TPAL.bad,["urticaria · anafilaxia","TRALI · sobrecarga","más citrato: ↓ Ca","infección (rara)"])}];
const PLX_L5=[
 {t:"Se retiran los fármacos con <b>volumen de distribución pequeño</b> y <b>alta unión a proteínas</b>: sobre todo anticuerpos monoclonales e IVIG, que están casi todos en el plasma.",
  dib:(x,f)=>{pFondo(x);pTit(x,"¿QUÉ SE RETIRA?",TPAL.txt);const L=[["rituximab",.63,TPAL.bad],["eculizumab",.63,TPAL.bad],["IVIG",.6,TPAL.bad],["ciclofosfamida",.1,TPAL.ok],["tacrolimus",.05,TPAL.ok]];
   L.forEach((e,i)=>{pTxt(x,e[0],6,18+i*14,TPAL.txt,7);pB(x,78,18+i*14,72,8,"#0e1c2c","#2b4a6b");pB(x,78,18+i*14,Math.round(72*e[1]*Math.min(1,f/30)),8,e[2])})}},
 {t:"Regla: <b>dalos al terminar</b> la sesión. Rituximab: espera 24–48 h o más a la siguiente. Eculizumab: dosis suplementaria tras cada TPE. IVIG: al final de la serie.",
  dib:plxLista("DESPUÉS DE LA SESIÓN",TPAL.ok,["rituximab: ≥ 24–48 h","eculizumab: suplemento","caplacizumab: SC diario","IVIG: al final"])}];

/* ---------- registro ---------- */
taller({id:"plex",icon:"🧫",titulo:"Recambio plasmático (PLEX/TPE)",
 desc:"Calculadora de sesión con equipo animado, cinética y rebote, citrato y calcio, fármacos, indicaciones ASFA, casos y láminas.",grupo:"2 · Terapias extracorpóreas",orden:60,
 abrir:back=>tMenu("🧫 RECAMBIO PLASMÁTICO",
  'Para prescribir en la guardia y estudiar. <b>1 VP retira ≈ 63 %</b>; albúmina 5 % de base; <b>PFC</b> en PTT, SHU atípico y riesgo de sangrado. Pantallas estilo equipo de aféresis, sin marcas.',
  [{icon:"🚨",t:"Hoja de guardia",d:"Antes, reposición, durante, reacción grave y después: en 5 láminas.",fn:b=>tLamina("Hoja de guardia de TPE",PLX_GUARDIA,b)},
   {icon:"🖥️",t:"Sesión de TPE (simulador)",d:"VP (Kaplan/Nadler), volumen, tiempo, reposición, citrato, fibrinógeno y rebote.",fn:b=>tCalc(PLX_SIM,b)},
   {icon:"📉",t:"Cinética y número de sesiones",d:"IgG vs IgM, rebote a 48 h, síntesis e inmunosupresión.",fn:b=>tCalc(PLX_CIN,b)},
   {icon:"🧂",t:"Citrato y calcio",d:"Ca corregido (mg/dL), iónico (mmol/L) y dilución del gluconato.",fn:b=>tCalc(PLX_CA,b)},
   {icon:"💊",t:"Fármacos y TPE",d:"Rituximab, IVIG, eculizumab, ravulizumab, caplacizumab.",fn:b=>tCalc(PLX_FARM,b)},
   {icon:"📋",t:"Indicaciones ASFA",d:"Busca por enfermedad: categoría, grado y esquema.",fn:b=>plxTabla(b)},
   {icon:"🔧",t:"Técnica, accesos y complicaciones",d:"Centrífuga vs membrana, catéter, anticoagulación, IECA.",fn:b=>tLamina("Técnica y complicaciones",PLX_LT,b)},
   {icon:"🩺",t:"Casos",d:"11 casos: anti-MBG, ANCA, PTT, SHUa, Waldenström, rechazo, GEFS, crio, GBS, citrato y reacción al PFC.",fn:b=>tCasos("Casos de recambio plasmático",PLX_CASOS,b)},
   {icon:"📖",t:"Láminas",d:"Centrífuga vs membrana, cinética y rebote, citrato y calcio, cuándo usar plasma, fármacos.",fn:b=>tMenu("📖 Láminas de TPE","",
    [{icon:"🌀",t:"Centrífuga vs membrana",fn:c=>tLamina("Centrífuga vs membrana",PLX_L1,c)},
     {icon:"📉",t:"Cinética de remoción y rebote",fn:c=>tLamina("Remoción y rebote",PLX_L2,c)},
     {icon:"🧂",t:"Citrato y calcio",fn:c=>tLamina("Citrato y calcio",PLX_L3,c)},
     {icon:"🟧",t:"¿Cuándo reponer con plasma?",fn:c=>tLamina("Albúmina o plasma",PLX_L4,c)},
     {icon:"💊",t:"Fármacos y TPE",fn:c=>tLamina("Fármacos y TPE",PLX_L5,c)}],b)}],back)});
