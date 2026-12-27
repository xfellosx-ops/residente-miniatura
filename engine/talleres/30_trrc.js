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
   Dic 2026 (revisión de Alfredo): filtros y bolsas por nombre comercial (solo texto) con fuentes en TRRC_FILTROS/TRRC_BOLSAS;
   calcio en mg/dL ↔ mmol/L; mezclas de calcio por dilución; citrato por flujo de PBP; sugerencia de anticoagulación (KDIGO §5.3 + hoja de su hospital).
   Las pantallas imitan el ESTILO de un monitor de TRRC: sin logotipos. */

/* ---------- catálogos: filtros y bolsas por nombre comercial (solo texto; sin logotipos) ----------
   Fuente de cada dato: "v" = ficha técnica o etiqueta consultada (dic 2026); "e" = cifras de la línea del fabricante
   que cuadran por electroneutralidad, sin la etiqueta a la vista; "a" = APROXIMADO (estimación o dato no verificable). */
const TRRC_FUENTE={v:"ficha técnica",e:"cuadra por electroneutralidad; confirma la etiqueta",a:"APROXIMADO: confirma en el inserto"};
// KUF: los fabricantes de TRRC no lo publican porque la máquina controla la UF; donde no hay ficha se estima 30 mL/h/mmHg por m².
const TRRC_FILTROS=[
 {id:"st150",n:"Prismaflex ST150",mem:"AN69 ST",sup:1.5,kuf:45,vol:193,qb:"100–450",f:{sup:"v",kuf:"a",vol:"v"},nota:"Adulto ≥ 30 kg. Tratamiento de superficie que adsorbe heparina."},
 {id:"st100",n:"Prismaflex ST100",mem:"AN69 ST",sup:1,kuf:30,vol:155,qb:"75–400",f:{sup:"v",kuf:"a",vol:"v"},nota:"Adulto ≥ 30 kg."},
 {id:"st60",n:"Prismaflex ST60",mem:"AN69 ST",sup:.6,kuf:18,vol:97,qb:"50–180",f:{sup:"v",kuf:"a",vol:"v"},nota:"Niños > 11 kg."},
 {id:"oxiris",n:"oXiris",mem:"AN69 ST + polietilenimina + heparina",sup:1.5,kuf:45,vol:193,qb:"100–450",f:{sup:"v",kuf:"a",vol:"v"},nota:"Adsorbe endotoxina y citocinas; sin beneficio probado en mortalidad."},
 {id:"m150",n:"Prismaflex M150",mem:"AN69",sup:1.5,kuf:45,vol:193,qb:"100–450",f:{sup:"v",kuf:"a",vol:"v"},nota:"⚠ AN69 sin ST + IECA: reacción anafilactoide por bradicinina."},
 {id:"m100",n:"Prismaflex M100",mem:"AN69",sup:.9,kuf:27,vol:155,qb:"75–400",f:{sup:"v",kuf:"a",vol:"v"},nota:"⚠ AN69 sin ST + IECA: reacción anafilactoide por bradicinina."},
 {id:"m60",n:"Prismaflex M60",mem:"AN69",sup:.6,kuf:18,vol:97,qb:"50–180",f:{sup:"v",kuf:"a",vol:"v"},nota:"⚠ AN69 sin ST + IECA: reacción anafilactoide por bradicinina."},
 {id:"hf1400",n:"Prismaflex HF1400",mem:"PAES",sup:1.4,kuf:46,vol:186,qb:"≥ 100",f:{sup:"v",kuf:"v",vol:"v"},nota:"Adulto > 30 kg. Poliariletersulfona."},
 {id:"hf1000",n:"Prismaflex HF1000",mem:"PAES",sup:1.1,kuf:33,vol:165,qb:"≥ 75",f:{sup:"v",kuf:"a",vol:"v"},nota:"Adulto > 30 kg. Poliariletersulfona."},
 {id:"hf20",n:"Prismaflex HF20",mem:"PAES",sup:.2,kuf:6,vol:60,qb:"20–100",f:{sup:"a",kuf:"a",vol:"a"},nota:"Pediátrico (lactantes). Volumen y Qb aproximados."},
 {id:"av1000",n:"Ultraflux AV1000S (multiFiltrate)",mem:"Polisulfona",sup:1.8,kuf:54,vol:130,qb:"100–400",f:{sup:"v",kuf:"a",vol:"a"},nota:"Membrana y volumen sin ficha a la vista."},
 {id:"av600",n:"Ultraflux AV600S (multiFiltrate)",mem:"Polisulfona",sup:1.4,kuf:42,vol:100,qb:"100–300",f:{sup:"v",kuf:"a",vol:"a"},nota:"Membrana y volumen sin ficha a la vista."},
 {id:"emic2",n:"Ultraflux EMiC2 (multiFiltrate)",mem:"Polisulfona de corte medio",sup:1.8,kuf:54,vol:130,qb:"100–400",f:{sup:"a",kuf:"a",vol:"a"},nota:"Corte más alto: pierde algo de albúmina. Datos aproximados."},
 {id:"aqmx12",n:"Aquamax HF12",mem:"Poliétersulfona",sup:1.2,kuf:36,vol:90,qb:"100–300",f:{sup:"a",kuf:"a",vol:"a"},nota:"Datos aproximados: confirma en el inserto."},
 {id:"aqmx07",n:"Aquamax HF07",mem:"Poliétersulfona",sup:.7,kuf:21,vol:60,qb:"50–200",f:{sup:"a",kuf:"a",vol:"a"},nota:"Datos aproximados: confirma en el inserto."},
 {id:"tpe2000",n:"Prismaflex TPE 2000",mem:"Polipropileno (plasmafiltro)",sup:.35,kuf:0,vol:125,qb:"100–400",f:{sup:"v",kuf:"a",vol:"v"},nota:"PLASMAFÉRESIS, no TRRC: deja pasar proteínas."},
 {id:"tpe1000",n:"Prismaflex TPE 1000",mem:"Polipropileno (plasmafiltro)",sup:.15,kuf:0,vol:73,qb:"50–180",f:{sup:"v",kuf:"a",vol:"v"},nota:"PLASMAFÉRESIS pediátrica, no TRRC."},
 {id:"propio",n:"Mi filtro (escribe los datos)",mem:"la tuya",sup:1.5,kuf:45,vol:0,qb:"—",f:{sup:"v",kuf:"v",vol:"v"},nota:"Copia los datos del inserto."}];
const trrcFil=id=>TRRC_FILTROS.find(f=>f.id===id)||null;
const TRRC_FIL_OPTS=TRRC_FILTROS.map(f=>[f.id,f.n+(f.id==="propio"?"":" · "+tN(f.sup,2)+" m²")]);
const TRRC_FIL_CRRT=TRRC_FIL_OPTS.filter(o=>!/^tpe/.test(o[0]));
// c = [Na, K, Ca, Mg, Cl, HCO₃, lactato, citrato total, fosfato, glucosa] en mmol/L; ac = ácido cítrico incluido en el citrato total (no lleva Na)
const TRRC_BOLSAS=[
 {id:"pc18",g:"hoja",n:"Prismocitrate 18/0",c:[140,0,0,0,86,0,0,18,0,0],f:"v",uso:"PBP con citrato",nota:"Misma fórmula que Regiocit. Sin calcio ni magnesio."},
 {id:"pskca",g:"hoja",n:"Prismasate K4 Ca2 (≈ BGK 4/2.5)",c:[140,4,1.25,.75,113,32,3,0,0,6.1],f:"v",uso:"sin citrato",nota:"La hoja dice “K 4, Ca 2”: la fórmula comercial es BGK 4/2.5 (Ca 2.5 mEq/L = 1.25 mmol/L). Confírmalo en la etiqueta."},
 {id:"psk0",g:"hoja",n:"Prismasate K0 (BK 0/3.5)",c:[140,0,1.75,.5,109.5,32,3,0,0,0],f:"v",uso:"hiperpotasemia grave, pocas horas",nota:"Lleva calcio 1.75 mmol/L: no con citrato."},
 {id:"pkb22",g:"hoja",n:"Prismocal B22 (K4, Ca 0)",c:[140,4,0,.75,120.5,22,3,0,0,6.1],f:"e",uso:"dializante o reposición con citrato",nota:"Sin calcio y con bicarbonato bajo para compensar el álcali del citrato."},
 {id:"hb4",g:"hoja",n:"Hbiofluids K4 Ca1.5",c:[140,4,1.5,.5,113,35,0,0,0,0],f:"a",uso:"sin citrato",nota:"Solo el K y el Ca vienen de tu hoja; Na, Mg, Cl y bicarbonato son SUPUESTOS. Captura la etiqueta en “Mi bolsa”."},
 {id:"hb25",g:"hoja",n:"Hbiofluids K2.5 Ca1.5",c:[140,2.5,1.5,.5,111.5,35,0,0,0,0],f:"a",uso:"sin citrato, K alto",nota:"Solo el K y el Ca vienen de tu hoja; el resto es SUPUESTO. Captura la etiqueta en “Mi bolsa”."},
 {id:"regio",g:"Baxter",n:"Regiocit",c:[140,0,0,0,86,0,0,18,0,0],f:"v",uso:"PBP con citrato",nota:"Ficha técnica europea: Na 140, Cl 86, citrato 18 mmol/L."},
 {id:"pc102",g:"Baxter",n:"Prismocitrate 10/2",c:[136,0,0,0,106,0,0,12,0,0],ac:2,f:"e",uso:"PBP con citrato",nota:"Citrato 10 + ácido cítrico 2 = 12 mmol/L de citrato total. Sin la ficha a la vista: confirma."},
 {id:"bgk22",g:"Baxter",n:"Prismasol/Prismasate BGK 2/3.5",c:[140,2,1.75,.5,111.5,32,3,0,0,6.1],f:"e",uso:"sin citrato, K alto",nota:"Lleva calcio: no con citrato."},
 {id:"ps4",g:"Baxter",n:"Prismasol 4 (K4, Ca 1.75)",c:[140,4,1.75,.5,113.5,32,3,0,0,6.1],f:"v",uso:"sin citrato",nota:"Presentación europea."},
 {id:"bgk40",g:"Baxter",n:"Prismasate BGK 4/0/1.2 (sin Ca)",c:[140,4,0,.6,110.2,32,3,0,0,6.1],f:"e",uso:"dializante con citrato",nota:"Sin calcio; bicarbonato 32: vigila alcalosis con citrato."},
 {id:"bgk025",g:"Baxter",n:"Prismasate BGK 0/2.5",c:[140,0,1.25,.75,109,32,3,0,0,6.1],f:"e",uso:"hiperpotasemia grave, pocas horas",nota:"Lleva calcio: no con citrato."},
 {id:"p0cal",g:"Baxter",n:"Prism0cal (K0, Ca 0)",c:[140,0,0,.5,106,32,3,0,0,0],f:"e",uso:"dializante con citrato y K alto",nota:"Sin calcio ni potasio: solo unas horas."},
 {id:"phox",g:"Baxter",n:"Phoxilium (con fosfato)",c:[140,4,1.25,.6,115.9,30,0,0,1.2,0],f:"v",uso:"sin citrato; previene hipofosfatemia",nota:"Fosfato 1.2 mmol/L. Lleva calcio: no con citrato."},
 {id:"biph",g:"Baxter",n:"Biphozyl (fosfato, sin Ca)",c:[140,4,0,.75,122,22,0,0,1,0],f:"v",uso:"con citrato; previene hipofosfatemia",nota:"Sin calcio ni glucosa."},
 {id:"mbic4",g:"Fresenius",n:"multiBic K4",c:[140,4,1.5,.5,113,35,0,0,0,5.55],f:"v",uso:"sin citrato",nota:"Etiqueta: Ca 1.53, Mg 0.50 mmol/L."},
 {id:"mbic2",g:"Fresenius",n:"multiBic K2",c:[140,2,1.5,.5,111,35,0,0,0,5.55],f:"e",uso:"sin citrato, K alto",nota:"Lleva calcio: no con citrato."},
 {id:"cica4",g:"Fresenius",n:"Ci-Ca Dialysate K4",c:[133,4,0,.75,118.5,20,0,0,0,5.55],f:"v",uso:"dializante con citrato (Ci-Ca)",nota:"Na 133 y bicarbonato 20 para compensar el sodio y el álcali del citrato."},
 {id:"cica2",g:"Fresenius",n:"Ci-Ca Dialysate K2",c:[133,2,0,.75,116.5,20,0,0,0,5.55],f:"e",uso:"dializante con citrato y K alto",nota:"Sin calcio."},
 {id:"tsc4",g:"Fresenius",n:"Citrato trisódico 4 % (Ci-Ca)",c:[408,0,0,0,0,0,0,136,0,0],f:"v",uso:"citrato concentrado prefiltro",nota:"136 mmol/L: va a 150–250 mL/h, no como PBP de litros. Mucho sodio."},
 {id:"duo2",g:"B. Braun",n:"Duosol K2",c:[140,2,1.5,.5,111,35,0,0,0,0],f:"v",uso:"sin citrato, K alto",nota:"Hay presentaciones con y sin glucosa."},
 {id:"duo4",g:"B. Braun",n:"Duosol K4",c:[140,4,1.5,.5,113,35,0,0,0,0],f:"e",uso:"sin citrato",nota:"Hay presentaciones con y sin glucosa."},
 {id:"acc2",g:"Nikkiso/Baxter",n:"Accusol 35 K2",c:[140,2,1.75,.5,111.3,35,0,0,0,5.55],f:"v",uso:"sin citrato, K alto",nota:"Lleva calcio: no con citrato."},
 {id:"acc4",g:"Nikkiso/Baxter",n:"Accusol 35 K4",c:[140,4,1.75,.5,113.3,35,0,0,0,5.55],f:"e",uso:"sin citrato",nota:"Lleva calcio: no con citrato."},
 {id:"propia",g:"",n:"Mi bolsa (escribe la etiqueta)",c:[140,4,0,.5,113,32,3,0,0,0],f:"v",uso:"—",nota:"Convierte mEq a mmol: Ca y Mg ÷ 2."}];
const trrcBol=id=>TRRC_BOLSAS.find(b=>b.id===id)||null;
const TRRC_BOL_OPTS=TRRC_BOLSAS.map(b=>[b.id,(b.g==="hoja"?"★ ":"")+b.n]);
const TRRC_BOL_CIT=TRRC_BOLSAS.filter(b=>b.c[7]>0||b.id==="propia").map(b=>[b.id,(b.g==="hoja"?"★ ":"")+b.n+(b.id==="propia"?"":" · "+b.c[7]+" mmol/L")]);
const TRRC_BOL_SINCIT=TRRC_BOLSAS.filter(b=>!(b.c[7]>0)).map(b=>[b.id,(b.g==="hoja"?"★ ":"")+b.n]);

/* ---------- calcio: unidades y mezclas ---------- */
const TRRC_SAL={glu:{n:"Gluconato de calcio 10 %",mmol:.2325,mg:9.3},clo:{n:"Cloruro de calcio 10 %",mmol:.68,mg:27.3}};
const trrcCaTot=(x,u)=>u==="mg"?x*.2495:x;       // Ca total mg/dL → mmol/L (1 mg/dL = 0.2495 mmol/L)
const trrcCaIon=(x,u)=>u==="mg"?x/4.008:x;       // Ca iónico mg/dL → mmol/L (1 mmol/L = 4.008 mg/dL)

/* ---------- Ca iónico ESTIMADO (modelos didácticos, no validados) ----------
   1) POSTFILTRO. Curva dosis-respuesta del citrato por interpolación lineal entre los puntos
   que reportan los protocolos (SOHO 3.0, Ci-Ca, Delphi 2026): alrededor de 3 mmol/L de sangre
   deja el circuito en 0.25–0.35 mmol/L. Se escala por el Ca iónico del paciente (referencia 1.15). */
const TRRC_ICA_DR=[[1.5,.60],[2,.45],[2.5,.36],[3,.30],[3.5,.26],[4,.22],[4.5,.19],[5,.17],[6,.14]];
function trrcICaPost(citd,icaPre){const d=Math.max(0,trrcNum(citd,3)),T=TRRC_ICA_DR,ref=Math.max(.4,trrcNum(icaPre,1.15))/1.15;
 let y;if(d<=T[0][0])y=T[0][1]+(T[0][0]-d)*.30; else if(d>=T[T.length-1][0])y=T[T.length-1][1];
 else{y=T[T.length-1][1];for(let i=1;i<T.length;i++)if(d<=T[i][0]){const a=T[i-1],b=T[i];y=a[1]+(b[1]-a[1])*(d-a[0])/(b[0]-a[0]);break}}
 return tCl(y*ref,.05,1.4)}
/* 2) SISTÉMICO. Balance de calcio simplificado: entra el calcio de la infusión y el de las bolsas,
   sale el calcio ultrafiltrable del efluente (Ca total del paciente diluido por la predilución ×
   fracción ultrafiltrable: ≈ 0.70 con citrato —el complejo Ca-citrato filtra— y ≈ 0.55 sin él).
   El balance neto se reparte en el líquido extracelular (≈ 20 % del peso); se supone que la mitad
   del calcio que entra o sale aparece como iónico (el resto se une a proteínas o al citrato). */
const TRRC_FION=.5, TRRC_CA_META=[1,1.2];
function trrcCaBal(v,R){
 const peso=R.peso,vec=.2*peso,cit=R.cit;
 const caTot=Math.max(1,trrcCaTot(trrcNum(v.catot,8.4),v.ucat||"mg"));
 const icaSis=tCl(trrcCaIon(trrcNum(v.icasis,1.1),v.uicas||"mmol"),.3,2);
 const fuf=cit?.7:.55,dilu=R.qp>0?R.qp/(R.qp+R.pre):1,caEfl=caTot*dilu*fuf,perd=caEfl*R.qe/1000;
 const bD=trrcBol(v.bdial),bP=trrcBol(v.bpost),bB=trrcBol(v.bpbp);
 const aporteB=((bD&&R.qd>0?bD.c[2]*R.qd:0)+(bP&&R.qpost>0?bP.c[2]*R.qpost:0)+(bB&&R.qpbp>0?bB.c[2]*R.qpbp:0)+(R.qpre>0?0:0))/1000;
 const infu=cit?R.camm:0,neto=infu+aporteB-perd;
 const dTot6=vec>0?neto*6/vec:0,dIon6=TRRC_FION*dTot6;
 const tend=dIon6>.08?"sube":dIon6<-.08?"baja":"se mantiene";
 const meta=(TRRC_CA_META[0]+TRRC_CA_META[1])/2,falta=meta-icaSis;
 const extra=vec>0?falta*vec/TRRC_FION/6:0;                 // mmol/h de más (o de menos) para llegar a la meta en 6 h
 const objetivo=Math.max(0,infu+extra),cac=Math.max(1,trrcNum(R.cac,trrcNum(v.cac,186)));
 return {vec,caTot,icaSis,fuf,dilu,caEfl,perd,aporteB,infu,neto,dTot6,dIon6,tend,extra,objetivo,
  mlObjetivo:objetivo/cac*1000,ica6:tCl(icaSis+dIon6,.2,2),meta}}
// mezcla: sal, ámpulas, mL por ámpula, dil ("0" directo | "100" | "250" | "500" | "1000" | "otro"), volotro, prep ("aforo" = volumen final | "suma" = bolsa + ámpulas)
function trrcMezcla(v){const s=TRRC_SAL[v.sal]||TRRC_SAL.glu,amp=Math.max(0,trrcNum(v.amp,20)),ml=Math.max(0,trrcNum(v.mlamp,10)),vca=amp*ml;
 const dil=String(v.dil==null?"250":v.dil),vb=dil==="0"?0:dil==="otro"?Math.max(0,trrcNum(v.volotro,830)):+dil||0;
 const directo=dil==="0",err=!directo&&v.prep!=="suma"&&vca>vb,aforo=!directo&&v.prep!=="suma"&&!err,vtot=directo?vca:aforo?vb:vb+vca;  // si no cabe, se calcula como añadida
 const mmol=s.mmol*vca,mmolml=vtot>0?mmol/vtot:0;
 return {s,amp,ml,vca,vb,vtot,directo,aforo,err,mmol,mmolml,mmolL:mmolml*1000,mgml:vtot>0?s.mg*vca/vtot:0,meqml:2*mmolml,diluyente:directo?0:aforo?Math.max(0,vb-vca):vb}}
const TRRC_MEZ={hoja:{sal:"glu",amp:20,mlamp:10,dil:"250",prep:"aforo"},soho:{sal:"glu",amp:17,mlamp:10,dil:"otro",volotro:830,prep:"suma"},
 directo:{sal:"glu",amp:10,mlamp:10,dil:"0",prep:"aforo"},g100:{sal:"glu",amp:10,mlamp:10,dil:"100",prep:"suma"},g250:{sal:"glu",amp:10,mlamp:10,dil:"250",prep:"suma"},
 c100:{sal:"clo",amp:5,mlamp:10,dil:"100",prep:"suma"}};
const TRRC_MEZ_OPTS=[["hoja","★ Tu hoja: 20 ámp gluconato aforadas a 250 mL"],["soho","SOHO: 17 ámp gluconato + 830 mL"],["directo","Gluconato 10 % directo, sin diluir"],
 ["g100","10 ámp gluconato en bolsa de 100 mL"],["g250","10 ámp gluconato en bolsa de 250 mL"],["c100","5 ámp cloruro de calcio en 100 mL (vía central)"],["propia","Mi mezcla (abajo)"]];
