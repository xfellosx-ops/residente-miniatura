/* ================= 🫁 TALLER: Otras terapias extracorpóreas =================
   ECMO + TRRC, soporte hepático extracorpóreo, hemoadsorción/inmunoadsorción, aquaféresis y otras.
   Herramienta de guardia y de estudio. Reutiliza el dibujo y el motor de dosis del taller de TRRC (30_trrc.js).
   Fuentes (verificadas dic 2026):
   ECMO: ADQI XXXVI–ELSO (Gist, Intensive Care Med 2026;52:1175) y su grupo de "best practices" (Bagshaw, Blood Purif 2026);
     E-CRRT (Tangjitaree, Intensive Care Med 2026: integrada vs separada, sin diferencias); Tomović, Crit Care 2026 (revisión);
     Huang, Medicine 2024 (regulador de presión); 2021 ELSO Anticoagulation (McMichael, ASAIO J 2022;68:303);
     ISTH ECMO (Helms, J Thromb Haemost 2023) y guía ISTH de HNF 2026 (anti-Xa 0.30–0.70; sin antitrombina de rutina);
     PROTECMO (Martucci, AJRCCM 2024). Hígado: ADQI–ICA 2024 (Nadim, J Hepatol 2024;81:163); CONFIRM (NEJM 2021;384:818);
     Larsen, J Hepatol 2016;64:69 (recambio de alto volumen); FULMAR (Ann Intern Med 2013;159:522); RELIEF (Hepatology 2013;57:1153);
     HELIOS (Gastroenterology 2012;142:782); APACHE (resumen EASL 2026, J Hepatol 2026;84:S8); EASL FHA 2017 (J Hepatol 2017;66:1047);
     Cardoso, Hepatology 2018 (TRRC y amonio); King's College (O'Grady 1989; lactato: Bernal, Lancet 2002);
     MELD (Kamath 2001; Wiesner 2003), MELD-Na (Kim, NEJM 2008), MELD 3.0 (Kim, Gastroenterology 2021).
   Sepsis: EUPHRATES (JAMA 2018;320:1455); Tigris (Lancet Respir Med 2026; artículo primario no abierto, cifras de resumen y revisiones de 2026);
     CytoSorb: Becker, Crit Care 2023;27:215; Heymann, Crit Care Med 2023;51:1659; SSC 2026 (sugiere no usar purificación sanguínea, incluida polimixina B). IC: UNLOAD (JACC 2007;49:675), CARRESS-HF (NEJM 2012;367:2296), AVOID-HF (JACC HF 2016;4:95), ADVOR (NEJM 2022;387:1185), CLOROTIC (Eur Heart J 2023;44:411),
     ROSE-AHF (JAMA 2013;310:2533), ESC IC 2021/2023. LVAD: ISHLT MCS 2023 (J Heart Lung Transplant 2023;42:e1; meta de PAM no verificada en el texto).
   Revisión dic 2026: cifras de Larsen, RELIEF, HELIOS, FULMAR, REST, EUPHRATES, Becker, Heymann, Bernal, Wiesner y EXTRIP cotejadas con PubMed. ECCO2R: REST (JAMA 2021;326:1013). EXTRIP valproato (Clin Toxicol 2015).
   Las pantallas imitan el ESTILO de un monitor, sin logotipos. Presiones y riesgos son modelos didácticos, no predicciones. */

/* ---------- modelo ECMO + TRRC (una sola fuente de verdad) ---------- */
const OTR_CONN=[["ninguna","Sin TRRC"],["indep","Catéter aparte (circuitos en paralelo)"],["pox_pre","Integrada: sale post-oxigenador → vuelve pre-oxigenador"],
 ["pbo_dren","Integrada: sale post-bomba → vuelve al drenaje (lado negativo)"],["dren_dren","Integrada: sale y vuelve en el drenaje (lado negativo)"],["linea","Hemofiltro en línea sin máquina"]];
const OTR_CONN_CORTO={ninguna:"",indep:"catéter aparte",pox_pre:"post→pre-oxi",pbo_dren:"bomba→drenaje",dren_dren:"dren→dren",linea:"en línea"};
const OTR_CONN_TXT={ninguna:"sin TRRC",indep:"catéter aparte",pox_pre:"post-oxi → pre-oxi",pbo_dren:"post-bomba → drenaje",dren_dren:"drenaje → drenaje",linea:"hemofiltro en línea"};
const OTR_VOL=[["sobre","Sobrecarga de volumen"],["eu","Euvolemia"],["hipo","Hipovolemia (vaciado)"]];
const otrNum=(x,d)=>{const n=+x;return isFinite(n)?n:d};
function otrEcmo(v){
 const tipo=v.tipo==="vv"?"vv":"va",Q=tCl(otrNum(v.qecmo,4),.5,7),peso=Math.max(1,otrNum(v.peso,75)),pam=tCl(otrNum(v.pam,70),30,130);
 const vol=v.vol||"eu",conn=v.conn||"ninguna",reg=v.reg==="si",coag=tCl(otrNum(v.coag,0),0,100)/100;
 const crrt=conn!=="ninguna",qb=crrt?tCl(otrNum(v.qb,150),30,400):0;
 const kv=vol==="hipo"?2.2:vol==="sobre"?.75:1;
 const pdren=-Math.round((10+4*Q*Q)*kv);                         // presión de drenaje (antes de la bomba)
 const dpoxi=Math.round((5+3*Q)*(1+3*coag));                       // caída de presión del oxigenador
 const ppost=Math.round((tipo==="va"?pam:15)+18*Q+4*Q*Q);          // después del oxigenador (hacia la cánula de retorno)
 const ppre=ppost+dpoxi;                                           // entre bomba y oxigenador
 const rpm=Math.round((1100+520*Q-pdren*4)/10)*10;
 let acc=null,ret=null;
 if(conn==="indep"){acc=-Math.round(15+.55*qb);ret=Math.round(25+.5*qb)}
 else if(conn==="pox_pre"){acc=Math.round(ppost-.35*qb);ret=Math.round(ppre+.45*qb)}
 else if(conn==="pbo_dren"){acc=Math.round(ppre-.35*qb);ret=Math.round(pdren+.45*qb)}
 else if(conn==="dren_dren"){acc=Math.round(pdren-.35*qb);ret=Math.round(pdren+.45*qb)}
 else if(conn==="linea"){acc=ppre;ret=pdren}
 const integ=crrt&&conn!=="indep";
 if(reg&&integ&&conn!=="linea"){acc=Math.min(acc,-Math.round(30+.3*qb));ret=tCl(ret,Math.round(60+.3*qb),Math.round(120+.45*qb))}
 const retNeg=integ&&(conn==="pbo_dren"||conn==="dren_dren"||conn==="linea");
 const aire=retNeg?2:conn==="dren_dren"?2:integ?1:conn==="indep"?1:0;   // 0 bajo · 1 moderado · 2 alto
 let hem=0;if(pdren<-100)hem++;if(pdren<-150)hem++;if(ppre>350)hem++;if(conn==="dren_dren")hem++;if(coag>.5)hem++;hem=Math.min(3,hem);
 const qeff=conn==="pbo_dren"||conn==="linea"?Q-qb/1000:Q;          // flujo de ECMO que llega al paciente
 const recirc=integ&&conn!=="linea"?100*qb/(Q*1000):0;
 const R=crrt&&conn!=="linea"?trrcCalc({peso,hto:otrNum(v.hto,30),mod:"cvvhdf",anti:"ninguna",qb,qd:otrNum(v.qd,1000),qpre:0,qpost:otrNum(v.qpost,500),quf:otrNum(v.quf,100),aporte:0,diur:0}):null;
 const quf=crrt?Math.max(0,otrNum(v.quf,100)):0,nuf=quf/peso;
 const axa=Math.max(0,otrNum(v.antixa,.4)),cit=v.anticrrt==="citrato"&&crrt&&conn!=="linea";
 const al=[];
 if(pdren<-150)al.push("DRENAJE: CHATTERING");else if(pdren<-100)al.push("DRENAJE MUY NEGATIVO");
 if(dpoxi>50)al.push("ΔP OXIGENADOR ALTA");
 if(crrt&&conn!=="linea"){if(acc>50)al.push("ACCESO TRRC POSITIVO");if(acc<-250)al.push("ACCESO TRRC MUY NEGATIVO");if(ret>250)al.push("RETORNO TRRC ALTO");if(ret<10)al.push("RETORNO TRRC BAJO")}
 if(retNeg&&conn!=="linea")al.push("RIESGO DE AIRE");
 if(conn==="linea")al.push("UF SIN CONTROL");
 if(vol==="hipo"&&quf>0)al.push("UF CON HIPOVOLEMIA");
 if(crrt&&nuf>1.75)al.push("UF NETA RÁPIDA");
 if(axa<.2)al.push("ANTI-Xa BAJO");if(axa>.8)al.push("ANTI-Xa ALTO");
 return {tipo,Q,peso,pam,vol,conn,reg,coag,crrt,integ,qb,pdren,dpoxi,ppost,ppre,rpm,acc,ret,retNeg,aire,hem,qeff,recirc,R,quf,nuf,axa,cit,al}}

/* ---------- pantalla viva genérica (un ciclo rAF por lienzo; pitido corto con alarma nueva) ---------- */
function otrVivo(x,v,dib){const cv=x.canvas;cv.__v=v;cv.__dib=dib;if(cv.__loop)return;cv.__loop=1;let ult=0;
 const go=()=>{if(!cv.isConnected){cv.__loop=0;return}const now=Date.now();
  if(now-ult>=33){ult=now;const c=cv.getContext("2d");c.imageSmoothingEnabled=false;let R=null;try{R=cv.__dib(c,cv.__v,now)}catch(e){}
   const k=R&&R.al&&R.al.length?R.al.join("|"):"";cv.__alk=k;/* alarma de máquina con sonido propio (núcleo: tMaqAl) */try{tMaqAl(cv,R&&R.al)}catch(e){}}
  (window.requestAnimationFrame||(f=>setTimeout(f,33)))(go)};go()}
// dentro de una lámina (contexto ya escalado ×2) dibuja con coordenadas de pantalla completa
function otrEnLamina(x,fn){x.save();x.setTransform(1,0,0,1,0,0);try{fn(x,Date.now())}catch(e){}x.restore()}

/* ---------- dibujo: circuito de ECMO con la TRRC conectada (320×192; 160×96 lógicos ×2) ---------- */
function otrBombaCentr(x,cx,cy,q,t,c){x.fillStyle="#17283a";x.beginPath();x.arc(cx*2,cy*2,15,0,7);x.fill();x.strokeStyle=c||"#9fe8ff";x.lineWidth=3;x.beginPath();x.arc(cx*2,cy*2,14,0,7);x.stroke();
 const a=(t/1000)*tCl(q*2.2,.5,16);x.strokeStyle="#e8f4ff";x.lineWidth=2;for(let k=0;k<4;k++){const an=a+k*Math.PI/2;x.beginPath();x.moveTo(cx*2,cy*2);x.lineTo(cx*2+Math.cos(an)*11,cy*2+Math.sin(an)*11);x.stroke()}
 x.fillStyle="#e8f4ff";x.beginPath();x.arc(cx*2,cy*2,3,0,7);x.fill()}
function otrOxi(x,X,Y,W,H,coag,t){trrcPx(x,X,Y,W,H,"#132b40");x.strokeStyle="#5f7d99";x.lineWidth=1;x.strokeRect(X*2+.5,Y*2+.5,W*2-1,H*2-1);
 for(let i=0;i<6;i++){const yy=Y+2+i*((H-4)/6);for(let k=0;k<W-4;k+=2){const cl=coag>.3&&((k*5+i*7)%11)<coag*6;x.fillStyle=cl?"#3a0c12":(k+Math.floor(t/120))%8<4?"#c42a2c":"#e0393e";x.fillRect((X+2+k)*2,yy*2,3,2)}}
 const o=(t/60)%H;x.globalAlpha=.5;trrcPx(x,X+1,Y+o*.9,W-2,1,"#bff7c8");x.globalAlpha=1}
