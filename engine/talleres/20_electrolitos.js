/* ================= 💧 TALLER: AGUA Y ELECTROLITOS =================
   Herramienta de guardia + estudio para el Consejo. Ver engine/talleres/LEEME.md.
   Referencias verificadas (PubMed, dic 2026):
   Comprehensive Clinical Nephrology 7.ª ed. (2023), cap. 7–11;
   guía europea de hiponatremia (Spasovski, Eur J Endocrinol 2014;170:G1, PMID 24569125 — parteaguas);
   Adrogué, Tucker, Madias. JAMA 2022;328:280 (PMID 35852524); Sterns, N Engl J Med 2015;372:55 (PMID 25551526);
   Sterns, CJASN 2018;13:641 (PMID 29295830); SALSA, JAMA Intern Med 2021;181:81 (PMID 33104189);
   Seethapathy, NEJM Evid 2023;2(10):EVIDoa2300107 (PMID 38320180);
   Ayus, JAMA Intern Med 2025;185:38 (PMID 39556338, metaanálisis de velocidad de corrección);
   Feigin, JAMA Netw Open 2023;6:e2335415 (PMID 37768662, hipernatremia grave);
   Refardt, J Am Soc Nephrol 2020;31:615 (PMID 32019783) y 2023;34:322 (PMID 36396331, empagliflozina en SIADH);
   UK Kidney Association, hiperpotasemia aguda en adultos 2023, actualización julio 2026;
   MHRA/NatPSA 2023/007: gluconato de calcio 10 % 30 mL = cloruro de calcio 10 % 10 mL (6.8 mmol);
   KDIGO Controversies potasio, Kidney Int 2020;97:42 (PMID 31706619);
   Endocrine Society, hipercalcemia maligna, J Clin Endocrinol Metab 2023;108:507 (PMID 36545746);
   ASPEN realimentación, Nutr Clin Pract 2020;35:178 (PMID 32115791);
   Ramanan, J Clin Med 2024;13:7165 (PMID 39685625, fosfato en el paciente grave);
   Liamis & Hoorn, Pharmacol Res Perspect 2021;9:e00829 (PMID 34278747, Mg por fármacos);
   Wilderness Medical Society, hiponatremia por ejercicio 2019 (PMID 32044213);
   Fountas, Eur J Endocrinol 2024;191:S1 (PMID 38996052, AVP-D poscirugía hipofisaria). */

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
function eCuerpo(x,X,Y,c){pPersona(x,X-1,Y+1,{ropa:c})}
function eGota(x,X,Y,c){pGota(x,X+2,Y+2,c)}

taller({id:"electrolitos",icon:"💧",titulo:"Agua y electrolitos",
 desc:"Na, K, Ca/P/Mg: calculadoras de guardia, 15 casos y láminas.",grupo:"1 · Para el Consejo",orden:20,
 abrir:back=>tMenu("💧 AGUA Y ELECTROLITOS",
  "Calculadoras listas para la guardia y casos donde tus decisiones mueven el sodio de verdad. Empieza por «Sodio».",[
  {icon:"🧂",t:"Sodio y agua",d:"ACT, Adrogué-Madias, plan hora por hora, CH2O, SIADH",fn:b=>eNaMenu(b)},
  {icon:"🍌",t:"Potasio",d:"TTKG, déficit, hiperpotasemia escalonada",fn:b=>eKMenu(b)},
  {icon:"🦴",t:"Ca · P · Mg",d:"Calcio corregido, FEMg, TmP/GFR, reposición, hipocalcemia",fn:b=>eCaMenu(b)},
  {icon:"🩺",t:"Casos (15)",d:"Tus decisiones cambian al paciente; se puede sobrecorregir",fn:b=>tCasos("AGUA Y ELECTROLITOS",ECASOS,b)},
  {icon:"📖",t:"Láminas (5)",d:"Tonicidad, 3 %, ADH y acuaporina 2, K transcelular",fn:b=>eLamMenu(b)}],back)});

/* ================= SODIO ================= */
function eNaMenu(back){tMenu("🧂 SODIO Y AGUA","El sodio plasmático mide agua, no sal. Piensa siempre en entradas y salidas de agua libre de electrolitos.",[
 {icon:"💧",t:"Agua corporal y déficit",d:"ACT por sexo/edad; déficit de agua libre",fn:b=>tCalc(ECALC_ACT,b)},
 {icon:"🧮",t:"Adrogué-Madias",d:"ΔNa por litro de cada solución (con K agregado)",fn:b=>tCalc(ECALC_AM,b)},
 {icon:"⏱️",t:"Plan hora por hora",d:"Na proyectado contra el límite seguro (gráfica)",fn:b=>tCalc(ECALC_PLAN,b)},
 {icon:"🍬",t:"Na corregido y osmolalidad",d:"Factor 1.6 y 2.4; osm efectiva, brecha y pseudohiponatremia",fn:b=>tCalc(ECALC_OSM,b)},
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
   ...(()=>{const caida=(+v.na||0)-(+v.meta||140),h=Math.max(24,Math.ceil(caida/10)*24);
     return[{lab:"Ritmo seguro (≤ 10 mEq/L al día)",val:def>0?def*1000/h:0,u:"mL/h",d:0,nivel:"ok",nota:"Bajar "+tN(caida,0)+" mEq/L toma ≥ "+h+" h en hipernatremia crónica (≤ 10–12 al día). Más pérdidas insensibles y las que continúen. Mide Na cada 4–6 h."},
      {lab:"Todo en 24 h",val:dia,u:"mL/h",d:0,nivel:caida>12?"bad":"ok",nota:caida>12?"Bajaría "+tN(caida,0)+" mEq/L en un día: riesgo de edema cerebral. Solo en hipernatremia aguda (< 48 h) documentada.":"La caída cabe en un día."}]})(),
   {lab:"Si corrigieras en 48 h",val:def*1000/48,u:"mL/h",d:0},
   {lab:"Aguda (<48 h) o posquirúrgica",val:"puedes bajar 1–2 mEq/L/h",nota:"Sin tiempo para osmoles idiogénicos el cerebro tolera la bajada rápida; aquí el riesgo es dejarla sin corregir"}]},
 formula:"ACT = peso × factor<br>Déficit de agua = ACT × (Na actual / Na deseado − 1)<br>Suma pérdidas insensibles y urinarias concurrentes; vuelve a medir el Na cada 4–6 h.<br>"+
  "<details><summary>¿10–12 al día sigue vigente?</summary>Es la recomendación clásica para la hipernatremia crónica y es lo que debes contestar en el examen. Una cohorte de 4265 adultos con Na ≥155 (Feigin, JAMA Netw Open 2023;6:e2335415) encontró <b>menor</b> mortalidad con corrección &gt;0.5 mEq/L/h y ninguna complicación neurológica atribuible: el daño documentado está en dejarla sin corregir, no en corregirla.</details>",
 ref:"CCN 7.ª ed. cap. 8; Adrogué/Madias JAMA 2022;328:280; Feigin, JAMA Netw Open 2023;6:e2335415"};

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
  {k:"lim",lab:"Límite en 24 h",v:8,opts:[[8,"8 mEq/L (habitual)"],[10,"10 mEq/L (tope duro)"],[6,"6 mEq/L (alto riesgo)"],[4,"4 mEq/L (muy alto riesgo)"]]},
  {k:"h",lab:"Horas a proyectar",u:"h",v:24}],
 calc:v=>{const act=EACT(v.peso,v.f),S=ESOL[v.sol]||ESOL.ss3,H=tCl(+v.h||24,1,48);
  const naT=t=>EBAL(act,+v.na||0,(v.ml/1000)*t,S.na+(S.k||0),(v.uv/1000)*t,+v.unak||0);
  const n6=naT(6),nH=naT(H),d24=naT(24)-v.na;const lim=+v.lim||8;
  const hCruce=(()=>{for(let t=1;t<=48;t++)if(naT(t)-v.na>lim)return t;return null})();
  return[{lab:"Na a las 6 h",val:n6,u:"mEq/L",d:1},
   {lab:"Na a las "+tN(H,0)+" h",val:nH,u:"mEq/L",d:1},
   {lab:"ΔNa proyectado en 24 h",val:d24,u:"mEq/L",d:1,nivel:d24>lim?"bad":(d24<4?"warn":"ok"),
    nota:d24>lim?"Sobrepasa tu límite: baja la infusión o repón agua":(d24<4?"Corrección lenta: se asocia a más mortalidad; apunta a 6–8":"Dentro del límite elegido")},
   {lab:"Hora en que cruza el límite",val:hCruce?hCruce+" h":"no cruza",nivel:hCruce?"warn":"ok",
    nota:"Ojo con la diuresis acuosa: si el estímulo de ADH desaparece, el Na sube solo mucho más rápido que esta curva"},
   {lab:"Balance de agua",val:(v.ml-v.uv)*24/1000,u:"L/24 h",d:2}]},
 pantalla:(x,v,R)=>{const act=EACT(v.peso,v.f),S=ESOL[v.sol]||ESOL.ss3,lim=+v.lim||8,na0=+v.na||0;
  x.fillStyle=TPAL.scr;x.fillRect(0,0,320,192);
  const X0=34,Y0=22,W=272,H=142,hmax=24;
  const nav=t=>EBAL(act,na0,(v.ml/1000)*t,S.na+(S.k||0),(v.uv/1000)*t,+v.unak||0);
  let lo=na0-1,hi=Math.max(na0+lim+2,nav(hmax)+1);if(!isFinite(hi))hi=na0+12;if(hi-lo<6)hi=lo+6;
  const px=t=>X0+W*t/hmax,py=n=>Y0+H-H*((n-lo)/(hi-lo));
  pB(x,X0,Y0,W,H,"#071a2a","#23405c");
  x.strokeStyle="#15314a";for(let t=4;t<hmax;t+=4){x.beginPath();x.moveTo(px(t),Y0);x.lineTo(px(t),Y0+H);x.stroke()}
  // límite seguro
  x.strokeStyle=TPAL.warn;x.setLineDash([4,3]);x.beginPath();x.moveTo(px(0),py(na0+lim));x.lineTo(px(hmax),py(na0+lim));x.stroke();x.setLineDash([]);
  // piso de 4 mEq/L (corrección insuficiente)
  x.strokeStyle=TPAL.dim;x.setLineDash([2,4]);x.beginPath();x.moveTo(px(0),py(na0+4));x.lineTo(px(hmax),py(na0+4));x.stroke();x.setLineDash([]);
  // curva proyectada
  x.strokeStyle=TPAL.ok;x.lineWidth=2;x.beginPath();
  for(let t=0;t<=hmax;t++){const n=nav(t);if(!isFinite(n))break;const Y=tCl(py(n),Y0,Y0+H);t?x.lineTo(px(t),Y):x.moveTo(px(t),Y)}
  x.stroke();x.lineWidth=1;
  pTxt(x,"Na PROYECTADO vs LIMITE",X0,8,TPAL.txt,10);
  pTxt(x,tN(hi,0),4,Y0-2,TPAL.dim,9);pTxt(x,tN(lo,0),4,Y0+H-8,TPAL.dim,9);
  pTxt(x,"0 h",X0,Y0+H+4,TPAL.dim,9);pTxt(x,"12 h",px(12)-8,Y0+H+4,TPAL.dim,9);pTxt(x,"24 h",px(24)-16,Y0+H+4,TPAL.dim,9);
  pTxt(x,"limite +"+tN(lim,0),px(hmax)-62,py(na0+lim)-10,TPAL.warn,9);
  pTxt(x,"piso +4",X0+4,py(na0+4)+2,TPAL.dim,8);
  const fin=nav(24);if(isFinite(fin)){const Yf=tCl(py(tCl(fin,lo,hi))+4,Y0+2,Y0+H-12);
   pTxt(x,"24 h: "+tN(fin,1),px(hmax)-96,Yf,fin-na0>lim?TPAL.bad:TPAL.ok,10)}},
 formula:"Na(t) = [ACT·Na₀ + V<sub>inf</sub>·(Na+K)<sub>inf</sub> − V<sub>orina</sub>·(Na+K)<sub>orina</sub>] / (ACT + V<sub>inf</sub> − V<sub>orina</sub>)<br>"+
  "Es Adrogué-Madias con la orina incluida (balance de tonicidad de Barsoum-Levine). Vuelve a medir el Na cada 2–4 h: la fórmula no sabe cuándo se apaga la ADH.<br>"+
  "<details><summary>Techo y piso: evidencia 2023–2025</summary>Techo clásico 8–10 mEq/L/24 h (4–8 en alto riesgo). Dos trabajos recientes obligan a poner también un <b>piso</b>: en 3274 pacientes con Na &lt;120 (Seethapathy, NEJM Evid 2023) corregir &lt;6 mEq/L/24 h se asoció a más mortalidad, y 5 de los 7 casos de mielinólisis ocurrieron con ritmos ≤8; el metaanálisis de 16 cohortes y 11 811 pacientes (Ayus, JAMA Intern Med 2025;185:38) repitió el hallazgo. Lectura práctica: apunta a 6–8 mEq/L el primer día, no a 2, y vigila los factores de riesgo (K bajo, alcohol, desnutrición, hepatopatía) más que la cifra.</details>",
 ref:"Barsoum & Levine, NDT 2002; guía europea 2014; Seethapathy, NEJM Evid 2023; Ayus, JAMA Intern Med 2025;185:38"};

const ECALC_OSM={id:"osm",titulo:"Na corregido y osmolalidad",
 intro:"Con hiperglucemia el Na medido está diluido: corrígelo antes de llamarle hiponatremia verdadera.",
 campos:[{k:"na",lab:"Na medido",u:"mEq/L",v:128},{k:"glu",lab:"Glucosa",u:"mg/dL",v:600},
  {k:"bun",lab:"BUN",u:"mg/dL",v:18},{k:"osmM",lab:"Osm medida",u:"mOsm/kg",v:0},
  {k:"etoh",lab:"Etanol",u:"mg/dL",v:0},{k:"tg",lab:"Triglicéridos",u:"mg/dL",v:0}],
 calc:v=>{const ex=((+v.glu||0)-100)/100;const c16=(+v.na||0)+1.6*ex,c24=(+v.na||0)+2.4*ex;
  const osm=2*(+v.na||0)+(+v.glu||0)/18+(+v.bun||0)/2.8+(+v.etoh||0)/3.7;
  const ef=2*(+v.na||0)+(+v.glu||0)/18;const br=(+v.osmM||0)>0?(+v.osmM-osm):null;
  const R=[{lab:"Na corregido (factor 1.6)",val:c16,u:"mEq/L",d:1},
   {lab:"Na corregido (factor 2.4)",val:c24,u:"mEq/L",d:1,nivel:c24>=135?"ok":"warn",
    nota:"El 2.4 (Hillier) ajusta mejor con glucosa >400 mg/dL; el 1.6 es el clásico de Katz"},
   {lab:"Osmolalidad calculada",val:osm,u:"mOsm/kg",d:0},
   {lab:"Osmolalidad efectiva (tonicidad)",val:ef,u:"mOsm/kg",d:0,nivel:ef<275?"warn":"ok",
    nota:ef<275?"Hipotónica: hiponatremia verdadera":"No hipotónica: pseudo o translocacional"},
   br==null?{lab:"Brecha osmolar",val:"mide la osm sérica"}:
    {lab:"Brecha osmolar",val:br,u:"mOsm/kg",d:0,nivel:br>10?"bad":"ok",nota:br>10?"Busca alcohol tóxico, manitol, glicina o pseudohiponatremia":"Normal (<10)"}];
  if((+v.tg||0)>1000)R.push({lab:"Pseudohiponatremia probable",val:"triglicéridos muy altos",nivel:"bad",
   nota:"Con TG >1000 mg/dL o paraproteínas el fotómetro indirecto diluye: pide Na por electrodo directo (gasometría) antes de tratar"});
  else R.push({lab:"¿Pseudohiponatremia?",val:"descártala si hay TG altos o mieloma",
   nota:"Osm medida normal con Na bajo = artefacto; el electrodo directo de la gasometría da el valor real"});
  return R},
 formula:"Na corregido = Na + 1.6 × (glucosa − 100)/100 &nbsp;(o × 2.4)<br>"+
  "Osm calculada = 2·Na + glucosa/18 + BUN/2.8 (+ etanol/3.7)<br>Osm efectiva = 2·Na + glucosa/18 (la urea cruza la membrana: no da tonicidad)<br>"+
  "Brecha osmolar = medida − calculada (normal <10 mOsm/kg).<br>"+
  "<details><summary>Las tres hiponatremias no hipotónicas</summary><b>Pseudo</b> (osm medida normal): triglicéridos &gt;1000, colesterol muy alto, mieloma o inmunoglobulina IV; el Na real es normal. <b>Translocacional</b> (osm alta): glucosa, manitol, sorbitol o glicina; el agua sale de la célula y el Na baja de verdad, pero la célula no se hincha. <b>Hipotónica</b>: la única que exige salina 3 %.</details>",
 ref:"Katz, N Engl J Med 1973; Hillier, Am J Med 1999;106:399; CCN 7.ª ed. cap. 8"};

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
   {lab:"Empagliflozina 25 mg/d",val:"adyuvante en estudio",nota:"ECA cruzado de 4 semanas: +4.1 mEq/L sobre placebo (JASN 2023); aún no es tratamiento estándar"},
   {lab:"Carga osmolar necesaria",val:(+v.uosm||0)*1.5/1000,u:"L de orina si tomas 1.5 L",d:2,
    nota:"Para orinar 1.5 L con esa Osm urinaria hacen falta esos mOsm al día"}]},
 formula:"Furst = (Na<sub>o</sub> + K<sub>o</sub>) / Na<sub>p</sub>. &gt;1: la orina es más «salada» que el plasma → la restricción sola fracasa.<br>"+
  "Opciones crónicas: restricción, urea 15–30 g/d, furosemida + NaCl, tolvaptán (vigilar corrección rápida y hepatotoxicidad; no en cirrosis), empagliflozina como adyuvante en estudio.<br>"+
  "<details><summary>Evidencia de la empagliflozina</summary>Dos ensayos de Basilea: hospitalizados con restricción &lt;1 L, 4 días, +10 vs +7 mmol/L (JASN 2020;31:615); ambulatorios con SIADH crónica, cruzado doble ciego de 4 semanas, +4.1 mEq/L (IC 95 % 1.7–6.5) y mejor MoCA (JASN 2023;34:322). Son 88 y 14 pacientes: adyuvante prometedor, no de primera línea.</details>",
 ref:"Guía europea 2014; Adrogué/Madias JAMA 2022;328:280; Refardt, JASN 2020;31:615 y 2023;34:322"};