const TRRC_DIL=[["0","Directo: gluconato sin diluir"],["100","En 100 mL"],["250","En 250 mL"],["500","En 500 mL"],["1000","En 1000 mL"],["otro","Otro volumen (abajo)"]];
const TRRC_PREP=[["aforo","Aforada: ese es el volumen final"],["suma","Añadida a la bolsa: bolsa + ámpulas"]];

/* ---------- sugerencia de anticoagulación (KDIGO LRA 2012 §5.3; Delphi citrato 2026; ASH 2018) ---------- */
const TRRC_SANG=[["no","Sin riesgo alto de sangrado"],["riesgo","Riesgo alto (cirugía reciente, coagulopatía)"],["activo","Sangrado activo"]];
const TRRC_TIH=[["no","No sospechada (4T ≤ 3)"],["sosp","Sospecha o confirmada (4T ≥ 4)"]];
function trrcSugAnti(v){const s=v.sangrado||"no",pl=trrcNum(v.plaq,200),met=v.met||"normal",tih=v.tih||"no";
 if(tih!=="no")return{cod:"citrato",t:"Citrato regional y CERO heparina",n:"TIH: suspende toda heparina (sellos y lavados incluidos). Con trombosis o sospecha alta: argatrobán sistémico (KDIGO 1A, ASH 2018).",lv:"bad"};
 if(met!=="normal"){if(s!=="no"||pl<50)return{cod:"ninguna",t:"Sin anticoagulación, o citrato a carga baja con vigilancia",n:"Metabolismo del citrato comprometido y riesgo de sangrado: sin anticoagulante es válido; si usas citrato, baja la carga y mide Ca total/iónico cada 6 h.",lv:"warn"};
  return{cod:"citrato",t:"Citrato a carga baja con vigilancia estrecha",n:"Falla hepática o lactato en ascenso ya no contraindican el citrato de forma absoluta (Delphi 2026): Qb bajo, modo difusivo, relación Ca cada 6 h.",lv:"warn"}}
 if(s==="activo")return{cod:"citrato",t:"Citrato regional; sin heparina",n:"Sangrado activo: KDIGO sugiere citrato antes que no anticoagular (2C). Sin citrato: sin anticoagulación, Qb alto y predilución.",lv:"warn"};
 if(s==="riesgo"||pl<50)return{cod:"citrato",t:"Citrato regional",n:"Riesgo alto de sangrado o plaquetas < 50 mil: citrato y nada de heparina (KDIGO 2C).",lv:"ok"};
 return{cod:"citrato",t:"Citrato regional (de elección)",n:"KDIGO sugiere citrato antes que heparina si no hay contraindicación (2B). Sin citrato: heparina según tu hoja (bolo 30–70 UI/kg, 5–10 UI/kg/h, TTPa 40–45 s).",lv:"ok"}}
/* Ajuste de la heparina por TTPa (hoja de TRRC de su hospital: meta 40–45 s, pasos de 100 UI/h;
   SOHO 3.0: 10 UI/kg/h si TTPa < 40, 5 si 40–60, suspender si > 60). */
function trrcAjusteTTPa(ttpa,uih){const t=trrcNum(ttpa,38),u=Math.max(0,trrcNum(uih,500));
 if(t<40)return{t:"sube 100 UI/h → "+tN(u+100,0)+" UI/h",lv:"warn",n:"TTPa < 40 s: infracoagulado, el filtro coagula antes. Recontrola en 6 h."};
 if(t<=45)return{t:"sin cambio ("+tN(u,0)+" UI/h)",lv:"ok",n:"TTPa 40–45 s: en meta. Control cada 6 h las primeras 24 h, luego cada 8 y después cada 12 h."};
 if(t<=60)return{t:"baja 100 UI/h → "+tN(Math.max(0,u-100),0)+" UI/h",lv:"warn",n:"Arriba de la meta de tu hoja (40–45 s); con el nomograma SOHO (45–60 s) todavía se acepta: decide por el riesgo de sangrado."};
 return{t:"SUSPENDE la heparina",lv:"bad",n:"TTPa > 60 s: riesgo de sangrado. Suspende, recontrola en 4–6 h y reinicia a la mitad de la dosis o pasa a citrato."}}
function trrcCoher(v){const sg=trrcSugAnti(v),a=v.anti||"citrato",s=v.sangrado||"no",pl=trrcNum(v.plaq,200);
 if(a==="heparina"&&(v.tih&&v.tih!=="no"))return["⚠ Heparina con TIH: suspéndela YA","bad"];
 if(a==="heparina"&&(s!=="no"||pl<50))return["Heparina con riesgo de sangrado: cambia a citrato o sin anticoagulante","bad"];
 if(a===sg.cod)return["Coherente con la sugerencia","ok"];
 if(a==="ninguna")return["Válido si no hay citrato; el filtro durará menos","warn"];
 if(a==="citrato")return["Defendible con vigilancia estrecha del calcio","warn"];
 return["Revisa: la sugerencia es "+sg.t.toLowerCase(),"warn"]}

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
 const citc=Math.max(1,trrcNum(v.citc,18));
 const cit=anti==="citrato",porFlujo=v.citmodo==="flujo";
 let citd=Math.max(.5,trrcNum(v.citd,3)),qpbp=0;
 if(cit){if(porFlujo){qpbp=Math.max(0,trrcNum(v.qpbpin,1500));citd=qpbp*citc/(qb*60)}else qpbp=citd*qb*60/citc} // Qpbp = [dosis × Qb×60] / [Cit] (SOHO 3.0)
 const pre=qpre+qpbp;                               // todo lo que entra PRE filtro
 const qp=qb*60*(1-hto);                            // agua de plasma (mL/h)
 const quft=quf+pre+qpost;                          // ultrafiltración total a través de la membrana
 const ff=100*quft/(qp+pre);                        // fracción de filtración
 const fd=qp/(qp+pre);                              // factor de dilución (predilución)
 const qrmax=.25*qp;                                // Qr máx sugerido antes de favorecer coagulación
 const qe=quf+pre+qpost+qd;                         // dosis total del efluente (mL/h)
 const dosis=qe/peso,dosisFD=fd*qe/peso;            // prescrita y corregida por predilución
 const sup=Math.max(.1,trrcNum(v.sup,1.5)),kuf=Math.max(2,trrcNum(v.kuf,30*sup));
 const coag=Math.min(1,Math.max(0,trrcNum(v.coag,0)/100));       // coagulación/clogging del filtro
 const kacc=v.acc==="mal"?2.1:v.acc==="limite"?1.5:1;            // función del acceso
 const pret=Math.round(25+.5*qb*kacc*(v.acc==="mal"?1.25:1));
 const dpf=Math.round((20+.30*qb)*(1.5/sup)*(1+2.2*coag));       // caída de presión del filtro
 const ppre=pret+dpf;
 const tmp=Math.round(quft/kuf*(1+12*coag*coag));
 const pefl=Math.round((ppre+pret)/2-tmp);
 const pacc=-Math.round(15+.55*qb*kacc);
 const qbqe=qe/(qb*60);                                           // relación Qeff/Qb
 const citinf=cit?qpbp*citc/1000:0;                               // mmol/h infundidos
 const frem=Math.min(.9,qe/(qp+pre));                             // fracción removida en el efluente (estimada)
 const citpac=citinf*(1-frem);                                    // carga que llega al paciente (mmol/h)
 const icap=cit?trrcICaPost(citd,trrcCaIon(trrcNum(v.icasis,1.15),v.uicas||"mmol")):null;   // iCa POSTfiltro estimado (curva dosis-respuesta)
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
 const hep=anti==="heparina",hepbolo=hep?Math.max(0,trrcNum(v.hepbolo,30))*peso:0,hepinf=hep?Math.max(0,trrcNum(v.hepinf,8))*peso:0;
 // bolsas elegidas (si las hay): calcio en bolsas con citrato y PBP sin citrato
 const bD=trrcBol(v.bdial),bP=trrcBol(v.bpost),bB=trrcBol(v.bpbp);
 const caBolsa=cit&&((qd>0&&bD&&bD.c[2]>0)||(qpost>0&&bP&&bP.c[2]>0));
 const pbpSinCit=cit&&bB&&!(bB.c[7]>0);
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
 if(pbpSinCit)al.push("PBP SIN CITRATO");
 if(caBolsa)al.push("BOLSA CON CALCIO");
 // una solución prefiltro (con citrato o hipertónica) no sirve como dializante ni como reposición post
 const malUso=b=>b&&(b.c[7]>0||b.c[0]>150||/^PBP/.test(b.uso||""));
 if(qd>0&&malUso(bD))al.push("DIALIZANTE NO APTO");
 if(qpost>0&&malUso(bP))al.push("REPOSICIÓN POST NO APTA");
 if(cit&&icap>.5)al.push("iCa POSTFILTRO ALTO");
 if(cit&&ratio>=2.5)al.push("ACUMULACIÓN DE CITRATO");
 if(hep&&trrcNum(v.ttpa,38)>60)al.push("TTPa > 60 s");
 if(anti==="ninguna"&&ff>20)al.push("FF ALTA SIN ANTICOAG.");
 if(mod!=="scuf"&&dosis<15)al.push("DOSIS BAJA");
 if(nuf>1.75)al.push("UF NETA RÁPIDA");
 return {peso,hto,mod,anti,qb,qpre,qpost,qd,quf,qpbp,pre,qp,quft,ff,fd,qrmax,qe,dosis,dosisFD,sup,kuf,coag,citc,citd,
  pacc,ppre,pefl,pret,tmp,dpf,qbqe,citinf,citpac,frem,icap,ratio,camm,caml,cac,caperd,balance,nuf,entregada,funbun,hora,vida,al,cit,hep,hepbolo,hepinf,caBolsa,pbpSinCit}
}
const TRRC_MOD=[["cvvhdf","CVVHDF (difusión+convección)"],["cvvhd","CVVHD (difusión)"],["cvvh","CVVH (convección)"],["scuf","SCUF (solo líquido)"]];
const TRRC_ANTI=[["citrato","🍋 Citrato regional"],["heparina","💉 Heparina no fraccionada"],["ninguna","🚫 Sin anticoagulación"]];
// Visibilidad de los campos según la anticoagulación elegida (ver tCalc: campo.ver)
const TRRC_VER={cit:v=>(v.anti||"citrato")==="citrato",hep:v=>v.anti==="heparina",nocit:v=>(v.anti||"citrato")!=="citrato",
 nada:v=>v.anti==="ninguna"};
const TRRC_ACC=[["bien","Funciona bien"],["limite","Al límite / posicional"],["mal","Disfunción / acodado"]];
const TRRC_MET=[["normal","Normal"],["higado","Falla hepática grave"],["lactato","Lactato > 4 y en ascenso"]];
const trrcNivFF=f=>f>25?"bad":f>20?"warn":"ok";
const trrcNivDosis=d=>d<20?"bad":d<=30?"ok":"warn";

/* Abre una calculadora con precargas: al elegir una opción de un desplegable, llena los campos editables que dependen de ella.
   def.precargas = {campo_del_desplegable: id => ({campo: valor, ...}) o null} */
function trrcAbre(def,back){tCalc(def,back);if(!def.precargas)return;
 Object.keys(def.precargas).forEach(k=>{const sel=pn.querySelector('[data-k="'+k+'"]');if(!sel)return;
  sel.addEventListener("change",()=>{const o=def.precargas[k](sel.value);if(!o)return;let ult=null;
   Object.keys(o).forEach(c=>{const e=pn.querySelector('[data-k="'+c+'"]');if(e&&o[c]!=null){e.value=o[c];ult=e}});
   if(ult){ult.dispatchEvent(new Event("input"));ult.dispatchEvent(new Event("change"))}})})}
const trrcPreFil=id=>{const f=trrcFil(id);return f&&id!=="propio"?{sup:f.sup,kuf:f.kuf,vol:f.vol}:null};
const trrcPreMez=id=>TRRC_MEZ[id]?Object.assign({volotro:830},TRRC_MEZ[id]):null;

/* ---------- pantalla "estilo" monitor de TRRC (320×192; 160×96 lógicos ×2), animada ----------
   Partículas por cada línea con su color, bombas que giran según su flujo, bolsas que se vacían, efluente que se llena,
   gotero en la cámara venosa, jeringas que avanzan, alarmas que parpadean y un riñoncito que reacciona.
   Reloj didáctico: 1 s de pantalla ≈ 10 min de terapia (para ver vaciarse las bolsas). */
function trrcPx(x,X,Y,W,H,c){x.fillStyle=c;x.fillRect(X*2,Y*2,W*2,H*2)}
function trrcTx(x,s,X,Y,c,px){return pTxt(x,s,X*2,Y*2,c,px||9)}
function trrcLn(x,pts,c,w){x.strokeStyle=c;x.lineWidth=(w||2)*2;x.lineJoin="round";x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0]*2,p[1]*2):x.moveTo(p[0]*2,p[1]*2));x.stroke()}
function trrcLen(pts){let s=0;for(let i=1;i<pts.length;i++)s+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return s}
function trrcPt(pts,d){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l){const k=l?d/l:0;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}d-=l}return pts[pts.length-1]}
// línea con partículas que avanzan a velocidad proporcional a su flujo (mL/h)
function trrcFlujo(x,pts,c,cp,q,t,w){trrcLn(x,pts,c,w||2);if(!(q>0))return;const L=trrcLen(pts),v=tCl(Math.sqrt(q)/4,3,26),sp=6,o=(t/1000*v)%sp;x.fillStyle=cp;
 for(let d=o;d<L;d+=sp){const p=trrcPt(pts,d);x.fillRect(Math.round(p[0]*2)-1,Math.round(p[1]*2)-1,3,3)}}
// bomba peristáltica: carcasa + rotor que gira según el flujo
function trrcBomba(x,cx,cy,c,q,t){const on=q>0;x.fillStyle="#17283a";x.beginPath();x.arc(cx*2,cy*2,13,0,7);x.fill();
 x.strokeStyle=on?c:"#4a5664";x.lineWidth=3;x.beginPath();x.arc(cx*2,cy*2,12,0,7);x.stroke();
 const a=on?(t/1000)*tCl(.8+q/900,.8,9):0;for(let k=0;k<3;k++){const an=a+k*2.094,rx=cx*2+Math.cos(an)*7,ry=cy*2+Math.sin(an)*7;
  x.fillStyle=on?c:"#4a5664";x.beginPath();x.arc(rx,ry,3,0,7);x.fill()}
 x.fillStyle=on?"#e8f4ff":"#4a5664";x.beginPath();x.arc(cx*2,cy*2,2,0,7);x.fill()}
// bolsa colgada con nivel (0–1)
function trrcBolsaDib(x,X,Y,W,H,c,niv,lab){trrcPx(x,X+W/2-1,Y-2,2,2,"#6f8aa3");trrcPx(x,X,Y,W,H,"#0e1c2c");
 const h=Math.round((H-2)*tCl(niv,0,1));trrcPx(x,X+1,Y+H-1-h,W-2,h,c);x.globalAlpha=.35;trrcPx(x,X+1,Y+1,1,H-2,"#ffffff");x.globalAlpha=1;
 x.strokeStyle="#5f7d99";x.lineWidth=1;x.strokeRect(X*2+.5,Y*2+.5,W*2-1,H*2-1);if(lab)trrcTx(x,lab,X+.5,Y+1,"#0b1622",7)}
// jeringa horizontal; f = fracción ya infundida
function trrcJeringa(x,X,Y,W,c,f,lab){trrcPx(x,X,Y,W,5,"#d8d8d8");trrcPx(x,X+1,Y+1,Math.max(0,Math.round((W-4)*(1-f))),3,c);
 const px=X+1+Math.round((W-4)*(1-f));trrcPx(x,px,Y,1,5,"#33475b");trrcPx(x,px+1,Y+2,W-(px-X)+2,1,"#8fa7bd");trrcPx(x,X+W+1,Y,1,5,"#8fa7bd");
 if(lab)trrcTx(x,lab,X,Y-5,"#e8e8e8",7)}
// riñoncito (criatura del juego, opcional): se alegra, parpadea o se asusta con las alarmas
function trrcRinon(x,X,Y,t,mal){const b=Math.round(Math.sin(t/260))*(mal?0:1),sh=mal?Math.round(Math.sin(t/40)):0;X+=sh;Y+=b;
 x.fillStyle=mal?"#b8434a":"#c8585e";x.beginPath();x.ellipse((X+8)*2,(Y+7)*2,15,13,0,0,7);x.fill();
 x.fillStyle=TPAL.scr;x.beginPath();x.ellipse((X+14)*2,(Y+7)*2,4,5,0,0,7);x.fill();
 const parp=Math.floor(t/150)%24===0;trrcPx(x,X+3,Y+4,2,parp?1:2,"#1c1f2b");trrcPx(x,X+8,Y+4,2,parp?1:2,"#1c1f2b");
 if(mal){trrcPx(x,X+4,Y+9,5,1,"#1c1f2b");trrcPx(x,X+3,Y+10,1,1,"#1c1f2b");trrcPx(x,X+9,Y+10,1,1,"#1c1f2b");trrcPx(x,X+12,Y+1+((t/120)%5|0),2,2,"#9fe8ff")}
 else{trrcPx(x,X+4,Y+9,1,1,"#1c1f2b");trrcPx(x,X+5,Y+10,3,1,"#1c1f2b");trrcPx(x,X+8,Y+9,1,1,"#1c1f2b");trrcPx(x,X+2,Y+7,2,1,"#f08aa0");trrcPx(x,X+10,Y+7,2,1,"#f08aa0")}}