function otrEcmoDib(x,v,t){const E=otrEcmo(v),P=TPAL;t=t||0;const blink=Math.floor(t/350)%2===0,has=s=>E.al.some(a=>a.indexOf(s)>=0);
 x.fillStyle=P.scr;x.fillRect(0,0,320,192);
 trrcPx(x,0,0,160,9,"#0b2338");
 /* barra superior: con alarma alterna entre los datos del ECMO y la alarma a todo lo ancho */
 const fz=Math.floor(t/2200);if(E.al.length&&fz%2===0){const a=E.al[(fz/2|0)%E.al.length];trrcPx(x,0,0,160,9,blink?"#8a1622":"#3a1018");pTxt(x,"⚠ "+a,160,2,blink?"#ffe1e1":"#ff8d8d",8,{al:"c",max:312})}
 else{trrcTx(x,"ECMO "+E.tipo.toUpperCase()+" · "+tN(E.Q,1)+" L/min · "+E.rpm+" rpm",2,1,"#9fe8ff",8);if(!E.al.length)pTxt(x,"● OK",316,2,"#4fd18b",8,{al:"r"});else pTxt(x,"⚠",316,2,"#ff8d8d",8,{al:"r"})}
 // paciente
 trrcPx(x,128,34,28,48,"#132b40");trrcPx(x,131,52,22,24,"#2b4a6b");x.fillStyle="#f1c9a5";x.beginPath();x.arc(142*2,44*2,9,0,7);x.fill();
 trrcPx(x,139,42,1,1,"#1c1f2b");trrcPx(x,145,42,1,1,"#1c1f2b");trrcPx(x,140,47,4,1,E.al.length?"#8a3030":"#1c1f2b");
 trrcTx(x,E.tipo==="va"?"arteria":"vena",130,27,"#ffb3b3",7);
 // ECMO: drenaje (venoso) → bomba centrífuga → oxigenador → retorno
 const venC=has("DRENAJE")&&blink?"#ff9a9a":"#8a2433",hemC=E.hem>=2?"#e07a9a":"#d07080";
 const dren=[[128,72],[122,72],[122,86],[20,86],[20,76]];trrcFlujo(x,dren,venC,hemC,E.Q*60000,t,2.5);
 // sacudida de la línea si hay chattering
 const sh=has("CHATTERING")?Math.round(Math.sin(t/30)):0;
 otrBombaCentr(x,20+sh,69,E.Q,t,has("DRENAJE")?P.bad:"#9fe8ff");
 trrcFlujo(x,[[20,62],[20,46]],P.rojo,"#ffb3b3",E.Q*60000,t,2.5);
 otrOxi(x,10,24,20,22,E.coag,t);trrcLn(x,[[2,30],[10,30]],P.verde,1);trrcTx(x,"GAS",0,20,P.verde,7);
 trrcFlujo(x,[[20,24],[20,14],[150,14],[150,34]],P.rojo,"#ffd0d0",E.qeff*60000,t,2.5);
 // presiones del ECMO
 trrcTx(x,"Pdren "+E.pdren,24,78.5,E.pdren<-100?P.bad:"#ffb3b3",7);
 trrcTx(x,"Ppre "+E.ppre,0,52,E.ppre>350?P.bad:"#ffb3b3",7);
 trrcTx(x,"Ppost "+E.ppost,24,8.5,"#ffd0d0",7);
 trrcTx(x,"ΔP "+E.dpoxi,0,47,E.dpoxi>50?P.bad:"#9fe8ff",7);
 // TRRC
 if(E.conn==="linea"){trrcFlujo(x,[[20,54],[44,54],[44,60]],"#c42a2c","#ffb3b3",E.qb*60,t,1.5);trrcPx(x,40,60,8,14,"#132b40");trrcPx(x,41,61,6,12,"#c42a2c");
  trrcFlujo(x,[[44,74],[44,86]],P.azul,"#bcd8f0",E.qb*60,t,1.5);trrcLn(x,[[48,67],[56,67]],P.amar,1);trrcBolsaDib(x,56,60,9,13,P.amar,(t/9000)%1,"UF");
  trrcTx(x,"HF sin máquina",50,48,"#f5e58a",7)}
 else if(E.crrt){const mx=66,my=26,mw=44,mh=46;trrcPx(x,mx,my,mw,mh,"#0e1c2c");x.strokeStyle=has("TRRC")?(blink?P.bad:"#5a1a22"):"#2b4a6b";x.lineWidth=2;x.strokeRect(mx*2+1,my*2+1,mw*2-2,mh*2-2);
  trrcTx(x,"TRRC",mx+2,my+1.5,"#9fe8ff",8);trrcPx(x,mx+30,my+6,8,24,"#132b40");trrcPx(x,mx+31,my+7,6,22,"#c42a2c");trrcBomba(x,mx+12,my+16,P.rojo,E.qb*60,t);
  const cA=E.acc>50||E.acc<-250?P.bad:"#ffb3b3",cR=E.ret>250||E.ret<10?P.bad:"#a8d0ff";
  trrcTx(x,"ACC "+(E.acc>0?"+":"")+E.acc,mx+2,my+28,cA,7);trrcTx(x,"RET "+(E.ret>0?"+":"")+E.ret,mx+2,my+34,cR,7);
  trrcTx(x,"Qb "+E.qb,mx+2,my+40,"#e8e8e8",7);
  let A,B;
  if(E.conn==="indep"){A=[[128,50],[118,50],[118,40],[mx+mw,40]];B=[[mx+mw,60],[118,60],[118,56],[128,56]]}
  else if(E.conn==="pox_pre"){A=[[60,14],[60,20],[mx+12,20],[mx+12,my]];B=[[mx,my+36],[30,my+36],[30,54],[20,54]]}
  else if(E.conn==="pbo_dren"){A=[[20,54],[36,54],[36,36],[mx,36]];B=[[mx+22,my+mh],[mx+22,86]]}
  else {A=[[100,86],[100,my+mh+6],[mx+36,my+mh+6],[mx+36,my+mh]];B=[[mx+10,my+mh],[mx+10,80],[56,80],[56,86]]}
  const accC=E.acc>50?"#ff6a6a":"#c42a2c";trrcFlujo(x,A,has("ACCESO")&&blink?"#ffd0d0":accC,"#ffb3b3",E.qb*60,t,1.5);
  trrcFlujo(x,B,has("RETORNO")&&blink?"#d0e6ff":P.azul,"#bcd8f0",E.qb*60,t,1.5);
  // burbujas hacia la bomba si el retorno va al lado negativo
  if(E.retNeg){for(let i=0;i<3;i++){const p=((t/400)+i*.33)%1,xx=56-36*p;x.fillStyle="#ffffff";x.beginPath();x.arc(xx*2,(86-.5)*2,blink?2.5:1.5,0,7);x.fill()}trrcTx(x,"← aire",64,80,P.warn,7)}
  pTxt(x,OTR_CONN_CORTO[E.conn]||"",(mx+mw/2)*2,(my+mh+1)*2,"#a8c4dc",7,{al:"c"});
  if(E.integ&&E.reg){trrcPx(x,mx-4,my+34,3,4,P.amar);trrcTx(x,"REG",mx-14,my+39,P.amar,7)}}
 // riñoncito
 trrcRinon(x,108,17,t,E.al.length>0);
 // HUD inferior
 trrcPx(x,0,89,160,7,"#0b2338");
 const R=E.R;pFila(x,[[R?tN(R.dosis,0)+" mL/kg/h":"sin TRRC",R?(trrcNivDosis(R.dosis)==="ok"?"#4fd18b":"#f2c14e"):"#6f8aa3"],R?["UF "+tN(E.quf,0),E.nuf>1.75?"#f2c14e":"#9fe8ff"]:null,
  ["aXa "+tN(E.axa,2),E.axa<.2||E.axa>.8?"#f2c14e":"#9fe8ff"],["hemólisis "+["baja","↑","↑↑","↑↑↑"][E.hem],E.hem>=2?"#ff5d5d":"#9fe8ff"]],4,316,179,7);
 return E}

/* ---------- 1. SIMULADOR ECMO + TRRC ---------- */
const OTR_SIM={id:"otr_sim",titulo:"Simulador ECMO + TRRC",
 intro:'Elige el tipo de ECMO, su flujo y <b>dónde conectas la TRRC</b>: mira cómo cambian las presiones que ve la máquina. Modelo didáctico; cualquier cambio en el circuito se hace con el perfusionista.',
 campos:[{k:"tipo",lab:"Tipo de ECMO",v:"va",opts:[["va","VA (corazón y pulmón)"],["vv","VV (solo pulmón)"]]},
  {k:"qecmo",lab:"Flujo del ECMO",u:"L/min",v:4,step:.5},{k:"pam",lab:"PAM",u:"mmHg",v:70,step:5},
  {k:"vol",lab:"Volemia",v:"sobre",opts:OTR_VOL},{k:"coag",lab:"Coágulo en oxigenador",u:"%",v:0,step:10},
  {k:"conn",lab:"Conexión de la TRRC",v:"pox_pre",opts:OTR_CONN},{k:"reg",lab:"Regulador de presión en líneas",v:"no",opts:[["no","No"],["si","Sí (según protocolo)"]]},
  {k:"qb",lab:"Qb de la TRRC",u:"mL/min",v:150,step:10},{k:"peso",lab:"Peso",u:"kg",v:75,step:1},{k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},
  {k:"qd",lab:"Qd dializante",u:"mL/h",v:1000,step:100},{k:"qpost",lab:"Qr POST",u:"mL/h",v:500,step:100},{k:"quf",lab:"Extracción neta",u:"mL/h",v:100,step:25},
  {k:"antixa",lab:"Anti-Xa",u:"UI/mL",v:.4,step:.05},{k:"anticrrt",lab:"Anticoagulación de la TRRC",v:"sistemica",opts:[["sistemica","Solo la heparina del ECMO"],["citrato","Citrato regional además"]]}],
 pantalla:(x,v)=>otrVivo(x,v,otrEcmoDib),anima:(x,v)=>otrVivo(x,v,otrEcmoDib),
 calc:v=>{const E=otrEcmo(v),o=[];
  const cx={ninguna:["Sin TRRC","Solo ECMO.","ok"],indep:["Catéter aparte","Sin interferencia de presiones; cuesta una punción con heparina sistémica. E-CRRT 2026: igual vida del filtro que la integrada.","ok"],
   pox_pre:["Post-oxigenador → pre-oxigenador","La más segura según ADQI-ELSO 2026: el oxigenador atrapa aire y coágulos del filtro. Presiones altas: suele requerir regulador o límites ajustados.","ok"],
   pbo_dren:["Retorno al lado negativo","Baja la presión de retorno pero puede aspirar aire hacia la bomba: solo sin otra opción y con detector de burbujas.","bad"],
   dren_dren:["Todo en el lado negativo","Presiones cómodas para la máquina, pero dos puntos de entrada de aire antes de la bomba y más hemólisis.","bad"],
   linea:["Hemofiltro en línea","Barato y simple, pero la UF no se mide con exactitud: errores de balance de cientos de mL.","warn"]}[E.conn];
  o.push({lab:"Conexión: "+cx[0],val:"aire "+["bajo","moderado","alto"][E.aire],nivel:cx[2],nota:cx[1]});
  o.push({lab:"Presiones del ECMO (drenaje / pre / post-oxi)",val:E.pdren+" / "+E.ppre+" / "+E.ppost,u:"mmHg",nivel:E.pdren<-100||E.ppre>350?"bad":"ok",nota:"ΔP del oxigenador "+E.dpoxi+" mmHg (sube con coágulo). Drenaje muy negativo = falta de precarga o cánula: baja la UF."});
  if(E.crrt&&E.conn!=="linea")o.push({lab:"Lo que ve la TRRC (acceso / retorno)",val:(E.acc>0?"+":"")+E.acc+" / "+(E.ret>0?"+":"")+E.ret,u:"mmHg",nivel:E.acc>50||E.ret>250||E.ret<10?"bad":"ok",
   nota:"La máquina espera acceso negativo y retorno positivo moderado. Umbrales didácticos: acceso > +50 o retorno > 250 detienen la bomba."});
  o.push({lab:"Hemólisis (riesgo)",val:["baja","moderada","alta","muy alta"][E.hem],nivel:E.hem>=2?"bad":E.hem?"warn":"ok",nota:"Sube con drenaje muy negativo, presión de bomba alta y conexiones en el lado negativo. Vigila hemoglobina libre y LDH."});
  if(E.integ)o.push({lab:"Flujo de ECMO que llega al paciente",val:E.qeff,u:"L/min",d:2,nivel:E.qeff<E.Q?"warn":"ok",nota:E.conn==="pox_pre"?"La TRRC recircula "+tN(E.recirc,1)+" % del flujo por el oxigenador: casi sin efecto en el intercambio.":"Parte del flujo de la bomba se desvía y no llega al paciente."});
  if(E.R){o.push({lab:"Dosis prescrita (mismas fórmulas que TRRC)",val:E.R.dosis,u:"mL/kg/h",d:1,nivel:trrcNivDosis(E.R.dosis),nota:"No hay estudios de dosis en ECMO: usa las metas habituales (entregada 20–25)."});
   o.push({lab:"Fracción de filtración",val:E.R.ff,u:"%",d:1,nivel:trrcNivFF(E.R.ff)})}
  if(E.crrt)o.push({lab:"UF neta",val:E.nuf,u:"mL/kg/h",d:2,nivel:E.nuf>1.75||(E.vol==="hipo"&&E.quf>0)?"bad":E.nuf>1.3?"warn":"ok",nota:"El ECMO depende de precarga: quitar rápido hace temblar el drenaje y baja el flujo. Acuerda la meta diaria con el equipo ECMO."});
  o.push({lab:"Anti-Xa",val:E.axa,u:"UI/mL",d:2,nivel:E.axa<.2||E.axa>.8?"bad":E.axa<.3||E.axa>.7?"warn":"ok",nota:"Meta habitual 0.3–0.7 (ISTH); metas menores si sangra, según el equipo. La heparina del ECMO también anticoagula la TRRC integrada."});
  if(E.cit)o.push({lab:"Citrato regional en ECMO",val:E.tipo==="va"?"datos escasos en VA":"alarga el filtro",nivel:E.tipo==="va"?"warn":"ok",nota:"Vigila calcio total/iónico: el citrato también llega por el circuito integrado (Tomović 2026)."});
  if(E.al.length)o.push({lab:"Alarmas",val:E.al.join(" · "),nivel:"bad"});
  return o},
 formula:'<b>Configuraciones</b> (ADQI-ELSO 2026): paralela con catéter propio, integrada a la máquina de TRRC, o hemofiltro en línea. '+
  'La propuesta más segura para la integrada: <b>sacar post-oxigenador y regresar pre-oxigenador</b> (el oxigenador atrapa aire y coágulos; recirculación ≈ 2–3 %). '+
  'Regresar al lado negativo (antes de la bomba) se desaconseja por aire, salvo sin alternativa y con detector de burbujas.<br>'+
  '<b>Dosis</b>: Qe = Quf + Qr + Qd; dosis = Qe/peso; FF = (Quf + Qr<sub>post</sub>)/Qp (las del taller de TRRC).<br>'+
  '<small>Presiones: modelo didáctico (drenaje ∝ flujo² × volemia; post-oxigenador ∝ PAM + resistencia de la cánula). Cada plataforma tiene sus límites de alarma.</small>',
 ref:"ADQI–ELSO, Intensive Care Med 2026;52:1175 · E-CRRT, Intensive Care Med 2026 · Tomović, Crit Care 2026 · Huang, Medicine 2024 · ELSO Anticoagulation 2021 · ISTH 2023"};