function eRescate(back){tLamina("RESCATE DE SOBRECORRECCIÓN",[
 {t:"Sobrecorrección: el Na subió >10 mEq/L en 24 h (>8 si hay alto riesgo). Riesgo: desmielinización osmótica a los 2–6 días. Baja el Na otra vez.",
  dib:(x,f)=>{pFondo(x);const n=Math.min(1,(f%60)/40);eGrafNa(x,2,2,110,82,[{fn:t=>12*t,c:TPAL.bad,n}],{max:14,marcas:[[10,TPAL.bad,"10"],[8,TPAL.warn,"8"]]});
   pEti(x,"+12",100,10,TPAL.bad);pCerebro(x,136,24);pO(x,136,36,4,3,"#e05a6a");pTxt(x,"2-6 días",136,48,TPAL.amar,5,{al:"c"});pChip(x,"BÁJALO",116,60,40,true,TPAL.bad);pRot(x,"se pasó: hay que re-bajar")}},
 {t:"Reactiva: ya se pasó. Glucosado 5 % 6 mL/kg en 1–2 h baja el Na ~2 mEq/L; repite hasta volver a la meta. Añade desmopresina 2 µg IV c/6–8 h si sigue subiendo.",
  dib:(x,f)=>{pFondo(x);pBolsa(x,10,8,TPAL.azul,1-((f%40)/40)*.6);pTxt(x,"D5",16,32,TPAL.txt,8,{al:"c"});pTxt(x,"6 mL/kg",16,42,TPAL.txt,5,{al:"c"});
   for(let i=0;i<3;i++){const p=((f*2+i*12)%36)/36;pGota(x,30+p*36,20)}pCuerpoAgua(x,70,10,.6);
   pPanel(x,104,10,52,34,"#16283f");pTxt(x,"Na",130,14,TPAL.dim,5,{al:"c"});const v=134-2*Math.min(1,(f%40)/30);pTxt(x,tN(v,0),130,24,v<133?TPAL.ok:TPAL.bad,8,{al:"c"});
   pChip(x,"+ dDAVP 2 µg",96,50,60,((f>>4)%2)===1,TPAL.amar);pRot(x,"D5 6 mL/kg: -2 mEq/L")}},
 {t:"Proactiva: en alto riesgo das desmopresina al detectar diuresis acuosa (>100 mL/h con orina diluida) y frenas la subida antes de pasarte.",
  dib:(x,f)=>{pFondo(x);pOrina(x,14,18,"#f6f6d0",.3+((f%40)/40)*.6);pTxt(x,">100 mL/h",4,38,TPAL.warn,5);pTxt(x,"Uosm <100",4,45,TPAL.warn,5);
   pFlecha(x,34,28,56,28,TPAL.txt);pAct(x,"adh","",70,28,2);pTxt(x,"dDAVP",70,40,TPAL.amar,5,{al:"c"});pFlecha(x,84,28,100,28,TPAL.txt);
   pAct(x,"aqp2","",112,28,2);pTxt(x,"orina ↓",112,42,TPAL.ok,5,{al:"c"});eGrafNa(x,4,56,152,28,[{fn:t=>t<.5?14*t:7,c:TPAL.ok}],{max:12});pRot(x,"frena antes de pasarte")}},
 {t:"Clamp: desmopresina c/6–8 h desde el inicio + salina 3 % calculada. Controlas tú la velocidad porque apagas la diuresis acuosa. Vigila: el agua libre que des sí retiene.",
  dib:(x,f)=>{pFondo(x);pAct(x,"adh","",20,22,2);pTxt(x,"dDAVP fija",20,34,TPAL.amar,5,{al:"c"});pTxt(x,"+",44,20,TPAL.txt,8);pBolsa(x,54,10,TPAL.rojo,.8);pTxt(x,"3 %",60,34,TPAL.bad,5,{al:"c"});
   pPanel(x,84,8,72,30,"#16283f");pTxt(x,"perilla",120,10,TPAL.dim,5,{al:"c"});const a=-2.4+((f%40)/40)*1.6;pC(x,120,26,7,"#9aa3ad");pL(x,120,26,120+Math.cos(a)*6,26+Math.sin(a)*6,PXO,2);
   eGrafNa(x,4,44,152,40,[{fn:t=>7*t,c:TPAL.ok}],{max:12,banda:[6,8]});pChip(x,"agua libre: ojo",86,46,66,((f>>4)%2)===1,TPAL.warn);pRot(x,"tú controlas la velocidad")}},
 {t:"Alto riesgo de desmielinización: Na ≤105, hipopotasemia, alcoholismo, desnutrición, hepatopatía. En ellos 5 de 7 casos de la serie de 2023 ocurrieron con ritmos ≤8.",
  dib:(x,f)=>{pFondo(x);const L=[["Na ≤105","na"],["hipoK","k"],["alcohol",""],["desnutrición",""],["hepatopatía",""]];
   L.forEach(([s,i],k)=>{const on=(f>>3)%L.length===k;pPanel(x,6,4+k*16,100,14,on?"#5a2030":"#16283f");if(i)eIon(x,i,14,11+k*16);else pBola(x,14,11+k*16,2,on?TPAL.bad:TPAL.dim);pTxt(x,s,24,7+k*16,on?TPAL.blanco:TPAL.txt,8)});
   pCerebro(x,134,30);pChip(x,"techo 8",112,50,44,true,TPAL.warn);pRot(x,"alto riesgo: techo 8")}},
 {t:"Y el otro error: quedarse corto. Corregir menos de 6 mEq/L el primer día se asoció a más mortalidad en 3274 y en 11 811 pacientes. Apunta a 6–8, no a 2.",
  dib:(x,f)=>{pFondo(x);const n=Math.min(1,(f%60)/40);eGrafNa(x,2,2,112,82,[{fn:t=>2*t,c:TPAL.dim,n},{fn:t=>7*t,c:TPAL.ok,n}],{max:12,banda:[6,8],marcas:[[8,TPAL.warn,"8"],[6,TPAL.ok,"6"]]});
   pEti(x,"+2: corto",84,62,TPAL.dim);pPanel(x,116,4,42,40,"#16283f");pTxt(x,"<6 el",137,7,TPAL.txt,5,{al:"c"});pTxt(x,"día 1:",137,15,TPAL.txt,5,{al:"c"});pTxt(x,"más",137,25,TPAL.bad,8,{al:"c"});pTxt(x,"muerte",137,34,TPAL.bad,5,{al:"c"});pDato(x,116,48,42,"n","3274",TPAL.txt);pRot(x,"meta 6-8, no 2")}}
],back)}

/* ================= POTASIO ================= */
function eKMenu(back){tMenu("🍌 POTASIO","El K plasmático no mide el K corporal: primero piensa si hay desplazamiento transcelular.",[
 {icon:"🧮",t:"TTKG, K/Cr y déficit",d:"Con su limitación actual",fn:b=>tCalc(ECALC_K,b)},
 {icon:"🚨",t:"Hiperpotasemia escalonada",d:"Calcio, insulina, β2, quelantes, diálisis",fn:b=>tCalc(ECALC_HIPERK,b)}],back)}

const ECALC_K={id:"kdx",titulo:"TTKG, K/Cr y déficit",
 intro:"Primero define si la pérdida es renal o extrarrenal. El TTKG ya no se considera válido como «gradiente»; úsalo solo como apoyo.",
 campos:[{k:"pk",lab:"K plasmático",u:"mEq/L",v:2.8},{k:"uk",lab:"K urinario",u:"mEq/L",v:35},
  {k:"uosm",lab:"Osm urinaria",u:"mOsm/kg",v:600},{k:"posm",lab:"Osm plasmática",u:"mOsm/kg",v:290},
  {k:"ucr",lab:"Creatinina urinaria",u:"mg/dL",v:60},{k:"peso",lab:"Peso",u:"kg",v:70}],
 calc:v=>{const ttkg=((+v.uk||0)/(+v.pk||1))/((+v.uosm||0)/(+v.posm||1));
  const kcrG=(+v.uk||0)/((+v.ucr||1)/100);           // mEq de K por gramo de creatinina (mg/dL ÷ 100 = g/L)
  const kcrM=(+v.uk||0)/((+v.ucr||1)*88.4/1000);// mEq/mmol (mg/dL × 88.4 / 1000 = mmol/L)
  const hipo=(+v.pk||0)<3.5;const defi=hipo?((4-(+v.pk||0))*(+v.peso||70)*4.5):0;
  const clas=hipo?((3.5-(+v.pk||0))/0.3)*100:0;
  const valido=(+v.uosm>+v.posm)&&(+v.uk>0);
  return[{lab:"TTKG",val:ttkg,d:1,nivel:!valido?"":hipo?(ttkg>3?"bad":"ok"):(ttkg<7?"bad":"ok"),
    nota:!valido?"No interpretable: la orina no está concentrada (Osm orina ≤ plasma). Usa el cociente K/Cr.":hipo?(ttkg>3?"Pérdida renal de K (>3 con hipopotasemia)":"Respuesta renal adecuada: pérdida extrarrenal"):
      (ttkg<7?"Respuesta aldosterónica insuficiente (hipoaldosteronismo, fármacos)":"Respuesta renal conservada")},
   {lab:"Válido solo si",val:((+v.uosm>+v.posm)&&(+v.uk>0))?"Osm orina > plasma ✔":"Osm orina ≤ plasma ✘",
    nivel:(+v.uosm>+v.posm)?"ok":"warn",nota:"Limitación: supone que no se reabsorben osmoles (urea) en el colector medular; Kamel y Halperin lo retiraron de su propia enseñanza"},
   {lab:"K/Cr urinaria",val:kcrG,u:"mEq/g",d:0,nivel:hipo?(kcrG>13?"bad":"ok"):"",
    nota:hipo?(kcrG>13?"Pérdida renal (>13 mEq/g o >1.5 mEq/mmol)":"Pérdida extrarrenal o baja ingesta"):"Interpreta con el contexto clínico"},
   {lab:"K/Cr (unidades SI)",val:kcrM,u:"mEq/mmol",d:1},
   {lab:"Déficit por la regla clásica",val:hipo?tN(Math.round(clas/50)*50,0)+" mEq aprox.":"sin déficit",
    nota:"Sterns 1981: cada 100 mEq de déficit baja el K ~0.3 mEq/L entre 3 y 4; abajo de 3 la caída es mucho mayor por mEq"},
   {lab:"Regla de dedo (no validada)",val:defi,u:"mEq",d:0,
    nota:"(4 − K) × peso × 4.5 es una aproximación de pizarrón, sin validación publicada: úsala solo para pedir la reposición inicial, nunca como meta a infundir"},
   {lab:"Vía sugerida",val:hipo?((+v.pk<2.5)?"IV 10–20 mEq/h con monitor":"Oral 40–80 mEq/d en tomas"):"No hay hipopotasemia",
    nota:"Nunca en glucosado (la insulina mete más K a la célula); corrige el Mg o el K no sube"}]},
 formula:"TTKG = (K<sub>o</sub>/K<sub>p</sub>) / (Osm<sub>o</sub>/Osm<sub>p</sub>) — válido con Osm<sub>o</sub> &gt; Osm<sub>p</sub> y Na<sub>o</sub> &gt;25 mEq/L.<br>"+
  "K/Cr urinaria &gt;13 mEq/g (&gt;1.5 mEq/mmol) o K urinario de 24 h &gt;25–30 mEq = pérdida renal.<br>"+
  "<details><summary>Déficit de K: qué es cierto</summary>No existe una fórmula validada. El dato duro es el de Sterns (Medicine 1981;60:339): con K entre 3 y 4, cada 0.3 mEq/L de descenso ≈ 100 mEq de déficit (≈200–400 mEq por cada mEq/L); con K &lt;3 la relación se vuelve francamente no lineal y el déficit puede pasar de 600 mEq. Cualquier número que te dé esta pantalla es orientativo: repón por dosis y vuelve a medir, no «completes el déficit calculado».</details>"+
  "<details><summary>Algoritmo actual</summary>KDIGO 2020 propone ir por el contexto clínico (fármacos, ácido-base, presión, Mg) y usar K/Cr o K de 24 h; el TTKG queda como herramienta histórica.</details>",
 ref:"KDIGO Controversies potasio, Kidney Int 2020;97:42; Sterns, Medicine 1981;60:339; CCN 7.ª ed. cap. 9"};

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
  R.push({lab:"0 · ¿Es real?",val:"descarta pseudohiperpotasemia",
   nota:"Hemólisis, torniquete con puño apretado, plaquetas >500 mil o leucocitos >100 mil: repite con muestra de gasometría antes de tratar"});
  R.push({lab:"1 · Gluconato de calcio 10 %",val:ecg>=1?"30 mL IV en 10 min":"no indicado si ECG normal",nivel:ecg>=1?"bad":"",
   nota:"30 mL = 6.8 mmol = 10 mL de cloruro de calcio 10 % (alerta MHRA 2023 por subdosificación con 10 mL de gluconato); repite a los 5–10 min si persisten los cambios; dura 30–60 min"});
  R.push({lab:"2 · Insulina rápida + glucosa",val:"10 U + 25 g IV en 15 min",nivel:"warn",
   nota:"Baja el K 0.6–1.2 mEq/L a los 30–60 min. Si la glucosa basal es <126 mg/dL, sigue glucosado 10 % 50 mL/h por 5 h; vigila glucemia 6 h"});
  R.push({lab:"Dosis ajustada al peso",val:0.1*(+v.peso||0),u:"U (0.1 U/kg)",d:1,
   nota:"Opción de menor hipoglucemia en TFG baja o peso bajo; la hipoglucemia aparece hasta en 1 de cada 5"});
  R.push({lab:"3 · Salbutamol nebulizado",val:"10–20 mg",nota:"Baja 0.5–1 mEq/L; es adyuvante, no monoterapia, y 4 de cada 10 no responden"});
  R.push({lab:"4 · Bicarbonato",val:(+v.hco3||99)<22?"solo con acidosis metabólica":"no indicado",nivel:(+v.hco3||99)<22?"warn":"",
   nota:"No baja el K de forma aguda por sí mismo; útil como tratamiento de la acidosis, no como rescate"});
  R.push({lab:"5 · Quelante",val:"SZC 10 g c/8 h × 48 h · patirómero 8.4 g/d",
   nota:"SZC baja ~0.7 mEq/L en 4 h; patirómero es más lento (7 h). El poliestireno (Kayexalate/Resonium) ya no tiene lugar en la fase aguda"});
  R.push({lab:"6 · Diálisis",val:(grave&&(+v.tfg||99)<15)?"prepárala ya":"si refractaria, oliguria o lisis",
   nivel:(grave&&(+v.tfg||99)<15)?"bad":"",nota:"Rebote a las 1–6 h por redistribución: vuelve a medir el K"});
  R.push({lab:"Y además",val:"revisa fármacos y la causa",nota:"IECA/ARA, espironolactona, AINE, trimetoprima, heparina, tacrolimús y β-bloqueador; estreñimiento, dieta y sangrado digestivo"});
  return R},
 formula:"<b>Secuencia:</b> calcio (membrana) → insulina-glucosa y β2 (desplazamiento) → quelante, diurético o diálisis (eliminación).<br>"+
  "<details><summary>Detalle de dosis</summary>Gluconato de calcio 10 % 30 mL IV en 10 min (o cloruro de calcio 10 % 10 mL por vía central), repetible. Insulina regular 10 U con 25 g de glucosa (50 mL de glucosado al 50 %) en 15 min, o 0.1 U/kg; si la glucosa previa es &lt;126 mg/dL (7 mmol/L), glucosado 10 % a 50 mL/h durante 5 h y glucemia capilar por 6 h. Salbutamol 10–20 mg nebulizado. SZC 10 g VO c/8 h × 48 h, luego 5–10 g/d; patirómero 8.4 g/d. La furosemida ayuda solo si hay diuresis.</details>"+
  "<details><summary>Qué cambió en 2026</summary>La actualización de julio de 2026 de la UKKA degradó el nivel de evidencia del calcio IV tras la revisión sistemática de ILCOR (marzo de 2025) —sigue indicado con ECG alterado, pero el soporte es débil—, amplió el uso de los quelantes nuevos a la hiperpotasemia moderada además de la grave y alineó el SZC con la evaluación de NICE de abril de 2026 (ERC 3b–5 o insuficiencia cardiaca con K ≥5.5 persistente). No cambió las dosis de insulina-glucosa ni el umbral de glucosa de 7 mmol/L.</details>",
 ref:"UK Kidney Association 2023, actualización julio 2026; MHRA/NatPSA 2023/007 (calcio); KDIGO, Kidney Int 2020;97:42"};

