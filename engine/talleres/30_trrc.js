/* ================= 🩸 TALLER: Terapias continuas (TRRC/CRRT) =================
   Herramienta de guardia (prescribir / revisar) y aprendizaje con casos.
   Fuentes: KDIGO LRA 2012 §5.8.4 y borrador KDIGO 2026 LRA/AKD (dosis 20–25 mL/kg/h entregados,
   25–30 prescritos); Neyra & Tolwani, Semin Dial 2021;34:432-439 (dosis, FUN/BUN, downtime, FF);
   Juncos et al., Semin Dial 2021;34:411-415 (acceso, membranas, presiones del circuito);
   "Prescripción inicial de TRRC en adultos" SOHO 3.0 (Springer Healthcare México 2019, PDF de Alfredo:
   nomogramas de citrato, calcio y heparina, tabla de soluciones); RICH (Zarbock, JAMA 2020;324:1629);
   consenso Delphi de complicaciones metabólicas del citrato (Jacobs, Crit Care 2026;30:358);
   RENAL (NEJM 2009;361:1627) y su análisis de UF neta (Murugan, JAMA Netw Open 2019;2:e195418);
   ATN (NEJM 2008;359:7); STARRT-AKI (NEJM 2020;383:240); AKIKI 2 (Lancet 2021;397:1293);
   DOnE RRT (Katulka, Crit Care 2020;24:50); Jang & Awdishu, Semin Dial 2021;34:480 (fármacos);
   IVOIRE (Intensive Care Med 2013;39:1535); ASH 2018 TIH (Blood Adv 2018;2:3360); EXTRIP metformina (Crit Care Med 2015;43:1716);
   ESPEN 2021 nutrición en enfermedad renal (Clin Nutr 2021;40:1644); hiponatremia: Spasovski, Eur J Endocrinol 2014;170:G1.
   Revisión de experto (dic 2026): gluconato de calcio 10 % = 0.23 mmol/mL (la hoja SOHO imprime "46.6 mmol/L", que son mEq/100 mL);
   la tabla de soluciones SOHO mezcla mEq y mmol (comprobado por electroneutralidad); KUF verificado solo en PAES 1.4 m² (46).
   Las pantallas imitan el ESTILO de un monitor de TRRC: sin logotipos ni marcas. */

/* ---------- motor de cálculo (una sola fuente de verdad) ---------- */
function trrcNum(x,d){const n=+x;return isFinite(n)?n:d}
function trrcCalc(v){
 const peso=Math.max(1,trrcNum(v.peso,70)),hto=Math.min(.65,Math.max(.15,trrcNum(v.hto,30)/100));
 const mod=v.mod||"cvvhdf",anti=v.anti||"citrato";
 const qb=Math.max(10,trrcNum(v.qb,150));
 let qpre=Math.max(0,trrcNum(v.qpre,0)),qpost=Math.max(0,trrcNum(v.qpost,0)),qd=Math.max(0,trrcNum(v.qd,0));
 const quf=Math.max(0,trrcNum(v.quf,0)),aporte=Math.max(0,trrcNum(v.aporte,0)),diur=Math.max(0,trrcNum(v.diur,0));
 if(mod==="scuf"){qpre=0;qpost=0;qd=0}
 if(mod==="cvvhd"){qpost=0;qpre=0}
 if(mod==="cvvh"){qd=0}
 const citc=Math.max(5,trrcNum(v.citc,18)),citd=Math.max(.5,trrcNum(v.citd,3));
 const cit=anti==="citrato";
 const qpbp=cit?citd*qb*60/citc:0;                 // Qpbp = [citrato mmol/L sangre × Qb×60] / [Cit] (SOHO 3.0)
 const pre=qpre+qpbp;                               // todo lo que entra PRE filtro
 const qp=qb*60*(1-hto);                            // agua de plasma (mL/h)
 const quft=quf+pre+qpost;                          // ultrafiltración total a través de la membrana
 const ff=100*quft/(qp+pre);                        // fracción de filtración
 const fd=qp/(qp+pre);                              // factor de dilución (predilución)
 const qrmax=.25*qp;                                // Qr máx sugerido antes de favorecer coagulación
 const qe=quf+pre+qpost+qd;                         // dosis total del efluente (mL/h)
 const dosis=qe/peso,dosisFD=fd*qe/peso;            // prescrita y corregida por predilución
 const sup=Math.max(.2,trrcNum(v.sup,1.5)),kuf=Math.max(2,trrcNum(v.kuf,30*sup));
 const coag=Math.min(1,Math.max(0,trrcNum(v.coag,0)/100));       // coagulación/clogging del filtro
 const kacc=v.acc==="mal"?2.1:v.acc==="limite"?1.5:1;            // función del acceso
 const pret=Math.round(25+.5*qb*kacc*(v.acc==="mal"?1.25:1));
 const dpf=Math.round((20+.30*qb)*(1.5/sup)*(1+2.2*coag));       // caída de presión del filtro
 const ppre=pret+dpf;
 const tmp=Math.round(quft/kuf*(1+12*coag*coag));
 const pefl=Math.round((ppre+pret)/2-tmp);
 const pacc=-Math.round(15+.55*qb*kacc);
 const qbqe=qe/(qb*60);                                           // relación Qeff/Qb
 const citinf=cit?citd*qb*60/1000:0;                              // mmol/h infundidos
 const frem=Math.min(.9,qe/(qp+pre));                             // fracción removida en el efluente (estimada)
 const citpac=citinf*(1-frem);                                    // carga que llega al paciente (mmol/h)
 const icap=cit?Math.min(1.1,Math.max(.05,2.6*Math.exp(-.7*citd))):null;   // iCa POSTfiltro estimado
 const met=v.met||"normal",kmet=met==="higado"?2.4:met==="lactato"?1.8:1;
 const ratio=cit?Math.min(4,2+.012*citpac*kmet):null;             // Ca total / iónico estimado
 const caml=Math.max(0,trrcNum(v.ca,60)),cac=Math.max(1,trrcNum(v.cac,39.5));
 const camm=caml*cac/1000;                                        // mmol/h de calcio repuesto
 const caperd=1.4*qe/1000;                                        // pérdida estimada de calcio en el efluente
 const balance=aporte-diur-quf-.5*peso/1;                         // mL/h (insensibles ≈ 0.5 mL/kg/h)
 const nuf=quf/peso;                                              // mL/kg/h
 const hora=Math.min(24,Math.max(0,trrcNum(v.horas,24)));
 const funbun=Math.max(.3,Math.min(1,trrcNum(v.funbun,.95)));
 const entregada=dosis*(hora/24)*funbun;
 let vida=anti==="citrato"?47:anti==="heparina"?26:16;             // medianas del RICH como punto de partida
 vida*= ff>25?.55:ff>20?.8:1; vida*= v.acc==="mal"?.55:v.acc==="limite"?.8:1;
 vida*= pre>0?1.12:.92; vida*= hto>.4?.82:1; vida*=(1-.6*coag);
 if(cit&&icap>.45)vida*=.7;
 if((mod==="cvvh"||mod==="cvvhdf")&&qpost===0&&pre===0)vida*=.9;
 vida=Math.round(Math.min(72,Math.max(3,vida)));
 const al=[];
 if(pacc<-200)al.push("PRESIÓN DE ACCESO");
 if(pret>250)al.push("PRESIÓN DE RETORNO");
 if(tmp>350)al.push("TMP ALTA");
 if(dpf>250)al.push("FILTRO COAGULADO");
 if(ff>25)al.push("FF ALTA");
 if(cit&&icap>.5)al.push("iCa POSTFILTRO ALTO");
 if(cit&&ratio>=2.5)al.push("ACUMULACIÓN DE CITRATO");
 if(mod!=="scuf"&&dosis<15)al.push("DOSIS BAJA");
 if(nuf>1.75)al.push("UF NETA RÁPIDA");
 return {peso,hto,mod,anti,qb,qpre,qpost,qd,quf,qpbp,pre,qp,quft,ff,fd,qrmax,qe,dosis,dosisFD,sup,kuf,coag,
  pacc,ppre,pefl,pret,tmp,dpf,qbqe,citinf,citpac,frem,icap,ratio,camm,caperd,balance,nuf,entregada,funbun,hora,vida,al,cit}
}
const TRRC_MOD=[["cvvhdf","CVVHDF (difusión+convección)"],["cvvhd","CVVHD (difusión)"],["cvvh","CVVH (convección)"],["scuf","SCUF (solo líquido)"]];
const TRRC_ANTI=[["citrato","Citrato regional"],["heparina","Heparina no fraccionada"],["ninguna","Sin anticoagulación"]];
const TRRC_ACC=[["bien","Funciona bien"],["limite","Al límite / posicional"],["mal","Disfunción / acodado"]];
const TRRC_MET=[["normal","Normal"],["higado","Falla hepática grave"],["lactato","Lactato > 4 y en ascenso"]];
const trrcNivFF=f=>f>25?"bad":f>20?"warn":"ok";
const trrcNivDosis=d=>d<20?"bad":d<=30?"ok":"warn";

/* ---------- pantalla "estilo" monitor de TRRC (320×192; 160×96 lógicos ×2) ---------- */
function trrcPx(x,X,Y,W,H,c){x.fillStyle=c;x.fillRect(X*2,Y*2,W*2,H*2)}
function trrcTx(x,s,X,Y,c,px){x.fillStyle=c||TPAL.txt;x.font=(px||9)+"px monospace";x.textBaseline="top";x.fillText(s,X*2,Y*2)}
function trrcLn(x,pts,c,w){x.strokeStyle=c;x.lineWidth=(w||2)*2;x.lineJoin="miter";x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0]*2,p[1]*2):x.moveTo(p[0]*2,p[1]*2));x.stroke()}
function trrcBomba(x,cx,cy,c,on,t){ // bomba peristáltica: carcasa + rotor que gira
 trrcPx(x,cx-7,cy-7,14,14,"#17283a");x.strokeStyle=c;x.lineWidth=3;x.beginPath();x.arc(cx*2,cy*2,13,0,7);x.stroke();
 const a=on?(t/90)%(Math.PI*2):0;for(let k=0;k<3;k++){const an=a+k*2.094,rx=cx*2+Math.cos(an)*8,ry=cy*2+Math.sin(an)*8;
  x.fillStyle=on?c:"#4a5664";x.beginPath();x.arc(rx,ry,3,0,7);x.fill()}
 x.fillStyle=on?c:"#4a5664";x.beginPath();x.arc(cx*2,cy*2,2.5,0,7);x.fill()}
function trrcMaq(x,v,t){
 const R=trrcCalc(v),P=TPAL;t=t||0;
 x.fillStyle=P.scr;x.fillRect(0,0,320,192);
 // marco y barra superior
 trrcPx(x,0,0,160,10,"#0b2338");
 trrcTx(x,"TRRC · "+({cvvhdf:"CVVHDF",cvvhd:"CVVHD",cvvh:"CVVH",scuf:"SCUF"}[R.mod]),3,1.5,"#9fe8ff",9);
 const alarma=R.al.length&&Math.floor(t/420)%2===0;
 if(R.al.length){trrcPx(x,86,0,74,10,alarma?"#7a1420":"#3a1018");trrcTx(x,"⚠ "+R.al[0].slice(0,18),88,1.5,alarma?"#ffd2d2":"#ff8d8d",9)}
 else trrcTx(x,"EN TERAPIA",118,1.5,"#4fd18b",9);
 // paciente y catéter
 trrcPx(x,140,58,18,30,"#1d3550");trrcPx(x,142,60,14,26,"#2b4a6b");
 trrcTx(x,"PX",146,68,"#bcd8f0",9);
 trrcLn(x,[[140,70],[128,70]],P.azul,2);trrcLn(x,[[140,78],[128,78]],P.rojo,2);
 // línea de acceso (roja) → bomba de sangre → filtro
 trrcLn(x,[[128,78],[34,78],[34,56]],P.rojo,2);
 trrcBomba(x,26,56,P.rojo,true,t);
 trrcLn(x,[[26,49],[26,40],[56,40],[56,68],[62,68]],P.rojo,2);
 // PBP / citrato (blanco) antes de la bomba de sangre
 if(R.pre>0){trrcBomba(x,26,20,P.blanco,true,t*1.1);trrcLn(x,[[33,20],[46,20],[46,78]],P.blanco,1.5);
  trrcTx(x,R.cit?"CITRATO":"PBP",8,10,"#e8e8e8",8)}
 // dializante (verde) a contracorriente
 if(R.qd>0){trrcBomba(x,26,86,P.verde,true,t*.8);trrcLn(x,[[33,86],[70,86],[70,76]],P.verde,2);trrcTx(x,"DIAL",8,92,"#9ff0b0",8)}
 // filtro con hemoconcentración (más oscuro al subir la FF)
 const hc=Math.min(1,Math.max(0,(R.ff-10)/22));
 trrcPx(x,62,26,16,50,"#132b40");
 for(let i=0;i<7;i++){const col=R.coag>.5&&i%3===0?"#4a1118":hc>.6?"#7a1418":hc>.3?"#9e1f22":"#c42a2c";
  trrcPx(x,64+i*2,28,1,46,col)}
 trrcPx(x,62,26,16,2,"#2b4a6b");trrcPx(x,62,74,16,2,"#2b4a6b");
 trrcTx(x,"FILTRO",62,18,"#9fe8ff",8);trrcTx(x,tN(R.sup,1)+" m²",3,70,"#6f8aa3",8);
 // efluente (amarillo)
 trrcLn(x,[[78,32],[104,32],[104,52]],P.amar,2);trrcBomba(x,104,60,P.amar,true,t*1.3);
 trrcLn(x,[[104,68],[104,78]],P.amar,2);trrcPx(x,98,78,14,10,"#2a2a10");trrcTx(x,"EFL",101,81,P.amar,8);
 // reposición post (morada)
 if(R.qpost>0){trrcBomba(x,122,24,P.morado,true,t*1.2);trrcLn(x,[[122,17],[122,12],[96,12],[96,22]],P.morado,1.5)}
 // retorno (azul) con cámara atrapaburbujas
 trrcLn(x,[[70,26],[70,22],[96,22],[96,46]],P.azul,2);
 trrcPx(x,92,46,9,12,"#17283a");trrcPx(x,93,50,7,7,P.azul);trrcTx(x,"≈",95,47,"#bcd8f0",8);
 trrcLn(x,[[96,58],[96,70],[128,70]],P.azul,2);
 // jeringa de heparina
 if(R.anti==="heparina"){trrcPx(x,4,66,18,6,"#d8d8d8");trrcPx(x,4,66,8,6,"#8fa7bd");trrcTx(x,"HNF",6,58,"#e8e8e8",8);
  trrcLn(x,[[22,69],[34,69]],"#d8d8d8",1.5)}
 if(R.cit){trrcPx(x,132,40,14,8,"#d8d8d8");trrcTx(x,"Ca²⁺",131,32,"#e8e8e8",8);trrcLn(x,[[139,48],[139,58]],"#d8d8d8",1.5)}
 // presiones junto a cada sensor
 trrcTx(x,R.pacc+"",36,70,R.pacc<-200?P.bad:"#ffb3b3",9);
 trrcTx(x,R.ppre+"",48,32,R.ppre>300?P.bad:"#ffb3b3",9);
 trrcTx(x,R.pefl+"",80,24,"#f5e58a",9);
 trrcTx(x,R.pret+"",104,70,R.pret>250?P.bad:"#a8d0ff",9);
 trrcTx(x,"TMP "+R.tmp,62,60,R.tmp>350?P.bad:R.tmp>250?P.warn:"#9fe8ff",9);
 trrcTx(x,"ΔP "+R.dpf,62,68,R.dpf>250?P.bad:R.dpf>150?P.warn:"#9fe8ff",9);
 // HUD inferior
 trrcPx(x,0,90,160,6,"#0b2338");
 trrcTx(x,tN(R.dosis,1)+" mL/kg/h",2,90.5,trrcNivDosis(R.dosis)==="ok"?"#4fd18b":"#f2c14e",9);
 trrcTx(x,"FF "+tN(R.ff,0)+"%",56,90.5,R.ff>25?"#ff5d5d":R.ff>20?"#f2c14e":"#4fd18b",9);
 trrcTx(x,"UF "+tN(R.quf,0),86,90.5,R.nuf>1.75?"#f2c14e":"#9fe8ff",9);
 trrcTx(x,"FILTRO ~"+R.vida+" h",112,90.5,"#9fe8ff",9);
}

/* ---------- 1. SIMULADOR ---------- */
const TRRC_SIM={id:"trrc_sim",titulo:"Simulador de TRRC",
 intro:'Cambia los flujos y mira la máquina en vivo. <b>Pantalla estilo monitor, sin marcas.</b> Verifica siempre contra el equipo real y el inserto local.',
 campos:[
  {k:"mod",lab:"Modalidad",v:"cvvhdf",opts:TRRC_MOD},
  {k:"anti",lab:"Anticoagulación",v:"citrato",opts:TRRC_ANTI},
  {k:"peso",lab:"Peso",u:"kg",v:70,step:1},
  {k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},
  {k:"qb",lab:"Qb sangre",u:"mL/min",v:130,step:10},
  {k:"qd",lab:"Qd dializante",u:"mL/h",v:500,step:100},
  {k:"qpre",lab:"Qr PRE (sin citrato)",u:"mL/h",v:0,step:100},
  {k:"qpost",lab:"Qr POST",u:"mL/h",v:150,step:50},
  {k:"quf",lab:"Extracción neta",u:"mL/h",v:100,step:25},
  {k:"aporte",lab:"Aporte horario",u:"mL/h",v:120,step:10},
  {k:"diur",lab:"Diuresis",u:"mL/h",v:10,step:5},
  {k:"citd",lab:"Dosis de citrato",u:"mmol/L sangre",v:3,step:.5},
  {k:"citc",lab:"Citrato de la bolsa",u:"mmol/L",v:18,step:1},
  {k:"ca",lab:"Infusión de calcio",u:"mL/h",v:60,step:10},
  {k:"cac",lab:"Calcio de la mezcla",u:"mmol/L",v:39.5,step:.25},
  {k:"met",lab:"Metabolismo del citrato",v:"normal",opts:TRRC_MET},
  {k:"sup",lab:"Superficie del filtro",u:"m²",v:1.5,step:.1},
  {k:"kuf",lab:"KUF del filtro",u:"mL/h/mmHg",v:45,step:5},
  {k:"coag",lab:"Coagulación del filtro",u:"%",v:0,step:5},
  {k:"acc",lab:"Acceso vascular",v:"bien",opts:TRRC_ACC}],
 pantalla:(x,v)=>trrcMaq(x,v,Date.now()),anima:(x,v,t)=>trrcMaq(x,v,t),
 calc:v=>{const R=trrcCalc(v),out=[];
  out.push({lab:"Dosis prescrita (Qe)",val:R.dosis,u:"mL/kg/h",d:1,nivel:trrcNivDosis(R.dosis),nota:"Qe = "+tN(R.qe,0)+" mL/h. Meta entregada 20–25; prescribe 25–30."});
  out.push({lab:"Dosis corregida por predilución",val:R.dosisFD,u:"mL/kg/h",d:1,nivel:R.dosisFD<20?"warn":"ok",nota:"Factor de dilución "+tN(R.fd*100,0)+" %."});
  out.push({lab:"Fracción de filtración",val:R.ff,u:"%",d:1,nivel:trrcNivFF(R.ff),nota:"Qp "+tN(R.qp,0)+" mL/h · Qr máx sugerido "+tN(R.qrmax,0)+" mL/h."});
  out.push({lab:"Relación Qeff/Qb",val:R.qbqe,d:2,nivel:R.qbqe>.3?"warn":"ok",nota:"En CVVHD conviene Qb ≥ 2.5× el Qd; con predilución alta, Qb ≥ 6× el Qr."});
  out.push({lab:"Balance horario del paciente",val:R.balance,u:"mL/h",d:0,nivel:Math.abs(R.balance)>150?"warn":"ok",nota:"Aporte − diuresis − insensibles (0.5 mL/kg/h) − extracción neta."});
  out.push({lab:"UF neta",val:R.nuf,u:"mL/kg/h",d:2,nivel:R.nuf>1.75?"bad":R.nuf>1.3?"warn":"ok",nota:"RENAL: > 1.75 mL/kg/h se asoció a menor supervivencia."});
  if(R.cit){
   out.push({lab:"Flujo de citrato (PBP)",val:R.qpbp,u:"mL/h",d:0,nivel:"ok",nota:"Qpbp = dosis × Qb × 60 / [citrato de la bolsa]."});
   out.push({lab:"Citrato al circuito",val:R.citinf,u:"mmol/h",d:1,nivel:"ok",nota:"Se va al efluente ≈ "+tN(R.frem*100,0)+" %; llega al paciente ≈ "+tN(R.citpac,1)+" mmol/h (estimado)."});
   out.push({lab:"Ca iónico POSTfiltro (estimado)",val:R.icap,u:"mmol/L",d:2,nivel:R.icap>.5?"bad":R.icap>.4?"warn":R.icap<.2?"warn":"ok",nota:"Meta 0.25–0.35 (hasta 0.40 en riesgo de acumulación)."});
   out.push({lab:"Ca total / Ca iónico (estimado)",val:R.ratio,d:2,nivel:R.ratio>=2.5?"bad":R.ratio>2.3?"warn":"ok",nota:"≥ 2.5 indica acumulación de citrato (Delphi 2026, acuerdo 100 %)."});
   out.push({lab:"Calcio repuesto",val:R.camm,u:"mmol/h",d:2,nivel:R.camm<R.caperd*.6?"warn":"ok",nota:"Pérdida estimada en el efluente ≈ "+tN(R.caperd,1)+" mmol/h. Ajusta por iCa del paciente (meta 1.0–1.3)."});
  }
  out.push({lab:"Presiones (acceso/pre/efl/retorno)",val:R.pacc+" / "+R.ppre+" / "+R.pefl+" / "+R.pret,u:"mmHg",nivel:R.pacc<-200||R.pret>250?"bad":"ok",nota:"Acceso −50 a −150; prefiltro +100 a +250. Vale más la tendencia que el valor aislado."});
  out.push({lab:"TMP / caída de presión",val:R.tmp+" / "+R.dpf,u:"mmHg",nivel:R.tmp>350||R.dpf>250?"bad":R.tmp>250||R.dpf>150?"warn":"ok",nota:"Más que el umbral, vale la subida desde el basal (> 100 mmHg sobre el inicial avisa). TMP = clogging de poros; caída de presión = fibras coaguladas."});
  out.push({lab:"Vida del filtro prevista",val:R.vida,u:"h",d:0,nivel:R.vida<12?"bad":R.vida<24?"warn":"ok",nota:"Estimación didáctica. RICH: mediana 47 h con citrato vs 26 h con heparina."});
  if(R.al.length)out.push({lab:"Alarmas",val:R.al.join(" · "),nivel:"bad"});
  return out},
 formula:'<b>Qp</b> = Qb × 60 × (1 − Hto).<br><b>Qe</b> = Quf + Qr<sub>pre</sub> + Qr<sub>post</sub> + Qd (SCUF: solo Quf).<br>'+
  '<b>FF</b> = (Quf + Qr<sub>pre</sub> + Qr<sub>post</sub>) / (Qp + Qr<sub>pre</sub>).<br><b>FD</b> = Qp / (Qp + Qr<sub>pre</sub>); dosis corregida = FD × Qe / peso (Neyra 2021).<br>'+
  '<small>La hoja SOHO 3.0 aplica el FD solo al flujo convectivo y luego suma el Qd: da un valor algo mayor en CVVHDF.</small><br>'+
  '<b>Qpbp</b> = dosis de citrato (mmol/L de sangre) × Qb × 60 / [citrato].<br><b>TMP</b> = (P<sub>pre</sub> + P<sub>retorno</sub>)/2 − P<sub>efluente</sub>; <b>caída</b> = P<sub>pre</sub> − P<sub>retorno</sub>.<br>'+
  '<small>El iCa postfiltro, la relación Ca total/iónico y la vida del filtro son modelos didácticos para ver tendencias, no predicciones validadas.</small>',
 ref:"KDIGO LRA 2012 §5.8.4 · Neyra & Tolwani, Semin Dial 2021 · Juncos, Semin Dial 2021 · SOHO 3.0 (2019) · RICH, JAMA 2020 · Delphi citrato, Crit Care 2026"};