/* ---------- 2. CALCULADORAS ---------- */
const OTR_DOSIS={id:"otr_dosis",titulo:"Dosis de TRRC en ECMO",
 intro:'Mismas fórmulas que en TRRC. Lo que cambia en ECMO es <b>de dónde sale la sangre</b> y cuánto toleras quitar.',
 campos:[{k:"peso",lab:"Peso",u:"kg",v:75,step:1},{k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},{k:"qb",lab:"Qb TRRC",u:"mL/min",v:150,step:10},
  {k:"qd",lab:"Qd dializante",u:"mL/h",v:1000,step:100},{k:"qpost",lab:"Qr POST",u:"mL/h",v:500,step:100},{k:"qpre",lab:"Qr PRE",u:"mL/h",v:0,step:100},
  {k:"quf",lab:"Extracción neta",u:"mL/h",v:100,step:25},{k:"horas",lab:"Horas efectivas/día",u:"h",v:22,step:1},{k:"qecmo",lab:"Flujo del ECMO",u:"L/min",v:4,step:.5},
  {k:"conn",lab:"Conexión",v:"pox_pre",opts:OTR_CONN.filter(o=>o[0]!=="ninguna"&&o[0]!=="linea")}],
 calc:v=>{const R=trrcCalc({peso:v.peso,hto:v.hto,mod:"cvvhdf",anti:"ninguna",qb:v.qb,qd:v.qd,qpre:v.qpre,qpost:v.qpost,quf:v.quf,horas:v.horas,funbun:.9});
  const Q=tCl(otrNum(v.qecmo,4),.5,7),frac=100*otrNum(v.qb,150)/(Q*1000);
  return [{lab:"Dosis prescrita",val:R.dosis,u:"mL/kg/h",d:1,nivel:trrcNivDosis(R.dosis),nota:"Qe "+tN(R.qe,0)+" mL/h."},
   {lab:"Dosis corregida por predilución",val:R.dosisFD,u:"mL/kg/h",d:1,nivel:R.dosisFD<20?"warn":"ok"},
   {lab:"Dosis entregada estimada",val:R.entregada,u:"mL/kg/h",d:1,nivel:R.entregada<20?"warn":"ok",nota:"Con "+tN(R.hora,0)+" h efectivas y caída de eficiencia del filtro (FUN/BUN 0.9)."},
   {lab:"Fracción de filtración",val:R.ff,u:"%",d:1,nivel:trrcNivFF(R.ff)},
   {lab:"Parte del flujo del ECMO que pasa por la TRRC",val:frac,u:"%",d:1,nivel:frac>8?"warn":"ok",nota:v.conn==="pbo_dren"?"Con retorno al drenaje, esa parte no llega al paciente.":v.conn==="indep"?"Circuitos independientes: no resta flujo al ECMO.":"Vuelve antes del oxigenador: se oxigena igual."},
   {lab:"UF neta",val:R.nuf,u:"mL/kg/h",d:2,nivel:R.nuf>1.75?"bad":R.nuf>1.3?"warn":"ok",nota:"Si la presión de drenaje se hace más negativa o cae el flujo, baja la UF antes de tocar el ECMO."}]},
 formula:'Qp = Qb × 60 × (1 − Hto) · Qe = Quf + Qr<sub>pre</sub> + Qr<sub>post</sub> + Qd · FF = (Quf + Qr)/(Qp + Qr<sub>pre</sub>) · entregada = dosis × h/24 × FUN/BUN.',
 ref:"ADQI–ELSO 2026 (no hay estudios de dosis en ECMO; usar práctica local) · Neyra & Tolwani, Semin Dial 2021"};

const OTR_HEP={id:"otr_hep",titulo:"Heparina y anti-Xa en ECMO",
 intro:'Ajuste de heparina no fraccionada por anti-Xa con un <b>nomograma didáctico</b>. Usa el de tu centro si existe.',
 campos:[{k:"peso",lab:"Peso",u:"kg",v:75,step:1},{k:"axa",lab:"Anti-Xa medido",u:"UI/mL",v:.22,step:.05},
  {k:"meta",lab:"Meta",v:"std",opts:[["std","0.3–0.7 (habitual)"],["baja","Baja intensidad (sangrado, decisión del equipo)"]]},
  {k:"inf",lab:"Infusión actual",u:"UI/kg/h",v:12,step:1},{k:"sang",lab:"Sangrado",v:"no",opts:[["no","No"],["menor","Menor"],["mayor","Mayor"]]},
  {k:"plq0",lab:"Plaquetas basales",u:"miles/µL",v:220,step:10},{k:"plq",lab:"Plaquetas hoy",u:"miles/µL",v:150,step:10}],
 calc:v=>{const peso=Math.max(1,otrNum(v.peso,75)),a=Math.max(0,otrNum(v.axa,.3)),inf=Math.max(0,otrNum(v.inf,12)),baja=v.meta==="baja",lo=baja?.2:.3,hi=baja?.3:.7;
  let d=0,bolo=0,pausa=0;
  if(a<lo-.2){d=3;bolo=v.sang==="no"?25:0}else if(a<lo-.1)d=2;else if(a<lo)d=1;else if(a<=hi)d=0;else if(a<=hi+.1)d=-1;else if(a<=hi+.3){d=-2;pausa=30}else{d=-3;pausa=60}
  if(v.sang==="mayor"){d=Math.min(d,-inf);pausa=Math.max(pausa,60);bolo=0}
  const ni=Math.max(0,inf+d),dia=ni*peso*24,caida=100*(1-otrNum(v.plq,150)/Math.max(1,otrNum(v.plq0,220)));
  return [{lab:"Anti-Xa vs meta",val:tN(a,2)+" (meta "+tN(lo,1)+"–"+tN(hi,1)+")",nivel:a<lo||a>hi?"warn":"ok"},
   {lab:"Nueva infusión",val:tN(ni,0)+" UI/kg/h = "+tN(ni*peso,0)+" UI/h",nivel:v.sang==="mayor"?"bad":d?"warn":"ok",nota:(bolo?"Bolo "+bolo+" UI/kg = "+tN(bolo*peso,0)+" UI. ":"")+(pausa?"Pausa "+pausa+" min. ":"")+"Nuevo anti-Xa en 6 h."+(v.sang==="mayor"?" Sangrado mayor: detén la heparina y decide con el equipo ECMO.":"")},
   {lab:"Dosis diaria",val:dia,u:"UI/día",d:0,nivel:dia>35000?"warn":"ok",nota:dia>35000?"> 35,000 UI/día sin meta: resistencia a heparina. Antitrombina NO de rutina (ISTH 2026); revisa el laboratorio.":"Bolo al canular: 50–100 UI/kg (ELSO; menos si hay sangrado o cirugía reciente)."},
   {lab:"Caída de plaquetas",val:caida,u:"%",d:0,nivel:caida>50?"bad":caida>30?"warn":"ok",nota:caida>50?"> 50 % entre el día 5 y 10: calcula 4T y piensa en TIH; el ECMO también consume plaquetas.":"El circuito consume plaquetas; sigue la tendencia."},
   {lab:"TRRC integrada",val:"sin anticoagulante extra",nivel:"ok",nota:"La heparina del ECMO protege el filtro. Citrato regional si el filtro dura poco o hay sangrado (datos escasos en VA)."}]},
 formula:'Nomograma didáctico: anti-Xa < meta −0.2 → +3 UI/kg/h (± bolo 25 UI/kg); −0.1 a −0.2 → +2; < meta → +1; en meta → igual; hasta +0.1 sobre la meta → −1; +0.1 a +0.3 → pausa 30 min y −2; más → pausa 60 min y −3. '+
  '<small>No es un protocolo validado. PROTECMO: el TTPa más alto se asoció a más sangrado en VV.</small>',
 ref:"2021 ELSO Anticoagulation (ASAIO J 2022;68:303) · ISTH ECMO (J Thromb Haemost 2023) · ISTH HNF 2026 · PROTECMO, AJRCCM 2024"};

const OTR_MARS={id:"otr_mars",titulo:"MARS: albúmina y tiempos",
 intro:'Cuánta albúmina usa una sesión y cuánta sangre procesa. Útil para planear, no para predecir respuesta.',
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"qb",lab:"Qb",u:"mL/min",v:180,step:10},{k:"qalb",lab:"Flujo del circuito de albúmina",u:"mL/min",v:180,step:10},
  {k:"valb",lab:"Volumen del circuito de albúmina",u:"mL",v:600,step:50},{k:"calb",lab:"Concentración de albúmina",u:"%",v:20,step:5},
  {k:"horas",lab:"Duración de la sesión",u:"h",v:8,step:1},{k:"ses",lab:"Sesiones planeadas",v:3,step:1}],
 calc:v=>{const peso=Math.max(1,otrNum(v.peso,70)),h=Math.max(.5,otrNum(v.horas,8)),qb=Math.max(10,otrNum(v.qb,180)),va=Math.max(50,otrNum(v.valb,600)),ses=Math.max(1,Math.round(otrNum(v.ses,3)));
  const g=va*otrNum(v.calb,20)/100,sangre=qb*60*h/1000,vol=.07*peso,pasos=otrNum(v.qalb,180)*60*h/va;
  return [{lab:"Albúmina por sesión",val:g,u:"g",d:0,nivel:"ok",nota:tN(va,0)+" mL al "+tN(otrNum(v.calb,20),0)+" %. Total del plan: "+tN(g*ses,0)+" g."},
   {lab:"Sangre procesada por sesión",val:sangre,u:"L",d:1,nivel:"ok",nota:"≈ "+tN(sangre/vol,1)+" volemias (volemia ≈ 70 mL/kg = "+tN(vol,1)+" L)."},
   {lab:"Pasos de la albúmina por las columnas",val:pasos,d:0,nivel:pasos>40?"ok":"warn",nota:"La albúmina se regenera en cada paso por carbón activado y resina; ambas se saturan: sesiones de 6–8 h."},
   {lab:"Duración",val:h,u:"h",d:0,nivel:h>8?"warn":"ok",nota:h>8?"Más de 8 h: columnas saturadas, poco beneficio extra.":"Anticoagulación del circuito (heparina o citrato) con vigilancia de plaquetas."},
   {lab:"Qué esperar",val:"puente, no cura",nivel:"warn",nota:"Baja bilirrubina, amonio y ácidos biliares y mejora la encefalopatía, pero RELIEF y FULMAR no mostraron más supervivencia."}]},
 formula:'Albúmina (g) = volumen del circuito × concentración. Sangre procesada = Qb × 60 × horas. Pasos = Q<sub>albúmina</sub> × 60 × horas / volumen del circuito.',
 ref:"RELIEF, Hepatology 2013;57:1153 · FULMAR, Ann Intern Med 2013;159:522 · EASL FHA 2017"};

const OTR_HVP={id:"otr_hvp",titulo:"Plasmaféresis de alto volumen (FHA)",
 intro:'Esquema de Larsen 2016: recambio del <b>15 % del peso ideal</b> al día, 3 días, con plasma fresco congelado.',
 campos:[{k:"sexo",lab:"Sexo",v:"f",opts:[["f","Mujer"],["m","Hombre"]]},{k:"talla",lab:"Talla",u:"cm",v:162,step:1},{k:"peso",lab:"Peso real",u:"kg",v:60,step:1},
  {k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},{k:"ud",lab:"Volumen por unidad de PFC",u:"mL",v:250,step:10}],
 calc:v=>{const tl=Math.max(120,otrNum(v.talla,162)),pi=Math.max(30,(v.sexo==="m"?50:45.5)+.91*(tl-152.4)),rec=.15*pi;
  const vp=.07*Math.max(1,otrNum(v.peso,60))*(1-tCl(otrNum(v.hto,30),15,65)/100),uds=Math.ceil(rec*1000/Math.max(100,otrNum(v.ud,250)));
  return [{lab:"Peso ideal (Devine)",val:pi,u:"kg",d:1,nivel:"ok"},{lab:"Recambio por sesión (15 % del peso ideal)",val:rec,u:"L",d:1,nivel:rec>12?"warn":"ok",nota:"Larsen: 8–12 L por sesión, 3 días seguidos."},
   {lab:"Volúmenes plasmáticos por sesión",val:rec/vp,d:1,nivel:"ok",nota:"Volumen plasmático ≈ "+tN(vp,1)+" L (70 mL/kg × (1 − Hto))."},
   {lab:"Unidades de PFC por sesión",val:uds,d:0,nivel:"warn",nota:"Mucho citrato: mide Ca iónico cada hora y repón calcio; vigila sodio y alcalosis."},
   {lab:"Resultado del ensayo",val:"58.7 vs 47.8 %",nivel:"ok",nota:"Supervivencia hospitalaria con recambio vs estándar (HR 0.56). El beneficio fue en quienes no se trasplantaron; antes del trasplante no cambió la supervivencia."}]},
 formula:'Peso ideal: mujer 45.5 + 0.91 × (talla − 152.4); hombre 50 + 0.91 × (talla − 152.4). Recambio = 0.15 × peso ideal (L).',
 ref:"Larsen et al., J Hepatol 2016;64:69 · EASL FHA 2017 · ASFA 2023"};

const OTR_AQUA={id:"otr_aqua",titulo:"Aquaféresis: balance y rellenado",
 intro:'Cuánto quitas al día, cuánto tardas en llegar al peso meta y si el <b>rellenado plasmático</b> alcanza (por hematocrito).',
 campos:[{k:"peso",lab:"Peso actual",u:"kg",v:92,step:.5},{k:"meta",lab:"Peso meta",u:"kg",v:84,step:.5},{k:"uf",lab:"Velocidad de UF",u:"mL/h",v:150,step:25},
  {k:"horas",lab:"Horas de UF al día",u:"h",v:24,step:1},{k:"aporte",lab:"Aporte",u:"mL/día",v:1500,step:100},{k:"diur",lab:"Diuresis",u:"mL/día",v:600,step:100},
  {k:"hto0",lab:"Hto al inicio",u:"%",v:33,step:1},{k:"hto1",lab:"Hto actual",u:"%",v:35,step:1}],
 calc:v=>{const p=Math.max(1,otrNum(v.peso,92)),uf=Math.max(0,otrNum(v.uf,150)),h=tCl(otrNum(v.horas,24),0,24),ins=12*p;
  const bal=otrNum(v.aporte,1500)-otrNum(v.diur,600)-uf*h-ins,falta=(p-otrNum(v.meta,84))*1000,dias=bal<0?falta/-bal:null;
  const h0=Math.max(10,otrNum(v.hto0,33)),h1=Math.max(10,otrNum(v.hto1,35)),vsr=100*h0/h1-100;
  return [{lab:"Balance neto",val:bal,u:"mL/día",d:0,nivel:bal<0?"ok":"warn",nota:"Aporte − diuresis − UF − insensibles (≈ 12 mL/kg/día)."},
   {lab:"Días al peso meta",val:dias==null?"no se alcanza":dias,u:dias==null?"":"días",d:1,nivel:dias==null?"bad":"ok"},
   {lab:"Velocidad de UF",val:uf/p,u:"mL/kg/h",d:1,nivel:uf>500?"bad":uf/p>3?"warn":"ok",nota:uf>500?"Por arriba del máximo habitual del equipo (500 mL/h).":"UF ajustable a la respuesta, como en AVOID-HF; CARRESS-HF usó 200 mL/h fijos."},
   {lab:"Cambio del volumen sanguíneo (por Hto)",val:vsr,u:"%",d:1,nivel:vsr<-10?"bad":vsr<-6?"warn":"ok",nota:vsr<-10?"El rellenado no alcanza: baja o pausa la UF; riesgo de hipotensión y LRA.":"VS relativo = Hto inicial / Hto actual − 1."}]},
 formula:'Balance = aporte − diuresis − UF × h − 12 mL/kg/día. Volumen sanguíneo relativo = Hto<sub>0</sub>/Hto<sub>t</sub> − 1 (ignora transfusiones y sangrado).',
 ref:"UNLOAD, JACC 2007;49:675 · CARRESS-HF, NEJM 2012;367:2296 · AVOID-HF, JACC HF 2016;4:95 · ESC IC 2021"};