const TRRC_RELOJ=1/6;   // horas de terapia por segundo de pantalla
function trrcMaq(x,v,t){
 const R=trrcCalc(v),P=TPAL;t=t||0;const ts=t/1000,blink=Math.floor(t/350)%2===0,al=R.al,has=s=>al.some(a=>a.indexOf(s)>=0);
 const fil=trrcFil(v.filtro),pbpB=trrcBol(v.bpbp),dB=trrcBol(v.bdial),pB=trrcBol(v.bpost);
 const niv=(q,cap)=>q>0?1-((ts*q*TRRC_RELOJ/(cap||5000))%1):1;
 x.fillStyle=P.scr;x.fillRect(0,0,320,192);
 // barra superior: modalidad, anticoagulación y alarma o sugerencia
 trrcPx(x,0,0,160,9,"#0b2338");
 trrcTx(x,({cvvhdf:"CVVHDF",cvvhd:"CVVHD",cvvh:"CVVH",scuf:"SCUF"}[R.mod])+" · "+({citrato:"CITRATO",heparina:"HEPARINA",ninguna:"SIN ANTICOAG."}[R.anti]),2,1,"#9fe8ff",8);
 if(al.length){const a=al[Math.floor(t/2200)%al.length];trrcPx(x,76,0,84,9,blink?"#8a1622":"#3a1018");pTxt(x,"⚠ "+a,236,2,blink?"#ffe1e1":"#ff8d8d",8,{al:"c",max:164})}
 else{const sg=trrcSugAnti(v),ok=sg.cod===R.anti,alt=Math.floor(t/3000)%2;
  trrcTx(x,alt?(ok?"✓ ANTICOAG. OK":"SUG: "+({citrato:"CITRATO",heparina:"HEPARINA",ninguna:"SIN ANTICOAG."}[sg.cod])):"● EN TERAPIA",96,1,alt&&!ok?"#f2c14e":"#4fd18b",8)}
 // bolsas: PBP/citrato, dializante, reposición post y efluente (se llena)
 const cpbp=R.cit?"#f4f4f4":"#c9d6e3";
 if(R.pre>0){trrcBolsaDib(x,19,50,11,14,cpbp,niv(R.pre));trrcTx(x,R.cit?"CIT":"PRE",19,45,"#e8e8e8",7)}
 if(R.qd>0){trrcBolsaDib(x,66,53,12,17,P.verde,niv(R.qd));trrcTx(x,"DIAL",65,71.5,"#9ff0b0",7)}
 if(R.qpost>0)trrcBolsaDib(x,108,60,12,15,P.morado,niv(R.qpost));
 trrcBolsaDib(x,40,53,12,19,P.amar,1-niv(R.qe,5000));trrcTx(x,"EFL",41,73.5,P.amar,7);
 // paciente con catéter
 trrcPx(x,136,46,22,38,"#132b40");trrcPx(x,138,62,18,18,"#2b4a6b");trrcPx(x,138,62,18,3,"#3f6a93");
 x.fillStyle=has("iCa")||has("ACUMUL")?"#e7b08a":"#f1c9a5";x.beginPath();x.arc(147*2,54*2,10,0,7);x.fill();
 trrcPx(x,143,52,1,1,"#1c1f2b");trrcPx(x,150,52,1,1,"#1c1f2b");trrcPx(x,145,57,4,1,al.length?"#8a3030":"#1c1f2b");
 // línea de acceso (roja) → bomba de sangre; PBP/citrato entra ANTES de la bomba
 const acc=[[136,74],[130,74],[130,84],[12,84],[12,50]];
 trrcFlujo(x,acc,has("ACCESO")&&blink?"#ff9a9a":P.rojo,"#ffb3b3",R.qb*60,t);
 if(R.pre>0){trrcLn(x,[[24.5,64],[24.5,66]],cpbp,1.5);trrcBomba(x,24.5,72,cpbp,R.pre,t);trrcFlujo(x,[[18,72],[12,72]],cpbp,"#ffffff",R.pre,t,1.5)}
 trrcBomba(x,12,44,P.rojo,R.qb*60,t);
 trrcFlujo(x,[[12,38],[12,18],[40,18]],P.rojo,"#ffb3b3",R.qb*60+R.pre,t);
 // jeringa de heparina (prefiltro, después de la bomba)
 if(R.hep){const f=(ts*R.hepinf*TRRC_RELOJ/25000)%1;trrcJeringa(x,17,25,15,"#b9c7d6",f,"HNF");trrcLn(x,[[17,27.5],[12,27.5]],"#d8d8d8",1)}
 // filtro horizontal con hemoconcentración y coágulos
 const hc=tCl((R.ff-10)/22,0,1),fb=has("TMP")||has("COAGUL")||has("FF")?(blink?P.bad:"#5a1a22"):"#2b4a6b";
 trrcPx(x,40,13,44,12,"#132b40");for(let i=0;i<4;i++){const y=14.5+i*2;for(let k=0;k<20;k++){const xx=42+k*2;const cl=R.coag>.4&&((k*7+i*3)%9)<R.coag*5;
  const g=xx<62?0:hc;x.fillStyle=cl?"#3a0c12":g>.6?"#7a1418":g>.3?"#9e1f22":"#c42a2c";x.fillRect(xx*2,y*2,4,2)}}
 const fo=(ts*tCl(R.qb/12,3,30))%42;x.globalAlpha=.6;trrcPx(x,40+fo,14,2,7,"#ffd0d0");x.globalAlpha=1;
 trrcPx(x,40,21.5,44,3.5,"#0b2338");x.strokeStyle=fb;x.lineWidth=2;x.strokeRect(80,26,88,24);
 {const nm=fil&&v.filtro!=="propio"?fil.n.replace(/^Prismaflex |^Ultraflux | \(.*\)$/g,""):"FILTRO";pTxt(x,Math.floor(t/3000)%2?tN(R.sup,1)+" m²":nm,62*2,15.5*2,"#ffffff",7,{al:"c",max:86})}
 // efluente (amarillo): sale del filtro, bomba, bolsa que se llena
 trrcFlujo(x,[[46,25],[46,34]],P.amar,"#fff4a8",R.qe,t);trrcBomba(x,46,40,P.amar,R.qe,t);trrcFlujo(x,[[46,46],[46,53]],P.amar,"#fff4a8",R.qe,t);
 // dializante (verde) a contracorriente
 if(R.qd>0){trrcFlujo(x,[[72,53],[72,47]],P.verde,"#b6f5c4",R.qd,t);trrcBomba(x,72,40,P.verde,R.qd,t);trrcFlujo(x,[[72,34],[72,25]],P.verde,"#b6f5c4",R.qd,t)}
 // retorno (azul) con cámara venosa y gotero; reposición post (morada) entra a la cámara
 trrcFlujo(x,[[84,18],[96,18]],P.azul,"#bcd8f0",R.qb*60+R.pre+R.qpost-R.quft,t);
 trrcPx(x,96,12,8,14,"#17283a");x.strokeStyle="#5f7d99";x.lineWidth=1;x.strokeRect(192.5,24.5,15,27);trrcPx(x,97,19,6,6,P.azul);
 const gp=(ts*tCl(R.qb/40,1,6))%1;trrcPx(x,99.5,13+gp*5,1,1.5,"#bcd8f0");
 if(R.qpost>0){trrcBomba(x,114,50,P.morado,R.qpost,t);trrcFlujo(x,[[114,60],[114,56]],P.morado,"#d9b8f2",R.qpost,t,1.5);
  trrcFlujo(x,[[114,44],[114,32],[100,32],[100,26]],P.morado,"#d9b8f2",R.qpost,t,1.5)}
 trrcFlujo(x,[[104,21],[124,21],[124,58],[136,58]],has("RETORNO")&&blink?"#9fc5ff":P.azul,"#bcd8f0",R.qb*60,t);
 // calcio (citrato): jeringa/bomba aparte hacia el paciente
 if(R.cit){const f=(ts*R.caml*TRRC_RELOJ/50)%1;trrcJeringa(x,137,36,18,"#f4f4f4",f,"Ca²⁺");trrcFlujo(x,[[155,38.5],[157,38.5],[157,62]],"#d8d8d8","#ffffff",R.caml*8,t,1)}
 // flujos junto a cada bomba
 trrcTx(x,"Qb",1,23,"#ffb3b3",7);trrcTx(x,""+R.qb,1,29,"#ffb3b3",7);
 if(R.pre>0)trrcTx(x,tN(R.pre,0),31,78.5,"#e8e8e8",7);
 pTxt(x,tN(R.qe,0),78,74,P.amar,7,{al:"r"});if(R.qd>0)trrcTx(x,tN(R.qd,0),79,29,"#9ff0b0",7);if(R.qpost>0)trrcTx(x,"POST "+tN(R.qpost,0),104,77,"#d9b8f2",7);
 // presiones junto a cada sensor
 trrcTx(x,"ACC "+R.pacc,56,78.5,R.pacc<-200?P.bad:"#ffb3b3",7);
 trrcTx(x,"PRE "+R.ppre,2,11,R.ppre>300?P.bad:"#ffb3b3",7);
 trrcTx(x,"EFL "+R.pefl,19,27.5,"#f5e58a",7);
 trrcTx(x,"RET "+R.pret,106,13.5,R.pret>250?P.bad:"#a8d0ff",7);
 // panel: TMP, caída de presión y vida del filtro
 trrcTx(x,"TMP "+R.tmp,84,57,R.tmp>350?P.bad:R.tmp>250?P.warn:"#9fe8ff",7);
 trrcTx(x,"dP  "+R.dpf,84,63,R.dpf>250?P.bad:R.dpf>150?P.warn:"#9fe8ff",7);
 // riñoncito
 trrcRinon(x,86,40,t,al.length>0);
 // HUD inferior
 trrcPx(x,0,88,160,8,"#0b2338");
 pFila(x,[[tN(R.dosis,1)+" mL/kg/h",trrcNivDosis(R.dosis)==="ok"?"#4fd18b":"#f2c14e"],["FF "+tN(R.ff,0)+"%",R.ff>25?"#ff5d5d":R.ff>20?"#f2c14e":"#4fd18b"],
  ["UF "+tN(R.quf,0),R.nuf>1.75?"#f2c14e":"#9fe8ff"],["filtro ~"+R.vida+" h",R.vida<12?"#ff5d5d":"#9fe8ff"]],4,316,179,8);
 return R}
// Pantalla viva: un ciclo de requestAnimationFrame por lienzo (≈ 30 cuadros/s); suena un pitido corto cuando aparece una alarma nueva.
function trrcVivo(x,v){const cv=x.canvas;cv.__v=v;if(cv.__loop)return;cv.__loop=1;let ult=0;
 const go=()=>{if(!cv.isConnected){cv.__loop=0;return}const now=Date.now();
  if(now-ult>=30){ult=now;const c=cv.getContext("2d");c.imageSmoothingEnabled=false;let R=null;try{R=trrcMaq(c,cv.__v,now)}catch(e){}
   const k=R&&R.al.length?R.al.join("|"):"";cv.__alk=k;/* alarma de máquina con sonido propio (núcleo: tMaqAl) */try{tMaqAl(cv,R&&R.al)}catch(e){}}
  (window.requestAnimationFrame||(f=>setTimeout(f,33)))(go)};go()}

/* ---------- 1. SIMULADOR ---------- */
const TRRC_SIM={id:"trrc_sim",titulo:"Simulador de TRRC",resumen:["Dosis corregida=Dosis","Fracción de filtración=FF","Ca iónico POSTFILTRO=iCa post","Balance horario=Balance"],
 intro:'Programa la máquina como en tu hoja y mírala en vivo. Elige filtro y bolsas por nombre: precargan sus datos y los puedes editar. <b>Pantalla estilo monitor, sin marcas.</b> Verifica contra el equipo real y el inserto local.',
 campos:[
  {k:"anti",lab:"① ANTICOAGULACIÓN (elige primero)",v:"citrato",opts:TRRC_ANTI},
  {k:"mod",lab:"Modalidad",v:"cvvhdf",opts:TRRC_MOD},
  {k:"filtro",lab:"Filtro",v:"st150",opts:TRRC_FIL_CRRT},
  {k:"sup",lab:"Superficie del filtro",u:"m²",v:1.5,step:.1},
  {k:"kuf",lab:"KUF del filtro",u:"mL/h/mmHg",v:45,step:5},
  {k:"peso",lab:"Peso",u:"kg",v:70,step:1},
  {k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},
  {k:"qb",lab:"Qb sangre",u:"mL/min",v:150,step:10},
  {k:"sangrado",lab:"Riesgo de sangrado",v:"no",opts:TRRC_SANG},
  {k:"plaq",lab:"Plaquetas",u:"miles/µL",v:180,step:10},
  {k:"met",lab:"Metabolismo del citrato",v:"normal",opts:TRRC_MET,ver:TRRC_VER.cit},
  {k:"tih",lab:"Trombocitopenia por heparina",v:"no",opts:TRRC_TIH},
  {k:"bpbp",lab:"Bolsa PBP (prefiltro)",v:"pc18",opts:TRRC_BOL_CIT,ver:TRRC_VER.cit},
  {k:"citc",lab:"Citrato de la bolsa",u:"mmol/L",v:18,step:1,ver:TRRC_VER.cit},
  {k:"citmodo",lab:"Programo el citrato por…",v:"flujo",opts:[["flujo","Flujo de la PBP (como en la hoja)"],["dosis","Dosis meta (mmol/L de sangre)"]],ver:TRRC_VER.cit},
  {k:"qpbpin",lab:"Flujo PBP",u:"mL/h",v:1500,step:100,ver:TRRC_VER.cit},
  {k:"citd",lab:"Dosis meta de citrato",u:"mmol/L sangre",v:3,step:.5,ver:TRRC_VER.cit},
  {k:"camez",lab:"Mezcla de calcio",v:"hoja",opts:TRRC_MEZ_OPTS,ver:TRRC_VER.cit},
  {k:"cac",lab:"Ca de la mezcla",u:"mmol/L",v:186,step:1,ver:TRRC_VER.cit},
  {k:"ca",lab:"Infusión de calcio",u:"mL/h",v:15,step:1,ver:TRRC_VER.cit},
  {k:"icasis",lab:"Ca iónico del paciente",u:"mmol/L",v:1.1,step:.01,ver:TRRC_VER.cit},
  {k:"catot",lab:"Ca total del paciente",u:"mg/dL",v:8.4,step:.1,ver:TRRC_VER.cit},
  {k:"hepbolo",lab:"Heparina: bolo",u:"UI/kg",v:30,step:5,ver:TRRC_VER.hep},
  {k:"hepinf",lab:"Heparina: infusión",u:"UI/kg/h",v:8,step:1,ver:TRRC_VER.hep},
  {k:"ttpa",lab:"TTPa actual",u:"s",v:38,step:1,ver:TRRC_VER.hep},
  {k:"qpre",lab:"Qr PRE sin citrato",u:"mL/h",v:0,step:100,ver:TRRC_VER.nocit},
  {k:"bdial",lab:"Bolsa de dializante",v:"pkb22",opts:TRRC_BOL_OPTS},
  {k:"qd",lab:"Qd dializante",u:"mL/h",v:500,step:100},
  {k:"bpost",lab:"Bolsa de reposición POST",v:"pkb22",opts:TRRC_BOL_OPTS},
  {k:"qpost",lab:"Qr POST",u:"mL/h",v:100,step:50},
  {k:"quf",lab:"Extracción neta",u:"mL/h",v:100,step:25},
  {k:"aporte",lab:"Aporte horario",u:"mL/h",v:120,step:10},
  {k:"diur",lab:"Diuresis",u:"mL/h",v:10,step:5},
  {k:"coag",lab:"Coagulación del filtro",u:"%",v:0,step:5},
  {k:"acc",lab:"Acceso vascular",v:"bien",opts:TRRC_ACC}],
 precargas:{filtro:trrcPreFil,bpbp:id=>{const b=trrcBol(id);return b&&b.c[7]>0?{citc:b.c[7]}:null},
  camez:id=>{const m=TRRC_MEZ[id];return m?{cac:Math.round(trrcMezcla(m).mmolL)}:null}},
 pantalla:(x,v)=>trrcVivo(x,v),anima:(x,v)=>trrcVivo(x,v),
 calc:v=>{const R=trrcCalc(v),out=[],sg=trrcSugAnti(v),co=trrcCoher(v);
  out.push({lab:"💡 Anticoagulación sugerida",val:sg.t,nivel:sg.lv,nota:sg.n});
  out.push({lab:"Tu elección ("+({citrato:"citrato",heparina:"heparina",ninguna:"ninguna"}[R.anti])+")",val:co[0],nivel:co[1]});
  out.push({lab:"Dosis prescrita (Qe)",val:R.dosis,u:"mL/kg/h",d:1,nivel:trrcNivDosis(R.dosis),nota:"Qe = "+tN(R.qe,0)+" mL/h. Meta entregada 20–25; prescribe 25–30."});
  out.push({lab:"Dosis corregida por predilución",val:R.dosisFD,u:"mL/kg/h",d:1,nivel:R.dosisFD<20?"warn":"ok",nota:"Factor de dilución "+tN(R.fd*100,0)+" %."});
  out.push({lab:"Fracción de filtración",val:R.ff,u:"%",d:1,nivel:trrcNivFF(R.ff),nota:"Qp "+tN(R.qp,0)+" mL/h · Qr máx sugerido "+tN(R.qrmax,0)+" mL/h."});
  out.push({lab:"Relación Qeff/Qb",val:R.qbqe,d:2,nivel:R.qbqe>.3?"warn":"ok",nota:"En CVVHD conviene Qb ≥ 2.5× el Qd; con predilución alta, Qb ≥ 6× el Qr."});
  out.push({lab:"Balance horario del paciente",val:R.balance,u:"mL/h",d:0,nivel:Math.abs(R.balance)>150?"warn":"ok",nota:"Aporte − diuresis − insensibles (0.5 mL/kg/h) − extracción neta."});
  out.push({lab:"UF neta",val:R.nuf,u:"mL/kg/h",d:2,nivel:R.nuf>1.75?"bad":R.nuf>1.3?"warn":"ok",nota:"RENAL: > 1.75 mL/kg/h se asoció a menor supervivencia."});
  if(R.cit){
   out.push({lab:"Citrato que administras",val:R.citinf,u:"mmol/h",d:1,nivel:"ok",nota:"PBP "+tN(R.qpbp,0)+" mL/h × "+tN(R.citc,0)+" mmol/L. Al paciente llega ≈ "+tN(R.citpac,1)+" mmol/h (se va ≈ "+tN(R.frem*100,0)+" % al efluente)."});
   out.push({lab:"Dosis de citrato en la sangre",val:R.citd,u:"mmol/L",d:2,nivel:R.citd<2.5||R.citd>4.5?"warn":"ok",nota:"Meta habitual 3–4 mmol/L de sangre (o la de tu protocolo). Para 3 mmol/L con este Qb: "+tN(3*R.qb*60/R.citc,0)+" mL/h de PBP."});
   const B=trrcCaBal(v,R);
   out.push({lab:"Ca iónico POSTFILTRO (estimado)",val:R.icap,u:"mmol/L",d:2,nivel:R.icap>.5?"bad":R.icap>.4?"warn":R.icap<.2?"warn":"ok",
    nota:"ESTIMACIÓN por interpolación de la curva dosis-respuesta: "+tN(R.citd,2)+" mmol/L de sangre → "+tN(R.icap,2)+" mmol/L ("+tN(R.icap*4.008,2)+" mg/dL). Meta 0.25–0.35 (tu hoja 0.2–0.4). Mídelo en la gasometría del circuito."});
   out.push({lab:"Ca iónico SISTÉMICO (tendencia)",val:B.tend+" ≈ "+(B.dIon6>0?"+":"")+tN(B.dIon6,2)+" mmol/L en 6 h",nivel:B.icaSis<.9&&B.dIon6<.08?"bad":Math.abs(B.dIon6)>.15||(B.icaSis<TRRC_CA_META[0]&&B.dIon6<.08)?"warn":"ok",
    nota:"ESTIMACIÓN por balance: entra "+tN(B.infu+B.aporteB,2)+" − sale "+tN(B.perd,2)+" = "+(B.neto>0?"+":"")+tN(B.neto,2)+" mmol/h, repartido en "+tN(B.vec,1)+" L de LEC (20 % del peso). De "+tN(B.icaSis,2)+" pasaría a ≈ "+tN(B.ica6,2)+" mmol/L."});
   out.push({lab:"Infusión de calcio para la meta 1.0–1.2",val:tN(B.objetivo,2)+" mmol/h = "+tN(B.mlObjetivo,0)+" mL/h",nivel:Math.abs(B.extra)>.5?"warn":"ok",
    nota:(Math.abs(B.extra)<.05?"Sigue igual: ":(B.extra>0?"Sube ":"Baja ")+tN(Math.abs(B.extra),2)+" mmol/h ("+tN(Math.abs(B.extra)/Math.max(1,R.cac)*1000,0)+" mL/h): ")+"ahora pasas "+tN(R.camm,2)+" mmol/h a "+tN(R.caml,0)+" mL/h. Tu hoja pide 1.1–1.29 mmol/L."});
   out.push({lab:"Ca total / Ca iónico (estimado)",val:R.ratio,d:2,nivel:R.ratio>=2.5?"bad":R.ratio>2.3?"warn":"ok",nota:"≥ 2.5 indica ACUMULACIÓN de citrato (Delphi 2026): baja el Qb, sube el Qd o suspende el citrato. Ambos en las MISMAS unidades. Medido: "+tN(B.caTot/Math.max(.2,B.icaSis),2)+"."});
   out.push({lab:"Calcio repuesto",val:tN(R.camm,2)+" mmol/h = "+tN(R.camm*40.08,0)+" mg/h",nivel:R.camm<B.perd*.6?"warn":"ok",nota:"Mezcla de "+tN(R.cac,0)+" mmol/L a "+tN(R.caml,0)+" mL/h. Pérdida por el efluente ≈ "+tN(B.perd,1)+" mmol/h (Ca ultrafiltrable "+tN(B.caEfl,2)+" mmol/L × "+tN(R.qe,0)+" mL/h)."});
   if(R.caBolsa)out.push({lab:"⚠ Bolsa con calcio",val:"no con citrato",nivel:"bad",nota:"El calcio de la bolsa reintroduce calcio libre al circuito y obliga a más citrato (Delphi 2026). Usa una sin calcio: Prismocal B22, Biphozyl, Ci-Ca."});
   if(R.pbpSinCit)out.push({lab:"⚠ La bolsa PBP no lleva citrato",val:"elige una solución de citrato",nivel:"bad"});
  }
  if(R.hep){out.push({lab:"Heparina programada",val:"bolo "+tN(R.hepbolo,0)+" UI · "+tN(R.hepinf,0)+" UI/h",nivel:R.hepinf/R.peso>10||R.hepbolo/R.peso>70?"warn":"ok",
   nota:"Tu hoja: bolo 30–70 UI/kg (o 500–2000 UI), infusión 5–10 UI/kg/h (o 300–500 UI/h), prefiltro."});
   const tt=trrcNum(v.ttpa,38),aj=trrcAjusteTTPa(tt,R.hepinf);
   out.push({lab:"Ajuste por TTPa ("+tN(tt,0)+" s)",val:aj.t,nivel:aj.lv,nota:aj.n});}
  if(R.anti==="ninguna"){const prefrac=R.quft>0?100*R.pre/R.quft:0;
   out.push({lab:"Sin anticoagulación: predilución",val:tN(prefrac,0)+" % del líquido va PRE",nivel:prefrac<60?"warn":"ok",
    nota:"Sin anticoagulante, la predilución y una FF baja son las dos defensas del filtro: pasa la reposición a PRE (idealmente ≥ 60–100 %) y baja el Qr POST."});
   out.push({lab:"Sin anticoagulación: FF",val:R.ff,u:"%",d:1,nivel:R.ff>20?"bad":R.ff>15?"warn":"ok",
    nota:"Aquí conviene FF ≤ 15–20 % (más estricto que el 25 % habitual): sube el Qb, pasa convección a Qd y evita hemoconcentrar. Lavados con 100–200 mL de solución salina según tu protocolo."});}
  out.push({lab:"Presiones (acceso/pre/efl/retorno)",val:R.pacc+" / "+R.ppre+" / "+R.pefl+" / "+R.pret,u:"mmHg",nivel:R.pacc<-200||R.pret>250?"bad":"ok",nota:"Acceso −50 a −150; prefiltro +100 a +250. Vale más la tendencia que el valor aislado."});
  out.push({lab:"TMP / caída de presión",val:R.tmp+" / "+R.dpf,u:"mmHg",nivel:R.tmp>350||R.dpf>250?"bad":R.tmp>250||R.dpf>150?"warn":"ok",nota:"Más que el umbral, vale la subida desde el basal (> 100 mmHg sobre el inicial avisa). TMP = clogging de poros; caída de presión = fibras coaguladas."});
  out.push({lab:"Vida del filtro prevista",val:R.vida,u:"h",d:0,nivel:R.vida<12?"bad":R.vida<24?"warn":"ok",nota:"Estimación didáctica. RICH: mediana 47 h con citrato vs 26 h con heparina."});
  if(R.al.length)out.push({lab:"Alarmas",val:R.al.join(" · "),nivel:"bad"});
  return out},
 formula:'<b>Qp</b> = Qb × 60 × (1 − Hto).<br><b>Qe</b> = Quf + PBP + Qr<sub>pre</sub> + Qr<sub>post</sub> + Qd (SCUF: solo Quf).<br>'+
  '<b>FF</b> = (Quf + PRE + Qr<sub>post</sub>) / (Qp + PRE).<br><b>FD</b> = Qp / (Qp + PRE); dosis corregida = FD × Qe / peso (Neyra 2021).<br>'+
  '<small>La hoja SOHO 3.0 aplica el FD solo al flujo convectivo y luego suma el Qd: da un valor algo mayor en CVVHDF.</small><br>'+
  '<b>Citrato (mmol/h)</b> = PBP (mL/h) × [citrato] / 1000. <b>Dosis (mmol/L de sangre)</b> = mmol/h ÷ (Qb × 60 / 1000).<br>'+
  '<b>Calcio (mmol/h)</b> = mL/h × [Ca de la mezcla] / 1000; × 40.08 = mg/h.<br>'+
  '<b>TMP</b> = (P<sub>pre</sub> + P<sub>retorno</sub>)/2 − P<sub>efluente</sub>; <b>caída</b> = P<sub>pre</sub> − P<sub>retorno</sub>.<br>'+
  '<details><summary>Sugerencia de anticoagulación</summary>KDIGO 2012: citrato antes que heparina si no hay contraindicación (2B); con riesgo de sangrado, citrato antes que nada (2C); TIH: fuera toda heparina y anticoagulante no heparínico (1A). '+
  'Falla hepática o lactato en ascenso: citrato con carga baja y vigilancia o sin anticoagulante (Delphi 2026). Heparina según tu hoja: bolo 30–70 UI/kg, 5–10 UI/kg/h, TTPa 40–45 s.</details>'+
  '<small>El iCa postfiltro, la relación Ca total/iónico y la vida del filtro son modelos didácticos para ver tendencias, no predicciones validadas. En pantalla, 1 s ≈ 10 min de terapia.</small>',
 ref:"KDIGO LRA 2012 §5.3 y §5.8.4 · Neyra & Tolwani, Semin Dial 2021 · Juncos, Semin Dial 2021 · SOHO 3.0 (2019) · RICH, JAMA 2020 · Delphi citrato, Crit Care 2026 · Hoja de indicaciones de TRRC de tu hospital"};