/* ---------- 2. CALCULADORAS ---------- */
const TRRC_DOSIS={id:"trrc_dosis",titulo:"Dosis y fracción de filtración",
 intro:'Dosis del efluente por modalidad y riesgo de hemoconcentración. Meta <b>entregada 20–25 mL/kg/h</b>; prescribe 25–30 por el tiempo perdido.',
 campos:[{k:"mod",lab:"Modalidad",v:"cvvhdf",opts:TRRC_MOD},{k:"peso",lab:"Peso actual",u:"kg",v:70,step:1},
  {k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},{k:"qb",lab:"Qb sangre",u:"mL/min",v:150,step:10},
  {k:"qd",lab:"Qd dializante",u:"mL/h",v:1000,step:100},{k:"qpre",lab:"Qr PRE",u:"mL/h",v:1000,step:100},
  {k:"qpost",lab:"Qr POST",u:"mL/h",v:400,step:100},{k:"quf",lab:"Extracción neta",u:"mL/h",v:100,step:25}],
 calc:v=>{const R=trrcCalc(Object.assign({anti:"ninguna"},v));
  const soloPost=trrcCalc(Object.assign({},v,{anti:"ninguna",qpre:0,qpost:R.qpre+R.qpost}));
  const soloPre=trrcCalc(Object.assign({},v,{anti:"ninguna",qpost:0,qpre:R.qpre+R.qpost}));
  return [
  {lab:"Qe total",val:R.qe,u:"mL/h",d:0,nivel:"ok",nota:"Quf + Qr pre + Qr post + Qd."},
  {lab:"Dosis prescrita",val:R.dosis,u:"mL/kg/h",d:1,nivel:trrcNivDosis(R.dosis)},
  {lab:"Dosis corregida por predilución",val:R.dosisFD,u:"mL/kg/h",d:1,nivel:R.dosisFD<20?"warn":"ok",nota:"Factor de dilución "+tN(R.fd*100,0)+" %."},
  {lab:"Agua de plasma (Qp)",val:R.qp,u:"mL/h",d:0,nivel:"ok"},
  {lab:"Fracción de filtración",val:R.ff,u:"%",d:1,nivel:trrcNivFF(R.ff),nota:"Mantenla ≤ 20–25 %; las guías toleran hasta 30 %."},
  {lab:"Qr máximo sugerido (0.25 × Qp)",val:R.qrmax,u:"mL/h",d:0,nivel:"ok",nota:"Reparte 80 % PRE y 20 % POST (la cámara venosa necesita algo de flujo)."},
  {lab:"Misma reposición toda POST → FF",val:soloPost.ff,u:"%",d:1,nivel:trrcNivFF(soloPost.ff),nota:"Más depuración por litro, más hemoconcentración."},
  {lab:"Misma reposición toda PRE → FF",val:soloPre.ff,u:"%",d:1,nivel:trrcNivFF(soloPre.ff),nota:"Protege el filtro, pero diluye: dosis "+tN(soloPre.dosisFD,1)+" mL/kg/h."},
  {lab:"Relación Qeff/Qb",val:R.qbqe,d:2,nivel:R.qbqe>.3?"warn":"ok",nota:"CVVHD: Qb ≥ 2.5 × Qd. Predilución alta: Qb ≥ 6 × Qr."}]},
 formula:'<b>CVVH</b>: Qe = Qr<sub>pre</sub> + Qr<sub>post</sub> + Quf · <b>CVVHD</b>: Qe = Qd + Quf · <b>CVVHDF</b>: todo · <b>SCUF</b>: solo Quf (sin depuración).<br>'+
  '<b>FF</b> = (Quf + Qr<sub>pre</sub> + Qr<sub>post</sub>) / (Qp + Qr<sub>pre</sub>), con Qp = Qb × 60 × (1 − Hto).<br>'+
  '<b>FD</b> = Qp / (Qp + Qr<sub>pre</sub>). <small>La FF predice un hematocrito postfiltro de 40–50 %, umbral de coagulación.</small>',
 ref:"Neyra & Tolwani, Semin Dial 2021;34:432 · Hatamizadeh, CJASN 2020;15:1660 · SOHO 3.0 (2019) · KDIGO LRA 2012 §5.8.4"};

const TRRC_CIT={id:"trrc_cit",titulo:"Anticoagulación con citrato",
 intro:'Dosis de citrato, flujo de la bolsa, reposición de calcio y ajustes. KDIGO sugiere <b>citrato antes que heparina</b> si no está contraindicado.',
 campos:[{k:"qb",lab:"Qb sangre",u:"mL/min",v:150,step:10},{k:"citd",lab:"Dosis de citrato",u:"mmol/L sangre",v:3,step:.5},
  {k:"citc",lab:"Citrato de la bolsa",u:"mmol/L",v:18,step:1},{k:"mod",lab:"Modalidad",v:"cvvhdf",opts:TRRC_MOD},
  {k:"qd",lab:"Qd dializante",u:"mL/h",v:500,step:100},{k:"qpost",lab:"Qr POST",u:"mL/h",v:0,step:100},
  {k:"quf",lab:"Extracción neta",u:"mL/h",v:100,step:25},{k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},
  {k:"icapf",lab:"Ca iónico POSTfiltro",u:"mmol/L",v:.32,step:.01},{k:"icasis",lab:"Ca iónico del paciente",u:"mmol/L",v:1.1,step:.01},
  {k:"catot",lab:"Ca total del paciente",u:"mmol/L",v:2.2,step:.05},{k:"ca",lab:"Infusión de calcio",u:"mL/h",v:60,step:10},
  {k:"sal",lab:"Sal de calcio de la mezcla",v:"glu",opts:[["glu","Gluconato de calcio 10 % (0.23 mmol/mL)"],["clo","Cloruro de calcio 10 % (0.68 mmol/mL)"]]},
  {k:"amp",lab:"Ámpulas en la mezcla",v:17,step:1},{k:"mlamp",lab:"mL por ámpula",u:"mL",v:10,step:1},
  {k:"dilu",lab:"Diluyente (NaCl 0.9 %)",u:"mL",v:830,step:10},{k:"met",lab:"Metabolismo del citrato",v:"normal",opts:TRRC_MET}],
 calc:v=>{const cc=v.sal==="clo"?.68:.2325,vca=Math.max(0,trrcNum(v.amp,17))*Math.max(0,trrcNum(v.mlamp,10)),
   vtot=vca+Math.max(0,trrcNum(v.dilu,830)),cac=vtot>0?cc*vca/vtot*1000:0;
  const R=trrcCalc(Object.assign({anti:"citrato"},v,{cac:Math.max(1,cac)}));
  const pf=trrcNum(v.icapf,.32),sis=trrcNum(v.icasis,1.1),tot=trrcNum(v.catot,2.2),rz=sis>0?tot/sis:null;
  const ajCit=pf>.5?"↑ dosis de citrato 0.5 mmol/L":pf<.25?"↓ dosis de citrato 0.5 mmol/L":pf>.4?"sin cambio (SOHO); si coagula, ↑ 0.25–0.5":"sin cambio";
  const ajCa=sis<.8?"AVISA, suspende citrato 30 min y ↑ calcio 20 mL/h":sis<.9?"↑ calcio 10 mL/h":sis>1.3?"↓ calcio 10 mL/h":"sin cambio";
  const acum=rz>=2.5||(sis<.9&&rz>2.3);
  return [
  {lab:"⚠ Concentración real de tu mezcla de calcio",val:cac,u:"mmol/L",d:1,nivel:"warn",
   nota:"Gluconato de calcio 10 % = 0.23 mmol/mL (230 mmol/L), NO 46.6 mmol/L como imprime la hoja SOHO. 17 ámpulas de 10 mL en 1 L ≈ 39.5 mmol/L (SOHO: 38.75)."},
  {lab:"Flujo de la bolsa de citrato (Qpbp)",val:R.qpbp,u:"mL/h",d:0,nivel:"ok",nota:"Cuenta como flujo convectivo PRE filtro: suma a la dosis del efluente."},
  {lab:"Citrato que entra al circuito",val:R.citinf,u:"mmol/h",d:1,nivel:"ok"},
  {lab:"Citrato que llega al paciente (estimado)",val:R.citpac,u:"mmol/h",d:1,nivel:R.citpac>8?"warn":"ok",nota:"Se pierde ≈ "+tN(R.frem*100,0)+" % en el efluente (hasta 60 % en la literatura)."},
  {lab:"Ajuste por Ca iónico POSTfiltro",val:ajCit,nivel:pf>.5||pf<.25?"warn":"ok",nota:"Meta 0.25–0.35 mmol/L; hacia 0.40 si hay riesgo de acumulación (Delphi 2026). SOHO no ajusta entre 0.25 y 0.50."},
  {lab:"Relación Ca total / iónico",val:rz,d:2,nivel:rz>=2.5?"bad":rz>2.3?"warn":"ok",nota:"≥ 2.5 = acumulación de citrato (consenso Delphi 2026)."},
  {lab:"Ajuste de la infusión de calcio",val:ajCa,nivel:sis<.9||sis>1.3?"warn":"ok",nota:"Meta del paciente 1.0–1.3 mmol/L. Inicio 60 mL/h de tu mezcla = "+tN(R.camm,2)+" mmol/h. Mide iCa a 1 h y 4 h, luego cada 6–8 h; Ca total cada 24 h."},
  {lab:"Calcio que repones",val:R.camm,u:"mmol/h",d:2,nivel:R.camm<R.caperd*.6?"warn":"ok",nota:"Pérdida estimada en el efluente ≈ "+tN(R.caperd,1)+" mmol/h."},
  {lab:acum?"Sospecha de ACUMULACIÓN":"Sin datos de acumulación",val:acum?"baja Qb y/o sube el efluente":"vigilancia habitual",nivel:acum?"bad":"ok",
   nota:acum?"Si no mejora: suspende el citrato y cambia de estrategia. La modalidad difusiva depura más citrato.":"Vigila iCa postfiltro, iCa sistémico, relación Ca total/iónico y estado ácido-base."},
  {lab:"Fracción de filtración",val:R.ff,u:"%",d:1,nivel:trrcNivFF(R.ff),nota:"Subir el Qd depura citrato sin subir la FF; subir la convección sí la sube."},
  {lab:"Dosis con el citrato incluido",val:R.dosis,u:"mL/kg/h",d:1,nivel:trrcNivDosis(R.dosis),nota:"Corregida por predilución: "+tN(R.dosisFD,1)+" mL/kg/h."},
  {lab:"Sobrecarga vs acumulación",val:R.ratio>=2.5?"revisa acumulación":"vigila alcalosis",nivel:"ok",
   nota:"Sobrecarga = citrato bien metabolizado → alcalosis por la carga de sodio. Acumulación = citrato sin metabolizar → hipocalcemia y acidosis."}]},
 formula:'<b>Qpbp (mL/h)</b> = dosis (mmol/L de sangre) × Qb (mL/min) × 60 / [citrato de la bolsa] (mmol/L).<br>'+
  'Con bolsa de 18 mmol/L y 3 mmol/L de dosis: Qb 100 → 1000 mL/h; Qb 150 → 1500 mL/h.<br>'+
  '<details><summary>Nomogramas</summary><b>Ca iónico POSTfiltro</b> (circuito): &gt; 0.50 → sube citrato 0.5; 0.25–0.50 → sin cambio; &lt; 0.25 → baja citrato 0.5.<br>'+
  '<b>Ca iónico del paciente</b>: &lt; 0.8 avisa, suspende citrato 30 min y sube calcio 20 mL/h; 0.8–0.9 sube 10 mL/h; 0.9–1.3 sin cambio; &gt; 1.3 baja 10 mL/h.<br>'+
  '<b>Mezcla de calcio</b> SOHO: gluconato de calcio al 10 % 17 ámpulas + NaCl 0.9 % 830 mL; inicio 60 mL/h.<br>'+
  '<b>[Ca de la mezcla] (mmol/L)</b> = ámpulas × mL por ámpula × mmol/mL / volumen total (L).<br>'+
  '<small>Gluconato de calcio 10 % = 100 mg/mL = 9.3 mg de Ca elemental = 0.465 mEq = 0.23 mmol por mL (ficha técnica). Cloruro de calcio 10 % ≈ 0.68 mmol/mL: el triple. '+
  'El “46.6” de la hoja SOHO son mEq por cada 100 mL, no mmol/L. Con 0.2325 mmol/mL, 170 mL en 1 L dan 39.5 mmol/L; SOHO redondea a 38.75.</small><br>'+
  '<b>Acumulación</b>: baja el Qb, sube el efluente (de preferencia Qd) o baja la dosis objetivo; si persiste, suspende el citrato.<br>'+
  '<b>Alcalosis</b>: sube el efluente o usa solución con menos bicarbonato. <b>Acidosis sin acumulación</b>: sube el aporte de citrato o baja el Qd.</details>',
 ref:"SOHO 3.0 (2019) · Delphi de complicaciones del citrato, Crit Care 2026;30:358 · RICH, JAMA 2020;324:1629 · KDIGO LRA 2012 §5.3.2.2 · Ficha técnica del gluconato de calcio 10 % (DailyMed)"};

const TRRC_HEP={id:"trrc_hep",titulo:"Heparina y sin anticoagulación",
 intro:'Heparina no fraccionada cuando el citrato no se puede usar. Si hay sangrado activo o coagulopatía grave, <b>sin anticoagulación</b> es una opción válida.',
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"ttpa",lab:"TTPa actual",u:"s",v:38,step:1},
  {k:"plaq",lab:"Plaquetas",u:"miles/µL",v:160,step:10},{k:"dil",lab:"Dilución de heparina",u:"UI/mL",v:100,step:10},
  {k:"bolo",lab:"Bolo",u:"UI/kg",v:30,step:5},{k:"qb",lab:"Qb sangre",u:"mL/min",v:180,step:10},{k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},
  {k:"qpre",lab:"Qr PRE",u:"mL/h",v:1000,step:100},{k:"qpost",lab:"Qr POST",u:"mL/h",v:400,step:100},{k:"quf",lab:"Extracción neta",u:"mL/h",v:100,step:25},
  {k:"tih",lab:"Trombocitopenia por heparina (TIH)",v:"no",opts:[["no","No sospechada (4T ≤ 3)"],["sosp","Sospecha intermedia o alta (4T ≥ 4)"],["trom","Confirmada o con trombosis"]]}],
 calc:v=>{const peso=Math.max(1,trrcNum(v.peso,70)),ttpa=trrcNum(v.ttpa,38),plaq=trrcNum(v.plaq,160),dil=Math.max(1,trrcNum(v.dil,100)),tih=v.tih||"no";
  let tasa=ttpa<40?10:ttpa<=60?5:0;
  if(plaq<75)tasa=0; else if(plaq<=150&&tasa>5)tasa=5;
  if(tih!=="no")tasa=0;
  const ui=tasa*peso,ml=ui/dil,R=trrcCalc(Object.assign({anti:"heparina",mod:"cvvhdf"},v));
  const T=tih!=="no"?[
  {lab:"⚠ TIH: suspende TODA heparina",val:"incluye sellos del catéter y lavados",nivel:"bad",nota:"Bajar la dosis no sirve. No uses heparina de bajo peso molecular (reacción cruzada). No transfundas plaquetas salvo sangrado grave."},
  {lab:"Circuito",val:"citrato regional (sin heparina)",nivel:"warn",nota:"Si el citrato no es posible, el anticoagulante sistémico también protege el circuito."},
  {lab:"Paciente",val:tih==="trom"?"argatrobán sistémico":"anticoagulante no heparínico a dosis terapéutica",nivel:"warn",
   nota:"Argatrobán a dosis reducida en el crítico (≈ 0.5–1 µg/kg/min; menos con disfunción hepática), TTPa 1.5–3 × basal. Valida con hematología y farmacia."}]:[];
  return T.concat([
  {lab:"Bolo inicial",val:tih!=="no"?0:Math.max(0,trrcNum(v.bolo,30))*peso,u:"UI",d:0,nivel:"ok",nota:"= "+tN(Math.max(0,trrcNum(v.bolo,30))*peso/dil,1)+" mL de tu dilución, por la línea de acceso."},
  {lab:"Infusión sugerida",val:tasa,u:"UI/kg/h",d:1,nivel:tasa?"ok":"bad",nota:tasa?"= "+tN(ui,0)+" UI/h = "+tN(ml,1)+" mL/h prefiltro.":tih!=="no"?"TIH: nada de heparina.":"Suspende la heparina: TTPa > 60 s o plaquetas < 75 mil."},
  {lab:"Meta de TTPa",val:"45–60 s",nivel:ttpa>60?"bad":ttpa<40?"warn":"ok",nota:"Meta del ensayo RICH; otros protocolos usan 1.5–2 veces el basal. Mide cada 4–6 h al inicio."},
  {lab:"Vigilancia obligada",val:"plaquetas y sangrado",nivel:plaq<100?"warn":"ok",nota:"Trombocitopenia por heparina: suspende y cambia de anticoagulante, no solo bajes la dosis."},
  {lab:"Fracción de filtración",val:R.ff,u:"%",d:1,nivel:trrcNivFF(R.ff),nota:"Sin citrato, la FF baja y la predilución son tus dos defensas del filtro."},
  {lab:"Vida del filtro prevista",val:R.vida,u:"h",d:0,nivel:R.vida<12?"bad":R.vida<24?"warn":"ok",nota:"RICH: mediana 26 h con heparina vs 47 h con citrato; menos sangrado con citrato (5.1 % vs 16.9 %)."},
  {lab:"Sin anticoagulación",val:"Qb alto, 100 % predilución, lavados",nivel:"ok",
   nota:"Vida del circuito más corta pero aceptable si hay alto riesgo de sangrado. No hay cortes de plaquetas, TTPa ni INR validados para decidirlo."},
  {lab:"Trombocitopenia SIN TIH",val:plaq<50?"citrato o sin anticoagulación":"heparina posible con vigilancia",nivel:plaq<50?"warn":"ok",
   nota:"La trombocitopenia del crítico (sepsis, consumo) no contraindica el citrato. Calcula el 4T antes de culpar a la heparina."}])},
 formula:'<b>Infusión (mL/h)</b> = tasa (UI/kg/h) × peso / dilución (UI/mL).<br>'+
  '<details><summary>Nomograma SOHO</summary>TTPa &lt; 40 s y plaquetas &gt; 150 mil → 10 UI/kg/h · TTPa 40–60 s o plaquetas 75–150 mil → 5 UI/kg/h · TTPa &gt; 60 s o plaquetas &lt; 75 mil → suspender.<br>'+
  'La heparina se infunde PREfiltro (jeringa de la máquina). El bolo habitual es 25–30 UI/kg.</details>'+
  '<details><summary>TIH en TRRC</summary>4T ≥ 4: suspende toda heparina y pide anticuerpos. Paciente: anticoagulante no heparínico (argatrobán, bivalirudina; fondaparinux se acumula en LRA). Circuito: citrato. '+
  'Sin warfarina hasta que las plaquetas se recuperen. KDIGO 2012 (1A) y ASH 2018.</details>',
 ref:"SOHO 3.0 (2019) · RICH, JAMA 2020;324:1629 · KDIGO LRA 2012 §5.3 · ASH 2018 TIH (Cuker, Blood Adv 2018;2:3360) · Delphi citrato, Crit Care 2026"};