const OTR_MELD={id:"otr_meld",titulo:"MELD, MELD-Na y MELD 3.0",
 intro:'Apoyo a la decisión (pronóstico y prioridad de trasplante), no sustituye la evaluación del equipo de hígado.',
 campos:[{k:"bili",lab:"Bilirrubina total",u:"mg/dL",v:4.2,step:.1},{k:"inr",lab:"INR",v:1.9,step:.1},{k:"cr",lab:"Creatinina",u:"mg/dL",v:2.1,step:.1},
  {k:"na",lab:"Sodio",u:"mmol/L",v:129,step:1},{k:"alb",lab:"Albúmina",u:"g/dL",v:2.6,step:.1},{k:"sexo",lab:"Sexo",v:"m",opts:[["m","Hombre"],["f","Mujer"]]},
  {k:"hd",lab:"Diálisis ≥ 2 veces en 7 días o TRRC 24 h",v:"no",opts:[["no","No"],["si","Sí"]]}],
 calc:v=>{const L=Math.log,b=Math.max(1,otrNum(v.bili,1)),inr=Math.max(1,otrNum(v.inr,1)),hd=v.hd==="si",na=tCl(otrNum(v.na,137),125,137),al=tCl(otrNum(v.alb,3.5),1.5,3.5);
  const cr1=hd?4:tCl(otrNum(v.cr,1),1,4),cr3=hd?3:tCl(otrNum(v.cr,1),1,3);
  let m=Math.round(10*(.957*L(cr1)+.378*L(b)+1.12*L(inr)+.643));m=tCl(m,6,40);
  const mna=m>11?tCl(Math.round(m+1.32*(137-na)-.033*m*(137-na)),6,40):m;
  const m3=tCl(Math.round((v.sexo==="f"?1.33:0)+4.56*L(b)+.82*(137-na)-.24*(137-na)*L(b)+9.09*L(inr)+11.14*L(cr3)+1.85*(3.5-al)-1.83*(3.5-al)*L(cr3)+6),6,40);
  const mort=s=>s<10?"≈ 2 %":s<20?"≈ 6 %":s<30?"≈ 20 %":s<40?"≈ 53 %":"≈ 71 %",niv=s=>s>=30?"bad":s>=20?"warn":"ok";
  return [{lab:"MELD (UNOS)",val:m,d:0,nivel:niv(m),nota:"Mortalidad a 90 días "+mort(m)+" (cohortes de Wiesner 2003)."},
   {lab:"MELD-Na",val:mna,d:0,nivel:niv(mna),nota:m>11?"Corrige por sodio (125–137) si MELD > 11.":"Con MELD ≤ 11 no se ajusta por sodio."},
   {lab:"MELD 3.0",val:m3,d:0,nivel:niv(m3),nota:"Suma sexo femenino y albúmina; creatinina tope 3.0. Es el que usa hoy la asignación en EUA."},
   {lab:"En LRA de la cirrosis",val:mna>=20?"evaluación de trasplante ya":"vigilancia estrecha",nivel:mna>=20?"warn":"ok",nota:"ADQI-ICA 2024: tras un episodio de LRA, acelera la evaluación de trasplante."}]},
 formula:'MELD = 10 × [0.957 ln Cr + 0.378 ln bili + 1.120 ln INR + 0.643] (mínimo 1 en cada valor; Cr tope 4; diálisis → 4).<br>'+
  'MELD-Na = MELD + 1.32 × (137 − Na) − 0.033 × MELD × (137 − Na).<br>'+
  'MELD 3.0 = 1.33 (mujer) + 4.56 ln bili + 0.82 (137 − Na) − 0.24 (137 − Na) ln bili + 9.09 ln INR + 11.14 ln Cr + 1.85 (3.5 − alb) − 1.83 (3.5 − alb) ln Cr + 6 (Cr tope 3.0; albúmina 1.5–3.5).',
 ref:"Kamath, Hepatology 2001 · Kim, NEJM 2008;359:1018 · Kim, Gastroenterology 2021;161:1887 · ADQI–ICA 2024"};

const OTR_KCC={id:"otr_kcc",titulo:"Criterios del King's College",
 intro:'Falla hepática aguda: ¿cumple criterios de mal pronóstico sin trasplante? <b>Especificidad alta, sensibilidad modesta</b>: no cumplirlos no tranquiliza.',
 campos:[{k:"et",lab:"Causa",v:"apap",opts:[["apap","Paracetamol"],["otra","Otra causa"]]},{k:"ph",lab:"pH arterial tras reanimar",v:7.28,step:.01},
  {k:"lac",lab:"Lactato tras reanimar",u:"mmol/L",v:3.2,step:.1},{k:"inr",lab:"INR",v:5.8,step:.1},{k:"cr",lab:"Creatinina",u:"mg/dL",v:3.6,step:.1},
  {k:"eh",lab:"Encefalopatía",v:"3",opts:[["0","Sin"],["1","Grado I"],["2","Grado II"],["3","Grado III"],["4","Grado IV"]]},
  {k:"edad",lab:"Edad",u:"años",v:23,step:1},{k:"causa",lab:"Causa desfavorable (indeterminada, fármaco idiosincrásico)",v:"no",opts:[["no","No"],["si","Sí"]]},
  {k:"dias",lab:"Ictericia → encefalopatía",u:"días",v:2,step:1},{k:"bili",lab:"Bilirrubina",u:"mg/dL",v:4,step:.1}],
 calc:v=>{const ph=otrNum(v.ph,7.4),lac=otrNum(v.lac,1),inr=otrNum(v.inr,1),cr=otrNum(v.cr,1),eh=+v.eh||0,ed=otrNum(v.edad,40);
  if(v.et==="apap"){const a=ph<7.3,b=inr>6.5&&cr>3.4&&eh>=3,c=lac>3;const si=a||b;
   return [{lab:"Paracetamol",val:si?"CUMPLE":c?"CUMPLE (lactato)":"no cumple",nivel:si||c?"bad":"ok",nota:si?"Refiere hoy a un centro de trasplante.":c?"Solo por el criterio modificado de lactato (Bernal): también justifica referir hoy.":"Repite cada 6–12 h: la evolución manda."},
    {lab:"pH < 7.30 tras reanimar (solo)",val:a?"sí":"no",nivel:a?"bad":"ok",nota:"pH "+tN(ph,2)+"."},
    {lab:"INR > 6.5 + Cr > 3.4 + EH III–IV",val:(inr>6.5?1:0)+(cr>3.4?1:0)+(eh>=3?1:0)+"/3",nivel:b?"bad":"ok"},
    {lab:"Lactato > 3.0 tras reanimar (Bernal)",val:c?"sí":"no",nivel:c?"bad":"ok",nota:"Añade sensibilidad: > 3.5 a las 4 h o > 3.0 tras reanimar."}]}
  const n=(ed<10||ed>40?1:0)+(v.causa==="si"?1:0)+(otrNum(v.dias,0)>7?1:0)+(inr>3.5?1:0)+(otrNum(v.bili,0)>17.5?1:0),si=inr>6.5||n>=3;
  return [{lab:"Causa distinta de paracetamol",val:si?"CUMPLE":"no cumple",nivel:si?"bad":"ok",nota:si?"Refiere hoy a un centro de trasplante.":"Reevalúa a diario."},
   {lab:"INR > 6.5 (solo)",val:inr>6.5?"sí":"no",nivel:inr>6.5?"bad":"ok"},
   {lab:"Criterios menores (≥ 3 de 5)",val:n+"/5",nivel:n>=3?"bad":"ok",nota:"Edad < 10 o > 40, causa desfavorable, ictericia → EH > 7 días, INR > 3.5, bilirrubina > 17.5 mg/dL."}]},
 formula:'Paracetamol: pH < 7.30 tras reanimación, o INR > 6.5 + Cr > 3.4 mg/dL + EH III–IV. Lactato (Bernal 2002): > 3.5 a las 4 h o > 3.0 tras reanimar.<br>'+
  'Otras causas: INR > 6.5, o 3 de: edad < 10 o > 40; causa indeterminada o fármaco; ictericia → EH > 7 días; INR > 3.5; bilirrubina > 17.5 mg/dL.',
 ref:"O'Grady, Gastroenterology 1989;97:439 · Bernal, Lancet 2002;359:558 · EASL FHA 2017"};

const OTR_ADS_DISP=[["cyto","CytoSorb (perlas de polímero)"],["oxiris","oXiris (membrana AN69 tratada)"],["pmx","Polimixina B (Toraymyxin)"],["seraph","Seraph 100 (perlas con heparina)"],["ia","Inmunoadsorción (proteína A, anti-IgG, ABO)"]];
const OTR_ADS={id:"otr_ads",titulo:"¿Hemoadsorción? Guía rápida",
 intro:'Para la tentación de la guardia: qué quita cada dispositivo, qué evidencia hay y cuándo <b>no</b> usarlo.',
 campos:[{k:"disp",lab:"Dispositivo",v:"cyto",opts:OTR_ADS_DISP},{k:"fuente",lab:"Control de la fuente y antibiótico",v:"si",opts:[["si","Hechos"],["no","Pendientes"]]}],
 calc:v=>{const D={
  cyto:[["Qué quita","Moléculas de 5–60 kDa: citocinas, mioglobina, bilirrubina… y fármacos","warn","Adsorbe antibióticos y anticoagulantes (ticagrelor, rivaroxabán): ajusta dosis."],
   ["Evidencia","RR mortalidad 1.07 (0.88–1.31)","bad","34 estudios (Becker 2023). En ECA, más mortalidad: RR 1.22 (Heymann 2023)."],
   ["Cuándo pensarlo","Retiro de ticagrelor/rivaroxabán en cirugía cardiaca urgente; ensayos","warn","No en sepsis de rutina. Se satura: máximo 24 h por cartucho; 8–12 h el primer día si se usa en choque."]],
  oxiris:[["Qué quita","Endotoxina y citocinas, además de hacer TRRC","ok","Membrana AN69 con polietilenimina y heparina, 1.5 m²."],
   ["Evidencia","ensayos pequeños, sin beneficio en mortalidad","warn","Baja marcadores; resultados clínicos inciertos."],
   ["Cuándo pensarlo","Si ya necesita TRRC y el equipo lo tiene","ok","No suma circuito; no sustituye la fuente ni el antibiótico."]],
  pmx:[["Qué quita","Endotoxina (fibras con polimixina B)","ok","2 sesiones de 2 h, separadas ≈ 24 h."],
   ["Evidencia","Tigris 2026: señal favorable, por confirmar","warn","EAA 0.60–0.89 y MODS > 9: mortalidad a 28 d 39 vs 45 % (bayesiano, ≈ 150 pacientes). EUPHRATES (EAA ≥ 0.6): 37.7 vs 34.5 %, sin diferencia."],
   ["Cuándo pensarlo","Choque séptico con EAA 0.60–0.89 y MODS alto, en protocolo","warn","SSC 2026 aún sugiere no usarla (condicional, certeza baja). Disponibilidad y costo limitan."]],
  seraph:[["Qué quita","Bacterias, virus y algunas citocinas (heparina unida)","warn","Volumen de cebado bajo; se monta en TRRC o bomba única."],
   ["Evidencia","series y uso de emergencia en COVID-19 (2020)","bad","Sin ECA de mortalidad."],
   ["Cuándo pensarlo","Solo en protocolos de investigación","warn","No sustituye antibiótico ni control de la fuente."]],
  ia:[["Qué quita","IgG (proteína A, anti-IgG) o anti-A/B (columnas ABO)","ok","Más selectiva que el recambio: no repone plasma ni pierde factores."],
   ["Evidencia","desensibilización ABO-incompatible y rechazo humoral","ok","Experiencia sobre todo europea; resultados parecidos al recambio plasmático."],
   ["Cuándo pensarlo","Trasplante ABOi de donador vivo, rechazo mediado por anticuerpos","warn","Poco disponible en México; el recambio plasmático es la alternativa habitual (ASFA 2023)."]]}[v.disp]||[];
  const o=D.map(r=>({lab:r[0],val:r[1],nivel:r[2],nota:r[3]}));
  if(v.fuente==="no")o.unshift({lab:"⚠ Primero lo primero",val:"fuente y antibiótico",nivel:"bad",nota:"Ningún adsorbente compensa una fuente sin controlar ni un antibiótico tardío."});
  o.push({lab:"Regla de oro",val:"0 adsorbentes sin indicación clara",nivel:"warn",nota:"Evidencia limitada: úsalos en protocolo, mide un objetivo (EAA, vasopresor, nivel del fármaco) y suspende si no cambia."});
  return o},
 ref:"Becker, Crit Care 2023;27:215 · Heymann, Crit Care Med 2023;51:1659 · EUPHRATES, JAMA 2018;320:1455 · Tigris, Lancet Respir Med 2026 · SSC 2026 · ADQI–ELSO 2026 · ASFA 2023"};

/* ---------- 3. CASOS ---------- */
const otrBase=o=>Object.assign({tipo:"va",qecmo:4,pam:70,vol:"sobre",coag:0,conn:"ninguna",reg:"no",qb:150,peso:75,hto:30,qd:1000,qpost:500,quf:0,antixa:.4,anticrrt:"sistemica"},o||{});
function otrMonEcmo(st){const E=otrEcmo(st);const m=[["Flujo ECMO",tN(E.Q,1)+" L/min","ok"],["Drenaje",E.pdren+" mmHg",E.pdren<-100?"bad":"ok"],["ΔP oxi",E.dpoxi+" mmHg",E.dpoxi>50?"bad":"ok"]];
 if(E.crrt&&E.conn!=="linea")m.push(["Acceso TRRC",(E.acc>0?"+":"")+E.acc,E.acc>50?"bad":"ok"],["Retorno TRRC",(E.ret>0?"+":"")+E.ret,E.ret>250||E.ret<10?"bad":"ok"]);else m.push(["TRRC","apagada","warn"]);
 m.push(["UF neta",tN(E.nuf,2)+" mL/kg/h",E.nuf>1.75||(E.vol==="hipo"&&E.quf>0)?"bad":"ok"],["Anti-Xa",tN(E.axa,2),E.axa<.3||E.axa>.7?"warn":"ok"],["Aire",["bajo","moderado","alto"][E.aire],E.aire>=2?"bad":"ok"]);return m}