/* ---------- 2. CALCULADORAS ---------- */
const TRRC_DOSIS={id:"trrc_dosis",titulo:"Dosis y fracción de filtración",resumen:["Dosis prescrita=Dosis","Fracción de filtración=FF","Relación Qeff=Qeff/Qb"],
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
  {lab:"Fracción de filtración",val:R.ff,u:"%",d:1,nivel:trrcNivFF(R.ff),nota:"Mantenla ≤ 20–25 % en TRRC. El 30 % es el tope del recambio plasmático por membrana, no de la TRRC."},
  {lab:"Qr máximo sugerido (0.25 × Qp)",val:R.qrmax,u:"mL/h",d:0,nivel:"ok",nota:"Reparte 80 % PRE y 20 % POST (la cámara venosa necesita algo de flujo)."},
  {lab:"Misma reposición toda POST → FF",val:soloPost.ff,u:"%",d:1,nivel:trrcNivFF(soloPost.ff),nota:"Más depuración por litro, más hemoconcentración."},
  {lab:"Misma reposición toda PRE → FF",val:soloPre.ff,u:"%",d:1,nivel:trrcNivFF(soloPre.ff),nota:"Protege el filtro, pero diluye: dosis "+tN(soloPre.dosisFD,1)+" mL/kg/h."},
  {lab:"Relación Qeff/Qb",val:R.qbqe,d:2,nivel:R.qbqe>.3?"warn":"ok",nota:"CVVHD: Qb ≥ 2.5 × Qd. Predilución alta: Qb ≥ 6 × Qr."}]},
 formula:'<b>CVVH</b>: Qe = Qr<sub>pre</sub> + Qr<sub>post</sub> + Quf · <b>CVVHD</b>: Qe = Qd + Quf · <b>CVVHDF</b>: todo · <b>SCUF</b>: solo Quf (sin depuración).<br>'+
  '<b>FF</b> = (Quf + Qr<sub>pre</sub> + Qr<sub>post</sub>) / (Qp + Qr<sub>pre</sub>), con Qp = Qb × 60 × (1 − Hto).<br>'+
  '<b>FD</b> = Qp / (Qp + Qr<sub>pre</sub>). <small>La FF predice un hematocrito postfiltro de 40–50 %, umbral de coagulación.</small>',
 ref:"Neyra & Tolwani, Semin Dial 2021;34:432 · Hatamizadeh, CJASN 2020;15:1660 · SOHO 3.0 (2019) · KDIGO LRA 2012 §5.8.4"};

const TRRC_CAMPOS_MEZ=[{k:"camez",lab:"Mezcla de calcio",v:"hoja",opts:TRRC_MEZ_OPTS},
  {k:"sal",lab:"Sal de calcio",v:"glu",opts:[["glu","Gluconato de calcio 10 % (0.23 mmol/mL)"],["clo","Cloruro de calcio 10 % (0.68 mmol/mL)"]]},
  {k:"amp",lab:"Ámpulas",v:20,step:1},{k:"mlamp",lab:"mL por ámpula",u:"mL",v:10,step:1},
  {k:"dil",lab:"Dilución",v:"250",opts:TRRC_DIL},{k:"prep",lab:"Cómo se prepara",v:"aforo",opts:TRRC_PREP},
  {k:"volotro",lab:"Otro volumen (si lo elegiste)",u:"mL",v:830,step:10}];
function trrcResMez(M){const s=M.s;return [
 {lab:"Mezcla",val:(M.directo?s.n+" directo":tN(M.amp,0)+" ámp × "+tN(M.ml,0)+" mL "+(M.aforo?"aforadas a "+tN(M.vtot,0)+" mL":"+ "+tN(M.vb,0)+" mL = "+tN(M.vtot,0)+" mL")),nivel:M.err?"bad":"ok",
  nota:M.err?"⚠ Las ámpulas ("+tN(M.vca,0)+" mL) no caben en "+tN(M.vb,0)+" mL: no se puede aforar así. Calculo como ámpulas añadidas a la bolsa.":M.directo?"Sin diluir: de preferencia por vía central y en bomba. El cloruro de calcio, siempre central.":"Diluyente que añades: "+tN(M.diluyente,0)+" mL de NaCl 0.9 % (o glucosada 5 %). Contiene "+tN(M.mmol,1)+" mmol de Ca."},
 {lab:"Concentración final",val:tN(M.mmolml,3)+" mmol/mL = "+tN(M.mgml,2)+" mg/mL",nivel:"ok",nota:"= "+tN(M.mmolL,1)+" mmol/L de Ca elemental ("+tN(M.meqml,3)+" mEq/mL)."}]}

const TRRC_CIT={id:"trrc_cit",titulo:"Anticoagulación con citrato",
 intro:'Con tu solución de citrato y su flujo como <b>PBP (predilución)</b>: cuánto citrato das, a qué dosis por litro de sangre y cuánto llega al paciente. Calcio en <b>mg/dL o mmol/L</b>, como lo reporte tu laboratorio.',
 campos:[{k:"qb",lab:"Qb sangre",u:"mL/min",v:150,step:10},
  {k:"bcit",lab:"Solución de citrato",v:"pc18",opts:TRRC_BOL_CIT},{k:"citc",lab:"Citrato de la solución",u:"mmol/L",v:18,step:1},
  {k:"qpbpin",lab:"Flujo de la PBP",u:"mL/h",v:1500,step:100},{k:"citd",lab:"Dosis meta (calcula el flujo)",u:"mmol/L sangre",v:3,step:.25},
  {k:"mod",lab:"Modalidad",v:"cvvhdf",opts:TRRC_MOD},{k:"qd",lab:"Qd dializante",u:"mL/h",v:500,step:100},{k:"qpost",lab:"Qr POST",u:"mL/h",v:0,step:100},
  {k:"quf",lab:"Extracción neta",u:"mL/h",v:100,step:25},{k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},
  {k:"met",lab:"Metabolismo del citrato",v:"normal",opts:TRRC_MET},
  {k:"icasis",lab:"Ca iónico del paciente",v:1.1,step:.01},{k:"uicas",lab:"Unidades del Ca iónico",v:"mmol",opts:[["mmol","mmol/L (gasometría)"],["mg","mg/dL"]]},
  {k:"catot",lab:"Ca total del paciente",v:8.4,step:.1},{k:"ucat",lab:"Unidades del Ca total",v:"mg",opts:[["mg","mg/dL (química)"],["mmol","mmol/L"]]},
  {k:"icapf",lab:"Ca iónico POSTfiltro (gasometría del circuito)",u:"mmol/L",v:.32,step:.01},
  {k:"ca",lab:"Infusión de calcio",u:"mL/h",v:15,step:1}].concat(TRRC_CAMPOS_MEZ),
 precargas:{bcit:id=>{const b=trrcBol(id);return b&&b.c[7]>0?{citc:b.c[7]}:null},camez:trrcPreMez},
 calc:v=>{const M=trrcMezcla(v),cac=M.mmolL;
  const R=trrcCalc(Object.assign({},v,{anti:"citrato",citmodo:"flujo",cac:Math.max(1,cac)}));
  const meta=Math.max(.5,trrcNum(v.citd,3)),qmeta=meta*R.qb*60/R.citc,b=trrcBol(v.bcit),na=b&&b.id!=="propia"?b.c[0]:140;
  const pf=trrcNum(v.icapf,.32),sis=trrcCaIon(trrcNum(v.icasis,1.1),v.uicas),totIn=trrcNum(v.catot,8.4),tot=trrcCaTot(totIn,v.ucat),rz=sis>0?tot/sis:null;
  const mezclado=v.ucat==="mg"&&v.uicas!=="mg"&&sis>0?totIn/sis:null;
  const ajCit=pf>.5?"↑ dosis de citrato 0.5 mmol/L":pf<.25?"↓ dosis de citrato 0.5 mmol/L":pf>.4?"sin cambio (SOHO); si coagula, ↑ 0.25–0.5":"sin cambio";
  const paso=d=>tN(d,1)+" mmol/h = "+(cac>0?tN(d/cac*1000,0)+" mL/h de tu mezcla":"—");
  const BAL=trrcCaBal(v,R),haciaMeta=" (balance: ~"+tN(BAL.mlObjetivo,0)+" mL/h para llegar a "+tN(BAL.meta,2)+" en 6 h)";
  const mlAct=cac>0?BAL.infu/cac*1000:0,mlObj=Math.round(BAL.mlObjetivo),sube=d=>"↑ a ~"+mlObj+" mL/h (+"+tN(Math.max(0,mlObj-mlAct),0)+")"+d;
  const ajCa=sis<.8?"AVISA, suspende citrato 30 min; rescate y "+sube(""):sis<TRRC_CA_META[0]?sube(" para llegar a "+tN(BAL.meta,2)+" en 6 h"):sis>TRRC_CA_META[1]?"↓ a ~"+Math.max(0,mlObj)+" mL/h (−"+tN(Math.max(0,mlAct-mlObj),0)+") para volver a "+tN(BAL.meta,2)+" en 6 h":"sin cambio";
  const acum=rz>=2.5||(sis<.9&&rz>2.3);
  return [
  {lab:"Citrato que administras",val:R.citinf,u:"mmol/h",d:1,nivel:"ok",nota:tN(R.qpbp,0)+" mL/h × "+tN(R.citc,1)+" mmol/L ÷ 1000. Cuenta como convección PRE filtro: suma a la dosis del efluente."},
  {lab:"Dosis de citrato en la sangre",val:R.citd,u:"mmol/L",d:2,nivel:R.citd<2.5||R.citd>4.5?"warn":"ok",nota:"= mmol/h ÷ (Qb × 60 / 1000) = "+tN(R.citinf,1)+" ÷ "+tN(R.qb*.06,1)+" L/h. Meta habitual 3–4 mmol/L (o la de tu protocolo)."},
  {lab:"Flujo de PBP para la meta de "+tN(meta,2),val:qmeta,u:"mL/h",d:0,nivel:"ok",nota:"= meta × Qb × 60 / [citrato]. Diferencia con lo programado: "+tN(qmeta-R.qpbp,0)+" mL/h."},
  {lab:"Citrato que llega al paciente (estimado)",val:R.citpac,u:"mmol/h",d:1,nivel:R.citpac>8?"warn":"ok",nota:"Se va ≈ "+tN(R.frem*100,0)+" % al efluente. Cada mmol metabolizado da 3 mmol de bicarbonato."},
  {lab:"Sodio que aporta la PBP",val:na*R.qpbp/1000,u:"mmol/h",d:0,nivel:na>145?"warn":"ok",nota:na>145?"Citrato concentrado: vigila hipernatremia y usa dializante con Na bajo.":"Solución isotónica: casi no mueve el sodio."},
  {lab:"Ca iónico POSTfiltro ESPERADO con esta dosis",val:trrcICaPost(R.citd,sis),u:"mmol/L",d:2,nivel:trrcICaPost(R.citd,sis)>.4?"warn":"ok",
   nota:"ESTIMACIÓN: interpolación de la curva dosis-respuesta (≈ 3 mmol/L de sangre → 0.25–0.35). Compárala con el "+tN(pf,2)+" mmol/L que mediste; manda la gasometría del circuito."},
  {lab:"Ajuste por Ca iónico POSTfiltro",val:ajCit,nivel:pf>.5||pf<.25?"warn":"ok",nota:"Tu hoja: 0.2–0.4 mmol/L (0.8–1.6 mg/dL). Delphi 2026: 0.25–0.35, hasta 0.40 si hay riesgo de acumulación."},
  {lab:"Ca del paciente en mmol/L",val:"total "+tN(tot,2)+" · iónico "+tN(sis,2),nivel:sis<.9||sis>1.3?"warn":"ok",nota:"Total: mg/dL × 0.2495 ("+tN(tot/.2495,1)+" mg/dL). Iónico: mmol/L × 4.008 = "+tN(sis*4.008,2)+" mg/dL. Meta de tu hoja: 1.1–1.29 mmol/L (4.41–5.17 mg/dL)."},
  {lab:"Relación Ca total / iónico",val:rz,d:2,nivel:rz>=2.5?"bad":rz>2.3?"warn":"ok",nota:"Ambos en mmol/L (o ambos en mg/dL): ≥ 2.5 = acumulación (Delphi 2026)."+(mezclado?" ⚠ Si divides "+tN(totIn,1)+" mg/dL entre "+tN(sis,2)+" mmol/L sale "+tN(mezclado,1)+": error de unidades.":"")},
  {lab:"Ajuste de la infusión de calcio",val:ajCa,nivel:sis<.9?"bad":sis<TRRC_CA_META[0]||sis>TRRC_CA_META[1]?"warn":"ok",nota:"Nomograma SOHO pasado a mmol/h (±10 mL/h de su mezcla = 0.4 mmol/h); entre 0.9 y 1.0 se sube medio paso para llegar a la meta 1.0–1.2, igual que el simulador. Tu hoja: iCa < 1.12 → 1 g de gluconato (2.3 mmol) en 50 mL en 1 h."},
  {lab:"Calcio que repones",val:tN(R.camm,2)+" mmol/h = "+tN(R.camm*40.08,0)+" mg/h",nivel:R.camm<R.caperd*.6?"warn":"ok",nota:"A "+tN(R.caml,0)+" mL/h. Pérdida estimada en el efluente ≈ "+tN(R.caperd,1)+" mmol/h → "+(cac>0?tN(R.caperd/cac*1000,0)+" mL/h":"—")+" de tu mezcla para empatarla."}]
  .concat(trrcResMez(M)).concat([
  {lab:acum?"Sospecha de ACUMULACIÓN":"Sin datos de acumulación",val:acum?"baja Qb y/o sube el efluente":"vigilancia habitual",nivel:acum?"bad":"ok",
   nota:acum?"Si no mejora: suspende el citrato y cambia de estrategia. La modalidad difusiva depura más citrato.":"Tu hoja: gasometría del paciente y del circuito a las 2 h y luego cada 6 h."},
  {lab:"Balance de calcio del paciente (estimado)",val:(BAL.neto>0?"+":"")+tN(BAL.neto,2)+" mmol/h → iCa "+BAL.tend+(BAL.icaSis<TRRC_CA_META[0]&&BAL.dIon6<.08?" (bajo la meta: sube la infusión)":""),nivel:BAL.icaSis<.9&&BAL.dIon6<.08?"bad":Math.abs(BAL.dIon6)>.15||(BAL.icaSis<TRRC_CA_META[0]&&BAL.dIon6<.08)?"warn":"ok",
   nota:"Entra "+tN(BAL.infu+BAL.aporteB,2)+" (infusión "+tN(BAL.infu,2)+" + bolsas "+tN(BAL.aporteB,2)+") − sale "+tN(BAL.perd,2)+" mmol/h. En 6 h: "+(BAL.dIon6>0?"+":"")+tN(BAL.dIon6,2)+" mmol/L de Ca iónico en "+tN(BAL.vec,1)+" L de LEC (20 % del peso); de "+tN(BAL.icaSis,2)+" a ≈ "+tN(BAL.ica6,2)+"."},
  {lab:"Infusión para la meta de 1.0–1.2 mmol/L",val:tN(BAL.objetivo,2)+" mmol/h = "+tN(BAL.mlObjetivo,0)+" mL/h",nivel:Math.abs(BAL.extra)>.5?"warn":"ok",
   nota:(Math.abs(BAL.extra)<.05?"Sin cambio.":(BAL.extra>0?"Sube ":"Baja ")+tN(Math.abs(BAL.extra),2)+" mmol/h ("+(cac>0?tN(Math.abs(BAL.extra)/cac*1000,0)+" mL/h":"—")+").")+" Supone que la mitad del calcio que entra aparece como iónico; revalora con la siguiente gasometría."},
  {lab:"Fracción de filtración",val:R.ff,u:"%",d:1,nivel:trrcNivFF(R.ff),nota:"Subir el Qd depura citrato sin subir la FF; subir la convección sí la sube."},
  {lab:"Dosis con el citrato incluido",val:R.dosis,u:"mL/kg/h",d:1,nivel:trrcNivDosis(R.dosis),nota:"Corregida por predilución: "+tN(R.dosisFD,1)+" mL/kg/h."},
  {lab:"Sobrecarga vs acumulación",val:R.ratio>=2.5?"revisa acumulación":"vigila alcalosis",nivel:"ok",
   nota:"Sobrecarga = citrato bien metabolizado → alcalosis por la carga de sodio. Acumulación = citrato sin metabolizar → hipocalcemia y acidosis."}])},
 formula:'<b>Citrato administrado (mmol/h)</b> = flujo PBP (mL/h) × [citrato] (mmol/L) / 1000.<br><b>Dosis (mmol/L de sangre)</b> = mmol/h / (Qb × 60 / 1000).<br>'+
  '<b>PBP para una meta</b> = meta × Qb × 60 / [citrato]. Con 18 mmol/L y 3 mmol/L: Qb 100 → 1000 mL/h; Qb 150 → 1500 mL/h.<br>'+
  '<b>Calcio</b>: total mg/dL × 0.2495 = mmol/L; iónico mmol/L × 4.008 = mg/dL. La relación total/iónico solo vale con las mismas unidades.<br>'+
  '<details><summary>Nomogramas</summary><b>Ca iónico POSTfiltro</b> (circuito): &gt; 0.50 → sube citrato 0.5; 0.25–0.50 → sin cambio; &lt; 0.25 → baja citrato 0.5.<br>'+
  '<b>Ca iónico del paciente</b> (SOHO, en mmol/h): &lt; 0.8 avisa, suspende citrato 30 min y sube 0.8 mmol/h; 0.8–0.9 sube 0.4; 0.9–1.3 sin cambio; &gt; 1.3 baja 0.4.<br>'+
  '<b>Tu hoja</b>: 20 ámpulas de gluconato 10 % aforadas a 250 mL de NaCl 0.9 % (0.186 mmol/mL); metas circuito 0.2–0.4 y paciente 1.1–1.29 mmol/L.<br>'+
  '<small>Gluconato de calcio 10 % = 9.3 mg de Ca elemental = 0.465 mEq = 0.23 mmol por mL. Cloruro de calcio 10 % ≈ 0.68 mmol/mL: el triple. '+
  'El “46.6” de la hoja SOHO son mEq por cada 100 mL, no mmol/L.</small><br>'+
  '<b>Acumulación</b>: baja el Qb, sube el efluente (de preferencia Qd) o baja la dosis objetivo; si persiste, suspende el citrato.<br>'+
  '<b>Alcalosis</b>: sube el efluente o usa solución con menos bicarbonato. <b>Acidosis sin acumulación</b>: sube el aporte de citrato o baja el Qd.</details>',
 ref:"SOHO 3.0 (2019) · Delphi de complicaciones del citrato, Crit Care 2026;30:358 · RICH, JAMA 2020;324:1629 · KDIGO LRA 2012 §5.3.2 · Ficha técnica del gluconato de calcio 10 % (DailyMed) · Hoja de TRRC de tu hospital"};