/* ================= CALCIO, FÓSFORO Y MAGNESIO ================= */
function eCaMenu(back){tMenu("🦴 CALCIO · FÓSFORO · MAGNESIO","Corrige por albúmina solo como aproximación: en ERC y en el paciente grave el ionizado manda.",[
 {icon:"🧮",t:"Calcio corregido",d:"Albúmina, ionizado y hipercalcemia",fn:b=>tCalc(ECALC_CA,b)},
 {icon:"🧪",t:"FEMg · FEPO4 · TmP/GFR",d:"¿La pérdida es renal?",fn:b=>tCalc(ECALC_FE,b)},
 {icon:"💊",t:"Reposición de Mg y PO4",d:"Dosis, velocidades e hipermagnesemia",fn:b=>tCalc(ECALC_REP,b)},
 {icon:"⚡",t:"Hipocalcemia aguda",d:"Tetania, posparatiroidectomía, hueso hambriento",fn:b=>tCalc(ECALC_HIPOCA,b)},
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
  R.push({lab:"Efecto del pH",val:dph*0.5,u:"mmol/L de ionizado",d:2,
   nota:"La alcalosis aumenta la unión a albúmina y baja el ionizado (≈0.05 mmol/L por cada 0.1 de pH): tetania con calcio total normal"});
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
  return[{lab:"FEMg",val:femg,u:"%",d:1,nivel:femg>4?"bad":(femg>2?"warn":"ok"),
    nota:femg>2?"Pérdida renal (>2 % con hipomagnesemia; >4 % es inequívoco): diurético, cisplatino, anfotericina, Gitelman":"Pérdida digestiva o baja ingesta (IBP, diarrea, alcohol)"},
   {lab:"Se divide entre 0.7 porque",val:"solo 70 % del Mg se filtra",nota:"El 30 % va unido a proteína y no se filtra"},
   {lab:"FEPO4",val:fepo,u:"%",d:1,nivel:(+v.ppo4<2.5&&fepo>5)?"bad":"ok",
    nota:(+v.ppo4<2.5&&fepo>5)?"Fosfaturia inapropiada: FGF23 (carboximaltosa férrica, osteomalacia tumoral), hiperparatiroidismo, Fanconi, tenofovir":"Reabsorción conservada"},
   {lab:"TRP",val:trp*100,u:"%",d:0},
   {lab:"TmP/GFR",val:tmp,u:"mg/dL",d:2,nivel:tmp<2.5?"warn":"ok",
    nota:"Normal 2.5–4.2 mg/dL (0.8–1.35 mmol/L); bajo = umbral renal de fosfato reducido (nomograma de Walton-Bijvoet)"}]},
 formula:"FEMg = (Mg<sub>o</sub> × Cr<sub>p</sub>) / (0.7 × Mg<sub>p</sub> × Cr<sub>o</sub>) × 100<br>"+
  "FEPO4 = (PO4<sub>o</sub> × Cr<sub>p</sub>) / (PO4<sub>p</sub> × Cr<sub>o</sub>) × 100 &nbsp;· TRP = 1 − FEPO4<br>"+
  "TmP/GFR = TRP × PO4<sub>p</sub> si TRP ≤0.86; si TRP &gt;0.86 → [0.3·TRP/(1 − 0.8·TRP)] × PO4<sub>p</sub>. Usa muestra en ayuno de la primera orina.<br>"+
  "<details><summary>Hipofosfatemia por hierro IV</summary>La carboximaltosa férrica eleva el FGF23 intacto y provoca fosfaturia: hipofosfatemia en la mayoría de los tratados (hasta 90 % en algunas series frente a &lt;10 % con derisomaltosa férrica), a veces sintomática o con osteomalacia tras dosis repetidas. Mide el fósforo antes y 2 semanas después, y cambia de formulación si se repite.</details>",
 ref:"Walton & Bijvoet, Lancet 1975; Glaspy, Adv Ther 2021;38:3531; CCN 7.ª ed., cap. 10–11"};

const ECALC_REP={id:"rep",titulo:"Reposición de Mg y PO4",
 intro:"En hipopotasemia refractaria revisa siempre el Mg: sin Mg no se cierra el ROMK y el K se sigue perdiendo.",
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70},{k:"mg",lab:"Mg plasmático",u:"mg/dL",v:1.1},
  {k:"po4",lab:"Fósforo",u:"mg/dL",v:1.3},{k:"tfg",lab:"TFGe",u:"mL/min/1.73 m²",v:70}],
 calc:v=>{const P=+v.peso||70,mg=+v.mg||0,po=+v.po4||0,tfg=+v.tfg||90;
  const mmolBajo=po<1?0.32*P:(po<1.5?0.24*P:(po<2.5?0.16*P:0));
  const R=[{lab:"Magnesio: gravedad",val:mg<1?"grave":(mg<1.8?"leve-moderada":(mg>2.6?"alto":"normal")),nivel:mg<1?"bad":(mg<1.8?"warn":(mg>2.6?"warn":"ok"))},
   {lab:"Sulfato de Mg IV",val:mg<1?"4–8 g en 12–24 h":(mg<1.8?"1–2 g en 1–2 h":"no requiere"),
    nota:tfg<30?"Con TFG <30 usa la mitad de la dosis y vigila reflejos":"Infusión lenta: el bolo rápido se orina"},
   {lab:"Mg oral de mantenimiento",val:"óxido o lactato 300–600 mg/d de Mg elemental",nota:"La diarrea limita la dosis; en pérdida renal añade amilorida 5–10 mg/d"},
   {lab:"Fósforo: gravedad",val:po<1?"grave":(po<1.5?"moderada":(po<2.5?"leve":"normal")),nivel:po<1?"bad":(po<2.5?"warn":"ok"),
    nota:"Grave <1 mg/dL (<0.32 mmol/L): arritmia, rabdomiólisis, falla ventilatoria y hemólisis"},
   {lab:"Vía de elección",val:po<2.5?"enteral si tolera la vía oral":"ninguna",
    nota:"Un ECA de no inferioridad mostró que el fosfato enteral iguala al IV; el IV se reserva para <1 mg/dL, síntomas o intolerancia digestiva"},
   {lab:"Fosfato IV total",val:mmolBajo?tN(mmolBajo,0)+" mmol (≈"+tN(mmolBajo/P,2)+" mmol/kg)":"no requiere",
    nota:"0.16–0.32 mmol/kg por tanda (hasta 0.5 mmol/kg en el muy grave), en fracciones de ≤10 mmol diluidas y pasadas en 4–6 h"},
   {lab:"Velocidad máxima",val:"≤10 mmol cada 4–6 h",nivel:"warn",
    nota:"El bolo rápido precipita calcio: hipocalcemia ionizada con tetania, arritmia y lesión renal. Vigila Ca, K (el fosfato de potasio aporta ~1.5 mEq de K por mmol) y Mg"},
   {lab:"Fosfato oral",val:"1–3 g/d de fósforo elemental en 3–4 tomas",nota:"Produce diarrea; en realimentación conviene empezar antes de subir las calorías"},
   {lab:"Recuerda",val:"primero el Mg, luego el K",nota:"La hipomagnesemia perpetúa hipopotasemia e hipocalcemia (PTH baja o resistente)"}];
  if(mg>2.6)R.push({lab:"Hipermagnesemia",val:mg>4.8?"gluconato de calcio 1–2 g IV":"suspende la fuente",nivel:mg>4.8?"bad":"warn",
   nota:"Casi siempre es ERC + laxante, antiácido o sulfato obstétrico. Hiporreflexia 4–6, paro respiratorio e íleo >7, bloqueo y paro >12 mg/dL: calcio IV, suero con furosemida y diálisis si hay ERC"});
  return R},
 formula:"Fosfato IV: 0.16–0.32 mmol/kg por tanda (hasta 0.5 mmol/kg si &lt;1 mg/dL con ventilación), en fracciones de ≤10 mmol en 4–6 h; prefiere la vía enteral si tolera.<br>"+
  "Sulfato de magnesio: 1–2 g (8–16 mEq) en 1–2 h; en grave 4–8 g en 12–24 h. 1 g de sulfato de Mg = 98 mg de Mg elemental = 8.1 mEq.<br>"+
  "Conversión del fósforo: 1 mmol = 31 mg = 3.1 mg/dL × (volumen); 1 mg/dL = 0.323 mmol/L.<br>"+
  "<details><summary>Por qué bajó la dosis «0.3–0.6 mmol/kg»</summary>Esa cifra viene de protocolos antiguos de UCI con infusión en 6–12 h. Las revisiones actuales (Ramanan, J Clin Med 2024;13:7165) parten de ampolletas de 10 mmol diluidas y pasadas en 4–6 h, tratan con seguridad solo la hipofosfatemia grave (&lt;0.3 mmol/L ≈ 1 mg/dL) y recuerdan que ningún ensayo ha mostrado beneficio de normalizar la hipofosfatemia leve. El límite real no es mmol/kg, sino la velocidad: ≤10 mmol por tanda.</details>",
 ref:"Ramanan, J Clin Med 2024;13:7165; ASPEN, Nutr Clin Pract 2020;35:178; CCN 7.ª ed., cap. 11"};

const ECALC_HIPOCA={id:"hipoca",titulo:"Hipocalcemia aguda",
 intro:"Trata por síntomas y por calcio ionizado, no por el total. Tetania, laringoespasmo, convulsión o QT largo = calcio IV ya.",
 campos:[{k:"ion",lab:"Calcio ionizado",u:"mmol/L",v:0.88},{k:"ca",lab:"Calcio total",u:"mg/dL",v:6.8},
  {k:"peso",lab:"Peso",u:"kg",v:62},{k:"mg",lab:"Mg plasmático",u:"mg/dL",v:1.6},
  {k:"ctx",lab:"Contexto",v:"ptx",opts:[["ptx","Posparatiroidectomía"],["qx","Posoperatorio de tiroides"],["cit","Citrato (aféresis, TRRC, transfusión)"],["otro","Otro (pancreatitis, rabdomiólisis, fármaco)"]]}],
 calc:v=>{const io=+v.ion||0,P=+v.peso||70;
  const R=[{lab:"Gravedad",val:io<0.9?"grave":(io<1.1?"moderada":"leve"),nivel:io<0.9?"bad":(io<1.15?"warn":"ok"),
    nota:"Signos: Chvostek y Trousseau, parestesias peribucales, QT largo; el laringoespasmo y la convulsión son urgencia"},
   {lab:"Bolo IV",val:"1–2 g de gluconato de calcio 10 % en 10–20 min",nivel:io<0.9?"bad":"",
    nota:"1 g de gluconato al 10 % = 90 mg de calcio elemental; diluido en 50–100 mL de glucosado, nunca en bicarbonato ni con fosfato en la misma vía"},
   {lab:"Infusión de mantenimiento",val:tN(0.5*P,0)+"–"+tN(1.5*P,0)+" mg/h de calcio elemental",d:0,
    nota:"0.5–1.5 mg/kg/h (≈10–15 g de gluconato en 1 L para 24 h) por vía central si se puede; mide el ionizado cada 4–6 h"},
   {lab:"Magnesio",val:(+v.mg||0)<1.8?"repónlo primero":"normal",nivel:(+v.mg||0)<1.8?"bad":"ok",
    nota:"Con Mg bajo la PTH no se secreta y no responde: el calcio no se sostiene hasta corregir el Mg"},
   {lab:"Vitamina D activa",val:"calcitriol 0.5–2 µg/d",nota:"Imprescindible para que el calcio oral se absorba; el carbonato de calcio se da con alimentos, 1–4 g/d de calcio elemental"}];
  if(v.ctx==="ptx")R.push({lab:"Hueso hambriento",val:"vigila Ca, PO4 y Mg c/6–12 h",nivel:"warn",
   nota:"Hipocalcemia con PTH no suprimida más hipofosfatemia e hipomagnesemia, desde el día 1–3 y por semanas. Riesgo alto: fosfatasa alcalina y PTH muy altas antes de operar, tumores pardos, paciente joven en diálisis"});
  if(v.ctx==="cit")R.push({lab:"Intoxicación por citrato",val:"cociente Ca total / ionizado >2.5",nivel:"warn",
   nota:"Baja o suspende el citrato, repón calcio por la vía de retorno y mide los dos calcios; en falla hepática el citrato no se metaboliza"});
  if(v.ctx==="qx")R.push({lab:"Posoperatorio de tiroides",val:"PTH a las 4–6 h orienta",
   nota:"PTH <15 pg/mL predice hipocalcemia sintomática: inicia calcio y calcitriol sin esperar los síntomas"});
  return R},
 formula:"Gluconato de calcio 10 %: 1 g = 10 mL = 90 mg de calcio elemental (2.26 mmol). Cloruro de calcio 10 %: 1 g = 273 mg de calcio elemental (solo por vía central).<br>"+
  "Bolo 1–2 g en 10–20 min diluido → infusión 0.5–1.5 mg/kg/h de calcio elemental titulada por ionizado.<br>"+
  "<details><summary>Hueso hambriento</summary>Tras paratiroidectomía el hueso capta calcio, fosfato y magnesio de golpe. Ocurre en 15–25 % del hiperparatiroidismo primario y hasta en 75–90 % del renal. Se distingue del hipoparatiroidismo posquirúrgico porque la PTH <i>no</i> está suprimida y el fosfato está bajo, no alto. Puede exigir gramos de calcio y calcitriol durante semanas; en diálisis, baño con calcio alto.</details>",
 ref:"CCN 7.ª ed., cap. 10; Carsote & Nistor, Diagnostics 2023;13:1953; KDIGO CKD-MBD 2017"};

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

/* --- piezas de las láminas de electrolitos --- */
const eIon=(x,s,X,Y,z)=>pAct(x,"ion",s,X,Y,z);
/* compartimento con placa de nombre */
function eComp(x,X,Y,W,H,c,t,tc){pPanel(x,X,Y,W,H,c);if(t)pEti(x,t,X+W/2,Y+2,tc||"#ffffff","#1c2a44",{al:"c"})}
/* gráfica ΔNa en 24 h con techo y piso; v(t) en mEq/L, t 0–1 */
function eGrafNa(x,X,Y,W,H,lin,o){o=o||{};const G=pGraf(x,X,Y,W,H,{ylab:"ΔNa",xlab:"24 h",izq:16,abajo:9});const mx=o.max||14,Yv=v=>G.Y(v/mx);
 if(o.banda){pTrama(x,G.L+1,Yv(o.banda[1]),G.R-G.L-1,Yv(o.banda[0])-Yv(o.banda[1]),"#2a6a48")}
 for(const [v,c,t] of o.marcas||[]){pDash(x,G.L+1,Yv(v),G.R,Yv(v),c);pTxt(x,t,G.L-2,Yv(v)-3,c,5,{al:"r"})}
 const ph=((Date.now()/2600)%1);for(const L of lin){const P=[];for(let i=0;i<=40;i++){const t=i/40;P.push([G.X(t),Yv(L.fn(t))])}pPoli(x,P,PXO,3);pPoli(x,P,L.c,1);const e=P[Math.round(ph*40)];pBola(x,e[0],e[1],2,L.c)}return G}
