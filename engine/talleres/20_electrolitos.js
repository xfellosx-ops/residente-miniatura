/* ================= 💧 TALLER: AGUA Y ELECTROLITOS =================
   Herramienta de guardia + estudio para el Consejo. Ver engine/talleres/LEEME.md.
   Referencias: Comprehensive Clinical Nephrology 7.ª ed. (2023); guía europea de hiponatremia 2014
   (Spasovski, Eur J Endocrinol 2014;170:G1 — parteaguas); Adrogué, Tucker, Madias. JAMA 2022;328:280
   (doi:10.1001/jama.2022.11176); SALSA, JAMA Intern Med 2021;181:81 (doi:10.1001/jamainternmed.2020.5519);
   Seethapathy, NEJM Evid 2023;2(10):EVIDoa2300107 (doi:10.1056/EVIDoa2300107);
   KDIGO Controversies potasio, Kidney Int 2020;97:42 (doi:10.1016/j.kint.2019.09.018);
   UK Kidney Association, hiperpotasemia aguda en adultos (2023, revisión 2026);
   Endocrine Society, hipercalcemia maligna, J Clin Endocrinol Metab 2023;108:507 (doi:10.1210/clinem/dgac621);
   ASPEN realimentación, Nutr Clin Pract 2020;35:178 (doi:10.1002/ncp.10474). */

/* ---------- utilidades propias del taller ---------- */
const EACT=(peso,f)=>(+peso||0)*(+f||0.6);                     // agua corporal total (L)
const ESOL={ss09:{n:"SS 0.9 %",na:154,k:0},ss3:{n:"Salina 3 %",na:513,k:0},hart:{n:"Hartmann",na:130,k:4},
 d5:{n:"Glucosado 5 %",na:0,k:0},ss045:{n:"NaCl 0.45 %",na:77,k:0},ss045d5:{n:"0.45 % en glucosado",na:77,k:0}};
/* Adrogué-Madias: ΔNa por litro infundido */
const EAM=(na,k,pna,act)=>((+na||0)+(+k||0)-(+pna||0))/((+act||1)+1);
/* Barsoum-Levine (balance de tonicidad): Na resultante tras entradas y salidas */
function EBAL(act,na0,vin,naIn,vout,naOut){const A=+act||1;const num=A*na0+vin*naIn-vout*naOut;const den=A+vin-vout;
 return den>0.1?num/den:NaN}

/* ---------- dibujo: silueta y gotas pixeladas ---------- */
function eCuerpo(x,X,Y,c){tBox(x,X+4,Y,8,8,c);tBox(x,X+2,Y+9,12,18,c);tBox(x,X,Y+11,2,10,c);tBox(x,X+14,Y+11,2,10,c);
 tBox(x,X+3,Y+28,4,12,c);tBox(x,X+9,Y+28,4,12,c)}
function eGota(x,X,Y,c){x.fillStyle=c;x.fillRect(X+1,Y,2,1);x.fillRect(X,Y+1,4,3);x.fillRect(X+1,Y+4,2,1)}

taller({id:"electrolitos",icon:"💧",titulo:"Agua y electrolitos",
 desc:"Na, K, Ca/P/Mg: calculadoras de guardia, 11 casos y láminas.",grupo:"1 · Para el Consejo",orden:20,
 abrir:back=>tMenu("💧 AGUA Y ELECTROLITOS",
  "Calculadoras listas para la guardia y casos donde tus decisiones mueven el sodio de verdad. Empieza por «Sodio».",[
  {icon:"🧂",t:"Sodio y agua",d:"ACT, Adrogué-Madias, plan hora por hora, CH2O, SIADH",fn:b=>eNaMenu(b)},
  {icon:"🍌",t:"Potasio",d:"TTKG, déficit, hiperpotasemia escalonada",fn:b=>eKMenu(b)},
  {icon:"🦴",t:"Ca · P · Mg",d:"Calcio corregido, FEMg, TmP/GFR, reposición",fn:b=>eCaMenu(b)},
  {icon:"🩺",t:"Casos (11)",d:"Tus decisiones cambian al paciente; se puede sobrecorregir",fn:b=>tCasos("AGUA Y ELECTROLITOS",ECASOS,b)},
  {icon:"📖",t:"Láminas (5)",d:"Tonicidad, 3 %, ADH y acuaporina 2, K transcelular",fn:b=>eLamMenu(b)}],back)});

/* ================= SODIO ================= */
function eNaMenu(back){tMenu("🧂 SODIO Y AGUA","El sodio plasmático mide agua, no sal. Piensa siempre en entradas y salidas de agua libre de electrolitos.",[
 {icon:"💧",t:"Agua corporal y déficit",d:"ACT por sexo/edad; déficit de agua libre",fn:b=>tCalc(ECALC_ACT,b)},
 {icon:"🧮",t:"Adrogué-Madias",d:"ΔNa por litro de cada solución (con K agregado)",fn:b=>tCalc(ECALC_AM,b)},
 {icon:"⏱️",t:"Plan hora por hora",d:"Na proyectado contra el límite seguro (gráfica)",fn:b=>tCalc(ECALC_PLAN,b)},
 {icon:"🍬",t:"Na corregido y osmolalidad",d:"Factor 1.6 y 2.4; osm calculada, efectiva y brecha",fn:b=>tCalc(ECALC_OSM,b)},
 {icon:"🚰",t:"Depuración de agua libre",d:"CH2O y CeH2O con interpretación",fn:b=>tCalc(ECALC_CH2O,b)},
 {icon:"⚖️",t:"Balance de tonicidad",d:"Barsoum-Levine: entradas y salidas en 24 h",fn:b=>tCalc(ECALC_BAL,b)},
 {icon:"🧠",t:"SIADH y tratamiento crónico",d:"Criterios, Furst, urea oral, furosemida + sal",fn:b=>tCalc(ECALC_SIADH,b)},
 {icon:"🛟",t:"Rescate de sobrecorrección",d:"D5 ± desmopresina: reactiva, proactiva y clamp",fn:b=>eRescate(b)}],back)}

const ECALC_ACT={id:"act",titulo:"Agua corporal y déficit",
 intro:"ACT = peso × factor. Factor: varón joven 0.6, varón ≥65 0.5, mujer joven 0.5, mujer ≥65 0.45, niño 0.6. En obesidad y desnutrición la ACT real es menor.",
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70},
  {k:"f",lab:"Sexo y edad",v:0.6,opts:[[0.6,"Varón <65 (0.6)"],[0.5,"Varón ≥65 (0.5)"],[0.5,"Mujer <65 (0.5)"],[0.45,"Mujer ≥65 (0.45)"],[0.6,"Niño (0.6)"]]},
  {k:"na",lab:"Na plasmático",u:"mEq/L",v:160},{k:"meta",lab:"Na deseado",u:"mEq/L",v:140}],
 calc:v=>{const act=EACT(v.peso,v.f),def=act*((v.na/(v.meta||140))-1);const dia=def*1000/24;
  return[{lab:"Agua corporal total",val:act,u:"L",d:1,nivel:"ok"},
   {lab:"Déficit de agua libre",val:def,u:"L",d:2,nivel:def>0?"warn":"",nota:def>0?"Más las pérdidas insensibles (~800–1000 mL/d) y las que siga teniendo":"No hay déficit: revisa el diagnóstico"},
   {lab:"Reposición en 24 h",val:dia,u:"mL/h",d:0,nota:"El déficit se repone en 24–48 h; en hipernatremia crónica baja el Na ≤10–12 mEq/L al día"},
   {lab:"Si corrigieras en 48 h",val:def*1000/48,u:"mL/h",d:0}]},
 formula:"ACT = peso × factor<br>Déficit de agua = ACT × (Na actual / Na deseado − 1)<br>Suma pérdidas insensibles y urinarias concurrentes; vuelve a medir el Na cada 4–6 h.",
 ref:"Comprehensive Clinical Nephrology 7.ª ed., cap. 8; Adrogué/Madias, JAMA 2022"};

const ECALC_AM={id:"am",titulo:"Adrogué-Madias",
 intro:"Cambio esperado del Na plasmático por cada litro de solución infundida. Es una estimación: no incluye la orina ni las pérdidas; mide el Na cada 2–4 h.",
 campos:[{k:"na",lab:"Na plasmático",u:"mEq/L",v:118},{k:"peso",lab:"Peso",u:"kg",v:70},
  {k:"f",lab:"Factor de ACT",v:0.6,opts:[[0.6,"Varón <65 (0.6)"],[0.5,"Varón ≥65 / mujer <65 (0.5)"],[0.45,"Mujer ≥65 (0.45)"]]},
  {k:"sol",lab:"Solución",v:"ss3",opts:[["ss3","Salina 3 % (513)"],["ss09","SS 0.9 % (154)"],["hart","Hartmann (130 + K 4)"],["ss045","NaCl 0.45 % (77)"],["d5","Glucosado 5 % (0)"]]},
  {k:"kadd",lab:"K agregado al litro",u:"mEq/L",v:0},{k:"vol",lab:"Volumen a pasar",u:"mL",v:1000}],
 calc:v=>{const act=EACT(v.peso,v.f),S=ESOL[v.sol]||ESOL.ss09;const d=EAM(S.na,(S.k||0)+(+v.kadd||0),v.na,act);
  const dv=d*(v.vol/1000);const lit68=d?6/d:NaN;
  return[{lab:"ΔNa por litro de "+S.n,val:d,u:"mEq/L",d:2,nivel:Math.abs(d)>8?"warn":"ok"},
   {lab:"ΔNa con "+tN(v.vol,0)+" mL",val:dv,u:"mEq/L",d:2,nivel:Math.abs(dv)>8?"bad":"ok",nota:Math.abs(dv)>8?"Supera el tope diario de 8–10 mEq/L":"Dentro del tope diario"},
   {lab:"Na resultante",val:(+v.na||0)+dv,u:"mEq/L",d:1},
   {lab:"Litros para subir 6 mEq/L",val:lit68,u:"L",d:2,nota:"El K cuenta igual que el Na: 40 mEq de K por litro suben el Na como 40 mEq de Na"}]},
 formula:"ΔNa por litro = (Na<sub>infundido</sub> + K<sub>infundido</sub> − Na<sub>plasmático</sub>) / (ACT + 1)<br>"+
  "Na de las soluciones (mEq/L): salina 3 % 513 · SS 0.9 % 154 · Hartmann 130 (+K 4) · NaCl 0.45 % 77 · glucosado 5 % 0.<br>"+
  "<b>Bolo rápido alterno:</b> 100–150 mL de 3 % en 10–20 min sube el Na ~2 mEq/L (repetible hasta 3 veces en urgencia neurológica).",
 ref:"Adrogué & Madias, N Engl J Med 2000 (fórmula clásica); revisión JAMA 2022;328:280; guía europea 2014"};