const TRRC_UF={id:"trrc_uf",titulo:"UF neta y balance",
 intro:'Cuánto quitar por hora según la fase de la terapia con líquidos. <b>La velocidad importa tanto como la meta.</b>',
 campos:[{k:"peso",lab:"Peso actual",u:"kg",v:70,step:1},{k:"aporte",lab:"Aporte horario",u:"mL/h",v:150,step:10},
  {k:"diur",lab:"Diuresis",u:"mL/h",v:10,step:5},{k:"drena",lab:"Drenajes/pérdidas",u:"mL/h",v:0,step:10},
  {k:"insen",lab:"Insensibles",u:"mL/kg/h",v:.5,step:.1},{k:"acum",lab:"Balance acumulado",u:"mL",v:4000,step:500},
  {k:"hras",lab:"Horas para corregirlo",u:"h",v:48,step:6},{k:"quf",lab:"Extracción neta programada",u:"mL/h",v:150,step:25},
  {k:"fase",lab:"Fase de la terapia con líquidos",v:"estab",opts:[["rescate","Rescate (inestable)"],["optim","Optimización"],["estab","Estabilización"],["destete","Destete"]]}],
 calc:v=>{const peso=Math.max(1,trrcNum(v.peso,70)),ap=trrcNum(v.aporte,150),di=trrcNum(v.diur,10),dr=trrcNum(v.drena,0),
  ins=trrcNum(v.insen,.5)*peso,ac=trrcNum(v.acum,0),hr=Math.max(1,trrcNum(v.hras,48)),quf=Math.max(0,trrcNum(v.quf,150)),fase=v.fase||"estab";
  const neutro=Math.max(0,ap-di-dr-ins),objetivo=fase==="rescate"?0:fase==="optim"?neutro:neutro+ac/hr;
  const bal=ap-di-dr-ins-quf,nuf=quf/peso;
  const meta={rescate:"UF no recomendada: primero estabiliza",optim:"balance neutro",estab:"balance negativo",destete:"balance negativo + déficit acumulado"}[fase];
  return [
  {lab:"Estrategia de la fase",val:meta,nivel:fase==="rescate"&&quf>0?"warn":"ok"},
  {lab:"Extracción para balance neutro",val:neutro,u:"mL/h",d:0,nivel:"ok",nota:"Iguala el aporte menos lo que el paciente ya elimina."},
  {lab:"Extracción sugerida en esta fase",val:objetivo,u:"mL/h",d:0,nivel:"ok",nota:"= "+tN(objetivo/peso,2)+" mL/kg/h."},
  {lab:"UF neta programada",val:nuf,u:"mL/kg/h",d:2,nivel:nuf>1.75?"bad":nuf>1.3?"warn":"ok",
   nota:"RENAL: > 1.75 mL/kg/h se asoció a más mortalidad; < 1.01 también en algunas series. Zona habitual 1.0–1.5."},
  {lab:"Balance horario resultante",val:bal,u:"mL/h",d:0,nivel:Math.abs(bal)>150?"warn":"ok",nota:"Negativo = el paciente pierde volumen."},
  {lab:"Balance en 24 h",val:bal*24,u:"mL",d:0,nivel:"ok"},
  {lab:"Horas para quitar el acumulado",val:quf>neutro?ac/(quf-neutro):"—",u:quf>neutro?"h":"",d:0,
   nivel:quf>neutro?"ok":"warn",nota:quf>neutro?"Con esta extracción.":"Con esta extracción no bajas el acumulado: solo igualas el aporte."},
  {lab:"Si cae la presión",val:"pausa la UF, no el tratamiento",nivel:"ok",
   nota:"Baja o suspende la extracción, revisa precarga y vasopresor; la depuración puede seguir. Perfiles por etapas: dos o tres fases según el cuadro."}]},
 formula:'<b>Balance horario</b> = aporte − diuresis − drenajes − insensibles (≈ 0.5 mL/kg/h) − extracción neta.<br>'+
  '<b>UF neta (mL/kg/h)</b> = extracción neta / peso.<br><b>Horas</b> = acumulado / (extracción − extracción neutra).<br>'+
  '<small>Fases: rescate (sin UF) → optimización (neutro) → estabilización y destete (negativo).</small>',
 ref:"Murugan, JAMA Netw Open 2019;2:e195418 (RENAL) · Balakumar & Murugan, Crit Care Clin 2021;37:433 · Rosner, Br J Anaesth 2014;113:764 · SOHO 3.0"};

const TRRC_NA={id:"trrc_na",titulo:"Sodio y bolsas modificadas",
 intro:'En TRRC el sodio del paciente tiende al de la bolsa. Para hiponatremia crónica hay que <b>frenar</b> la corrección modificando la bolsa.',
 campos:[{k:"na0",lab:"Na del paciente",u:"mmol/L",v:112,step:1},{k:"nab",lab:"Na de la bolsa",u:"mmol/L",v:140,step:1},
  {k:"vol",lab:"Volumen de la bolsa",u:"mL",v:5000,step:1000},{k:"agua",lab:"Glucosada 5 % añadida",u:"mL",v:1000,step:100},
  {k:"hiper",lab:"NaCl hipertónico añadido",u:"mL",v:0,step:5},{k:"chip",lab:"Concentración del NaCl",v:"30",opts:[["30","30 % (5.13 mmol/mL)"],["17.7","17.7 % (3.03 mmol/mL)"],["10","10 % (1.71 mmol/mL)"],["3","3 % (0.51 mmol/mL)"]]},
  {k:"qe",lab:"Qe efluente",u:"mL/h",v:2000,step:100},{k:"peso",lab:"Peso",u:"kg",v:70,step:1},
  {k:"fact",lab:"Agua corporal",v:"0.6",opts:[["0.6","0.6 (varón)"],["0.5","0.5 (mujer / adulto mayor)"],["0.45","0.45 (mujer mayor)"]]},
  {k:"cron",lab:"Cronicidad y riesgo",v:"cron",opts:[["cron","Crónica, ALTO riesgo de desmielinización"],["cronb","Crónica sin factores de riesgo"],["aguda","Aguda documentada (< 48 h)"]]}],
 calc:v=>{const na0=trrcNum(v.na0,112),nab=trrcNum(v.nab,140),vol=Math.max(100,trrcNum(v.vol,5000)),agua=Math.max(0,trrcNum(v.agua,0)),
  hip=Math.max(0,trrcNum(v.hiper,0)),cc={"30":5.13,"17.7":3.03,"10":1.71,"3":.51}[v.chip||"30"]||5.13,
  qe=Math.max(100,trrcNum(v.qe,2000)),peso=Math.max(1,trrcNum(v.peso,70)),f=+(v.fact||.6)||.6,act=peso*f;
  const vf=vol+agua+hip,mmolNa=nab*vol/1000+cc*hip,naFinal=mmolNa/(vf/1000);
  const k=qe/1000, na24=naFinal+(na0-naFinal)*Math.exp(-k*24/act), d24=na24-na0, dh=(naFinal-na0)*(1-Math.exp(-k/act));
  const cr=v.cron||"cron",lim=cr==="cron"?8:cr==="cronb"?10:12;
  let tLim="—";
  if(Math.abs(d24)>lim*.05&&Math.abs(naFinal-na0)>lim){const r=(naFinal-na0-Math.sign(d24)*lim)/(naFinal-na0);if(r>0)tLim=tN(act/k*Math.log(1/r),1)+" h"}
  else if(Math.abs(d24)<=lim)tLim="no lo alcanza en 24 h";
  return [
  {lab:"Na de la bolsa modificada",val:naFinal,u:"mmol/L",d:1,nivel:"ok",nota:"Volumen final "+tN(vf,0)+" mL. Etiqueta la bolsa y apunta quién la preparó."},
  {lab:"Na del paciente a 24 h (estimado)",val:na24,u:"mmol/L",d:1,nivel:Math.abs(d24)>lim?"bad":"ok"},
  {lab:"Cambio en 24 h",val:d24,u:"mmol/L",d:1,nivel:Math.abs(d24)>lim?"bad":Math.abs(d24)>lim*.8?"warn":"ok",nota:cr==="aguda"?"Aguda documentada: no hay límite estricto; 12 es solo referencia.":"Límite: "+lim+" mmol/L/24 h. Alto riesgo = Na ≤ 105, hipopotasemia, alcoholismo, desnutrición o hepatopatía."},
  {lab:"Cambio en la primera hora",val:dh,u:"mmol/L",d:2,nivel:Math.abs(dh)>.5?"warn":"ok"},
  {lab:"Tiempo hasta el límite",val:tLim,nivel:/ h$/.test(tLim)?"warn":"ok",nota:"Mide el Na cada 4–6 h al inicio; la TRRC es ajustable hora a hora."},
  {lab:"Depuración usada",val:k,u:"L/h",d:2,nivel:"ok",nota:"Agua corporal estimada "+tN(act,1)+" L. El sodio tiene cribado ≈ 1."},
  {lab:"Para hipernatremia",val:"añade NaCl hipertónico a la bolsa",nivel:"ok",nota:"15 mL de NaCl 30 % en 5 L de bolsa de 140 → ≈ 155 mmol/L; baja el Na despacio."},
  {lab:"Ojo",val:"el resto de las infusiones también cuenta",nivel:"warn",nota:"Soluciones, nutrición y diuresis mueven el sodio: la estimación supone que la bolsa manda."}]},
 formula:'<b>Na de la bolsa</b> = [Na<sub>base</sub> × V<sub>base</sub> + mmol de NaCl añadido] / volumen final.<br>'+
  'Ejemplo: 1 L de glucosada 5 % en 5 L con Na 140 → 140 × 5/6 ≈ <b>117 mmol/L</b>.<br>'+
  '<b>Na(t)</b> = Na<sub>bolsa</sub> + (Na<sub>0</sub> − Na<sub>bolsa</sub>) × e<sup>−K·t/ACT</sup>, con K = Qe (L/h) y ACT = peso × factor.<br>'+
  '<small>NaCl 30 % ≈ 5.13 mmol/mL · 17.7 % ≈ 3.03 · 10 % ≈ 1.71 · 3 % ≈ 0.51 mmol/mL.</small><br>'+
  '<b>Límites</b>: crónica de alto riesgo ≤ 8 mmol/L en 24 h; sin factores de riesgo ≤ 10 (meta 4–8). Guías europea 2014 y panel estadounidense 2013.',
 ref:"Manual de TRRC (disnatremias, 2021) · Rosner & Connor, CJASN 2018;13:787 · Yessayan, Am J Kidney Dis 2014;64:305 · Spasovski, Eur J Endocrinol 2014;170:G1 · Verbalis, Am J Med 2013 (panel de expertos)"};

const TRRC_KP={id:"trrc_kp",titulo:"Potasio y fósforo en las bolsas",
 intro:'La TRRC quita lo que la bolsa no repone. <b>Hipofosfatemia e hipopotasemia</b> son las complicaciones más frecuentes a dosis altas.',
 campos:[{k:"qe",lab:"Qe efluente",u:"mL/h",v:2000,step:100},{k:"peso",lab:"Peso",u:"kg",v:70,step:1},
  {k:"kp",lab:"K del paciente",u:"mmol/L",v:5.8,step:.1},{k:"kb",lab:"K de la bolsa",u:"mmol/L",v:2,step:1},
  {k:"pp",lab:"Fósforo del paciente",u:"mg/dL",v:4.5,step:.1},{k:"pb",lab:"Fosfato de la bolsa",u:"mmol/L",v:0,step:.2},
  {k:"apk",lab:"Aporte de K (infusiones/NPT)",u:"mmol/h",v:0,step:.5},{k:"app",lab:"Aporte de fosfato",u:"mmol/h",v:0,step:.5}],
 calc:v=>{const qe=Math.max(100,trrcNum(v.qe,2000))/1000,peso=Math.max(1,trrcNum(v.peso,70)),kp=trrcNum(v.kp,5.8),kb=trrcNum(v.kb,2),
  ppm=trrcNum(v.pp,4.5),pmm=ppm/3.1,pb=trrcNum(v.pb,0),apk=trrcNum(v.apk,0),app=trrcNum(v.app,0);
  const krem=qe*(kp-kb)-apk,prem=qe*(pmm-pb)-app,dosis=qe*1000/peso;
  return [
  {lab:"Dosis del efluente",val:dosis,u:"mL/kg/h",d:1,nivel:trrcNivDosis(dosis)},
  {lab:"Balance neto de potasio",val:-krem,u:"mmol/h",d:2,nivel:krem>3?"warn":"ok",nota:kp>5.5?"Hiperpotasemia: bolsa sin K o K 2 y, si es urgente, sube el Qd o el flujo de reposición.":"Negativo = el paciente pierde potasio."},
  {lab:"K en 24 h",val:-krem*24,u:"mmol",d:0,nivel:"ok",nota:"Cuando el K del paciente baje a 4–4.5, cambia a bolsa con K 4."},
  {lab:"Fósforo del paciente",val:pmm,u:"mmol/L",d:2,nivel:pmm<.8?"bad":pmm<1?"warn":"ok",nota:"1 mg/dL = 0.323 mmol/L. Hipofosfatemia < 2.5 mg/dL (0.8 mmol/L)."},
  {lab:"Pérdida neta de fosfato",val:prem,u:"mmol/h",d:2,nivel:prem>1.5?"warn":"ok",nota:"= "+tN(prem*24,0)+" mmol en 24 h si no repones."},
  {lab:"Qué hacer con el fósforo",val:pb>0?"bolsa con fosfato en uso":"usa bolsa con fosfato o repón",nivel:pb>0?"ok":"warn",
   nota:"Las soluciones con fosfato (1–1.2 mmol/L) previenen la hipofosfatemia; si no hay, repón fosfato intravenoso y mide cada 12 h."},
  {lab:"Ojo con la debilidad diafragmática",val:"revisa P antes de extubar",nivel:"ok",nota:"A dosis altas (> 35 mL/kg/h) la hipofosfatemia llegó al 65 % en el RENAL."}]},
 formula:'<b>Pérdida neta (mmol/h)</b> ≈ Qe (L/h) × ([soluto en plasma] − [soluto en la bolsa]) − aporte.<br>'+
  'Fósforo: mg/dL ÷ 3.1 = mmol/L.<br><small>Es una aproximación: el cribado del K y del fosfato es ≈ 1, pero hay redistribución intracelular.</small>',
 ref:"Neyra & Tolwani, Semin Dial 2021 · RENAL, NEJM 2009;361:1627 · Delphi citrato, Crit Care 2026 (hiperpotasemia y ajuste de soluciones)"};

const TRRC_ENT={id:"trrc_ent",titulo:"Dosis entregada vs prescrita",
 intro:'Lo que se entrega siempre es menos: paros, cambios de bolsa, procedimientos y filtro que pierde eficiencia. Meta: <b>≥ 80 % de lo prescrito</b>.',
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"qe",lab:"Qe prescrito",u:"mL/h",v:2100,step:100},
  {k:"horas",lab:"Horas efectivas en 24 h",u:"h",v:20,step:1},{k:"funbun",lab:"Urea efluente / urea plasmática",v:.95,step:.05},
  {k:"qpre",lab:"Qr PRE",u:"mL/h",v:1000,step:100},{k:"qb",lab:"Qb sangre",u:"mL/min",v:150,step:10},{k:"hto",lab:"Hematocrito",u:"%",v:30,step:1}],
 calc:v=>{const peso=Math.max(1,trrcNum(v.peso,70)),qe=Math.max(100,trrcNum(v.qe,2100)),hr=Math.min(24,Math.max(0,trrcNum(v.horas,20))),
  fb=Math.max(.3,Math.min(1,trrcNum(v.funbun,.95))),qp=Math.max(10,trrcNum(v.qb,150))*60*(1-Math.min(.65,Math.max(.15,trrcNum(v.hto,30)/100))),
  pre=Math.max(0,trrcNum(v.qpre,1000)),fd=qp/(qp+pre);
  const presc=qe/peso,entre=presc*(hr/24)*fb*fd,rel=presc?entre/presc:0;
  return [
  {lab:"Dosis prescrita",val:presc,u:"mL/kg/h",d:1,nivel:presc<25?"warn":"ok",nota:"Prescribe 25–30 para aterrizar en 20–25 entregados."},
  {lab:"Pérdida por tiempo fuera",val:100-hr/24*100,u:"%",d:0,nivel:hr<20?"bad":hr<22?"warn":"ok",nota:hr+" h de "+24+" en terapia."},
  {lab:"Pérdida por predilución",val:100-fd*100,u:"%",d:0,nivel:fd<.85?"warn":"ok",nota:"Factor de dilución "+tN(fd*100,0)+" %."},
  {lab:"Eficiencia del filtro (urea efluente/plasma)",val:fb,d:2,nivel:fb<.8?"bad":fb<.9?"warn":"ok",nota:"Empieza ≈ 1 y cae con el clogging. < 0.8 sugiere filtro agotado."},
  {lab:"Dosis entregada estimada",val:entre,u:"mL/kg/h",d:1,nivel:entre<20?"bad":"ok"},
  {lab:"Entregado / prescrito",val:rel*100,u:"%",d:0,nivel:rel<.8?"bad":"ok",nota:"Indicador de calidad del ADQI: ≥ 80 %."},
  {lab:"Qe que tendrías que prescribir",val:rel>.05?20/rel*peso:"—",u:"mL/h",d:0,nivel:"ok",nota:"Para entregar 20 mL/kg/h con este nivel de pérdidas."},
  {lab:"Dónde se pierde el tiempo",val:"acceso, cambios de bolsa, estudios",nivel:"ok",nota:"Anota el tiempo fuera en la hoja: es lo que más mueve la dosis entregada."}]},
 formula:'<b>Entregada</b> ≈ prescrita × (horas efectivas / 24) × (urea efluente / urea plasmática) × FD.<br>'+
  '<small>El volumen del efluente sobreestima la dosis: por eso se mide la relación urea del efluente / urea en sangre (FUN/BUN).</small>',
 ref:"Neyra & Tolwani, Semin Dial 2021;34:432 · Claure-Del Granado, CJASN 2011;6:467 · Rewa, J Crit Care 2019;54:52 (ADQI 22) · KDIGO LRA 2012"};