const otrNv=(x,a,b)=>x>=b?"bad":x>=a?"warn":"ok";

const OTR_CASOS=[
{id:"otr_c1",titulo:"ECMO VA con sobrecarga y LRA",
 intro:'Hombre de 58 años, choque cardiogénico por infarto, ECMO VA día 3. Balance +9 L, oliguria pese a furosemida en infusión, creatinina 3.1 mg/dL.',
 st:otrBase({vol:"sobre",antixa:.35}),inicio:"n1",monitor:otrMonEcmo,canvas:(x,st)=>otrVivo(x,st,otrEcmoDib),
 nodos:{n1:{t:"¿Cómo das soporte renal?",
  op:[{t:"Escalo diuréticos: furosemida 40 mg/h más tiazida, sin TRR",pts:0,sig:"n2",ef:st=>{st.conn="indep";st.quf=0},
    fb:"Lleva 48 h oligúrico con +9 L: seguir escalando retrasa el control de líquidos, la indicación más común de TRR en ECMO. Terminas iniciándola de todos modos."},
   {t:"Integro la TRRC: sale post-oxi y regresa pre-oxigenador",pts:2,sig:"n2",ef:st=>{st.conn="pox_pre";st.reg="si"},
    fb:"La configuración que ADQI-ELSO 2026 considera más segura: el oxigenador atrapa aire y coágulos del filtro. Se monta con el perfusionista y su regulador de presión."},
   {t:"Pongo un catéter femoral aparte y hago TRRC independiente",pts:2,sig:"n2",ef:st=>{st.conn="indep"},
    fb:"También válido: E-CRRT 2026 no encontró diferencias en vida del filtro ni eventos graves. El precio es una punción con heparina sistémica."}]},
  n2:{t:"La TRRC ya corre. ¿A qué ritmo quitas líquido?",
  op:[{t:"Sin UF neta, solo depuración, hasta que salga del choque",pts:1,sig:"n3",ef:st=>{st.quf=0},
    fb:"Defendible unas horas con vasopresor alto, pero dejar +9 L sin plan prolonga el edema y la ventilación. Pon una meta en cuanto se estabilice."},
   {t:"UF neta de 2.5 mL/kg/h para salir rápido del edema",pts:0,sig:"n3",ef:st=>{st.quf=190;st.vol="hipo"},
    fb:"El ECMO depende de la precarga: el drenaje se vuelve muy negativo, la línea tiembla y sube la hemólisis. RENAL asoció > 1.75 mL/kg/h a peor supervivencia."},
   {t:"UF neta de 1 mL/kg/h, mirando drenaje y flujo del ECMO",pts:2,sig:"n3",ef:st=>{st.quf=75;st.vol="eu"},
    fb:"Ritmo prudente y ajustable: si el drenaje se hace más negativo o cae el flujo, bajas la UF. La meta de balance se acuerda con el equipo ECMO."}]},
  n3:{t:"Día 6: anti-Xa 0.15, el filtro dura 10 h y la ΔP del oxigenador va en ascenso.",pre:st=>{st.antixa=.15;st.coag=45},
  op:[{t:"Llevo heparina a anti-Xa 0.3–0.7 y vigilo oxigenador",pts:2,sig:"fin",ef:st=>{st.antixa=.45;st.coag=15},
    fb:"La heparina del ECMO anticoagula también la TRRC integrada. Subanticoagulado se coagulan filtro y oxigenador. Antitrombina solo si hay resistencia clara."},
   {t:"Cambio el filtro cada 10 h y dejo la heparina como está",pts:0,sig:"fin",ef:st=>{st.coag=65},
    fb:"Cada cambio pierde sangre y horas de dosis; el problema es la anticoagulación de todo el sistema, que también amenaza al oxigenador."},
   {t:"Agrego citrato regional a la TRRC sin tocar la heparina",pts:1,sig:"fin",ef:st=>{st.anticrrt="citrato";st.coag=50},
    fb:"Alarga el filtro, pero el oxigenador sigue con anti-Xa bajo, y en VA los datos del citrato son escasos (Tomović 2026)."}]}},
 fin:st=>{const E=otrEcmo(st);return "Conexión: "+OTR_CONN_TXT[E.conn]+". UF neta "+tN(E.nuf,2)+" mL/kg/h, drenaje "+E.pdren+" mmHg, anti-Xa "+tN(E.axa,2)+". En ECMO, la TRRC sirve sobre todo para el líquido: quítalo al ritmo que el circuito tolera."},
 ref:"ADQI–ELSO, Intensive Care Med 2026;52:1175 · E-CRRT, Intensive Care Med 2026 · RENAL (Murugan, JAMA Netw Open 2019) · ISTH 2023"},

{id:"otr_c2",titulo:"Alarma al conectar la TRRC al ECMO",
 intro:'Mujer de 34 años con SDRA por influenza en ECMO VV a 4.5 L/min. Al conectar la TRRC al circuito, la máquina se detiene: "acceso positivo" y "retorno alto".',
 st:otrBase({tipo:"vv",qecmo:4.5,vol:"eu",conn:"pox_pre",reg:"no",quf:50}),inicio:"n1",monitor:otrMonEcmo,canvas:(x,st)=>otrVivo(x,st,otrEcmoDib),
 nodos:{n1:{t:"La TRRC está detenida y la alarma suena cada minuto. ¿Qué haces?",
  op:[{t:"Silencio la alarma y amplío los límites para que siga",pts:0,sig:"n2",ef:st=>{},
    fb:"Anular alarmas oculta desconexiones y errores de balance graves ya descritos. Además no resuelve la causa: la presión del ECMO tras la bomba."},
   {t:"Invierto las líneas: saco pre-oxigenador y regreso post",pts:0,sig:"n2",ef:st=>{},
    fb:"Regresar post-oxigenador manda a la paciente lo que salga del filtro (aire, coágulos) sin pasar por la trampa del oxigenador. Es la conexión que se evita."},
   {t:"Detengo, pinzo y llamo al perfusionista antes de tocar",pts:2,sig:"n2",ef:st=>{},
    fb:"Correcto. Tras la bomba centrífuga hay 200–300 mmHg, más de lo que la máquina tolera. Cualquier cambio en el circuito del ECMO se hace con el perfusionista."}]},
  n2:{t:"El perfusionista ofrece tres opciones. ¿Cuál eliges?",
  op:[{t:"Seguir post → pre oxigenador con regulador de presión",pts:2,sig:"fin",ef:st=>{st.reg="si"},
    fb:"Conserva la trampa del oxigenador y lleva las presiones al rango de la máquina (Huang 2024). Deja dibujado el esquema y las pinzas en la hoja."},
   {t:"Regresar la sangre al lado negativo, antes de la bomba",pts:0,sig:"fin",ef:st=>{st.conn="pbo_dren"},
    fb:"Baja el retorno, pero el lado negativo puede aspirar aire hacia la bomba: ADQI-ELSO lo desaconseja salvo sin alternativa y con detector de burbujas."},
   {t:"Poner un catéter aparte y hacer TRRC independiente",pts:2,sig:"fin",ef:st=>{st.conn="indep"},
    fb:"Igual de válido (E-CRRT 2026): sin interferencia de presiones, a cambio de una punción con heparina sistémica. Elige según acceso y experiencia local."}]}},
 fin:st=>{const E=otrEcmo(st);return "Acceso "+(E.acc>0?"+":"")+E.acc+" y retorno "+(E.ret>0?"+":"")+E.ret+" mmHg; aire "+["bajo","moderado","alto"][E.aire]+". Una alarma de presión en TRRC integrada es casi siempre geometría del circuito, no del filtro."},
 ref:"ADQI–ELSO 2026 (Fig. 3) · Kharrouba, Ann Intensive Care 2026 · Huang, Medicine 2024 · E-CRRT 2026"},

{id:"otr_c3",titulo:"Falla hepática aguda por paracetamol",
 intro:'Mujer de 23 años, 60 h tras ingerir 30 g de paracetamol; ya recibe NAC. Encefalopatía grado III, amonio 220 µmol/L, Na 136, INR 5.8, Cr 3.6 mg/dL, pH 7.25 tras líquidos.',
 st:{nh3:220,na:136,ph:7.25,inr:5.8,cr:3.6,edema:1,lista:0,trrc:"no",hvp:0},inicio:"n1",
 monitor:st=>[["Amonio",st.nh3+" µmol/L",otrNv(st.nh3,100,150)],["Na",st.na+" mmol/L",st.na>=145&&st.na<=150?"ok":"warn"],["pH",tN(st.ph,2),st.ph<7.3?"bad":"ok"],
  ["INR",tN(st.inr,1),otrNv(st.inr,2,4)],["Edema cerebral",["no","incipiente","franco"][st.edema],["ok","warn","bad"][st.edema]],["Lista de trasplante",st.lista?"sí":"no",st.lista?"ok":"warn"],["TRR",st.trrc,st.trrc==="TRRC"?"ok":"warn"]],
 nodos:{n1:{t:"¿Cumple criterios del King's College?",
  op:[{t:"No: le falta el INR mayor de 6.5 de la tríada",pts:0,sig:"n2",ef:st=>{},
    fb:"Ese INR es parte de la tríada (INR > 6.5 + Cr > 3.4 + EH III–IV). El pH < 7.30 tras reanimar es un criterio independiente que ya cumple."},
   {t:"Sí: el pH menor de 7.30 tras reanimar basta",pts:2,sig:"n2",ef:st=>{st.lista=1},
    fb:"Correcto: en paracetamol, pH < 7.30 tras reanimar cumple solo. Refiere hoy al centro de trasplante; los criterios son específicos, no sensibles."},
   {t:"Aún no: espero 24 h de NAC antes de evaluarla",pts:0,sig:"n2",ef:st=>{st.nh3=260},
    fb:"La NAC continúa, pero esperar retrasa la lista. Con pH < 7.30 tras reanimar ya cumple; refiere ahora."}]},
  n2:{t:"La TC muestra edema cerebral incipiente; amonio 220. ¿Qué haces con riñón y sodio?",pre:st=>{st.lista=1},
  op:[{t:"TRRC temprana a dosis alta y meta de sodio de 145–150",pts:2,sig:"n3",ef:st=>{st.nh3=110;st.na=147;st.trrc="TRRC"},
    fb:"La TRRC baja el amonio sin mover la osmolalidad de golpe (Cardoso 2018). Sodio 145–150 con salina hipertónica protege del edema. Ajusta el Na de las bolsas."},
   {t:"Hemodiálisis intermitente de 4 h para bajar el amonio rápido",pts:0,sig:"n3",ef:st=>{st.nh3=120;st.edema=2;st.trrc="HDI"},
    fb:"Baja el amonio, pero el cambio osmótico brusco y la hipotensión empeoran el edema cerebral. En falla hepática con edema, la continua es la elección."},
   {t:"Espero a que haya acidosis o hiperkalemia para dializar",pts:0,sig:"n3",ef:st=>{st.nh3=290;st.edema=2},
    fb:"En falla hepática aguda, un amonio > 150 µmol/L sostenido indica TRR por sí mismo (EASL). Esperar criterios renales clásicos acerca la herniación."}]},
  n3:{t:"Aún no hay injerto. ¿Qué agregas como puente?",
  op:[{t:"MARS diario para retirar toxinas unidas a la albúmina",pts:1,sig:"fin",ef:st=>{st.nh3=Math.max(80,st.nh3-20)},
    fb:"Seguro, pero FULMAR no mostró más supervivencia (muchos se trasplantaron antes de tratarse). Opción si no hay recambio plasmático."},
   {t:"Recambio plasmático de alto volumen por 3 días",pts:2,sig:"fin",ef:st=>{st.hvp=1;st.inr=1.8;st.edema=Math.max(0,st.edema-1)},
    fb:"Larsen 2016: 15 % del peso ideal al día por 3 días; supervivencia hospitalaria 58.7 vs 47.8 %, a expensas de quienes no se trasplantaron. Repón con plasma y vigila el calcio."},
   {t:"Nada más: soporte estándar y esperar el injerto",pts:0,sig:"fin",ef:st=>{},
    fb:"El soporte estándar es la base, pero con criterios de mal pronóstico el recambio de alto volumen tiene el mejor respaldo como puente."}]}},
 fin:st=>"Amonio "+st.nh3+" µmol/L, Na "+st.na+", edema "+["ausente","incipiente","franco"][st.edema]+(st.hvp?", con recambio de alto volumen":"")+". En FHA: lista temprana, TRRC por amonio y recambio como puente; MARS sin beneficio en supervivencia.",
 ref:"EASL FHA, J Hepatol 2017;66:1047 · Larsen, J Hepatol 2016;64:69 · FULMAR 2013 · Cardoso, Hepatology 2018 · Bernal, Lancet 2002"},

{id:"otr_c4",titulo:"SHR-AKI que no responde a terlipresina",
 intro:'Hombre de 54 años con cirrosis alcohólica, ascitis y MELD-Na 28. Cr 1.0 → 2.8 mg/dL en 5 días. Sin choque, sin proteinuria, US normal; sin mejoría 24 h tras reto de volumen.',
 st:{cr:2.8,terli:0,alb:"20–40 g/día",spo2:96,trr:0,edema:0},inicio:"n1",
 monitor:st=>[["Creatinina",tN(st.cr,1)+" mg/dL",otrNv(st.cr,1.5,3.5)],["Terlipresina",st.terli?st.terli+" mg/día":"no","ok"],["SpO₂",st.spo2+" %",st.spo2<92?"bad":"ok"],
  ["Edema pulmonar",st.edema?"sí":"no",st.edema?"bad":"ok"],["TRR",st.trr?"TRRC (puente)":"no",st.trr?"ok":"warn"]],
 nodos:{n1:{t:"¿Es SHR-AKI y cómo inicias el tratamiento?",
  op:[{t:"Aún no: faltan 48 h de albúmina a 1 g/kg para el diagnóstico",pts:0,sig:"n2",ef:st=>{st.cr=3.2},
    fb:"Era la regla anterior (ICA 2015). ADQI-ICA 2024 recomienda no exigir 48 h de albúmina: retrasa el vasoconstrictor y sobrecarga."},
   {t:"Inicio midodrina con octreotida en piso, sin fármaco IV",pts:0,sig:"n2",ef:st=>{st.cr=3.1},
    fb:"Es el esquema menos eficaz: solo si no hay terlipresina ni UCI para norepinefrina."},
   {t:"Sí (criterios 2024): terlipresina en infusión y albúmina",pts:2,sig:"n2",ef:st=>{st.terli=2},
    fb:"Cumple los cuatro criterios de 2024. La infusión continua (2–12 mg/día) da menos efectos adversos que los bolos. Albúmina 20–40 g/día, ajustada al volumen."}]},
  n2:{t:"48 h después: Cr 2.7 (bajó menos de 25 %) y la PAM subió 6 mmHg. ¿Siguiente paso?",pre:st=>{st.cr=2.7},
  op:[{t:"La suspendo: ya demostró que no responde a terlipresina",pts:0,sig:"n3",ef:st=>{st.terli=0;st.cr=3.4},
    fb:"Aún no llega a la dosis máxima tolerada. Se suspende tras 48 h a dosis máxima sin mejoría, no antes."},
   {t:"Subo terlipresina, p. ej. a 4 mg/día, y reviso en 24 h",pts:2,sig:"n3",ef:st=>{st.terli=4},
    fb:"En infusión se sube cada 24–48 h si la Cr no baja ≥ 25 %, hasta 12 mg/día (EASL, ADQI-ICA). Vigila isquemia, saturación y volumen."},
   {t:"Agrego MARS para tratar el síndrome hepatorrenal",pts:0,sig:"n3",ef:st=>{},
    fb:"ADQI-ICA 2024: evidencia insuficiente para soporte hepático extracorpóreo en la LRA de la cirrosis. HELIOS solo vio señal en subgrupos."}]},
  n3:{t:"Día 6 a 12 mg/día: Cr 3.9, oliguria, SpO₂ 89 % con estertores. Está en lista de trasplante.",pre:st=>{st.cr=3.9;st.spo2=89;st.edema=1;st.terli=12},
  op:[{t:"Suspendo terlipresina y albúmina; TRRC como puente",pts:2,sig:"fin",ef:st=>{st.terli=0;st.trr=1;st.spo2=94;st.edema=0},
    fb:"Edema pulmonar es efecto adverso y criterio de suspensión. En el candidato, la TRR optimiza y sirve de puente; el trasplante es el tratamiento definitivo."},
   {t:"Sigo la terlipresina hasta los 14 días, que es el máximo",pts:0,sig:"fin",ef:st=>{st.spo2=84},
    fb:"Los 14 días son un tope, no una meta. Sin respuesta a dosis máxima y con edema pulmonar, se suspende. CONFIRM: la insuficiencia respiratoria fue el efecto grave clave."},
   {t:"Cambio a norepinefrina y continúo la albúmina diaria",pts:0,sig:"fin",ef:st=>{st.terli=0;st.spo2=86},
    fb:"La norepinefrina es alternativa de inicio, no rescate del que no responde; y la albúmina con edema pulmonar debe suspenderse."}]}},
 fin:st=>"Cr "+tN(st.cr,1)+" mg/dL, SpO₂ "+st.spo2+" %. "+(st.trr?"En TRRC como puente. ":"")+"Escala cada 24 h si la Cr no baja 25 %; suspende con respuesta, efecto grave, 48 h a dosis máxima sin mejoría, indicación de TRR o 14 días.",
 ref:"ADQI–ICA, J Hepatol 2024;81:163 · CONFIRM, NEJM 2021;384:818 · HELIOS, Gastroenterology 2012"},

{id:"otr_c5",titulo:"Choque séptico y la tentación de hemoadsorber",
 intro:'Hombre de 66 años con perforación de colon y 10 h de choque séptico. Norepinefrina 0.6 µg/kg/min y vasopresina, lactato 6, en CVVHDF. Te piden "un filtro que limpie la sangre".',
 st:{nor:.6,lac:6,fuente:0,disp:"ninguno",abx:"ceftriaxona"},inicio:"n1",
 monitor:st=>[["Norepinefrina",tN(st.nor,2)+" µg/kg/min",otrNv(st.nor,.2,.5)],["Lactato",tN(st.lac,1)+" mmol/L",otrNv(st.lac,2,4)],["Fuente",st.fuente?"controlada":"pendiente",st.fuente?"ok":"bad"],
  ["Antibiótico",st.abx,st.fuente?"ok":"warn"],["Adsorbente",st.disp,st.disp==="ninguno"?"ok":"warn"]],
 nodos:{n1:{t:"¿Qué haces primero?",
  op:[{t:"Aseguro cirugía, antibiótico amplio y su dosis en TRRC",pts:2,sig:"n2",ef:st=>{st.fuente=1;st.abx="meropenem";st.nor=.5;st.lac=4.5},
    fb:"Lo que cambia el pronóstico: control de la fuente, antibiótico temprano ajustado a la dosis de TRRC y reanimación. Ningún adsorbente compensa una fuente abierta."},
   {t:"Coloco CytoSorb en el circuito de TRRC hoy mismo, sin esperar",pts:0,sig:"n2",ef:st=>{st.disp="CytoSorb";st.nor=.6},
    fb:"Los metaanálisis no muestran menos mortalidad (Becker 2023) y en ECA hubo señal de más (Heymann 2023). Además adsorbe antibióticos."},
   {t:"Cambio el filtro por oXiris para adsorber endotoxina",pts:1,sig:"n2",ef:st=>{st.disp="oXiris"},
    fb:"Aceptable si ya está en TRRC, sin circuito extra, pero su beneficio clínico no está probado y no sustituye el control de la fuente."}]},
  n2:{t:"Operado y con meropenem. A las 12 h: norepinefrina 0.5, EAA 0.72 y MODS 12. ¿Y ahora?",pre:st=>{st.fuente=1;st.abx="meropenem"},
  op:[{t:"Sin adsorción: solo el manejo estándar optimizado",pts:2,sig:"fin",ef:st=>{st.nor=.4},
    fb:"Lo que sugiere SSC 2026: no purificación sanguínea de rutina. Tigris dio una señal en este perfil, pero con muestra pequeña y prior informativo; falta confirmarla."},
   {t:"CytoSorb cambiado cada 24 h hasta retirar la norepinefrina",pts:0,sig:"fin",ef:st=>{st.disp="CytoSorb";st.nor=.45},
    fb:"Sin beneficio en mortalidad y con riesgo de bajar el antibiótico. Su perfil es de endotoxemia, no de 'tormenta de citocinas'."},
   {t:"Polimixina B, 2 sesiones de 2 h, por el perfil de Tigris",pts:2,sig:"fin",ef:st=>{st.disp="polimixina B";st.nor=.3;st.lac=2.8},
    fb:"Defendible solo en este perfil (EAA 0.60–0.89, MODS > 9), en protocolo y si tu centro la tiene: Tigris, probable beneficio a 90 días. SSC 2026 aún sugiere no usarla."}]}},
 fin:st=>"Norepinefrina "+tN(st.nor,2)+", lactato "+tN(st.lac,1)+", adsorbente: "+st.disp+". La adsorción va DESPUÉS de fuente y antibiótico, en un perfil definido, con objetivo medible; SSC 2026 no la recomienda de rutina.",
 ref:"Becker, Crit Care 2023 · Heymann, Crit Care Med 2023 · EUPHRATES, JAMA 2018 · Tigris, Lancet Respir Med 2026 · SSC 2026 (Crit Care Med 2026)"},

{id:"otr_c6",titulo:"IC con resistencia a diuréticos",
 intro:'Mujer de 71 años con ICFEr (FEVI 25 %), +10 kg y Cr 1.6 → 1.9 mg/dL. Furosemida 80 mg IV c/12 h: a las 2 h, sodio urinario 35 mmol/L y 600 mL en 6 h.',
 st:{peso:92,cr:1.9,una:35,diu:1.2,uf:0,hto:33},inicio:"n1",
 monitor:st=>[["Peso",tN(st.peso,1)+" kg (meta 82)",st.peso>86?"warn":"ok"],["Creatinina",tN(st.cr,1)+" mg/dL",otrNv(st.cr,2,2.8)],["Na urinario 2 h",st.una+" mmol/L",st.una<50?"bad":"ok"],
  ["Diuresis",tN(st.diu,1)+" L/día",st.diu<2?"warn":"ok"],["UF",st.uf?st.uf+" mL/h":"no","ok"],["Hto",st.hto+" %",st.hto>37?"warn":"ok"]],
 nodos:{n1:{t:"La respuesta diurética es insuficiente. ¿Qué sigue?",
  op:[{t:"Duplico el asa y agrego acetazolamida o tiazida",pts:2,sig:"n2",ef:st=>{st.una=95;st.diu=2.4;st.peso=89.5},
    fb:"Natriuresis < 50–70 mmol/L a las 2 h es mala respuesta: se duplica el asa y se bloquea en secuencia (ADVOR, CLOROTIC; la tiazida sube más la Cr). Algoritmo de CARRESS-HF."},
   {t:"Ultrafiltración periférica fija a 200 mL/h desde hoy",pts:0,sig:"n2",ef:st=>{st.uf=200;st.cr=2.3;st.peso=89},
    fb:"CARRESS-HF: en síndrome cardiorrenal, la UF a 200 mL/h igualó el peso perdido pero empeoró la creatinina y tuvo más eventos adversos que el escalonamiento."},
   {t:"Suspendo el diurético porque subió la creatinina",pts:0,sig:"n2",ef:st=>{st.peso=93;st.cr=2.1},
    fb:"Una subida leve de Cr con descongestión no es daño tubular; suspender el diurético deja la congestión, que daña más al riñón."}]},
  n2:{t:"Tras 72 h de escalamiento: diuresis 1.2 L/día, sigue +7 kg, Cr 2.1, sin hipotensión.",pre:st=>{st.diu=1.2;st.cr=2.1;st.una=40},
  op:[{t:"Aquaféresis ajustable de 100–250 mL/h vigilando Hto y Cr",pts:2,sig:"fin",ef:st=>{st.uf=150;st.peso=84.5;st.hto=35;st.cr=2},
    fb:"Rescate razonable en el refractario (ESC IIb). UF ajustable como en AVOID-HF: si el Hto sube > 10 % relativo, el rellenado no alcanza y bajas la UF."},
   {t:"Ultrafiltración a 500 mL/h para descongestionar en 24 h",pts:0,sig:"fin",ef:st=>{st.uf=500;st.hto=40;st.cr=2.8},
    fb:"Supera el rellenado plasmático: hipotensión y LRA. La UF en IC se ajusta a la respuesta y al hematocrito, no al peso que falta."},
   {t:"Sigo igual y agrego dopamina a dosis renal",pts:0,sig:"fin",ef:st=>{st.peso=88.5},
    fb:"La dopamina 'renal' no mejoró la descongestión ni la función renal (ROSE-AHF). Toca cambiar de estrategia."}]}},
 fin:st=>"Peso "+tN(st.peso,1)+" kg, Cr "+tN(st.cr,1)+", Hto "+st.hto+" %. Primero diuréticos escalonados guiados por natriuresis; la UF ajustable es el rescate, no el inicio.",
 ref:"CARRESS-HF, NEJM 2012 · AVOID-HF, JACC HF 2016 · UNLOAD, JACC 2007 · ADVOR, NEJM 2022 · CLOROTIC, Eur Heart J 2023 · ROSE-AHF, JAMA 2013"},

{id:"otr_c7",titulo:"Fármaco unido a proteínas: ¿MARS?",
 intro:'Mujer de 29 años, ingesta de 30 g de ácido valproico. GCS 7, intubada. Valproato 1,100 mg/L, amonio 180 µmol/L, pH 7.20, sin choque, función hepática normal.',
 st:{vpa:1100,nh3:180,gcs:7,tec:"ninguna"},inicio:"n1",
 monitor:st=>[["Valproato",st.vpa+" mg/L",otrNv(st.vpa,100,900)],["Amonio",st.nh3+" µmol/L",otrNv(st.nh3,60,150)],["GCS",""+st.gcs,st.gcs<9?"bad":"ok"],["Técnica",st.tec,"ok"]],
 nodos:{n1:{t:"¿Está indicada la depuración extracorpórea?",
  op:[{t:"Solo L-carnitina y observar la evolución 24 h",pts:1,sig:"n2",ef:st=>{st.nh3=150},
    fb:"La L-carnitina ayuda con la hiperamonemia, pero no sustituye la depuración cuando hay coma con un nivel > 900 mg/L."},
   {t:"No: el valproato se une 90 % a proteínas y no dializa",pts:0,sig:"n2",ef:st=>{},
    fb:"A dosis tóxicas la unión a proteínas se satura y la fracción libre sube mucho: la hemodiálisis sí lo remueve bien."},
   {t:"Sí: más de 900 mg/L con coma y amonio alto (EXTRIP)",pts:2,sig:"n2",ef:st=>{},
    fb:"EXTRIP la sugiere con > 900 mg/L, coma con ventilación, hiperamonemia o pH ≤ 7.10, y la recomienda con > 1,300, edema cerebral o choque."}]},
  n2:{t:"¿Qué técnica eliges?",
  op:[{t:"MARS, porque es un fármaco unido a la albúmina",pts:0,sig:"fin",ef:st=>{st.tec="MARS";st.vpa=600},
    fb:"Tentador pero innecesario: con la unión saturada, la HD de alto flujo depura más y es la preferida (EXTRIP 1D). MARS queda para cuando la HD no sirve o hay falla hepática."},
   {t:"Hemodiálisis intermitente de alto flujo con Qb alto",pts:2,sig:"fin",ef:st=>{st.tec="HDI alto flujo";st.vpa=140;st.nh3=70;st.gcs=11},
    fb:"La técnica preferida. Repite o prolonga hasta mejoría clínica o nivel de 50–100 mg/L, y vigila el rebote."},
   {t:"Hemoadsorción con CytoSorb en línea con la TRRC",pts:0,sig:"fin",ef:st=>{st.tec="CytoSorb + TRRC";st.vpa=750},
    fb:"Sin respaldo para valproato, y la TRRC sola depura menos que la HD intermitente (EXTRIP: alternativa solo si no hay HD)."}]}},
 fin:st=>"Valproato "+st.vpa+" mg/L con "+st.tec+". 'Unido a proteínas' no significa 'necesita MARS': si la unión se satura, la HD de alto flujo es la mejor herramienta.",
 ref:"EXTRIP valproato, Clin Toxicol 2015;53:454 · ADQI–ELSO 2026 (hemoadsorción en intoxicaciones: datos escasos)"},

{id:"otr_c8",titulo:"Paciente con LVAD que necesita TRR",
 intro:'Hombre de 61 años con LVAD de flujo continuo como terapia de destino. LRA por sepsis de la línea motriz: K 6.4, Cr 4.2 mg/dL, +6 kg. INR 2.6 con warfarina.',
 st:{flujo:4.6,pi:4,k:6.4,suc:0,uf:0,acc:"catéter"},inicio:"n1",
 monitor:st=>[["Flujo LVAD",tN(st.flujo,1)+" L/min",st.flujo<3.5?"bad":"ok"],["Índice de pulsatilidad",tN(st.pi,1),st.pi<2.5?"bad":"ok"],["K",tN(st.k,1)+" mmol/L",otrNv(st.k,5.5,6)],
  ["Succión",st.suc?"sí":"no",st.suc?"bad":"ok"],["UF",st.uf?st.uf+" mL/h":"no","ok"],["Acceso",st.acc,"ok"]],
 nodos:{n1:{t:"¿Cómo mides la presión y qué modalidad eliges?",
  op:[{t:"HD de 4 h con UF de 3 L, guiada por la presión automática",pts:0,sig:"n2",ef:st=>{st.k=4.5;st.uf=750},
    fb:"Con flujo continuo el baumanómetro automático no es confiable, y 3 L en 4 h vacían el VI: succión, arritmias y caída del flujo."},
   {t:"PAM por Doppler o línea arterial, y TRRC con UF lenta",pts:2,sig:"n2",ef:st=>{st.k=5.2;st.uf=100},
    fb:"Sin pulso, la PAM se mide con Doppler o línea arterial (meta habitual 70–80, evita > 90). La TRRC evita la hipovolemia brusca que provoca succión."},
   {t:"Diálisis peritoneal aguda para no puncionar con el INR alto",pts:1,sig:"n2",ef:st=>{st.k=5.8;st.uf=60},
    fb:"La DP se ha usado con LVAD y evita accesos, pero con K 6.4 y +6 kg necesitas un control rápido y predecible."}]},
  n2:{t:"Suena la alarma del LVAD: flujo 3.1 L/min, pulsatilidad baja y extrasístoles ventriculares.",pre:st=>{st.flujo=3.1;st.pi=1.8;st.suc=1;try{tMaqSuena("alta")}catch(e){}},
  op:[{t:"Subo las rpm del LVAD para recuperar el flujo",pts:0,sig:"n3",ef:st=>{st.flujo=2.9;st.pi=1.4},
    fb:"Con el VI vacío, más rpm empeora la succión. Primero precarga; cualquier cambio de rpm lo decide el equipo de falla cardiaca."},
   {t:"Detengo la UF, doy un bolo pequeño y pido eco del VD",pts:2,sig:"n3",ef:st=>{st.flujo=4.4;st.pi=3.6;st.suc=0;st.uf=50},
    fb:"Patrón de succión por precarga baja: para la UF, repón con cuidado y busca falla del VD o taponamiento. Reanuda más lento."},
   {t:"Sigo la UF: la congestión es la prioridad del día",pts:0,sig:"n3",ef:st=>{st.flujo=2.6;st.pi=1.2},
    fb:"La succión sostenida causa arritmias ventriculares y hemólisis; la UF se ajusta a la tolerancia del dispositivo."}]},
  n3:{t:"A las 6 semanas no recupera función renal. ¿Qué acceso planeas?",pre:st=>{st.suc=0;st.flujo=Math.max(st.flujo,4.2);st.pi=Math.max(st.pi,3.2)},
  op:[{t:"FAV o diálisis peritoneal, decidido con el equipo del LVAD",pts:2,sig:"fin",ef:st=>{st.acc="FAV / DP"},
    fb:"Ambas evitan catéteres en alguien con línea motriz infectada; la FAV funciona con flujo continuo y la DP es opción si el abdomen lo permite."},
   {t:"Catéter tunelizado yugular permanente, por comodidad",pts:0,sig:"fin",ef:st=>{st.acc="catéter tunelizado"},
    fb:"Suma riesgo de bacteriemia a un paciente con la línea motriz ya infectada; úsalo solo como puente."},
   {t:"Esperar: la función renal siempre regresa con el LVAD",pts:0,sig:"fin",ef:st=>{},
    fb:"Tras 6 semanas en diálisis la recuperación es poco probable; planear el acceso evita meses con catéter."}]}},
 fin:st=>"Flujo LVAD "+tN(st.flujo,1)+" L/min, acceso: "+st.acc+". En LVAD: PAM por Doppler, UF lenta mirando flujo y pulsatilidad, y nada de catéteres permanentes si hay alternativa.",
 ref:"ISHLT MCS Guidelines, J Heart Lung Transplant 2023;42:e1 · RENAL, UF neta (Murugan, JAMA Netw Open 2019)"}];