const ECALC_PLAN={id:"plan",titulo:"Plan hora por hora",
 intro:"Proyecta el Na con tu infusión y la diuresis real (balance de tonicidad). La línea amarilla es tu límite seguro de 24 h.",
 campos:[{k:"na",lab:"Na inicial",u:"mEq/L",v:112},{k:"peso",lab:"Peso",u:"kg",v:60},
  {k:"f",lab:"Factor de ACT",v:0.5,opts:[[0.6,"Varón <65 (0.6)"],[0.5,"0.5"],[0.45,"Mujer ≥65 (0.45)"]]},
  {k:"sol",lab:"Solución",v:"ss3",opts:[["ss3","Salina 3 %"],["ss09","SS 0.9 %"],["ss045","NaCl 0.45 %"],["d5","Glucosado 5 %"]]},
  {k:"ml",lab:"Infusión",u:"mL/h",v:30},{k:"uv",lab:"Diuresis",u:"mL/h",v:80},
  {k:"unak",lab:"(Na+K) urinarios",u:"mEq/L",v:60},
  {k:"lim",lab:"Límite en 24 h",v:8,opts:[[8,"8 mEq/L (habitual)"],[6,"6 mEq/L (prudente)"],[4,"4 mEq/L (alto riesgo)"],[10,"10 mEq/L (tope duro)"]]},
  {k:"h",lab:"Horas a proyectar",u:"h",v:24}],
 calc:v=>{const act=EACT(v.peso,v.f),S=ESOL[v.sol]||ESOL.ss3,H=tCl(+v.h||24,1,48);
  const naT=t=>EBAL(act,+v.na||0,(v.ml/1000)*t,S.na+(S.k||0),(v.uv/1000)*t,+v.unak||0);
  const n6=naT(6),nH=naT(H),d24=naT(24)-v.na;const lim=+v.lim||8;
  const hCruce=(()=>{for(let t=1;t<=48;t++)if(naT(t)-v.na>lim)return t;return null})();
  return[{lab:"Na a las 6 h",val:n6,u:"mEq/L",d:1},
   {lab:"Na a las "+tN(H,0)+" h",val:nH,u:"mEq/L",d:1},
   {lab:"ΔNa proyectado en 24 h",val:d24,u:"mEq/L",d:1,nivel:d24>lim?"bad":(d24<4?"warn":"ok"),
    nota:d24>lim?"Sobrepasa tu límite: baja la infusión o repón agua":(d24<4?"Puede quedarse corto en el paciente sintomático":"Dentro del límite elegido")},
   {lab:"Hora en que cruza el límite",val:hCruce?hCruce+" h":"no cruza",nivel:hCruce?"warn":"ok",
    nota:"Ojo con la diuresis acuosa: si el estímulo de ADH desaparece, el Na sube solo mucho más rápido que esta curva"},
   {lab:"Balance de agua",val:(v.ml-v.uv)*24/1000,u:"L/24 h",d:2}]},
 pantalla:(x,v,R)=>{const act=EACT(v.peso,v.f),S=ESOL[v.sol]||ESOL.ss3,lim=+v.lim||8,na0=+v.na||0;
  x.fillStyle=TPAL.scr;x.fillRect(0,0,320,192);
  const X0=34,Y0=22,W=272,H=142,hmax=24;
  const nav=t=>EBAL(act,na0,(v.ml/1000)*t,S.na+(S.k||0),(v.uv/1000)*t,+v.unak||0);
  let lo=na0-1,hi=Math.max(na0+lim+2,nav(hmax)+1);if(!isFinite(hi))hi=na0+12;if(hi-lo<6)hi=lo+6;
  const px=t=>X0+W*t/hmax,py=n=>Y0+H-H*((n-lo)/(hi-lo));
  tBox(x,X0,Y0,W,H,"#071a2a","#23405c");
  x.strokeStyle="#15314a";for(let t=4;t<hmax;t+=4){x.beginPath();x.moveTo(px(t),Y0);x.lineTo(px(t),Y0+H);x.stroke()}
  // límite seguro
  x.strokeStyle=TPAL.warn;x.setLineDash([4,3]);x.beginPath();x.moveTo(px(0),py(na0+lim));x.lineTo(px(hmax),py(na0+lim));x.stroke();x.setLineDash([]);
  // curva proyectada
  x.strokeStyle=TPAL.ok;x.lineWidth=2;x.beginPath();
  for(let t=0;t<=hmax;t++){const n=nav(t);if(!isFinite(n))break;const Y=tCl(py(n),Y0,Y0+H);t?x.lineTo(px(t),Y):x.moveTo(px(t),Y)}
  x.stroke();x.lineWidth=1;
  tTxt(x,"Na PROYECTADO vs LIMITE",X0,8,TPAL.txt,10);
  tTxt(x,tN(hi,0),4,Y0-2,TPAL.dim,9);tTxt(x,tN(lo,0),4,Y0+H-8,TPAL.dim,9);
  tTxt(x,"0 h",X0,Y0+H+4,TPAL.dim,9);tTxt(x,"12 h",px(12)-8,Y0+H+4,TPAL.dim,9);tTxt(x,"24 h",px(24)-16,Y0+H+4,TPAL.dim,9);
  tTxt(x,"limite +"+tN(lim,0),px(hmax)-62,py(na0+lim)-10,TPAL.warn,9);
  const fin=nav(24);if(isFinite(fin)){const Yf=tCl(py(tCl(fin,lo,hi))+4,Y0+2,Y0+H-12);
   tTxt(x,"24 h: "+tN(fin,1),px(hmax)-96,Yf,fin-na0>lim?TPAL.bad:TPAL.ok,10)}},
 formula:"Na(t) = [ACT·Na₀ + V<sub>inf</sub>·(Na+K)<sub>inf</sub> − V<sub>orina</sub>·(Na+K)<sub>orina</sub>] / (ACT + V<sub>inf</sub> − V<sub>orina</sub>)<br>"+
  "Es Adrogué-Madias con la orina incluida (balance de tonicidad de Barsoum-Levine). Vuelve a medir el Na cada 2–4 h: la fórmula no sabe cuándo se apaga la ADH.",
 ref:"Barsoum & Levine, Nephrol Dial Transplant 2002; guía europea de hiponatremia 2014; JAMA 2022;328:280"};

const ECALC_OSM={id:"osm",titulo:"Na corregido y osmolalidad",
 intro:"Con hiperglucemia el Na medido está diluido: corrígelo antes de llamarle hiponatremia verdadera.",
 campos:[{k:"na",lab:"Na medido",u:"mEq/L",v:128},{k:"glu",lab:"Glucosa",u:"mg/dL",v:600},
  {k:"bun",lab:"BUN",u:"mg/dL",v:18},{k:"osmM",lab:"Osm medida",u:"mOsm/kg",v:0},
  {k:"etoh",lab:"Etanol",u:"mg/dL",v:0}],
 calc:v=>{const ex=((+v.glu||0)-100)/100;const c16=(+v.na||0)+1.6*ex,c24=(+v.na||0)+2.4*ex;
  const osm=2*(+v.na||0)+(+v.glu||0)/18+(+v.bun||0)/2.8+(+v.etoh||0)/3.7;
  const ef=2*(+v.na||0)+(+v.glu||0)/18;const br=(+v.osmM||0)>0?(+v.osmM-osm):null;
  return[{lab:"Na corregido (factor 1.6)",val:c16,u:"mEq/L",d:1},
   {lab:"Na corregido (factor 2.4)",val:c24,u:"mEq/L",d:1,nivel:c24>=135?"ok":"warn",
    nota:"El 2.4 (Hillier) ajusta mejor con glucosa >400 mg/dL; el 1.6 es el clásico de Katz"},
   {lab:"Osmolalidad calculada",val:osm,u:"mOsm/kg",d:0},
   {lab:"Osmolalidad efectiva (tonicidad)",val:ef,u:"mOsm/kg",d:0,nivel:ef<275?"warn":"ok",
    nota:ef<275?"Hipotónica: hiponatremia verdadera":"No hipotónica: pseudo o translocacional"},
   br==null?{lab:"Brecha osmolar",val:"mide la osm sérica"}:
    {lab:"Brecha osmolar",val:br,u:"mOsm/kg",d:0,nivel:br>10?"bad":"ok",nota:br>10?"Busca alcohol tóxico, manitol, glicina o pseudohiponatremia":"Normal (<10)"}]},
 formula:"Na corregido = Na + 1.6 × (glucosa − 100)/100 &nbsp;(o × 2.4)<br>"+
  "Osm calculada = 2·Na + glucosa/18 + BUN/2.8 (+ etanol/3.7)<br>Osm efectiva = 2·Na + glucosa/18 (la urea cruza la membrana: no da tonicidad)<br>"+
  "Brecha osmolar = medida − calculada (normal <10 mOsm/kg).",
 ref:"Katz, N Engl J Med 1973; Hillier, Am J Med 1999; Comprehensive Clinical Nephrology 7.ª ed."};

const ECALC_CH2O={id:"ch2o",titulo:"Depuración de agua libre",
 intro:"CH2O usa la osmolalidad; CeH2O usa solo los electrolitos. Para el sodio manda la CeH2O: la urea no cuenta.",
 campos:[{k:"v",lab:"Diuresis 24 h",u:"mL",v:1800},{k:"uosm",lab:"Osm urinaria",u:"mOsm/kg",v:520},
  {k:"posm",lab:"Osm plasmática",u:"mOsm/kg",v:262},{k:"una",lab:"Na urinario",u:"mEq/L",v:70},
  {k:"uk",lab:"K urinario",u:"mEq/L",v:40},{k:"pna",lab:"Na plasmático",u:"mEq/L",v:124}],
 calc:v=>{const V=(+v.v||0)/1000;const cosm=V*(+v.uosm||0)/(+v.posm||1);const ch=V-cosm;
  const ce=V*(1-((+v.una||0)+(+v.uk||0))/(+v.pna||1));
  return[{lab:"Depuración osmolar",val:cosm,u:"L/24 h",d:2},
   {lab:"CH2O (agua libre)",val:ch,u:"L/24 h",d:2,nivel:ch<0?"warn":"ok"},
   {lab:"CeH2O (libre de electrolitos)",val:ce,u:"L/24 h",d:2,nivel:ce<0?"bad":"ok",
    nota:ce<0?"Retiene agua libre: el Na seguirá bajando aunque orine bien":"Excreta agua libre: el Na tiende a subir"},
   {lab:"Cociente (Na+K)orina / Na plasma",val:((+v.una||0)+(+v.uk||0))/(+v.pna||1),d:2,
    nota:"Furst: >1 restringe <500 mL/d; 0.5–1 ≈ 1 L/d; <0.5 permite 1–1.5 L/d"},
   {lab:"Carga osmolar excretada",val:V*(+v.uosm||0),u:"mOsm/24 h",d:0,
    nota:"<250–300 mOsm/d sugiere potomanía o dieta de té y pan tostado"}]},
 formula:"CH2O = V × [1 − Osm<sub>o</sub>/Osm<sub>p</sub>]<br>CeH2O = V × [1 − (Na<sub>o</sub>+K<sub>o</sub>)/Na<sub>p</sub>]<br>"+
  "CeH2O negativa = ganancia neta de agua libre de electrolitos → el Na baja. Positiva = pérdida → el Na sube (y puede sobrecorregir).",
 ref:"Rose & Post, Clinical Physiology of Acid-Base and Electrolyte Disorders; Furst, Am J Med Sci 2000; CCN 7.ª ed."};

const ECALC_BAL={id:"bal",titulo:"Balance de tonicidad (24 h)",
 intro:"Suma lo que entró y lo que salió de agua y de (Na+K). Explica por qué el Na se movió aunque la fórmula de litro dijera otra cosa.",
 campos:[{k:"na",lab:"Na inicial",u:"mEq/L",v:120},{k:"peso",lab:"Peso",u:"kg",v:70},
  {k:"f",lab:"Factor de ACT",v:0.6,opts:[[0.6,"0.6"],[0.5,"0.5"],[0.45,"0.45"]]},
  {k:"vin",lab:"Entradas (líquidos)",u:"mL",v:1500},{k:"nain",lab:"(Na+K) de lo que entró",u:"mEq/L",v:154},
  {k:"vout",lab:"Salidas (orina + otras)",u:"mL",v:2500},{k:"naout",lab:"(Na+K) de lo que salió",u:"mEq/L",v:40}],
 calc:v=>{const act=EACT(v.peso,v.f);const fin=EBAL(act,+v.na||0,(+v.vin||0)/1000,+v.nain||0,(+v.vout||0)/1000,+v.naout||0);
  const d=fin-(+v.na||0);const bna=((+v.vin||0)*(+v.nain||0)-(+v.vout||0)*(+v.naout||0))/1000;
  return[{lab:"Balance de (Na+K)",val:bna,u:"mEq/24 h",d:0},
   {lab:"Balance de agua",val:((+v.vin||0)-(+v.vout||0))/1000,u:"L/24 h",d:2},
   {lab:"Na a las 24 h",val:fin,u:"mEq/L",d:1},
   {lab:"ΔNa en 24 h",val:d,u:"mEq/L",d:1,nivel:Math.abs(d)>10?"bad":(Math.abs(d)>8?"warn":"ok"),
    nota:Math.abs(d)>10?"Fuera del tope de 10 mEq/L: prepara D5 ± desmopresina":"Dentro de lo aceptable"}]},
 formula:"Na<sub>24h</sub> = [ACT·Na₀ + (V·(Na+K))<sub>entradas</sub> − (V·(Na+K))<sub>salidas</sub>] / (ACT + V<sub>in</sub> − V<sub>out</sub>)<br>"+
  "Las pérdidas insensibles son agua pura (≈800–1000 mL/d): súmalas a las salidas con (Na+K) = 0.",
 ref:"Barsoum & Levine, NDT 2002; Comprehensive Clinical Nephrology 7.ª ed., cap. 8"};

const ECALC_SIADH={id:"siadh",titulo:"SIADH y tratamiento crónico",
 intro:"Criterios: osm efectiva <275, Osm orina >100, Na urinario >30 con euvolemia, sin diurético, tiroides y suprarrenal normales.",
 campos:[{k:"na",lab:"Na plasmático",u:"mEq/L",v:126},{k:"posm",lab:"Osm plasmática",u:"mOsm/kg",v:260},
  {k:"uosm",lab:"Osm urinaria",u:"mOsm/kg",v:540},{k:"una",lab:"Na urinario",u:"mEq/L",v:65},
  {k:"uk",lab:"K urinario",u:"mEq/L",v:35},{k:"peso",lab:"Peso",u:"kg",v:70}],
 calc:v=>{const cr=((+v.una||0)+(+v.uk||0))/(+v.na||1);
  const crit=(+v.posm<275)&&(+v.uosm>100)&&(+v.una>30);
  const rest=cr>1?"<500 mL/d (poco eficaz: añade urea o tolvaptán)":(cr>=0.5?"≈1 L/d":"1–1.5 L/d");
  return[{lab:"Criterios de SIADH",val:crit?"compatibles":"no se cumplen",nivel:crit?"ok":"warn",
    nota:crit?"Confirma euvolemia y descarta hipotiroidismo e insuficiencia suprarrenal":"Revisa volumen, diurético, tiroides y cortisol"},
   {lab:"Cociente de Furst",val:cr,d:2,nivel:cr>1?"bad":(cr>=0.5?"warn":"ok")},
   {lab:"Restricción hídrica sugerida",val:rest},
   {lab:"Urea oral",val:0.25*(+v.peso||0),u:"g/d",d:0,nota:"0.25–0.5 g/kg/d (≈15–30 g/d en 1–2 tomas, con jugo); eleva la carga osmolar y la diuresis"},
   {lab:"Furosemida + sal",val:"20–40 mg c/12–24 h + 3–6 g NaCl/d",nota:"La furosemida baja la Osm urinaria; sin la sal se pierde Na y el Na plasmático no sube"},
   {lab:"Carga osmolar necesaria",val:(+v.uosm||0)*1.5/1000,u:"L de orina si tomas 1.5 L",d:2,
    nota:"Para orinar 1.5 L con esa Osm urinaria hacen falta esos mOsm al día"}]},
 formula:"Furst = (Na<sub>o</sub> + K<sub>o</sub>) / Na<sub>p</sub>. &gt;1: la orina es más «salada» que el plasma → la restricción sola fracasa.<br>"+
  "Opciones crónicas: restricción, urea 15–30 g/d, furosemida + NaCl, tolvaptán (vigilar corrección rápida y hepatotoxicidad; no en cirrosis), SGLT2 (empagliflozina) como adyuvante en estudio.",
 ref:"Guía europea de hiponatremia 2014; Adrogué/Madias JAMA 2022;328:280; Refardt, EMPOWER (J Am Soc Nephrol 2020)"};