const TRRC_CA={id:"trrc_ca",titulo:"Infusión de calcio (dilución)",
 intro:'Directo o diluido en 100, 250, 500 o 1000 mL: concentración final, <b>mmol/h y mg/h</b> de calcio elemental a tu velocidad, y al revés, los mL/h para una meta. <b>Valida con tu protocolo y farmacia.</b>',
 campos:TRRC_CAMPOS_MEZ.concat([{k:"ca",lab:"Velocidad",u:"mL/h",v:15,step:1},{k:"meta",lab:"Meta de calcio",u:"mmol/h",v:3,step:.1},
  {k:"qe",lab:"Qe efluente (para estimar pérdidas)",u:"mL/h",v:2100,step:100}]),
 precargas:{camez:trrcPreMez},
 calc:v=>{const M=trrcMezcla(v),q=Math.max(0,trrcNum(v.ca,15)),meta=Math.max(0,trrcNum(v.meta,3)),mmolh=M.mmolml*q,perd=1.4*Math.max(0,trrcNum(v.qe,2100))/1000;
  return trrcResMez(M).concat([
  {lab:"A "+tN(q,1)+" mL/h pasas",val:tN(mmolh,2)+" mmol/h = "+tN(mmolh*40.08,0)+" mg/h",nivel:"ok",nota:"= "+tN(2*mmolh,2)+" mEq/h. En 24 h: "+tN(mmolh*24,0)+" mmol ("+tN(mmolh*24*40.08/1000,2)+" g de Ca elemental)."},
  {lab:"Para "+tN(meta,2)+" mmol/h necesitas",val:M.mmolml>0?meta/M.mmolml:"—",u:M.mmolml>0?"mL/h":"",d:1,nivel:M.mmolml>0&&meta/M.mmolml>200?"warn":"ok",nota:"= "+tN(meta*40.08,0)+" mg/h de Ca elemental. Si pasa de 100–200 mL/h, concentra la mezcla."},
  {lab:"Duración de la mezcla",val:q>0?M.vtot/q:"—",u:q>0?"h":"",d:1,nivel:"ok",nota:"Rotula la hora de preparación; cambia según tu protocolo."},
  {lab:"Pérdida estimada de calcio en el efluente (con citrato)",val:perd,u:"mmol/h",d:1,nivel:mmolh<perd*.6?"warn":"ok",nota:"≈ "+tN(M.mmolml>0?perd/M.mmolml:0,0)+" mL/h de esta mezcla para empatarla. Ajusta después por el iCa del paciente."},
  {lab:"Rescate de tu hoja",val:"1 g gluconato en 50 mL en 1 h",nivel:"ok",nota:"1 g = 10 mL de gluconato 10 % = 2.3 mmol = 93 mg de Ca elemental. Para iCa < 1.12 mmol/L."},
  {lab:"Vía",val:v.sal==="clo"?"cloruro: SOLO vía central":"gluconato: periférica o central",nivel:v.sal==="clo"?"warn":"ok",nota:"Con citrato, el calcio va por una vía del paciente independiente del circuito o en la conexión posfiltro, nunca antes del filtro."}])},
 formula:'<b>Volumen final</b>: directo = ámpulas × mL; aforada = volumen elegido; añadida = bolsa + ámpulas.<br>'+
  '<b>[Ca] (mmol/mL)</b> = ámpulas × mL × 0.2325 (gluconato) o 0.68 (cloruro) / volumen final.<br>'+
  '<b>mmol/h</b> = mL/h × mmol/mL; <b>mg/h</b> = mmol/h × 40.08; <b>mL/h para una meta</b> = meta (mmol/h) / mmol/mL.<br>'+
  '<small>Ejemplo de tu hoja: 20 ámp × 10 mL = 46.5 mmol en 250 mL = 0.186 mmol/mL; a 15 mL/h = 2.8 mmol/h (112 mg/h).</small>',
 ref:"Ficha técnica del gluconato de calcio 10 % y del cloruro de calcio 10 % · SOHO 3.0 (2019) · Delphi citrato, Crit Care 2026 · Hoja de TRRC de tu hospital"};