const ELAM_AGUA=[
 {t:"El agua corporal es el 60 % del peso: dos tercios dentro de las células, un tercio fuera. De ese extracelular, solo la cuarta parte es plasma.",
  dib:(x,f)=>{pFondo(x);pCuerpoAgua(x,6,14,.6);pTxt(x,"60 %",15,70,TPAL.amar,8,{al:"c"});
   eComp(x,32,8,72,62,"#1f5a86","INTRA 2/3");pCelula(x,58,44,15,"#7fb8e0",false);pC(x,62,48,4,"#4a2a7a");for(let i=0;i<6;i++)eIon(x,"k",48+(i%3)*8,36+Math.floor(i/3)*8);pTxt(x,"28 L",68,24,TPAL.txt,8,{al:"c"});
   eComp(x,108,8,48,40,"#2a7ab0","INTERST.");for(let i=0;i<4;i++)pL(x,114+i*10,24,118+i*10,42,"#bfe0f0");pTxt(x,"10.5 L",132,34,TPAL.txt,8,{al:"c"});
   eComp(x,108,50,48,20,"#8a2a3a","PLASMA");pG(x,()=>{rbc(118,64,2);rbc(146,64,2)});pTxt(x,"3.5",132,60,TPAL.txt,8,{al:"c"});
   pGota(x,30+((f*2)%76),78);pRot(x,"70 kg: 42 L de agua")}},
 {t:"El sodio no cruza la membrana: es el soluto que manda afuera. Por eso el Na plasmático dice cuánta agua hay, no cuánta sal.",
  dib:(x,f)=>{pFondo(x);pR(x,0,12,76,72,"#173a5a");pR(x,84,12,76,72,"#3a2a5a");pMemb(x,77,12,84);pAct(x,"aqp1","",80,48);
   pTxt(x,"FUERA",38,14,TPAL.txt,8,{al:"c"});pTxt(x,"DENTRO",122,14,TPAL.txt,8,{al:"c"});
   for(let i=0;i<6;i++){const b=(f+i*5)%20,dx=b<10?b:20-b;eIon(x,"na",12+(i%3)*18+(i===1?dx:0),34+Math.floor(i/3)*24,i===1?2:0)}
   for(let i=0;i<6;i++)eIon(x,"k",96+(i%3)*20,34+Math.floor(i/3)*24);
   const p=(f%24)/24;pGota(x,60+p*40,46);pGota(x,100-p*40,58);
   pEti(x,"Na+",28,62,"#f2c531");pEti(x,"K+",128,62,"#c8a0f0");pEti(x,"AQP1",80,26,"#9fe8ff","#1c2a44",{al:"c"});pRot(x,"solo el agua cruza")}},
 {t:"Tonicidad = solutos que no cruzan (Na, glucosa). La urea sí cruza: sube la osmolalidad pero no mueve agua. Por eso usamos la osmolalidad efectiva.",
  dib:(x,f)=>{pFondo(x);pTxt(x,"UREA",40,2,"#c8c8c8",8,{al:"c"});pTxt(x,"GLUCOSA",120,2,TPAL.amar,8,{al:"c"});pR(x,80,0,1,86,"#2a3a5a");
   pCelula(x,40,44,18,"#7fb8e0");for(let i=0;i<5;i++){const a=i*1.26+f*.08,r=8+((i*7+f)%16);eIon(x,"urea",40+Math.cos(a)*r*1.4,44+Math.sin(a)*r)}
   pTxt(x,"entra y sale",40,68,TPAL.dim,5,{al:"c"});
   const enc=Math.min(5,(f%60)/10);pCelula(x,120,44,18-Math.round(enc),"#7fb8e0");for(let i=0;i<6;i++){const a=i*1.05;eIon(x,"glu",120+Math.cos(a)*27,44+Math.sin(a)*24)}
   const p=(f%20)/20;pGota(x,120+p*12,40-p*8);pTxt(x,"se encoge",120,68,TPAL.bad,5,{al:"c"});pRot(x,"Osm ef = 2 Na + glu/18")}},
 {t:"Agua pura (glucosado 5 %) se reparte en toda el agua corporal; la salina se queda afuera. Por eso 1 L de 0.9 % casi no mueve el Na.",
  dib:(x,f)=>{pFondo(x);const k=Math.min(1,(f%50)/30);
   const col=(X,t,c,fr)=>{pBolsa(x,X+30,2,c,1-k*.8);pTxt(x,t,X+18,6,TPAL.txt,8,{al:"r"});const tot=72,F=[["intra",fr[0],"#1f5a86"],["inters",fr[1],"#2a7ab0"],["plasma",fr[2],"#8a2a3a"]];
    let yy=28;F.forEach(([n,v,cc])=>{pPanel(x,X,yy,tot,16,"#16283f");pR(x,X+1,yy+1,Math.round((tot-2)*v*k),14,cc);pTxt(x,n,X+3,yy+4,TPAL.txt,5);pTxt(x,Math.round(1000*v*k)+"",X+tot-3,yy+4,TPAL.amar,5,{al:"r"});yy+=18})};
   col(4,"D5",TPAL.azul,[.667,.25,.083]);col(84,"0.9 %","#f2c531",[0,.75,.25]);pRot(x,"1 L: a dónde va (mL)")}}];
const ELAM_AM=[
 {t:"Un litro de salina 3 % trae 513 mEq de Na. El paciente con Na 118 y 42 L de agua tiene 42 × 118 ≈ 4956 mEq disueltos.",
  dib:(x,f)=>{pFondo(x);pCuerpoAgua(x,14,14,.55);pDato(x,4,62,46,"ACT × Na","4956","#f2c531");
   pBolsa(x,98,8,"#f2c531",.9);pEti(x,"3 %",104,30,"#f2c531","#1c2a44",{al:"c"});pPoli(x,[[104,30],[104,44],[40,44],[40,34]],"#9aa3ad");
   for(let i=0;i<3;i++){const p=((f*2+i*14)%42)/42;eIon(x,"na",104-p*64,44)}
   pDato(x,84,52,64,"1 litro trae","513 mEq",TPAL.amar);pTxt(x,"Na 118",26,4,TPAL.bad,8,{al:"c"});pRot(x,"el Na mide agua, no sal")}},
 {t:"Al entrar, el numerador sube 513 y el denominador sube 1 L. El Na nuevo = (4956 + 513) / 43 ≈ 127… eso es la fórmula de Adrogué-Madias.",
  dib:(x,f)=>{pFondo(x);pPanel(x,4,8,104,52,"#16283f");pTxt(x,"4956 + 513",56,14,TPAL.amar,8,{al:"c"});pR(x,12,26,88,2,TPAL.txt);pTxt(x,"42 + 1",56,32,"#7fd6ea",8,{al:"c"});
   pTxt(x,"mEq",104,14,TPAL.dim,5,{al:"r"});pTxt(x,"L",104,32,TPAL.dim,5,{al:"r"});pTxt(x,"= 127",56,44,TPAL.ok,8,{al:"c"});
   const k=Math.min(1,(f%40)/24),v=118+9*k;pPanel(x,120,6,22,74,"#16283f");pR(x,128,12,6,62,"#0a1424");const y=Math.round(72-(v-114)*4);pR(x,128,y,6,74-y,v>126?TPAL.ok:TPAL.amar);
   for(const [n,c] of[[118,TPAL.bad],[127,TPAL.ok]]){const yy=72-(n-114)*4;pR(x,124,yy,4,1,c);pTxt(x,n+"",118,yy-3,c,5,{al:"r"})}
   pFlecha(x,40,66,96,66,TPAL.amar);pTxt(x,"+9 por litro",68,70,TPAL.amar,5,{al:"c"});pRot(x,"Adrogué-Madias")}},
 {t:"La fórmula ignora la orina. Si el paciente empieza a orinar agua libre, el Na sube mucho más rápido que lo calculado: mídelo cada 2–4 h.",
  dib:(x,f)=>{pFondo(x);const n=(f%60)/40;
   eGrafNa(x,2,2,118,82,[{fn:t=>6*t,c:TPAL.ok,n:Math.min(1,n)},{fn:t=>t<.4?6*t:2.4+(t-.4)*26,c:TPAL.bad,n:Math.min(1,n)}],{marcas:[[8,TPAL.warn,"+8"]]});
   pTxt(x,"calculado",120,8,TPAL.ok,5);pTxt(x,"real",120,16,TPAL.bad,5);pOrina(x,126,30,"#f6f0c0",Math.min(1,n));pTxt(x,"agua",132,50,"#7fd6ea",5,{al:"c"});
   pReloj(x,128,68,(f>>2)%12);pTxt(x,"2-4 h",138,65,TPAL.txt,5);pRot(x,"mide el Na cada 2-4 h")}},
 {t:"El potasio del suero cuenta igual: 40 mEq de KCl por litro suben el Na como si fueran 40 mEq de Na. No lo olvides al reponer K.",
  dib:(x,f)=>{pFondo(x);pBolsa(x,14,10,"#f2c531",1);pTxt(x,"NaCl",20,34,TPAL.amar,5,{al:"c"});pBolsa(x,40,10,"#a070e0",1);pTxt(x,"+KCl",46,34,"#c8a0f0",5,{al:"c"});
   pPanel(x,90,10,58,56,"#16283f");pR(x,92,30,54,34,"#2a5a8a");for(let i=0;i<8;i++){const p=((f+i*6)%48)/48;eIon(x,i%3===2?"k":"na",96+(i*7)%48,32+((i*11+f)%28))}
   pTxt(x,"plasma",119,14,TPAL.txt,8,{al:"c"});pFlecha(x,58,40,86,40,TPAL.txt);
   pTxt(x,"Na + K",40,52,TPAL.txt,8,{al:"c"});pTxt(x,"= tonicidad",40,62,TPAL.ok,5,{al:"c"});pRot(x,"el K del suero también cuenta")}}];
const ELAM_ADH=[
 {t:"Sin ADH, el túbulo colector es impermeable: el agua se queda y sale orina diluida, hasta 50 mOsm/kg. Así se excreta el agua sobrante.",
  dib:(x,f)=>{pFondo(x);pAct(x,"hipofisis","",20,14);pTxt(x,"ADH",36,4,TPAL.dim,8);pL(x,36,4,56,14,TPAL.bad);pL(x,56,4,36,14,TPAL.bad);
   const yL=pTuboH(x,4,30,118,30,{});for(let i=0;i<7;i++)pGota(x,8+((f*2+i*17)%110),yL-1+(i%2)*3);pTxt(x,"COLECTOR",8,22,TPAL.dim,5);
   pOrina(x,132,36,"#f6f6d0",.85);pFlecha(x,120,yL,130,yL,"#7fd6ea");pTxt(x,"Uosm 50",140,56,TPAL.ok,5,{al:"c"});pRot(x,"sin ADH: orina diluida")}},
 {t:"Con ADH, el receptor V2 activa AMP cíclico y la acuaporina 2 viaja a la membrana apical. El agua se reabsorbe y la orina se concentra.",
  dib:(x,f)=>{pFondo(x);pR(x,0,10,30,76,"#f6e8b8");pTxt(x,"LUZ",15,12,PXO,5,{al:"c",ol:false});pR(x,130,10,30,76,"#f6c6c0");pTxt(x,"SANGRE",145,12,PXO,5,{al:"c",ol:false});
   pPanel(x,32,10,96,76,"#f0a8c0");pMemb(x,30,10,86);pMemb(x,127,10,86);pC(x,80,70,6,"#4a2a7a");
   pAct(x,"v2r","",128,38);const ay=((f>>1)%14);pAct(x,"adh","",146-Math.min(ay,8),38);pTxt(x,"V2",128,24,PXO,5,{al:"c",ol:false});
   pA(x,118,46,96,46,"#7a3a5a");pTxt(x,"AMPc",104,50,PXO,5,{al:"c",ol:false});
   const p=Math.min(1,(f%40)/26);for(let i=0;i<3;i++)pAct(x,"aqp2","",88-p*56,22+i*20);pAct(x,"aqp3","",126,64);
   if(p>=1)for(let i=0;i<2;i++){const q=((f*3+i*30)%60)/60;pGota(x,14+q*136,28+i*20)}pTxt(x,"AQP2",64,14,PXO,5,{al:"c",ol:false});pRot(x,"ADH sube la AQP2 a la luz")}},
 {t:"En SIADH la ADH está encendida sin razón: la orina queda concentrada (>100 mOsm/kg) mientras el plasma se diluye. Na urinario >30 con euvolemia.",
  dib:(x,f)=>{pFondo(x);pAct(x,"tumor","",16,20);pTxt(x,"tumor",16,30,TPAL.dim,5,{al:"c"});
   for(let i=0;i<4;i++){const p=((f+i*8)%32)/32;pAct(x,"adh","",26+p*30,18+(i%2)*6)}pTxt(x,"ADH",42,4,TPAL.bad,8,{al:"c"});
   eComp(x,62,8,48,56,"#1f5a86","PLASMA");for(let i=0;i<6;i++)pGota(x,70+(i%3)*14,26+Math.floor(i/3)*12);eIon(x,"na",96,50);pTxt(x,"Na 124",86,54,TPAL.bad,5,{al:"c"});
   pOrina(x,124,18,"#d8a020",.8);pTxt(x,"Uosm",130,40,TPAL.txt,5,{al:"c"});pTxt(x,"540",130,48,TPAL.warn,8,{al:"c"});pTxt(x,"UNa >30",130,60,TPAL.txt,5,{al:"c"});
   pTxt(x,"euvolemia",20,72,TPAL.ok,5,{al:"c"});pRot(x,"SIADH: ADH sin razón")}},
 {t:"Si la causa se quita (líquidos en hipovolemia, cortisol, suspender la tiazida), la ADH se apaga de golpe: aparece diuresis acuosa y el Na se dispara.",
  dib:(x,f)=>{pFondo(x);pChip(x,"volumen",4,6,40,true,TPAL.ok);pChip(x,"cortisol",4,20,40,true,TPAL.ok);pChip(x,"sin tiazida",4,34,40,true,TPAL.ok);
   pAct(x,"hipofisis","",24,62);pTxt(x,"ADH OFF",24,74,TPAL.ok,5,{al:"c"});
   for(let i=0;i<6;i++){const p=((f*3+i*10)%60)/60;pGota(x,54+(i%2)*6,10+p*56)}pOrina(x,50,66,"#f6f6d0",Math.min(1,(f%60)/40));
   const n=(f%60)/40;eGrafNa(x,76,2,82,82,[{fn:t=>t<.3?3*t:.9+(t-.3)*20,c:TPAL.bad,n:Math.min(1,n)}],{marcas:[[8,TPAL.warn,"+8"]]});pRot(x,"diuresis acuosa: ¡ojo!")}}];