function eRescate(back){tLamina("RESCATE DE SOBRECORRECCIÓN",[
 {t:"Sobrecorrección: el Na subió >10 mEq/L en 24 h (>8 si hay alto riesgo). Riesgo: desmielinización osmótica a los 2–6 días. Baja el Na otra vez.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tTxt(x,"Na 24 h",6,6,TPAL.txt,8);
   x.strokeStyle=TPAL.warn;x.setLineDash([3,2]);x.beginPath();x.moveTo(10,60);x.lineTo(150,60);x.stroke();x.setLineDash([]);
   x.strokeStyle=TPAL.bad;x.beginPath();x.moveTo(10,80);for(let i=0;i<=((f%40)*3.5);i++)x.lineTo(10+i,80-i*0.45);x.stroke();
   tTxt(x,"limite +8",100,50,TPAL.warn,7);tTxt(x,"real",60,26,TPAL.bad,7)}},
 {t:"Reactiva: ya se pasó. Glucosado 5 % 6 mL/kg en 1–2 h baja el Na ~2 mEq/L; repite hasta volver a la meta. Añade desmopresina 2 µg IV c/6–8 h si sigue subiendo.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);eCuerpo(x,24,26,TPAL.azul);tTxt(x,"D5 6 mL/kg",56,30,TPAL.txt,8);
   for(let i=0;i<4;i++)eGota(x,70+i*14,50+((f+i*3)%16),TPAL.azul);tTxt(x,"baja ~2 mEq/L",48,74,TPAL.ok,8)}},
 {t:"Proactiva: en alto riesgo das desmopresina al detectar diuresis acuosa (>100 mL/h con orina diluida) y frenas la subida antes de pasarte.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tTxt(x,"diuresis acuosa",8,8,TPAL.txt,8);
   for(let i=0;i<6;i++)eGota(x,14+i*22,((f*2+i*9)%60)+24,"#7ad1ff");tTxt(x,"dDAVP 2 ug IV",34,78,TPAL.amar,8)}},
 {t:"Clamp: desmopresina c/6–8 h desde el inicio + salina 3 % calculada. Controlas tú la velocidad porque apagas la diuresis acuosa. Vigila: el agua libre que des sí retiene.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tBox(x,20,30,120,36,"#0b2436","#23405c");
   tTxt(x,"dDAVP fija + 3 %",28,40,TPAL.txt,8);const w=((f%30)*4);tBox(x,24,54,Math.min(w,112),6,TPAL.ok);
   tTxt(x,"velocidad bajo control",22,74,TPAL.ok,8)}},
 {t:"Alto riesgo de desmielinización: Na ≤105, hipopotasemia, alcoholismo, desnutrición, hepatopatía avanzada. En ellos el tope es 4–8 mEq/L/24 h.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);const L=["Na <=105","hipoK","alcohol","desnutricion","higado"];
   L.forEach((s,i)=>{tBox(x,12,14+i*15,8,8,(f>>3)%L.length===i?TPAL.bad:TPAL.dim);tTxt(x,s,26,14+i*15,TPAL.txt,8)})}}
],back)}

/* ================= POTASIO ================= */
function eKMenu(back){tMenu("🍌 POTASIO","El K plasmático no mide el K corporal: primero piensa si hay desplazamiento transcelular.",[
 {icon:"🧮",t:"TTKG, K/Cr y déficit",d:"Con su limitación actual",fn:b=>tCalc(ECALC_K,b)},
 {icon:"🚨",t:"Hiperpotasemia escalonada",d:"Calcio, insulina, β2, binders, diálisis",fn:b=>tCalc(ECALC_HIPERK,b)}],back)}

const ECALC_K={id:"kdx",titulo:"TTKG, K/Cr y déficit",
 intro:"Primero define si la pérdida es renal o extrarrenal. El TTKG ya no se considera válido como «gradiente»; úsalo solo como apoyo.",
 campos:[{k:"pk",lab:"K plasmático",u:"mEq/L",v:2.8},{k:"uk",lab:"K urinario",u:"mEq/L",v:35},
  {k:"uosm",lab:"Osm urinaria",u:"mOsm/kg",v:600},{k:"posm",lab:"Osm plasmática",u:"mOsm/kg",v:290},
  {k:"ucr",lab:"Creatinina urinaria",u:"mg/dL",v:60},{k:"peso",lab:"Peso",u:"kg",v:70}],
 calc:v=>{const ttkg=((+v.uk||0)/(+v.pk||1))/((+v.uosm||0)/(+v.posm||1));
  const kcrG=(+v.uk||0)/((+v.ucr||1)/1000);          // mEq de K por gramo de creatinina
  const kcrM=(+v.uk||0)/((+v.ucr||1)*88.4/1000/1000);// mEq/mmol aprox.
  const hipo=(+v.pk||0)<3.5;const defi=hipo?((4-(+v.pk||0))*(+v.peso||70)*4.5):0;
  return[{lab:"TTKG",val:ttkg,d:1,nivel:hipo?(ttkg>3?"bad":"ok"):(ttkg<7?"bad":"ok"),
    nota:hipo?(ttkg>3?"Pérdida renal de K (>3 con hipopotasemia)":"Respuesta renal adecuada: pérdida extrarrenal"):
      (ttkg<7?"Respuesta aldosterónica insuficiente (hipoaldosteronismo, fármacos)":"Respuesta renal conservada")},
   {lab:"Válido solo si",val:((+v.uosm>+v.posm)&&(+v.uk>0))?"Osm orina > plasma ✔":"Osm orina ≤ plasma ✘",
    nivel:(+v.uosm>+v.posm)?"ok":"warn",nota:"Limitación: supone que no se reabsorbe agua en el túbulo colector medular; Kamel y Halperin lo retiraron de su propia enseñanza"},
   {lab:"K/Cr urinaria",val:kcrG,u:"mEq/g",d:0,nivel:hipo?(kcrG>13?"bad":"ok"):"",
    nota:hipo?(kcrG>13?"Pérdida renal (>13 mEq/g o >1.5 mEq/mmol)":"Pérdida extrarrenal o baja ingesta"):"Interpreta con el contexto clínico"},
   {lab:"K/Cr (unidades SI)",val:kcrM,u:"mEq/mmol",d:1},
   {lab:"Déficit aproximado de K",val:defi,u:"mEq",d:0,
    nota:"Regla: cada 1 mEq/L por debajo de 4 ≈ 200–400 mEq de déficit; con K <3 el déficit crece de forma no lineal"},
   {lab:"Vía sugerida",val:hipo?((+v.pk<2.5)?"IV 10–20 mEq/h con monitor":"Oral 40–80 mEq/d en tomas"):"No hay hipopotasemia",
    nota:"Nunca en glucosado (la insulina mete más K a la célula); corrige el Mg o el K no sube"}]},
 formula:"TTKG = (K<sub>o</sub>/K<sub>p</sub>) / (Osm<sub>o</sub>/Osm<sub>p</sub>) — válido con Osm<sub>o</sub> &gt; Osm<sub>p</sub> y Na<sub>o</sub> &gt;25 mEq/L.<br>"+
  "K/Cr urinaria &gt;13 mEq/g (&gt;1.5 mEq/mmol) o K urinario de 24 h &gt;25–30 mEq = pérdida renal.<br>"+
  "<details><summary>Algoritmo actual</summary>KDIGO 2020 propone ir por el contexto clínico (fármacos, ácido-base, presión, Mg) y usar K/Cr o K de 24 h; el TTKG queda como herramienta histórica.</details>",
 ref:"KDIGO Controversies potasio, Kidney Int 2020;97:42; Palmer, CJASN 2019; CCN 7.ª ed."};

const ECALC_HIPERK={id:"hiperk",titulo:"Hiperpotasemia escalonada",
 intro:"Orden: proteger el miocardio, meter el K a la célula, sacarlo del cuerpo. Las dos primeras no quitan K: el reloj corre.",
 campos:[{k:"k",lab:"K plasmático",u:"mEq/L",v:6.9},{k:"peso",lab:"Peso",u:"kg",v:70},
  {k:"glu",lab:"Glucosa",u:"mg/dL",v:110},
  {k:"ecg",lab:"ECG",v:2,opts:[[0,"Normal"],[1,"T picudas"],[2,"QRS ancho / pérdida de P"],[3,"Onda sinusoidal / bradicardia"]]},
  {k:"tfg",lab:"TFGe",u:"mL/min/1.73 m²",v:18},{k:"hco3",lab:"HCO3",u:"mEq/L",v:18}],
 calc:v=>{const k=+v.k||0,ecg=+v.ecg||0;const grave=k>=6.5||ecg>=2;
  const R=[];
  R.push({lab:"Gravedad",val:k>=6.5?"grave":(k>=6?"moderada":"leve"),nivel:grave?"bad":(k>=6?"warn":"ok"),
   nota:ecg>=1?"Con cambios en el ECG se trata como grave aunque el K sea menor":"Pide ECG siempre: el K solo no decide"});
  R.push({lab:"1 · Gluconato de calcio 10 %",val:ecg>=1?"10 mL IV en 5 min":"no indicado si ECG normal",nivel:ecg>=1?"bad":"",
   nota:"Repite a los 5 min si persisten los cambios; dura 30–60 min; en bolsa central puede usarse cloruro de calcio 10 % 10 mL"});
  R.push({lab:"2 · Insulina rápida + glucosa",val:"10 U + 25 g IV en 15–30 min",nivel:"warn",
   nota:"Baja el K 0.6–1.2 mEq/L a los 30–60 min. Si glucosa <126 mg/dL, sigue glucosado 10 % 50 mL/h por 5 h; vigila glucemia 6 h"});
  R.push({lab:"Dosis ajustada al peso",val:0.1*(+v.peso||0),u:"U (0.1 U/kg)",d:1,
   nota:"Opción de menor hipoglucemia en TFG baja o peso bajo; la hipoglucemia aparece hasta en 1 de cada 5"});
  R.push({lab:"3 · Salbutamol nebulizado",val:"10–20 mg",nota:"Baja 0.5–1 mEq/L; no lo uses solo ni en cardiopatía isquémica inestable; 4 de cada 10 no responden"});
  R.push({lab:"4 · Bicarbonato",val:(+v.hco3||99)<22?"solo con acidosis metabólica":"no indicado",nivel:(+v.hco3||99)<22?"warn":"",
   nota:"No baja el K de forma aguda por sí mismo; útil como tratamiento de la acidosis, no como rescate"});
  R.push({lab:"5 · Quelante",val:"SZC 10 g c/8 h × 48 h · patirómero 8.4 g/d",
   nota:"SZC baja ~0.7 mEq/L en 4 h; patirómero es más lento (7 h). No uses poliestireno con sorbitol en el íleo"});
  R.push({lab:"6 · Diálisis",val:(grave&&(+v.tfg||99)<15)?"prepárala ya":"si refractaria, oliguria o lisis",
   nivel:(grave&&(+v.tfg||99)<15)?"bad":"",nota:"Rebote a las 1–6 h por redistribución: vuelve a medir el K"});
  R.push({lab:"Y además",val:"suspende IECA/ARA/espironolactona, AINE, trimetoprima",nota:"Revisa dieta, estreñimiento y sangrado digestivo; corrige la causa o volverá"});
  return R},
 formula:"<b>Secuencia:</b> calcio (membrana) → insulina-glucosa y β2 (desplazamiento) → quelante, diurético o diálisis (eliminación).<br>"+
  "<details><summary>Detalle de dosis</summary>Gluconato de calcio 10 % 10 mL IV en 5 min, repetible. Insulina regular 10 U con 25 g de glucosa (50 mL de glucosado al 50 %) en 15–30 min, o 0.1 U/kg. Salbutamol 10–20 mg nebulizado. SZC 10 g VO c/8 h × 48 h, luego 5–10 g/d; patirómero 8.4 g/d. La furosemida ayuda solo si hay diuresis.</details>",
 ref:"UK Kidney Association, hiperpotasemia aguda en adultos 2023 (revisión 2026); KDIGO Controversies, Kidney Int 2020;97:42"};

/* ================= CALCIO, FÓSFORO Y MAGNESIO ================= */
function eCaMenu(back){tMenu("🦴 CALCIO · FÓSFORO · MAGNESIO","Corrige por albúmina solo como aproximación: en ERC y en el paciente grave el ionizado manda.",[
 {icon:"🧮",t:"Calcio corregido",d:"Albúmina, ionizado y hipercalcemia",fn:b=>tCalc(ECALC_CA,b)},
 {icon:"🧪",t:"FEMg · FEPO4 · TmP/GFR",d:"¿La pérdida es renal?",fn:b=>tCalc(ECALC_FE,b)},
 {icon:"💊",t:"Reposición de Mg y PO4",d:"Dosis y velocidades",fn:b=>tCalc(ECALC_REP,b)},
 {icon:"🚨",t:"Hipercalcemia grave",d:"Hidratación, calcitonina, antirresortivo, diálisis",fn:b=>tCalc(ECALC_HIPERCA,b)}],back)}