const TRRC_HEP={id:"trrc_hep",titulo:"Heparina y sin anticoagulación",
 intro:'Heparina no fraccionada cuando el citrato no se puede usar. Si hay sangrado activo o coagulopatía grave, <b>sin anticoagulación</b> es una opción válida.',
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"ttpa",lab:"TTPa actual",u:"s",v:38,step:1},
  {k:"plaq",lab:"Plaquetas",u:"miles/µL",v:160,step:10},{k:"dil",lab:"Dilución de heparina",u:"UI/mL",v:100,step:10},
  {k:"bolo",lab:"Bolo",u:"UI/kg",v:30,step:5},{k:"qb",lab:"Qb sangre",u:"mL/min",v:180,step:10},{k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},
  {k:"qpre",lab:"Qr PRE",u:"mL/h",v:1000,step:100},{k:"qpost",lab:"Qr POST",u:"mL/h",v:400,step:100},{k:"quf",lab:"Extracción neta",u:"mL/h",v:100,step:25},
  {k:"tih",lab:"Trombocitopenia por heparina (TIH)",v:"no",opts:[["no","No sospechada (4T ≤ 3)"],["sosp","Sospecha intermedia o alta (4T ≥ 4)"],["trom","Confirmada o con trombosis"]]},
  {k:"prot",lab:"Protocolo",v:"hoja",opts:[["hoja","Tu hoja: TTPa 40–45 s, ±100 UI/h"],["soho","SOHO 3.0: TTPa 45–60 s, 5–10 UI/kg/h"]]},
  {k:"inf",lab:"Infusión actual (tu hoja)",u:"UI/h",v:500,step:50}],
 calc:v=>{const peso=Math.max(1,trrcNum(v.peso,70)),ttpa=trrcNum(v.ttpa,38),plaq=trrcNum(v.plaq,160),dil=Math.max(1,trrcNum(v.dil,100)),tih=v.tih||"no",hoja=v.prot!=="soho";
  let tasa=ttpa<40?10:ttpa<=60?5:0;
  if(plaq<75)tasa=0; else if(plaq<=150&&tasa>5)tasa=5;
  if(hoja){const act=Math.max(0,trrcNum(v.inf,500)),nueva=ttpa<40?act+100:ttpa>45?Math.max(0,act-100):act;tasa=plaq<75?0:nueva/peso}
  if(tih!=="no")tasa=0;
  const ui=tasa*peso,ml=ui/dil,R=trrcCalc(Object.assign({anti:"heparina",mod:"cvvhdf"},v));
  const T=tih!=="no"?[
  {lab:"⚠ TIH: suspende TODA heparina",val:"incluye sellos del catéter y lavados",nivel:"bad",nota:"Bajar la dosis no sirve. No uses heparina de bajo peso molecular (reacción cruzada). No transfundas plaquetas salvo sangrado grave."},
  {lab:"Circuito",val:"citrato regional (sin heparina)",nivel:"warn",nota:"Si el citrato no es posible, el anticoagulante sistémico también protege el circuito."},
  {lab:"Paciente",val:tih==="trom"?"argatrobán sistémico":"anticoagulante no heparínico a dosis terapéutica",nivel:"warn",
   nota:"Argatrobán a dosis reducida en el crítico (≈ 0.5–1 µg/kg/min; menos con disfunción hepática), TTPa 1.5–3 × basal. Valida con hematología y farmacia."}]:[];
  return T.concat([
  {lab:"Bolo inicial",val:tih!=="no"?0:Math.max(0,trrcNum(v.bolo,30))*peso,u:"UI",d:0,nivel:trrcNum(v.bolo,30)>70?"warn":"ok",nota:(hoja?"Tu hoja: 30–70 UI/kg o 500–2000 UI. ":"")+"= "+tN(Math.max(0,trrcNum(v.bolo,30))*peso/dil,1)+" mL de tu dilución, por la línea de acceso."},
  {lab:"Infusión sugerida",val:tasa,u:"UI/kg/h",d:1,nivel:tasa?(tasa>10||tasa<5?"warn":"ok"):"bad",nota:tasa?"= "+tN(ui,0)+" UI/h = "+tN(ml,1)+" mL/h prefiltro."+(hoja?" Tu hoja: TTPa < 40 → +100 UI/h; > 45 → −100 UI/h; rango 5–10 UI/kg/h (300–500 UI/h).":""):tih!=="no"?"TIH: nada de heparina.":"Suspende la heparina: plaquetas < 75 mil"+(hoja?".":" o TTPa > 60 s.")},
  {lab:"Meta de TTPa",val:hoja?"40–45 s":"45–60 s",nivel:hoja?(ttpa>45||ttpa<40?"warn":"ok"):(ttpa>60?"bad":ttpa<40?"warn":"ok"),nota:hoja?"Tu hoja: TTPa por línea arterial cada 6 h las primeras 24 h, luego cada 8 h y después cada 12 h.":"Meta del ensayo RICH; otros protocolos usan 1.5–2 veces el basal. Mide cada 4–6 h al inicio."},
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
  '<details><summary>Tu hoja</summary>Solo sin riesgo de sangrado. Bolo 30–70 UI/kg (o 500–2000 UI); infusión 5–10 UI/kg/h (o 300–500 UI/h); TTPa deseado 40–45 s: &lt; 40 sube al menos 100 UI/h, &gt; 45 baja 100 UI/h.</details>'+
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
 intro:'Elige tu filtro por nombre: precarga membrana, superficie, KUF y volumen del set; <b>puedes editarlos</b>. Toda membrana moderna es sintética y biocompatible; ninguna demostró mejor supervivencia.',
 campos:[{k:"filtro",lab:"Filtro",v:"st150",opts:TRRC_FIL_OPTS},
  {k:"sup",lab:"Superficie",u:"m²",v:1.5,step:.1},{k:"kuf",lab:"KUF",u:"mL/h/mmHg",v:45,step:1},{k:"vol",lab:"Volumen de sangre del set",u:"mL",v:193,step:1},
  {k:"qb",lab:"Qb sangre",u:"mL/min",v:150,step:10},{k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},
  {k:"quft",lab:"Ultrafiltración total",u:"mL/h",v:1500,step:100},{k:"fr",lab:"Catéter",u:"Fr",v:12,step:1},
  {k:"sitio",lab:"Sitio del catéter",v:"yid",opts:[["yid","Yugular interna derecha"],["fem","Femoral"],["yii","Yugular interna izquierda"],["sub","Subclavio (última opción)"]]}],
 precargas:{filtro:trrcPreFil},
 calc:v=>{const F=trrcFil(v.filtro)||trrcFil("propio"),propio=F.id==="propio",tpe=/^tpe/.test(F.id);
  const sup=Math.max(.05,trrcNum(v.sup,F.sup)),kuf=Math.max(0,trrcNum(v.kuf,F.kuf)),vol=Math.max(0,trrcNum(v.vol,F.vol));
  const ed=(a,b)=>!propio&&Math.abs(a-b)>1e-6,fu=(k,a)=>propio?"tu dato":ed(a,F[k])?"editado por ti (preset: "+tN(F[k],2)+")":TRRC_FUENTE[F.f[k]];
  const qb=Math.max(10,trrcNum(v.qb,150)),qp=qb*60*(1-Math.min(.65,Math.max(.15,trrcNum(v.hto,30)/100))),
   quft=Math.max(0,trrcNum(v.quft,1500)),ff=100*quft/qp,tmp=kuf>0?quft/kuf:null;
  const largo={yid:"12–15 cm",fem:"19–24 cm (mejor 24)",yii:"15–20 cm",sub:"15–20 cm"}[v.sitio||"yid"];
  const fr=trrcNum(v.fr,12),nv=k=>propio||ed(k==="sup"?sup:k==="kuf"?kuf:vol,F[k])||F.f[k]==="v"?"ok":"warn";
  const out=[
  {lab:"Filtro",val:F.n,nivel:tpe?"bad":"ok",nota:F.nota+(F.qb!=="—"?" Qb del fabricante: "+F.qb+" mL/min.":"")},
  {lab:"Membrana / superficie",val:F.mem+" · "+tN(sup,2)+" m²",nivel:nv("sup"),nota:"Superficie: "+fu("sup",sup)+". "+(tpe?"Plasmafiltro: el poro deja pasar albúmina e inmunoglobulinas.":"Corte de peso molecular ≈ 30–40 kDa en los hemofiltros comerciales.")},
  {lab:"KUF",val:tpe?"no aplica":kuf,u:tpe?"":"mL/h/mmHg",d:0,nivel:tpe?"warn":nv("kuf"),nota:"Fuente: "+fu("kuf",kuf)+". Los fabricantes de TRRC casi no lo publican: la máquina controla la UF sin depender del KUF."+(F.f.kuf==="a"&&!propio?" Estimado con 30 mL/h/mmHg por m².":"")},
  {lab:"Volumen de sangre del set",val:vol?vol:"revisa el inserto",u:vol?"mL":"",d:0,nivel:vol?nv("vol"):"warn",nota:"Fuente: "+fu("vol",vol)+". Más el calentador: ≈ 250 mL fuera del paciente en adulto. Niño pequeño: considera cebar con sangre."},
  {lab:"Fracción de filtración (sin predilución)",val:ff,u:"%",d:1,nivel:trrcNivFF(ff),nota:"Agua de plasma "+tN(qp,0)+" mL/h."},
  {lab:"UF máxima a FF 20 %",val:.2*qp,u:"mL/h",d:0,nivel:"ok",nota:"A FF 25 %: "+tN(.25*qp,0)+" mL/h. Más allá, usa predilución o sube el Qb."},
  {lab:"TMP estimada con filtro limpio",val:tmp==null?"—":tmp,u:tmp==null?"":"mmHg",d:0,nivel:tmp>150?"warn":"ok",nota:"Sube con el clogging; la tendencia manda más que el valor."},
  {lab:"Calibre del catéter",val:fr+" Fr",nivel:fr<11?"warn":"ok",nota:"Con Qb de 100–200 mL/min, 11–14 Fr dan menos disfunción y recirculación."},
  {lab:"Longitud sugerida",val:largo,nivel:"ok",nota:"Rangos de la hoja SOHO. Punta en la unión cava-aurícula (semirrígidos), aurícula derecha (suaves) o cava inferior (femoral). Confírmala con imagen."},
  {lab:"Orden de preferencia del sitio",val:"yugular derecha › femoral › yugular izquierda › subclavio",nivel:v.sitio==="sub"?"warn":"ok",
   nota:"Evita el subclavio: la LRA es factor de riesgo de ERC y hay que cuidar el capital vascular."},
  {lab:"Adsorción",val:F.id==="oxiris"?"membrana adsorbente en uso":/AN69/.test(F.mem)?"AN69: adsorbe algo de citocinas":"membrana estándar",nivel:"ok",
   nota:"Las membranas adsorbentes bajan citocinas y endotoxina y mejoran puntajes, pero no han mostrado menor mortalidad: evidencia limitada."}];
  return out},
 formula:'<b>FF</b> = ultrafiltración total / agua de plasma. <b>TMP</b> ≈ ultrafiltración total / KUF.<br>'+
  '<details><summary>Catálogo y fuentes</summary>'+TRRC_FILTROS.filter(f=>f.id!=="propio").map(f=>'<b>'+esc(f.n)+'</b>: '+esc(f.mem)+' · '+tN(f.sup,2)+' m²'+(f.f.sup==="a"?' (aprox.)':'')+
   ' · set '+tN(f.vol,0)+' mL'+(f.f.vol==="a"?' (aprox.)':'')+' · KUF '+(f.kuf?tN(f.kuf,0)+(f.f.kuf==="a"?' (aprox.)':''):'no aplica')+' · Qb '+f.qb).join('<br>')+
  '<br><small>Verificados en ficha técnica (dic 2026): superficies y volúmenes de los sets ST, M, oXiris, HF1000/HF1400 y TPE; superficies de Ultraflux AV600S/AV1000S; KUF solo del HF1400. '+
  '“aprox.” = estimación o dato sin ficha a la vista: confírmalo en el inserto local.</small></details>',
 ref:"Fichas técnicas de los sets AN69 ST/M, oXiris, HF y TPE (Baxter/Vantive) y de Ultraflux (Fresenius), consultadas dic 2026 · Juncos, Semin Dial 2021;34:411 · SOHO 3.0 (sitios y longitudes)"};

const TRRC_SOL={id:"trrc_sol",titulo:"Soluciones",
 intro:'Elige la bolsa por marca: precarga su composición en mmol/L y <b>la puedes editar</b> (“Mi bolsa”). ★ = las de tu hoja. Verifica siempre la etiqueta: cambian entre países y lotes.',
 campos:[{k:"bolsa",lab:"Bolsa",v:"pkb22",opts:TRRC_BOL_OPTS},
  {k:"uso",lab:"La uso como",v:"dial",opts:[["pbp","PBP / reposición PRE"],["dial","Dializante"],["post","Reposición POST"]]},
  {k:"qe",lab:"Flujo de esa bolsa",u:"mL/h",v:1000,step:100},{k:"anti",lab:"Anticoagulación",v:"citrato",opts:TRRC_ANTI},
  {k:"na",lab:"Na",u:"mmol/L",v:140,step:1},{k:"k",lab:"K",u:"mmol/L",v:4,step:.5},{k:"ca",lab:"Ca",u:"mmol/L",v:0,step:.25},{k:"mg",lab:"Mg",u:"mmol/L",v:.75,step:.05},
  {k:"cl",lab:"Cl",u:"mmol/L",v:120.5,step:.5},{k:"hco3",lab:"HCO₃",u:"mmol/L",v:22,step:1},{k:"lac",lab:"Lactato",u:"mmol/L",v:3,step:1},
  {k:"cit",lab:"Citrato",u:"mmol/L",v:0,step:1},{k:"p",lab:"Fosfato",u:"mmol/L",v:0,step:.1},{k:"glu",lab:"Glucosa",u:"mmol/L",v:6.1,step:.1}],
 precargas:{bolsa:id=>{const b=trrcBol(id);if(!b||id==="propia")return null;const c=b.c;return{na:c[0],k:c[1],ca:c[2],mg:c[3],cl:c[4],hco3:c[5],lac:c[6],cit:c[7],p:c[8],glu:c[9]}}},
 calc:v=>{const b=trrcBol(v.bolsa)||trrcBol("propia"),propia=b.id==="propia",q=Math.max(0,trrcNum(v.qe,1000))/1000,cit=v.anti==="citrato",uso=v.uso||"dial";
  const n=k=>Math.max(0,trrcNum(v[k],0)),C=[n("na"),n("k"),n("ca"),n("mg"),n("cl"),n("hco3"),n("lac"),n("cit"),n("p"),n("glu")];
  const editada=!propia&&C.some((x,i)=>Math.abs(x-b.c[i])>1e-6),ac=!editada&&b.ac?b.ac:0;
  const cat=C[0]+C[1]+2*C[2]+2*C[3],ani=C[4]+C[5]+C[6]+3*(C[7]-ac)+1.8*C[8],dif=cat-ani,mg=C[9]*18.016;
  const comp="Na "+tN(C[0],1)+" · K "+tN(C[1],1)+" · Ca "+tN(C[2],2)+" · Mg "+tN(C[3],2)+" · Cl "+tN(C[4],1)+" · HCO₃ "+tN(C[5],1)+(C[6]?" · lactato "+tN(C[6],1):"")+(C[7]?" · citrato "+tN(C[7],1):"")+(C[8]?" · fosfato "+tN(C[8],2):"")+(C[9]?" · glucosa "+tN(C[9],2):" · sin glucosa");
  const alc=C[5]+C[6],dial=uso==="dial";
  return [
  {lab:propia?"Mi bolsa":b.n,val:comp,nivel:b.f==="a"&&!editada?"warn":"ok",nota:(propia?"Tus datos.":editada?"Editada por ti a partir de la precarga.":"Fuente: "+TRRC_FUENTE[b.f]+". ")+(propia?"":" Uso: "+b.uso+". "+b.nota)},
  {lab:"Electroneutralidad (mEq/L)",val:"cationes "+tN(cat,1)+" · aniones "+tN(ani,1),nivel:Math.abs(dif)>3?"bad":"ok",
   nota:Math.abs(dif)>3?"No cuadra por "+tN(dif,1)+" mEq/L: ¿copiaste Ca o Mg en mEq en vez de mmol? (Ca 2.5 mEq = 1.25 mmol).":"Cuadra: la composición es coherente (fosfato con carga media 1.8)."},
  {lab:"Calcio con citrato",val:cit?(C[2]>0&&!C[7]?"⚠ lleva calcio: NO con citrato":"sin calcio: compatible"):(C[2]>0?"lleva calcio":"sin calcio: repón por vena"),nivel:cit&&C[2]>0&&!C[7]?"bad":!cit&&!C[2]&&!C[7]?"warn":"ok",
   nota:cit?"Con citrato, todas las bolsas sin calcio: el calcio de la bolsa resta eficacia al bloqueo (Delphi 2026).":"Sin citrato, una bolsa sin calcio obliga a reponer calcio intravenoso."},
  {lab:"Citrato que aporta",val:C[7]*q,u:"mmol/h",d:1,nivel:C[7]&&uso!=="pbp"?"warn":"ok",nota:C[7]?(uso==="pbp"?"Con un Qb de 150 mL/min serían "+tN(C[7]*q/9,2)+" mmol/L de sangre. Usa la calculadora de citrato.":"Las soluciones de citrato van PRE filtro, no como dializante ni POST."):"Esta bolsa no lleva citrato."},
  {lab:"Carga de álcali (HCO₃ + lactato)",val:alc*q,u:"mmol/h",d:1,nivel:alc*q>60?"warn":"ok",nota:dial?"Como dializante se equilibra con la sangre: no es carga directa.":"= "+tN(alc*q*24,0)+" mmol en 24 h. Con citrato suma 3 mmol de bicarbonato por mmol metabolizado."},
  {lab:"Aporte de potasio",val:C[1]*q,u:"mmol/h",d:2,nivel:"ok",nota:C[1]<2?"K 0: solo unas horas en hiperpotasemia grave; cambia a K 2–4 al bajar el potasio.":C[1]<4?"Para hiperpotasemia: cambia a K 4 cuando el potasio llegue a 4–4.5.":"Mantenimiento: compáralo con lo que el paciente pierde en el efluente."},
  {lab:"Carga de sodio",val:C[0]*q,u:"mmol/h",d:1,nivel:C[0]>145?"warn":"ok",nota:C[0]>145?"Citrato concentrado: hipernatremia si no compensas con dializante de Na bajo.":"Isotónica."},
  {lab:"Fosfato",val:C[8]?tN(C[8],2)+" mmol/L":"no lleva",nivel:C[8]?"ok":"warn",nota:C[8]?"Previene la hipofosfatemia de la TRRC.":"Sin fosfato: mide P cada 12 h y repón; o usa Phoxilium/Biphozyl."},
  {lab:"Glucosa",val:tN(mg,0)+" mg/dL",nivel:"ok",nota:C[9]?"Aporta glucosa si la del paciente es menor.":"Sin glucosa: el paciente pierde glucosa en el efluente."}]},
 formula:'<b>Carga (mmol/h)</b> = concentración (mmol/L) × flujo de esa bolsa (L/h).<br><b>Electroneutralidad</b>: Na + K + 2·Ca + 2·Mg = Cl + HCO₃ + lactato + 3·citrato + 1.8·fosfato (mEq/L).<br>'+
  '<details><summary>Catálogo y fuentes</summary>'+TRRC_BOLSAS.filter(b=>b.id!=="propia").map(b=>'<b>'+(b.g==="hoja"?"★ ":"")+esc(b.n)+'</b> ('+(b.g==="hoja"?"tu hoja":esc(b.g))+'): Na '+b.c[0]+' · K '+b.c[1]+' · Ca '+b.c[2]+' · Mg '+b.c[3]+' · Cl '+b.c[4]+' · HCO₃ '+b.c[5]+(b.c[6]?' · lact '+b.c[6]:'')+(b.c[7]?' · cit '+b.c[7]:'')+(b.c[8]?' · P '+b.c[8]:'')+(b.c[9]?' · glu '+b.c[9]:'')+' — <i>'+({v:"verificada",e:"por electroneutralidad",a:"APROXIMADA"}[b.f])+'</i>').join('<br>')+
  '<br><small>Todo en mmol/L. Las etiquetas estadounidenses dan Ca y Mg en mEq/L: divide entre 2. La tabla SOHO 3.0 mezcla mEq y mmol.</small></details>',
 ref:"Etiquetas y fichas técnicas: Prismasol/Prismasate (FDA), Regiocit, Phoxilium, Biphozyl (EMA/MHRA), multiBic (FDA 2026), Ci-Ca Dialysate (Fresenius), Duosol (SAHPRA/MHRA), Accusol 35 (HPRA), consultadas dic 2026 · Delphi citrato, Crit Care 2026 · SOHO 3.0"};

/* ---------- 2b. PRESCRIPCIÓN INICIAL PASO A PASO (SOHO 3.0) ---------- */
const TRRC_PRESC={id:"trrc_presc",titulo:"Prescripción inicial paso a paso",
 intro:'Para el paciente nuevo: sigue los siete pasos de la hoja SOHO y sal con la máquina programada. <b>Revalora a la 1.ª, 4.ª y 6.ª hora.</b>',
 campos:[{k:"anti",lab:"① ANTICOAGULACIÓN (elige primero)",v:"citrato",opts:TRRC_ANTI},
  {k:"peso",lab:"Peso actual",u:"kg",v:70,step:1},{k:"pprev",lab:"Peso previo o seco (0 = no lo sé)",u:"kg",v:0,step:1},
  {k:"talla",lab:"Talla",u:"cm",v:165,step:1},{k:"sexo",lab:"Sexo",v:"m",opts:[["m","Hombre"],["f","Mujer"]]},
  {k:"hto",lab:"Hematocrito",u:"%",v:30,step:1},{k:"mod",lab:"Modalidad",v:"cvvhdf",opts:TRRC_MOD},
  {k:"sangrado",lab:"Riesgo de sangrado",v:"no",opts:TRRC_SANG},{k:"plaq",lab:"Plaquetas",u:"miles/µL",v:180,step:10},
  {k:"met",lab:"Metabolismo del citrato",v:"normal",opts:TRRC_MET,ver:TRRC_VER.cit},{k:"tih",lab:"Trombocitopenia por heparina",v:"no",opts:TRRC_TIH},
  {k:"citd",lab:"Dosis meta de citrato",u:"mmol/L sangre",v:3,step:.25,ver:TRRC_VER.cit},
  {k:"citc",lab:"Citrato de la solución PBP",u:"mmol/L",v:18,step:1,ver:TRRC_VER.cit},
  {k:"cac",lab:"Ca de tu mezcla",u:"mmol/L",v:186,step:1,ver:TRRC_VER.cit},
  {k:"icasis",lab:"Ca iónico del paciente",u:"mmol/L",v:1.1,step:.01,ver:TRRC_VER.cit},
  {k:"catot",lab:"Ca total del paciente",u:"mg/dL",v:8.4,step:.1,ver:TRRC_VER.cit},
  {k:"hepbolo",lab:"Heparina: bolo",u:"UI/kg",v:30,step:5,ver:TRRC_VER.hep},
  {k:"hepinf",lab:"Heparina: infusión",u:"UI/kg/h",v:8,step:1,ver:TRRC_VER.hep},
  {k:"fase",lab:"Fase de la terapia con líquidos",v:"optim",opts:[["rescate","Rescate (inestable)"],["optim","Optimización"],["estab","Estabilización"],["destete","Destete"]]},
  {k:"aporte",lab:"Aporte horario",u:"mL/h",v:120,step:10},{k:"diur",lab:"Diuresis",u:"mL/h",v:10,step:5},
  {k:"acum",lab:"Balance acumulado",u:"mL",v:3000,step:500},{k:"k",lab:"Potasio",u:"mmol/L",v:5.2,step:.1}],
 calc:v=>{const pa=Math.max(20,trrcNum(v.peso,70)),pp=Math.max(0,trrcNum(v.pprev,0)),talla=Math.max(120,trrcNum(v.talla,165)),
  hto=Math.min(65,Math.max(15,trrcNum(v.hto,30))),mod=v.mod||"cvvhdf",anti=v.anti||"citrato",cit=anti==="citrato",fase=v.fase||"optim",
  ap=Math.max(0,trrcNum(v.aporte,120)),di=Math.max(0,trrcNum(v.diur,10)),ac=Math.max(0,trrcNum(v.acum,0)),k=trrcNum(v.k,5.2);
  const imc=pa/Math.pow(talla/100,2),pi=(v.sexo==="f"?45.5:50)+.91*(talla-152.4),padj=pi+.4*(pa-pi);
  const pd=pp>0?pp:pa,dkg=pd>=100?25:30,qe=dkg*pd,qb=pd<70?100:pd<100?150:200,qp=qb*60*(1-hto/100),qrmax=.25*qp;
  const neutro=Math.max(0,ap-di);let quf=fase==="rescate"?0:fase==="optim"?neutro:Math.min(neutro+ac/48,Math.max(neutro,1.5*pa));quf=Math.round(quf/10)*10;
  const citd=Math.max(.5,trrcNum(v.citd,3)),citc=Math.max(1,trrcNum(v.citc,18)),sinAnti=anti==="ninguna";
  const qpbp=cit?Math.round(citd*qb*60/citc):0;let pre=0,post=0,qd=0;
  if(mod==="scuf"){pre=post=qd=0}
  else if(mod==="cvvh"){const conv=Math.max(0,qe-quf);if(cit){pre=qpbp;post=Math.max(0,conv-qpbp)}else if(sinAnti){pre=conv;post=0}else{pre=.8*conv;post=.2*conv}}
  else if(mod==="cvvhd"){pre=qpbp;qd=Math.max(0,qe-quf-qpbp)}
  else{pre=cit?qpbp:sinAnti?qrmax:.8*qrmax;post=sinAnti?0:.2*qrmax;qd=Math.max(0,qe-quf-pre-post)}
  pre=Math.round(pre/50)*50;post=Math.round(post/50)*50;qd=Math.round(qd/50)*50;if(cit)pre=qpbp;
  const R=trrcCalc({peso:pd,hto,mod,anti,qb,qd,qpre:cit?0:pre,qpost:post,quf,citd,citc,ca:trrcNum(v.ca,15),cac:trrcNum(v.cac,186),
   icasis:trrcNum(v.icasis,1.1),catot:trrcNum(v.catot,8.4),ucat:"mg",uicas:"mmol",met:v.met,qpbpin:qpbp,citmodo:"flujo",hepbolo:v.hepbolo,hepinf:v.hepinf});
  const bolsa=cit?(k>5.5?"dializante SIN calcio con K 2; K 4 al llegar a 4–4.5":"dializante y reposición SIN calcio, K 4"):
   k>6.5?"K 0 solo unas horas, luego K 2":k>5.5?"K 2 y cambia a K 4 al llegar a 4–4.5":"K 4 con calcio, o con fósforo";
  const marcas=cit?"PBP: Prismocitrate 18/0 (o Regiocit). "+(k>5.5?"Dializante: Ci-Ca K2 o Prism0cal unas horas; luego Prismocal B22.":"Dializante y POST: Prismocal B22 (K4, Ca 0) o Biphozyl (con fosfato).")
   :k>6.5?"Prismasate K0 (BK 0/3.5) unas horas; luego Hbiofluids K2.5 o BGK 2/3.5.":k>5.5?"Hbiofluids K2.5 Ca1.5, BGK 2/3.5 o multiBic K2; luego K4.":"Prismasate K4 (BGK 4/2.5), Hbiofluids K4 Ca1.5 o Phoxilium (con fosfato).";
  const sg=trrcSugAnti(v),co=trrcCoher(v);
  const out=[
  {lab:"1 · Peso para la dosis",val:pd,u:"kg",d:0,nivel:imc>=30&&pp===0?"warn":"ok",
   nota:"IMC "+tN(imc,1)+(imc>=30?". Obesidad: sin evidencia sólida; muchos usan el peso ajustado ("+tN(padj,0)+" kg) y miden urea del efluente.":". Si hay sobrecarga, usa el peso previo, no el inflado.")},
  {lab:"1 · Dosis prescrita y Qe",val:tN(dkg,0)+" mL/kg/h → "+tN(qe,0)+" mL/h",nivel:"ok",nota:"SOHO: 30 mL/kg/h hasta 99 kg; 25 arriba de 100 kg. Prescribe 25–30 para entregar 20–25."},
  {lab:"2 · Qb y agua de plasma",val:qb+" mL/min · Qp "+tN(qp,0)+" mL/h",nivel:"ok",nota:"SOHO: < 70 kg → 100; 70–99 → 150; ≥ 100 → 200 mL/min. Qr máx = 0.25 × Qp = "+tN(qrmax,0)+" mL/h."},
  {lab:"3 · Extracción neta (Quf)",val:quf,u:"mL/h",d:0,nivel:quf/pa>1.75?"bad":quf/pa>1.5?"warn":"ok",
   nota:{rescate:"Rescate: sin UF.",optim:"Optimización: igual al aporte menos diuresis (neutro).",estab:"Estabilización: neutro + acumulado en 48 h, tope 1.5 mL/kg/h.",destete:"Destete: neutro + acumulado en 48 h, tope 1.5 mL/kg/h."}[fase].replace(/\.$/,"")+" = "+tN(quf/pa,2)+" mL/kg/h"+(quf/pa>1.5?": concentra infusiones para bajar el aporte.":".")},
  {lab:"4 · Anticoagulación sugerida",val:sg.t,nivel:sg.lv,nota:sg.n+" Tu elección: "+co[0].toLowerCase()+"."},
  {lab:"4 · Tu anticoagulación",val:cit?"Citrato 18 mmol/L a "+qpbp+" mL/h":anti==="heparina"?"HNF: bolo "+tN(30*pd,0)+" UI y "+tN(10*pd,0)+" UI/h":"Sin anticoagulante",nivel:co[1],
   nota:cit?"Dosis 3 mmol/L de sangre, PREbomba. Calcio aparte, p. ej. tu mezcla de 20 ámp en 250 mL a 15 mL/h ≈ 2.8 mmol/h (calculadora de calcio). Dializante sin calcio.":anti==="heparina"?"Tu hoja: bolo 30–70 UI/kg, 5–10 UI/kg/h prefiltro, TTPa 40–45 s.":"Predilución alta, Qb alto y lavados según protocolo."},
  {lab:"5–6 · Programa en la máquina",val:(cit?"PBP ":"Qr PRE ")+tN(pre,0)+" · Qr POST "+tN(post,0)+" · Qd "+tN(qd,0)+" · UF "+quf+" mL/h",nivel:"ok",
   nota:"Qe = Quf + PRE + POST + Qd = "+tN(R.qe,0)+" mL/h ("+tN(R.dosis,1)+" mL/kg/h). Reparto convectivo 80 % PRE / 20 % POST."},
  {lab:"7 · Fracción de filtración",val:R.ff,u:"%",d:1,nivel:trrcNivFF(R.ff),nota:R.ff>25?"Alta: sube el Qb, pasa POST a Qd o baja la UF.":"Meta ≤ 20–25 %."},
  {lab:"7 · Dosis corregida por predilución",val:R.dosisFD,u:"mL/kg/h",d:1,nivel:R.dosisFD<20?"warn":"ok",nota:"Factor de dilución "+tN(R.fd*100,0)+" %."},
  {lab:"Bolsas",val:bolsa,nivel:cit&&/con calcio/.test(bolsa)?"bad":"ok",nota:"Por nombre: "+marcas+" Con fosfato si la hay: previene la hipofosfatemia. Bolsa con calcio nunca con citrato."},
  {lab:"Primeros controles",val:cit?"iCa postfiltro y del paciente a 1 h y 4 h":anti==="heparina"?"TTPa y plaquetas cada 6 h":"presiones y aspecto del filtro cada hora",nivel:"ok",
   nota:"Después: iCa cada 6–8 h, Ca total cada 24 h (relación total/iónico), electrolitos, P y Mg cada 12 h, gasometría cada 6–8 h. Anota presiones basales."}];
  if(cit){const B=trrcCaBal(Object.assign({},v,{ucat:"mg",uicas:"mmol"}),R);
   out.push({lab:"Citrato: "+tN(citd,2)+" mmol/L de sangre",val:tN(qpbp,0)+" mL/h de solución de "+tN(citc,0)+" mmol/L",nivel:citd<2.5||citd>4.5?"warn":"ok",
    nota:"= "+tN(R.citinf,1)+" mmol/h. PREbomba, nunca después del filtro."});
   out.push({lab:"Ca iónico POSTfiltro esperado (estimado)",val:R.icap,u:"mmol/L",d:2,nivel:R.icap>.4?"warn":"ok",nota:"Con "+tN(citd,2)+" mmol/L de sangre. Meta 0.25–0.35 (tu hoja 0.2–0.4). Gasometría del circuito a la 1.ª hora."});
   out.push({lab:"Calcio: arranca con",val:tN(B.perd,2)+" mmol/h = "+tN(B.perd/Math.max(1,trrcNum(v.cac,186))*1000,0)+" mL/h de tu mezcla",nivel:"ok",
    nota:"Repone la pérdida estimada por el efluente ("+tN(B.caEfl,2)+" mmol/L ultrafiltrable × "+tN(R.qe,0)+" mL/h) y luego se ajusta por el iCa del paciente (meta 1.0–1.2; tu hoja 1.1–1.29)."});}
  else if(anti==="heparina"){const aj=trrcAjusteTTPa(trrcNum(v.ttpa,38),trrcNum(v.hepinf,8)*pd);
   out.push({lab:"Heparina",val:"bolo "+tN(Math.max(0,trrcNum(v.hepbolo,30))*pd,0)+" UI · "+tN(Math.max(0,trrcNum(v.hepinf,8))*pd,0)+" UI/h",nivel:"ok",
    nota:"Prefiltro. Tu hoja: bolo 30–70 UI/kg, 5–10 UI/kg/h, TTPa 40–45 s. Primer TTPa a las 6 h ("+aj.t+")."});}
  else out.push({lab:"Sin anticoagulación",val:"predilución "+tN(pre,0)+" mL/h y FF "+tN(R.ff,1)+" %",nivel:R.ff>20?"warn":"ok",
   nota:"Toda la convección va PRE y nada POST: con FF ≤ 15–20 % el filtro dura más. Qb alto, lavados con solución salina y cambia el filtro sin esperar a que coagule del todo."});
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
function trrcLista(x,f,tit,items,c){pFondo(x);pTit(x,tit);const n=Math.min(items.length,Math.floor(f/14)%(items.length+2));
 items.forEach((s,i)=>{const on=i<n,Y=15+i*15;pPanel(x,4,Y,152,13,on?"#163a2a":"#16283f");pPanel(x,7,Y+2,9,9,on?c:"#2a3a52");if(on)pTxt(x,"✓",11.5,Y+3,PXO,7,{al:"c",ol:false});pTxt(x,s,20,Y+3,on?"#ffffff":"#a8b8c8",7,{max:134})})}
const TRRC_L6=[
 {t:"<b>Antes de conectar</b>: indicación escrita, catéter con punta verificada, peso, BH, Na, K, iCa y Ca total, Mg, P, gasometría, lactato, TTPa, INR y fibrinógeno.",
  dib:(x,f)=>trrcLista(x,f,"ANTES DE CONECTAR",["indicación y consentimiento","punta del catéter verificada","peso previo y actual","laboratorios basales","prescripción en hoja"],TPAL.ok)},
 {t:"<b>Purgado</b>: set del tamaño correcto, bolsas colocadas y rotuladas, cebado con solución salina (sin heparina si hay TIH), sin aire en líneas y prueba automática aprobada.",
  dib:(x,f)=>trrcLista(x,f,"PURGADO",["set y filtro correctos","bolsas rotuladas","cebado sin aire","prueba automática OK","calentador encendido"],TPAL.azul)},
 {t:"<b>Conexión</b>: empieza con Qb de 50–100 mL/min y súbelo en minutos mirando las presiones. En el inestable, ten listo el vasopresor y considera conectar ambas líneas a la vez.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CONEXIÓN",TPAL.txt);const qb=Math.min(150,50+Math.floor(f/4)*10);pB(x,12,24,136,14,"#0e1c2c","#2b4a6b");
   pB(x,12,24,Math.round(136*qb/150),14,TPAL.rojo);pTxt(x,"Qb "+qb+" mL/min",48,27,TPAL.txt,8);
   pTxt(x,"sube despacio, mira acceso y retorno",10,48,TPAL.dim,7);pTxt(x,"vasopresor listo",40,62,TPAL.warn,7)}},
 {t:"<b>Primera hora</b>: anota las presiones basales (acceso, retorno, TMP, caída), mide iCa postfiltro y del paciente si usas citrato, y revisa temperatura y balance.",
  dib:(x,f)=>trrcLista(x,f,"PRIMERA HORA",["presiones basales anotadas","iCa postfiltro y sistémico","temperatura y calentador","balance horario"],TPAL.amar)},
 {t:"<b>Cada turno</b>: balance horario, horas efectivas, tendencia de presiones, laboratorios, dosis de antibióticos y estado del catéter. Lo que no se anota no se entrega.",
  dib:(x,f)=>trrcLista(x,f,"CADA TURNO",["balance y UF neta","horas efectivas","tendencia de presiones","laboratorios","antibióticos ajustados"],TPAL.morado)},
 {t:"<b>Cambio de set</b>: a las 72 h como máximo (límite habitual del fabricante) o antes si se coagula. Si el circuito no está coagulado, devuelve la sangre al paciente.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CAMBIO DE SET",TPAL.txt);const h=Math.floor(f*1.2)%80;pB(x,12,30,136,14,"#0e1c2c","#2b4a6b");
   pB(x,12,30,Math.round(136*Math.min(72,h)/72),14,h>=72?TPAL.bad:h>48?TPAL.warn:TPAL.ok);pTxt(x,Math.min(72,h)+" h",66,33,TPAL.txt,8);
   pTxt(x,"máximo 72 h · devuelve la sangre",12,54,TPAL.dim,7)}}];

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
function trrcFibra(x,X,Y,W,H){pB(x,X,Y,W,H,"#132b40","#2b4a6b");for(let i=0;i<5;i++)pB(x,X+3+i*((W-6)/5),Y+2,2,H-4,"#c42a2c")}
const TRRC_L1=[
 {t:"<b>Difusión</b>: el dializante corre a contracorriente y los solutos pequeños (urea, K) pasan por gradiente. Depura poco las moléculas medianas.",
  dib:(x,f)=>{pFondo(x);pTit(x,"DIFUSIÓN",TPAL.txt);trrcFibra(x,20,20,120,36);
   for(let i=0;i<6;i++){const p=(f*1.5+i*14)%120;pB(x,24+p,24,2,2,"#f5d33a")}
   for(let i=0;i<5;i++){const p=(f*1.2+i*20)%120;pB(x,140-p,50,2,2,"#3cbf5a")}
   trrcFlecha(x,20,62,140,TPAL.verde);pTxt(x,"dializante ←",22,66,TPAL.verde,7);pTxt(x,"urea, K, pequeños →",24,12,TPAL.amar,7)}},
 {t:"<b>Convección</b>: el agua de plasma es arrastrada a través del poro y se lleva consigo los solutos (arrastre de solvente). Alcanza moléculas medianas como la mioglobina.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CONVECCIÓN",TPAL.txt);trrcFibra(x,20,20,120,36);
   for(let i=0;i<7;i++){const p=(f*2+i*18)%110,yy=24+((i*7)%24);pB(x,24+p,yy,3,3,"#9fe8ff")}
   for(let i=0;i<4;i++)trrcFlecha(x,40+i*26,58,40+i*26,TPAL.morado),pB(x,38+i*26,56,5,2,TPAL.morado);
   pTxt(x,"agua + solutos ↓",46,62,"#9fe8ff",7);pTxt(x,"mioglobina, citocinas",30,12,"#9fe8ff",7)}},
 {t:"<b>Adsorción</b>: algunas membranas pegan moléculas a su superficie. Baja citocinas y endotoxina, pero se satura y <b>no ha bajado la mortalidad</b>.",
  dib:(x,f)=>{pFondo(x);pTit(x,"ADSORCIÓN",TPAL.txt);trrcFibra(x,20,20,120,36);
   for(let i=0;i<10;i++){const sat=Math.min(1,f/40),yy=22+((i*11)%30);pB(x,24+((i*13)%110),yy,3,3,sat>i/10?"#f08a24":"#6f8aa3")}
   pTxt(x,"se satura ≈ 24–48 h",34,62,TPAL.naranja,7);pTxt(x,"evidencia limitada",40,72,TPAL.warn,7)}},
 {t:"En la práctica se mezclan: CVVHD difunde, CVVH convecta, CVVHDF hace las dos. La <b>dosis entregada</b> no cambia mucho entre ellas: 20–25 mL/kg/h.",
  dib:(x,f)=>{const m=["CVVHD","CVVH","CVVHDF","SCUF"],c=[TPAL.verde,TPAL.morado,TPAL.azul,TPAL.gris];
   pTxt(x,"MODALIDADES",4,3,TPAL.txt,8);m.forEach((s,i)=>{const on=Math.floor(f/14)%4===i;pB(x,10,18+i*18,140,14,on?"#17283a":"#0e1c2c",c[i]);
    pTxt(x,s,14,21+i*18,c[i],8);pTxt(x,["difusión","convección","difusión + convección","solo líquido"][i],58,22+i*18,TPAL.dim,7)})}}];