const ELAM_K=[
 {t:"El 98 % del potasio está dentro de la célula. El plasma lleva solo 50–70 mEq: por eso un desplazamiento pequeño cambia mucho el número.",
  dib:(x,f)=>{pFondo(x);pCelula(x,50,42,34,"#2a8a5a",false);for(let i=0;i<22;i++){const h=pHash(i,7);eIon(x,"k",28+h%46,18+(h>>>8)%48)}pTxt(x,"CÉLULA",50,2,TPAL.txt,8,{al:"c"});
   pVasoH(x,96,34,60,16,f);eIon(x,"k",118,42,2);pTxt(x,"PLASMA",126,24,TPAL.txt,8,{al:"c"});
   pDato(x,96,56,30,"intra","98 %",TPAL.ok);pDato(x,128,56,30,"plasma","2 %",TPAL.amar);pRot(x,"3.5-5.0: solo la punta")}},
 {t:"Insulina y β2 encienden la bomba Na/K-ATPasa: meten K a la célula. Por eso bajan el K en minutos sin sacar ni un mEq del cuerpo.",
  dib:(x,f)=>{pFondo(x);pR(x,0,10,74,76,"#173a5a");pR(x,86,10,74,76,"#1d4a36");pMemb(x,77,10,86);pAct(x,"nak","",80,48,2);
   pTxt(x,"PLASMA",36,12,TPAL.txt,8,{al:"c"});pTxt(x,"CÉLULA",122,12,TPAL.txt,8,{al:"c"});
   pChip(x,"insulina",4,26,40,true,TPAL.amar);pChip(x,"β2",4,42,24,true,"#9fe8ff");pFlecha(x,46,40,64,46,TPAL.amar);
   const p=(f%24)/24;eIon(x,"k",50+p*60,62,2);eIon(x,"k",30+p*60,72);eIon(x,"na",120-p*60,30);
   for(let i=0;i<5;i++)eIon(x,"k",104+(i%3)*14,58+Math.floor(i/3)*12);pTxt(x,"Na/K-ATPasa",80,22,TPAL.ok,5,{al:"c"});pRot(x,"mete K: no lo saca")}},
 {t:"La acidosis mineral y la hipertonicidad lo sacan: el K sube sin que haya más K en el cuerpo. La acidosis orgánica (láctica, cetósica) casi no lo mueve.",
  dib:(x,f)=>{pFondo(x);pR(x,0,10,74,76,"#173a5a");pR(x,86,10,74,76,"#1d4a36");pMemb(x,77,10,86);
   pTxt(x,"PLASMA",36,12,TPAL.txt,8,{al:"c"});pTxt(x,"CÉLULA",122,12,TPAL.txt,8,{al:"c"});const p=(f%24)/24;
   pTxt(x,"HCl",10,26,TPAL.bad,8);eIon(x,"h",40+p*70,34,2);eIon(x,"cl",20,40);eIon(x,"k",120-p*70,46,2);pTxt(x,"K sale",40,48,"#c8a0f0",5,{al:"c"});
   pR(x,4,58,70,1,"#2a3a5a");pTxt(x,"lactato",8,62,TPAL.dim,5);eIon(x,"h",40+p*70,72);eIon(x,"k",120,72);pTxt(x,"✓ K quieto",116,78,TPAL.ok,5,{al:"c"});
   pRot(x,"solo la acidosis mineral")}},
 {t:"En hiperpotasemia grave, calcio e insulina ganan tiempo. El K corporal solo baja con quelante, orina o diálisis: si no lo sacas, rebota.",
  dib:(x,f)=>{pFondo(x);const k=(f>>4)%3;
   const fila=(i,t,c)=>{const on=k===i;pPanel(x,4,6+i*26,152,24,on?"#22406a":"#14243c");pTxt(x,t,10,13+i*26,on?c:TPAL.dim,8)};
   fila(0,"PROTEGE",TPAL.amar);pCorazon(x,82,19);pChip(x,"Ca IV",100,12,30,k===0,TPAL.amar);
   fila(1,"MUEVE",TPAL.ok);pCelula(x,82,44,7,"#2a8a5a",false);eIon(x,"k",82,44);pChip(x,"insulina",100,38,40,k===1,TPAL.ok);
   fila(2,"SACA",TPAL.bad);pRinon(x,76,70,.5);pChip(x,"quelante",86,64,32,k===2,TPAL.bad);pChip(x,"HD",122,64,18,k===2,TPAL.bad);
   pRot(x,"si no lo sacas, rebota")}}];
const ELAM_ODS=[
 {t:"En 48 h el cerebro saca osmoles (K, mioinositol, taurina) para no hincharse con la hiponatremia. Así tolera un Na bajo sin síntomas.",
  dib:(x,f)=>{pFondo(x);pO(x,60,44,34,30,"#d8d0c0");pO(x,60,44,32,28,"#2a2438");pCerebro(x,60,44);pR(x,48,58,24,4,"#c87890");
   const p=(f%30)/30;const sal=[["k",0],["mol",1],["mol",2],["k",3]];sal.forEach(([s,i])=>{const a=-1.2+i*.8;pAct(x,s==="k"?"ion":"mol",s==="k"?"k":"#7ad8c8",60+Math.cos(a)*(14+p*26),44+Math.sin(a)*(10+p*22))});
   pReloj(x,128,20,(f>>2)%12);pTxt(x,"48 h",140,18,TPAL.txt,8);pTxt(x,"K, mioinositol",126,40,TPAL.txt,5,{al:"c"});pTxt(x,"taurina",126,48,TPAL.txt,5,{al:"c"});
   pTxt(x,"Na 118",126,62,TPAL.bad,8,{al:"c"});pRot(x,"el cerebro se adapta")}},
 {t:"Si subes el Na rápido, el agua sale del cerebro antes de que recupere esos osmoles: la mielina del puente se daña. Aparece a los 2–6 días.",
  dib:(x,f)=>{pFondo(x);const e=Math.min(6,(f%60)/8);pO(x,60,44,34,30,"#d8d0c0");pO(x,60,44,32,28,"#2a2438");pO(x,60,44,13-e*.4+0,9-e*.3,PXO);pCerebro(x,60,44);
   pO(x,60,60,6,4,PXO);pO(x,60,60,5,3,"#e05a6a");pR(x,58,58,4,1,"#ffa0a8");pTxt(x,"PUENTE",60,68,TPAL.bad,5,{al:"c"});
   for(let i=0;i<4;i++){const p=((f+i*7)%28)/28;pGota(x,60+Math.cos(i*1.6)*(14+p*18),40+Math.sin(i*1.6)*(10+p*14))}
   eGrafNa(x,104,4,54,52,[{fn:t=>14*t,c:TPAL.bad}],{max:16,marcas:[[8,TPAL.warn,""]]});pTxt(x,"2-6 días",130,62,TPAL.amar,5,{al:"c"});pRot(x,"el agua sale: daña la mielina")}},
 {t:"Techo: 8–10 mEq/L en 24 h; 4–8 si hay Na ≤105, hipopotasemia, alcoholismo, desnutrición o hepatopatía. Piso útil: 6 mEq/L el primer día.",
  dib:(x,f)=>{pFondo(x);const n=Math.min(1,(f%60)/40);eGrafNa(x,2,2,156,82,[{fn:t=>7*t,c:TPAL.ok,n}],{max:12,banda:[6,8],marcas:[[10,TPAL.bad,"10"],[8,TPAL.warn,"8"],[6,TPAL.ok,"6"]]});
   pEti(x,"meta 6-8",60,14,TPAL.ok);pEti(x,"alto riesgo: techo 8",60,26,TPAL.warn);pRot(x,"6 a 8 mEq/L en 24 h")}},
 {t:"La urgencia neurológica sí se trata rápido: bolo de 3 % hasta subir 4–6 mEq/L y parar. Rapidez al inicio, lentitud en las 24 h.",
  dib:(x,f)=>{pFondo(x);pCerebro(x,22,22);const z=(f>>2)%2;pL(x,36,8,40,14,TPAL.amar);pL(x,40,14,37,16,TPAL.amar);pL(x,37,16,42,24,TPAL.amar);pTxt(x,"convulsión",22,36,TPAL.bad,5,{al:"c"});
   pBolsa(x,8,48,TPAL.rojo,.8);pTxt(x,"3 %",30,52,TPAL.bad,8);pTxt(x,"bolo",30,62,TPAL.txt,5);
   const n=Math.min(1,(f%60)/40);eGrafNa(x,48,2,110,82,[{fn:t=>t<.15?t/.15*5:5+(t-.15)*1.5,c:TPAL.ok,n}],{max:12,marcas:[[8,TPAL.warn,"8"]]});pEti(x,"+5 y frena",104,40,TPAL.ok);pRot(x,"rápido al inicio, luego lento")}},
 {t:"Los factores de riesgo pesan más que la cifra: 5 de 7 casos de mielinólisis de una serie de 3274 pacientes ocurrieron corrigiendo ≤8 mEq/L al día.",
  dib:(x,f)=>{pFondo(x);pTxt(x,"5 de 7 con ≤8 mEq/L",80,4,TPAL.bad,8,{al:"c"});for(let i=0;i<7;i++)pPersona(x,8+i*21,16,{ropa:i<5?"#c83a3a":"#4a5a70"});
   [["alcohol",4,56,46],["desnutrición",54,56,70],["hipoK",4,70,40],["hipoP",48,70,40],["hígado",92,70,46]].forEach(([s,X,Y,W],i)=>pChip(x,s,X,Y,W,((f>>3)%5)===i,TPAL.warn));pRot(x,"el riesgo pesa más que la cifra")}}];

/* ================= CASOS ================= */
const eMon=st=>[["Na",tN(st.na,1),st.na<125||st.na>150?"bad":(st.na<132||st.na>145?"warn":"ok")],
 ["K",tN(st.k,1),st.k<3||st.k>6?"bad":(st.k<3.5||st.k>5.3?"warn":"ok")],
 ["Estado",st.est||"estable",/grave|coma|convuls|paro|deterioro/i.test(st.est||"")?"bad":(/vigil|somnol|confus/i.test(st.est||"")?"warn":"ok")],
 ["ΔNa 24 h",tN(st.d24||0,1),(st.d24||0)>10?"bad":((st.d24||0)>8?"warn":"ok")]];
const eMonCa=st=>[["Ca corr",tN(st.ca,1),st.ca>13?"bad":(st.ca>10.5||st.ca<8?"warn":"ok")],
 ["Mg",tN(st.mg,1),st.mg<1.2?"bad":(st.mg<1.8?"warn":"ok")],
 ["PO4",tN(st.po4,1),st.po4<1.5?"bad":(st.po4<2.5?"warn":"ok")],
 ["Estado",st.est||"estable",/grave|arritmia|deterioro|paro|tetania/i.test(st.est||"")?"bad":"ok"]];
const eMonK=st=>[["K",tN(st.k,1),st.k>6?"bad":(st.k>5.3?"warn":"ok")],
 ["HCO3",tN(st.hco3,0),st.hco3<18?"bad":(st.hco3<22?"warn":"ok")],
 ["ECG",st.ecg||"normal",/ancho|sinusoidal|P/i.test(st.ecg||"")?"bad":(/picuda/i.test(st.ecg||"")?"warn":"ok")],
 ["Estado",st.est||"estable",/grave|paro|arritmia/i.test(st.est||"")?"bad":"ok"]];

const ECASOS=[
/* 1 */{id:"e-hipona-grave",titulo:"Hiponatremia con convulsión",
 intro:"Mujer de 58 años, posoperada de histerectomía, con glucosado al 5 % desde ayer. Convulsión tónico-clónica. Na 112, K 3.8, osm 238, Osm orina 420.",
 st:{na:112,k:3.8,est:"convulsión",d24:0},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"Está convulsionando ahora. ¿Qué haces primero?",op:[
   {t:"Bolo de 150 mL de salina 3 % en 20 min, repetible",pts:2,sig:"n2",
    ef:st=>{st.na+=2;st.d24+=2;st.est="posictal"},fb:"Correcto. Cada bolo sube ~2 mEq/L. La meta inmediata es 4–6 mEq/L para revertir el edema, no normalizar el Na."},
   {t:"Infusión continua de salina 3 % a 15 mL/h y esperar",pts:1,sig:"n2",ef:st=>{st.na+=0.5;st.d24+=0.5;st.est="convulsión"},
    fb:"Muy lento para una urgencia neurológica. SALSA mostró eficacia parecida entre bolo e infusión, pero con bolo se alcanza antes la meta de la primera hora."},
   {t:"Restricción hídrica estricta y llamar a neurología",pts:0,sig:"n2",ef:st=>{st.est="estado epiléptico"},
    fb:"La restricción no sirve en la urgencia: el cerebro está edematoso. Pasó a estado epiléptico."},
   {t:"Suspender el glucosado y pasar SS 0.9 % a 150 mL/h",pts:0,sig:"n2",ef:st=>{st.na-=1;st.d24-=1;st.est="convulsión"},
    fb:"Con Osm urinaria 420 la salina 0.9 % puede bajar aún más el Na (desalinización): el riñón retiene el agua y excreta la sal."}]},
  n2:{t:st=>"Na actual "+tN(st.na,1)+", ya no convulsiona. Van 3 horas. ¿Cuál es tu meta para las 24 h?",op:[
   {t:"Subir 6–8 mEq/L y medir cada 4 h",pts:2,sig:"n3",ef:st=>{st.na+=4;st.d24+=4;st.est="vigil"},
    fb:"Sí. Techo 8–10 mEq/L/24 h sin factores de riesgo, con piso de 6: corregir menos se asocia a más mortalidad."},
   {t:"Normalizar el sodio a 135 hoy mismo",pts:0,sig:"n3",ef:st=>{st.na+=18;st.d24+=18;st.est="deterioro tardío"},
    fb:"Sobrecorrección. A los 2–6 días puede aparecer desmielinización osmótica: disartria, parkinsonismo, cuadriparesia."},
   {t:"No pasar de 4 mEq/L: corregir es riesgoso",pts:1,sig:"n3",ef:st=>{st.na+=1;st.d24+=1;st.est="somnolienta"},
    fb:"Demasiado prudente sin factores de riesgo. En 3274 pacientes (NEJM Evid 2023) corregir <6 mEq/L/24 h se asoció a más mortalidad."}]},
  n3:{t:st=>"A las 10 h empieza a orinar 300 mL/h de orina diluida y el Na va en "+tN(st.na,1)+".",op:[
   {t:"Desmopresina 2 µg IV y D5 si rebasa el límite",pts:2,sig:"fin",ef:st=>{st.est="estable"},
    fb:"Correcto: la ADH se apagó al retirar el estímulo. Frenar la diuresis acuosa evita la sobrecorrección."},
   {t:"Dejar que orine: ya se está corrigiendo ella sola",pts:0,sig:"fin",ef:st=>{st.na+=10;st.d24+=10;st.est="deterioro tardío"},
    fb:"La autocorrección es la causa más frecuente de sobrepasarse. Aquí el Na saltó por encima del límite."},
   {t:"Reponer la diuresis mL por mL con SS 0.9 %",pts:1,sig:"fin",ef:st=>{st.na+=5;st.d24+=5;st.est="vigil"},
    fb:"Mantiene el volumen pero sigue subiendo el Na: la orina es más diluida que la salina. Mejor agua libre ± desmopresina."}]}},
 fin:st=>"Na final "+tN(st.na,1)+" mEq/L con ΔNa de "+tN(st.d24,1)+" en 24 h. "+((st.d24||0)>10?"Te pasaste del límite: vigila síntomas tardíos y considera bajar el Na con D5 + desmopresina.":"Dentro del límite seguro.")+" Regla: rápido para quitar el edema, lento para el resto del día.",
 ref:"Guía europea 2014; SALSA, JAMA Intern Med 2021;181:81; Seethapathy, NEJM Evid 2023"},

/* 2 */{id:"e-siadh",titulo:"SIADH crónica",
 intro:"Varón de 71 años, fumador, con cáncer pulmonar microcítico. Na 124 desde hace 3 semanas, euvolémico, osm plasma 258, Osm orina 560, Na urinario 68, K urinario 40.",
 st:{na:124,k:4.1,est:"asintomático",d24:0,furst:0.87},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"¿Qué confirma el diagnóstico antes de tratar?",op:[
   {t:"Tiroides y cortisol normales sin diurético",pts:2,sig:"n2",fb:"Exacto: SIADH es diagnóstico de exclusión. Hipotiroidismo e insuficiencia suprarrenal imitan el cuadro completo."},
   {t:"Una osmolalidad urinaria mayor de 100 ya basta",pts:1,sig:"n2",fb:"Necesario pero no suficiente: ese dato solo dice que la ADH está activa, no por qué."},
   {t:"Una prueba de carga con salina al 0.9 %",pts:0,sig:"n2",ef:st=>{st.na-=2;st.est="asintomático"},fb:"En SIADH con Osm urinaria alta la salina 0.9 % puede bajar el Na por desalinización. Perdiste 2 mEq/L."}]},
  n2:{t:st=>"Na "+tN(st.na,1)+", asintomático. El cociente (Na+K) urinario / Na plasma es 0.87. ¿Tratamiento inicial?",op:[
   {t:"Restricción hídrica a 1 L/d por 48 h",pts:2,sig:"n3",ef:st=>{st.na+=3;st.d24+=3},
    fb:"Correcto para Furst 0.5–1. Con >1 la restricción sola casi siempre fracasa."},
   {t:"Restricción hídrica dura, a 500 mL al día",pts:1,sig:"n3",ef:st=>{st.na+=4;st.d24+=4},fb:"Funciona pero casi nadie la cumple; reserva esa dureza para Furst >1."},
   {t:"Iniciar tolvaptán 15 mg desde hoy mismo",pts:1,sig:"n3",ef:st=>{st.na+=9;st.d24+=9;st.est="sed intensa"},
    fb:"Sube el Na, pero sin probar primero la restricción y con riesgo de corrección rápida: exige vigilancia estrecha y acceso libre al agua."},
   {t:"Salina al 0.9 %, 1 L cada 12 horas",pts:0,sig:"n3",ef:st=>{st.na-=3;st.d24-=3},fb:"Desalinización: el Na bajó. En SIADH la salina isotónica empeora si la Osm urinaria supera la de la solución."}]},
  n3:{t:st=>"A los 3 días el Na va en "+tN(st.na,1)+" y no tolera menos líquido. ¿Siguiente paso?",op:[
   {t:"Urea oral 15–30 g/d (0.25–0.5 g/kg)",pts:2,sig:"fin",ef:st=>{st.na+=4;st.d24=4},
    fb:"Buena opción: diuresis osmótica de agua libre, barata y sin sobrecorrección brusca. Sabe mal; se da con jugo."},
   {t:"Furosemida 20 mg/d más 6 g de NaCl",pts:2,sig:"fin",ef:st=>{st.na+=3;st.d24=3},
    fb:"También válida: la furosemida baja la Osm urinaria. Sin la sal no sube el Na y además pierdes K."},
   {t:"Subir el tolvaptán hasta 60 mg al día",pts:0,sig:"fin",ef:st=>{st.na+=14;st.d24=14;st.est="deterioro tardío"},
    fb:"Sobrecorrección. Además, dosis altas y uso prolongado se asocian a hepatotoxicidad."},
   {t:"No hacer nada más: está asintomático",pts:0,sig:"fin",fb:"La hiponatremia crónica leve no es benigna: más caídas, fracturas y osteoporosis."}]}},
 fin:st=>"Na final "+tN(st.na,1)+". El tratamiento de fondo es el tumor; mientras tanto, restricción, urea o furosemida + sal, en ese orden de preferencia. La empagliflozina es adyuvante en estudio.",
 ref:"Guía europea 2014; Furst, Am J Med Sci 2000; Refardt, JASN 2023;34:322"},