const ECALC_CA={id:"ca",titulo:"Calcio corregido",
 intro:"Fórmula de Payne: +0.8 mg/dL por cada 1 g/dL de albúmina por debajo de 4. Clasifica mal hasta a 1 de cada 3 pacientes con ERC.",
 campos:[{k:"ca",lab:"Calcio total",u:"mg/dL",v:7.8},{k:"alb",lab:"Albúmina",u:"g/dL",v:2.4},
  {k:"ion",lab:"Calcio ionizado",u:"mmol/L",v:0},{k:"ph",lab:"pH",v:7.40}],
 calc:v=>{const cc=(+v.ca||0)+0.8*(4-(+v.alb||0));const ionEst=(+v.ion||0);
  const R=[{lab:"Calcio corregido",val:cc,u:"mg/dL",d:2,nivel:cc<8.5?"warn":(cc>10.5?"bad":"ok")},
   {lab:"En mmol/L",val:cc/4,u:"mmol/L",d:2}];
  if(ionEst>0)R.push({lab:"Calcio ionizado medido",val:ionEst,u:"mmol/L",d:2,nivel:ionEst<1.15?"warn":(ionEst>1.3?"bad":"ok"),
   nota:"Normal 1.15–1.30 mmol/L. Es el que decide tratamiento en ERC, pancreatitis, transfusión masiva y UCI"});
  else R.push({lab:"Calcio ionizado",val:"pídelo",nivel:"warn",nota:"En ERC, cirrosis, mieloma o paciente grave el corregido por albúmina no basta"});
  const dph=(7.40-(+v.ph||7.4));
  R.push({lab:"Efecto del pH",val:dph*0.12,u:"mmol/L de ionizado",d:2,
   nota:"La alcalosis aumenta la unión a albúmina y baja el ionizado (≈0.12 mmol/L por 0.1 de pH): tetania con calcio total normal"});
  return R},
 formula:"Ca corregido = Ca total + 0.8 × (4 − albúmina en g/dL)<br>"+
  "<details><summary>Por qué falla</summary>Supone una albúmina de referencia de 4 g/dL y una afinidad constante. En ERC, hipoalbuminemia grave, acidosis o paraproteínas la estimación se desvía; varios estudios muestran mala concordancia con el ionizado. Si la decisión depende del calcio, mide el ionizado.</details>",
 ref:"Payne, BMJ 1973; KDIGO CKD-MBD 2017; CCN 7.ª ed., cap. 10"};

const ECALC_FE={id:"fe",titulo:"FEMg · FEPO4 · TmP/GFR",
 intro:"Con hipomagnesemia o hipofosfatemia, el riñón debería retener. Si no retiene, la pérdida es renal.",
 campos:[{k:"pmg",lab:"Mg plasmático",u:"mg/dL",v:1.2},{k:"umg",lab:"Mg urinario",u:"mg/dL",v:4},
  {k:"ppo4",lab:"Fósforo plasmático",u:"mg/dL",v:1.6},{k:"upo4",lab:"PO4 urinario",u:"mg/dL",v:40},
  {k:"pcr",lab:"Creatinina plasmática",u:"mg/dL",v:0.9},{k:"ucr",lab:"Creatinina urinaria",u:"mg/dL",v:70}],
 calc:v=>{const femg=100*((+v.umg||0)*(+v.pcr||0))/(0.7*(+v.pmg||1)*(+v.ucr||1));
  const fepo=100*((+v.upo4||0)*(+v.pcr||0))/((+v.ppo4||1)*(+v.ucr||1));
  const trp=1-fepo/100;const tmp=trp<=0.86?trp*(+v.ppo4||0):(0.3*trp/(1-0.8*trp))*(+v.ppo4||0);
  return[{lab:"FEMg",val:femg,u:"%",d:1,nivel:femg>4?"bad":"ok",
    nota:femg>4?"Pérdida renal (>3–4 % con hipomagnesemia): diurético, cisplatino, anfotericina, Gitelman":"Pérdida digestiva o baja ingesta (IBP, diarrea, alcohol)"},
   {lab:"Se divide entre 0.7 porque",val:"solo 70 % del Mg se filtra",nota:"El 30 % va unido a proteína y no se filtra"},
   {lab:"FEPO4",val:fepo,u:"%",d:1,nivel:(+v.ppo4<2.5&&fepo>5)?"bad":"ok",
    nota:(+v.ppo4<2.5&&fepo>5)?"Fosfaturia inapropiada: FGF23, hiperparatiroidismo, Fanconi, tenofovir":"Reabsorción conservada"},
   {lab:"TRP",val:trp*100,u:"%",d:0},
   {lab:"TmP/GFR",val:tmp,u:"mg/dL",d:2,nivel:tmp<2.5?"warn":"ok",
    nota:"Normal 2.5–4.2 mg/dL (0.8–1.35 mmol/L); bajo = umbral renal de fosfato reducido (nomograma de Walton-Bijvoet)"}]},
 formula:"FEMg = (Mg<sub>o</sub> × Cr<sub>p</sub>) / (0.7 × Mg<sub>p</sub> × Cr<sub>o</sub>) × 100<br>"+
  "FEPO4 = (PO4<sub>o</sub> × Cr<sub>p</sub>) / (PO4<sub>p</sub> × Cr<sub>o</sub>) × 100 &nbsp;· TRP = 1 − FEPO4<br>"+
  "TmP/GFR = TRP × PO4<sub>p</sub> si TRP ≤0.86; si TRP &gt;0.86 → [0.3·TRP/(1 − 0.8·TRP)] × PO4<sub>p</sub>. Usa muestra en ayuno de la primera orina.",
 ref:"Walton & Bijvoet, Lancet 1975; Payne, Ann Clin Biochem 1998; CCN 7.ª ed., cap. 10–11"};

const ECALC_REP={id:"rep",titulo:"Reposición de Mg y PO4",
 intro:"En hipopotasemia refractaria revisa siempre el Mg: sin Mg no se cierra el ROMK y el K se sigue perdiendo.",
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70},{k:"mg",lab:"Mg plasmático",u:"mg/dL",v:1.1},
  {k:"po4",lab:"Fósforo",u:"mg/dL",v:1.3},{k:"tfg",lab:"TFGe",u:"mL/min/1.73 m²",v:70}],
 calc:v=>{const P=+v.peso||70,mg=+v.mg||0,po=+v.po4||0,tfg=+v.tfg||90;
  const dosisPO4=po<1.5?0.5*P:(po<2.5?0.3*P:0);
  return[{lab:"Magnesio: gravedad",val:mg<1?"grave":(mg<1.8?"leve-moderada":"normal"),nivel:mg<1?"bad":(mg<1.8?"warn":"ok")},
   {lab:"Sulfato de Mg IV",val:mg<1?"4–8 g en 12–24 h":(mg<1.8?"1–2 g en 1–2 h":"no requiere"),
    nota:tfg<30?"Con TFG <30 usa la mitad de la dosis y vigila reflejos":"Infusión lenta: el bolo rápido se orina"},
   {lab:"Mg oral de mantenimiento",val:"óxido o lactato 300–600 mg/d de Mg elemental",nota:"La diarrea limita la dosis; en pérdida renal añade amilorida 5–10 mg/d"},
   {lab:"Fósforo: gravedad",val:po<1?"grave":(po<2.5?"moderada":"normal"),nivel:po<1?"bad":(po<2.5?"warn":"ok")},
   {lab:"Fosfato IV",val:dosisPO4?tN(dosisPO4*0.1,1)+"–"+tN(dosisPO4*0.2,1)+" mmol/kg total":"no requiere",
    nota:"0.3–0.6 mmol/kg en 6–12 h (fosfato de potasio o de sodio); vigila Ca, K y la caída del calcio ionizado"},
   {lab:"Fosfato oral",val:"1–3 g/d de fósforo elemental en 3–4 tomas",nota:"Produce diarrea; en realimentación conviene empezar antes de subir las calorías"},
   {lab:"Recuerda",val:"primero el Mg, luego el K",nota:"La hipomagnesemia perpetúa hipopotasemia e hipocalcemia (PTH baja o resistente)"}]},
 formula:"Fosfato IV: 0.3–0.6 mmol/kg en 6–12 h según gravedad (hasta 0.8 mmol/kg en &lt;1 mg/dL con ventilación).<br>"+
  "Sulfato de magnesio: 1–2 g (8–16 mEq) en 1–2 h; en grave 4–8 g en 12–24 h. 1 g de sulfato de Mg = 98 mg de Mg elemental = 8.1 mEq.",
 ref:"ASPEN realimentación, Nutr Clin Pract 2020;35:178; CCN 7.ª ed., cap. 11"};

const ECALC_HIPERCA={id:"hiperca",titulo:"Hipercalcemia grave",
 intro:"Volumen primero, antirresortivo siempre que sea maligna. La calcitonina sirve 48 h; el bisfosfonato o el denosumab son la base.",
 campos:[{k:"ca",lab:"Calcio corregido",u:"mg/dL",v:14.2},{k:"peso",lab:"Peso",u:"kg",v:62},
  {k:"tfg",lab:"TFGe",u:"mL/min/1.73 m²",v:35},
  {k:"causa",lab:"Causa",v:"mal",opts:[["mal","Maligna (PTHrP/óseas)"],["vitd","Calcitriol alto (linfoma, granuloma)"],["hpt","Hiperparatiroidismo"]]}],
 calc:v=>{const ca=+v.ca||0,tfg=+v.tfg||90;
  const R=[{lab:"Gravedad",val:ca>14?"grave":(ca>12?"moderada":"leve"),nivel:ca>14?"bad":(ca>12?"warn":"ok")},
   {lab:"1 · Salina 0.9 %",val:ca>12?"200–300 mL/h":"150–200 mL/h",
    nota:"Meta: diuresis 100–150 mL/h. No des furosemida de rutina; solo si hay sobrecarga de volumen"},
   {lab:"2 · Calcitonina",val:4*(+v.peso||0),u:"UI c/12 h",d:0,nivel:ca>14?"warn":"",
    nota:"4 UI/kg SC/IM c/12 h; baja 1–2 mg/dL en 12–24 h y deja de servir a las 48 h por taquifilaxia"},
   {lab:"3 · Antirresortivo",val:tfg<30?"denosumab 120 mg SC":"ácido zoledrónico 4 mg IV (15 min)",nivel:"warn",
    nota:tfg<30?"El bisfosfonato se evita con TFG <30; el denosumab no se ajusta, pero vigila hipocalcemia":"Efecto a las 48–72 h; ajusta por TFG e hidrata antes"},
   {lab:"4 · Diálisis",val:(ca>18||tfg<15)?"con baño bajo en calcio":"si refractaria o anuria",nivel:(ca>18||tfg<15)?"bad":""}];
  if(v.causa==="vitd")R.push({lab:"Añade glucocorticoide",val:"prednisona 20–40 mg/d",nota:"Baja la 1,25(OH)2D en linfoma y enfermedad granulomatosa; el antirresortivo se agrega si sigue sintomático"});
  if(v.causa==="hpt")R.push({lab:"Específico",val:"cinacalcet o paratiroidectomía",nota:"En carcinoma de paratiroides: calcimimético o antirresortivo"});
  R.push({lab:"Y además",val:"suspende tiazida, litio, calcio y vitamina D; moviliza al paciente"});
  return R},
 formula:"<b>Orden:</b> volumen → calcitonina (puente de 48 h) → antirresortivo (base del tratamiento) → diálisis si refractaria.<br>"+
  "<details><summary>Guía</summary>Endocrine Society 2023: recomendación fuerte de tratar con denosumab o bisfosfonato IV; sugiere denosumab sobre bisfosfonato, y en hipercalcemia grave combinar calcitonina con el antirresortivo desde el inicio. Tratar el tumor es lo que evita la recaída.</details>",
 ref:"El-Hajj Fuleihan, J Clin Endocrinol Metab 2023;108:507 (doi:10.1210/clinem/dgac621)"};

/* ================= LÁMINAS ================= */
function eLamMenu(back){tMenu("📖 LÁMINAS","Cinco explicaciones visuales. Toca «SIGUE» para avanzar.",[
 {icon:"💧",t:"Agua corporal y tonicidad",fn:b=>tLamina("AGUA Y TONICIDAD",ELAM_AGUA,b)},
 {icon:"🧂",t:"Por qué el 3 % sube el Na",fn:b=>tLamina("ADROGUÉ-MADIAS VISUAL",ELAM_AM,b)},
 {icon:"🚰",t:"ADH y acuaporina 2",fn:b=>tLamina("DILUCIÓN URINARIA Y ADH",ELAM_ADH,b)},
 {icon:"🍌",t:"K transcelular",fn:b=>tLamina("DESPLAZAMIENTO DEL POTASIO",ELAM_K,b)},
 {icon:"🧠",t:"Desmielinización osmótica",fn:b=>tLamina("ADAPTACIÓN CEREBRAL",ELAM_ODS,b)}],back)}