/* ---------- 4. LÁMINAS ---------- */
// mini circuito en 160×96 (contexto escalado ×2): bolitas que avanzan por un camino
function otrCamino(x,pts,c,cp,f,vel){x.strokeStyle=c;x.lineWidth=2;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();
 const L=trrcLen(pts),sp=7,o=(f*(vel||1.2))%sp;x.fillStyle=cp;for(let d=o;d<L;d+=sp){const p=trrcPt(pts,d);x.fillRect(Math.round(p[0])-1,Math.round(p[1])-1,2,2)}}
const otrE=(o)=>otrBase(Object.assign({vol:"eu",quf:75,qecmo:4},o));
const OTR_L1=[
 {t:"<b>VA</b> drena una vena y regresa a una <b>arteria</b>: sustituye corazón y pulmón. <b>VV</b> drena y regresa a venas: solo oxigena; el corazón del paciente bombea.",
  dib:(x,f)=>{pFondo(x);pTit(x,"VA vs VV",TPAL.txt);[["VA",8,TPAL.rojo,"arteria"],["VV",84,TPAL.morado,"vena"]].forEach(([s,X,c,r])=>{pB(x,X,16,68,62,"#0e1c2c","#2b4a6b");pTxt(x,s,X+20,33,c,8);pTxt(x,"paciente",X+42,60,TPAL.dim,6);
   pB(x,X+46,34,16,24,"#2b4a6b");otrCamino(x,[[X+48,56],[X+10,56],[X+10,40]],"#8a2433","#d07080",f);pB(x,X+5,30,10,10,"#132b40","#9fe8ff");
   otrCamino(x,[[X+10,30],[X+10,24],[X+54,24],[X+54,34]],c,"#ffd0d0",f);pTxt(x,"→ "+r,X+8,69,c,7)})}},
 {t:"El circuito: el <b>drenaje</b> tiene presión negativa (succión), la <b>bomba centrífuga</b> la vuelve positiva y el <b>oxigenador</b> agrega O₂ y quita CO₂ con el gas de barrido.",
  dib:x=>otrEnLamina(x,(c,t)=>otrEcmoDib(c,otrE({conn:"ninguna"}),t))},
 {t:"<b>Opción 1: catéter aparte.</b> La TRRC funciona como en cualquier paciente, sin interferencia de presiones. Cuesta una punción con heparina sistémica.",
  dib:x=>otrEnLamina(x,(c,t)=>otrEcmoDib(c,otrE({conn:"indep"}),t))},
 {t:"<b>Opción 2: integrada post-oxigenador → pre-oxigenador.</b> Lo que venga del filtro (aire, coágulos) cae en el oxigenador. Presiones altas: regulador o límites ajustados.",
  dib:x=>otrEnLamina(x,(c,t)=>otrEcmoDib(c,otrE({conn:"pox_pre",reg:"si"}),t))},
 {t:"<b>Evita</b> regresar al lado negativo (antes de la bomba): puede <b>aspirar aire</b> hacia la bomba y al paciente. Solo sin alternativa, con detector de burbujas.",
  dib:x=>otrEnLamina(x,(c,t)=>otrEcmoDib(c,otrE({conn:"pbo_dren"}),t))},
 {t:"La <b>heparina del ECMO</b> (anti-Xa 0.3–0.7) protege también la TRRC integrada. Quita líquido despacio: el drenaje se vuelve más negativo si vacías al paciente.",
  dib:x=>otrEnLamina(x,(c,t)=>otrEcmoDib(c,otrE({conn:"pox_pre",reg:"si",vol:"hipo",quf:150}),t))}];