/* 3 */{id:"e-potomania",titulo:"Potomanía de cerveza",
 intro:"Varón de 46 años, 10 cervezas al día y poca comida. Na 108, K 3.1, osm orina 85, Na urinario 12, confuso. Peso 62 kg.",
 st:{na:108,k:3.1,est:"confuso",d24:0},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"¿Por qué tiene el Na tan bajo?",op:[
   {t:"Carga osmolar mínima: no excreta el agua",pts:2,sig:"n2",
    fb:"Sí. Con <250 mOsm/d de solutos, el máximo de agua excretable cae a 4–5 L aunque la dilución urinaria sea normal."},
   {t:"Un SIADH provocado por el alcohol crónico",pts:0,sig:"n2",fb:"La Osm urinaria de 85 descarta ADH activa: el riñón sí está diluyendo."},
   {t:"Hipovolemia por vómito de repetición",pts:1,sig:"n2",fb:"Puede coexistir, pero el Na urinario bajo con orina muy diluida apunta a falta de solutos."}]},
  n2:{t:"Es el paciente con mayor riesgo de sobrecorrección. ¿Plan de líquidos?",op:[
   {t:"Techo de 4–6 mEq/L/24 h con D5 listo",pts:2,sig:"n3",ef:st=>{st.na+=4;st.d24+=4;st.est="lúcido"},
    fb:"Correcto: desnutrición, hipopotasemia, alcohol y Na <110 son alto riesgo de desmielinización. El clamp con desmopresina controla la velocidad."},
   {t:"Salina 0.9 % a 150 mL/h hasta llegar a Na 125",pts:0,sig:"n3",ef:st=>{st.na+=14;st.d24+=14;st.est="deterioro tardío"},
    fb:"Al dar solutos y volumen, la diuresis acuosa dispara el Na. Subió 14 mEq/L: sobrecorrección franca."},
   {t:"Reponer potasio y dieta normal, sin sueros",pts:1,sig:"n3",ef:st=>{st.k+=0.8;st.na+=7;st.d24+=7;st.est="lúcido"},
    fb:"Ojo: el K también es un soluto tónico y la comida aporta osmoles; el Na sube solo y a veces de más."}]},
  n3:{t:st=>"Na "+tN(st.na,1)+" y orina 400 mL/h diluida. ¿Qué haces?",op:[
   {t:"Desmopresina 2 µg IV c/8 h + D5 titulado",pts:2,sig:"fin",ef:st=>{st.est="estable";if(st.d24>8){st.na-=4;st.d24-=4}},
    fb:"Frenas la pérdida de agua libre y, si te pasaste, bajas el Na con D5 6 mL/kg (~2 mEq/L por dosis)."},
   {t:"Esperar y volver a medir el sodio en 6 h",pts:0,sig:"fin",ef:st=>{st.na+=8;st.d24+=8;st.est="deterioro tardío"},
    fb:"Seis horas con esa diuresis bastan para pasarse varios mEq/L."},
   {t:"Reponer la diuresis con NaCl al 0.45 %",pts:1,sig:"fin",ef:st=>{st.na+=3;st.d24+=3},
    fb:"Menos malo, pero la 0.45 % aún aporta tonicidad; con D5 ± desmopresina controlas mejor."}]}},
 fin:st=>"Na final "+tN(st.na,1)+" (Δ "+tN(st.d24,1)+" mEq/L). "+((st.d24||0)>8?"Pasaste el límite de alto riesgo (4–8): el rescate con D5 y desmopresina es la única maniobra que revierte.":"Velocidad adecuada para un paciente de alto riesgo.")+" Añade tiamina antes de la glucosa.",
 ref:"CCN 7.ª ed., cap. 8; guía europea 2014; Sterns, CJASN 2018;13:641"},

/* 4 */{id:"e-tiazida",titulo:"Hiponatremia por tiazida",
 intro:"Mujer de 76 años, hidroclorotiazida desde hace 10 días por hipertensión. Náusea y marcha inestable. Na 119, K 3.0, ácido úrico 2.8, Osm orina 480, Na urinario 45.",
 st:{na:119,k:3.0,est:"náusea",d24:0},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"Primera medida",op:[
   {t:"Suspender la tiazida y reponer potasio",pts:2,sig:"n2",ef:st=>{st.k+=0.6;st.na+=2;st.d24+=2},
    fb:"Sí. Al quitar el fármaco puede aparecer diuresis acuosa brusca: ese es el momento de riesgo."},
   {t:"Cambiarla a clortalidona a dosis menor",pts:0,sig:"n2",fb:"Mismo mecanismo y vida media más larga: el riesgo persiste."},
   {t:"Restricción hídrica como única medida",pts:1,sig:"n2",ef:st=>{st.na+=1;st.d24+=1},fb:"Ayuda, pero lo esencial es retirar el fármaco y corregir el K."}]},
  n2:{t:"¿Por qué la tiazida baja el Na y la furosemida casi no?",op:[
   {t:"Bloquea el distal y conserva el gradiente",pts:2,sig:"n3",
    fb:"Correcto: conserva la capacidad de concentrar y altera la dilución. La furosemida borra el gradiente medular y la orina sale isotónica."},
   {t:"Porque la tiazida produce más hipovolemia",pts:1,sig:"n3",fb:"Contribuye (ADH por volumen), pero el mecanismo clave es el sitio de acción."},
   {t:"Por la hipopotasemia que provoca, aislada",pts:1,sig:"n3",fb:"El K bajo saca Na de la célula y baja el Na plasmático, pero es un factor añadido."}]},
  n3:{t:st=>"A las 8 h orina 250 mL/h con Osm urinaria 90 y el Na va en "+tN(st.na,1)+". ¿Qué haces?",op:[
   {t:"Glucosado 5 % y Na cada 2 h",pts:2,sig:"fin",ef:st=>{st.na+=3;st.d24+=3;st.est="estable"},
    fb:"Bien: frenas la subida brusca. Si aun así supera el límite, desmopresina."},
   {t:"Seguir reponiendo el potasio en SS 0.9 %",pts:1,sig:"fin",ef:st=>{st.na+=7;st.d24+=7;st.est="estable"},
    fb:"El K aporta tonicidad: el Na sube más rápido de lo que esperarías. Vigila el límite."},
   {t:"Nada: la diuresis acuosa es la curación",pts:0,sig:"fin",ef:st=>{st.na+=12;st.d24+=12;st.est="deterioro tardío"},
    fb:"Sobrecorrección: la mitad de los casos por tiazida se pasan justo así."}]}},
 fin:st=>"Na final "+tN(st.na,1)+" (Δ "+tN(st.d24,1)+"). Claves: fármaco reciente, K bajo y mujer mayor delgada. El urato bajo no distingue de SIADH; en la tiazídica la FEurato se normaliza al corregir el Na. El riesgo mayor llega al suspender el fármaco.",
 ref:"Adrogué/Madias, JAMA 2022;328:280; CCN 7.ª ed., cap. 8"},

/* 5 */{id:"e-hiperna",titulo:"Hipernatremia del adulto mayor",
 intro:"Varón de 84 años con demencia, de asilo, fiebre y poca ingesta. Na 164, K 4.5, urea alta, peso 58 kg, somnoliento, TA 95/60 con taquicardia.",
 st:{na:164,k:4.5,est:"somnoliento",d24:0},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"Está hipotenso y taquicárdico. ¿Qué pasas primero?",op:[
   {t:"SS 0.9 % hasta estabilizar la perfusión",pts:2,sig:"n2",ef:st=>{st.na-=1;st.est="mejor perfundido"},
    fb:"Correcto: primero el volumen. La 0.9 % es hipotónica frente a un Na de 164, así que ya empieza a bajarlo."},
   {t:"Glucosado al 5 % a 250 mL/h desde el inicio",pts:1,sig:"n2",ef:st=>{st.na-=4;st.d24-=4;st.est="hipotenso"},
    fb:"Baja el Na, pero con esa hipotensión el agua libre repone mal el intravascular."},
   {t:"Agua por sonda nasogástrica únicamente",pts:1,sig:"n2",ef:st=>{st.na-=2;st.d24-=2},
    fb:"La vía enteral es buena para el déficit, pero no resuelve el choque."}]},
  n2:{t:st=>"Déficit de agua: ACT = 58 × 0.5 = 29 L; déficit = 29 × (164/140 − 1) ≈ 5 L. Na actual "+tN(st.na,1)+". ¿Velocidad?",op:[
   {t:"Bajar ≤10–12 mEq/L en 24 h, déficit en 48 h",pts:2,sig:"n3",ef:st=>{st.na-=10;st.d24-=10;st.est="despierto"},
    fb:"Correcto: es la recomendación vigente para la hipernatremia crónica, aunque una cohorte de 4265 casos no halló daño al corregir más rápido."},
   {t:"Normalizar el sodio hasta 140 en 12 h",pts:0,sig:"n3",ef:st=>{st.na-=24;st.d24-=24;st.est="convulsión"},
    fb:"Edema cerebral: el cerebro acumuló osmoles idiogénicos y ahora absorbe agua de golpe."},
   {t:"Bajar solo 4 mEq/L al día para ir más seguro",pts:1,sig:"n3",ef:st=>{st.na-=4;st.d24-=4},
    fb:"Demasiado lento: la hipernatremia mantenida también se asocia a mayor mortalidad."}]},
  n3:{t:"Además de reponer agua, ¿qué más revisas?",op:[
   {t:"La causa: ¿diuresis osmótica o DI?",pts:2,sig:"fin",fb:"Sí: fiebre, diarrea, sonda, hiperglucemia, manitol o poliuria con orina diluida cambian el plan."},
   {t:"Solo el sodio sérico, repetido cada 6 h",pts:1,sig:"fin",fb:"Hay que medir, pero sin corregir la causa seguirás persiguiendo el Na."},
   {t:"Restringir el sodio que trae la dieta",pts:0,sig:"fin",fb:"El problema es falta de agua y de acceso a ella, no exceso de sal."}]}},
 fin:st=>"Na final "+tN(st.na,1)+" (Δ "+tN(st.d24,1)+" en 24 h). En el adulto mayor la hipernatremia casi siempre es falta de acceso al agua: deja indicado quién y cómo se la ofrece.",
 ref:"CCN 7.ª ed., cap. 8; Sterns, N Engl J Med 2015;372:55; Feigin, JAMA Netw Open 2023;6:e2335415"},

/* 6 */{id:"e-di",titulo:"Diabetes insípida: central o nefrogénica",
 intro:"Mujer de 34 años con poliuria de 6 L/d y sed intensa tras cirugía hipofisaria hace un mes. Na 148, Osm plasma 302, Osm orina 110.",
 st:{na:148,k:4.0,est:"sed intensa",d24:0,uosm:110},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"Con Na 148 y Osm urinaria 110, ¿qué prueba necesitas?",op:[
   {t:"Ninguna: da desmopresina y mide la respuesta",pts:2,sig:"n2",
    fb:"Correcto. Con Osm plasma >295 y orina inapropiadamente diluida, la privación de agua sobra y es peligrosa."},
   {t:"Una prueba de privación de agua de 8 horas",pts:1,sig:"n2",ef:st=>{st.na+=4;st.est="deshidratación"},
    fb:"Innecesaria y riesgosa aquí: ya tienes el estímulo osmótico máximo."},
   {t:"Copeptina basal antes de cualquier otra prueba",pts:2,sig:"n2",fb:"Válido: copeptina basal >21.4 pmol/L indica DI nefrogénica; con estímulo (arginina o salina hipertónica) separa DI central de polidipsia primaria."}]},
  n2:{t:st=>"Das desmopresina 2 µg. La Osm urinaria pasa de 110 a 480. ¿Diagnóstico?",op:[
   {t:"Deficiencia de vasopresina (DI central)",pts:2,sig:"n3",ef:st=>{st.uosm=480;st.est="mejor"},
    fb:"Sí: un aumento >50 % de la Osm urinaria indica que el riñón responde, falta la hormona. Hoy se llama AVP-D."},
   {t:"Resistencia renal (DI nefrogénica)",pts:0,sig:"n3",ef:st=>{st.uosm=480},fb:"En la nefrogénica la Osm urinaria casi no cambia (<10–15 %) tras desmopresina."},
   {t:"Polidipsia primaria por sed psicógena crónica",pts:0,sig:"n3",fb:"No encaja: con polidipsia el Na suele estar bajo-normal, no 148."}]},
  n3:{t:"Era el día 8 tras la cirugía. ¿Qué vigilas en el seguimiento?",op:[
   {t:"La fase trifásica y la dosis con ventana",pts:2,sig:"fin",ef:st=>{st.na-=6;st.est="estable"},
    fb:"Poliuria, luego antidiuresis por liberación de ADH al día 5–10 (riesgo de hiponatremia) y a veces DI definitiva. La ventana diaria sin dosis evita el exceso."},
   {t:"Dosis fija alta de desmopresina con agua libre",pts:0,sig:"fin",ef:st=>{st.na-=16;st.est="hiponatremia yatrógena"},
    fb:"Combinación clásica de hiponatremia grave yatrógena: antidiuresis fija más agua libre."},
   {t:"Nada más: hidratación oral a demanda",pts:1,sig:"fin",ef:st=>{st.na-=3},
    fb:"Sirve si la sed está intacta, pero 6 L/d es incapacitante y si pierde la sed el riesgo es alto."}]}},
 fin:st=>"Na final "+tN(st.na,1)+". Tras cirugía hipofisaria el 17 % tiene AVP-D transitoria y solo 2–3 % permanente (adenoma); en craneofaringioma llega a 30 %. Si fuera nefrogénica (litio, hipercalcemia, hipopotasemia, obstrucción): quita la causa, tiazida con dieta baja en sal, amilorida si es por litio.",
 ref:"CCN 7.ª ed., cap. 7; Fountas, Eur J Endocrinol 2024;191:S1; Christ-Crain, Nat Rev Dis Primers 2019"},

/* 7 */{id:"e-hiperk",titulo:"Hiperpotasemia con ECG",
 intro:"Varón de 67 años con ERC 4, enalapril y espironolactona, con diarrea. K 7.3, HCO3 17, TFGe 16. ECG: QRS ancho y pérdida de onda P.",
 st:{na:136,k:7.3,est:"estable",hco3:17,ecg:"QRS ancho",d24:0},inicio:"n1",monitor:eMonK,
 nodos:{n1:{t:"Primer fármaco",op:[
   {t:"Gluconato de calcio 10 %, 30 mL en 10 min",pts:2,sig:"n2",ef:st=>{st.ecg="T picudas";st.est="ECG mejora"},
    fb:"Correcto: estabiliza la membrana en minutos. 30 mL (6.8 mmol) equivalen a 10 mL de cloruro de calcio; con 10 mL de gluconato se subdosifica."},
   {t:"Insulina rápida 10 U con 25 g de glucosa",pts:1,sig:"n2",ef:st=>{st.k-=0.8},
    fb:"Útil, pero con ECG alterado el calcio va primero: protege mientras el K baja."},
   {t:"Ciclosilicato de zirconio y sodio 10 g VO",pts:0,sig:"n2",ef:st=>{st.k-=0.2},
    fb:"Demasiado lento para una urgencia eléctrica (horas)."},
   {t:"Bicarbonato de sodio, 100 mEq en bolo IV",pts:0,sig:"n2",ef:st=>{st.k-=0.1;st.hco3=20},
    fb:"No baja el K de forma aguda; trata la acidosis, no la urgencia."}]},
  n2:{t:st=>"K "+tN(st.k,1)+". ¿Cómo lo metes a la célula y qué vigilas?",op:[
   {t:"Insulina 10 U + 25 g, glucemia por 6 h",pts:2,sig:"n3",ef:st=>{st.k-=1;st.est="estable"},
    fb:"Baja 0.6–1.2 mEq/L en 30–60 min. Si la glucosa basal es <126 mg/dL, sigue glucosado 10 % 50 mL/h por 5 h."},
   {t:"Insulina 10 U sin glucosa, porque ya comió",pts:0,sig:"n3",ef:st=>{st.k-=1;st.est="hipoglucemia"},
    fb:"Hipoglucemia: aparece hasta en 1 de cada 5 y puede ser tardía, sobre todo con TFG baja."},
   {t:"Salbutamol 10 mg nebulizado como único paso",pts:1,sig:"n3",ef:st=>{st.k-=0.6;st.est="temblor"},
    fb:"Baja 0.5–1 mEq/L, pero 4 de cada 10 no responden: es adyuvante, no monoterapia en la grave."}]},
  n3:{t:st=>"K "+tN(st.k,1)+" con TFGe 16 y oliguria. ¿Cómo lo sacas del cuerpo?",op:[
   {t:"Suspender IECA y espironolactona, SZC y diálisis",pts:2,sig:"fin",ef:st=>{st.k-=1.2;st.est="estable"},
    fb:"Correcto: sin eliminación hay rebote a las 1–6 h. Con oliguria y ERC 4 la diálisis puede ser necesaria."},
   {t:"Furosemida 80 mg IV y vigilar la diuresis horaria",pts:1,sig:"fin",ef:st=>{st.k-=0.4},fb:"Solo funciona si hay respuesta diurética; con oliguria es poco fiable."},
   {t:"Repetir la insulina cada 4 h y esperar",pts:0,sig:"fin",ef:st=>{st.k+=0.5;st.est="rebote"},
    fb:"Rebote asegurado: el K vuelve al plasma. Y acumulas riesgo de hipoglucemia."}]}},
 fin:st=>"K final "+tN(st.k,1)+" mEq/L. Secuencia: proteger (calcio) → mover (insulina, β2) → sacar (quelante, diuresis, diálisis) → corregir la causa (fármacos, dieta, acidosis).",
 ref:"UK Kidney Association 2023, actualización julio 2026; MHRA/NatPSA 2023/007; KDIGO, Kidney Int 2020;97:42"},