const ELAM_AGUA=[
 {t:"El agua corporal es el 60 % del peso: dos tercios dentro de las células, un tercio fuera. De ese extracelular, solo la cuarta parte es plasma.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tBox(x,10,16,88,64,"#13507a","#23405c");tTxt(x,"INTRA 2/3",22,44,TPAL.txt,8);
   tBox(x,102,16,48,64,"#1c7fb8","#23405c");tTxt(x,"EXTRA",110,30,TPAL.txt,8);tBox(x,104,56,44,22,TPAL.rojo,"#23405c");tTxt(x,"plasma",112,64,TPAL.blanco,7);
   eGota(x,50+((f*2)%40),8,"#7ad1ff")}},
 {t:"El sodio no cruza la membrana: es el soluto que manda afuera. Por eso el Na plasmático dice cuánta agua hay, no cuánta sal.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tBox(x,70,8,4,80,TPAL.gris);tTxt(x,"Na+",20,14,TPAL.amar,9);tTxt(x,"K+",104,14,TPAL.verde,9);
   for(let i=0;i<5;i++){tBox(x,16+i*9,30,5,5,TPAL.amar);tBox(x,100+i*9,30,5,5,TPAL.verde)}
   const p=(f%30)/30;eGota(x,66,20+p*50,"#7ad1ff");eGota(x,78,70-p*50,"#7ad1ff");tTxt(x,"solo el agua cruza",28,82,TPAL.txt,8)}},
 {t:"Tonicidad = solutos que no cruzan (Na, glucosa). La urea sí cruza: sube la osmolalidad pero no mueve agua. Por eso usamos la osmolalidad efectiva.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tTxt(x,"UREA",12,16,TPAL.dim,9);tBox(x,70,8,4,80,TPAL.gris);
   const u=(f*3)%60;tBox(x,14+u,34,6,6,TPAL.dim);tTxt(x,"cruza: no hay",92,40,TPAL.dim,8);tTxt(x,"paso de agua",92,52,TPAL.dim,8);
   tTxt(x,"GLUCOSA sin insulina: si",12,74,TPAL.amar,8)}},
 {t:"Agua pura (glucosado 5 %) se reparte en toda el agua corporal; la salina se queda afuera. Por eso 1 L de 0.9 % casi no mueve el Na.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tTxt(x,"D5",14,10,TPAL.txt,9);tTxt(x,"SS 0.9%",92,10,TPAL.txt,9);
   tBox(x,8,24,64,56,"#13507a","#23405c");for(let i=0;i<8;i++)eGota(x,12+(i%4)*15,30+Math.floor(i/4)*20+((f+i)%6),"#7ad1ff");
   tBox(x,88,24,64,56,"#13507a","#23405c");tBox(x,88,24,64,18,"#1c7fb8");for(let i=0;i<4;i++)eGota(x,92+i*15,26+((f+i)%5),"#bfe9ff");
   tTxt(x,"se reparte",12,84,TPAL.dim,7);tTxt(x,"se queda fuera",88,84,TPAL.dim,7)}}];

const ELAM_AM=[
 {t:"Un litro de salina 3 % trae 513 mEq de Na. El paciente con Na 118 y 42 L de agua tiene 42 × 118 ≈ 4956 mEq disueltos.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);eCuerpo(x,16,28,TPAL.azul);tTxt(x,"Na 118",10,80,TPAL.txt,8);
   tBox(x,80,20,54,50,"#0b2436","#23405c");tTxt(x,"3 %",96,26,TPAL.blanco,9);tTxt(x,"513",94,40,TPAL.amar,10);tTxt(x,"mEq/L",92,54,TPAL.dim,7);
   for(let i=0;i<3;i++)eGota(x,72,24+((f*3+i*12)%36),TPAL.amar);
   tBox(x,66,72,16,2,TPAL.amar);tBox(x,78,70,2,6,TPAL.amar)}},
 {t:"Al entrar, el numerador sube 513 y el denominador sube 1 L. El Na nuevo = (4956 + 513) / 43 ≈ 127… eso es la fórmula de Adrogué-Madias.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tTxt(x,"(ACTxNa + 513)",14,24,TPAL.txt,9);tBox(x,12,36,124,2,TPAL.txt);
   tTxt(x,"ACT + 1",52,42,TPAL.txt,9);tTxt(x,"118  ->  127",34,62,((f>>3)%2)?TPAL.ok:TPAL.amar,11);tTxt(x,"+9 mEq/L por litro",26,80,TPAL.dim,8)}},
 {t:"La fórmula ignora la orina. Si el paciente empieza a orinar agua libre, el Na sube mucho más rápido que lo calculado: mídelo cada 2–4 h.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tTxt(x,"calculado",8,14,TPAL.ok,8);tTxt(x,"real",8,26,TPAL.bad,8);
   x.strokeStyle=TPAL.ok;x.beginPath();x.moveTo(14,80);x.lineTo(14+(f%40)*3.4,80-(f%40)*0.8);x.stroke();
   x.strokeStyle=TPAL.bad;x.beginPath();x.moveTo(14,80);x.lineTo(14+(f%40)*3.4,80-(f%40)*1.6);x.stroke();
   tTxt(x,"diuresis acuosa",62,84,TPAL.dim,8)}},
 {t:"El potasio del suero cuenta igual: 40 mEq de KCl por litro suben el Na como si fueran 40 mEq de Na. No lo olvides al reponer K.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tTxt(x,"Na + K",46,16,TPAL.txt,10);tBox(x,30,32,40,36,TPAL.amar);tTxt(x,"Na",42,46,TPAL.ink,9);
   tBox(x,90,32,40,36,TPAL.verde);tTxt(x,"K",106,46,TPAL.ink,9);tTxt(x,"= misma tonicidad",24,78,((f>>3)%2)?TPAL.ok:TPAL.dim,8)}}];

const ELAM_ADH=[
 {t:"Sin ADH, el túbulo colector es impermeable: el agua se queda y sale orina diluida, hasta 50 mOsm/kg. Así se excreta el agua sobrante.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tBox(x,60,8,40,80,"#0b2436","#23405c");tTxt(x,"sin ADH",8,20,TPAL.dim,8);
   for(let i=0;i<4;i++)eGota(x,74,12+((f*3+i*20)%70),"#7ad1ff");tTxt(x,"Uosm 50",104,70,TPAL.ok,8)}},
 {t:"Con ADH, el receptor V2 activa AMP cíclico y la acuaporina 2 viaja a la membrana apical. El agua se reabsorbe y la orina se concentra.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tBox(x,20,20,24,56,"#13507a","#23405c");tTxt(x,"V2",8,10,TPAL.amar,8);
   const p=Math.min(1,(f%30)/20);for(let i=0;i<3;i++){const X=48+p*26;tBox(x,X,30+i*16,8,8,TPAL.verde,"#23405c")}
   tTxt(x,"AQP2",84,16,TPAL.verde,8);tTxt(x,"a la membrana",76,30,TPAL.dim,7);tTxt(x,"Uosm 600+",76,76,TPAL.warn,8)}},
 {t:"En SIADH la ADH está encendida sin razón: la orina queda concentrada (>100 mOsm/kg) mientras el plasma se diluye. Na urinario >30 con euvolemia.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tTxt(x,"SIADH",54,8,TPAL.bad,10);tBox(x,16,26,56,46,"#13507a","#23405c");tTxt(x,"plasma",22,30,TPAL.txt,7);
   tTxt(x,"Na 124",22,46,TPAL.bad,9);tBox(x,88,26,56,46,"#1c7fb8","#23405c");tTxt(x,"orina",96,30,TPAL.txt,7);tTxt(x,"Uosm 540",92,46,TPAL.warn,8);
   if((f>>3)%2)tTxt(x,"ADH ON",58,80,TPAL.bad,9)}},
 {t:"Si la causa se quita (líquidos en hipovolemia, cortisol, suspender la tiazida), la ADH se apaga de golpe: aparece diuresis acuosa y el Na se dispara.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tTxt(x,"ADH OFF",46,8,TPAL.ok,10);
   for(let i=0;i<8;i++)eGota(x,12+i*18,24+((f*4+i*11)%60),"#bfe9ff");tTxt(x,"ojo: sobrecorreccion",22,84,TPAL.bad,8)}}];

const ELAM_K=[
 {t:"El 98 % del potasio está dentro de la célula. El plasma lleva solo 50–70 mEq: por eso un desplazamiento pequeño cambia mucho el número.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tBox(x,10,16,96,64,"#1d5b36","#23405c");tTxt(x,"98 % intra",28,44,TPAL.txt,9);
   tBox(x,114,16,36,64,"#0b2436","#23405c");tTxt(x,"2 %",122,44,TPAL.verde,9);
   if((f>>2)%2)tTxt(x,"3.5-5.0",112,84,TPAL.dim,7)}},
 {t:"Insulina y β2 encienden la bomba Na/K-ATPasa: meten K a la célula. Por eso bajan el K en minutos sin sacar ni un mEq del cuerpo.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tBox(x,76,8,4,80,TPAL.gris);tTxt(x,"insulina",8,12,TPAL.amar,8);tTxt(x,"beta2",8,24,TPAL.amar,8);
   const p=(f%24)/24;for(let i=0;i<3;i++)tBox(x,96-p*30+i*4,34+i*14,6,6,TPAL.verde);
   tTxt(x,"ATPasa",88,12,TPAL.ok,8);tTxt(x,"K sale del plasma",34,82,TPAL.txt,8)}},
 {t:"La acidosis mineral y la hipertonicidad lo sacan: el K sube sin que haya más K en el cuerpo. La acidosis orgánica (láctica, cetósica) casi no lo mueve.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tTxt(x,"H+ entra",10,14,TPAL.bad,8);tTxt(x,"K sale",108,14,TPAL.bad,8);tBox(x,76,22,4,56,TPAL.gris);
   const p=(f%20)/20;tBox(x,60+p*10,36,6,6,TPAL.rojo);tBox(x,88+p*18,52,6,6,TPAL.verde);
   tTxt(x,"solo acidosis mineral",18,82,TPAL.dim,8)}},
 {t:"En hiperpotasemia grave, calcio e insulina ganan tiempo. El K corporal solo baja con quelante, orina o diálisis: si no lo sacas, rebota.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);const et=["Ca","INS","b2","BIND","HD"];
   et.forEach((s,i)=>{const on=(f>>3)%et.length>=i;tBox(x,10+i*29,40,24,16,on?TPAL.ok:"#13314a","#23405c");tTxt(x,s,14+i*29,44,on?TPAL.ink:TPAL.dim,8)});
   tTxt(x,"protege  mueve  saca",14,66,TPAL.txt,8)}}];

const ELAM_ODS=[
 {t:"En 48 h el cerebro saca osmoles (K, mioinositol, taurina) para no hincharse con la hiponatremia. Así tolera un Na bajo sin síntomas.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tBox(x,40,20,80,56,"#2a3350","#23405c");tTxt(x,"cerebro",64,24,TPAL.txt,8);
   for(let i=0;i<4;i++)if(((f>>3)%5)>i)tBox(x,52+i*16,46,8,8,TPAL.morado);tTxt(x,"saca osmoles",48,80,TPAL.dim,8)}},
 {t:"Si subes el Na rápido, el agua sale del cerebro antes de que recupere esos osmoles: la mielina del puente se daña. Aparece a los 2–6 días.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tBox(x,40,20,80,56,"#2a3350","#23405c");
   const w=Math.max(20,80-(f%30)*2);tBox(x,40+(80-w)/2,20+(56-Math.max(16,w*0.7))/2,w,Math.max(16,w*0.7),"#394672","#23405c");
   tTxt(x,"se encoge",56,80,TPAL.bad,8);if((f>>2)%2)tTxt(x,"PUENTE",62,46,TPAL.bad,8)}},
 {t:"Techo: 8–10 mEq/L en 24 h; 4–8 si hay Na ≤105, hipopotasemia, alcoholismo, desnutrición o hepatopatía. Piso útil: 4–6 mEq/L el primer día.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tBox(x,14,22,132,52,"#071a2a","#23405c");
   x.strokeStyle=TPAL.warn;x.setLineDash([3,2]);x.beginPath();x.moveTo(16,34);x.lineTo(144,34);x.stroke();x.setLineDash([]);
   x.strokeStyle=TPAL.ok;x.beginPath();x.moveTo(16,70);x.lineTo(16+(f%40)*3.2,70-(f%40)*0.8);x.stroke();
   tTxt(x,"techo 8-10",96,24,TPAL.warn,7);tTxt(x,"zona segura",20,78,TPAL.ok,8)}},
 {t:"La urgencia neurológica sí se trata rápido: bolo de 3 % hasta subir 4–6 mEq/L y parar. Rapidez al inicio, lentitud en las 24 h.",
  dib:(x,f)=>{tBox(x,0,0,160,96,TPAL.scr);tTxt(x,"convulsion",12,12,TPAL.bad,9);
   tBox(x,14,30,40,20,TPAL.rojo);tTxt(x,"3 % bolo",16,36,TPAL.blanco,8);
   x.strokeStyle=TPAL.ok;x.beginPath();x.moveTo(60,74);x.lineTo(84,46);x.lineTo(84+Math.min(60,(f%30)*2),44);x.stroke();
   tTxt(x,"+5 y frena",92,56,TPAL.ok,8)}}];

/* ================= CASOS ================= */
const eMon=st=>[["Na",tN(st.na,1),st.na<125||st.na>150?"bad":(st.na<132||st.na>145?"warn":"ok")],
 ["K",tN(st.k,1),st.k<3||st.k>6?"bad":(st.k<3.5||st.k>5.3?"warn":"ok")],
 ["Estado",st.est||"estable",/grave|coma|convuls|paro|deterioro/i.test(st.est||"")?"bad":(/vigil|somnol|confus/i.test(st.est||"")?"warn":"ok")],
 ["ΔNa 24 h",tN(st.d24||0,1),(st.d24||0)>10?"bad":((st.d24||0)>8?"warn":"ok")]];