const TRRC_L2=[
 {t:"<b>Postdilución</b>: la reposición entra después del filtro. Toda la depuración trabaja con sangre sin diluir: máxima eficiencia por litro.",
  dib:(x,f)=>{pFondo(x);pTit(x,"POSTDILUCIÓN",TPAL.txt);trrcFibra(x,30,24,70,34);
   trrcFlecha(x,10,40,28,TPAL.rojo);pTxt(x,"Qb",12,30,TPAL.rojo,7);
   trrcFlecha(x,102,40,140,TPAL.azul);pB(x,118,30,3,8,TPAL.morado);trrcFlecha(x,120,34,120,TPAL.morado);
   pTxt(x,"Qr POST",112,20,TPAL.morado,7);pTxt(x,"hematocrito postfiltro ↑↑",22,66,TPAL.warn,7);
   const hc=Math.min(1,(f%60)/60);pB(x,92,24,8,34,hc>.5?"#7a1418":"#9e1f22")}},
 {t:"<b>Predilución</b>: la reposición (o el citrato) entra antes del filtro. Baja el hematocrito dentro de las fibras y protege el circuito.",
  dib:(x,f)=>{pFondo(x);pTit(x,"PREDILUCIÓN",TPAL.txt);trrcFibra(x,30,24,70,34);
   trrcFlecha(x,10,40,28,TPAL.rojo);pB(x,18,30,3,8,TPAL.blanco);trrcFlecha(x,20,34,20,TPAL.blanco);
   pTxt(x,"Qr PRE",8,20,TPAL.blanco,7);trrcFlecha(x,102,40,140,TPAL.azul);
   pB(x,92,24,8,34,"#c42a2c");pTxt(x,"filtro más contento",34,66,TPAL.ok,7)}},
 {t:"El precio es la <b>dilución</b>: los solutos entran más diluidos, así que la misma dosis depura menos. Factor de dilución = Qp / (Qp + Qr pre).",
  dib:(x,f)=>{pFondo(x);pTit(x,"FACTOR DE DILUCIÓN",TPAL.txt);
   const ej=[["Qr pre 0","100 %"],["Qr pre 1000","89 %"],["Qr pre 1500","85 %"],["Qr pre 2500","78 %"]];
   ej.forEach((e,i)=>{const on=Math.floor(f/16)%4===i;pB(x,10,18+i*17,140,13,on?"#17283a":"#0e1c2c",on?TPAL.amar:"#2b4a6b");
    pTxt(x,e[0],14,21+i*17,TPAL.txt,8);pTxt(x,e[1],118,21+i*17,on?TPAL.amar:TPAL.dim,8)});
   pTxt(x,"ejemplo: Qb 200, Hto 30",26,88,TPAL.dim,7)}},
 {t:"Regla práctica: reparte <b>80 % pre y 20 % post</b>. Algo de reposición postfiltro mantiene flujo en la cámara venosa y evita coágulos en la interfaz aire-sangre.",
  dib:(x,f)=>{pFondo(x);pTit(x,"REPARTO SUGERIDO",TPAL.txt);pB(x,16,30,100,16,"#0e1c2c",TPAL.blanco);pB(x,16,30,80,16,TPAL.blanco);
   pTxt(x,"80 % PRE",22,34,"#17283a",8);pB(x,120,30,24,16,TPAL.morado);pTxt(x,"20 %",124,34,"#17283a",8);
   pB(x,60,56,40,26,"#17283a","#2b4a6b");pB(x,62,66,36,14,TPAL.azul);
   const b=(f/6)%10;pB(x,76,58+b,3,3,"#bcd8f0");pTxt(x,"cámara venosa",48,86,TPAL.dim,7)}}];
const TRRC_L3=[
 {t:"La <b>fracción de filtración</b> es qué parte del agua de plasma sacas dentro del filtro: FF = ultrafiltración total / (Qp + Qr pre).",
  dib:(x,f)=>{pFondo(x);pTit(x,"FRACCIÓN DE FILTRACIÓN",TPAL.txt);trrcFibra(x,24,24,100,34);
   pTxt(x,"Qp = Qb × 60 × (1 − Hto)",20,66,TPAL.dim,7);
   for(let i=0;i<5;i++){const p=(f*2+i*22)%96;pB(x,26+p,26,3,3,"#9fe8ff")}
   trrcFlecha(x,70,62,70,TPAL.amar);pTxt(x,"efluente",56,74,TPAL.amar,7)}},
 {t:"Al quitar agua, la sangre se concentra. Con FF arriba de 25 % el hematocrito postfiltro llega a 40–50 % y las fibras empiezan a coagularse.",
  dib:(x,f)=>{const ff=[15,20,25,30][Math.floor(f/18)%4];pTxt(x,"FF "+ff+" %",4,3,ff>25?TPAL.bad:ff>20?TPAL.warn:TPAL.ok,9);
   trrcFibra(x,24,22,100,36);pB(x,112,22,12,36,ff>25?"#5a0d12":ff>20?"#7a1418":"#c42a2c");
   pTxt(x,"Hto post ≈ "+Math.round(30/(1-ff/100))+" %",60,64,ff>25?TPAL.bad:TPAL.txt,8);
   if(ff>25){pTxt(x,"coágulos",26,64,TPAL.bad,8);for(let i=0;i<4;i++)pB(x,30+i*22,26+((i*9)%24),4,4,"#4a1118")}}},
 {t:"Para bajar la FF: sube el Qb, pasa reposición a predilución o baja la extracción. Subir solo la reposición postfiltro es lo que más coagula.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CÓMO BAJAR LA FF",TPAL.txt);
   const op=[["↑ Qb",TPAL.ok],["→ reposición PRE",TPAL.ok],["↓ extracción neta",TPAL.ok],["↑ Qr POST",TPAL.bad]];
   op.forEach((o,i)=>{const on=Math.floor(f/15)%4===i;pB(x,10,18+i*18,140,14,on?"#17283a":"#0e1c2c",o[1]);pTxt(x,o[0],16,21+i*18,o[1],8)})}},
 {t:"Guía rápida: con predilución alta, Qb ≥ 6 veces el flujo de reposición. En CVVHD, Qb ≥ 2.5 veces el Qd para que el efluente se sature.",
  dib:(x,f)=>{pFondo(x);pTit(x,"RELACIONES",TPAL.txt);pB(x,12,22,136,24,"#0e1c2c",TPAL.morado);
   pTxt(x,"Qb ≥ 6 × Qr (predilución)",18,30,TPAL.morado,8);pB(x,12,52,136,24,"#0e1c2c",TPAL.verde);
   pTxt(x,"Qb ≥ 2.5 × Qd (CVVHD)",18,60,TPAL.verde,8);
   const b=Math.floor(f/10)%2;pTxt(x,b?"revisa la FF en cada cambio":"",22,84,TPAL.dim,7)}}];
const TRRC_L4=[
 {t:"El citrato entra <b>antes del filtro</b> y quela el calcio iónico del circuito. Sin calcio libre no hay coagulación: la anticoagulación se queda en el circuito.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CITRATO PREFILTRO",TPAL.txt);trrcFibra(x,30,26,90,32);
   pB(x,14,34,4,10,TPAL.blanco);trrcFlecha(x,18,39,28,TPAL.blanco);
   for(let i=0;i<6;i++){const p=(f*2+i*18)%86;pB(x,32+p,30+((i*7)%20),3,3,i%2?"#f4f4f4":"#9fe8ff")}
   pTxt(x,"Ca²⁺ + citrato → complejo",24,66,"#9fe8ff",7)}},
 {t:"Meta en el circuito: <b>Ca iónico postfiltro 0.25–0.35 mmol/L</b> (hasta 0.40 si hay riesgo de acumulación). Arriba de 0.50 sube la dosis; abajo de 0.25, bájala.",
  dib:(x,f)=>{pFondo(x);pTit(x,"Ca POSTFILTRO",TPAL.txt);pB(x,16,30,128,12,"#0e1c2c","#2b4a6b");
   pB(x,16+Math.round(128*.25/1.2),30,Math.round(128*.15/1.2),12,TPAL.ok);
   const v=.1+((f/30)%1)*.9,px0=16+Math.round(128*v/1.2);pB(x,px0,26,2,20,TPAL.amar);
   pTxt(x,tN(v,2)+" mmol/L",Math.max(4,Math.min(110,px0-14)),50,v>=.25&&v<=.4?TPAL.ok:TPAL.warn,8);
   pTxt(x,"0",16,20,TPAL.dim,7,{al:"c"});pTxt(x,"1.2",144,20,TPAL.dim,7,{al:"c"});pTxt(x,"zona verde 0.25–0.35",28,72,TPAL.ok,7)}},
 {t:"A la salida se repone calcio por una vena aparte. Meta en el paciente: <b>1.0–1.3 mmol/L</b>. El citrato que vuelve se metaboliza en hígado, músculo y riñón a bicarbonato.",
  dib:(x,f)=>{pFondo(x);pTit(x,"REPOSICIÓN Y METABOLISMO",TPAL.txt);trrcFibra(x,20,22,70,28);
   trrcFlecha(x,92,36,132,TPAL.azul);pB(x,110,24,4,10,"#f4f4f4");trrcFlecha(x,112,30,112,"#f4f4f4");
   pTxt(x,"Ca²⁺",104,16,"#f4f4f4",7);pB(x,118,56,30,24,"#17283a","#2b4a6b");pTxt(x,"Krebs",122,64,TPAL.ok,7);
   const b=Math.floor(f/12)%3;pTxt(x,"1 citrato → 3 HCO₃"+(b?"":" →"),20,60,TPAL.ok,8);
   pTxt(x,"hígado, músculo, riñón",20,72,TPAL.dim,7)}},
 {t:"<b>Acumulación</b> (no se metaboliza): Ca total/iónico ≥ 2.5, hipocalcemia y acidosis. <b>Sobrecarga</b> (sí se metaboliza): alcalosis por la carga de sodio.",
  dib:(x,f)=>{const ac=Math.floor(f/24)%2;pTxt(x,ac?"ACUMULACIÓN":"SOBRECARGA",4,3,ac?TPAL.bad:TPAL.warn,9);
   pB(x,10,20,140,30,"#0e1c2c",ac?TPAL.bad:TPAL.warn);
   pTxt(x,ac?"Ca total/iónico ≥ 2.5":"HCO₃ ↑  pH ↑",16,26,ac?TPAL.bad:TPAL.warn,8);
   pTxt(x,ac?"iCa ↓ · acidosis · lactato ↑":"carga de sodio · SID ↑",16,38,TPAL.txt,7);
   pB(x,10,56,140,30,"#0e1c2c","#2b4a6b");
   pTxt(x,ac?"↓ Qb · ↑ efluente (Qd)":"↑ efluente · ↓ bicarbonato",16,62,TPAL.ok,8);
   pTxt(x,ac?"si persiste: suspende el citrato":"o bolsa con menos álcali",16,74,TPAL.dim,7)}}];
const TRRC_L5=[
 {t:"Cuatro presiones medidas: <b>acceso</b> (negativa), <b>prefiltro</b>, <b>efluente</b> y <b>retorno</b>. TMP y caída de presión se calculan a partir de ellas.",
  dib:(x,f)=>{pFondo(x);pTit(x,"PRESIONES DEL CIRCUITO",TPAL.txt);
   pB(x,18,30,20,34,"#132b40","#2b4a6b");trrcFibra(x,62,30,36,34);
   trrcFlecha(x,14,46,16,TPAL.rojo);pTxt(x,"acceso −50 a −150",8,70,"#ffb3b3",7);
   pTxt(x,"pre +100 a +250",46,20,"#ffb3b3",7);pTxt(x,"retorno +50 a +150",96,70,"#a8d0ff",7);
   const b=Math.floor(f/12)%4;[[30,28],[60,24],[100,24],[120,56]].forEach((p,i)=>pB(x,p[0],p[1],4,4,b===i?TPAL.amar:"#2b4a6b"))}},
 {t:"<b>TMP</b> = (prefiltro + retorno)/2 − efluente. Sube despacio cuando los poros se tapan (clogging) y de golpe si algo obstruye la salida.",
  dib:(x,f)=>{pFondo(x);pTit(x,"TMP",TPAL.txt);pB(x,12,20,136,46,"#0e1c2c","#2b4a6b");
   let py=60;x.strokeStyle=TPAL.amar;x.lineWidth=1;x.beginPath();x.moveTo(14,60);
   for(let i=0;i<130;i++){py=60-i*.22-(i>90?(i-90)*.9:0);x.lineTo(14+i,Math.max(22,py))}x.stroke();
   pTxt(x,"clogging lento",20,26,TPAL.amar,7);pTxt(x,"obstrucción",104,24,TPAL.bad,7);
   pTxt(x,"alarma si sube y sube",34,70,TPAL.dim,7)}},
 {t:"<b>Caída de presión</b> = prefiltro − retorno. Sube cuando las fibras se coagulan: el circuito está a punto de perderse aunque la TMP no haya volado.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CAÍDA DE PRESIÓN",TPAL.txt);trrcFibra(x,34,24,80,36);
   const n=Math.floor(f/14)%5;for(let i=0;i<n;i++)pB(x,37+i*16,26,3,32,"#4a1118");
   pTxt(x,"fibras coaguladas: "+n+"/5",34,66,n>2?TPAL.bad:TPAL.warn,8);
   pTxt(x,"ΔP ≈ "+(60+n*45)+" mmHg",40,76,n>2?TPAL.bad:TPAL.txt,8)}},
 {t:"Alarma de <b>acceso</b> muy negativo: catéter acodado, pegado a la pared o hipovolemia. Primero revisa al paciente y el catéter; bajar el Qb es un parche.",
  dib:(x,f)=>{pTxt(x,"ALARMA DE ACCESO",4,3,TPAL.bad,9);
   const b=Math.floor(f/10)%2;pB(x,10,16,140,14,b?"#7a1420":"#3a1018",TPAL.bad);pTxt(x,"PRESIÓN DE ACCESO",28,19,b?"#ffd2d2":"#ff8d8d",8);
   pB(x,100,40,30,40,"#1d3550","#2b4a6b");x.strokeStyle=TPAL.rojo;x.lineWidth=2;x.beginPath();x.moveTo(100,54);
   x.lineTo(70,54);x.lineTo(64,62);x.lineTo(40,62);x.stroke();pB(x,62,58,8,8,"#4a1118");
   pTxt(x,"acodado",44,70,TPAL.bad,7);pTxt(x,"revisa catéter y volemia",26,84,TPAL.dim,7)}},
 {t:"Antes de culpar a la máquina: acceso, posición del paciente, FF, anticoagulación y tiempo del filtro. La <b>tendencia</b> de las presiones avisa horas antes.",
  dib:(x,f)=>{pFondo(x);pTit(x,"ORDEN DE REVISIÓN",TPAL.txt);
   ["1 acceso y posición","2 fracción de filtración","3 anticoagulación","4 edad del filtro"].forEach((s,i)=>{
    const on=Math.floor(f/14)%4===i;pB(x,10,18+i*18,140,14,on?"#17283a":"#0e1c2c",on?TPAL.amar:"#2b4a6b");
    pTxt(x,s,16,21+i*18,on?TPAL.amar:TPAL.txt,8)})}}];
const TRRC_L0=[
 {t:"<b>Indicaciones renales</b>: hiperpotasemia o acidosis que no ceden, sobrecarga de volumen refractaria a diuréticos y uremia sintomática.",
  dib:(x,f)=>{pFondo(x);pTit(x,"INDICACIONES RENALES",TPAL.txt);
   ["K⁺ alto refractario","acidosis grave","sobrecarga refractaria","uremia sintomática"].forEach((s,i)=>{
    const on=Math.floor(f/14)%4===i;pB(x,10,18+i*18,140,14,on?"#17283a":"#0e1c2c",on?TPAL.ok:"#2b4a6b");pTxt(x,s,16,21+i*18,on?TPAL.ok:TPAL.txt,8)})}},
 {t:"<b>No renales</b>: hiperamonemia, hipertermia, rabdomiólisis, intoxicaciones dializables, acidosis láctica por metformina y lisis tumoral. La hemoadsorción en sepsis: evidencia limitada.",
  dib:(x,f)=>{pFondo(x);pTit(x,"NO RENALES",TPAL.txt);
   const L=["amonio","hipertermia","rabdomiólisis","intoxicación","metformina","lisis tumoral"];
   L.forEach((s,i)=>{const on=Math.floor(f/10)%6===i;pB(x,8+(i%2)*74,18+Math.floor(i/2)*20,68,16,on?"#17283a":"#0e1c2c",on?TPAL.naranja:"#2b4a6b");
    pTxt(x,s,12+(i%2)*74,22+Math.floor(i/2)*20,on?TPAL.naranja:TPAL.txt,8)});
   pTxt(x,"sepsis: la adsorción no baja",80,78,TPAL.warn,5,{al:"c"});pTxt(x,"la mortalidad",80,85,TPAL.warn,5,{al:"c"})}},
 {t:"<b>Cuándo iniciar</b>: STARRT-AKI no encontró ventaja en empezar acelerado y hubo más dependencia de diálisis a 90 días. Sin urgencia, se puede esperar y vigilar.",
  dib:(x,f)=>{pFondo(x);pTit(x,"MOMENTO DE INICIO",TPAL.txt);
   pB(x,10,20,64,30,"#0e1c2c",TPAL.warn);pTxt(x,"acelerado",14,26,TPAL.warn,8);pTxt(x,"más dependencia",14,38,TPAL.dim,7);
   pB(x,86,20,64,30,"#0e1c2c",TPAL.ok);pTxt(x,"estándar",90,26,TPAL.ok,8);pTxt(x,"igual mortalidad",90,38,TPAL.dim,7);
   const b=Math.floor(f/14)%2;pTxt(x,b?"pero no lo pospongas de más":"AKIKI 2: esperar aún más dañó",10,62,TPAL.bad,8);
   pTxt(x,"urea muy alta u oliguria >72 h:",80,74,TPAL.txt,5,{al:"c"});pTxt(x,"inicia",80,82,TPAL.ok,7,{al:"c"})}},
 {t:"<b>Destete</b>: diuresis espontánea > 400–500 mL/día (mucho más si lleva furosemida) y hemodinamia estable. La prueba de estrés con furosemida ayuda a decidir.",
  dib:(x,f)=>{pFondo(x);pTit(x,"DESTETE",TPAL.txt);pB(x,16,24,120,20,"#0e1c2c",TPAL.ok);
   const v=Math.round(((f/30)%1)*900);pB(x,16,24,Math.round(120*Math.min(1,v/900)),20,v>450?"#16402a":"#3a1018");
   pTxt(x,v+" mL/24 h",48,30,v>450?TPAL.ok:TPAL.bad,8);pTxt(x,"umbral 400–500 sin diurético",80,50,"#a8c4dc",5,{al:"c"});
   pTxt(x,"furosemida: <200 mL en 2 h = malo",80,66,TPAL.warn,5,{al:"c"});pTxt(x,"al suspender, recalcula antibióticos",80,80,TPAL.txt,5,{al:"c"})}}];

/* ---------- 5. CASOS ---------- */
/* Casos en los que la TRRC aún no empieza (sinRx:true): el monitor no enseña dosis, FF ni vida del filtro de una prescripción
   que nadie ha elegido; aparecen cuando una decisión fija los flujos (no adelanta el resultado). */
const TRRC_RX=["mod","qb","qd","qpre","qpost","quf","horas"];
const trrcFirma=st=>TRRC_RX.map(k=>st[k]).join("|");
function trrcOcultaRx(casos){casos.forEach(c=>{if(!c.sinRx||typeof c.st!=="object")return;c.st._rx=false;
 Object.values(c.nodos).forEach(n=>{if(!Array.isArray(n.op))return;n.op.forEach(o=>{const ef0=o.ef;o.ef=st=>{const a=trrcFirma(st);if(ef0)ef0(st);if(trrcFirma(st)!==a)st._rx=true}})})})}