/* 8 */{id:"e-hipok",titulo:"Hipopotasemia con alcalosis",
 intro:"Mujer de 24 años, delgada, con K 2.4, HCO3 34, cloro 92, TA 100/60. Niega vómito y diuréticos. Mg 1.4, Na urinario 60, K urinario 42, cloro urinario 48.",
 st:{na:138,k:2.4,est:"debilidad",d24:0,mg:1.4},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"Cloro urinario 48 con presión normal-baja. ¿Qué orienta?",op:[
   {t:"Pérdida renal: diurético, Gitelman o Bartter",pts:2,sig:"n2",
    fb:"Correcto: cloro urinario >20 con volumen bajo y TA normal. El vómito reciente daría cloro urinario <20."},
   {t:"Vómito autoinducido que la paciente nos oculta",pts:1,sig:"n2",fb:"Posible, pero el cloro urinario alto no encaja salvo que esté vomitando justo ahora."},
   {t:"Hiperaldosteronismo primario por adenoma",pts:0,sig:"n2",fb:"Tendría hipertensión; aquí la TA es 100/60."}]},
  n2:{t:"¿Cómo repones?",op:[
   {t:"Corrige el Mg y KCl oral 40 mEq c/8 h",pts:2,sig:"n3",ef:st=>{st.k+=0.9;st.mg=2;st.est="mejor"},
    fb:"Sin Mg no se cierra el ROMK y el K se sigue perdiendo: la hipopotasemia es refractaria."},
   {t:"KCl 20 mEq/h IV con monitor continuo",pts:1,sig:"n3",ef:st=>{st.k+=0.7;st.est="mejor"},
    fb:"Aceptable en K <2.5 con síntomas y vía central/monitor, pero la vía oral es más segura si tolera."},
   {t:"Potasio diluido en glucosado al 5 %",pts:0,sig:"n3",ef:st=>{st.k-=0.2;st.est="debilidad"},
    fb:"La glucosa libera insulina y mete más K a la célula: el K baja antes de subir."},
   {t:"Espironolactona sola, por el ahorro de K",pts:1,sig:"n3",ef:st=>{st.k+=0.4},fb:"Ahorra K y sirve en Gitelman/Bartter, pero primero repón y corrige el Mg."}]},
  n3:{t:st=>"K "+tN(st.k,1)+" y Mg "+tN(st.mg,1)+". El cociente calcio/creatinina urinario está bajo. ¿Diagnóstico más probable?",op:[
   {t:"Síndrome de Gitelman del adulto",pts:2,sig:"fin",ef:st=>{st.est="estable"},
    fb:"Encaja: hipocalciuria, hipomagnesemia, alcalosis hipopotasémica y presión normal-baja en una adulta joven."},
   {t:"Síndrome de Bartter clásico",pts:1,sig:"fin",fb:"Daría hipercalciuria y suele presentarse antes, con poliuria desde la infancia."},
   {t:"Abuso oculto de furosemida",pts:1,sig:"fin",fb:"Imita a Bartter (hipercalciuria). Si dudas, mide diuréticos en orina."}]}},
 fin:st=>"K final "+tN(st.k,1)+", Mg "+tN(st.mg,1)+". Reglas: busca el cloro urinario y la presión antes de etiquetar; y nunca repongas K en glucosado ni olvides el Mg.",
 ref:"KDIGO Controversies, Kidney Int 2020;97:42; CCN 7.ª ed., cap. 9 y 48"},

/* 9 */{id:"e-hiperca",titulo:"Hipercalcemia maligna",
 intro:"Varón de 69 años con mieloma. Confusión, estreñimiento, poliuria. Ca total 15.1, albúmina 3.2, creatinina 2.4 (TFGe 26), fósforo 4.8.",
 st:{ca:15.7,mg:2,po4:4.8,est:"confuso"},inicio:"n1",monitor:eMonCa,
 nodos:{n1:{t:"¿Qué haces primero?",op:[
   {t:"Salina 0.9 % a 200–300 mL/h, sin diurético",pts:2,sig:"n2",ef:st=>{st.ca-=1.5;st.est="más lúcido"},
    fb:"Correcto: está depletado por diuresis osmótica del calcio. Meta de diuresis 100–150 mL/h; el volumen es la base de las primeras horas."},
   {t:"Furosemida 40 mg IV para forzar calciuria",pts:0,sig:"n2",ef:st=>{st.ca-=0.3;st.est="hipotenso"},
    fb:"Ya no se recomienda de rutina: empeora la depleción. Úsala solo si hay sobrecarga de volumen."},
   {t:"Hemodiálisis inmediata con baño sin calcio",pts:1,sig:"n2",ef:st=>{st.ca-=3;st.est="más lúcido"},
    fb:"Baja rápido el calcio, pero se reserva para refractaria, anuria o cifras extremas con inestabilidad."}]},
  n2:{t:st=>"Ca corregido "+tN(st.ca,1)+" mg/dL. ¿Qué agregas?",op:[
   {t:"Calcitonina 4 UI/kg c/12 h y denosumab",pts:2,sig:"n3",ef:st=>{st.ca-=2.5;st.est="mejor"},
    fb:"La calcitonina da el puente de 48 h (taquifilaxia) y el antirresortivo sostiene. Con TFGe 26 se prefiere denosumab al bisfosfonato."},
   {t:"Ácido zoledrónico 4 mg IV en 15 minutos",pts:1,sig:"n3",ef:st=>{st.ca-=1.8},
    fb:"Funciona, pero con TFG <30 la guía recomienda evitarlo; si se usa, dosis y velocidad reducidas."},
   {t:"Prednisona 40 mg al día como único fármaco",pts:1,sig:"n3",ef:st=>{st.ca-=1.2},
    fb:"Útil en mieloma y en hipercalcemia por calcitriol (linfoma, granulomas), pero aquí no sustituye al antirresortivo."},
   {t:"Seguir solo con suero y vigilar",pts:0,sig:"n3",ef:st=>{st.ca-=0.4;st.est="confuso"},
    fb:"El suero baja 1–2 mg/dL y ahí se detiene: sin antirresortivo recae."}]},
  n3:{t:"A las 72 h, ¿qué vigilas?",op:[
   {t:"Hipocalcemia por denosumab; trata el mieloma",pts:2,sig:"fin",ef:st=>{st.est="estable"},
    fb:"Correcto: con ERC el denosumab produce hipocalcemia marcada; vigila Ca, vitamina D y PTH. Lo definitivo es tratar el tumor."},
   {t:"Repetir la calcitonina indefinidamente cada 12 h",pts:0,sig:"fin",fb:"A las 48 h deja de funcionar por taquifilaxia."},
   {t:"Reiniciar la tiazida y el calcio oral",pts:0,sig:"fin",ef:st=>{st.ca+=1.5;st.est="recae"},fb:"La tiazida retiene calcio: recaída."}]}},
 fin:st=>"Ca corregido final "+tN(st.ca,1)+" mg/dL. Orden: volumen → calcitonina como puente → denosumab o bisfosfonato según TFG → diálisis si es refractaria.",
 ref:"El-Hajj Fuleihan, J Clin Endocrinol Metab 2023;108:507 (doi:10.1210/clinem/dgac621)"},

/* 10 */{id:"e-realim",titulo:"Síndrome de realimentación",
 intro:"Mujer de 31 años con trastorno alimentario, IMC 13.5, sin comer casi nada en 12 días. Ingresa para nutrición. Al tercer día: PO4 1.1, K 2.8, Mg 1.1, edema y disnea.",
 st:{na:138,k:2.8,ca:8.8,mg:1.1,po4:1.1,est:"disnea"},inicio:"n1",monitor:st=>[["PO4",tN(st.po4,1),st.po4<1.5?"bad":(st.po4<2.5?"warn":"ok")],
  ["K",tN(st.k,1),st.k<3?"bad":(st.k<3.5?"warn":"ok")],["Mg",tN(st.mg,1),st.mg<1.2?"bad":"warn"],
  ["Estado",st.est||"estable",/disnea|arritmia|paro/i.test(st.est||"")?"bad":"ok"]],
 nodos:{n1:{t:"¿Qué está pasando?",op:[
   {t:"Realimentación: la insulina mete PO4 y K",pts:2,sig:"n2",
    fb:"Sí. ASPEN define el síndrome por una caída de 10–20 % (leve) a >30 % u órgano afectado (grave) en PO4, K o Mg dentro de los 5 días de reiniciar calorías."},
   {t:"Sepsis de origen aún no identificado",pts:0,sig:"n2",fb:"Hay que descartarla, pero el patrón trielectrolítico tras reiniciar calorías es característico."},
   {t:"Insuficiencia cardiaca primaria descompensada",pts:1,sig:"n2",fb:"La disnea puede ser por sobrecarga y por miocardiopatía de la desnutrición, pero la causa de fondo es la realimentación."}]},
  n2:{t:"Plan inmediato",op:[
   {t:"Bajar calorías, reponer y dar tiamina",pts:2,sig:"n3",
    ef:st=>{st.po4+=1.3;st.k+=0.8;st.mg+=0.8;st.est="mejor"},
    fb:"Correcto. ASPEN: reducir o pausar el aporte, corregir electrolitos y tiamina 100 mg/d (antes de la glucosa) por 5–7 días."},
   {t:"Suspender toda la nutrición hasta normalizar",pts:1,sig:"n3",ef:st=>{st.po4+=1;st.k+=0.6;st.mg+=0.6;st.est="mejor"},
    fb:"Se corrige, pero suspender del todo prolonga la desnutrición; basta reducir y reponer en paralelo."},
   {t:"Subir las calorías para ganar peso más rápido",pts:0,sig:"n3",ef:st=>{st.po4-=0.4;st.k-=0.4;st.est="arritmia"},
    fb:"Precipita arritmia e insuficiencia cardiaca: es la forma clásica de matar a estos pacientes."}]},
  n3:{t:"Dosis de fosfato en hipofosfatemia grave (1.1 mg/dL)",op:[
   {t:"0.16–0.32 mmol/kg IV, ≤10 mmol por tanda",pts:2,sig:"fin",ef:st=>{st.po4+=0.8;st.est="estable"},
    fb:"Correcto. Cada fracción se diluye y pasa en 4–6 h; el fosfato de potasio aporta K, cuéntalo en el total y vigila el calcio ionizado."},
   {t:"Fosfato oral 1 g/d como única medida",pts:1,sig:"fin",ef:st=>{st.po4+=0.3},fb:"La vía enteral no es inferior a la IV, pero con PO4 <1.5 y síntomas esa dosis se queda corta; además da diarrea."},
   {t:"Esperar a que se normalice con la dieta y el aporte",pts:0,sig:"fin",ef:st=>{st.po4-=0.2;st.est="arritmia"},fb:"Con PO4 <1 hay riesgo de arritmia, rabdomiólisis y falla ventilatoria."}]}},
 fin:st=>"PO4 "+tN(st.po4,1)+", K "+tN(st.k,1)+", Mg "+tN(st.mg,1)+". Prevención: identificar riesgo, empezar con 10–20 kcal/kg/d, tiamina antes de la glucosa y medir electrolitos cada 12 h los primeros 3 días.",
 ref:"ASPEN, Nutr Clin Pract 2020;35:178; Ramanan, J Clin Med 2024;13:7165"},

/* 11 */{id:"e-hipomg",titulo:"Hipomagnesemia por IBP",
 intro:"Mujer de 62 años con omeprazol desde hace 4 años. Calambres, parestesias y Chvostek positivo. Mg 0.9, Ca corregido 7.6, K 3.0, PTH baja-normal, FEMg 1.2 %.",
 st:{na:139,k:3.0,ca:7.6,mg:0.9,po4:3.2,est:"parestesias"},inicio:"n1",monitor:eMonCa,
 nodos:{n1:{t:"FEMg 1.2 % con hipomagnesemia. ¿Qué significa?",op:[
   {t:"El riñón retiene: la pérdida es digestiva",pts:2,sig:"n2",
    fb:"Correcto: FEMg <2 % indica respuesta renal adecuada. Los IBP bloquean la absorción intestinal por TRPM6/7."},
   {t:"Pérdida renal en el túbulo contorneado distal",pts:0,sig:"n2",fb:"Eso daría FEMg >2–4 % (diurético, cisplatino, Gitelman, anfotericina)."},
   {t:"Que la FEMg no sirve cuando el Mg está bajo",pts:0,sig:"n2",fb:"Al revés: es justo cuando más informa, porque el riñón debería estar reteniendo."}]},
  n2:{t:"¿Por qué tiene también hipocalcemia e hipopotasemia?",op:[
   {t:"El Mg bajo frena la PTH y abre el ROMK",pts:2,sig:"n3",
    fb:"Sí: hipomagnesemia grave causa hipoparatiroidismo funcional y resistencia a PTH, y favorece la fuga renal de K."},
   {t:"Por un déficit de vitamina D no diagnosticado",pts:1,sig:"n3",fb:"Puede coexistir, pero la PTH baja-normal con hipocalcemia apunta al Mg."},
   {t:"Es casualidad: su dieta es muy pobre",pts:0,sig:"n3",fb:"La tríada Mg-Ca-K bajos con PTH inapropiada es un patrón reconocido."}]},
  n3:{t:"Tratamiento",op:[
   {t:"Suspender el IBP y Mg IV 1–2 g",pts:2,sig:"fin",ef:st=>{st.mg+=1;st.ca+=1.1;st.k+=0.6;st.est="asintomática"},
    fb:"Correcto: el Mg se normaliza en días al retirar el IBP; si necesita antiácido, usa anti-H2. El Ca y el K suben solos al corregir el Mg."},
   {t:"Calcio IV y potasio oral, sin tocar el IBP",pts:0,sig:"fin",ef:st=>{st.ca+=0.3;st.k+=0.2;st.est="parestesias"},
    fb:"Sin corregir el Mg, ni el calcio ni el potasio se sostienen."},
   {t:"Magnesio oral 400 mg/d y revisión en un mes",pts:1,sig:"fin",ef:st=>{st.mg+=0.4;st.ca+=0.4;st.k+=0.3},
    fb:"Razonable si está asintomática, pero con tetania y Mg 0.9 conviene la vía IV; y hay que retirar el IBP."}]}},
 fin:st=>"Mg "+tN(st.mg,1)+", Ca "+tN(st.ca,1)+", K "+tN(st.k,1)+". Lección de guardia: ante hipopotasemia o hipocalcemia que no corrigen, mide el magnesio y revisa el IBP.",
 ref:"Liamis & Hoorn, Pharmacol Res Perspect 2021;9:e00829; CCN 7.ª ed., cap. 11"},