const eMonCa=st=>[["Ca corr",tN(st.ca,1),st.ca>13?"bad":(st.ca>10.5||st.ca<8?"warn":"ok")],
 ["Mg",tN(st.mg,1),st.mg<1.2?"bad":(st.mg<1.8?"warn":"ok")],
 ["PO4",tN(st.po4,1),st.po4<1.5?"bad":(st.po4<2.5?"warn":"ok")],
 ["Estado",st.est||"estable",/grave|arritmia|deterioro|paro/i.test(st.est||"")?"bad":"ok"]];

const ECASOS=[
/* 1 */{id:"e-hipona-grave",titulo:"Hiponatremia con convulsión",
 intro:"Mujer de 58 años, posoperada de histerectomía, con glucosado al 5 % desde ayer. Convulsión tónico-clónica. Na 112, K 3.8, osm 238, Osm orina 420.",
 st:{na:112,k:3.8,est:"convulsión",d24:0},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"Está convulsionando ahora. ¿Qué haces primero?",op:[
   {t:"Bolo de salina 3 %, 150 mL en 20 min, y repetir hasta subir 5 mEq/L",pts:2,sig:"n2",
    ef:st=>{st.na+=2;st.d24+=2;st.est="posictal"},fb:"Correcto. Cada bolo sube ~2 mEq/L. La meta inmediata es 4–6 mEq/L para revertir el edema, no normalizar el Na."},
   {t:"Infusión continua de 3 % a 15 mL/h y esperar",pts:1,sig:"n2",ef:st=>{st.na+=0.5;st.d24+=0.5;st.est="convulsión"},
    fb:"Muy lento para una urgencia neurológica. SALSA mostró eficacia parecida entre bolo e infusión, pero con bolo se alcanza antes la meta de la primera hora."},
   {t:"Restricción hídrica estricta y neurología",pts:0,sig:"n2",ef:st=>{st.est="estado epiléptico"},
    fb:"La restricción no sirve en la urgencia: el cerebro está edematoso. Pasó a estado epiléptico."},
   {t:"Suspender el glucosado y dar SS 0.9 % a 150 mL/h",pts:0,sig:"n2",ef:st=>{st.na-=1;st.d24-=1;st.est="convulsión"},
    fb:"Con Osm urinaria 420 la salina 0.9 % puede bajar aún más el Na (desalinización): el riñón retiene el agua y excreta la sal."}]},
  n2:{t:st=>"Na actual "+tN(st.na,1)+", ya no convulsiona. Van 3 horas. ¿Cuál es tu techo para las 24 h?",op:[
   {t:"8 mEq/L (suspendo el 3 % al llegar y mido cada 4 h)",pts:2,sig:"n3",ef:st=>{st.na+=4;st.d24+=4;st.est="vigil"},
    fb:"Sí. Tope 8–10 mEq/L/24 h; aquí no hay factores de alto riesgo, pero 8 deja margen."},
   {t:"Normalizar a 135 hoy mismo",pts:0,sig:"n3",ef:st=>{st.na+=18;st.d24+=18;st.est="deterioro tardío"},
    fb:"Sobrecorrección. A los 2–6 días puede aparecer desmielinización osmótica: disartria, parkinsonismo, cuadriparesia."},
   {t:"4 mEq/L porque toda corrección es peligrosa",pts:1,sig:"n3",ef:st=>{st.na+=1;st.d24+=1;st.est="somnolienta"},
    fb:"Demasiado prudente sin factores de riesgo. Una cohorte grande (NEJM Evid 2023) asoció corregir <6 mEq/L/24 h con más mortalidad."}]},
  n3:{t:st=>"A las 10 h empieza a orinar 300 mL/h de orina diluida y el Na va en "+tN(st.na,1)+".",op:[
   {t:"Desmopresina 2 µg IV y glucosado 5 % si se pasa del límite",pts:2,sig:"fin",ef:st=>{st.est="estable"},
    fb:"Correcto: la ADH se apagó al retirar el estímulo. Frenar la diuresis acuosa evita la sobrecorrección."},
   {t:"Dejar que orine: ya se está corrigiendo sola",pts:0,sig:"fin",ef:st=>{st.na+=10;st.d24+=10;st.est="deterioro tardío"},
    fb:"La autocorrección es la causa más frecuente de sobrepasarse. Aquí el Na saltó por encima del límite."},
   {t:"Reponer la diuresis mL por mL con SS 0.9 %",pts:1,sig:"fin",ef:st=>{st.na+=5;st.d24+=5;st.est="vigil"},
    fb:"Mantiene el volumen pero sigue subiendo el Na: la orina es más diluida que la salina. Mejor agua libre ± desmopresina."}]}},
 fin:st=>"Na final "+tN(st.na,1)+" mEq/L con ΔNa de "+tN(st.d24,1)+" en 24 h. "+((st.d24||0)>10?"Te pasaste del límite: vigila síntomas tardíos y considera bajar el Na con D5 + desmopresina.":"Dentro del límite seguro.")+" Regla: rápido para quitar el edema, lento para el resto del día.",
 ref:"Guía europea 2014; SALSA, JAMA Intern Med 2021;181:81; Adrogué/Madias, JAMA 2022;328:280"},

/* 2 */{id:"e-siadh",titulo:"SIADH crónica",
 intro:"Varón de 71 años, fumador, con cáncer pulmonar microcítico. Na 124 desde hace 3 semanas, euvolémico, osm plasma 258, Osm orina 560, Na urinario 68, K urinario 40.",
 st:{na:124,k:4.1,est:"asintomático",d24:0,furst:0.87},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"¿Qué confirma el diagnóstico antes de tratar?",op:[
   {t:"Tiroides y cortisol normales, sin diurético, euvolemia",pts:2,sig:"n2",fb:"Exacto: SIADH es diagnóstico de exclusión. Hipotiroidismo e insuficiencia suprarrenal imitan el cuadro completo."},
   {t:"Osm orina >100 ya basta",pts:1,sig:"n2",fb:"Necesario pero no suficiente: ese dato solo dice que la ADH está activa, no por qué."},
   {t:"Prueba de carga con salina 0.9 %",pts:0,sig:"n2",ef:st=>{st.na-=2;st.est="asintomático"},fb:"En SIADH con Osm urinaria alta la salina 0.9 % puede bajar el Na por desalinización. Perdiste 2 mEq/L."}]},
  n2:{t:st=>"Na "+tN(st.na,1)+", asintomático. El cociente (Na+K) urinario / Na plasma es 0.87. ¿Tratamiento inicial?",op:[
   {t:"Restricción hídrica a 1 L/d y revisar en 48 h",pts:2,sig:"n3",ef:st=>{st.na+=3;st.d24+=3},
    fb:"Correcto para Furst 0.5–1. Con >1 la restricción sola casi siempre fracasa."},
   {t:"Restricción a 500 mL/d",pts:1,sig:"n3",ef:st=>{st.na+=4;st.d24+=4},fb:"Funciona pero casi nadie la cumple; reserva esa dureza para Furst >1."},
   {t:"Tolvaptán 15 mg desde hoy",pts:1,sig:"n3",ef:st=>{st.na+=9;st.d24+=9;st.est="sed intensa"},
    fb:"Sube el Na, pero sin probar primero la restricción y con riesgo de corrección rápida: exige vigilancia estrecha y acceso libre al agua."},
   {t:"SS 0.9 % 1 L cada 12 h",pts:0,sig:"n3",ef:st=>{st.na-=3;st.d24-=3},fb:"Desalinización: el Na bajó. En SIADH la salina isotónica empeora si la Osm urinaria supera la de la solución."}]},
  n3:{t:st=>"A los 3 días el Na va en "+tN(st.na,1)+" y no tolera menos líquido. ¿Siguiente paso?",op:[
   {t:"Urea oral 15–30 g/d (0.25–0.5 g/kg)",pts:2,sig:"fin",ef:st=>{st.na+=4;st.d24=4},
    fb:"Buena opción: diuresis osmótica de agua libre, barata y sin sobrecorrección brusca. Sabe mal; se da con jugo."},
   {t:"Furosemida 20 mg/d + 6 g de NaCl",pts:2,sig:"fin",ef:st=>{st.na+=3;st.d24=3},
    fb:"También válida: la furosemida baja la Osm urinaria. Sin la sal no sube el Na y además pierdes K."},
   {t:"Subir el tolvaptán a 60 mg",pts:0,sig:"fin",ef:st=>{st.na+=14;st.d24=14;st.est="deterioro tardío"},
    fb:"Sobrecorrección. Además, dosis altas y uso prolongado se asocian a hepatotoxicidad."},
   {t:"No hacer nada: es asintomático",pts:0,sig:"fin",fb:"La hiponatremia crónica leve no es benigna: más caídas, fracturas y osteoporosis."}]}},
 fin:st=>"Na final "+tN(st.na,1)+". El tratamiento de fondo es el tumor; mientras tanto, restricción, urea o furosemida + sal, en ese orden de preferencia.",
 ref:"Guía europea 2014; Furst, Am J Med Sci 2000; Adrogué/Madias, JAMA 2022;328:280"},

/* 3 */{id:"e-potomania",titulo:"Potomanía de cerveza",
 intro:"Varón de 46 años, 10 cervezas al día y poca comida. Na 108, K 3.1, osm orina 85, Na urinario 12, confuso. Peso 62 kg.",
 st:{na:108,k:3.1,est:"confuso",d24:0},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"¿Por qué tiene el Na tan bajo?",op:[
   {t:"Carga osmolar mínima: no puede excretar el agua que toma",pts:2,sig:"n2",
    fb:"Sí. Con <250 mOsm/d de solutos, el máximo de agua excretable cae a 4–5 L aunque la dilución urinaria sea normal."},
   {t:"SIADH por alcohol",pts:0,sig:"n2",fb:"La Osm urinaria de 85 descarta ADH activa: el riñón sí está diluyendo."},
   {t:"Hipovolemia por vómito",pts:1,sig:"n2",fb:"Puede coexistir, pero el Na urinario bajo con orina muy diluida apunta a falta de solutos."}]},
  n2:{t:"Es el paciente con mayor riesgo de sobrecorrección. ¿Plan de líquidos?",op:[
   {t:"Techo de 4–6 mEq/L/24 h, desmopresina proactiva y D5 listo",pts:2,sig:"n3",ef:st=>{st.na+=4;st.d24+=4;st.est="lúcido"},
    fb:"Correcto: desnutrición, hipopotasemia, alcohol y Na <110 son alto riesgo de desmielinización. El clamp con desmopresina controla la velocidad."},
   {t:"SS 0.9 % a 150 mL/h hasta Na 125",pts:0,sig:"n3",ef:st=>{st.na+=14;st.d24+=14;st.est="deterioro tardío"},
    fb:"Al dar solutos y volumen, la diuresis acuosa dispara el Na. Subió 14 mEq/L: sobrecorrección franca."},
   {t:"Reponer K y dieta normal, sin líquidos IV",pts:1,sig:"n3",ef:st=>{st.k+=0.8;st.na+=7;st.d24+=7;st.est="lúcido"},
    fb:"Ojo: el K también es un soluto tónico y la comida aporta osmoles; el Na sube solo y a veces de más."}]},
  n3:{t:st=>"Na "+tN(st.na,1)+" y orina 400 mL/h diluida. ¿Qué haces?",op:[
   {t:"Desmopresina 2 µg IV c/8 h + glucosado 5 % titulado",pts:2,sig:"fin",ef:st=>{st.est="estable";if(st.d24>8){st.na-=4;st.d24-=4}},
    fb:"Frenas la pérdida de agua libre y, si te pasaste, bajas el Na con D5 6 mL/kg (~2 mEq/L por dosis)."},
   {t:"Esperar y medir en 6 h",pts:0,sig:"fin",ef:st=>{st.na+=8;st.d24+=8;st.est="deterioro tardío"},
    fb:"Seis horas con esa diuresis bastan para pasarse varios mEq/L."},
   {t:"Reponer la diuresis con NaCl 0.45 %",pts:1,sig:"fin",ef:st=>{st.na+=3;st.d24+=3},
    fb:"Menos malo, pero la 0.45 % aún aporta tonicidad; con D5 ± desmopresina controlas mejor."}]}},
 fin:st=>"Na final "+tN(st.na,1)+" (Δ "+tN(st.d24,1)+" mEq/L). "+((st.d24||0)>8?"Pasaste el límite de alto riesgo (4–8): el rescate con D5 y desmopresina es la única maniobra que revierte.":"Velocidad adecuada para un paciente de alto riesgo.")+" Añade tiamina antes de la glucosa.",
 ref:"Comprehensive Clinical Nephrology 7.ª ed., cap. 8; guía europea 2014; Sterns, CJASN 2018"},