function trrcMon(st){if(st._rx===false)return [["TRRC","sin iniciar: elige la prescripción","warn"]];const R=trrcCalc(st);return [["Dosis",tN(R.dosis,1)+" mL/kg/h",trrcNivDosis(R.dosis)],["FF",tN(R.ff,0)+" %",trrcNivFF(R.ff)],
 ["TMP",R.tmp+" mmHg",R.tmp>350?"bad":R.tmp>250?"warn":"ok"],["ΔP filtro",R.dpf+" mmHg",R.dpf>250?"bad":R.dpf>150?"warn":"ok"],
 ["Acceso",R.pacc+" mmHg",R.pacc<-200?"bad":"ok"],["Retorno",R.pret+" mmHg",R.pret>250?"bad":"ok"],
 ["UF neta",tN(R.nuf,2)+" mL/kg/h",R.nuf>1.75?"bad":R.nuf>1.3?"warn":"ok"],["Filtro",R.vida+" h previstas",R.vida<12?"bad":R.vida<24?"warn":"ok"]]}
const trrcBase=(o)=>Object.assign({peso:70,hto:30,mod:"cvvhdf",anti:"citrato",qb:130,qd:500,qpre:0,qpost:150,quf:100,aporte:120,diur:5,
 citd:3,citc:18,ca:60,cac:39.5,met:"normal",sup:1.5,kuf:45,coag:0,acc:"bien"},o||{});
const TRRC_CASOS=[
{id:"trrc_c1",titulo:"TMP que sube y filtro que se va",
 intro:'Varón de 62 años, choque séptico, CVVHDF con citrato desde hace 20 h. Enfermería avisa que la TMP subió de 90 a 310 mmHg en dos horas.',
 st:trrcBase({coag:75,qpost:500,qpre:0,qb:120}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Qué haces primero?",canvas:(x,st)=>trrcVivo(x,st),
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
  op:[{t:"Caliento el circuito y uso manta sin parar la TRRC",pts:2,sig:"fin",ef:st=>{},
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
 nodos:{n1:{t:"¿Qué haces?",canvas:(x,st)=>trrcVivo(x,st),
  op:[{t:"Pauso la UF o la bajo a ≤ 1 mL/kg/h y reviso precarga",pts:2,sig:"n2",ef:st=>{st.quf=70},
    fb:"Correcto. 250 mL/h en 70 kg son 3.6 mL/kg/h: muy por arriba de lo tolerable."},
   {t:"Mantengo la extracción programada y subo la noradrenalina",pts:0,sig:"n2",ef:st=>{st.quf=250},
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
{id:"trrc_c8",sinRx:true,titulo:"Hiponatremia crónica en TRRC",
 intro:'Mujer de 58 años, 60 kg, Na 110 mmol/L de varias semanas, desnutrida, LRA oligúrica y sobrecarga. Se indica TRRC. Bolsa estándar: Na 140.',
 st:trrcBase({peso:60,qd:500,qpost:200,qb:110}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Cómo evitas la sobrecorrección?",
  op:[{t:"Bajo el Na de la bolsa con glucosada 5 %; Na c/4–6 h",pts:2,sig:"n2",ef:st=>{},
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
 nodos:{n1:{t:"¿Primer movimiento?",canvas:(x,st)=>trrcVivo(x,st),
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
{id:"trrc_c11",sinRx:true,titulo:"Hiperamonemia",
 intro:'Mujer de 24 años, 55 kg, falla hepática aguda, amonio 190 µmol/L, encefalopatía grado III con edema cerebral en la tomografía.',
 st:trrcBase({peso:55,mod:"cvvhd",qd:2000,qpost:0,anti:"ninguna"}),inicio:"n1",monitor:trrcMon,
 nodos:{n1:{t:"¿Qué modalidad y qué dosis?",
  op:[{t:"Continua a dosis alta (≥ 40 mL/kg/h) midiendo amonio",pts:2,sig:"n2",ef:st=>{st.qd=2600},
    fb:"Correcto. La depuración de amonio sigue al flujo del efluente (Slack 2014: 35 vs 90 mL/kg/h); la continua evita cambios osmóticos bruscos."},
   {t:"Hemodiálisis intermitente de alta eficiencia de inmediato",pts:0,sig:"n2",ef:st=>{},
    fb:"Con edema cerebral, la HD intermitente empeora el desequilibrio osmótico y la presión intracraneal."},
   {t:"Continua a la dosis estándar de 25 mL/kg/h",pts:1,sig:"n2",ef:st=>{st.qd=1375},
    fb:"Mejor que nada, pero suele quedarse corta para bajar amonio con rapidez."}]},
  n2:{t:"¿Anticoagulación en esta paciente?",
  op:[{t:"Sin anticoagulante, o citrato con vigilancia estrecha",pts:2,sig:"fin",ef:st=>{},
    fb:"Las dos son defendibles: con coagulopatía grave, sin anticoagulación; con citrato, monitoreo intensivo de la relación de calcio."},
   {t:"Heparina no fraccionada a dosis plena por todo el circuito",pts:0,sig:"fin",ef:st=>{st.anti="heparina"},
    fb:"Riesgo de sangrado alto en falla hepática aguda y sin ventaja sobre el citrato."},
   {t:"Citrato a 4.5 mmol/L para asegurar la vida del filtro",pts:0,sig:"fin",ef:st=>{st.citd=4.5},
    fb:"Más carga de citrato es justo lo que no quieres con el metabolismo hepático comprometido."}]}},
 fin:st=>{const R=trrcCalc(st);return "Dosis "+tN(R.dosis,1)+" mL/kg/h. Baja el amonio sin cambios osmóticos bruscos; mantén el Na en 145–150 con la bolsa si hay edema cerebral."},
 ref:"Gupta, CJASN 2016;11:1872 · Slack, Liver Int 2014;34:42 · Manual de TRRC (hiperamonemia, 2021) · Delphi citrato, Crit Care 2026"},
{id:"trrc_c12",sinRx:true,titulo:"Acidosis láctica por metformina",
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
  op:[{t:"Riesgo alto de acumularlo: otra estrategia por ahora",pts:2,sig:"fin",ef:st=>{st.anti="ninguna"},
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
 nodos:{n1:{t:"El efluente sale en ≈ 90 mL/kg/h. ¿Qué haces?",canvas:(x,st)=>trrcVivo(x,st),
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

trrcOcultaRx(TRRC_CASOS);

/* ---------- registro ---------- */
/* ---------- 📐 TODAS LAS FÓRMULAS DEL TALLER (ecuación, unidades y ejemplo numérico) ---------- */
const TRRC_FORM={titulo:"📐 Fórmulas de TRRC",
 intro:'Todas las ecuaciones que usa este taller, con sus <b>unidades</b> y un <b>ejemplo numérico</b> (paciente de 70 kg, Hto 30 %, Qb 150 mL/min, PBP de citrato 18 mmol/L a 1500 mL/h, Qd 500, POST 100, UF 100 mL/h). Toca una fila para fijarla.',
 cols:["Qué","Ecuación","Unidades","Ejemplo"],
 filas:[
 ["Agua de plasma (Qp)","Qp = Qb × 60 × (1 − Hto)","mL/h; Qb en mL/min; Hto en fracción","150 × 60 × 0.70 = <b>6300 mL/h</b>"],
 ["Efluente total (Qe)","Qe = Quf + PBP + Qr<sub>pre</sub> + Qr<sub>post</sub> + Qd<br><small>SCUF: solo Quf · CVVHD: Qd + Quf · CVVH: sin Qd</small>","mL/h","100 + 1500 + 0 + 100 + 500 = <b>2200 mL/h</b>"],
 ["Dosis del efluente","Dosis = Qe / peso","mL/kg/h","2200 / 70 = <b>31.4 mL/kg/h</b> (meta entregada 20–25; prescribe 25–30)"],
 ["Factor de dilución (FD)","FD = Qp / (Qp + PRE), con PRE = PBP + Qr<sub>pre</sub>","fracción","6300 / (6300 + 1500) = <b>0.81</b>"],
 ["Dosis corregida por predilución","Dosis<sub>FD</sub> = FD × Qe / peso","mL/kg/h","0.81 × 31.4 = <b>25.4 mL/kg/h</b>"],
 ["Fracción de filtración, PREdilución","FF = (Quf + PRE + Qr<sub>post</sub>) / (Qp + PRE)","%","(100 + 1500 + 100) / 7800 = <b>21.8 %</b>"],
 ["Fracción de filtración, POSTdilución","FF = (Quf + Qr<sub>post</sub>) / Qp <small>(sin nada PRE)</small>","%","Si esos 1500 fueran POST: 1700 / 6300 = <b>27 %</b> → hemoconcentra"],
 ["Qr máximo sugerido","Qr<sub>máx</sub> ≈ 0.25 × Qp","mL/h","0.25 × 6300 = <b>1575 mL/h</b>"],
 ["UF neta","UF neta = Quf / peso","mL/kg/h","100 / 70 = <b>1.43 mL/kg/h</b> (RENAL: &gt; 1.75 peor desenlace)"],
 ["Balance horario","Balance = aporte − diuresis − drenajes − insensibles (0.5 mL/kg/h) − Quf","mL/h","120 − 10 − 0 − 35 − 100 = <b>−25 mL/h</b>"],
 ["FUL/BUN (dosis entregada real)","FUL/BUN = urea del efluente / urea plasmática","fracción (≈ 1 al inicio)","0.95 → la dosis real es el 95 % de la calculada; &lt; 0.8 = filtro agotado"],
 ["Dosis entregada","Entregada ≈ prescrita × (horas efectivas/24) × FUL/BUN × FD","mL/kg/h","31.4 × (20/24) × 0.95 × 0.81 = <b>20.1 mL/kg/h</b> (meta ≥ 80 % de lo prescrito)"],
 ["Citrato administrado","Citrato = Q<sub>PBP</sub> × [citrato] / 1000","mmol/h","1500 × 18 / 1000 = <b>27 mmol/h</b>"],
 ["Dosis de citrato en la sangre","Dosis = mmol/h ÷ (Qb × 60 / 1000) = Q<sub>PBP</sub> × [citrato] / (Qb × 60)","mmol/L de sangre","27 ÷ 9 = <b>3 mmol/L</b> (meta 3–4)"],
 ["PBP para una dosis meta","Q<sub>PBP</sub> = meta × Qb × 60 / [citrato]","mL/h","3 × 150 × 60 / 18 = <b>1500 mL/h</b>"],
 ["Ca iónico POSTfiltro (estimado)","Interpolación de la curva dosis-respuesta: 2 → 0.45; 2.5 → 0.36; <b>3 → 0.30</b>; 3.5 → 0.26; 4 → 0.22 mmol/L, escalada por el iCa del paciente / 1.15","mmol/L","3 mmol/L de sangre → <b>≈ 0.30 mmol/L</b> (1.2 mg/dL). ESTIMACIÓN: mide la gasometría del circuito"],
 ["Ca de tu mezcla","[Ca] = ámpulas × mL × 0.2325 (gluconato 10 %) / volumen final<br><small>cloruro 10 % = 0.68 mmol/mL</small>","mmol/mL","20 × 10 × 0.2325 / 250 = <b>0.186 mmol/mL</b> = 186 mmol/L"],
 ["Calcio infundido","Ca = velocidad × [Ca de la mezcla] / 1000; × 40.08 = mg/h","mmol/h","15 × 186 / 1000 = <b>2.8 mmol/h</b> (112 mg/h)"],
 ["Pérdida de calcio por el efluente","Pérdida = Ca total × FD × f<sub>UF</sub> × Qe / 1000<br><small>f<sub>UF</sub> ≈ 0.70 con citrato, 0.55 sin él</small>","mmol/h","2.10 × 0.81 × 0.70 × 2200 / 1000 = <b>2.6 mmol/h</b>"],
 ["Balance de calcio y tendencia","Neto = infusión + bolsas − pérdida; ΔCa<sub>total</sub> = neto × horas / LEC, con LEC ≈ 0.20 × peso; ΔiCa ≈ 0.5 × ΔCa<sub>total</sub>","mmol/h y mmol/L","(2.8 − 2.6) × 6 / 14 = +0.09 mmol/L de Ca total → <b>iCa ≈ +0.04 en 6 h</b>: se mantiene"],
 ["Infusión para la meta de iCa","Extra = (meta − iCa) × LEC / 0.5 / horas","mmol/h","(1.10 − 0.95) × 14 / 0.5 / 6 = <b>+0.7 mmol/h</b> (≈ +4 mL/h de la mezcla de 186)"],
 ["Relación Ca total / iónico","R = Ca total / Ca iónico, ambos en las MISMAS unidades","adimensional","2.10 / 1.05 = 2.0 (normal). <b>≥ 2.5 = acumulación de citrato</b>"],
 ["Conversiones de calcio","Ca total: mg/dL × 0.2495 = mmol/L · Ca iónico: mmol/L × 4.008 = mg/dL · 1 mmol = 2 mEq","—","8.4 mg/dL = <b>2.10 mmol/L</b>; 1.15 mmol/L = <b>4.6 mg/dL</b>"],
 ["Heparina","mL/h = tasa (UI/kg/h) × peso / dilución (UI/mL); bolo (UI) = UI/kg × peso","mL/h y UI","8 × 70 / 100 = <b>5.6 mL/h</b>; bolo 30 × 70 = 2100 UI. TTPa 40–45 s: ±100 UI/h"],
 ["Sodio de una bolsa modificada","[Na] = (Na<sub>base</sub> × V<sub>base</sub> + mmol de NaCl añadido) / volumen final","mmol/L","1 L de glucosada 5 % en 5 L de Na 140 → 140 × 5/6 = <b>117 mmol/L</b>"],
 ["Sodio del paciente en el tiempo","Na(t) = Na<sub>bolsa</sub> + (Na<sub>0</sub> − Na<sub>bolsa</sub>) × e<sup>−K·t/ACT</sup>, K = Qe (L/h), ACT = peso × 0.6/0.5","mmol/L","Na 112, bolsa 117, Qe 2 L/h, ACT 42 L: en 24 h <b>≈ 114.8</b> (+2.8)"],
 ["Potasio y fósforo","Pérdida neta ≈ Qe (L/h) × ([plasma] − [bolsa]) − aporte<br><small>fósforo: mg/dL ÷ 3.1 = mmol/L</small>","mmol/h","K: 2 × (5.8 − 2) = <b>7.6 mmol/h</b>; P: 2 × (1.45 − 0) = 2.9 mmol/h"],
 ["Presiones del circuito","TMP = (P<sub>pre</sub> + P<sub>retorno</sub>)/2 − P<sub>efluente</sub> · Caída del filtro = P<sub>pre</sub> − P<sub>retorno</sub>","mmHg","Vale más la subida sobre el basal (&gt; 100 mmHg) que el valor aislado"],
 ["Peso para la dosis","Ideal (Devine) = 50 (h) o 45.5 (m) + 0.91 × (talla − 152.4) · Ajustado = ideal + 0.4 × (actual − ideal)","kg","Hombre de 165 cm: ideal 61.5 kg; con 90 kg reales, ajustado <b>73 kg</b>"]],
 nota:'<b>Lo que es estimación, no medición:</b> el Ca iónico postfiltro y el sistémico, la relación Ca total/iónico, la vida del filtro y las presiones son <b>modelos didácticos</b> para ver tendencias. Las decisiones se toman con la gasometría del circuito y del paciente.',
 dib:(x,f,sel)=>{pFondo(x,"pizarra");pTit(x,"FÓRMULAS · TRRC");
  const eq=[["Qe = Quf+PBP+Qr+Qd","2200 mL/h"],["Dosis = Qe / peso","31.4 mL/kg/h"],["FF = (Quf+PRE+POST)/(Qp+PRE)","21.8 %"],
   ["Citrato = PBP x [cit] / 1000","27 mmol/h"],["Dosis cit = mmol/h / (Qb x 0.06)","3 mmol/L"],["iCa post (3 mmol/L)","~0.30 mmol/L"],
   ["Ca = mL/h x [Ca] / 1000","2.8 mmol/h"],["LEC = 0.2 x peso","14 L"]];
  const i=Math.floor(f/22)%eq.length;
  for(let k=0;k<3;k++){const j=(i+k)%eq.length,Y=20+k*22,on=k===0;
   pB(x,8,Y,144,18,on?"#17283a":"#0e1c2c",on?"#4fd18b":"#2b4a6b");
   tTxt(x,eq[j][0],12,Y+3,on?"#d8f3ff":"#6f8aa3",7);tTxt(x,eq[j][1],12,Y+10,on?"#4fd18b":"#45607a",7)}}, 
 ref:"SOHO 3.0 (2019) · Neyra & Tolwani, Semin Dial 2021;34:432 · KDIGO LRA 2012 §5.3 y §5.8.4 · Delphi de complicaciones del citrato, Crit Care 2026;30:358 · RENAL/Murugan, JAMA Netw Open 2019 · Ficha técnica del gluconato de calcio 10 %"};

taller({id:"trrc",icon:"🩸",titulo:"Terapias continuas (TRRC/CRRT)",
 desc:"Simulador de máquina, calculadoras de guardia, casos y láminas.",grupo:"2 · Terapias extracorpóreas",orden:30,
 abrir:back=>tMenu("🩸 TRRC / CRRT",
  'Para programar y revisar en la guardia, y para estudiar. Meta de dosis <b>entregada 20–25 mL/kg/h</b>; prescribe 25–30. Las pantallas imitan el estilo de un monitor, sin marcas: confirma todo con tu equipo y el inserto local.',
  [{icon:"📝",t:"Prescripción inicial paso a paso",d:"Paciente nuevo: de peso y fase de líquidos a la máquina programada.",fn:b=>trrcAbre(TRRC_PRESC,b)},
   {icon:"🖥️",t:"Simulador de máquina",d:"Filtro y bolsas por nombre, anticoagulación sugerida, presiones y alarmas en vivo.",fn:b=>trrcAbre(TRRC_SIM,b)},
   {icon:"🧮",t:"Calculadoras",d:"Dosis, FF, citrato, calcio, heparina/TIH, UF, sodio, K/P, filtros y bolsas por marca, nutrición.",fn:b=>tMenu("🧮 Calculadoras de TRRC","",
    [{icon:"📐",t:"Dosis y fracción de filtración",fn:c=>trrcAbre(TRRC_DOSIS,c)},
     {icon:"🍋",t:"Citrato",fn:c=>trrcAbre(TRRC_CIT,c)},
     {icon:"🧪",t:"Infusión de calcio (dilución)",fn:c=>trrcAbre(TRRC_CA,c)},
     {icon:"💉",t:"Heparina / sin anticoagulación",fn:c=>trrcAbre(TRRC_HEP,c)},
     {icon:"💧",t:"UF neta y balance",fn:c=>trrcAbre(TRRC_UF,c)},
     {icon:"🧂",t:"Sodio y bolsas modificadas",fn:c=>trrcAbre(TRRC_NA,c)},
     {icon:"🥔",t:"Potasio y fósforo",fn:c=>trrcAbre(TRRC_KP,c)},
     {icon:"⏱️",t:"Dosis entregada vs prescrita",fn:c=>trrcAbre(TRRC_ENT,c)},
     {icon:"🧽",t:"Filtros y circuito",fn:c=>trrcAbre(TRRC_FILT,c)},
     {icon:"🧴",t:"Soluciones",fn:c=>trrcAbre(TRRC_SOL,c)},
     {icon:"🍽️",t:"Nutrición y pérdidas",fn:c=>trrcAbre(TRRC_NUT,c)}],b)},
   {icon:"📋",t:"Indicaciones, inicio, destete y fármacos",d:"A quién, cuándo, checklist de inicio, hasta cuándo y cómo dosificar.",fn:b=>tMenu("📋 Decisiones clínicas","",
    [{icon:"🎯",t:"Indicaciones y momento de inicio",fn:c=>tLamina("Indicaciones y momento de inicio",TRRC_L0,c)},
     {icon:"✅",t:"Inicio, purgado y vigilancia",fn:c=>tLamina("Inicio, purgado y vigilancia",TRRC_L6,c)},
     {icon:"🚪",t:"Destete y paso a HD intermitente",fn:c=>trrcAbre(TRRC_DEST,c)},
     {icon:"💊",t:"Fármacos en TRRC",fn:c=>trrcAbre(TRRC_FARM,c)}],b)},
   {icon:"📐",t:"Fórmulas",d:"Todas las ecuaciones del taller con unidades y ejemplo numérico.",fn:b=>tTabla(TRRC_FORM,b)},
   {icon:"🩺",t:"Casos",d:"14 casos donde tus decisiones cambian la máquina y al paciente.",fn:b=>tCasos("Casos de TRRC",TRRC_CASOS,b)},
   {icon:"📖",t:"Láminas",d:"Difusión, dilución, fracción de filtración, citrato y presiones.",fn:b=>tMenu("📖 Láminas de TRRC","",
    [{icon:"🔀",t:"Difusión, convección y adsorción",fn:c=>tLamina("Difusión, convección y adsorción",TRRC_L1,c)},
     {icon:"↔️",t:"Pre vs postdilución",fn:c=>tLamina("Pre vs postdilución",TRRC_L2,c)},
     {icon:"🩸",t:"Fracción de filtración y hemoconcentración",fn:c=>tLamina("Fracción de filtración",TRRC_L3,c)},
     {icon:"🍋",t:"Citrato: quelación del calcio",fn:c=>tLamina("Citrato en el circuito",TRRC_L4,c)},
     {icon:"📈",t:"Presiones y alarmas",fn:c=>tLamina("Presiones y alarmas",TRRC_L5,c)}],b)}],back)});