const TRRC_FILT={id:"trrc_filt",titulo:"Filtros y circuito",
 intro:'Superficie, membrana y Qb determinan la FF que puedes permitirte. Toda membrana moderna es sintética y biocompatible; <b>ninguna demostró mejor supervivencia</b>.',
 campos:[{k:"filtro",lab:"Filtro",v:"st150",opts:[["st60","AN69 ST · 0.6 m²"],["st100","AN69 ST · 1.0 m²"],["st150","AN69 ST · 1.5 m²"],
   ["m60","AN69 · 0.6 m²"],["m100","AN69 · 0.9 m²"],["m150","AN69 · 1.5 m²"],["hf1000","PAES · 1.1 m²"],["hf1400","PAES · 1.4 m²"],
   ["oxiris","AN69 ST con heparina y PEI · 1.5 m²"],["hf20","Pediátrico · 0.2 m²"],["av1000","Polisulfona · 1.8 m² (inserto)"],["propio","El mío (abajo)"]]},
  {k:"suppropia",lab:"Superficie del mío",u:"m²",v:1.5,step:.1},{k:"kufpropio",lab:"KUF del mío",u:"mL/h/mmHg",v:45,step:5},
  {k:"qb",lab:"Qb sangre",u:"mL/min",v:150,step:10},{k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},
  {k:"quft",lab:"Ultrafiltración total",u:"mL/h",v:1500,step:100},{k:"fr",lab:"Catéter",u:"Fr",v:12,step:1},
  {k:"sitio",lab:"Sitio del catéter",v:"yid",opts:[["yid","Yugular interna derecha"],["fem","Femoral"],["yii","Yugular interna izquierda"],["sub","Subclavio (última opción)"]]}],
 calc:v=>{// [m², membrana, KUF, ¿KUF de ficha?, volumen de sangre del set (mL) o 0 si no verificado]
  const T={st60:[.6,"AN69 ST",18,0,0],st100:[1,"AN69 ST",30,0,0],st150:[1.5,"AN69 ST",45,0,193],m60:[.6,"AN69",18,0,0],m100:[.9,"AN69",27,0,0],
   m150:[1.5,"AN69",45,0,0],hf1000:[1.1,"PAES",33,0,0],hf1400:[1.4,"PAES",46,1,186],oxiris:[1.5,"AN69 ST + heparina/PEI",45,0,0],hf20:[.2,"Pediátrico",6,0,0],av1000:[1.8,"Polisulfona",54,0,0]};
  const sel=v.filtro||"st150",propio=sel==="propio";
  const sup=propio?Math.max(.1,trrcNum(v.suppropia,1.5)):T[sel][0],mem=propio?"el tuyo":T[sel][1],
   kuf=propio?Math.max(2,trrcNum(v.kufpropio,45)):T[sel][2],kufOk=!propio&&T[sel][3],vset=propio?0:T[sel][4];
  const qb=Math.max(10,trrcNum(v.qb,150)),qp=qb*60*(1-Math.min(.65,Math.max(.15,trrcNum(v.hto,30)/100))),
   quft=Math.max(0,trrcNum(v.quft,1500)),ff=100*quft/qp,tmp=quft/kuf;
  const largo={yid:"12–15 cm",fem:"19–24 cm (mejor 24)",yii:"15–20 cm",sub:"15–20 cm"}[v.sitio||"yid"];
  const fr=trrcNum(v.fr,12);
  return [
  {lab:"Membrana / superficie",val:mem+" · "+tN(sup,1)+" m²",nivel:"ok",nota:/^AN69$/.test(mem)?"⚠ AN69 sin tratamiento ST + IECA: riesgo de reacción anafilactoide por bradicinina.":"Corte de peso molecular ≈ 30–40 kDa en los hemofiltros comerciales."},
  {lab:kufOk?"KUF (ficha técnica)":"KUF usado (APROXIMADO)",val:kuf,u:"mL/h/mmHg",d:0,nivel:kufOk||propio?"ok":"warn",nota:propio?"El que escribiste.":kufOk?"Dato del fabricante.":"No verificado: estimado con 30 mL/h/mmHg por m². Usa el del inserto si lo tienes (opción “El mío”). La máquina controla la UF sin depender del KUF."},
  {lab:"Volumen de sangre del set",val:vset?vset:"revisa el inserto",u:vset?"mL":"",d:0,nivel:vset?"ok":"warn",nota:vset?"Ficha técnica del set. Más el calentador: ≈ 250 mL fuera del paciente.":"No verificado para este set. En adulto suele rondar 150–200 mL."},
  {lab:"Fracción de filtración (sin predilución)",val:ff,u:"%",d:1,nivel:trrcNivFF(ff),nota:"Agua de plasma "+tN(qp,0)+" mL/h."},
  {lab:"UF máxima a FF 20 %",val:.2*qp,u:"mL/h",d:0,nivel:"ok",nota:"A FF 25 %: "+tN(.25*qp,0)+" mL/h. Más allá, usa predilución o sube el Qb."},
  {lab:"TMP estimada con filtro limpio",val:tmp,u:"mmHg",d:0,nivel:tmp>150?"warn":"ok",nota:"Sube con el clogging; la tendencia manda más que el valor."},
  {lab:"Calibre del catéter",val:fr+" Fr",nivel:fr<11?"warn":"ok",nota:"Con Qb de 100–200 mL/min, 11–14 Fr dan menos disfunción y recirculación."},
  {lab:"Longitud sugerida",val:largo,nivel:"ok",nota:"Rangos de la hoja SOHO. Punta en la unión cava-aurícula (semirrígidos), aurícula derecha (suaves) o cava inferior (femoral). Confírmala con imagen."},
  {lab:"Orden de preferencia del sitio",val:"yugular derecha › femoral › yugular izquierda › subclavio",nivel:v.sitio==="sub"?"warn":"ok",
   nota:"Evita el subclavio: la LRA es factor de riesgo de ERC y hay que cuidar el capital vascular."},
  {lab:"Adsorción",val:sel==="oxiris"?"membrana adsorbente en uso":"membrana estándar",nivel:"ok",
   nota:"Las membranas adsorbentes bajan citocinas y endotoxina y mejoran puntajes, pero no han mostrado menor mortalidad: evidencia limitada."}]},
 formula:'<b>FF</b> = ultrafiltración total / agua de plasma. <b>TMP</b> ≈ ultrafiltración total / KUF.<br>'+
  '<details><summary>Tabla de filtros</summary>AN69 ST 0.6 / 1.0 / 1.5 m² (Qb 50–180, 75–400 y 100–450 mL/min según la ficha) · AN69 0.6 / 0.9 / 1.5 m² · PAES 1.1 y 1.4 m² · '+
  'AN69 ST tratada con heparina y polietilenimina 1.5 m² (adsorbente) · pediátrico 0.2 m² · polisulfona 1.8 m².<br>'+
  'Materiales usuales: AN69, PAES, poliétersulfona y polisulfona. <small>Verificados en ficha técnica: PAES 1.4 m² KUF 46 mL/h/mmHg y set de ≈ 186 mL; AN69 ST 1.5 m² set de 193 mL. '+
  'El resto de los KUF son estimaciones (30 mL/h/mmHg por m²): confírmalos en el inserto local. El adsorbente se construye sobre la plataforma de 1.5 m².</small></details>',
 ref:"Juncos, Semin Dial 2021;34:411 · Fichas técnicas de los sets PAES y AN69 ST (consultadas dic 2026) · SOHO 3.0 (sitios y longitudes) · Manual de TRRC (membranas, 2021)"};

const TRRC_SOL={id:"trrc_sol",titulo:"Soluciones",
 intro:'Qué lleva cada bolsa y qué carga le das al paciente. <b>Verifica siempre el inserto local:</b> las presentaciones cambian entre países y lotes.',
 campos:[{k:"bolsa",lab:"Tipo de bolsa",v:"fis",opts:[["cit","Citrato 18 mmol/L (prefiltro)"],["sinca","Sin calcio, K 4 (dializante en citrato)"],
   ["fis","“Fisiológica” (K 4, Ca 1.25)"],["bajak","Baja en potasio (K 2, SIN calcio)"],["sink","Sin potasio (K 0, Ca 1.75)"],["fosfca","Con fósforo (tabla mexicana)"],["fosf","Con fósforo y sin calcio (Europa)"],["propia","Mi bolsa (escribe abajo)"]]},
  {k:"qe",lab:"Flujo de esa bolsa",u:"mL/h",v:1500,step:100},{k:"peso",lab:"Peso",u:"kg",v:70,step:1},
  {k:"hco3",lab:"Mi bolsa: HCO₃ + lactato",u:"mmol/L",v:35,step:1},{k:"nab",lab:"Mi bolsa: Na",u:"mmol/L",v:140,step:1},
  {k:"kb",lab:"Mi bolsa: K",u:"mmol/L",v:4,step:1},{k:"cab",lab:"Mi bolsa: Ca",u:"mmol/L",v:1.25,step:.25}],
 calc:v=>{const B={cit:["Na 140 · Cl 86 · citrato 18 · sin Ca ni Mg · osm 244","Ficha técnica europea (verificada dic 2026). Es la bolsa de anticoagulación regional; su flujo cuenta como convección PRE."],
   sinca:["Na 140 · K 4 · Mg 0.75 · Cl 120.5 · HCO₃ 22 · lactato 3 · glucosa 6.1 · SIN calcio","Dializante o reposición cuando usas citrato: nunca añadas calcio a la bolsa. Bicarbonato bajo para compensar el álcali del citrato."],
   fis:["Na 140 · K 4 · Ca 1.25 · Mg 0.75 · Cl 113 · HCO₃ 32 · lactato 3 · glucosa 6.1","Bolsa de todos los días cuando NO usas citrato."],
   bajak:["Na 140 · K 2 · Ca 0 · Mg 0.5 · Cl 108 · HCO₃ 32 · lactato 3 · glucosa 6.1","⚠ No lleva calcio: sirve con citrato; sin citrato obliga a reponer calcio por vena."],
   sink:["Na 140 · K 0 · Ca 1.75 · Mg 0.5 · Cl 109.5 · HCO₃ 32 · lactato 3","Para hiperpotasemia grave; cambia a K 2–4 en cuanto el potasio baje. Lleva calcio: no es para citrato."],
   fosf:["Na 140 · K 4 · Mg 0.75 · Cl 122 · HCO₃ 22 · fosfato 1 · SIN calcio ni glucosa","Ficha técnica europea (verificada dic 2026). Previene la hipofosfatemia y sirve con citrato."],
   fosfca:["Na 140 · K 4 · Ca 1.25 · Mg 0.6 · Cl 115.9 · HCO₃ 30 · fosfato 1.2 · sin lactato ni glucosa","La “con fósforo” de la tabla mexicana. Previene la hipofosfatemia; lleva calcio, así que no es para citrato."]};
  B.propia=["La que escribiste abajo (convierte mEq a mmol: Ca y Mg ÷ 2)","Verifica la composición en el inserto antes de colgarla."];
  // [HCO₃ + lactato, Na, K, Ca] en mmol/L
  const N={cit:[0,140,0,0],sinca:[25,140,4,0],fis:[35,140,4,1.25],bajak:[35,140,2,0],sink:[35,140,0,1.75],fosf:[22,140,4,0],fosfca:[30,140,4,1.25]};
  const sel=v.bolsa||"fis",d=B[sel]||B.fis,q=Math.max(0,trrcNum(v.qe,1500))/1000,peso=Math.max(1,trrcNum(v.peso,70));
  const n=N[sel]||[trrcNum(v.hco3,35),trrcNum(v.nab,140),trrcNum(v.kb,4),trrcNum(v.cab,1.25)];
  const hco3=n[0],nab=n[1],kb=n[2],cab=n[3];
  return [
  {lab:"Composición (mmol/L)",val:d[0],nivel:"ok",nota:d[1]},
  {lab:"⚠ Unidades de la hoja SOHO",val:"Ca y Mg vienen en mEq/L",nivel:"warn",nota:"Divide entre 2 para mmol/L (Ca 2.5 mEq = 1.25 mmol). Excepción: el Mg 0.75 de la bolsa sin calcio ya está en mmol. Aquí todo va en mmol/L."},
  {lab:"Carga de álcali de la bolsa (HCO₃ + lactato)",val:hco3*q,u:"mmol/h",d:1,nivel:hco3*q>60?"warn":"ok",nota:"= "+tN(hco3*q*24,0)+" mmol en 24 h si fuera reposición (como dializante se equilibra con la sangre). Con citrato, suma 3 mmol de bicarbonato por cada mmol de citrato metabolizado."},
  {lab:"Aporte de potasio",val:kb*q,u:"mmol/h",d:2,nivel:"ok",nota:"Compáralo con lo que el paciente pierde en el efluente."},
  {lab:"Aporte de calcio",val:cab*q,u:"mmol/h",d:2,nivel:cab>0?"warn":"ok",nota:cab>0?"Con citrato NO uses bolsas con calcio: restan eficacia al bloqueo y obligan a más citrato (Delphi 2026).":"Sin calcio en la bolsa: repón calcio por vía aparte, uses citrato o no."},
  {lab:"Carga de sodio",val:nab*q,u:"mmol/h",d:1,nivel:nab>145?"warn":"ok",nota:"Las soluciones de citrato trisódico al 4 % dan hipernatremia; las isotónicas de 18 mmol/L casi no."},
  {lab:"Equivalencias comerciales",val:"revisa el inserto",nivel:"warn",
   nota:"En México circulan presentaciones con nombres distintos y la misma función; confirma composición, caducidad y si lleva calcio antes de colgarla."}]},
 formula:'<b>Carga (mmol/h)</b> = concentración de la bolsa (mmol/L) × flujo de esa bolsa (L/h).<br>'+
  '<details><summary>Tabla mexicana (hoja SOHO 3.0)</summary>Seis bolsas: citrato 0.52 % (18 mmol/L), sin calcio, sin potasio, baja en potasio, “fisiológica” y con fósforo.<br>'+
  '<small>La hoja dice “valores en mmol/L”, pero el calcio, el magnesio y el fosfato de casi todas las columnas están en mEq/L: la suma de cationes solo iguala a la de aniones si se leen así '+
  '(fisiológica: 140 + 4 + 2.5 + 1.5 = 148 = 113 + 32 + 3). La columna sin calcio es la excepción: su Mg 0.75 ya es mmol/L. Glucosa 110 mg/dL = 6.1 mmol/L. '+
  'Divide Ca y Mg entre 2; el fosfato 2.4 mEq/L equivale a 1.2 mmol/L. Las cifras de arriba ya están convertidas.</small></details>',
 ref:"SOHO 3.0 (2019) · Fichas técnicas europeas de las soluciones de citrato y con fosfato (consultadas dic 2026) · Delphi citrato, Crit Care 2026 (no añadir calcio a las bolsas)"};

/* ---------- 2b. PRESCRIPCIÓN INICIAL PASO A PASO (SOHO 3.0) ---------- */
const TRRC_PRESC={id:"trrc_presc",titulo:"Prescripción inicial paso a paso",
 intro:'Para el paciente nuevo: sigue los siete pasos de la hoja SOHO y sal con la máquina programada. <b>Revalora a la 1.ª, 4.ª y 6.ª hora.</b>',
 campos:[{k:"peso",lab:"Peso actual",u:"kg",v:70,step:1},{k:"pprev",lab:"Peso previo o seco (0 = no lo sé)",u:"kg",v:0,step:1},
  {k:"talla",lab:"Talla",u:"cm",v:165,step:1},{k:"sexo",lab:"Sexo",v:"m",opts:[["m","Hombre"],["f","Mujer"]]},
  {k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},{k:"mod",lab:"Modalidad",v:"cvvhdf",opts:TRRC_MOD},
  {k:"anti",lab:"Anticoagulación",v:"citrato",opts:TRRC_ANTI},
  {k:"fase",lab:"Fase de la terapia con líquidos",v:"optim",opts:[["rescate","Rescate (inestable)"],["optim","Optimización"],["estab","Estabilización"],["destete","Destete"]]},
  {k:"aporte",lab:"Aporte horario",u:"mL/h",v:120,step:10},{k:"diur",lab:"Diuresis",u:"mL/h",v:10,step:5},
  {k:"acum",lab:"Balance acumulado",u:"mL",v:3000,step:500},{k:"k",lab:"Potasio",u:"mmol/L",v:5.2,step:.1}],
 calc:v=>{const pa=Math.max(20,trrcNum(v.peso,70)),pp=Math.max(0,trrcNum(v.pprev,0)),talla=Math.max(120,trrcNum(v.talla,165)),
  hto=Math.min(65,Math.max(15,trrcNum(v.hto,30))),mod=v.mod||"cvvhdf",anti=v.anti||"citrato",cit=anti==="citrato",fase=v.fase||"optim",
  ap=Math.max(0,trrcNum(v.aporte,120)),di=Math.max(0,trrcNum(v.diur,10)),ac=Math.max(0,trrcNum(v.acum,0)),k=trrcNum(v.k,5.2);
  const imc=pa/Math.pow(talla/100,2),pi=(v.sexo==="f"?45.5:50)+.91*(talla-152.4),padj=pi+.4*(pa-pi);
  const pd=pp>0?pp:pa,dkg=pd>=100?25:30,qe=dkg*pd,qb=pd<70?100:pd<100?150:200,qp=qb*60*(1-hto/100),qrmax=.25*qp;
  const neutro=Math.max(0,ap-di);let quf=fase==="rescate"?0:fase==="optim"?neutro:Math.min(neutro+ac/48,Math.max(neutro,1.5*pa));quf=Math.round(quf/10)*10;
  const qpbp=cit?Math.round(3*qb*60/18):0;let pre=0,post=0,qd=0;
  if(mod==="scuf"){pre=post=qd=0}
  else if(mod==="cvvh"){const conv=Math.max(0,qe-quf);if(cit){pre=qpbp;post=Math.max(0,conv-qpbp)}else{pre=.8*conv;post=.2*conv}}
  else if(mod==="cvvhd"){pre=qpbp;qd=Math.max(0,qe-quf-qpbp)}
  else{pre=cit?qpbp:.8*qrmax;post=.2*qrmax;qd=Math.max(0,qe-quf-pre-post)}
  pre=Math.round(pre/50)*50;post=Math.round(post/50)*50;qd=Math.round(qd/50)*50;if(cit)pre=qpbp;
  const R=trrcCalc({peso:pd,hto,mod,anti,qb,qd,qpre:cit?0:pre,qpost:post,quf,citd:3,citc:18});
  const bolsa=cit?(k>5.5?"dializante SIN calcio con K 2; K 4 al llegar a 4–4.5":"dializante y reposición SIN calcio, K 4"):
   k>6.5?"K 0 solo unas horas, luego K 2":k>5.5?"K 2 y cambia a K 4 al llegar a 4–4.5":"K 4 con calcio, o con fósforo";
  const out=[
  {lab:"1 · Peso para la dosis",val:pd,u:"kg",d:0,nivel:imc>=30&&pp===0?"warn":"ok",
   nota:"IMC "+tN(imc,1)+(imc>=30?". Obesidad: sin evidencia sólida; muchos usan el peso ajustado ("+tN(padj,0)+" kg) y miden urea del efluente.":". Si hay sobrecarga, usa el peso previo, no el inflado.")},
  {lab:"1 · Dosis prescrita y Qe",val:tN(dkg,0)+" mL/kg/h → "+tN(qe,0)+" mL/h",nivel:"ok",nota:"SOHO: 30 mL/kg/h hasta 99 kg; 25 arriba de 100 kg. Prescribe 25–30 para entregar 20–25."},
  {lab:"2 · Qb y agua de plasma",val:qb+" mL/min · Qp "+tN(qp,0)+" mL/h",nivel:"ok",nota:"SOHO: < 70 kg → 100; 70–99 → 150; ≥ 100 → 200 mL/min. Qr máx = 0.25 × Qp = "+tN(qrmax,0)+" mL/h."},
  {lab:"3 · Extracción neta (Quf)",val:quf,u:"mL/h",d:0,nivel:quf/pa>1.75?"bad":quf/pa>1.5?"warn":"ok",
   nota:{rescate:"Rescate: sin UF.",optim:"Optimización: igual al aporte menos diuresis (neutro).",estab:"Estabilización: neutro + acumulado en 48 h, tope 1.5 mL/kg/h.",destete:"Destete: neutro + acumulado en 48 h, tope 1.5 mL/kg/h."}[fase].replace(/\.$/,"")+" = "+tN(quf/pa,2)+" mL/kg/h"+(quf/pa>1.5?": concentra infusiones para bajar el aporte.":".")},
  {lab:"4 · Anticoagulación",val:cit?"Citrato 18 mmol/L a "+qpbp+" mL/h":anti==="heparina"?"HNF: bolo "+tN(30*pd,0)+" UI y "+tN(10*pd,0)+" UI/h":"Sin anticoagulante",nivel:"ok",
   nota:cit?"Dosis 3 mmol/L de sangre, PREbomba. Calcio aparte: 60 mL/h de la mezcla (≈ 2.4 mmol/h). Dializante sin calcio.":anti==="heparina"?"10 UI/kg/h prefiltro si TTPa < 40 s y plaquetas > 150 mil (nomograma SOHO).":"Predilución alta, Qb alto y lavados según protocolo."},
  {lab:"5–6 · Programa en la máquina",val:(cit?"PBP ":"Qr PRE ")+tN(pre,0)+" · Qr POST "+tN(post,0)+" · Qd "+tN(qd,0)+" · UF "+quf+" mL/h",nivel:"ok",
   nota:"Qe = Quf + PRE + POST + Qd = "+tN(R.qe,0)+" mL/h ("+tN(R.dosis,1)+" mL/kg/h). Reparto convectivo 80 % PRE / 20 % POST."},
  {lab:"7 · Fracción de filtración",val:R.ff,u:"%",d:1,nivel:trrcNivFF(R.ff),nota:R.ff>25?"Alta: sube el Qb, pasa POST a Qd o baja la UF.":"Meta ≤ 20–25 %."},
  {lab:"7 · Dosis corregida por predilución",val:R.dosisFD,u:"mL/kg/h",d:1,nivel:R.dosisFD<20?"warn":"ok",nota:"Factor de dilución "+tN(R.fd*100,0)+" %."},
  {lab:"Bolsas",val:bolsa,nivel:cit&&/con calcio/.test(bolsa)?"bad":"ok",nota:"Con fosfato si la hay: previene la hipofosfatemia. Bolsa con calcio nunca con citrato."},
  {lab:"Primeros controles",val:cit?"iCa postfiltro y del paciente a 1 h y 4 h":"TTPa y plaquetas cada 6 h",nivel:"ok",
   nota:"Después: iCa cada 6–8 h, Ca total cada 24 h (relación total/iónico), electrolitos, P y Mg cada 12 h, gasometría cada 6–8 h. Anota presiones basales."}];
  return out},
 formula:'<b>Los siete pasos</b> (hoja SOHO 3.0): 1) Qe = dosis × peso. 2) Qb por peso y Qp = Qb × 60 × (1 − Hto). 3) Quf según la fase de líquidos. 4) Anticoagulación. '+
  '5) Modalidad. 6) Flujos: Qr máx = 0.25 × Qp, 80 % PRE y 20 % POST (con citrato, el PRE es el flujo de la bolsa); Qd = Qe − (Quf + PRE + POST). 7) Comprueba FF y factor de dilución.<br>'+
  '<small>Peso ideal (Devine) = 50 (hombre) o 45.5 (mujer) + 0.91 × (talla − 152.4). Peso ajustado = ideal + 0.4 × (actual − ideal). En obesidad no hay ensayos de dosis: la SOHO baja a 25 mL/kg/h arriba de 100 kg.</small>',
 ref:"SOHO 3.0 (2019) · KDIGO LRA 2012 §5.8.4 · Neyra & Tolwani, Semin Dial 2021;34:432 · Murugan, JAMA Netw Open 2019 · Delphi citrato, Crit Care 2026"};