/* 4 */{id:"e-tiazida",titulo:"Hiponatremia por tiazida",
 intro:"Mujer de 76 años, hidroclorotiazida desde hace 10 días por hipertensión. Náusea y marcha inestable. Na 119, K 3.0, ácido úrico 2.8, Osm orina 480, Na urinario 45.",
 st:{na:119,k:3.0,est:"náusea",d24:0},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"Primera medida",op:[
   {t:"Suspender la tiazida y reponer K; vigilar el Na de cerca",pts:2,sig:"n2",ef:st=>{st.k+=0.6;st.na+=2;st.d24+=2},
    fb:"Sí. Al quitar el fármaco puede aparecer diuresis acuosa brusca: ese es el momento de riesgo."},
   {t:"Cambiar a clortalidona",pts:0,sig:"n2",fb:"Mismo mecanismo y vida media más larga: el riesgo persiste."},
   {t:"Restricción hídrica sola",pts:1,sig:"n2",ef:st=>{st.na+=1;st.d24+=1},fb:"Ayuda, pero lo esencial es retirar el fármaco y corregir el K."}]},
  n2:{t:"¿Por qué la tiazida baja el Na y la furosemida casi no?",op:[
   {t:"La tiazida bloquea el túbulo distal y no afecta el gradiente medular",pts:2,sig:"n3",
    fb:"Correcto: conserva la capacidad de concentrar y altera la dilución. La furosemida borra el gradiente medular y la orina sale isotónica."},
   {t:"Porque produce más hipovolemia",pts:1,sig:"n3",fb:"Contribuye (ADH por volumen), pero el mecanismo clave es el sitio de acción."},
   {t:"Por hipopotasemia aislada",pts:1,sig:"n3",fb:"El K bajo saca Na de la célula y baja el Na plasmático, pero es un factor añadido."}]},
  n3:{t:st=>"A las 8 h orina 250 mL/h con Osm urinaria 90 y el Na va en "+tN(st.na,1)+". ¿Qué haces?",op:[
   {t:"Reponer con glucosado 5 % y medir Na cada 2 h",pts:2,sig:"fin",ef:st=>{st.na+=3;st.d24+=3;st.est="estable"},
    fb:"Bien: frenas la subida brusca. Si aun así supera el límite, desmopresina."},
   {t:"Seguir reponiendo K en SS 0.9 %",pts:1,sig:"fin",ef:st=>{st.na+=7;st.d24+=7;st.est="estable"},
    fb:"El K aporta tonicidad: el Na sube más rápido de lo que esperarías. Vigila el límite."},
   {t:"Nada: la diuresis acuosa es la curación",pts:0,sig:"fin",ef:st=>{st.na+=12;st.d24+=12;st.est="deterioro tardío"},
    fb:"Sobrecorrección: la mitad de los casos por tiazida se pasan justo así."}]}},
 fin:st=>"Na final "+tN(st.na,1)+" (Δ "+tN(st.d24,1)+"). Claves: fármaco reciente, K bajo y mujer mayor delgada. El urato bajo no distingue de SIADH; en la tiazídica la FEurato se normaliza al corregir el Na. El riesgo mayor llega al suspender el fármaco.",
 ref:"Adrogué/Madias, JAMA 2022;328:280; CCN 7.ª ed., cap. 8"},

/* 5 */{id:"e-hiperna",titulo:"Hipernatremia del adulto mayor",
 intro:"Varón de 84 años con demencia, de asilo, fiebre y poca ingesta. Na 164, K 4.5, urea alta, peso 58 kg, somnoliento, TA 95/60 con taquicardia.",
 st:{na:164,k:4.5,est:"somnoliento",d24:0},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"Está hipotenso y taquicárdico. ¿Qué pasas primero?",op:[
   {t:"SS 0.9 % hasta estabilizar la perfusión, luego agua libre",pts:2,sig:"n2",ef:st=>{st.na-=1;st.est="mejor perfundido"},
    fb:"Correcto: primero el volumen. La 0.9 % es hipotónica frente a un Na de 164, así que ya empieza a bajarlo."},
   {t:"Glucosado 5 % a 250 mL/h de entrada",pts:1,sig:"n2",ef:st=>{st.na-=4;st.d24-=4;st.est="hipotenso"},
    fb:"Baja el Na, pero con esa hipotensión el agua libre repone mal el intravascular."},
   {t:"Agua por sonda nasogástrica únicamente",pts:1,sig:"n2",ef:st=>{st.na-=2;st.d24-=2},
    fb:"La vía enteral es buena para el déficit, pero no resuelve el choque."}]},
  n2:{t:st=>"Déficit de agua: ACT = 58 × 0.5 = 29 L; déficit = 29 × (164/140 − 1) ≈ 5 L. Na actual "+tN(st.na,1)+". ¿Velocidad?",op:[
   {t:"Bajar ≤10–12 mEq/L en 24 h, repartiendo el déficit en 48 h + pérdidas",pts:2,sig:"n3",ef:st=>{st.na-=10;st.d24-=10;st.est="despierto"},
    fb:"Correcto. En hipernatremia crónica (>48 h) la corrección rápida causa edema cerebral y convulsiones."},
   {t:"Normalizar a 140 en 12 h",pts:0,sig:"n3",ef:st=>{st.na-=24;st.d24-=24;st.est="convulsión"},
    fb:"Edema cerebral: el cerebro acumuló osmoles idiogénicos y ahora absorbe agua de golpe."},
   {t:"Bajar 4 mEq/L al día para ir seguro",pts:1,sig:"n3",ef:st=>{st.na-=4;st.d24-=4},
    fb:"Demasiado lento: la hipernatremia mantenida también se asocia a mayor mortalidad."}]},
  n3:{t:"Además de reponer agua, ¿qué más revisas?",op:[
   {t:"La causa de la pérdida y si hay diuresis osmótica o DI",pts:2,sig:"fin",fb:"Sí: fiebre, diarrea, sonda, hiperglucemia, manitol o poliuria con orina diluida cambian el plan."},
   {t:"Sólo el sodio cada 6 h",pts:1,sig:"fin",fb:"Hay que medir, pero sin corregir la causa seguirás persiguiendo el Na."},
   {t:"Restringir el sodio de la dieta",pts:0,sig:"fin",fb:"El problema es falta de agua y de acceso a ella, no exceso de sal."}]}},
 fin:st=>"Na final "+tN(st.na,1)+" (Δ "+tN(st.d24,1)+" en 24 h). En el adulto mayor la hipernatremia casi siempre es falta de acceso al agua: deja indicado quién y cómo se la ofrece.",
 ref:"Comprehensive Clinical Nephrology 7.ª ed., cap. 8; Sterns, N Engl J Med 2015 (parteaguas de mecanismo)"},

/* 6 */{id:"e-di",titulo:"Diabetes insípida: central o nefrogénica",
 intro:"Mujer de 34 años con poliuria de 6 L/d y sed intensa tras cirugía hipofisaria hace un mes. Na 148, Osm plasma 302, Osm orina 110.",
 st:{na:148,k:4.0,est:"sed intensa",d24:0,uosm:110},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"Con Na 148 y Osm urinaria 110, ¿qué prueba necesitas?",op:[
   {t:"Ninguna privación: ya hay hipertonicidad con orina diluida; da desmopresina",pts:2,sig:"n2",
    fb:"Correcto. Con Osm plasma >295 y orina inapropiadamente diluida, la privación de agua sobra y es peligrosa."},
   {t:"Prueba de privación de agua de 8 h",pts:1,sig:"n2",ef:st=>{st.na+=4;st.est="deshidratación"},
    fb:"Innecesaria y riesgosa aquí: ya tienes el estímulo osmótico máximo."},
   {t:"Medir copeptina basal",pts:2,sig:"n2",fb:"Válido: copeptina basal >21.4 pmol/L indica DI nefrogénica; con estímulo (arginina o salina hipertónica) separa DI central de polidipsia primaria."}]},
  n2:{t:st=>"Das desmopresina 2 µg. La Osm urinaria pasa de 110 a 480. ¿Diagnóstico?",op:[
   {t:"DI central (deficiencia de ADH) poscirugía hipofisaria",pts:2,sig:"n3",ef:st=>{st.uosm=480;st.est="mejor"},
    fb:"Sí: un aumento >50 % de la Osm urinaria indica que el riñón responde, falta la hormona."},
   {t:"DI nefrogénica",pts:0,sig:"n3",ef:st=>{st.uosm=480},fb:"En la nefrogénica la Osm urinaria casi no cambia (<10–15 %) tras desmopresina."},
   {t:"Polidipsia primaria",pts:0,sig:"n3",fb:"No encaja: con polidipsia el Na suele estar bajo-normal, no 148."}]},
  n3:{t:"Tratamiento y seguimiento",op:[
   {t:"Desmopresina intranasal u oral titulada, con una ventana diaria sin dosis",pts:2,sig:"fin",ef:st=>{st.na-=6;st.est="estable"},
    fb:"La ventana evita la hiponatremia por exceso de antidiuresis, el efecto adverso más temido."},
   {t:"Desmopresina a dosis fija alta y libre acceso al agua",pts:0,sig:"fin",ef:st=>{st.na-=16;st.est="hiponatremia yatrógena"},
    fb:"Combinación clásica de hiponatremia grave yatrógena: antidiuresis fija más agua libre."},
   {t:"Sólo hidratación oral a demanda",pts:1,sig:"fin",ef:st=>{st.na-=3},
    fb:"Sirve si la sed está intacta, pero 6 L/d es incapacitante y si pierde la sed el riesgo es alto."}]}},
 fin:st=>"Na final "+tN(st.na,1)+". Si fuera nefrogénica (litio, hipercalcemia, hipopotasemia, obstrucción): quita la causa, tiazida + dieta baja en sal, amilorida si es por litio.",
 ref:"CCN 7.ª ed., cap. 7; Christ-Crain, Nat Rev Dis Primers 2019; Refardt, copeptina (N Engl J Med 2018)"},

/* 7 */{id:"e-hiperk",titulo:"Hiperpotasemia con ECG",
 intro:"Varón de 67 años con ERC 4, enalapril y espironolactona, con diarrea. K 7.3, HCO3 17, TFGe 16. ECG: QRS ancho y pérdida de onda P.",
 st:{na:136,k:7.3,est:"QRS ancho",d24:0},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"Primer fármaco",op:[
   {t:"Gluconato de calcio 10 %, 10 mL IV en 5 min",pts:2,sig:"n2",ef:st=>{st.est="ECG mejora"},
    fb:"Correcto: estabiliza la membrana en minutos. No baja el K; repite si el ECG no mejora en 5 min."},
   {t:"Insulina 10 U + 25 g de glucosa",pts:1,sig:"n2",ef:st=>{st.k-=0.8;st.est="QRS ancho"},
    fb:"Útil, pero con ECG alterado el calcio va primero: protege mientras el K baja."},
   {t:"SZC 10 g por vía oral",pts:0,sig:"n2",ef:st=>{st.k-=0.2;st.est="QRS ancho"},
    fb:"Demasiado lento para una urgencia eléctrica (horas)."},
   {t:"Bicarbonato de sodio 100 mEq en bolo",pts:0,sig:"n2",ef:st=>{st.k-=0.1;st.est="QRS ancho"},
    fb:"No baja el K de forma aguda; trata la acidosis, no la urgencia."}]},
  n2:{t:st=>"K "+tN(st.k,1)+". ¿Cómo lo metes a la célula y qué vigilas?",op:[
   {t:"Insulina 10 U + 25 g de glucosa, glucemia por 6 h",pts:2,sig:"n3",ef:st=>{st.k-=1;st.est="estable"},
    fb:"Baja 0.6–1.2 mEq/L en 30–60 min. Si la glucosa basal es <126 mg/dL, sigue glucosado 10 % 50 mL/h por 5 h."},
   {t:"Insulina 10 U sin glucosa porque come",pts:0,sig:"n3",ef:st=>{st.k-=1;st.est="hipoglucemia"},
    fb:"Hipoglucemia: aparece hasta en 1 de cada 5 y puede ser tardía, sobre todo con TFG baja."},
   {t:"Salbutamol 10 mg nebulizado como único desplazador",pts:1,sig:"n3",ef:st=>{st.k-=0.6;st.est="temblor"},
    fb:"Baja 0.5–1 mEq/L, pero 4 de cada 10 no responden: no lo uses solo en hiperpotasemia grave."}]},
  n3:{t:st=>"K "+tN(st.k,1)+" con TFGe 16 y oliguria. ¿Cómo lo sacas del cuerpo?",op:[
   {t:"Suspender IECA y espironolactona, SZC y avisar a diálisis",pts:2,sig:"fin",ef:st=>{st.k-=1.2;st.est="estable"},
    fb:"Correcto: sin eliminación hay rebote a las 1–6 h. Con oliguria y ERC 4 la diálisis puede ser necesaria."},
   {t:"Furosemida 80 mg IV",pts:1,sig:"fin",ef:st=>{st.k-=0.4},fb:"Solo funciona si hay respuesta diurética; con oliguria es poco fiable."},
   {t:"Repetir insulina cada 4 h y esperar",pts:0,sig:"fin",ef:st=>{st.k+=0.5;st.est="rebote"},
    fb:"Rebote asegurado: el K vuelve al plasma. Y acumulas riesgo de hipoglucemia."}]}},
 fin:st=>"K final "+tN(st.k,1)+" mEq/L. Secuencia: proteger (calcio) → mover (insulina, β2) → sacar (quelante, diuresis, diálisis) → corregir la causa (fármacos, dieta, acidosis).",
 ref:"UK Kidney Association 2023 (revisión 2026); KDIGO Controversies, Kidney Int 2020;97:42"},