function otrAlbumina(x,X,Y,carg){x.fillStyle="#f4f4f4";x.beginPath();x.arc(X,Y,2.5,0,7);x.fill();if(carg){x.fillStyle="#f5d33a";x.fillRect(X-1,Y-1,2,2)}}
const OTR_L2=[
 {t:"<b>MARS</b>: la sangre pasa por una membrana que la albúmina no cruza. Del otro lado circula <b>albúmina al 20 %</b> (600 mL) que 'jala' las toxinas unidas a proteína.",
  dib:(x,f)=>{pFondo(x);pTit(x,"MARS · LADO SANGRE",TPAL.txt);pB(x,20,30,120,30,"#132b40","#2b4a6b");pB(x,20,44,120,2,"#9fe8ff");
   for(let i=0;i<6;i++){const p=(f*1.3+i*20)%120;pB(x,20+p,34,3,3,"#c42a2c");const q=(f*1.3+i*20+10)%120;otrAlbumina(x,140-q,53,(q/120)>.3)}
   pTxt(x,"sangre →",24,22,TPAL.rojo,7);pTxt(x,"← albúmina 20 %",80,64,TPAL.blanco,7);pTxt(x,"toxinas pasan a la albúmina",22,76,TPAL.amar,7)}},
 {t:"La albúmina cargada pasa por un <b>dializador</b> (se van amonio y urea al dializante) y luego por <b>carbón activado</b> y <b>resina</b>, que le quitan las toxinas.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CIRCUITO DE ALBÚMINA",TPAL.txt);const pts=[[20,70],[20,20],[140,20],[140,70],[20,70]];otrCamino(x,pts,"#5f7d99","#f4f4f4",f,1.5);
   pB(x,32,14,24,12,"#0e1c2c",TPAL.verde);pTxt(x,"DIAL",36,17,TPAL.verde,7);pB(x,72,14,24,12,"#0e1c2c",TPAL.gris);pTxt(x,"CARB",75,17,TPAL.gris,7);
   pB(x,110,14,24,12,"#0e1c2c",TPAL.naranja);pTxt(x,"RES",115,17,TPAL.naranja,7);pB(x,60,62,40,14,"#132b40",TPAL.rojo);pTxt(x,"MARSflux",62,66,TPAL.rojo,7);
   pTxt(x,"albúmina regenerada ↺",40,40,TPAL.blanco,7)}},
 {t:"<b>Prometheus (FPSA)</b>: la membrana sí deja pasar la albúmina del paciente (corte ≈ 250 kDa), que se limpia directamente en dos columnas antes de una hemodiálisis.",
  dib:(x,f)=>{pFondo(x);pTit(x,"PROMETHEUS",TPAL.txt);pB(x,16,26,40,40,"#132b40","#2b4a6b");pTxt(x,"FPSA",26,42,TPAL.txt,7);
   pB(x,70,22,18,20,"#0e1c2c",TPAL.gris);pB(x,70,50,18,20,"#0e1c2c",TPAL.naranja);pB(x,110,30,30,30,"#132b40",TPAL.azul);pTxt(x,"HD",118,42,TPAL.azul,7);
   otrCamino(x,[[56,40],[64,40],[64,32],[70,32]],"#c9d6e3","#f4f4f4",f);otrCamino(x,[[88,32],[96,32],[96,60],[88,60]],"#c9d6e3","#f4f4f4",f);pTxt(x,"plasma con albúmina",18,72,TPAL.blanco,7)}},
 {t:"<b>Evidencia</b>: bajan bilirrubina y amonio y mejora la encefalopatía, pero RELIEF, FULMAR y HELIOS <b>no</b> mostraron más supervivencia. Hoy el recambio plasmático tiene mejor respaldo.",
  dib:(x,f)=>trrcLista(x,f,"QUÉ DICEN LOS ENSAYOS",["RELIEF (MARS, ACLF): neutro","FULMAR (MARS, FHA): neutro","HELIOS (Prometheus): neutro","Larsen (recambio, FHA): benéfico","APACHE (recambio, ACLF): +"],TPAL.amar)}];

const OTR_L3=[
 {t:"<b>Adsorción</b>: la sangre atraviesa una columna con superficie enorme que 'pega' moléculas. Quita lo que se adhiere, no lo que filtra la membrana.",
  dib:(x,f)=>{pFondo(x);pTit(x,"COLUMNA DE ADSORCIÓN",TPAL.txt);pB(x,60,14,40,70,"#132b40","#2b4a6b");
   for(let i=0;i<24;i++){x.fillStyle="#6f8aa3";x.beginPath();x.arc(66+(i%5)*7,20+Math.floor(i/5)*12,3,0,7);x.fill()}
   for(let i=0;i<8;i++){const y=(f*1.5+i*10)%80,cap=y>30&&i%2===0;pB(x,cap?66+(i%5)*7:64+i*4,cap?20+Math.floor(i/2)*12:14+y,3,3,cap?"#f08a24":"#f5d33a")}
   pTxt(x,"entra",20,16,TPAL.rojo,7);pTxt(x,"sale limpia",108,76,TPAL.azul,7)}},
 {t:"Cada columna atrapa algo distinto: <b>CytoSorb</b> moléculas medianas (citocinas, mioglobina, fármacos); <b>polimixina B</b> endotoxina; <b>Seraph</b> patógenos; <b>oXiris</b> es un filtro de TRRC que además adsorbe.",
  dib:(x,f)=>{pFondo(x);pTit(x,"¿QUÉ ATRAPA?",TPAL.txt);[["CytoSorb","5–60 kDa",TPAL.naranja],["Polimixina B","endotoxina",TPAL.verde],["Seraph 100","bacterias/virus",TPAL.morado],["oXiris","endotoxina + TRRC",TPAL.azul]].forEach((r,i)=>{
   const on=Math.floor(f/14)%4===i;pB(x,8,16+i*18,144,14,on?"#17283a":"#0e1c2c",r[2]);pTxt(x,r[0],12,19+i*18,r[2],8);pTxt(x,r[1],80,20+i*18,TPAL.dim,7)})}},
 {t:"La columna <b>se satura</b> en horas y también atrapa <b>antibióticos</b>. Sin plan de cambio ni ajuste de dosis, puedes quitar más fármaco que citocina.",
  dib:(x,f)=>{pFondo(x);pTit(x,"SATURACIÓN",TPAL.txt);const s2=Math.min(1,(f%120)/90);
   pPanel(x,12,16,26,56,"#2a3a4a");for(let r=0;r<10;r++)for(let c=0;c<4;c++){const lleno=(r/10)<s2;pC(x,18+c*5,22+r*5,2,lleno?((r+c)%3?TPAL.naranja:"#7fb2ff"):"#4a5a6a")}pTxt(x,"columna",25,74,TPAL.dim,5,{al:"c"});
   pMed(x,48,20,104,10,s2,s2>.8?TPAL.bad:TPAL.naranja);pTxt(x,Math.round(s2*100)+" % saturada",100,22,TPAL.txt,5,{al:"c"});
   pDato(x,48,36,50,"citocinas",s2>.8?"ya no":"se pegan",s2>.8?TPAL.bad:TPAL.ok);pDato(x,102,36,50,"antibiótico","también",TPAL.warn);
   pReloj(x,56,66,(f/10|0)%12);pTxt(x,"máx. 24 h por cartucho",66,63,"#a8c4dc",5);pRot(x,"cambia el cartucho y ajusta dosis")}},
 {t:"<b>Quizá</b>: polimixina B con EAA 0.60–0.89 y MODS alto (Tigris; SSC 2026 aún en contra); retiro de ticagrelor en cirugía urgente. <b>No</b>: sepsis 'de rutina' o fuente sin controlar.",
  dib:(x,f)=>trrcLista(x,f,"DECISIÓN",["fuente y antibiótico primero","perfil definido (EAA, fármaco)","objetivo medible","plan de cambio y dosis","suspende si no cambia"],TPAL.ok)}];