/* ---------- 2c. NUTRICIÓN Y PÉRDIDAS ---------- */
const TRRC_NUT={id:"trrc_nut",titulo:"Nutrición y pérdidas en TRRC",
 intro:'La TRRC se lleva aminoácidos, vitaminas y oligoelementos, y aporta calorías “escondidas” (citrato, lactato, glucosa). <b>Cuéntalas con nutrición.</b>',
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"qe",lab:"Qe efluente",u:"mL/h",v:2000,step:100},{k:"horas",lab:"Horas efectivas",u:"h",v:22,step:1},
  {k:"citpac",lab:"Citrato que llega al paciente",u:"mmol/h",v:6,step:.5},{k:"lact",lab:"Lactato de las bolsas",u:"mmol/L",v:3,step:1},
  {k:"qlac",lab:"Flujo de bolsas con lactato",u:"mL/h",v:1000,step:100},{k:"glu",lab:"Glucosa de las bolsas",u:"mg/dL",v:110,step:10},
  {k:"gpac",lab:"Glucosa del paciente",u:"mg/dL",v:150,step:10}],
 calc:v=>{const peso=Math.max(1,trrcNum(v.peso,70)),qe=Math.max(0,trrcNum(v.qe,2000)),hr=Math.min(24,Math.max(0,trrcNum(v.horas,22))),
  cit=Math.max(0,trrcNum(v.citpac,6)),lac=Math.max(0,trrcNum(v.lact,3)),ql=Math.max(0,trrcNum(v.qlac,1000)),glu=trrcNum(v.glu,110),gp=trrcNum(v.gpac,150);
  const litros=qe*hr/1000,aa=.25*litros,kc=cit*hr*.59,kl=lac*ql/1000*hr*.33,dg=(glu-gp)/100*qe/1000*hr,kg=dg*3.4;
  return [
  {lab:"Aminoácidos perdidos (estimado)",val:aa,u:"g/día",d:0,nivel:aa>15?"warn":"ok",nota:"≈ 0.25 g por litro de efluente ("+tN(litros,0)+" L/día). Descritos 10–15 g/día; suben con la dosis."},
  {lab:"Meta de proteína",val:tN(1.5*peso,0)+"–"+tN(1.7*peso,0)+" g/día",nivel:"ok",nota:"ESPEN 2021: 1.5–1.7 g/kg/día en TRRC. No restrinjas proteína para retrasar la terapia."},
  {lab:"Calorías del citrato",val:kc,u:"kcal/día",d:0,nivel:"ok",nota:"0.59 kcal por mmol metabolizado. Toma el citrato al paciente del simulador o de la calculadora de citrato."},
  {lab:"Calorías del lactato",val:kl,u:"kcal/día",d:0,nivel:"ok",nota:"0.33 kcal/mmol. Si la bolsa va como dializante solo se absorbe una parte: es un máximo."},
  {lab:"Glucosa ganada (+) o perdida (−)",val:dg,u:"g/día",d:0,nivel:"ok",nota:"Depende del gradiente con la glucosa del paciente: "+tN(kg,0)+" kcal/día. Con bolsas sin glucosa se pierde."},
  {lab:"Calorías no nutricionales",val:kc+kl+Math.max(0,kg),u:"kcal/día",d:0,nivel:"ok",nota:"Réstalas de la meta energética (20–25 kcal/kg/día ≈ "+tN(20*peso,0)+"–"+tN(25*peso,0)+") para no sobrealimentar."},
  {lab:"Micronutrientes",val:"tiamina, vitamina C, folato, selenio, cobre, zinc",nivel:"warn",nota:"Se pierden en el efluente: suplementa según el protocolo local, sobre todo después de la 1.ª semana."},
  {lab:"Electrolitos",val:"fósforo, magnesio y potasio",nivel:"ok",nota:"Usa la calculadora de potasio y fósforo; la hipofosfatemia retrasa el destete del ventilador."}]},
 formula:'<b>Aminoácidos</b> ≈ 0.25 g × litros de efluente al día (estimado). <b>Citrato</b> = mmol/día × 0.59 kcal. <b>Lactato</b> = mmol/día × 0.33 kcal. <b>Glucosa</b> = 3.4 kcal/g.<br>'+
  '<small>Pérdidas estimadas, no medidas: varían con la membrana, la modalidad y la albúmina. Valídalas con el equipo de nutrición.</small>',
 ref:"ESPEN 2021 (Fiaccadori, Clin Nutr 2021;40:1644) · ESPEN práctica 2024 · Neyra & Tolwani, Semin Dial 2021"};

/* ---------- 4b. LÁMINA: INICIO, PURGADO Y VIGILANCIA ---------- */
function trrcLista(x,f,tit,items,c){tTxt(x,tit,4,3,TPAL.txt,8);const n=Math.min(items.length,Math.floor(f/14)%(items.length+2));
 items.forEach((s,i)=>{const on=i<n;tBox(x,8,16+i*15,10,10,"#0e1c2c",on?c:"#2b4a6b");if(on)tTxt(x,"✓",9,17+i*15,c,8);tTxt(x,s,22,18+i*15,on?TPAL.txt:TPAL.dim,7)})}
const TRRC_L6=[
 {t:"<b>Antes de conectar</b>: indicación escrita, catéter con punta verificada, peso, BH, Na, K, iCa y Ca total, Mg, P, gasometría, lactato, TTPa, INR y fibrinógeno.",
  dib:(x,f)=>trrcLista(x,f,"ANTES DE CONECTAR",["indicación y consentimiento","punta del catéter verificada","peso previo y actual","laboratorios basales","prescripción en hoja"],TPAL.ok)},
 {t:"<b>Purgado</b>: set del tamaño correcto, bolsas colocadas y rotuladas, cebado con solución salina (sin heparina si hay TIH), sin aire en líneas y prueba automática aprobada.",
  dib:(x,f)=>trrcLista(x,f,"PURGADO",["set y filtro correctos","bolsas rotuladas","cebado sin aire","prueba automática OK","calentador encendido"],TPAL.azul)},
 {t:"<b>Conexión</b>: empieza con Qb de 50–100 mL/min y súbelo en minutos mirando las presiones. En el inestable, ten listo el vasopresor y considera conectar ambas líneas a la vez.",
  dib:(x,f)=>{tTxt(x,"CONEXIÓN",4,3,TPAL.txt,8);const qb=Math.min(150,50+Math.floor(f/4)*10);tBox(x,12,24,136,14,"#0e1c2c","#2b4a6b");
   tBox(x,12,24,Math.round(136*qb/150),14,TPAL.rojo);tTxt(x,"Qb "+qb+" mL/min",48,27,TPAL.txt,8);
   tTxt(x,"sube despacio, mira acceso y retorno",10,48,TPAL.dim,7);tTxt(x,"vasopresor listo",40,62,TPAL.warn,7)}},
 {t:"<b>Primera hora</b>: anota las presiones basales (acceso, retorno, TMP, caída), mide iCa postfiltro y del paciente si usas citrato, y revisa temperatura y balance.",
  dib:(x,f)=>trrcLista(x,f,"PRIMERA HORA",["presiones basales anotadas","iCa postfiltro y sistémico","temperatura y calentador","balance horario"],TPAL.amar)},
 {t:"<b>Cada turno</b>: balance horario, horas efectivas, tendencia de presiones, laboratorios, dosis de antibióticos y estado del catéter. Lo que no se anota no se entrega.",
  dib:(x,f)=>trrcLista(x,f,"CADA TURNO",["balance y UF neta","horas efectivas","tendencia de presiones","laboratorios","antibióticos ajustados"],TPAL.morado)},
 {t:"<b>Cambio de set</b>: a las 72 h como máximo (límite habitual del fabricante) o antes si se coagula. Si el circuito no está coagulado, devuelve la sangre al paciente.",
  dib:(x,f)=>{tTxt(x,"CAMBIO DE SET",4,3,TPAL.txt,8);const h=Math.floor(f*1.2)%80;tBox(x,12,30,136,14,"#0e1c2c","#2b4a6b");
   tBox(x,12,30,Math.round(136*Math.min(72,h)/72),14,h>=72?TPAL.bad:h>48?TPAL.warn:TPAL.ok);tTxt(x,Math.min(72,h)+" h",66,33,TPAL.txt,8);
   tTxt(x,"máximo 72 h · devuelve la sangre",12,54,TPAL.dim,7)}}];

/* ---------- 3. INDICACIONES, INICIO, DESTETE Y FÁRMACOS ---------- */
const TRRC_DEST={id:"trrc_destete",titulo:"Destete y paso a HD intermitente",
 intro:'La diuresis espontánea es el mejor predictor disponible para suspender la terapia. <b>No hay guía formal</b>: se decide junto al cuadro clínico.',
 campos:[{k:"diur",lab:"Diuresis de 24 h",u:"mL",v:450,step:50},{k:"fur",lab:"¿Con diurético?",v:"no",opts:[["no","Sin diurético"],["si","Con furosemida"]]},
  {k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"vaso",lab:"Vasopresor",v:"no",opts:[["no","Sin vasopresor"],["bajo","Dosis baja y bajando"],["alto","Dosis alta o subiendo"]]},
  {k:"sobre",lab:"Sobrecarga de volumen",v:"no",opts:[["no","Resuelta"],["si","Persistente"]]},
  {k:"k",lab:"Potasio",u:"mmol/L",v:4.2,step:.1},{k:"hco3",lab:"Bicarbonato",u:"mmol/L",v:22,step:1},
  {k:"estres",lab:"Prueba de estrés con furosemida",v:"nd",opts:[["nd","No hecha"],["resp","> 200 mL en 2 h"],["nores","< 200 mL en 2 h"]]}],
 calc:v=>{const d=trrcNum(v.diur,450),peso=Math.max(1,trrcNum(v.peso,70)),fur=v.fur==="si",vaso=v.vaso||"no",
  k=trrcNum(v.k,4.2),hco3=trrcNum(v.hco3,22),es=v.estres||"nd";
  const umbral=fur?2300:450;
  let p=0; if(d>=umbral)p+=2; else if(d>=umbral*.6)p+=1;
  if(vaso==="no")p+=1; if(vaso==="alto")p-=1;
  if(v.sobre!=="si")p+=1; if(es==="resp")p+=1; if(es==="nores")p-=1;
  if(k<5.5&&hco3>=20)p+=1;
  const vd=p>=5?"Suspende y vigila":p>=3?"Puedes intentarlo con vigilancia estrecha":"Todavía no";
  return [
  {lab:"Veredicto",val:vd,nivel:p>=5?"ok":p>=3?"warn":"bad",nota:"Suma de criterios: "+p+" de 6."},
  {lab:"Diuresis",val:d,u:"mL/24 h",d:0,nivel:d>=umbral?"ok":d>=umbral*.6?"warn":"bad",
   nota:fur?"Con diurético el umbral sube mucho (≈ 2300 mL/24 h en las series).":"Sin diurético, > 400–500 mL/24 h es el punto de corte más usado."},
  {lab:"Diuresis por hora y por kilo",val:d/24/peso,u:"mL/kg/h",d:2,nivel:d/24/peso>.5?"ok":"warn"},
  {lab:"Rendimiento del criterio",val:"S 66 % · E 74 %",nivel:"warn",nota:"Metaanálisis DOnE RRT: la diuresis es el predictor más estudiado, sin umbral óptimo validado."},
  {lab:"Prueba de estrés con furosemida",val:es==="resp"?"respondedor":es==="nores"?"no respondedor":"no hecha",nivel:es==="nores"?"bad":es==="resp"?"ok":"warn",
   nota:"1–1.5 mg/kg (1.5 si ya recibió furosemida): < 200 mL de orina en 2 h predice progresión de la LRA."},
  {lab:"Hemodinamia",val:vaso==="no"?"sin vasopresor":vaso==="bajo"?"vasopresor bajando":"vasopresor alto",nivel:vaso==="alto"?"bad":vaso==="bajo"?"warn":"ok"},
  {lab:"Paso a HD intermitente",val:vaso==="no"||vaso==="bajo"?"razonable":"aún no",nivel:vaso==="alto"?"warn":"ok",
   nota:"Cuando el paciente tolera volumen y vasopresor mínimo. Si hay riesgo de edema cerebral (falla hepática, hiponatremia grave), quédate en continua."},
  {lab:"Puente: terapia prolongada (SLED/PIRRT)",val:"6–12 h con la máquina de HD",nivel:vaso==="alto"?"warn":"ok",
   nota:"Útil al bajar el vasopresor o si hay pocos recursos: Qb 150–200, Qd 100–300 mL/min. Dosifica antibióticos tras la sesión y anticoagula como en HD."},
  {lab:"Antes de suspender",val:"revisa K, bicarbonato y fármacos",nivel:k>5.5||hco3<18?"warn":"ok",nota:"Al suspender, recalcula de inmediato las dosis de antibióticos: la depuración cambia de golpe."}]},
 formula:'<b>Criterios que suman</b>: diuresis sobre el umbral, sin vasopresor, sobrecarga resuelta, prueba de estrés con respuesta y electrolitos en orden.<br>'+
  '<small>No es un puntaje validado: ordena la decisión, no la sustituye. Ninguna guía recomienda cuándo ni cómo suspender.</small>',
 ref:"Katulka (DOnE RRT), Crit Care 2020;24:50 · Chawla, Crit Care 2013;17:R207 (prueba de estrés) · STARRT-AKI, NEJM 2020;383:240 · Manual de TRRC (destete, 2021)"};

const TRRC_FARM={id:"trrc_farm",titulo:"Fármacos en TRRC",
 intro:'La TRRC depura como un riñón de 25–40 mL/min. El error más frecuente es <b>dosificar de menos</b> los antibióticos. Confirma con farmacia.',
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"qe",lab:"Qe efluente",u:"mL/h",v:2100,step:100},
  {k:"sc",lab:"Coeficiente de cribado (Sc)",v:.9,step:.05},{k:"diur",lab:"Diuresis residual",u:"mL/24 h",v:200,step:100},
  {k:"farm",lab:"Fármaco",v:"vanco",opts:[["vanco","Vancomicina"],["mero","Meropenem"],["pip","Piperacilina-tazobactam"],["cefe","Cefepima"],
   ["fluco","Fluconazol"],["acic","Aciclovir"],["leve","Levetiracetam"],["otro","Otro (solo la regla general)"]]}],
 calc:v=>{const peso=Math.max(1,trrcNum(v.peso,70)),qe=Math.max(100,trrcNum(v.qe,2100)),sc=Math.max(.1,Math.min(1.2,trrcNum(v.sc,.9)));
  const cl=qe*sc/60,dosis=qe/peso;
  const F={vanco:["Carga 20–25 mg/kg; mantenimiento 7.5–10 mg/kg cada 12 h","Guíate por AUC (meta 400–600) o por niveles; Sc ≈ 0.8. Mide niveles pronto: con TRRC se acumula o se queda corta rápido."],
   mero:["Carga 1–2 g; luego 1 g cada 8 h (infusión extendida de 3 h si la MIC es alta)","Simulaciones Monte Carlo con efluente de 25–35 mL/kg/h: 750 mg cada 8 h alcanza 40 % fT > 4×MIC."],
   pip:["4.5 g cada 6–8 h, mejor en infusión extendida de 4 h","Sin monitoreo, hasta 74 % no alcanza el objetivo; con niveles, 80–100 %. Concentraciones muy altas se asociaron a más mortalidad."],
   cefe:["2 g cada 12 h; 2 g cada 8 h si el efluente es alto o la MIC es alta","⚠ Neurotoxicidad: mioclonías, encefalopatía y estado no convulsivo, sobre todo si no bajas la dosis al suspender la terapia."],
   fluco:["Carga 800 mg; luego 800 mg/día o 400 mg cada 12 h","Sc ≈ 1: se depura mucho. No uses la dosis de ERC avanzada."],
   acic:["5–10 mg/kg cada 12–24 h (cada 12 h en encefalitis con CVVHDF)","Usa peso ajustado en obesos. Vigila neurotoxicidad; ajusta a la baja si suspendes la terapia."],
   leve:["500–1000 mg cada 12 h","Se depura bien por convección y difusión; dosis menores dan crisis por subdosificación."],
   otro:["Dosis = depuración extracorpórea × coeficiente de cribado","Para hidrosolubles con unión a proteínas < 80 % y volumen de distribución pequeño, la TRRC depura de verdad."]};
  const f=F[v.farm||"vanco"]||F.otro;
  return [
  {lab:"Depuración extracorpórea",val:cl,u:"mL/min",d:1,nivel:"ok",nota:"= Qe × Sc / 60. Equivale a un filtrado de ese tamaño para el fármaco."},
  {lab:"Dosis del efluente",val:dosis,u:"mL/kg/h",d:1,nivel:trrcNivDosis(dosis),nota:dosis>30?"Dosis alta: la depuración de antibióticos sube junto con la de urea.":""},
  {lab:"Depuración total aproximada",val:cl+trrcNum(v.diur,200)/1440,u:"mL/min",d:1,nivel:"ok",nota:"Suma la diuresis residual; no olvides la función hepática."},
  {lab:"Pauta sugerida",val:f[0],nivel:"ok",nota:f[1]},
  {lab:"Reglas que no fallan",val:"dosis de carga completa",nivel:"ok",nota:"La carga depende del volumen de distribución, no de la depuración: no la reduzcas. Administra las dosis después del cambio de filtro cuando puedas."},
  {lab:"Al suspender o cambiar la dosis de TRRC",val:"recalcula el mismo día",nivel:"warn",nota:"Subir el efluente o volver a HD intermitente cambia la depuración de golpe: ahí aparecen la neurotoxicidad por cefepima y las fallas terapéuticas."},
  {lab:"Verificación",val:"farmacia clínica y niveles",nivel:"warn",nota:"Estas pautas son orientativas: valida con tu servicio de farmacia y con monitoreo terapéutico cuando exista."}]},
 formula:'<b>Depuración por TRRC (mL/min)</b> = Qe (mL/h) × Sc / 60, con Sc ≈ fracción libre del fármaco.<br>'+
  '<small>Se depuran bien los fármacos hidrosolubles, con unión a proteínas &lt; 80 % y volumen de distribución &lt; 1–2 L/kg. '+
  'La hemoadsorción (membranas adsorbentes) añade pérdida difícil de predecir.</small>',
 ref:"Jang & Awdishu, Semin Dial 2021;34:480 · Charoensareerat, Blood Purif 2023;52:503 (meropenem) · Mohd Rozi, J Antimicrob Chemother 2024;79:3078 (piperacilina) · Gatti & Pea, Expert Rev Anti Infect Ther 2025"};

/* ---------- 4. LÁMINAS ANIMADAS ---------- */
function trrcFlecha(x,x0,y0,x1,c){x.strokeStyle=c;x.lineWidth=1;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y0);x.stroke();
 const s=x1>x0?-3:3;x.beginPath();x.moveTo(x1,y0);x.lineTo(x1+s,y0-2);x.lineTo(x1+s,y0+2);x.closePath();x.fillStyle=c;x.fill()}