/* 8 */{id:"e-hipok",titulo:"Hipopotasemia con alcalosis",
 intro:"Mujer de 24 años, delgada, con K 2.4, HCO3 34, cloro 92, TA 100/60. Niega vómito y diuréticos. Mg 1.4, Na urinario 60, K urinario 42, cloro urinario 48.",
 st:{na:138,k:2.4,est:"debilidad",d24:0,mg:1.4},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"Cloro urinario 48 con presión normal-baja. ¿Qué orienta?",op:[
   {t:"Pérdida renal activa: diurético oculto, Gitelman o Bartter",pts:2,sig:"n2",
    fb:"Correcto: cloro urinario >20 con volumen bajo y TA normal. El vómito reciente daría cloro urinario <20."},
   {t:"Vómito autoinducido",pts:1,sig:"n2",fb:"Posible, pero el cloro urinario alto no encaja salvo que esté vomitando justo ahora."},
   {t:"Hiperaldosteronismo primario",pts:0,sig:"n2",fb:"Tendría hipertensión; aquí la TA es 100/60."}]},
  n2:{t:"¿Cómo repones?",op:[
   {t:"Corregir el Mg y dar KCl oral 40 mEq c/8 h",pts:2,sig:"n3",ef:st=>{st.k+=0.9;st.mg=2;st.est="mejor"},
    fb:"Sin Mg no se cierra el ROMK y el K se sigue perdiendo: la hipopotasemia es refractaria."},
   {t:"KCl 20 mEq/h IV con monitor",pts:1,sig:"n3",ef:st=>{st.k+=0.7;st.est="mejor"},
    fb:"Aceptable en K <2.5 con síntomas y vía central/monitor, pero la vía oral es más segura si tolera."},
   {t:"K en glucosado al 5 %",pts:0,sig:"n3",ef:st=>{st.k-=0.2;st.est="debilidad"},
    fb:"La glucosa libera insulina y mete más K a la célula: el K baja antes de subir."},
   {t:"Espironolactona sola",pts:1,sig:"n3",ef:st=>{st.k+=0.4},fb:"Ahorra K y sirve en Gitelman/Bartter, pero primero repón y corrige el Mg."}]},
  n3:{t:st=>"K "+tN(st.k,1)+" y Mg "+tN(st.mg,1)+". El cociente calcio/creatinina urinario está bajo. ¿Diagnóstico más probable?",op:[
   {t:"Síndrome de Gitelman",pts:2,sig:"fin",ef:st=>{st.est="estable"},
    fb:"Encaja: hipocalciuria, hipomagnesemia, alcalosis hipopotasémica y presión normal-baja en una adulta joven."},
   {t:"Síndrome de Bartter clásico",pts:1,sig:"fin",fb:"Daría hipercalciuria y suele presentarse antes, con poliuria desde la infancia."},
   {t:"Abuso de furosemida",pts:1,sig:"fin",fb:"Imita a Bartter (hipercalciuria). Si dudas, mide diuréticos en orina."}]}},
 fin:st=>"K final "+tN(st.k,1)+", Mg "+tN(st.mg,1)+". Reglas: busca el cloro urinario y la presión antes de etiquetar; y nunca repongas K en glucosado ni olvides el Mg.",
 ref:"KDIGO Controversies, Kidney Int 2020;97:42; CCN 7.ª ed., cap. 9 y 48"},

/* 9 */{id:"e-hiperca",titulo:"Hipercalcemia maligna",
 intro:"Varón de 69 años con mieloma. Confusión, estreñimiento, poliuria. Ca total 15.1, albúmina 3.2, creatinina 2.4 (TFGe 26), fósforo 4.8.",
 st:{ca:15.7,mg:2,po4:4.8,est:"confuso"},inicio:"n1",monitor:eMonCa,
 nodos:{n1:{t:"¿Qué haces primero?",op:[
   {t:"Salina 0.9 % 200–300 mL/h con meta de diuresis 100–150 mL/h",pts:2,sig:"n2",ef:st=>{st.ca-=1.5;st.est="más lúcido"},
    fb:"Correcto: está depletado por diuresis osmótica del calcio. El volumen es la base de las primeras horas."},
   {t:"Furosemida 40 mg IV para forzar calciuria",pts:0,sig:"n2",ef:st=>{st.ca-=0.3;st.est="hipotenso"},
    fb:"Ya no se recomienda de rutina: empeora la depleción. Úsala solo si hay sobrecarga de volumen."},
   {t:"Hemodiálisis inmediata",pts:1,sig:"n2",ef:st=>{st.ca-=3;st.est="más lúcido"},
    fb:"Baja rápido el calcio, pero se reserva para refractaria, anuria o cifras extremas con inestabilidad."}]},
  n2:{t:st=>"Ca corregido "+tN(st.ca,1)+" mg/dL. ¿Qué agregas?",op:[
   {t:"Calcitonina 4 UI/kg c/12 h + denosumab 120 mg SC",pts:2,sig:"n3",ef:st=>{st.ca-=2.5;st.est="mejor"},
    fb:"La calcitonina da el puente de 48 h (taquifilaxia) y el antirresortivo sostiene. Con TFGe 26 se prefiere denosumab al bisfosfonato."},
   {t:"Ácido zoledrónico 4 mg IV",pts:1,sig:"n3",ef:st=>{st.ca-=1.8},
    fb:"Funciona, pero con TFG <30 la guía recomienda evitarlo; si se usa, dosis y velocidad reducidas."},
   {t:"Solo prednisona 40 mg",pts:1,sig:"n3",ef:st=>{st.ca-=1.2},
    fb:"Útil en mieloma y en hipercalcemia por calcitriol (linfoma, granulomas), pero aquí no sustituye al antirresortivo."},
   {t:"Seguir solo con suero",pts:0,sig:"n3",ef:st=>{st.ca-=0.4;st.est="confuso"},
    fb:"El suero baja 1–2 mg/dL y ahí se detiene: sin antirresortivo recae."}]},
  n3:{t:"A las 72 h, ¿qué vigilas?",op:[
   {t:"Hipocalcemia por denosumab y tratar el mieloma",pts:2,sig:"fin",ef:st=>{st.est="estable"},
    fb:"Correcto: con ERC el denosumab produce hipocalcemia marcada; vigila Ca, vitamina D y PTH. Lo definitivo es tratar el tumor."},
   {t:"Repetir calcitonina indefinidamente",pts:0,sig:"fin",fb:"A las 48 h deja de funcionar por taquifilaxia."},
   {t:"Reiniciar tiazida y calcio oral",pts:0,sig:"fin",ef:st=>{st.ca+=1.5;st.est="recae"},fb:"La tiazida retiene calcio: recaída."}]}},
 fin:st=>"Ca corregido final "+tN(st.ca,1)+" mg/dL. Orden: volumen → calcitonina como puente → denosumab o bisfosfonato según TFG → diálisis si es refractaria.",
 ref:"El-Hajj Fuleihan, J Clin Endocrinol Metab 2023;108:507 (doi:10.1210/clinem/dgac621)"},

/* 10 */{id:"e-realim",titulo:"Síndrome de realimentación",
 intro:"Mujer de 31 años con trastorno alimentario, IMC 13.5, sin comer casi nada en 12 días. Ingresa para nutrición. Al tercer día: PO4 1.1, K 2.8, Mg 1.1, edema y disnea.",
 st:{na:138,k:2.8,ca:8.8,mg:1.1,po4:1.1,est:"disnea"},inicio:"n1",monitor:st=>[["PO4",tN(st.po4,1),st.po4<1.5?"bad":(st.po4<2.5?"warn":"ok")],
  ["K",tN(st.k,1),st.k<3?"bad":(st.k<3.5?"warn":"ok")],["Mg",tN(st.mg,1),st.mg<1.2?"bad":"warn"],
  ["Estado",st.est||"estable",/disnea|arritmia|paro/i.test(st.est||"")?"bad":"ok"]],
 nodos:{n1:{t:"¿Qué está pasando?",op:[
   {t:"Realimentación: la insulina mete PO4, K y Mg a la célula",pts:2,sig:"n2",
    fb:"Sí. ASPEN define el síndrome por una caída de 10–20 % (leve) a >30 % u órgano afectado (grave) en PO4, K o Mg dentro de los 5 días de reiniciar calorías."},
   {t:"Sepsis",pts:0,sig:"n2",fb:"Hay que descartarla, pero el patrón trielectrolítico tras reiniciar calorías es característico."},
   {t:"Insuficiencia cardiaca primaria",pts:1,sig:"n2",fb:"La disnea puede ser por sobrecarga y por miocardiopatía de la desnutrición, pero la causa de fondo es la realimentación."}]},
  n2:{t:"Plan inmediato",op:[
   {t:"Bajar las calorías a la mitad, reponer PO4, K y Mg, y dar tiamina",pts:2,sig:"n3",
    ef:st=>{st.po4+=1.3;st.k+=0.8;st.mg+=0.8;st.est="mejor"},
    fb:"Correcto. ASPEN: reducir o pausar el aporte, corregir electrolitos y tiamina 100 mg/d (antes de la glucosa) por 5–7 días."},
   {t:"Suspender toda la nutrición hasta normalizar",pts:1,sig:"n3",ef:st=>{st.po4+=1;st.k+=0.6;st.mg+=0.6;st.est="mejor"},
    fb:"Se corrige, pero suspender del todo prolonga la desnutrición; basta reducir y reponer en paralelo."},
   {t:"Subir las calorías para recuperar peso más rápido",pts:0,sig:"n3",ef:st=>{st.po4-=0.4;st.k-=0.4;st.est="arritmia"},
    fb:"Precipita arritmia e insuficiencia cardiaca: es la forma clásica de matar a estos pacientes."}]},
  n3:{t:"Dosis de fosfato en hipofosfatemia grave (1.1 mg/dL)",op:[
   {t:"0.3–0.6 mmol/kg IV en 6–12 h, vigilando Ca y K",pts:2,sig:"fin",ef:st=>{st.po4+=0.8;st.est="estable"},
    fb:"Correcto. El fosfato de potasio aporta K: cuéntalo en el total diario y vigila el calcio ionizado."},
   {t:"Solo fosfato oral 1 g/d",pts:1,sig:"fin",ef:st=>{st.po4+=0.3},fb:"Insuficiente con síntomas y PO4 <1.5; además da diarrea."},
   {t:"Esperar a que se normalice con la dieta",pts:0,sig:"fin",ef:st=>{st.po4-=0.2;st.est="arritmia"},fb:"Con PO4 <1 hay riesgo de arritmia, rabdomiólisis y falla ventilatoria."}]}},
 fin:st=>"PO4 "+tN(st.po4,1)+", K "+tN(st.k,1)+", Mg "+tN(st.mg,1)+". Prevención: identificar riesgo, empezar con 10–20 kcal/kg/d, tiamina antes de la glucosa y medir electrolitos cada 12 h los primeros 3 días.",
 ref:"ASPEN, Nutr Clin Pract 2020;35:178 (doi:10.1002/ncp.10474)"},

/* 11 */{id:"e-hipomg",titulo:"Hipomagnesemia por IBP",
 intro:"Mujer de 62 años con omeprazol desde hace 4 años. Calambres, parestesias y Chvostek positivo. Mg 0.9, Ca corregido 7.6, K 3.0, PTH baja-normal, FEMg 1.2 %.",
 st:{na:139,k:3.0,ca:7.6,mg:0.9,po4:3.2,est:"parestesias"},inicio:"n1",monitor:eMonCa,
 nodos:{n1:{t:"FEMg 1.2 % con hipomagnesemia. ¿Qué significa?",op:[
   {t:"El riñón retiene bien: la pérdida es digestiva (IBP, diarrea)",pts:2,sig:"n2",
    fb:"Correcto: FEMg <2 % indica respuesta renal adecuada. Los IBP bloquean la absorción intestinal por TRPM6/7."},
   {t:"Pérdida renal por túbulo distal",pts:0,sig:"n2",fb:"Eso daría FEMg >3–4 % (diurético, cisplatino, Gitelman, anfotericina)."},
   {t:"La FEMg no sirve con Mg bajo",pts:0,sig:"n2",fb:"Al revés: es justo cuando más informa, porque el riñón debería estar reteniendo."}]},
  n2:{t:"¿Por qué tiene también hipocalcemia e hipopotasemia?",op:[
   {t:"El Mg bajo frena la PTH y abre el ROMK",pts:2,sig:"n3",
    fb:"Sí: hipomagnesemia grave causa hipoparatiroidismo funcional y resistencia a PTH, y favorece la fuga renal de K."},
   {t:"Déficit de vitamina D asociado",pts:1,sig:"n3",fb:"Puede coexistir, pero la PTH baja-normal con hipocalcemia apunta al Mg."},
   {t:"Casualidad por la dieta",pts:0,sig:"n3",fb:"La tríada Mg-Ca-K bajos con PTH inapropiada es un patrón reconocido."}]},
  n3:{t:"Tratamiento",op:[
   {t:"Suspender el IBP y dar Mg IV 1–2 g, luego oral",pts:2,sig:"fin",ef:st=>{st.mg+=1;st.ca+=1.1;st.k+=0.6;st.est="asintomática"},
    fb:"Correcto: el Mg se normaliza en días al retirar el IBP; si necesita antiácido, usa anti-H2. El Ca y el K suben solos al corregir el Mg."},
   {t:"Calcio IV y K oral, manteniendo el IBP",pts:0,sig:"fin",ef:st=>{st.ca+=0.3;st.k+=0.2;st.est="parestesias"},
    fb:"Sin corregir el Mg, ni el calcio ni el potasio se sostienen."},
   {t:"Solo Mg oral 400 mg/d",pts:1,sig:"fin",ef:st=>{st.mg+=0.4;st.ca+=0.4;st.k+=0.3},
    fb:"Razonable si está asintomática, pero con tetania y Mg 0.9 conviene la vía IV; y hay que retirar el IBP."}]}},
 fin:st=>"Mg "+tN(st.mg,1)+", Ca "+tN(st.ca,1)+", K "+tN(st.k,1)+". Lección de guardia: ante hipopotasemia o hipocalcemia que no corrigen, mide el magnesio y revisa el IBP.",
 ref:"CCN 7.ª ed., cap. 11; KDIGO Controversies potasio, Kidney Int 2020;97:42"}
];