const OTR_L4=[
 {t:"<b>Aquaféresis</b>: ultrafiltración aislada de bajo flujo (Qb 10–40 mL/min) por venas periféricas. Quita agua y sodio isotónico, sin dializante ni reposición.",
  dib:(x,f)=>{pFondo(x);pTit(x,"AQUAFÉRESIS",TPAL.txt);pB(x,120,26,30,50,"#132b40","#2b4a6b");pTxt(x,"brazo",124,30,TPAL.txt,7);
   otrCamino(x,[[124,50],[80,50],[80,36]],TPAL.rojo,"#ffb3b3",f,.7);pB(x,74,22,12,14,"#132b40",TPAL.rojo);otrCamino(x,[[80,22],[80,14],[100,14],[100,62],[124,62]],TPAL.azul,"#bcd8f0",f,.7);
   otrCamino(x,[[74,29],[50,29],[50,48]],TPAL.amar,"#fff4a8",f,.4);pB(x,42,48,16,22,"#0e1c2c",TPAL.amar);pTxt(x,"UF",45,58,TPAL.amar,7)}},
 {t:"El agua sale del <b>plasma</b>; el intersticio la repone (<b>rellenado</b>). Si quitas más rápido de lo que se rellena, sube el hematocrito y cae la presión.",
  dib:(x,f)=>{pFondo(x);pTit(x,"RELLENADO PLASMÁTICO",TPAL.txt);pB(x,10,24,60,46,"#0e2a3a","#2b4a6b");pTxt(x,"intersticio",14,27,"#9fe8ff",7);
   pB(x,90,24,60,46,"#2a0e14","#5a1a22");pTxt(x,"plasma",96,27,"#ffb3b3",7);for(let i=0;i<3;i++){const p=(f*1.2+i*15)%30;pB(x,70+p*.6,40+i*8,3,2,"#9fe8ff")}
   const h=33+Math.min(8,Math.floor(f/12));pTxt(x,"Hto "+h+" %",104,58,h>37?TPAL.bad:TPAL.txt,8)}},
 {t:"<b>Ensayos</b>: UNLOAD (más peso perdido, menos reingresos), CARRESS-HF (en cardiorrenal, peor creatinina y más eventos), AVOID-HF (UF ajustable, detenido antes, sin diferencia clara).",
  dib:(x,f)=>trrcLista(x,f,"ENSAYOS",["UNLOAD 2007: favorable","CARRESS-HF 2012: desfavorable","AVOID-HF 2016: incierto","ESC: UF IIb en refractario"],TPAL.amar)},
 {t:"Usa la UF como <b>rescate</b> tras diuréticos escalonados guiados por natriuresis. Ajusta la velocidad a presión, hematocrito y creatinina; no a los kilos que faltan.",
  dib:(x,f)=>{pFondo(x);pTit(x,"UF AJUSTABLE",TPAL.txt);const g=pGraf(x,4,14,100,58,{ylab:"mL/h",xlab:"horas"});const n=1+Math.floor(f/3)%29,P=[];
   for(let i=0;i<n;i++){const v=150+60*Math.sin(i/4)-(i>18?50:0);P.push([g.X(i/28),g.Y(v/260)])}pPoli(x,P,TPAL.amar,2);if(P.length){const q=P[P.length-1];pBola(x,q[0],q[1],2,"#ffffff")}
   const i=n-1,pa=i>18?"baja":"ok";pDato(x,108,14,48,"presión",i>18?"cae":"estable",i>18?TPAL.bad:TPAL.ok);pDato(x,108,38,48,"Hto",i>18?"↑ 38 %":"33 %",i>18?TPAL.warn:TPAL.txt);pDato(x,108,62,48,"creatinina",i>18?"↑":"=",i>18?TPAL.warn:TPAL.txt);
   pTxt(x,"ajusta a la tolerancia",54,76,"#a8c4dc",5,{al:"c"});pRot(x,i>18?"cae la presión: baja la UF":"no persigas los kilos")}}];

/* fichas de guardia (láminas de lista) */
const OTR_F1=[
 {t:"<b>Falla hepática aguda</b>: amonio > 150 µmol/L sostenido o edema cerebral → TRRC temprana (no intermitente), dosis alta y Na 145–150. Refiere temprano a trasplante.",
  dib:(x,f)=>trrcLista(x,f,"FHA: RIÑÓN Y CEREBRO",["King's College al ingreso y c/12h","TRRC si amonio > 150","Na 145–150 (salina hipertónica)","edema: no HD intermitente","normotermia, cabecera 30°"],TPAL.ok)},
 {t:"<b>Recambio plasmático de alto volumen</b> (15 % del peso ideal/día × 3) es el único soporte con beneficio en supervivencia sin trasplante en FHA. En ACLF, APACHE (2026) sugiere beneficio; falta el artículo completo.",
  dib:(x,f)=>trrcLista(x,f,"PUENTE AL TRASPLANTE",["recambio alto volumen (Larsen)","MARS/Prometheus: sin beneficio","TRRC para amonio y líquidos","calcio iónico cada hora"],TPAL.amar)},
 {t:"<b>SHR-AKI (ADQI-ICA 2024)</b>: cirrosis con ascitis, LRA KDIGO o diuresis ≤ 0.5 mL/kg/h por 6 h, sin mejoría 24 h tras volumen (si estaba indicado) y sin otra causa evidente.",
  dib:(x,f)=>trrcLista(x,f,"SHR-AKI 2024",["cirrosis con ascitis","LRA por Cr o diuresis","sin mejoría 24 h tras volumen","sin otra causa clara","ya no se exigen 48 h de albúmina"],TPAL.azul)},
 {t:"<b>Tratamiento</b>: terlipresina 2–12 mg/día en infusión (o 1–2 mg c/6 h) + albúmina 20–40 g/día. Sube cada 24–48 h si la Cr no baja ≥ 25 %. Suspende con edema pulmonar o isquemia.",
  dib:(x,f)=>trrcLista(x,f,"TERLIPRESINA",["infusión: menos efectos adversos","↑ c/24–48 h si Cr no baja 25 %","SpO₂ y volumen cada turno","alto: dosis máx. 48 h sin efecto","máximo 14 días"],TPAL.morado)},
 {t:"<b>TRR en cirrosis</b>: individualiza; en el candidato a trasplante es puente. En quien no es candidato, habla de metas: la supervivencia sin trasplante es muy baja.",
  dib:(x,f)=>trrcLista(x,f,"¿TRR EN CIRROSIS?",["candidato: puente al trasplante","no candidato: metas de cuidado","TRRC si inestable o con EH","citrato: Ca total/iónico ≤ 2.5","MELD alto: mal pronóstico"],TPAL.warn)}];
const OTR_F2=[
 {t:"<b>SCUF</b>: solo ultrafiltración por TRRC, sin depuración. Útil en sobrecarga con electrolitos aceptables. En IC, primero diuréticos escalonados guiados por natriuresis.",
  dib:(x,f)=>trrcLista(x,f,"SCUF Y CARDIORRENAL",["NaU 2 h < 50–70: mala respuesta","duplica asa + bloqueo secuencial","UF ajustable si refractario","Hto y Cr para ajustar la UF"],TPAL.ok)},
 {t:"<b>LVAD</b>: PAM por Doppler (meta 70–80, evita > 90), UF lenta mirando flujo y pulsatilidad (succión = falta de precarga). Ya anticoagulado con warfarina; evita catéteres permanentes.",
  dib:(x,f)=>trrcLista(x,f,"TRR CON LVAD",["PAM por Doppler o línea arterial","TRRC si inestable","succión: para la UF y repón","FAV o DP para crónico","decide con el equipo de falla"],TPAL.azul)},
 {t:"<b>ECCO₂R</b> acoplado a TRRC: un pulmón de membrana en el circuito de bajo flujo quita parte del CO₂. REST (2021): sin beneficio en mortalidad y más sangrado.",
  dib:(x,f)=>trrcLista(x,f,"ECCO₂R + TRRC",["quita CO₂, no oxigena","REST 2021: neutro, más sangrado","solo en protocolo o ensayo","anticoagula el circuito"],TPAL.morado)},
 {t:"<b>Temperatura</b>: la TRRC enfría (pierde calor y oculta la fiebre). Puede ayudar a recalentar en hipotermia si no hay ECMO VA, que es lo indicado en paro hipotérmico.",
  dib:(x,f)=>trrcLista(x,f,"TEMPERATURA",["calentador siempre encendido","la TRRC oculta la fiebre","hipotermia con paro: ECMO VA","TRRC/HD: opción para recalentar"],TPAL.warn)},
 {t:"<b>Aféresis especiales</b> (ASFA 2023): LDL-aféresis en HF homocigota (cat. I); leucocitaféresis en hiperleucocitosis (evidencia baja); fotoféresis en EICH (II), linfoma cutáneo eritrodérmico (I) y rechazo (II).",
  dib:(x,f)=>trrcLista(x,f,"AFÉRESIS ESPECIALES",["LDL-aféresis: HF homocigota (I)","leucoaféresis: sin retrasar QT","fotoféresis: LCCT (I), EICH (II)","inmunoadsorción: ABOi, rechazo","pediatría: centro especializado"],TPAL.amar)}];

/* ---------- registro ---------- */
taller({id:"otras",icon:"🫁",titulo:"Otras terapias extracorpóreas",
 desc:"ECMO + TRRC, hígado (MARS, recambio, SHR), hemoadsorción, aquaféresis y LVAD.",grupo:"2 · Terapias extracorpóreas",orden:80,
 abrir:back=>tMenu("🫁 OTRAS TERAPIAS",
  'Para la guardia en terapia intensiva y para estudiar terapias menos usadas. La evidencia de muchas es <b>limitada</b>: aquí verás qué sirve, qué no y por qué. Pantallas estilo monitor, sin marcas.',
  [{icon:"🖥️",t:"Simulador ECMO + TRRC",d:"Dónde conectar la TRRC y qué presiones verá la máquina.",fn:b=>tCalc(OTR_SIM,b)},
   {icon:"🧮",t:"Calculadoras",d:"Dosis en ECMO, heparina/anti-Xa, MARS, recambio de alto volumen, aquaféresis, MELD y King's College.",fn:b=>tMenu("🧮 Calculadoras","",
    [{icon:"📐",t:"Dosis de TRRC en ECMO",fn:c=>tCalc(OTR_DOSIS,c)},
     {icon:"💉",t:"Heparina y anti-Xa en ECMO",fn:c=>tCalc(OTR_HEP,c)},
     {icon:"🟡",t:"MARS: albúmina y tiempos",fn:c=>tCalc(OTR_MARS,c)},
     {icon:"🔁",t:"Recambio de alto volumen (FHA)",fn:c=>tCalc(OTR_HVP,c)},
     {icon:"💧",t:"Aquaféresis: balance y rellenado",fn:c=>tCalc(OTR_AQUA,c)},
     {icon:"📊",t:"MELD, MELD-Na y MELD 3.0",fn:c=>tCalc(OTR_MELD,c)},
     {icon:"👑",t:"Criterios del King's College",fn:c=>tCalc(OTR_KCC,c)},
     {icon:"🧲",t:"¿Hemoadsorción? Guía rápida",fn:c=>tCalc(OTR_ADS,c)}],b)},
   {icon:"🩺",t:"Casos",d:"8 casos: ECMO, alarmas, hígado, sepsis, IC, intoxicación y LVAD.",fn:b=>tCasos("Casos: otras terapias",OTR_CASOS,b)},
   {icon:"📖",t:"Láminas",d:"Circuito de ECMO, MARS, adsorción y aquaféresis.",fn:b=>tMenu("📖 Láminas","",
    [{icon:"🫁",t:"ECMO y dónde conectar la TRRC",fn:c=>tLamina("ECMO + TRRC",OTR_L1,c)},
     {icon:"🟡",t:"MARS: diálisis con albúmina",fn:c=>tLamina("MARS y Prometheus",OTR_L2,c)},
     {icon:"🧲",t:"Adsorción en columnas",fn:c=>tLamina("Adsorción",OTR_L3,c)},
     {icon:"💧",t:"Aquaféresis",fn:c=>tLamina("Aquaféresis",OTR_L4,c)}],b)},
   {icon:"📋",t:"Fichas de guardia",d:"Hígado y riñón; SCUF, LVAD, ECCO₂R, temperatura y aféresis especiales.",fn:b=>tMenu("📋 Fichas de guardia","",
    [{icon:"🍂",t:"Hígado: FHA, SHR-AKI y puente",fn:c=>tLamina("Hígado y riñón",OTR_F1,c)},
     {icon:"🫀",t:"SCUF, LVAD, ECCO₂R y más",fn:c=>tLamina("Otras situaciones",OTR_F2,c)}],b)}],back)});