function trrcFibra(x,X,Y,W,H){tBox(x,X,Y,W,H,"#132b40","#2b4a6b");for(let i=0;i<5;i++)tBox(x,X+3+i*((W-6)/5),Y+2,2,H-4,"#c42a2c")}
const TRRC_L1=[
 {t:"<b>Difusión</b>: el dializante corre a contracorriente y los solutos pequeños (urea, K) pasan por gradiente. Depura poco las moléculas medianas.",
  dib:(x,f)=>{tTxt(x,"DIFUSIÓN",4,3,TPAL.txt,8);trrcFibra(x,20,20,120,36);
   for(let i=0;i<6;i++){const p=(f*1.5+i*14)%120;tBox(x,24+p,24,2,2,"#f5d33a")}
   for(let i=0;i<5;i++){const p=(f*1.2+i*20)%120;tBox(x,140-p,50,2,2,"#3cbf5a")}
   trrcFlecha(x,20,62,140,TPAL.verde);tTxt(x,"dializante ←",22,66,TPAL.verde,7);tTxt(x,"urea, K, pequeños →",24,12,TPAL.amar,7)}},
 {t:"<b>Convección</b>: el agua de plasma es arrastrada a través del poro y se lleva consigo los solutos (arrastre de solvente). Alcanza moléculas medianas como la mioglobina.",
  dib:(x,f)=>{tTxt(x,"CONVECCIÓN",4,3,TPAL.txt,8);trrcFibra(x,20,20,120,36);
   for(let i=0;i<7;i++){const p=(f*2+i*18)%110,yy=24+((i*7)%24);tBox(x,24+p,yy,3,3,"#9fe8ff")}
   for(let i=0;i<4;i++)trrcFlecha(x,40+i*26,58,40+i*26,TPAL.morado),tBox(x,38+i*26,56,5,2,TPAL.morado);
   tTxt(x,"agua + solutos ↓",46,62,"#9fe8ff",7);tTxt(x,"mioglobina, citocinas",30,12,"#9fe8ff",7)}},
 {t:"<b>Adsorción</b>: algunas membranas pegan moléculas a su superficie. Baja citocinas y endotoxina, pero se satura y <b>no ha bajado la mortalidad</b>.",
  dib:(x,f)=>{tTxt(x,"ADSORCIÓN",4,3,TPAL.txt,8);trrcFibra(x,20,20,120,36);
   for(let i=0;i<10;i++){const sat=Math.min(1,f/40),yy=22+((i*11)%30);tBox(x,24+((i*13)%110),yy,3,3,sat>i/10?"#f08a24":"#6f8aa3")}
   tTxt(x,"se satura ≈ 24–48 h",34,62,TPAL.naranja,7);tTxt(x,"evidencia limitada",40,72,TPAL.warn,7)}},
 {t:"En la práctica se mezclan: CVVHD difunde, CVVH convecta, CVVHDF hace las dos. La <b>dosis entregada</b> no cambia mucho entre ellas: 20–25 mL/kg/h.",
  dib:(x,f)=>{const m=["CVVHD","CVVH","CVVHDF","SCUF"],c=[TPAL.verde,TPAL.morado,TPAL.azul,TPAL.gris];
   tTxt(x,"MODALIDADES",4,3,TPAL.txt,8);m.forEach((s,i)=>{const on=Math.floor(f/14)%4===i;tBox(x,10,18+i*18,140,14,on?"#17283a":"#0e1c2c",c[i]);
    tTxt(x,s,14,21+i*18,c[i],8);tTxt(x,["difusión","convección","difusión + convección","solo líquido"][i],58,22+i*18,TPAL.dim,7)})}}];
const TRRC_L2=[
 {t:"<b>Postdilución</b>: la reposición entra después del filtro. Toda la depuración trabaja con sangre sin diluir: máxima eficiencia por litro.",
  dib:(x,f)=>{tTxt(x,"POSTDILUCIÓN",4,3,TPAL.txt,8);trrcFibra(x,30,24,70,34);
   trrcFlecha(x,10,40,28,TPAL.rojo);tTxt(x,"Qb",12,30,TPAL.rojo,7);
   trrcFlecha(x,102,40,140,TPAL.azul);tBox(x,118,30,3,8,TPAL.morado);trrcFlecha(x,120,34,120,TPAL.morado);
   tTxt(x,"Qr POST",112,20,TPAL.morado,7);tTxt(x,"hematocrito postfiltro ↑↑",22,66,TPAL.warn,7);
   const hc=Math.min(1,(f%60)/60);tBox(x,92,24,8,34,hc>.5?"#7a1418":"#9e1f22")}},
 {t:"<b>Predilución</b>: la reposición (o el citrato) entra antes del filtro. Baja el hematocrito dentro de las fibras y protege el circuito.",
  dib:(x,f)=>{tTxt(x,"PREDILUCIÓN",4,3,TPAL.txt,8);trrcFibra(x,30,24,70,34);
   trrcFlecha(x,10,40,28,TPAL.rojo);tBox(x,18,30,3,8,TPAL.blanco);trrcFlecha(x,20,34,20,TPAL.blanco);
   tTxt(x,"Qr PRE",8,20,TPAL.blanco,7);trrcFlecha(x,102,40,140,TPAL.azul);
   tBox(x,92,24,8,34,"#c42a2c");tTxt(x,"filtro más contento",34,66,TPAL.ok,7)}},
 {t:"El precio es la <b>dilución</b>: los solutos entran más diluidos, así que la misma dosis depura menos. Factor de dilución = Qp / (Qp + Qr pre).",
  dib:(x,f)=>{tTxt(x,"FACTOR DE DILUCIÓN",4,3,TPAL.txt,8);
   const ej=[["Qr pre 0","100 %"],["Qr pre 1000","89 %"],["Qr pre 1500","85 %"],["Qr pre 2500","78 %"]];
   ej.forEach((e,i)=>{const on=Math.floor(f/16)%4===i;tBox(x,10,18+i*17,140,13,on?"#17283a":"#0e1c2c",on?TPAL.amar:"#2b4a6b");
    tTxt(x,e[0],14,21+i*17,TPAL.txt,8);tTxt(x,e[1],118,21+i*17,on?TPAL.amar:TPAL.dim,8)});
   tTxt(x,"ejemplo: Qb 200, Hto 30",26,88,TPAL.dim,7)}},
 {t:"Regla práctica: reparte <b>80 % pre y 20 % post</b>. Algo de reposición postfiltro mantiene flujo en la cámara venosa y evita coágulos en la interfaz aire-sangre.",
  dib:(x,f)=>{tTxt(x,"REPARTO SUGERIDO",4,3,TPAL.txt,8);tBox(x,16,30,100,16,"#0e1c2c",TPAL.blanco);tBox(x,16,30,80,16,TPAL.blanco);
   tTxt(x,"80 % PRE",22,34,"#17283a",8);tBox(x,120,30,24,16,TPAL.morado);tTxt(x,"20 %",124,34,"#17283a",8);
   tBox(x,60,56,40,26,"#17283a","#2b4a6b");tBox(x,62,66,36,14,TPAL.azul);
   const b=(f/6)%10;tBox(x,76,58+b,3,3,"#bcd8f0");tTxt(x,"cámara venosa",48,86,TPAL.dim,7)}}];
const TRRC_L3=[
 {t:"La <b>fracción de filtración</b> es qué parte del agua de plasma sacas dentro del filtro: FF = ultrafiltración total / (Qp + Qr pre).",
  dib:(x,f)=>{tTxt(x,"FRACCIÓN DE FILTRACIÓN",4,3,TPAL.txt,8);trrcFibra(x,24,24,100,34);
   tTxt(x,"Qp = Qb × 60 × (1 − Hto)",20,66,TPAL.dim,7);
   for(let i=0;i<5;i++){const p=(f*2+i*22)%96;tBox(x,26+p,26,3,3,"#9fe8ff")}
   trrcFlecha(x,70,62,70,TPAL.amar);tTxt(x,"efluente",56,74,TPAL.amar,7)}},
 {t:"Al quitar agua, la sangre se concentra. Con FF arriba de 25 % el hematocrito postfiltro llega a 40–50 % y las fibras empiezan a coagularse.",
  dib:(x,f)=>{const ff=[15,20,25,30][Math.floor(f/18)%4];tTxt(x,"FF "+ff+" %",4,3,ff>25?TPAL.bad:ff>20?TPAL.warn:TPAL.ok,9);
   trrcFibra(x,24,22,100,36);tBox(x,112,22,12,36,ff>25?"#5a0d12":ff>20?"#7a1418":"#c42a2c");
   tTxt(x,"Hto post ≈ "+Math.round(30/(1-ff/100))+" %",60,64,ff>25?TPAL.bad:TPAL.txt,8);
   if(ff>25){tTxt(x,"coágulos",26,64,TPAL.bad,8);for(let i=0;i<4;i++)tBox(x,30+i*22,26+((i*9)%24),4,4,"#4a1118")}}},
 {t:"Para bajar la FF: sube el Qb, pasa reposición a predilución o baja la extracción. Subir solo la reposición postfiltro es lo que más coagula.",
  dib:(x,f)=>{tTxt(x,"CÓMO BAJAR LA FF",4,3,TPAL.txt,8);
   const op=[["↑ Qb",TPAL.ok],["→ reposición PRE",TPAL.ok],["↓ extracción neta",TPAL.ok],["↑ Qr POST",TPAL.bad]];
   op.forEach((o,i)=>{const on=Math.floor(f/15)%4===i;tBox(x,10,18+i*18,140,14,on?"#17283a":"#0e1c2c",o[1]);tTxt(x,o[0],16,21+i*18,o[1],8)})}},
 {t:"Guía rápida: con predilución alta, Qb ≥ 6 veces el flujo de reposición. En CVVHD, Qb ≥ 2.5 veces el Qd para que el efluente se sature.",
  dib:(x,f)=>{tTxt(x,"RELACIONES",4,3,TPAL.txt,8);tBox(x,12,22,136,24,"#0e1c2c",TPAL.morado);
   tTxt(x,"Qb ≥ 6 × Qr (predilución)",18,30,TPAL.morado,8);tBox(x,12,52,136,24,"#0e1c2c",TPAL.verde);
   tTxt(x,"Qb ≥ 2.5 × Qd (CVVHD)",18,60,TPAL.verde,8);
   const b=Math.floor(f/10)%2;tTxt(x,b?"revisa la FF en cada cambio":"",22,84,TPAL.dim,7)}}];
const TRRC_L4=[
 {t:"El citrato entra <b>antes del filtro</b> y quela el calcio iónico del circuito. Sin calcio libre no hay coagulación: la anticoagulación se queda en el circuito.",
  dib:(x,f)=>{tTxt(x,"CITRATO PREFILTRO",4,3,TPAL.txt,8);trrcFibra(x,30,26,90,32);
   tBox(x,14,34,4,10,TPAL.blanco);trrcFlecha(x,18,39,28,TPAL.blanco);
   for(let i=0;i<6;i++){const p=(f*2+i*18)%86;tBox(x,32+p,30+((i*7)%20),3,3,i%2?"#f4f4f4":"#9fe8ff")}
   tTxt(x,"Ca²⁺ + citrato → complejo",24,66,"#9fe8ff",7)}},
 {t:"Meta en el circuito: <b>Ca iónico postfiltro 0.25–0.35 mmol/L</b> (hasta 0.40 si hay riesgo de acumulación). Arriba de 0.50 sube la dosis; abajo de 0.25, bájala.",
  dib:(x,f)=>{tTxt(x,"Ca POSTFILTRO",4,3,TPAL.txt,8);tBox(x,16,30,128,12,"#0e1c2c","#2b4a6b");
   tBox(x,16+Math.round(128*.25/1.2),30,Math.round(128*.15/1.2),12,TPAL.ok);
   const v=.1+((f/30)%1)*.9,px0=16+Math.round(128*v/1.2);tBox(x,px0,26,2,20,TPAL.amar);
   tTxt(x,tN(v,2)+" mmol/L",px0-14,48,v>=.25&&v<=.4?TPAL.ok:TPAL.warn,8);
   tTxt(x,"0",14,44,TPAL.dim,7);tTxt(x,"1.2",136,44,TPAL.dim,7);tTxt(x,"zona verde 0.25–0.35",28,72,TPAL.ok,7)}},
 {t:"A la salida se repone calcio por una vena aparte. Meta en el paciente: <b>1.0–1.3 mmol/L</b>. El citrato que vuelve se metaboliza en hígado, músculo y riñón a bicarbonato.",
  dib:(x,f)=>{tTxt(x,"REPOSICIÓN Y METABOLISMO",4,3,TPAL.txt,8);trrcFibra(x,20,22,70,28);
   trrcFlecha(x,92,36,132,TPAL.azul);tBox(x,110,24,4,10,"#f4f4f4");trrcFlecha(x,112,30,112,"#f4f4f4");
   tTxt(x,"Ca²⁺",104,16,"#f4f4f4",7);tBox(x,118,56,30,24,"#17283a","#2b4a6b");tTxt(x,"Krebs",122,64,TPAL.ok,7);
   const b=Math.floor(f/12)%3;tTxt(x,"1 citrato → 3 HCO₃"+(b?"":" →"),20,60,TPAL.ok,8);
   tTxt(x,"hígado, músculo, riñón",20,72,TPAL.dim,7)}},
 {t:"<b>Acumulación</b> (no se metaboliza): Ca total/iónico ≥ 2.5, hipocalcemia y acidosis. <b>Sobrecarga</b> (sí se metaboliza): alcalosis por la carga de sodio.",
  dib:(x,f)=>{const ac=Math.floor(f/24)%2;tTxt(x,ac?"ACUMULACIÓN":"SOBRECARGA",4,3,ac?TPAL.bad:TPAL.warn,9);
   tBox(x,10,20,140,30,"#0e1c2c",ac?TPAL.bad:TPAL.warn);
   tTxt(x,ac?"Ca total/iónico ≥ 2.5":"HCO₃ ↑  pH ↑",16,26,ac?TPAL.bad:TPAL.warn,8);
   tTxt(x,ac?"iCa ↓ · acidosis · lactato ↑":"carga de sodio · SID ↑",16,38,TPAL.txt,7);
   tBox(x,10,56,140,30,"#0e1c2c","#2b4a6b");
   tTxt(x,ac?"↓ Qb · ↑ efluente (Qd)":"↑ efluente · ↓ bicarbonato",16,62,TPAL.ok,8);
   tTxt(x,ac?"si persiste: suspende el citrato":"o bolsa con menos álcali",16,74,TPAL.dim,7)}}];
const TRRC_L5=[
 {t:"Cuatro presiones medidas: <b>acceso</b> (negativa), <b>prefiltro</b>, <b>efluente</b> y <b>retorno</b>. TMP y caída de presión se calculan a partir de ellas.",
  dib:(x,f)=>{tTxt(x,"PRESIONES DEL CIRCUITO",4,3,TPAL.txt,8);
   tBox(x,18,30,20,34,"#132b40","#2b4a6b");trrcFibra(x,62,30,36,34);
   trrcFlecha(x,14,46,16,TPAL.rojo);tTxt(x,"acceso −50 a −150",8,70,"#ffb3b3",7);
   tTxt(x,"pre +100 a +250",46,20,"#ffb3b3",7);tTxt(x,"retorno +50 a +150",96,70,"#a8d0ff",7);
   const b=Math.floor(f/12)%4;[[30,28],[60,24],[100,24],[120,56]].forEach((p,i)=>tBox(x,p[0],p[1],4,4,b===i?TPAL.amar:"#2b4a6b"))}},
 {t:"<b>TMP</b> = (prefiltro + retorno)/2 − efluente. Sube despacio cuando los poros se tapan (clogging) y de golpe si algo obstruye la salida.",
  dib:(x,f)=>{tTxt(x,"TMP",4,3,TPAL.txt,8);tBox(x,12,20,136,46,"#0e1c2c","#2b4a6b");
   let py=60;x.strokeStyle=TPAL.amar;x.lineWidth=1;x.beginPath();x.moveTo(14,60);
   for(let i=0;i<130;i++){py=60-i*.22-(i>90?(i-90)*.9:0);x.lineTo(14+i,Math.max(22,py))}x.stroke();
   tTxt(x,"clogging lento",20,26,TPAL.amar,7);tTxt(x,"obstrucción",104,24,TPAL.bad,7);
   tTxt(x,"alarma si sube y sube",34,70,TPAL.dim,7)}},
 {t:"<b>Caída de presión</b> = prefiltro − retorno. Sube cuando las fibras se coagulan: el circuito está a punto de perderse aunque la TMP no haya volado.",
  dib:(x,f)=>{tTxt(x,"CAÍDA DE PRESIÓN",4,3,TPAL.txt,8);trrcFibra(x,34,24,80,36);
   const n=Math.floor(f/14)%5;for(let i=0;i<n;i++)tBox(x,37+i*16,26,3,32,"#4a1118");
   tTxt(x,"fibras coaguladas: "+n+"/5",34,66,n>2?TPAL.bad:TPAL.warn,8);
   tTxt(x,"ΔP ≈ "+(60+n*45)+" mmHg",40,76,n>2?TPAL.bad:TPAL.txt,8)}},
 {t:"Alarma de <b>acceso</b> muy negativo: catéter acodado, pegado a la pared o hipovolemia. Primero revisa al paciente y el catéter; bajar el Qb es un parche.",
  dib:(x,f)=>{tTxt(x,"ALARMA DE ACCESO",4,3,TPAL.bad,9);
   const b=Math.floor(f/10)%2;tBox(x,10,16,140,14,b?"#7a1420":"#3a1018",TPAL.bad);tTxt(x,"PRESIÓN DE ACCESO",28,19,b?"#ffd2d2":"#ff8d8d",8);
   tBox(x,100,40,30,40,"#1d3550","#2b4a6b");x.strokeStyle=TPAL.rojo;x.lineWidth=2;x.beginPath();x.moveTo(100,54);
   x.lineTo(70,54);x.lineTo(64,62);x.lineTo(40,62);x.stroke();tBox(x,62,58,8,8,"#4a1118");
   tTxt(x,"acodado",44,70,TPAL.bad,7);tTxt(x,"revisa catéter y volemia",26,84,TPAL.dim,7)}},
 {t:"Antes de culpar a la máquina: acceso, posición del paciente, FF, anticoagulación y tiempo del filtro. La <b>tendencia</b> de las presiones avisa horas antes.",
  dib:(x,f)=>{tTxt(x,"ORDEN DE REVISIÓN",4,3,TPAL.txt,8);
   ["1 acceso y posición","2 fracción de filtración","3 anticoagulación","4 edad del filtro"].forEach((s,i)=>{
    const on=Math.floor(f/14)%4===i;tBox(x,10,18+i*18,140,14,on?"#17283a":"#0e1c2c",on?TPAL.amar:"#2b4a6b");
    tTxt(x,s,16,21+i*18,on?TPAL.amar:TPAL.txt,8)})}}];
const TRRC_L0=[
 {t:"<b>Indicaciones renales</b>: hiperpotasemia o acidosis que no ceden, sobrecarga de volumen refractaria a diuréticos y uremia sintomática.",
  dib:(x,f)=>{tTxt(x,"INDICACIONES RENALES",4,3,TPAL.txt,8);
   ["K⁺ alto refractario","acidosis grave","sobrecarga refractaria","uremia sintomática"].forEach((s,i)=>{
    const on=Math.floor(f/14)%4===i;tBox(x,10,18+i*18,140,14,on?"#17283a":"#0e1c2c",on?TPAL.ok:"#2b4a6b");tTxt(x,s,16,21+i*18,on?TPAL.ok:TPAL.txt,8)})}},
 {t:"<b>No renales</b>: hiperamonemia, hipertermia, rabdomiólisis, intoxicaciones dializables, acidosis láctica por metformina y lisis tumoral. La hemoadsorción en sepsis: evidencia limitada.",
  dib:(x,f)=>{tTxt(x,"NO RENALES",4,3,TPAL.txt,8);
   const L=["amonio","hipertermia","rabdomiólisis","intoxicación","metformina","lisis tumoral"];
   L.forEach((s,i)=>{const on=Math.floor(f/10)%6===i;tBox(x,8+(i%2)*74,18+Math.floor(i/2)*20,68,16,on?"#17283a":"#0e1c2c",on?TPAL.naranja:"#2b4a6b");
    tTxt(x,s,12+(i%2)*74,22+Math.floor(i/2)*20,on?TPAL.naranja:TPAL.txt,8)});
   tTxt(x,"sepsis: adsorción sin beneficio en mortalidad",6,82,TPAL.warn,7)}},
 {t:"<b>Cuándo iniciar</b>: STARRT-AKI no encontró ventaja en empezar acelerado y hubo más dependencia de diálisis a 90 días. Sin urgencia, se puede esperar y vigilar.",
  dib:(x,f)=>{tTxt(x,"MOMENTO DE INICIO",4,3,TPAL.txt,8);
   tBox(x,10,20,64,30,"#0e1c2c",TPAL.warn);tTxt(x,"acelerado",14,26,TPAL.warn,8);tTxt(x,"más dependencia",14,38,TPAL.dim,7);
   tBox(x,86,20,64,30,"#0e1c2c",TPAL.ok);tTxt(x,"estándar",90,26,TPAL.ok,8);tTxt(x,"igual mortalidad",90,38,TPAL.dim,7);
   const b=Math.floor(f/14)%2;tTxt(x,b?"pero no lo pospongas de más":"AKIKI 2: esperar aún más dañó",10,62,TPAL.bad,8);
   tTxt(x,"urea muy alta u oliguria > 72 h: inicia",8,76,TPAL.txt,7)}},
 {t:"<b>Destete</b>: diuresis espontánea > 400–500 mL/día (mucho más si lleva furosemida) y hemodinamia estable. La prueba de estrés con furosemida ayuda a decidir.",
  dib:(x,f)=>{tTxt(x,"DESTETE",4,3,TPAL.txt,8);tBox(x,16,24,120,20,"#0e1c2c",TPAL.ok);
   const v=Math.round(((f/30)%1)*900);tBox(x,16,24,Math.round(120*Math.min(1,v/900)),20,v>450?"#16402a":"#3a1018");
   tTxt(x,v+" mL/24 h",48,30,v>450?TPAL.ok:TPAL.bad,8);tTxt(x,"umbral 400–500 sin diurético",20,50,TPAL.dim,7);
   tTxt(x,"prueba de furosemida: < 200 mL/2 h = malo",6,70,TPAL.warn,7);tTxt(x,"al suspender, recalcula antibióticos",10,82,TPAL.txt,7)}}];