/* 12 */{id:"e-ejercicio",titulo:"Hiponatremia por ejercicio",
 intro:"Corredora de 29 años en un maratón: 4 h 50 min, bebió agua en cada puesto y ganó 2 kg. Al cruzar la meta: cefalea, vómito y confusión. Na 118 en el sitio.",
 st:{na:118,k:4.2,est:"confusa",d24:0},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"Está confusa en la carpa médica. ¿Qué haces?",op:[
   {t:"Salina 3 %: 100 mL IV en 10 min, repetible",pts:2,sig:"n2",ef:st=>{st.na+=2;st.d24+=2;st.est="mejor"},
    fb:"Correcto. La guía de Wilderness Medical Society indica 100 mL de 3 % en bolo, hasta 3 veces, ante síntomas neurológicos."},
   {t:"Hidratarla con agua y electrolitos orales",pts:0,sig:"n2",ef:st=>{st.na-=3;st.d24-=3;st.est="convulsión"},
    fb:"Error que mata: más agua libre con ADH alta. Es el patrón de las muertes descritas en maratones."},
   {t:"Suero fisiológico 0.9 % a 500 mL en una hora",pts:0,sig:"n2",ef:st=>{st.na-=1;st.d24-=1;st.est="confusa"},
    fb:"La 0.9 % es casi isotónica frente al suero y puede empeorar por desalinización. No es el líquido de esta urgencia."},
   {t:"Esperar: con el reposo diuresará sola el agua",pts:1,sig:"n2",ef:st=>{st.est="confusa"},
    fb:"Sirve en el asintomático (reposo y restricción hasta que orine), nunca con encefalopatía."}]},
  n2:{t:"¿Por qué se puso hiponatrémica si bebió agua «normal»?",op:[
   {t:"Exceso de agua con ADH no suprimida",pts:2,sig:"n3",
    fb:"Exacto: ejercicio, AINE, dolor y náusea mantienen la ADH; beber por encima de la sed es la causa principal, no la pérdida de sal por sudor."},
   {t:"Pérdida masiva de sodio por el sudor",pts:1,sig:"n3",fb:"Contribuye en los «salty sweaters», pero sin exceso de agua no basta para llegar a 118."},
   {t:"Rabdomiólisis con secuestro de sodio",pts:0,sig:"n3",fb:"La rabdomiólisis puede acompañarla, pero no explica la hiponatremia dilucional."}]},
  n3:{t:"Ya reaccionó. ¿Qué le dices para la próxima carrera?",op:[
   {t:"Beber según la sed, no por horario",pts:2,sig:"fin",ef:st=>{st.na+=6;st.d24+=6;st.est="estable"},
    fb:"Es la medida preventiva central. Pesarse antes y después ayuda: ganar peso en carrera es la señal de alarma."},
   {t:"Cambiar el agua por bebida deportiva",pts:1,sig:"fin",ef:st=>{st.na+=5;st.d24+=5},
    fb:"Las bebidas deportivas son hipotónicas respecto al plasma: no previenen si sigue bebiendo de más."},
   {t:"Tomar sal en tabletas cada 30 minutos",pts:0,sig:"fin",ef:st=>{st.na+=5;st.d24+=5},
    fb:"No ha demostrado prevenirla y puede dar molestias digestivas; el problema es el volumen de agua."}]}},
 fin:st=>"Na final "+tN(st.na,1)+". En hiponatremia por ejercicio el cuadro es agudo (<48 h): el cerebro no se adaptó, así que el riesgo real es el edema y no la desmielinización. Trátala rápido con 3 % y no la «hidrates».",
 ref:"Wilderness Medical Society, hiponatremia por ejercicio 2019 (Wilderness Environ Med 2020;31:50)"},

/* 13 */{id:"e-hiperk-fx",titulo:"Hiperpotasemia del trasplantado",
 intro:"Varón de 41 años, trasplante renal hace 5 meses, tacrolimús y trimetoprima-sulfametoxazol. Creatinina estable en 1.4. K 6.2, HCO3 19, cloro 112, brecha aniónica normal, ECG normal.",
 st:{na:138,k:6.2,est:"estable",hco3:19,ecg:"normal",d24:0},inicio:"n1",monitor:eMonK,
 nodos:{n1:{t:"K 6.2 con acidosis hiperclorémica y función estable. ¿Qué es?",op:[
   {t:"ATR tipo 4 por tacrolimús y trimetoprima",pts:2,sig:"n2",
    fb:"Sí: el tacrolimús activa el NCC y causa hipoaldosteronismo hiporreninémico; la trimetoprima bloquea el ENaC como un ahorrador de potasio."},
   {t:"Rechazo agudo del injerto en curso",pts:0,sig:"n2",fb:"La creatinina está estable; el rechazo no da este patrón aislado."},
   {t:"Acidosis tubular renal distal, tipo 1",pts:1,sig:"n2",fb:"La tipo 1 cursa con hipopotasemia y orina que no acidifica, no con K alto."},
   {t:"Pseudohiperpotasemia por la toma de muestra",pts:1,sig:"n2",fb:"Siempre hay que descartarla, pero aquí la acidosis hiperclorémica acompaña y hace real el dato."}]},
  n2:{t:"¿Qué haces con los fármacos?",op:[
   {t:"Mide el nivel de tacrolimús y revisa la dieta",pts:2,sig:"n3",ef:st=>{st.k-=0.3},
    fb:"Correcto: primero el nivel (si está alto, ajústalo), dieta baja en K y revisar IECA, AINE y heparina. La profilaxis no se suspende a la ligera."},
   {t:"Suspender ya la profilaxis contra Pneumocystis",pts:0,sig:"n3",ef:st=>{st.k-=0.6;st.est="riesgo de infección"},
    fb:"Quitarla expone a neumonía por Pneumocystis. Primero se intenta controlar el K; cambiar de agente es la última opción y se consulta con trasplantes."},
   {t:"Bajar el tacrolimús a la mitad sin medir",pts:0,sig:"n3",ef:st=>{st.k-=0.4;st.est="riesgo de rechazo"},
    fb:"Reducir a ciegas el inmunosupresor arriesga rechazo: es justamente lo que advierten las series de ATR hiperpotasémica postrasplante."},
   {t:"No tocar nada y repetir el K en una semana",pts:1,sig:"n3",fb:"Con 6.2 hay que actuar: dieta, bicarbonato y revisión de fármacos no pueden esperar siete días."}]},
  n3:{t:"El K sigue en 6 con dieta. ¿Tratamiento de fondo?",op:[
   {t:"Bicarbonato oral y, si persiste, un quelante",pts:2,sig:"fin",ef:st=>{st.k-=0.9;st.hco3=23;st.est="estable"},
    fb:"Corregir la acidosis con bicarbonato sube el HCO3 y baja el K; con K ≥5.5 persistente, patirómero o SZC permiten mantener los fármacos necesarios."},
   {t:"Fludrocortisona 0.1 mg al día de entrada",pts:1,sig:"fin",ef:st=>{st.k-=0.7;st.est="edema"},
    fb:"Puede usarse en el hipoaldosteronismo, pero retiene sodio y sube la presión: no es la primera opción en trasplantado hipertenso."},
   {t:"Furosemida diaria para forzar más la caliuresis",pts:1,sig:"fin",ef:st=>{st.k-=0.5},
    fb:"Ayuda si hay buena diuresis y volumen conservado, pero depleta y puede dañar el injerto."},
   {t:"Insulina con glucosa cada tercer día",pts:0,sig:"fin",ef:st=>{st.k-=0.2;st.est="hipoglucemia"},
    fb:"Es un tratamiento agudo que no saca potasio del cuerpo: no tiene lugar en el manejo crónico."}]}},
 fin:st=>"K final "+tN(st.k,1)+". Regla para la guardia: ante hiperpotasemia con acidosis hiperclorémica, brecha normal y creatinina estable, el culpable casi siempre está en la receta (tacrolimús, trimetoprima, IECA/ARA, AINE, heparina, β-bloqueador).",
 ref:"Mohib, Cureus 2024;16:e55379; KDIGO Controversies, Kidney Int 2020;97:42; CCN 7.ª ed., cap. 9"},

/* 14 */{id:"e-huesohambriento",titulo:"Hipocalcemia tras paratiroidectomía",
 intro:"Mujer de 38 años en hemodiálisis desde hace 9 años; paratiroidectomía subtotal ayer por PTH 2100 y fosfatasa alcalina 980. Hoy: parestesias, Chvostek y Trousseau. Ca corregido 6.4, ionizado 0.78, PO4 1.9, Mg 1.5.",
 st:{na:139,k:4.4,ca:6.4,mg:1.5,po4:1.9,est:"tetania"},inicio:"n1",monitor:eMonCa,
 nodos:{n1:{t:"Tiene tetania con ionizado 0.78. ¿Primera acción?",op:[
   {t:"Gluconato de calcio 1–2 g IV en 10–20 min",pts:2,sig:"n2",ef:st=>{st.ca+=1.2;st.est="mejor"},
    fb:"Correcto: bolo diluido y luego infusión de 0.5–1.5 mg/kg/h de calcio elemental, titulada con ionizado cada 4–6 h."},
   {t:"Carbonato de calcio oral, 2 g con alimentos",pts:1,sig:"n2",ef:st=>{st.ca+=0.3;st.est="tetania"},
    fb:"El oral es la base del sostén, pero con tetania e ionizado <0.9 la vía IV no se puede posponer."},
   {t:"Subir el calcio del baño en la próxima diálisis",pts:1,sig:"n2",ef:st=>{st.ca+=0.5;st.est="tetania"},
    fb:"Es una herramienta útil en diálisis, pero no resuelve la urgencia de hoy en la cama."},
   {t:"Calcitriol oral a dosis alta, sin calcio IV",pts:0,sig:"n2",ef:st=>{st.ca+=0.2;st.est="tetania"},
    fb:"Tarda horas o días en actuar; sin calcio IV el riesgo es laringoespasmo y convulsión."}]},
  n2:{t:"El PO4 está en 1.9 y la PTH posoperatoria en 48 pg/mL. ¿Cómo lo interpretas?",op:[
   {t:"Hueso hambriento: el hueso capta Ca, P y Mg",pts:2,sig:"n3",
    fb:"Sí. Se distingue del hipoparatiroidismo posquirúrgico porque la PTH no está suprimida y el fosfato está bajo, no alto."},
   {t:"Hipoparatiroidismo definitivo posquirúrgico",pts:0,sig:"n3",fb:"En ese caso la PTH sería indetectable y el fosfato estaría alto por falta de fosfaturia."},
   {t:"Exceso de quelantes de fósforo en la receta",pts:1,sig:"n3",fb:"Hay que suspenderlos, pero no explican por sí solos una hipocalcemia de esta magnitud."}]},
  n3:{t:"Plan de los siguientes días",op:[
   {t:"Calcio y calcitriol altos, Ca y Mg c/8–12 h",pts:2,sig:"fin",ef:st=>{st.ca+=1.4;st.mg+=0.4;st.po4+=0.9;st.est="estable"},
    fb:"Así es: hacen falta gramos de calcio elemental y calcitriol por semanas, con magnesio corregido y quelantes suspendidos."},
   {t:"Alta hoy con calcio oral y cita en un mes",pts:0,sig:"fin",ef:st=>{st.ca-=0.8;st.est="arritmia"},
    fb:"La hipocalcemia del hueso hambriento se profundiza entre el día 1 y el 3: dar de alta sin vigilancia es peligroso."},
   {t:"Reiniciar el cinacalcet que tomaba antes de operar",pts:0,sig:"fin",ef:st=>{st.ca-=1;st.est="tetania"},
    fb:"El calcimimético baja aún más el calcio: está contraindicado en esta fase."},
   {t:"Solo vigilar: se corrige sola en unos días",pts:1,sig:"fin",ef:st=>{st.ca+=0.2},
    fb:"En el hiperparatiroidismo renal el síndrome dura semanas y llega a 75–90 % de los operados: no se deja sin tratamiento."}]}},
 fin:st=>"Ca corregido final "+tN(st.ca,1)+" mg/dL. Antes de operar, la fosfatasa alcalina y la PTH muy altas, la edad joven y los años en diálisis anticipan el hueso hambriento: deja indicados calcio, calcitriol y mediciones cada 8–12 h desde el día 0.",
 ref:"Carsote & Nistor, Diagnostics 2023;13:1953; KDIGO CKD-MBD 2017; CCN 7.ª ed., cap. 10"},

/* 15 */{id:"e-hiperglucemia",titulo:"«Hiponatremia» con glucosa de 1100",
 intro:"Varón de 58 años con estado hiperosmolar: glucosa 1100 mg/dL, Na medido 126, K 5.2, BUN 46, osm medida 352. Somnoliento, mucosas secas, TA 100/60.",
 st:{na:126,k:5.2,est:"somnoliento",d24:0},inicio:"n1",monitor:eMon,
 nodos:{n1:{t:"¿Cómo lees ese sodio de 126?",op:[
   {t:"Corrígelo: el Na real ronda 142",pts:2,sig:"n2",
    fb:"Correcto. Con factor 2.4 (mejor arriba de 400 mg/dL) el Na corregido es ~150; con 1.6, ~142. Está hipernatrémico en términos de agua, no hiponatrémico."},
   {t:"Es hiponatremia verdadera: dale salina 3 %",pts:0,sig:"n2",ef:st=>{st.na+=6;st.d24+=6;st.est="deterioro"},
    fb:"Grave error: la osmolalidad efectiva es alta (2×126 + 1100/18 ≈ 313). Añadir tonicidad empeora la deshidratación celular."},
   {t:"Es pseudohiponatremia del laboratorio",pts:0,sig:"n2",fb:"No: en la pseudohiponatremia la osm medida es normal. Aquí es 352, es decir, translocacional verdadera."},
   {t:"Es un artefacto sin importancia clínica",pts:1,sig:"n2",fb:"Sí hay dilución real por el agua que sale de la célula, pero importa mucho: define qué líquido eliges."}]},
  n2:{t:"¿Qué líquido inicias?",op:[
   {t:"Salina 0.9 % por el déficit de volumen",pts:2,sig:"n2b",ef:st=>{st.na+=2;st.est="mejor perfundido"},
    fb:"Correcto: el déficit es de 8–10 L y hay hipoperfusión. Frente a una osmolalidad de 352 la 0.9 % ya es hipotónica."},
   {t:"Glucosado 5 % para reponer el agua libre",pts:0,sig:"n2b",ef:st=>{st.est="hipotenso"},
    fb:"Con hiperglucemia de 1100 el glucosado es absurdo: no corrige el volumen y mantiene la carga osmótica."},
   {t:"NaCl 0.45 % desde el primer litro",pts:1,sig:"n2b",ef:st=>{st.na+=1},
    fb:"Se usa después, cuando el Na corregido sigue alto y ya hay estabilidad hemodinámica; no como reanimación inicial."}]},
  n2b:{t:"Con insulina la glucosa va a bajar. ¿Qué le pasará al sodio medido?",op:[
   {t:"Subirá: el agua regresa a la célula",pts:2,sig:"n3",ef:st=>{st.na+=10;st.d24+=10},
    fb:"Exacto, y es esperado: el Na medido sube hacia el corregido. No lo trates como sobrecorrección de hiponatremia."},
   {t:"Bajará porque la insulina diluye el plasma",pts:0,sig:"n3",fb:"La insulina no diluye: al bajar la glucosa se retira el soluto que sacaba agua de la célula."},
   {t:"Se quedará igual mientras siga la insulina",pts:1,sig:"n3",fb:"Sube casi siempre; si no lo hace, sospecha que estás dando demasiada agua libre."}]},
  n3:{t:"El K entró en 5.2 y lleva 2 h de insulina. ¿Qué vigilas?",op:[
   {t:"Que el K caerá: repón al bajar de 5.0",pts:2,sig:"fin",ef:st=>{st.k-=1.4;st.est="estable"},
    fb:"Correcto: el K total está depletado aunque el plasmático se vea alto. El consenso ADA/EASD 2024 indica reponer al bajar de 5.0 y detener la insulina si es <3.3."},
   {t:"Quelante de potasio por la hiperpotasemia",pts:0,sig:"fin",ef:st=>{st.k-=2.2;st.est="arritmia"},
    fb:"Lo llevas a hipopotasemia grave: ese K alto es puro desplazamiento transcelular, no exceso corporal."},
   {t:"Nada: con función renal normal se autorregula",pts:1,sig:"fin",ef:st=>{st.k-=1.8},
    fb:"La caída puede ser brusca y provocar arritmia; hay que medirlo cada 2–4 h."}]}},
 fin:st=>"Na medido final "+tN(st.na,1)+" y K "+tN(st.k,1)+". Tres lecturas de un mismo sodio bajo: pseudohiponatremia (osm normal), translocacional (osm alta, como aquí) e hipotónica (osm efectiva <275). Solo la última se trata con salina 3 %.",
 ref:"Hillier, Am J Med 1999;106:399; consenso ADA/EASD de crisis hiperglucémicas 2024; CCN 7.ª ed., cap. 8"}
];