/* ---------- 5. CASOS ---------- */
function trrcMon(st){const R=trrcCalc(st);return [["Dosis",tN(R.dosis,1)+" mL/kg/h",trrcNivDosis(R.dosis)],["FF",tN(R.ff,0)+" %",trrcNivFF(R.ff)],
 ["TMP",R.tmp+" mmHg",R.tmp>350?"bad":R.tmp>250?"warn":"ok"],["ΔP filtro",R.dpf+" mmHg",R.dpf>250?"bad":R.dpf>150?"warn":"ok"],
 ["Acceso",R.pacc+" mmHg",R.pacc<-200?"bad":"ok"],["Retorno",R.pret+" mmHg",R.pret>250?"bad":"ok"],
 ["UF neta",tN(R.nuf,2)+" mL/kg/h",R.nuf>1.75?"bad":R.nuf>1.3?"warn":"ok"],["Filtro",R.vida+" h previstas",R.vida<12?"bad":R.vida<24?"warn":"ok"]]}
const trrcBase=(o)=>Object.assign({peso:70,hto:30,mod:"cvvhdf",anti:"citrato",qb:130,qd:500,qpre:0,qpost:150,quf:100,aporte:120,diur:5,
 citd:3,citc:18,ca:60,cac:39.5,met:"normal",sup:1.5,kuf:45,coag:0,acc:"bien"},o||{});
const TRRC_CASOS=[
{id:"trrc_c1",titulo:"TMP que sube y filtro que se va",
 intro:'Varón de 62 años, choque séptico, CVVHDF con citrato desde hace 20 h. Enfermería avisa que la TMP subió de 90 a 310 mmHg en dos horas.',
 st:trrcBase({coag:75,qpost:500,qpre:0,qb:120}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Qué haces primero?",canvas:(x,st)=>trrcMaq(x,st,Date.now()),
  op:[{t:"Reviso FF, presiones y Ca postfiltro antes de mover flujos",pts:2,sig:"n2",ef:st=>{},
    fb:"Correcto. La FF está en 29 %: reposición postfiltro alta sobre un Qb bajo, con el citrato ya entrando prefiltro."},
   {t:"Subo la extracción neta para “aprovechar” el filtro que queda",pts:0,sig:"n2",ef:st=>{st.quf=400;st.coag=90},
    fb:"Empeora: más ultrafiltración sube la FF y la TMP, y la UF rápida le quita presión al paciente."},
   {t:"Cambio el set de inmediato y dejo los mismos flujos",pts:1,sig:"n2",ef:st=>{st.coag=0},
    fb:"Resuelve el momento, pero si no corriges la causa el filtro nuevo durará igual de poco."}]},
  n2:{t:"La FF es 29 %, el Ca postfiltro 0.30 y la caída de presión 150 mmHg y subiendo. ¿Cómo ajustas?",
  op:[{t:"Bajo la reposición POST a 100 y paso el resto a Qd",pts:2,sig:"fin",ef:st=>{st.qpost=100;st.qd=1400;st.coag=35},
    fb:"Bien. Con citrato, el flujo prefiltro ya es obligado: sobra convección postfiltro. La difusión no hemoconcentra. Subir el Qb subiría también el citrato."},
   {t:"Subo la dosis de citrato a 4.5 mmol/L para proteger el filtro",pts:0,sig:"fin",ef:st=>{st.citd=4.5},
    fb:"El Ca postfiltro ya estaba en meta: más citrato no arregla la hemoconcentración y sí aumenta la carga al paciente."},
   {t:"Dejo los flujos como están y cambio el citrato por heparina",pts:0,sig:"fin",ef:st=>{st.anti="heparina"},
    fb:"El problema es mecánico, no de anticoagulación; además pierdes la ventaja del citrato en vida del filtro."}]}},
 fin:st=>{const R=trrcCalc(st);return "FF "+tN(R.ff,0)+" %, TMP "+R.tmp+" mmHg, vida prevista "+R.vida+" h. El orden es: acceso → FF → anticoagulación → edad del filtro."},
 ref:"Juncos, Semin Dial 2021;34:411 · Neyra & Tolwani, Semin Dial 2021 · Hatamizadeh, CJASN 2020;15:1660"},
{id:"trrc_c2",titulo:"Hipocalcemia con citrato",
 intro:'Mujer de 48 años con CVVHDF y citrato a 3 mmol/L. Ca iónico del paciente 0.74 mmol/L, Ca total 2.1, sin temblor pero con QT largo.',
 st:trrcBase({ca:40,met:"normal"}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"Ca total/iónico = 2.8. ¿Qué significa y qué haces?",
  op:[{t:"Aviso, subo el calcio 20 mL/h y paro el citrato 30 min",pts:2,sig:"n2",ef:st=>{st.ca=60},
    fb:"Correcto. Con iCa < 0.8 el nomograma pide avisar, suspender citrato 30 min y subir el calcio 20 mL/h. La relación de 2.8 obliga a buscar acumulación."},
   {t:"Subo solo la infusión de calcio y sigo con los mismos flujos",pts:1,sig:"n2",ef:st=>{st.ca=50},
    fb:"Ayuda, pero una relación de 2.8 obliga a buscar acumulación: la hipocalcemia es la consecuencia, no la causa."},
   {t:"Suspendo la terapia completa hasta corregir el calcio",pts:0,sig:"n2",ef:st=>{st.quf=0;st.horas=16},
    fb:"Innecesario: la hipocalcemia se maneja sin perder el tratamiento, salvo acumulación franca que no cede."}]},
  n2:{t:"Lactato 5.8 en ascenso, bilirrubina 7 mg/dL y acidosis con brecha aniónica alta. ¿Siguiente paso?",
  op:[{t:"Bajo el Qb y subo el Qd para sacar más citrato",pts:2,sig:"fin",ef:st=>{st.qb=100;st.qd=1500;st.ca=70},
    fb:"Así se baja la carga de citrato: menos entrada (Qb) y más salida (efluente difusivo), con calcio suficiente. Revalora en 4–6 h."},
   {t:"Subo el Qb para que el circuito “lave” más rápido el citrato",pts:0,sig:"fin",ef:st=>{st.qb=200},
    fb:"Al revés: el citrato se dosifica por litro de sangre, así que más Qb significa más citrato al paciente."},
   {t:"Retiro el citrato de una vez y sigo sin anticoagulación",pts:1,sig:"fin",ef:st=>{st.anti="ninguna"},
    fb:"Es la salida si no mejora con los ajustes; de entrada cuesta vida de filtro, aunque es defendible con falla hepática grave."}]}},
 fin:st=>{const R=trrcCalc(st);return "Citrato al paciente ≈ "+tN(R.citpac,1)+" mmol/h. Acumulación = relación ≥ 2.5 + hipocalcemia + acidosis; se trata bajando la carga antes de rendirse."},
 ref:"Delphi citrato, Crit Care 2026;30:358 (enunciados 9, 10 y 13) · SOHO 3.0 (nomograma de calcio)"},
{id:"trrc_c3",titulo:"Acumulación de citrato en falla hepática",
 intro:'Hombre de 55 años con hepatitis alcohólica grave, INR 2.4, lactato 7. Se inicia CVVHD con citrato porque tiene sangrado digestivo reciente.',
 st:trrcBase({mod:"cvvhd",qd:1400,qpost:0,met:"higado",citd:3,qb:120}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Es razonable el citrato en este paciente?",
  op:[{t:"Sí, con carga baja de citrato, modo difusivo y vigilancia",pts:2,sig:"n2",ef:st=>{},
    fb:"El consenso Delphi 2026 lo respalda: la falla hepática ya no es contraindicación absoluta si hay monitoreo y ajuste de carga."},
   {t:"No: la falla hepática lo contraindica de forma absoluta",pts:0,sig:"n2",ef:st=>{st.anti="heparina"},
    fb:"Esa era la regla anterior. Y con sangrado digestivo reciente, la heparina es peor opción."},
   {t:"Prefiero sin anticoagulación por la coagulopatía que tiene",pts:1,sig:"n2",ef:st=>{st.anti="ninguna"},
    fb:"Aceptable con coagulopatía significativa (Delphi, enunciado 2); el precio es más fallas del circuito."}]},
  n2:{t:"A las 12 h: Ca total/iónico 2.6, iCa 0.85, lactato 9 y pH 7.22. ¿Qué haces?",
  op:[{t:"Qb a 100, Qd a 2000 y dosis objetivo de 2.5 mmol/L",pts:2,sig:"fin",ef:st=>{st.qb=100;st.qd=2000;st.citd=2.5},
    fb:"Las tres palancas correctas: menos entrada, más salida y meta de iCa postfiltro hacia 0.40. Revalora la relación de calcio y el ácido-base en 4–6 h."},
   {t:"Suspendo el citrato ahora mismo y sigo sin anticoagulante",pts:1,sig:"fin",ef:st=>{st.anti="ninguna"},
    fb:"Defendible con lactato en ascenso; el consenso sugiere primero bajar la carga y suspender si no mejora."},
   {t:"Doy bicarbonato intravenoso y dejo el citrato como está",pts:0,sig:"fin",ef:st=>{},
    fb:"Trata el número y no la causa: con acumulación el citrato sigue secuestrando calcio y generando acidosis."}]}},
 fin:st=>{const R=trrcCalc(st);return "Con "+tN(R.citinf,1)+" mmol/h al circuito, al paciente llegan ≈ "+tN(R.citpac,1)+" mmol/h. El lactato y su tendencia, no las pruebas hepáticas, predicen mejor la acumulación."},
 ref:"Delphi citrato, Crit Care 2026;30:358 (enunciados 2, 3, 12–15) · KDIGO LRA 2012 §5.3.2.2"},
{id:"trrc_c4",titulo:"Alcalosis por citrato",
 intro:'Paciente de 70 kg con CVVHDF y citrato, tercer día. pH 7.52, HCO₃ 34, Ca total/iónico 2.1, hemodinamia estable.',
 st:trrcBase({citd:3.5,qd:600,qpost:300,qb:110}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Qué está pasando y cómo lo corriges?",
  op:[{t:"Sobrecarga: subo el efluente y bajo la dosis de citrato",pts:2,sig:"fin",ef:st=>{st.qd=1200;st.citd=3},
    fb:"Exacto. Cada mmol de citrato metabolizado deja 3 de bicarbonato y la carga de sodio sube la diferencia de iones fuertes."},
   {t:"Acumulación de citrato: lo suspendo y sigo sin anticoagular",pts:0,sig:"fin",ef:st=>{st.anti="ninguna"},
    fb:"No: la relación de calcio es normal. La acumulación da acidosis e hipocalcemia, no alcalosis."},
   {t:"Cambio a una solución de reposición con menos bicarbonato",pts:2,sig:"fin",ef:st=>{},
    fb:"También válido (Delphi, enunciado 17), con o sin ajuste de flujos; vigila que no se te vaya al otro lado."}]}},
 fin:st=>"Sobrecarga: pH y bicarbonato altos con relación de calcio normal. Acumulación: acidosis con relación ≥ 2.5. Son cuadros opuestos.",
 ref:"Delphi citrato, Crit Care 2026 (enunciados 16 y 17) · Manual de TRRC (2021)"},
{id:"trrc_c5",titulo:"Hipofosfatemia a dosis alta",
 intro:'Varón de 80 kg, rabdomiólisis, CVVHDF a 35 mL/kg/h por tres días. Fósforo 1.3 mg/dL, K 3.1, debilidad y falla en el destete del ventilador.',
 st:trrcBase({peso:80,qd:1300,qpost:300,qpre:0,qb:120}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Qué haces con la prescripción?",
  op:[{t:"Paso a bolsas con fosfato y K 4 y repongo fosfato IV",pts:2,sig:"n2",ef:st=>{},
    fb:"Correcto. A dosis altas la hipofosfatemia llega a dos de cada tres pacientes; la bolsa con fosfato la previene."},
   {t:"Repongo fosfato IV y dejo las mismas bolsas sin fosfato",pts:1,sig:"n2",ef:st=>{},
    fb:"Ayuda, pero si la bolsa no lleva fosfato vas a estar reponiendo todos los días."},
   {t:"Paro la terapia unas horas para que suba el fósforo",pts:0,sig:"n2",ef:st=>{st.horas=14},
    fb:"Pierdes dosis y no resuelves nada: el tiempo fuera es la principal causa de dosis entregada baja."}]},
  n2:{t:"La mioglobina ya bajó y el paciente está estable. ¿Mantienes 35 mL/kg/h?",
  op:[{t:"No: vuelvo a la dosis estándar de 20–25 entregados",pts:2,sig:"fin",ef:st=>{st.qd=700;st.qpost=200},
    fb:"Así es. La dosis alta es transitoria y dirigida a un objetivo; luego vuelve al rango habitual."},
   {t:"Sí: en rabdomiólisis siempre conviene la dosis alta",pts:0,sig:"fin",ef:st=>{},
    fb:"No hay evidencia de beneficio en mortalidad con dosis altas en rabdomiólisis, y sí más hipofosfatemia e hipopotasemia."},
   {t:"Subo más la dosis para depurar toda la mioglobina",pts:0,sig:"fin",ef:st=>{st.qd=2600},
    fb:"La hemofiltración de alto volumen no mejoró desenlaces y aumenta las pérdidas de nutrientes y antibióticos."}]}},
 fin:st=>{const R=trrcCalc(st);return "Dosis actual "+tN(R.dosis,1)+" mL/kg/h. Pérdidas de fosfato, potasio, aminoácidos y micronutrientes suben con la dosis: vigílalas."},
 ref:"RENAL, NEJM 2009;361:1627 · IVOIRE, Intensive Care Med 2013;39:1535 · Neyra & Tolwani, Semin Dial 2021"},
{id:"trrc_c6",titulo:"Hipotermia silenciosa",
 intro:'Mujer de 60 kg en CVVHDF a 30 mL/kg/h. Temperatura 34.6 °C, sin escalofríos, lactato estable y procalcitonina en descenso.',
 st:trrcBase({peso:60,qd:500,qpost:200,qb:110}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Cómo lo interpretas?",
  op:[{t:"Caliento el circuito y uso manta, sin parar la terapia",pts:2,sig:"fin",ef:st=>{},
    fb:"Correcto. El circuito extracorpóreo pierde calor; el calentador y la manta lo corrigen."},
   {t:"Suspendo la terapia hasta que recupere la temperatura",pts:0,sig:"fin",ef:st=>{st.horas=12},
    fb:"Pierdes dosis sin necesidad; además la hipotermia vuelve al reconectar si no calientas el circuito."},
   {t:"Doy por descartada la infección: no tiene fiebre",pts:0,sig:"fin",ef:st=>{},
    fb:"Trampa clásica: la TRRC enmascara la fiebre. La ausencia de fiebre no descarta nada."},
   {t:"Pido hemocultivos y cambio de antibiótico de inmediato",pts:1,sig:"fin",ef:st=>{},
    fb:"Sensato si hay otros datos de infección, pero aquí la causa más probable es la pérdida de calor del circuito."}]}},
 fin:st=>"La hipotermia del circuito es esperable: se corrige calentando, no suspendiendo, y recuerda que oculta la fiebre.",
 ref:"Manual de TRRC (complicaciones, 2021) · Juncos, Semin Dial 2021"},
{id:"trrc_c7",titulo:"Sobre-UF con hipotensión",
 intro:'Varón de 70 kg, balance acumulado +6 L. Se programó extracción de 250 mL/h. A las 3 h: presión 78/40, noradrenalina de 0.1 a 0.35 µg/kg/min.',
 st:trrcBase({quf:250,aporte:100}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Qué haces?",canvas:(x,st)=>trrcMaq(x,st,Date.now()),
  op:[{t:"Pauso la UF o la bajo a ≤ 1 mL/kg/h y reviso precarga",pts:2,sig:"n2",ef:st=>{st.quf=70},
    fb:"Correcto. 250 mL/h en 70 kg son 3.6 mL/kg/h: muy por arriba de lo tolerable."},
   {t:"Mantengo la extracción y subo la noradrenalina",pts:0,sig:"n2",ef:st=>{st.quf=250},
    fb:"Ultrafiltrar contra el vasopresor se asoció a más mortalidad y a daño isquémico de órganos."},
   {t:"Suspendo toda la terapia hasta que se estabilice",pts:1,sig:"n2",ef:st=>{st.quf=0;st.horas=16},
    fb:"Basta con pausar la UF: la depuración puede continuar sin quitar volumen."}]},
  n2:{t:"Estabiliza con la UF en pausa. ¿Cómo sigues con los 6 L?",
  op:[{t:"Bajo aportes y quito ≤ 1.5 mL/kg/h durante 72 h",pts:2,sig:"fin",ef:st=>{st.quf=105;st.aporte=40},
    fb:"Así es. La UF neta de la máquina incluye lo que entra: concentrar infusiones es lo que deja un balance negativo sin exceder 1.5 mL/kg/h."},
   {t:"Regreso a 250 mL/h ahora que la presión ya mejoró",pts:0,sig:"fin",ef:st=>{st.quf=250},
    fb:"Repites el error: el análisis del RENAL asoció > 1.75 mL/kg/h con menor supervivencia."},
   {t:"Mantengo balance neutro hasta que salga del choque",pts:1,sig:"fin",ef:st=>{st.quf=40},
    fb:"Razonable en fase de optimización; después habrá que entrar en balance negativo."}]}},
 fin:st=>{const R=trrcCalc(st);return "UF neta "+tN(R.nuf,2)+" mL/kg/h y balance "+tN(R.balance,0)+" mL/h. Zona habitual: 1.0–1.5 mL/kg/h; el balance negativo se logra también bajando aportes."},
 ref:"Murugan, JAMA Netw Open 2019;2:e195418 · Balakumar & Murugan, Crit Care Clin 2021;37:433"},
{id:"trrc_c8",titulo:"Hiponatremia crónica en TRRC",
 intro:'Mujer de 58 años, 60 kg, Na 110 mmol/L de varias semanas, desnutrida, LRA oligúrica y sobrecarga. Se indica TRRC. Bolsa estándar: Na 140.',
 st:trrcBase({peso:60,qd:500,qpost:200,qb:110}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Cómo evitas la sobrecorrección?",
  op:[{t:"Bajo el Na de la bolsa con glucosada 5 % y mido Na c/4–6 h",pts:2,sig:"n2",ef:st=>{},
    fb:"Correcto. 1 L de glucosada 5 % en 5 L de bolsa de 140 deja ≈ 117 mmol/L."},
   {t:"Dejo la bolsa estándar y bajo mucho la dosis de efluente",pts:1,sig:"n2",ef:st=>{st.qd=300;st.qpost=100},
    fb:"Frena algo la corrección, pero sacrificas depuración y sigues con un gradiente de 30 mmol/L."},
   {t:"Hago una sesión corta de hemodiálisis intermitente",pts:0,sig:"n2",ef:st=>{},
    fb:"La máquina de HD no baja de ~130 mmol/L de sodio: riesgo alto de corregir de más y de desmielinización."}]},
  n2:{t:"A las 10 h el Na subió 9 mmol/L. ¿Qué haces?",
  op:[{t:"Bajo más el Na de la bolsa y agrego glucosada 5 % IV",pts:2,sig:"fin",ef:st=>{},
    fb:"Bien. Con alto riesgo de desmielinización la meta es ≤ 8 mmol/L en 24 h; la TRRC se ajusta hora a hora e incluso permite re-bajar el sodio."},
   {t:"Lo dejo así: ya casi alcanza la cifra normal de sodio",pts:0,sig:"fin",ef:st=>{},
    fb:"Pasarse del límite es justo lo que produce desmielinización osmótica, con secuelas irreversibles."},
   {t:"Suspendo la terapia hasta el siguiente control de Na",pts:1,sig:"fin",ef:st=>{st.horas=10},
    fb:"Frena la corrección, pero deja sin tratar la sobrecarga y la LRA."}]}},
 fin:st=>"Hiponatremia crónica con alto riesgo (desnutrición, Na ≤ 110): ≤ 8 mmol/L/24 h. La bolsa manda: modifícala, etiquétala y mide seguido.",
 ref:"Rosner & Connor, CJASN 2018;13:787 · Yessayan, Am J Kidney Dis 2014;64:305 · Manual de TRRC (disnatremias, 2021)"},
{id:"trrc_c9",titulo:"Dosis entregada por los suelos",
 intro:'Prescribiste 30 mL/kg/h. Revisando 24 h: dos cambios de filtro, una tomografía y alarmas frecuentes. Horas efectivas: 17.',
 st:trrcBase({qd:600,qpost:200,horas:17,funbun:.82,acc:"limite"}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Qué haces con los números en la mano?",
  op:[{t:"Mido urea en efluente y plasma, y cuento el tiempo fuera",pts:2,sig:"n2",ef:st=>{},
    fb:"Correcto. El volumen del efluente sobreestima la dosis: la relación urea efluente/plasma la aterriza."},
   {t:"Subo el efluente a 45 mL/kg/h para compensar la pérdida",pts:1,sig:"n2",ef:st=>{st.qd=1400},
    fb:"Compensa en el papel, pero sin arreglar el tiempo fuera pierdes antibióticos y nutrientes sin ganar depuración real."},
   {t:"Cambio a hemodiálisis intermitente diaria desde hoy",pts:0,sig:"n2",ef:st=>{},
    fb:"No con inestabilidad hemodinámica; además el problema es logístico y se puede resolver."}]},
  n2:{t:"El catéter femoral de 20 cm alarma al movilizar. ¿Qué sigue?",
  op:[{t:"Lo cambio por femoral de 24 cm o por yugular derecha",pts:2,sig:"fin",ef:st=>{st.acc="bien";st.horas=22},
    fb:"Bien: el acceso es la causa número uno de tiempo fuera. En femoral, 24 cm da menos disfunción que 20 cm."},
   {t:"Invierto las líneas del catéter para que deje de alarmar",pts:0,sig:"fin",ef:st=>{st.acc="limite"},
    fb:"Parche con recirculación alta: baja la dosis real aunque la máquina deje de alarmar."},
   {t:"Bajo el Qb a 80 mL/min para que la máquina no alarme",pts:1,sig:"fin",ef:st=>{st.qb=80},
    fb:"Silencia la alarma pero sube la FF y acorta la vida del filtro: más tiempo fuera a la larga."}]}},
 fin:st=>{const R=trrcCalc(st);return "Con "+R.hora+" h efectivas y relación urea "+tN(R.funbun,2)+", entregas ≈ "+tN(R.entregada,1)+" mL/kg/h. Meta: ≥ 80 % de lo prescrito."},
 ref:"Claure-Del Granado, CJASN 2011;6:467 · Rewa (ADQI 22), J Crit Care 2019;54:52 · Juncos, Semin Dial 2021"},
{id:"trrc_c10",titulo:"Alarma de presión de acceso",
 intro:'Tres de la mañana. La máquina alarma por presión de acceso: −245 mmHg. Catéter yugular derecho colocado hace 6 h, paciente recién movilizado.',
 st:trrcBase({acc:"mal",qb:200}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Primer movimiento?",canvas:(x,st)=>trrcMaq(x,st,Date.now()),
  op:[{t:"Reviso catéter, posición de la cabeza y volemia",pts:2,sig:"n2",ef:st=>{st.acc="limite"},
    fb:"Correcto. La presión de acceso depende del Qb y del acceso: con Qb fijo, el cambio es del catéter o de la volemia."},
   {t:"Subo el Qb para “vencer” la resistencia del catéter",pts:0,sig:"n2",ef:st=>{st.qb=250;st.acc="mal"},
    fb:"Al revés: a más Qb, más negativa la presión de acceso y más alarmas."},
   {t:"Silencio la alarma y reanudo hasta que vuelva a sonar",pts:0,sig:"n2",ef:st=>{st.coag=40},
    fb:"Los paros repetidos coagulan el circuito y te roban horas de terapia."}]},
  n2:{t:"La punta quedó alta en la cava superior y el paciente va a quirófano en 2 h. ¿Qué haces?",
  op:[{t:"Qb más bajo como puente y recambio sobre guía al volver",pts:2,sig:"fin",ef:st=>{st.qb=150;st.acc="bien"},
    fb:"Bien. Un catéter ya expuesto no se avanza: se recambia sobre guía con la punta en la unión cava-aurícula. La posición pesa más que el calibre."},
   {t:"Invierto las líneas hasta que regrese de quirófano",pts:1,sig:"fin",ef:st=>{st.acc="limite"},
    fb:"Sirve como parche corto, pero la recirculación baja la dosis entregada."},
   {t:"Retiro el catéter y coloco uno nuevo en subclavio",pts:0,sig:"fin",ef:st=>{st.acc="bien"},
    fb:"El subclavio es la última opción: estenosis y pérdida del capital vascular en alguien con riesgo de ERC."}]}},
 fin:st=>{const R=trrcCalc(st);return "Acceso "+R.pacc+" mmHg con Qb "+R.qb+". Orden: paciente y catéter primero; bajar el Qb es puente, no solución."},
 ref:"Juncos, Semin Dial 2021;34:411 · Cathedia Study Group · SOHO 3.0 (sitios y calibres)"},
{id:"trrc_c11",titulo:"Hiperamonemia",
 intro:'Mujer de 24 años, 55 kg, falla hepática aguda, amonio 190 µmol/L, encefalopatía grado III con edema cerebral en la tomografía.',
 st:trrcBase({peso:55,mod:"cvvhd",qd:2000,qpost:0,anti:"ninguna"}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Qué modalidad y qué dosis?",
  op:[{t:"Continua a dosis alta (≥ 40 mL/kg/h) midiendo amonio",pts:2,sig:"n2",ef:st=>{st.qd=2600},
    fb:"Correcto. La depuración de amonio sigue al flujo del efluente (Slack 2014: 35 vs 90 mL/kg/h); la continua evita cambios osmóticos bruscos."},
   {t:"Hemodiálisis intermitente de alta eficiencia de inmediato",pts:0,sig:"n2",ef:st=>{},
    fb:"Con edema cerebral, la HD intermitente empeora el desequilibrio osmótico y la presión intracraneal."},
   {t:"Continua a la dosis estándar de 25 mL/kg/h",pts:1,sig:"n2",ef:st=>{},
    fb:"Mejor que nada, pero suele quedarse corta para bajar amonio con rapidez."}]},
  n2:{t:"¿Anticoagulación en esta paciente?",
  op:[{t:"Sin anticoagulante, o citrato con vigilancia estrecha",pts:2,sig:"fin",ef:st=>{},
    fb:"Las dos son defendibles: con coagulopatía grave, sin anticoagulación; con citrato, monitoreo intensivo de la relación de calcio."},
   {t:"Heparina no fraccionada a dosis plena por el circuito",pts:0,sig:"fin",ef:st=>{st.anti="heparina"},
    fb:"Riesgo de sangrado alto en falla hepática aguda y sin ventaja sobre el citrato."},
   {t:"Citrato a 4.5 mmol/L para asegurar la vida del filtro",pts:0,sig:"fin",ef:st=>{st.citd=4.5},
    fb:"Más carga de citrato es justo lo que no quieres con el metabolismo hepático comprometido."}]}},
 fin:st=>{const R=trrcCalc(st);return "Dosis "+tN(R.dosis,1)+" mL/kg/h. Baja el amonio sin cambios osmóticos bruscos; mantén el Na en 145–150 con la bolsa si hay edema cerebral."},
 ref:"Gupta, CJASN 2016;11:1872 · Slack, Liver Int 2014;34:42 · Manual de TRRC (hiperamonemia, 2021) · Delphi citrato, Crit Care 2026"},
{id:"trrc_c12",titulo:"Acidosis láctica por metformina",
 intro:'Varón de 68 años con LRA, metformina en casa, pH 6.92, lactato 15, HCO₃ 5, presión 85/45 con noradrenalina.',
 st:trrcBase({qd:800,qpost:300,anti:"citrato",met:"lactato",qb:120}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Qué terapia eliges?",
  op:[{t:"HD intermitente si la tolera: depura más rápido",pts:2,sig:"n2",ef:st=>{},
    fb:"Correcto: EXTRIP prefiere la intermitente (pH ≤ 7.0, lactato > 20 o choque son indicaciones) porque depura metformina y corrige la acidosis más rápido."},
   {t:"TRRC desde el inicio porque requiere vasopresor",pts:1,sig:"n2",ef:st=>{},
    fb:"Aceptable si no tolera la intermitente o no hay HD: EXTRIP prefiere la intermitente aun con choque (1D) y deja la continua como alternativa (2D)."},
   {t:"Solo bicarbonato intravenoso y esperar a que se elimine",pts:0,sig:"n2",ef:st=>{},
    fb:"Insuficiente con pH de 6.92 y metformina acumulada: necesitas depuración."}]},
  n2:{t:"Con lactato de 15 y en ascenso, ¿qué piensas del citrato?",
  op:[{t:"Riesgo alto de acumulación: otra estrategia por ahora",pts:2,sig:"fin",ef:st=>{st.anti="ninguna"},
    fb:"Correcto. El lactato en ascenso es el mejor marcador de metabolismo del citrato comprometido (Delphi, enunciado 4)."},
   {t:"El lactato no influye en el metabolismo del citrato",pts:0,sig:"fin",ef:st=>{},
    fb:"Sí importa: con lactato ≥ 4 mmol/L sube la incidencia de acumulación, y su depuración a 12 h predice todavía mejor."},
   {t:"Citrato a dosis estándar y sin ningún ajuste especial",pts:1,sig:"fin",ef:st=>{},
    fb:"Se puede usar con lactato alto si está estable o bajando; con 15 y en ascenso, no."}]}},
 fin:st=>"Acidosis láctica por metformina: depuración sí o sí. Intermitente si la tolera, continua si no; cuidado con el citrato cuando el lactato sube.",
 ref:"EXTRIP metformina (Calello, Crit Care Med 2015;43:1716) · Delphi citrato, Crit Care 2026 (enunciado 4) · Manual de TRRC (intoxicaciones, 2021)"},
{id:"trrc_c13",titulo:"Trombocitopenia por heparina",
 intro:'Varón de 66 años, 80 kg, CVVHDF con heparina desde hace 6 días. Plaquetas de 210 a 70 mil, trombosis venosa en el brazo, 4T de 7 puntos.',
 st:trrcBase({peso:80,anti:"heparina",qb:150,qd:1000,qpre:1000,qpost:300,coag:40}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Qué haces con la heparina?",
  op:[{t:"Suspendo toda heparina, incluidos sellos y lavados",pts:2,sig:"n2",ef:st=>{st.anti="ninguna"},
    fb:"Correcto. En la trombocitopenia inducida por heparina (TIH) se retira toda exposición, también el sello del catéter y los lavados."},
   {t:"Bajo la heparina a 5 UI/kg/h y vigilo las plaquetas",pts:0,sig:"n2",ef:st=>{st.anti="heparina"},
    fb:"No: en la TIH cualquier dosis mantiene la activación plaquetaria y el riesgo de trombosis."},
   {t:"Transfundo plaquetas y dejo la heparina igual",pts:0,sig:"n2",ef:st=>{},
    fb:"Doble error: la heparina sigue y las plaquetas transfundidas pueden alimentar la trombosis. Solo se transfunden si hay sangrado grave."}]},
  n2:{t:"Ya sin heparina. ¿Cómo anticoagulas al paciente y al circuito?",
  op:[{t:"Argatrobán sistémico y citrato para el circuito",pts:2,sig:"fin",ef:st=>{st.anti="citrato";st.qpre=0;st.coag=0},
    fb:"Bien. La trombosis exige un anticoagulante no heparínico a dosis reducida en el crítico; el citrato protege el circuito sin heparina."},
   {t:"Enoxaparina a dosis plena, que es más segura",pts:0,sig:"fin",ef:st=>{},
    fb:"No: las heparinas de bajo peso tienen reacción cruzada con los anticuerpos de la TIH y además se acumulan en la LRA."},
   {t:"Solo citrato regional y nada sistémico por ahora",pts:1,sig:"fin",ef:st=>{st.anti="citrato";st.qpre=0;st.coag=0},
    fb:"Protege el filtro, pero no trata la trombosis: la TIH con trombosis requiere anticoagulación sistémica."}]}},
 fin:st=>"TIH: retira toda heparina, usa un anticoagulante no heparínico (argatrobán con TTPa 1.5–3 × basal) y citrato para el circuito. Sin warfarina hasta que las plaquetas se recuperen.",
 ref:"ASH 2018 TIH (Cuker, Blood Adv 2018;2:3360) · KDIGO LRA 2012 §5.3 (TIH: suspender toda heparina, 1A) · Delphi citrato, Crit Care 2026"},
{id:"trrc_c14",titulo:"Programar a un paciente nuevo",
 intro:'Mujer de 60 kg (peso previo), choque séptico, K 6.4, pH 7.18, anúrica. El interno ya programó: Qb 200, citrato 3 mmol/L, Qd 2500, Qr POST 600, UF 300 mL/h.',
 st:trrcBase({peso:60,qb:200,qd:2500,qpost:600,quf:300,aporte:150}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"El efluente sale en ≈ 90 mL/kg/h. ¿Qué haces?",canvas:(x,st)=>trrcMaq(x,st,Date.now()),
  op:[{t:"Bajo el Qb a 100 y ajusto Qd y POST a 25–30",pts:2,sig:"n2",ef:st=>{st.qb=100;st.qd=500;st.qpost=200},
    fb:"Correcto. Con citrato, el Qb fija el flujo de la bolsa: Qb 100 da 1000 mL/h prefiltro. Dosis más altas no mejoraron la supervivencia (RENAL, IVOIRE)."},
   {t:"Lo dejo: más dosis es mejor en el choque séptico",pts:0,sig:"n2",ef:st=>{},
    fb:"No: 70 mL/kg/h no superó a 35 en IVOIRE y arrastra fosfato, potasio, aminoácidos y antibióticos."},
   {t:"Bajo solo el Qd y conservo el Qb de 200 mL/min",pts:1,sig:"n2",ef:st=>{st.qd=500},
    fb:"Mejora, pero con Qb 200 el citrato solo ya son 2000 mL/h: la dosis sigue alta y la carga de citrato también."}]},
  n2:{t:"Presión 82/45 con noradrenalina 0.3 µg/kg/min. ¿Y la extracción de 300 mL/h?",
  op:[{t:"UF en 0: fase de rescate, todavía sin quitar volumen",pts:2,sig:"n3",ef:st=>{st.quf=0},
    fb:"Correcto. En rescate la UF no se recomienda; pasarás a balance neutro y luego negativo conforme baje el vasopresor."},
   {t:"La mantengo: tiene sobrecarga y hay que quitarla",pts:0,sig:"n3",ef:st=>{},
    fb:"300 mL/h son 5 mL/kg/h con vasopresor en ascenso: hipoperfusión y más daño renal."},
   {t:"La bajo a 150 mL/h y vigilo la presión cada hora",pts:1,sig:"n3",ef:st=>{st.quf=150},
    fb:"Menos agresivo, pero sigue siendo 2.5 mL/kg/h en plena fase de rescate."}]},
  n3:{t:"K 6.4. Tienes bolsas con K 0, K 2 sin calcio y K 4 con calcio. ¿Cuál usas de dializante?",
  op:[{t:"K 2 sin calcio; paso a K 4 cuando baje el potasio",pts:2,sig:"fin",ef:st=>{},
    fb:"Correcto. Baja el K sin dejarlo en cero y respeta el citrato. Cuando llegue a 4–4.5, cambia a K 4 sin calcio."},
   {t:"K 0 durante todo el tratamiento para ir a lo seguro",pts:0,sig:"fin",ef:st=>{},
    fb:"Riesgo de hipopotasemia y arritmias en horas: el K 0 es solo para hiperpotasemia extrema y por poco tiempo."},
   {t:"K 4 con calcio, que es la bolsa fisiológica",pts:0,sig:"fin",ef:st=>{},
    fb:"Con citrato no se usan bolsas con calcio (Delphi 2026): restan eficacia al bloqueo. Y con K 6.4, la K 4 lo baja muy despacio."}]}},
 fin:st=>{const R=trrcCalc(st);return "Prescripción final: "+tN(R.dosis,1)+" mL/kg/h, FF "+tN(R.ff,0)+" %, UF "+R.quf+" mL/h. Usa la calculadora “Prescripción inicial” para hacerlo paso a paso."},
 ref:"SOHO 3.0 (2019) · KDIGO LRA 2012 §5.8.4 · IVOIRE, Intensive Care Med 2013;39:1535 · Delphi citrato, Crit Care 2026 (enunciado 22)"}];

/* ---------- registro ---------- */
taller({id:"trrc",icon:"🩸",titulo:"Terapias continuas (TRRC/CRRT)",
 desc:"Simulador de máquina, calculadoras de guardia, casos y láminas.",grupo:"2 · Terapias extracorpóreas",orden:30,
 abrir:back=>tMenu("🩸 TRRC / CRRT",
  'Para programar y revisar en la guardia, y para estudiar. Meta de dosis <b>entregada 20–25 mL/kg/h</b>; prescribe 25–30. Las pantallas imitan el estilo de un monitor, sin marcas: confirma todo con tu equipo y el inserto local.',
  [{icon:"📝",t:"Prescripción inicial paso a paso",d:"Paciente nuevo: de peso y fase de líquidos a la máquina programada.",fn:b=>tCalc(TRRC_PRESC,b)},
   {icon:"🖥️",t:"Simulador de máquina",d:"Flujos, presiones, alarmas y dosis en vivo.",fn:b=>tCalc(TRRC_SIM,b)},
   {icon:"🧮",t:"Calculadoras",d:"Dosis, FF, citrato, heparina/TIH, UF, sodio, K/P, filtros, soluciones y nutrición.",fn:b=>tMenu("🧮 Calculadoras de TRRC","",
    [{icon:"📐",t:"Dosis y fracción de filtración",fn:c=>tCalc(TRRC_DOSIS,c)},
     {icon:"🍋",t:"Citrato",fn:c=>tCalc(TRRC_CIT,c)},
     {icon:"💉",t:"Heparina / sin anticoagulación",fn:c=>tCalc(TRRC_HEP,c)},
     {icon:"💧",t:"UF neta y balance",fn:c=>tCalc(TRRC_UF,c)},
     {icon:"🧂",t:"Sodio y bolsas modificadas",fn:c=>tCalc(TRRC_NA,c)},
     {icon:"🥔",t:"Potasio y fósforo",fn:c=>tCalc(TRRC_KP,c)},
     {icon:"⏱️",t:"Dosis entregada vs prescrita",fn:c=>tCalc(TRRC_ENT,c)},
     {icon:"🧽",t:"Filtros y circuito",fn:c=>tCalc(TRRC_FILT,c)},
     {icon:"🧴",t:"Soluciones",fn:c=>tCalc(TRRC_SOL,c)},
     {icon:"🍽️",t:"Nutrición y pérdidas",fn:c=>tCalc(TRRC_NUT,c)}],b)},
   {icon:"📋",t:"Indicaciones, inicio, destete y fármacos",d:"A quién, cuándo, checklist de inicio, hasta cuándo y cómo dosificar.",fn:b=>tMenu("📋 Decisiones clínicas","",
    [{icon:"🎯",t:"Indicaciones y momento de inicio",fn:c=>tLamina("Indicaciones y momento de inicio",TRRC_L0,c)},
     {icon:"✅",t:"Inicio, purgado y vigilancia",fn:c=>tLamina("Inicio, purgado y vigilancia",TRRC_L6,c)},
     {icon:"🚪",t:"Destete y paso a HD intermitente",fn:c=>tCalc(TRRC_DEST,c)},
     {icon:"💊",t:"Fármacos en TRRC",fn:c=>tCalc(TRRC_FARM,c)}],b)},
   {icon:"🩺",t:"Casos",d:"14 casos donde tus decisiones cambian la máquina y al paciente.",fn:b=>tCasos("Casos de TRRC",TRRC_CASOS,b)},
   {icon:"📖",t:"Láminas",d:"Difusión, dilución, fracción de filtración, citrato y presiones.",fn:b=>tMenu("📖 Láminas de TRRC","",
    [{icon:"🔀",t:"Difusión, convección y adsorción",fn:c=>tLamina("Difusión, convección y adsorción",TRRC_L1,c)},
     {icon:"↔️",t:"Pre vs postdilución",fn:c=>tLamina("Pre vs postdilución",TRRC_L2,c)},
     {icon:"🩸",t:"Fracción de filtración y hemoconcentración",fn:c=>tLamina("Fracción de filtración",TRRC_L3,c)},
     {icon:"🍋",t:"Citrato: quelación del calcio",fn:c=>tLamina("Citrato en el circuito",TRRC_L4,c)},
     {icon:"📈",t:"Presiones y alarmas",fn:c=>tLamina("Presiones y alarmas",TRRC_L5,c)}],b)}],back)});
