/* ================= 🧬 TALLER: TUBULOPATÍAS =================
   Para el examen y para la consulta/guardia: mapa interactivo de la nefrona (transportador → tubulopatía → gen → fármaco que lo imita),
   diagnóstico por patrón, tablas rápidas, calculadoras tubulares, 13 casos con estado, 6 láminas y reto al azar.
   Referencias: Comprehensive Clinical Nephrology 7.ª ed. (trastornos tubulares hereditarios, ATR, Fanconi, Ca/P/Mg, agua);
   Konrad M y cols. Bartter, ERKNet. Kidney Int 2021;99:324-335 (doi 10.1016/j.kint.2020.10.035);
   Blanchard A y cols. Gitelman, KDIGO Controversies. Kidney Int 2017;91:24-33 (doi 10.1016/j.kint.2016.09.046);
   Trepiccione F y cols. ATR distal, ERKNet/ESPN. Nephrol Dial Transplant 2021;36:1585-1596 (doi 10.1093/ndt/gfab171);
   Bökenkamp A y cols. Dent disease: clinical practice recommendations. Nephrol Dial Transplant 2025;40:852-864 (doi 10.1093/ndt/gfaf003);
   Levtchenko E y cols. Cistinosis en adolescentes y adultos. Clin Kidney J 2022;15:1675-1684 (doi 10.1093/ckj/sfac099);
   Haffner D y cols. XLH, recomendaciones actualizadas. Nat Rev Nephrol 2025;21:330-354 (doi 10.1038/s41581-024-00926-x);
   Servais A y cols. Cystinuria: clinical practice recommendation. Kidney Int 2021;99:48-58 (doi 10.1016/j.kint.2020.06.035);
   Barth JH, Jones RG, Payne RB. TmP/GFR. Ann Clin Biochem 2000 (algoritmo de Kenny-Glen; nomograma de Walton-Bijvoet, Lancet 1975);
   Priyadarshi M y cols. Bartter-like inducido por antibióticos (aminoglucósidos y otros). J Antimicrob Chemother 2025;80:1784 (doi 10.1093/jac/dkaf154);
   Bonner R, Hladik G. Renal tubular acidosis: Core Curriculum 2025. Am J Kidney Dis 2025;85:501 (NH₄⁺ directo o brecha osmolal en vez de BAU);
   Giglio S y cols. J Nephrol 2021;34:2073 (ATRd; ADV7103, liberación prolongada cada 12 h);
   Payne RB. Ann Clin Biochem 1998 (TmP/TFG pediátrico) · Sargent JD y cols. J Pediatr 1993 (Ca/Cr por edad);
   Kamel KS, Halperin ML. Curr Opin Nephrol Hypertens 2011 (por qué el TTKG ya no se recomienda);
   Fenske W y cols. NEJM 2018 y Refardt J y cols. NEJM 2023 (copeptina en poliuria-polidipsia). */
(()=>{
const TB={};
const N=x=>x!=null&&x!==""&&isFinite(x);
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const rf=(a,b,d=1)=>{const p=Math.pow(10,d);return Math.round((a+Math.random()*(b-a))*p)/p};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const mezcla=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const D=(vis,mas)=>vis+(mas?'<details><summary>Ver más</summary>'+mas+'</details>':'');

/* ---------- Arte: nefrona pixel art (zona 0–70 × 0–96 del lienzo 160×96) ---------- */
const COL={tcp:"#c98a6a",asa:"#e8a33a",tcd:"#4f9de8",col:"#9b59d0",fina:"#8a6a5a",glom:"#e0393e"};
const SEGS=[
 {id:"tcp",n:"Túbulo contorneado proximal",c:"TCP",col:COL.tcp,box:[16,8,26,26]},
 {id:"asa",n:"Rama ascendente gruesa",c:"RAG",col:COL.asa,box:[37,24,10,64]},
 {id:"tcd",n:"Túbulo contorneado distal",c:"TCD",col:COL.tcd,box:[38,6,18,16]},
 {id:"col",n:"Túbulo colector",c:"COL",col:COL.col,box:[55,6,13,88]}];
// trazos de cada segmento: listas de [x,y] por los que pasa (se dibujan con grosor)
const TRZ={tcp:[[19,14],[24,10],[30,12],[27,17],[21,19],[24,24],[32,22],[36,26],[34,30]],fina:[[34,30],[34,86]],
 asa:[[34,86],[36,89],[40,88],[41,84],[41,24]],tcd:[[41,24],[44,16],[50,19],[47,12],[53,10],[57,13]],col:[[57,13],[61,12],[61,92]]};
function linea(x,pts,c,g){x.fillStyle=c;for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[p,q]=pts[i],n=Math.max(Math.abs(p-a),Math.abs(q-b),1);
 for(let s=0;s<=n;s++){const X=Math.round(a+(p-a)*s/n),Y=Math.round(b+(q-b)*s/n);x.fillRect(X-(g>>1),Y-(g>>1),g,g)}}}
function puntoEn(pts,t){let L=0;const seg=[];for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);L+=d}
 let r=(t%1)*L;for(let i=0;i<seg.length;i++){if(r<=seg[i]){const k=r/seg[i];return[pts[i][0]+(pts[i+1][0]-pts[i][0])*k,pts[i][1]+(pts[i+1][1]-pts[i][1])*k]}r-=seg[i]}return pts[pts.length-1]}
function nefrona(x,hl,f){
 pR(x,0,0,70,96,"#2a1a2e");pR(x,0,0,70,40,"#3a2434");for(let i=0;i<14;i++){const h=pHash(i,9);pR(x,h%70,(h>>>8)%96,2,1,i%2?"#46303e":"#22141e")}pR(x,0,40,70,1,"#5a3a4a");
 pTxt(x,"corteza",2,1,"#d8b8c8",5);pTxt(x,"médula",2,42,"#d8b8c8",5);
 /* arteriolas aferente y eferente */pR(x,0,20,10,3,PXO);pR(x,0,21,10,1,"#e05060");pR(x,0,12,10,3,PXO);pR(x,0,13,10,1,"#c04050");
 /* glomérulo: cápsula de Bowman con ovillo de asas */pC(x,15,16,9,PXO);pC(x,15,16,8,"#f4dcd4");pC(x,15,16,6,"#fff4ec");
 for(const [a,b] of [[12,13],[16,12],[19,15],[12,18],[16,19],[19,19],[15,16]]){pC(x,a,b,2,"#b8303e");pR(x,a-1,b-1,1,1,"#f08a8a")}
 const on=id=>hl===id,blink=((f||0)>>3)%2===0;
 const tubo=(id,g,c)=>{const P=TRZ[id];linea(x,P,PXO,g+2);if(on(id))linea(x,P,blink?"#ffffff":TPAL.amar,g+2);linea(x,P,c,g);if(g>=4)linea(x,P,tint(c,.55),Math.max(1,g-4));};
 tubo("fina",2,COL.fina);tubo("tcp",5,COL.tcp);tubo("asa",4,COL.asa);tubo("tcd",4,COL.tcd);tubo("col",6,COL.col);
 /* núcleos del epitelio a lo largo de cada segmento */
 ["tcp","asa","tcd","col"].forEach(id=>{for(let k=0;k<1;k+=.12){const[p,q]=puntoEn(TRZ[id],k);pR(x,Math.round(p)-1,Math.round(q)-1,1,1,"#4a2a7a")}});
 const todo=TRZ.tcp.concat(TRZ.fina.slice(1),TRZ.asa.slice(1),TRZ.tcd.slice(1),TRZ.col.slice(1));
 for(let k=0;k<3;k++){const[p,q]=puntoEn(todo,((f||0)/90+k/3));pR(x,Math.round(p),Math.round(q),2,2,"#ffffff")}
 SEGS.forEach(s=>{const L={tcp:[30,29],asa:[44,60],tcd:[44,1],col:[52,40]}[s.id];pTxt(x,s.c,L[0],L[1],on(s.id)?TPAL.amar:tint(s.col,.4),5)});
 pTxt(x,"orina",58,88,"#f2d24a",5,{al:"r"});pR(x,60,93,3,3,"#f2d24a")}
TB.nefrona=nefrona;
// célula ampliada: luz arriba, célula al centro, sangre abajo (zona X0..X0+W)
function celula(x,X0,W,tit,col){
 /* luz con orina y borde en cepillo */pR(x,X0,0,W,96,"#0c1628");pR(x,X0,10,W,18,"#f6e8b8");for(let i=X0;i<X0+W;i+=6)pR(x,i+((i/6)%2?2:0),14,3,1,"#e8d898");
 /* células epiteliales: bordes laterales, unión estrecha, núcleo y mitocondrias basales */
 pR(x,X0,28,W,35,"#e0a080");pR(x,X0,29,W,2,"#f0c0a0");for(let i=0;i<W;i+=2)pR(x,X0+i,27,1,2,"#e0a080");
 const n=Math.max(1,Math.round(W/40));for(let k=0;k<n;k++){const cx=X0+Math.round((k+.5)*W/n);if(k)pR(x,X0+Math.round(k*W/n),29,1,33,"#b87058");if(k)pR(x,X0+Math.round(k*W/n)-1,29,3,2,"#8a4a3a");
  pO(x,cx-Math.round(W/n/4),46,4,3,"#6a3a8a");pR(x,cx-Math.round(W/n/4)-1,45,1,1,"#a07ac0");for(let m=0;m<3;m++)pO(x,cx+4+m*6-Math.round(W/n/4),57,2,1,"#c86848")}
 pG(x,()=>{hmemb(X0,X0+W,27);hmemb(X0,X0+W,62)});
 /* intersticio y capilar peritubular */pR(x,X0,65,W,31,"#f4d4cc");pR(x,X0,74,W,14,PXO);pR(x,X0,75,W,12,"#c04050");for(let i=0;i<W;i+=18)pG(x,()=>rbc(X0+i+((Date.now()/60|0)%18),81,3));
 pR(x,X0,0,W,10,"#0a1424");pR(x,X0,10,W,1,PXO);pTxt(x,tit,X0+2,1,col||TPAL.amar,8,{max:W-4});
 pTxt(x,"LUZ",X0+W-2,18,"#7a6a30",5,{al:"r",ol:false});pTxt(x,"SANGRE",X0+W-2,89,"#ffd0d8",5,{al:"r"})}
// transportador en membrana: Y=29 apical, Y=62 basolateral
function trp(x,X,Y,lab,c){pR(x,X-5,Y-6,10,13,PXO);pR(x,X-4,Y-5,8,11,c);pR(x,X-4,Y-5,3,11,tint(c,.35));pR(x,X+2,Y-5,2,11,tint(c,-.25));pR(x,X-1,Y-5,2,11,tint(c,-.45));
 if(lab)pTxt(x,lab,X,Y<45?Y+8:Y-15,"#3a1a10",5,{al:"c",ol:false})}
// ion que cruza: de Y0 a Y1, fase por cuadro
function ion(x,X,Y0,Y1,f,c,lab,ph){const t=(((f||0)+(ph||0))%24)/24,Y=Math.round(Y0+(Y1-Y0)*t);pBola(x,X,Y,2,c);if(lab&&(Y<27||Y>66))pTxt(x,lab,X+4,Y-4,c,5)}
TB.celula=celula;TB.trp=trp;TB.ion=ion;

/* ---------- Transportadores: función, tubulopatía, gen, herencia y qué fármaco lo imita ---------- */
// mv: movimientos [ion, color, de "l"uz/"c"élula/"s"angre a ..., membrana "a"/"b"/"p"(paracelular)]
const C_NA="#f5d33a",C_K="#4fd18b",C_CL="#7fb2ff",C_H="#ff5d5d",C_MG="#f08a24",C_CA="#f4f4f4",C_AG="#2f7de1";
const TRS={
 tcp:[
  {id:"sglt2",n:"SGLT2",col:"#e8c15a",fx:"Reabsorbe Na⁺ con glucosa (≈90 % de la glucosa filtrada).",tp:"Glucosuria renal familiar: glucosuria con glucosa sérica normal; benigna.",gen:"SLC5A2 · AR (codominante: heterocigotos con glucosuria leve)",dx:"iSGLT2 (dapagliflozina, empagliflozina): glucosuria y natriuresis.",tip:"Glucosuria aislada = SGLT2. Con aminoaciduria y fosfaturia = Fanconi.",mv:[["Na⁺",C_NA,"l","c","a"],["glu","#ffe08a","l","c","a"]]},
  {id:"nhe3",n:"NHE3 + AC",col:"#e07a5a",fx:"Intercambia Na⁺ por H⁺; con la anhidrasa carbónica recupera ≈80 % del HCO₃⁻ filtrado.",tp:"ATR proximal (tipo 2): NBCe1 basolateral (con alteraciones oculares); ATR tipo 3 por déficit de AC II (osteopetrosis).",gen:"SLC4A4 (NBCe1) · AR · CA2 · AR",dx:"Acetazolamida y topiramato: bicarbonaturia, ATR proximal.",tip:"ATR 2: pH urinario <5.5 cuando el HCO₃ cae bajo el umbral; FE HCO₃ >15 % con carga; álcali hasta 20 mEq/kg/d.",mv:[["Na⁺",C_NA,"l","c","a"],["H⁺",C_H,"c","l","a"],["HCO₃⁻",C_AG,"c","s","b"]]},
  {id:"napi",n:"NaPi-IIa/IIc",col:"#c2a0e8",fx:"Reabsorben fosfato con Na⁺. PTH y FGF23 los retiran de la membrana.",tp:"HHRH (NaPi-IIc): hipofosfatemia con calcitriol alto e hipercalciuria. XLH y ADHR: FGF23 alto los internaliza.",gen:"SLC34A3 · AR · SLC34A1 (hipercalcemia infantil) · AR · PHEX · ligada al X dominante",dx:"No hay diurético. FGF23 y PTH imitan su pérdida; burosumab bloquea FGF23.",tip:"TmP/TFG bajo + FGF23 alto = XLH/ADHR/TIO; FGF23 bajo + calcitriol alto = HHRH.",mv:[["Na⁺",C_NA,"l","c","a"],["PO₄",TPAL.morado,"l","c","a"]]},
  {id:"cist",n:"rBAT/b⁰⁺AT",col:"#9ad0a0",fx:"Reabsorbe cistina y aminoácidos dibásicos (ornitina, lisina, arginina).",tp:"Cistinuria: litiasis de cistina, cristales hexagonales, nitroprusiato positivo.",gen:"SLC3A1 (tipo A) · AR · SLC7A9 (tipo B) · AR, a veces dominante incompleta",dx:"Ningún fármaco lo imita.",tip:"Cistinuria NO es Fanconi: solo COLA (cistina, ornitina, lisina, arginina).",mv:[["Cis","#9ad0a0","l","c","a"]]},
  {id:"endo",n:"Megalina·ClC-5",col:"#e8e08a",fx:"Endocitosis de proteínas de bajo peso molecular (β2-microglobulina, RBP); ClC-5 acidifica el endosoma.",tp:"Dent 1 (ClC-5, ≈50–60 %) y Dent 2 (OCRL, ≈15 %): proteinuria de bajo peso, hipercalciuria, nefrocalcinosis. Lowe: OCRL con cataratas.",gen:"CLCN5 · ligada al X · OCRL · ligada al X",dx:"Tóxicos del TCP: tenofovir (TDF), ifosfamida, aminoglucósidos, cadenas ligeras.",tip:"Varón con proteinuria, hipercalciuria y β2M muy alta: Dent, no GEFS.",mv:[["β2M","#e8e08a","l","c","a"]]},
  {id:"lis",n:"Cistinosina",col:"#d08ae8",fx:"Saca la cistina del lisosoma.",tp:"Cistinosis nefropática: Fanconi a los 6–12 meses, cristales corneales, hipotiroidismo; falla renal sin tratamiento.",gen:"CTNS · AR",dx:"Ningún fármaco; la cisteamina depleta la cistina lisosomal.",tip:"Lactante con Fanconi y fotofobia: cistina en leucocitos y lámpara de hendidura.",mv:[["Cis","#d08ae8","c","s","b"]]}],
 asa:[
  {id:"nkcc2",n:"NKCC2",col:"#f2a65a",fx:"Reabsorbe Na⁺, K⁺ y 2 Cl⁻ (≈25 % del Na filtrado). Crea el voltaje luminal positivo.",tp:"Bartter tipo 1 antenatal: polihidramnios, prematurez, hipercalciuria, nefrocalcinosis.",gen:"SLC12A1 · AR",dx:"Diuréticos de asa: furosemida, bumetanida, torasemida.",tip:"Asa = Bartter = hipercalciuria. Tiazida = Gitelman = hipocalciuria.",mv:[["Na⁺",C_NA,"l","c","a"],["K⁺",C_K,"l","c","a"],["Cl⁻",C_CL,"l","c","a"]]},
  {id:"romk",n:"ROMK",col:"#7ad08a",fx:"Recicla K⁺ a la luz para que NKCC2 funcione y genera el voltaje positivo.",tp:"Bartter tipo 2 antenatal: hiperpotasemia neonatal transitoria, luego hipopotasemia.",gen:"KCNJ1 · AR",dx:"El asa lo inhibe de forma indirecta; inhibidores directos solo en investigación.",tip:"Neonato con polihidramnios e hiperpotasemia que luego se vuelve hipopotasemia: Bartter 2.",mv:[["K⁺",C_K,"c","l","a"]]},
  {id:"clck",n:"ClC-Kb/barttina",col:"#7fb2ff",fx:"Canal basolateral de Cl⁻; la barttina es su subunidad (también en el oído interno).",tp:"Bartter 3 (clásico, variable, puede parecer Gitelman). Bartter 4a (barttina) y 4b (ClC-Ka + Kb): con sordera.",gen:"CLCNKB · AR · BSND · AR · CLCNKA+CLCNKB · digénica",dx:"El asa lo imita al cortar la entrada de Cl⁻.",tip:"Bartter + sordera neurosensorial = barttina (tipo 4).",mv:[["Cl⁻",C_CL,"c","s","b"]]},
  {id:"maged2",n:"MAGED2",col:"#e8c15a",fx:"Regula la expresión de NKCC2 y NCC en la vida fetal.",tp:"Bartter tipo 5 transitorio: polihidramnios grave y prematurez; se resuelve solo en semanas.",gen:"MAGED2 · ligada al X",dx:"Ningún fármaco.",tip:"Polihidramnios gravísimo en feto varón que mejora después del parto: MAGED2.",mv:[["Na⁺",C_NA,"l","c","a"]]},
  {id:"casr",n:"CaSR",col:"#f4f4f4",fx:"Sensor de Ca²⁺ basolateral: si sube el Ca, frena NKCC2/ROMK y la vía paracelular.",tp:"Pérdida: hipercalcemia hipocalciúrica familiar (HHF1). Ganancia: hipocalcemia AD (HAD1), con hipercalciuria y a veces patrón Bartter.",gen:"CASR · AD (HHF2 GNA11, HHF3 AP2S1)",dx:"Calcimiméticos (cinacalcet) y aminoglucósidos lo activan: patrón Bartter.",tip:"HHF: Ca alto con CCCR <0.01. HAD1: no subas el Ca a la normal: nefrocalcinosis.",mv:[["Ca²⁺",C_CA,"s","c","b"]]},
  {id:"cldn",n:"Claudinas 16/19",col:"#f08a24",fx:"Poro paracelular que deja pasar Ca²⁺ y Mg²⁺, impulsado por el voltaje positivo.",tp:"Hipomagnesemia familiar con hipercalciuria y nefrocalcinosis (HFHNC); progresa a ERC.",gen:"CLDN16 · AR · CLDN19 · AR (con miopía grave y nistagmo)",dx:"Diuréticos de asa: al borrar el voltaje pierden Ca y Mg.",tip:"Mg bajo + Ca urinario alto + nefrocalcinosis = claudinas. La tiazida no corrige el Mg.",mv:[["Mg²⁺",C_MG,"l","s","p"],["Ca²⁺",C_CA,"l","s","p"]]}],
 tcd:[
  {id:"ncc",n:"NCC",col:"#4f9de8",fx:"Reabsorbe Na⁺ y Cl⁻ (≈5–10 % del Na filtrado). Lo activan WNK–SPAK.",tp:"Gitelman: hipopotasemia, alcalosis, hipomagnesemia e hipocalciuria. Si se activa de más: Gordon (PHA2).",gen:"SLC12A3 · AR",dx:"Tiazidas (hidroclorotiazida, clortalidona).",tip:"Gitelman = tiazida crónica: Ca/Cr <0.2 mmol/mmol y FE Mg >4 %.",mv:[["Na⁺",C_NA,"l","c","a"],["Cl⁻",C_CL,"l","c","a"]]},
  {id:"trpm6",n:"TRPM6",col:"#f08a24",fx:"Canal apical de Mg²⁺ (ajuste fino final del Mg). También en el intestino.",tp:"Hipomagnesemia con hipocalcemia secundaria (HSH): Mg muy bajo (≈0.5–1 mg/dL; 0.2–0.4 mmol/L), convulsiones en lactantes.",gen:"TRPM6 · AR",dx:"Inhibidores de bomba de protones (intestino), anti-EGFR (cetuximab), tacrolimus y ciclosporina.",tip:"Hipocalcemia que no responde a calcio en lactante: mide Mg (HSH).",mv:[["Mg²⁺",C_MG,"l","c","a"]]},
  {id:"wnk",n:"WNK/KLHL3/CUL3",col:"#e07ad0",fx:"Cinasas WNK activan SPAK–NCC; KLHL3–CUL3 marcan a WNK para degradarlas.",tp:"Gordon (PHA2/FHHt): HTA, hiperpotasemia, acidosis hiperclorémica, renina baja; muy sensible a tiazidas.",gen:"WNK4 · AD · WNK1 · AD · KLHL3 · AD o AR · CUL3 · AD (el más grave, a menudo de novo)",dx:"Lo contrario: tacrolimus activa NCC (HTA con K alto). Las tiazidas lo corrigen.",tip:"HTA + K alto + acidosis con TFG normal: Gordon; trata con tiazida.",mv:[["Na⁺",C_NA,"l","c","a"],["Cl⁻",C_CL,"l","c","a"]]}],
 col:[
  {id:"enac",n:"ENaC",col:"#f5d33a",fx:"Canal de Na⁺ de la célula principal; su entrada crea la carga negativa que saca K⁺ y H⁺.",tp:"Ganancia: Liddle (HTA, K bajo, renina y aldosterona bajas). Pérdida: PHA1 sistémico (sal, K alto, pulmón).",gen:"SCNN1B/SCNN1G (raro SCNN1A) · AD (Liddle) · SCNN1A/B/G · AR (PHA1 sistémico)",dx:"Amilorida, triamtereno, trimetoprim y pentamidina (hiperpotasemia).",tip:"Liddle responde a amilorida, no a espironolactona.",mv:[["Na⁺",C_NA,"l","c","a"],["K⁺",C_K,"c","l","a"]]},
  {id:"mr",n:"Receptor MR",col:"#e0393e",fx:"La aldosterona activa el MR: más ENaC, ROMK y bomba Na/K. La 11β-HSD2 protege al MR del cortisol.",tp:"Pérdida: PHA1 renal (leve, mejora con la edad). Exceso aparente (AME, HSD11B2): el cortisol activa el MR.",gen:"NR3C2 · AD (PHA1 renal) · HSD11B2 · AR (AME) · quimera CYP11B1/B2 · AD (GRA)",dx:"Espironolactona, eplerenona, finerenona. El regaliz (glicirricina) imita a la AME.",tip:"Renina y aldo bajas + HTA: Liddle, AME o regaliz. Aldo alta + renina baja: GRA o aldosteronismo.",mv:[["Na⁺",C_NA,"l","c","a"],["K⁺",C_K,"c","l","a"]]},
  {id:"hatp",n:"H⁺-ATPasa",col:"#ff5d5d",fx:"Bomba apical de la intercalada α: secreta H⁺ que se atrapa como NH₄⁺.",tp:"ATR distal recesiva: B1 con sordera temprana; a4 con sordera tardía o sin ella.",gen:"ATP6V1B1 · AR · ATP6V0A4 · AR (también FOXI1, WDR72)",dx:"Anfotericina B (retrodifusión de H⁺), litio, ifosfamida; Sjögren por autoanticuerpos.",tip:"ATR 1: pH urinario >5.5 con acidosis, NH₄⁺ urinario bajo, citrato bajo, nefrocalcinosis.",mv:[["H⁺",C_H,"c","l","a"]]},
  {id:"ae1",n:"AE1",col:"#2f7de1",fx:"Intercambiador basolateral Cl⁻/HCO₃⁻ de la intercalada α: devuelve el HCO₃⁻ nuevo a la sangre.",tp:"ATR distal dominante (adolescentes y adultos, más leve); recesiva con ovalocitosis en el sureste asiático.",gen:"SLC4A1 · AD o AR",dx:"Ningún fármaco lo imita.",tip:"ATR distal en adulto con familia afectada (AD): AE1.",mv:[["HCO₃⁻",C_AG,"c","s","b"],["Cl⁻",C_CL,"s","c","b"]]},
  {id:"pend",n:"Pendrina",col:"#7ad0c0",fx:"Intercambiador apical Cl⁻/HCO₃⁻ de la intercalada β: secreta HCO₃⁻ en la alcalosis y reabsorbe Cl⁻.",tp:"Síndrome de Pendred: sordera y bocio; en riñón, alcalosis grave con vómito o tiazidas.",gen:"SLC26A4 · AR",dx:"Ningún diurético de uso clínico la bloquea.",tip:"La pendrina defiende contra la alcalosis: secreta HCO₃⁻ cuando sobra.",mv:[["HCO₃⁻",C_AG,"c","l","a"],["Cl⁻",C_CL,"l","c","a"]]},
  {id:"v2",n:"V2 (AVPR2)",col:"#c2a0e8",fx:"Receptor basolateral de vasopresina: AMPc → inserta AQP2 en la membrana apical.",tp:"Pérdida: resistencia a la AVP (antes DI nefrogénica) ligada al X, ≈90 % de las congénitas. Ganancia: NSIAD con ADH indetectable.",gen:"AVPR2 · ligada al X",dx:"Vaptanos (tolvaptán) imitan la resistencia a la AVP; desmopresina es el agonista.",tip:"Hiponatremia con orina concentrada y copeptina indetectable en lactante varón: NSIAD.",mv:[["ADH","#c2a0e8","s","c","b"]]},
  {id:"aqp2",n:"AQP2",col:"#7fdcff",fx:"Canal de agua apical que abre la célula principal al agua cuando hay ADH.",tp:"Resistencia a la AVP (DI nefrogénica) AR o AD: orina diluida sin respuesta a desmopresina.",gen:"AQP2 · AR o AD",dx:"Litio (baja AQP2), hipercalcemia e hipopotasemia; el litio entra por ENaC (amilorida protege).",tip:"Resistencia a la AVP por litio: la amilorida bloquea su entrada a la célula principal.",mv:[["H₂O","#7fdcff","l","c","a"]]}]};
TB.TRS=TRS;
const YM={l:16,c:44,s:76};
function dibTrp(x,t,f,X0,W){X0=X0||72;W=W||88;celula(x,X0,W,t.n,t.col);const cx=X0+Math.round(W/2);
 const usaA=t.mv.some(m=>m[4]==="a"),usaB=t.mv.some(m=>m[4]==="b"),para=t.mv.some(m=>m[4]==="p");
 if(usaA)trp(x,cx,29,"",t.col);if(usaB)trp(x,cx,62,"",t.col);
 // bomba Na/K basolateral siempre presente
 pAct(x,"nak","",X0+10,62);pTxt(x,"Na/K",X0+19,66,"#5a2a2a",5,{ol:false});
 if(para){x.fillStyle="#3a1220";x.fillRect(X0+W-8,29,3,34);x.fillStyle=t.col;x.fillRect(X0+W-8,29,1,34)}
 t.mv.forEach((m,i)=>{const[lab,c,a,b,mem]=m;const X=mem==="p"?X0+W-7:cx-10+i*10;ion(x,X,YM[a],YM[b],f,c,i<2||mem==="p"?lab:"",i*8)})}
TB.dibTrp=dibTrp;

/* ---------- 1. Mapa interactivo de la nefrona ---------- */
function mapaNef(back,seg0,tr0){held=null;MODE="dialog";clearAll();tallSet("herr");KEYNAV=null;$("#ttl").textContent="🧬 MAPA DE LA NEFRONA";OVER=drawTitle;
 let seg=seg0||"tcp",ti=tr0||0,f=0;
 const show=()=>{const S=SEGS.find(s=>s.id===seg),L=TRS[seg],t=L[Math.min(ti,L.length-1)];
  pn.innerHTML='<div class="who" data-mj>🧬 Mapa de la nefrona</div><canvas class="tscr" width="320" height="192"></canvas>'+
   '<div class="row" style="flex-wrap:wrap;gap:3px">'+SEGS.map(s=>'<button class="btn'+(s.id===seg?'':' alt')+'" data-seg="'+s.id+'" style="flex:1;min-width:64px;padding:4px 2px">'+s.c+'</button>').join("")+'</div>'+
   '<div class="small" style="margin:2px 0"><b>'+esc(S.n)+'</b> · toca un transportador:</div>'+
   '<div style="display:flex;flex-wrap:wrap;gap:3px">'+L.map((z,i)=>'<button class="btn'+(i===ti?'':' alt')+'" data-tr="'+i+'" style="padding:3px 6px;font-size:15px">'+esc(z.n)+'</button>').join("")+'</div>'+
   '<div class="box small"><b>'+esc(t.n)+':</b> '+esc(t.fx)+'</div>'+
   '<div class="tres bad"><span>🧬 Tubulopatía</span><div class="small">'+esc(t.tp)+'</div></div>'+
   '<div class="tres warn"><span>🔬 Gen · herencia</span><div class="small">'+esc(t.gen)+'</div></div>'+
   '<div class="tres ok"><span>💊 Lo imita</span><div class="small">'+esc(t.dx)+'</div></div>'+
   '<div class="box small">🎯 <b>Examen:</b> '+esc(t.tip)+'</div>'+
   '<div class="row"><button class="btn alt" id="tlb">ATRÁS</button></div>';
  const cv=pn.querySelector(".tscr"),x=cv.getContext("2d");x.imageSmoothingEnabled=false;
  const dr=()=>{x.save();x.setTransform(2,0,0,2,0,0);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);try{nefrona(x,seg,f);dibTrp(x,t,f)}catch(e){}x.restore();f++};dr();
  const iv=setInterval(()=>{if(!cv.isConnected)return clearInterval(iv);dr()},110);T.iv.add(iv);
  cv.onclick=e=>{const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)/r.width*160,Y=(e.clientY-r.top)/r.height*96;
   const s=SEGS.find(z=>X>=z.box[0]&&X<=z.box[0]+z.box[2]&&Y>=z.box[1]&&Y<=z.box[1]+z.box[3]);
   if(s&&s.id!==seg){seg=s.id;ti=0;show()}else if(X>72){ti=(ti+1)%TRS[seg].length;show()}};
  pn.querySelectorAll("[data-seg]").forEach(b=>b.onclick=()=>{seg=b.dataset.seg;ti=0;show()});
  pn.querySelectorAll("[data-tr]").forEach(b=>b.onclick=()=>{ti=+b.dataset.tr;show()});
  $("#tlb").onclick=back;KEYA=back};
 show()}
TB.mapaNef=mapaNef;

/* ---------- 2. Diagnóstico por patrón ---------- */
const PCAMPOS=[
 {k:"edad",lab:"Edad",v:"adu",opts:[["neo","Feto, neonato o <7 meses"],["lac","7–18 meses"],["pre","19 meses–6 años"],["nin","7–17 años"],["adu","Adulto"]]},
 {k:"sexo",lab:"Sexo",v:"f",opts:[["f","Mujer"],["m","Hombre"]]},
 {k:"k",lab:"K⁺",u:"mEq/L",v:2.9},{k:"hco3",lab:"HCO₃⁻",u:"mEq/L",v:31},{k:"ph",lab:"pH sangre",v:7.47,step:0.01},
 {k:"na",lab:"Na⁺",u:"mEq/L",v:138},{k:"cl",lab:"Cl⁻",u:"mEq/L",v:96},{k:"mg",lab:"Mg",u:"mg/dL",v:1.3},
 {k:"ca",lab:"Ca sérico",u:"mg/dL",v:9.4},{k:"p",lab:"P sérico",u:"mg/dL",v:3.6},{k:"glu",lab:"Glucosa sérica",u:"mg/dL",v:90},
 {k:"ta",lab:"Presión arterial",v:"nl",opts:[["nl","Normal o baja"],["alta","Alta"]]},
 {k:"ren",lab:"Renina",v:"alta",opts:[["nd","No medida"],["alta","Alta"],["nl","Normal"],["baja","Baja/suprimida"]]},
 {k:"ald",lab:"Aldosterona",v:"alta",opts:[["nd","No medida"],["alta","Alta"],["nl","Normal"],["baja","Baja"]]},
 {k:"pth",lab:"PTH",v:"nd",opts:[["nd","No medida"],["alta","Alta"],["nl","Normal"],["baja","Baja"]]},
 {k:"ucl",lab:"Cl urinario",u:"mEq/L",v:80},{k:"caCr",lab:"Ca/Cr urinario",u:"mg/mg",v:0.04,step:0.01},
 {k:"uph",lab:"pH urinario",v:6,step:0.1},{k:"bau",lab:"Brecha aniónica urinaria",u:"mEq/L",v:-10},
 {k:"tmp",lab:"TmP/TFG",u:"mg/dL",v:3.2,step:0.1},
 {k:"fgf",lab:"FGF23",v:"nd",opts:[["nd","No medido"],["alto","Alto/normal-alto"],["bajo","Bajo"]]},
 {k:"gluc",lab:"Glucosuria (glucosa normal)",v:"no",opts:[["no","No"],["si","Sí"]]},
 {k:"aa",lab:"Aminoaciduria",v:"no",opts:[["no","No"],["gen","Generalizada"],["cola","Solo cistina/dibásicos"]]},
 {k:"b2m",lab:"β2-microglobulina urinaria",v:"nl",opts:[["nl","Normal"],["alta","Alta"],["muy","Muy alta (>100×)"]]},
 {k:"uosm",lab:"Osm urinaria",u:"mOsm/kg",v:520},
 {k:"ddavp",lab:"Desmopresina",v:"nd",opts:[["nd","No hecha"],["mas50","Uosm sube >50 %"],["poco","Sube 10–50 %"],["nada","Sube <10 %"]]},
 {k:"adh",lab:"ADH/copeptina",v:"nd",opts:[["nd","No medida"],["alta","Alta o normal"],["baja","Indetectable"]]},
 {k:"ext",lab:"Dato extra",v:"no",opts:[["no","Ninguno"],["poli","Polihidramnios/prematurez"],["sord","Sordera neurosensorial"],["cata","Cataratas e hipotonía"],["cris","Fotofobia/cristales corneales"],["huesos","Piernas arqueadas, talla baja"],["ojo","Miopía grave/nistagmo"],["sjog","Ojo y boca secos (Sjögren)"],["lito","Litiasis recurrente"],["evc","Familia con HTA o EVC joven"],["regaliz","Regaliz/tabaco de mascar"],["mm","Gammapatía/mieloma"],["diab","Diabetes o ERC"]]},
 {k:"farm",lab:"Fármaco",v:"no",opts:[["no","Ninguno"],["tdf","Tenofovir (TDF)"],["ifo","Ifosfamida"],["amg","Aminoglucósido"],["cis","Cisplatino"],["li","Litio"],["anf","Anfotericina B"],["acz","Acetazolamida/topiramato"],["ibp","IBP o anti-EGFR"],["cni","Tacrolimus/ciclosporina"],["kah","IECA/ARA2/espironolactona"],["tmp","Trimetoprim/amilorida"],["diu","Diurético conocido"],["isglt2","iSGLT2"]]}];
// Ca/Cr (mg/mg), límite superior aproximado por edad (Sargent 1993; series pediátricas): usa el de tu laboratorio si lo tiene
const CAU={neo:0.8,lac:0.6,pre:0.42,nin:0.25,adu:0.2};
function hiperCaU(v){const u=CAU[v.edad]||0.2;return N(v.caCr)&&v.caCr>u}
function patron(v){
 const o={L:[]},add=(n,s,por,seg,sig)=>{const e=o.L.find(z=>z.n===n);if(e){e.s+=s;if(por)e.por.push(por)}else o.L.push({n,s,por:por?[por]:[],seg:seg||"",sig:sig||""})};
 const K=+v.k,H=+v.hco3,ph=N(v.ph)?+v.ph:null,Mg=N(v.mg)?+v.mg:null,Ca=N(v.ca)?+v.ca:null,P=N(v.p)?+v.p:null;
 o.ag=N(v.na)&&N(v.cl)&&N(H)?v.na-v.cl-H:null;
 const hipoK=K<3.5,hiperK=K>5.2,alc=H>27||(ph!=null&&ph>7.45),acid=H<21||(ph!=null&&ph<7.35),sinBrecha=o.ag==null||o.ag<=16,
  hipoMg=Mg!=null&&Mg<1.7,hipoMgG=Mg!=null&&Mg<0.9,hiCaU=hiperCaU(v),loCaU=N(v.caCr)&&v.caCr<0.07,
  hta=v.ta==="alta",renB=v.ren==="baja",renA=v.ren==="alta",aldB=v.ald==="baja",aldA=v.ald==="alta",
  tmpB=N(v.tmp)&&v.tmp<2.5,polU=N(v.uosm)&&v.uosm<300,niño=v.edad!=="adu",peq=v.edad==="neo"||v.edad==="lac";
 o.f={hipoK,hiperK,alc,acid,hipoMg,hiCaU,loCaU,tmpB};
 const fan=(v.gluc==="si"?1:0)+(v.aa==="gen"?1:0)+(tmpB?1:0)+(v.b2m!=="nl"?1:0)+(acid&&sinBrecha&&N(v.uph)&&v.uph<5.6?1:0);o.fan=fan;
 const F=v.farm,X=v.ext;
 /* Hipopotasemia con alcalosis */
 if(hipoK&&alc){
  if(hta||renB){
   if(renB&&aldB){add("Liddle (ENaC)",5,"HTA, K bajo, renina y aldosterona bajas","col","Prueba amilorida; SCNN1B/SCNN1G (raro SCNN1A), AD.");
    add("Exceso aparente de mineralocorticoides (AME)",4+(X==="regaliz"?4:0)+(peq||v.edad==="pre"||v.edad==="nin"?1:0),X==="regaliz"?"regaliz: inhibe la 11β-HSD2":"renina y aldosterona bajas","col","Cociente cortisol/cortisona urinario alto; HSD11B2 (AR).");
    add("Otros mineralocorticoides (HSC 11β/17α, Cushing, DOC)",2,"aldosterona baja con HTA","col","Cortisol, DOC, 11-desoxicortisol.")}
   if(renB&&!aldB){add("Hiperaldosteronismo remediable con glucocorticoides (GRA)",3+(X==="evc"?4:0)+(niño?1:0),X==="evc"?"familia con HTA/EVC hemorrágico joven":"aldosterona no suprimida con renina baja","col","Gen quimérico CYP11B1/CYP11B2 (AD); suprime con dexametasona.");
    add("Hiperaldosteronismo primario",3+(niño?0:2),"aldosterona alta y renina baja","col","Cociente aldosterona/renina y prueba confirmatoria.")}
   if(renA&&aldA&&hta)add("Hiperaldosteronismo secundario (renovascular, tumor de renina)",4,"renina y aldosterona altas con HTA","col","Doppler renal, angio-TC.")}
  if(!hta&&!renB){
   if(N(v.ucl)&&v.ucl<20)add("Vómito oculto o SNG (alcalosis cloro-sensible)",7,"Cl urinario <20 mEq/L","","Responde a NaCl + KCl; busca bulimia.");
   if(N(v.ucl)&&v.ucl>=20){
    add("Diuréticos ocultos",3+(F==="diu"?6:0),"Cl urinario alto: igual que Bartter/Gitelman","","Tamizaje de diuréticos en orina en varias muestras.");
    const git=(loCaU?4:0)+(hipoMg?3:0)+(v.edad==="adu"||v.edad==="nin"?1:0)-(hiCaU?4:0)-(peq?2:0);
    add("Gitelman (NCC)",2+git,(loCaU?"hipocalciuria":"")+(hipoMg?(loCaU?" + ":"")+"hipomagnesemia":""),"tcd","SLC12A3 (AR). Mg oral, KCl, sal libre.");
    const bar=(hiCaU?4:0)+(peq?3:0)+(X==="poli"?3:0)-(loCaU?3:0);
    add(X==="sord"?"Bartter 4 (barttina/ClC-Ka+Kb) con sordera":"Bartter antenatal 1/2 (NKCC2/ROMK)",2+bar+(X==="sord"?4:0),(hiCaU?"hipercalciuria":"")+(X==="poli"?" · polihidramnios":"")+(X==="sord"?" · sordera":""),"asa","Panel genético: SLC12A1, KCNJ1, BSND, CLCNKB, MAGED2.");
    add("Bartter 3 clásico (ClC-Kb)",2+(v.edad==="nin"||v.edad==="pre"||v.edad==="lac"?2:0)+(!loCaU&&!hiCaU?1:0)+(hipoMg?1:0),"inicio en la infancia, calciuria variable","asa","CLCNKB (AR); puede parecer Gitelman.");
    if(v.edad==="neo"&&X==="poli"&&v.sexo==="m")add("Bartter 5 transitorio (MAGED2)",6,"polihidramnios grave en feto varón","asa","Ligado al X; suele resolverse en semanas.");
    if(Ca!=null&&Ca<8.5&&hiCaU)add("Hipocalcemia AD con patrón Bartter (CaSR activante)",6+(v.pth==="baja"||v.pth==="nl"?2:0),"Ca bajo con Ca urinario alto","asa","CASR; no normalices el Ca (nefrocalcinosis).");
    if(F==="amg"||F==="cis")add("Bartter/Gitelman adquirido por fármaco",6,F==="amg"?"aminoglucósido activa CaSR":"cisplatino daña el TCD","asa","Suele mejorar al retirar el fármaco (Priyadarshi, JAC 2025).")}}}
 /* Hiperpotasemia */
 if(hiperK){
  if(hta&&(renB||v.ren==="nd")&&!aldA)add("Gordon / PHA2 (WNK4, WNK1, KLHL3, CUL3)",5+(acid?2:0)+(hiCaU?1:0)+(renB?2:0)+(F==="cni"?-2:0),"HTA + K alto"+(acid?" + acidosis hiperclorémica":"")+" con renina baja","tcd","Tiazida a dosis baja lo corrige.");
  if(F==="cni"&&hta)add("Gordon adquirido por tacrolimus/ciclosporina",6,"los anticalcineurínicos activan NCC","tcd","Tiazida o ajustar nivel.");
  if(!hta&&(renA||aldA)){add("PHA1 renal (MR, NR3C2)",3+(peq?2:0)+(aldA?2:0),"pérdida de sal con renina y aldosterona altas","col","AD; leve; mejora con la edad. NaCl.");
   add("PHA1 sistémico (ENaC)",2+(peq?3:0)+(aldA?2:0),"forma grave neonatal, también pulmón y sudor","col","AR; cloro en sudor alto; NaCl de por vida.")}
  if(acid&&sinBrecha&&(!N(v.uph)||v.uph<5.6))add("ATR tipo 4 (hipoaldosteronismo)",4+(X==="diab"?3:0)+(aldB?2:0)+(F==="kah"||F==="tmp"||F==="cni"?3:0),"K alto + acidosis hiperclorémica + pH urinario <5.5","col",renB?"Hiporreninémico: diabetes, AINE, CNI.":"Revisa fármacos y cortisol.");
  if(acid&&N(v.uph)&&v.uph>=5.6&&!(hta&&renB)&&!(renA&&aldA))add("ATR distal hiperpotasémica (de voltaje)",5,"K alto con pH urinario >5.5","col","Uropatía obstructiva, drepanocitosis, amilorida, trimetoprim.");
  if(F==="tmp"||F==="kah")add("Efecto de fármaco (bloqueo de ENaC o del eje RAA)",5,"trimetoprim/amilorida/IECA/ARA2/espironolactona","col","Retira o ajusta el fármaco.")}
 /* Acidosis sin brecha */
 if(acid&&sinBrecha&&!hiperK){
  const bauP=N(v.bau)&&v.bau>0,uphA=N(v.uph)&&v.uph>5.5;
  add("ATR distal (tipo 1)",(bauP?3:0)+(uphA?3:0)+(hiCaU?2:0)+(X==="lito"?1:0)+(X==="sjog"?3:0)+(X==="sord"?3:0)+(F==="anf"||F==="li"?2:0),
   (uphA?"pH urinario >5.5":"")+(bauP?" · BAU positiva (NH₄⁺ bajo)":"")+(X==="sjog"?" · Sjögren":"")+(X==="sord"?" · sordera (ATP6V1B1/V0A4)":""),"col",X==="sjog"?"Anti-Ro/La; citrato de potasio.":niño?"Genes SLC4A1, ATP6V1B1, ATP6V0A4. Citrato de K.":"Busca Sjögren, LES, fármacos. Citrato de K.");
  add("ATR proximal (tipo 2)",(N(v.bau)&&v.bau<0?2:0)+(N(v.uph)&&v.uph<5.5?2:0)+(fan>=2?3:0)+(F==="acz"?5:0)+(X==="ojo"?1:0),"BAU negativa con pH urinario ácido"+(fan>=2?" + datos de Fanconi":""),"tcp","FE HCO₃ >15 % con carga de álcali.");
  if(N(v.bau)&&v.bau<0&&fan<2)add("Pérdida digestiva de HCO₃ (diarrea, laxantes)",4,"BAU negativa: NH₄⁺ adecuado","","Historia de evacuaciones; no es tubulopatía.")}
 /* Fanconi y causas */
 if(fan>=2){const causa=[];
  add("Síndrome de Fanconi",2+fan*2,"datos de TCP: "+[v.gluc==="si"?"glucosuria":"",v.aa==="gen"?"aminoaciduria":"",tmpB?"fosfaturia":"",v.b2m!=="nl"?"β2M":""].filter(Boolean).join(", "),"tcp","Busca la causa (abajo).");
  if(peq||X==="cris")add("Cistinosis nefropática (CTNS)",3+(peq?3:0)+(X==="cris"?4:0),"Fanconi en lactante"+(X==="cris"?" con cristales corneales":""),"tcp","Cistina en leucocitos, lámpara de hendidura; cisteamina.");
  if(v.sexo==="m"&&(hiCaU||v.b2m==="muy"))add("Dent (CLCN5/OCRL)",3+(hiCaU?2:0)+(v.b2m==="muy"?3:0)+(X==="lito"?1:0),"varón con β2M muy alta e hipercalciuria","tcp","Ligada al X; proteinuria de bajo peso.");
  if(X==="cata")add("Síndrome de Lowe (OCRL)",7,"cataratas e hipotonía","tcp","Ligado al X.");
  if(["tdf","ifo","amg","cis"].includes(F))add("Fanconi tóxico ("+{tdf:"tenofovir",ifo:"ifosfamida",amg:"aminoglucósido",cis:"cisplatino"}[F]+")",8,"fármaco tóxico del TCP","tcp",F==="tdf"?"Cambia a TAF u otro esquema con infectología.":"Retira si es posible; repón P, K y álcali.");
  if(X==="mm"||(v.edad==="adu"&&F==="no"))add("Cadenas ligeras (mieloma/GMSR)",(X==="mm"?7:2),"Fanconi en adulto sin fármaco","tcp","Cadenas ligeras libres, inmunofijación.")}
 /* Aislados */
 if(v.gluc==="si"&&fan<2&&(!N(v.glu)||v.glu<180))add(F==="isglt2"?"Efecto de iSGLT2":"Glucosuria renal familiar (SGLT2)",6+(F==="isglt2"?3:0),"glucosuria con glucosa sérica normal, sin otros datos de TCP","tcp","SLC5A2; benigna.");
 if(v.aa==="cola")add("Cistinuria",7+(X==="lito"?3:0),"solo cistina y dibásicos","tcp","Nitroprusiato, cristales hexagonales; agua, álcali, tiopronina.");
 if(tmpB&&fan<2){
  if(hiCaU||v.fgf==="bajo")add("HHRH (NaPi-IIc, SLC34A3)",4+(hiCaU?3:0)+(v.fgf==="bajo"?3:0),"fosfaturia con hipercalciuria / FGF23 bajo","tcp","Solo fosfato; el calcitriol está contraindicado.");
  else{add("Raquitismo hipofosfatémico ligado al X (PHEX)",4+(niño?2:0)+(X==="huesos"?3:0)+(v.fgf==="alto"?2:0),"TmP/TFG bajo con Ca urinario normal","tcp","FGF23 alto; burosumab.");
   add("Otros por FGF23: ADHR (FGF23), ARHR (DMP1, ENPP1), osteomalacia oncogénica",2+(v.edad==="adu"?3:0)+(v.fgf==="alto"?2:0),v.edad==="adu"?"inicio en adulto: busca tumor (TIO)":"FGF23 alto sin PHEX","tcp","PET con análogos de somatostatina si es adulto.")}}
 /* Magnesio */
 if(hipoMg){
  if(hiCaU)add("HFHNC (claudinas 16/19)",5+(X==="ojo"?4:0)+(niño?1:0)+(X==="lito"?1:0),"Mg bajo con hipercalciuria"+(X==="ojo"?" y alteración ocular (CLDN19)":""),"asa","CLDN16/CLDN19 (AR); progresa a ERC.");
  if(hipoMgG&&Ca!=null&&Ca<8&&peq)add("Hipomagnesemia con hipocalcemia secundaria (TRPM6)",9,"Mg muy bajo con Ca bajo en lactante","tcd","Mg de por vida a dosis altas (IV al inicio, luego oral).");
  if(F==="ibp"||F==="cni"||F==="cis")add("Hipomagnesemia por fármaco",5,F==="ibp"?"IBP/anti-EGFR":F==="cni"?"anticalcineurínico":"cisplatino","tcd","Retira o cambia si es posible.")}
 /* Calcio */
 if(Ca!=null&&Ca>10.4){if(N(v.caCr)&&v.caCr<0.1)add("Hipercalcemia hipocalciúrica familiar (CaSR)",6+(v.pth!=="alta"?1:0),"Ca alto con calciuria baja","asa","Calcula CCCR (<0.01). No operar.");
  else add("Hiperparatiroidismo primario",5+(v.pth==="alta"?2:0),"Ca alto con calciuria normal o alta","","CCCR >0.02 apoya.")}
 if(Ca!=null&&Ca<8.4&&!(hipoMgG&&peq)){if(hiCaU&&v.pth!=="alta")add("Hipocalcemia autosómica dominante (CaSR activante)",6,"Ca bajo con Ca urinario inapropiadamente alto","asa","Trata solo si hay síntomas.");
  else if(v.pth==="baja")add("Hipoparatiroidismo",4,"Ca bajo con PTH baja","","")}
 /* Agua */
 if(polU&&N(v.na)&&v.na>=135){
  if(v.ddavp==="mas50")add("Deficiencia de AVP (DI central)",8,"la desmopresina concentra la orina >50 %","","RM de hipófisis.");
  else if(v.ddavp==="nada"||v.ddavp==="poco"){add(F==="li"?"Resistencia a la AVP por litio (DI nefrogénica)":(v.sexo==="m"&&niño?"Resistencia a la AVP ligada al X (AVPR2)":"Resistencia a la AVP (DI nefrogénica: AQP2 o adquirida)"),7+(F==="li"?3:0)+(v.ddavp==="nada"?1:-2),v.ddavp==="nada"?"sin respuesta a desmopresina (<10 %)":"respuesta parcial (10–50 %)","col",F==="li"?"Amilorida; valora retirar litio con psiquiatría.":"AVPR2 (ligada al X) o AQP2 (AR/AD). Tiazida, amilorida, AINE, dieta baja en solutos.");
   if(v.ddavp==="poco")add("Deficiencia parcial de AVP (DI central parcial)",5,"la desmopresina sube la Uosm 10–50 %","","La prueba no separa bien las formas parciales: copeptina estimulada (salina hipertónica o arginina).");
   if(hipoK||(Ca!=null&&Ca>10.4))add("Resistencia a la AVP por hipopotasemia o hipercalcemia",4,"trastorno electrolítico","col","Corrige K o Ca.")}
  else add("Poliuria hipotónica: falta prueba de desmopresina",3,"Uosm <300","","Copeptina basal >21.4 pmol/L sin restricción = nefrogénica.");
  if(v.na<137&&N(v.uosm)&&v.uosm<150)add("Polidipsia primaria",3,"orina muy diluida con Na bajo-normal","","Copeptina estimulada (salina hipertónica).")}
 if(N(v.na)&&v.na<133&&N(v.uosm)&&v.uosm>150&&!polU){
  if(v.adh==="baja")add("SIADH nefrogénico (V2 activante, NSIAD)",7+(v.sexo==="m"&&peq?2:0),"hiponatremia con orina concentrada y ADH indetectable","col","AVPR2; restricción de agua o urea.");
  else add("SIADH (ADH presente)",4,"hiponatremia con orina concentrada","","Descarta hipotiroidismo e insuficiencia suprarrenal.")}
 o.L=o.L.filter(z=>z.s>0).sort((a,b)=>b.s-a.s);return o}
TB.patron=patron;
const defPatron={id:"tub_patron",titulo:"Diagnóstico por patrón",
 intro:"Captura lo que tengas; deja vacío lo que no midas. Ordena el diferencial por compatibilidad. Ejemplo cargado: Gitelman. No sustituye la prueba genética.",
 campos:PCAMPOS,
 calc:v=>{const o=patron(v),R=[];const fl=o.f;
  R.push({lab:"Patrón",val:[fl.hipoK?"K bajo":fl.hiperK?"K alto":"K normal",fl.alc?"alcalosis":fl.acid?"acidosis":"pH/HCO₃ normal",fl.hipoMg?"Mg bajo":"",fl.hiCaU?"hipercalciuria":fl.loCaU?"hipocalciuria":"",o.fan>=2?"TCP":""].filter(Boolean).join(" · "),nivel:"warn"});
  if(o.ag!=null)R.push({lab:"Brecha aniónica sérica",val:o.ag,u:"mEq/L",d:0,nivel:o.ag>16?"bad":"ok",nota:o.ag>16?"Brecha alta: no es acidosis tubular pura; busca otra causa.":"Normal (≤16)."});
  R.push({lab:"Datos de Fanconi",val:o.fan+" de 5",nivel:o.fan>=2?"bad":"ok",nota:"Glucosuria, aminoaciduria, fosfaturia, β2M, acidosis con pH urinario ácido."});
  if(!o.L.length)R.push({lab:"Diferencial",val:"sin patrón tubular claro",nivel:"ok",nota:"Revisa los datos clave: K, HCO₃, Mg, Ca urinario y TA."});
  const mx=o.L.length?o.L[0].s:1;o.L.slice(0,7).forEach((z,i)=>R.push({lab:(i+1)+". "+z.n,val:Math.round(100*z.s/mx)+" %",nivel:i===0?"bad":z.s>=mx*0.6?"warn":"",nota:(z.por.filter(Boolean).join("; ")||"")+(z.sig?" → "+z.sig:"")}));
  return R},
 pantalla:(x,v,R)=>{const o=patron(v),s=(o.L[0]||{}).seg||"";x.save();x.setTransform(2,0,0,2,0,0);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);nefrona(x,s,0);
  pB(x,72,0,88,96,TPAL.scr,"#23405c");pTxt(x,"DIFERENCIAL",76,3,TPAL.amar,6);
  o.L.slice(0,5).forEach((z,i)=>{const w=Math.round(80*z.s/(o.L[0].s||1));pB(x,76,14+i*16,w,5,i?"#2d5a80":TPAL.rojo);pTxt(x,z.n.split(" (")[0].split(" /")[0].slice(0,21),76,20+i*16,i?TPAL.txt:TPAL.amar,5)});
  if(!o.L.length)pTxt(x,"sin patrón",80,40,TPAL.dim,6);x.restore()},
 formula:"Reglas (CCN 7.ª ed. y consensos): <b>K bajo + alcalosis</b> → TA y renina; con renina alta, Cl urinario (<20 vómito; ≥20 Bartter/Gitelman/diuréticos) y Ca urinario (bajo = Gitelman, alto = Bartter). <b>K alto</b>: HTA + renina baja = Gordon; renina y aldo altas = PHA1. <b>Acidosis sin brecha</b>: K, pH urinario y NH₄⁺ urinario separan ATR 1, 2 y 4 (el Core Curriculum AJKD 2025 prefiere NH₄⁺ en orina de 24 h o brecha osmolal a la BAU; aquí la BAU se usa como aproximación). Fanconi = ≥2 datos de TCP. Hipercalciuria (Ca/Cr mg/mg, límite superior aproximado): <7 meses 0.8; 7–18 meses 0.6; 19 meses–6 años 0.42; 7–17 años 0.25; adulto 0.2. Hipocalciuria: <0.07 mg/mg (= 0.2 mmol/mmol, KDIGO Gitelman).",
 ref:"CCN 7.ª ed.; Konrad, Kidney Int 2021 (Bartter); Blanchard, Kidney Int 2017 (Gitelman); Trepiccione, NDT 2021 (ATRd); Bonner y Hladik, AJKD 2025;85:501 (ATR, Core Curriculum); Bökenkamp, NDT 2025 (Dent); Haffner, Nat Rev Nephrol 2025 (XLH); Sargent, J Pediatr 1993 (Ca/Cr por edad)."};

/* ---------- 3. Tablas rápidas para el examen ---------- */
const ttl=(x,s,c)=>{pFondo(x);pTit(x,s,c||TPAL.amar)};
const TABLAS=[
 {titulo:"Bartter frente a Gitelman",intro:"Toca una fila para resaltarla. Truco: asa = Bartter = calciuria alta; tiazida = Gitelman = calciuria baja y Mg bajo.",
  cols:["","Bartter","Gitelman"],
  filas:[["Segmento","Rama ascendente gruesa","TCD"],["Lo imita","Furosemida","Tiazida"],["Genes","SLC12A1 (1), KCNJ1 (2), CLCNKB (3), BSND (4a), CLCNKA+B (4b), MAGED2 (5, ligado al X)","SLC12A3 (AR)"],
   ["Edad","Antenatal o lactante (el 3 en la infancia)","Adolescente o adulto"],["Polihidramnios","Sí (1, 2, 4, 5)","No"],["Ca urinario","Alto o normal","Bajo (<0.2 mmol/mmol)"],["Nefrocalcinosis","Frecuente (1, 2)","No"],
   ["Mg sérico","Normal (bajo a veces en el 3)","Bajo (FE Mg >4 %)"],["Poliuria/hipostenuria","Marcada","Leve"],["PGE2 urinaria","Muy alta","Normal"],["Tratamiento","NaCl, KCl, AINE (indometacina), con protección gástrica","Sal libre, Mg oral, KCl; ahorradores de K si falta"],
   ["Meta","K ≈3.0 mEq/L; no buscar la normalidad","K 3.0 mEq/L y Mg 0.6 mmol/L (1.46 mg/dL)"]],
  nota:"Ambos: K bajo, alcalosis, renina y aldosterona altas, TA normal o baja, Cl urinario alto. Diuréticos ocultos y vómito (Cl urinario <20) son los grandes imitadores.",
  ref:"Konrad M, Kidney Int 2021;99:324 (ERKNet Bartter) · Blanchard A, Kidney Int 2017;91:24 (KDIGO Gitelman) · CCN 7.ª ed.",
  dib:(x,f,s)=>{pFondo(x);nefrona(x,(f/30|0)%2?"tcd":"asa",f);const k=(f/30|0)%2;dibTrp(x,k?TRS.tcd[0]:TRS.asa[0],f)}},
 {titulo:"ATR tipos 1, 2 y 4",intro:"Primero confirma acidosis con brecha aniónica normal. Luego K, pH urinario y NH₄⁺ urinario (mejor que la BAU) separan los tipos.",
  cols:["","Tipo 1 (distal)","Tipo 2 (proximal)","Tipo 4"],
  filas:[["Defecto","Secreción de H⁺ (intercalada α)","Reabsorción de HCO₃⁻ (TCP)","Hipoaldosteronismo o resistencia"],["K sérico","Bajo","Bajo (empeora con álcali)","Alto"],
   ["HCO₃ sérico","Puede ser <10","14–20 (umbral)","17–22"],["pH urinario en acidosis",">5.5 (a menudo >6)","<5.5 bajo el umbral","<5.5 casi siempre"],["NH₄⁺ urinario (24 h o brecha osmolal)","Bajo (<40 mEq/d; brecha <150)","Adecuado o algo bajo","Bajo (el K alto frena la amoniogénesis)"],["BAU (poco fiable)","Positiva","Negativa","Positiva"],
   ["FE HCO₃ con carga","<5 %",">15 %","5–10 %"],["Citrato urinario","Muy bajo","Normal o alto","Normal"],["Ca urinario","Alto","Normal","Normal o bajo"],["Nefrocalcinosis/litiasis","Sí","Rara","No"],
   ["Otros","Raquitismo, sordera (ATP6V1B1, ATP6V0A4, FOXI1)","Fanconi, raquitismo, osteomalacia","Diabetes, ERC, fármacos"],["Álcali","≈1–2 mEq/kg/d adulto, más en niños pequeños; sales de K; 3–4 tomas o liberación prolongada (ADV7103) cada 12 h","Hasta 20 mEq/kg/d + K (corrige el K antes); tiazida ayuda","Poco; corrige el K (dieta, diurético, quelante, fludrocortisona)"]],
  nota:"Tipo 3 = mixta por déficit de anhidrasa carbónica II (osteopetrosis, calcificación cerebral). ATR distal hiperpotasémica (de voltaje): pH urinario >6 con K alto (obstrucción, drepanocitosis, amilorida). Si hay duda (ATR distal incompleta): furosemida + fludrocortisona o NH₄Cl; el pH no baja de 5.3.",
  ref:"Trepiccione F, NDT 2021;36:1585 (ERKNet/ESPN ATRd) · Bonner R, Hladik G, AJKD 2025;85:501 (Core Curriculum ATR) · Giglio S, J Nephrol 2021;34:2073 (ADV7103) · CCN 7.ª ed.",
  dib:(x,f)=>{ttl(x,"pH URINARIO EN ACIDOSIS");[["T1",6.6,TPAL.rojo],["T2",5.2,TPAL.azul],["T4",5.1,TPAL.verde]].forEach(([l,u,c],i)=>{const y=20+i*24;pTxt(x,l,4,y,c,7);pB(x,22,y+2,130,6,"#16243a");
   const X=22+Math.round((u-4.5)/3*130);x.fillStyle=c;x.fillRect(22,y+2,Math.max(2,Math.round((X-22)*Math.min(1,(f%40)/20))),6)});
   const X55=22+Math.round((5.5-4.5)/3*130);x.fillStyle=TPAL.blanco;x.fillRect(X55,14,1,70);pTxt(x,"5.5",X55-6,86,TPAL.blanco,6)}},
 {titulo:"Seudohiperaldosteronismos y afines",intro:"Con HTA y K bajo, mira renina y aldosterona. Con HTA y K ALTO piensa en Gordon.",
  cols:["","Renina","Aldo","Gen · herencia","Tratamiento"],
  filas:[["Liddle","Baja","Baja","SCNN1B/G (raro SCNN1A) · AD","Amilorida o triamtereno + poca sal"],["AME / regaliz","Baja","Baja","HSD11B2 · AR","Espironolactona/eplerenona, poca sal, K; ± dexametasona; dejar regaliz"],
   ["GRA (FH-I)","Baja","Alta","Quimera CYP11B1/B2 · AD (diagnóstico genético)","Glucocorticoide a dosis baja o antagonista MR; angio-RM cerebral desde la pubertad"],["Geller (MR S810L)","Baja","Baja","NR3C2 activante · AD","Empeora en el embarazo; la espironolactona lo activa"],
   ["HSC 11β/17α","Baja","Baja","CYP11B1 / CYP17A1 · AR","Glucocorticoide"],["Gordon (PHA2)","Baja","Normal o alta","WNK4, WNK1, KLHL3, CUL3","Tiazida a dosis baja (K ALTO, acidosis)"],
   ["Aldosteronismo primario","Baja","Alta","KCNJ5 y otros (somáticos)","Cirugía o antagonista MR"],["PHA1 (contraste)","Alta","Alta","NR3C2 AD / SCNN1 AR","NaCl; K alto, TA baja"]],
  nota:"Liddle no responde a espironolactona porque el defecto está en ENaC, no en el MR. AME: cociente (THF + alo-THF)/THE urinario alto. GRA: 18-oxo y 18-hidroxicortisol altos; la supresión con dexametasona ya cedió el paso a la prueba genética.",
  ref:"CCN 7.ª ed. · KDIGO/ERKNet: consensos de tubulopatías",
  dib:(x,f)=>{pFondo(x);nefrona(x,"col",f);dibTrp(x,(f/40|0)%2?TRS.col[1]:TRS.col[0],f)}},
 {titulo:"Fanconi, Dent, cistinosis y Lowe",intro:"Todas dañan el TCP. Distingue por edad, sexo, ojos y calciuria.",
  cols:["","Cistinosis","Dent","Lowe","Tóxico (TDF, ifosfamida)"],
  filas:[["Gen · herencia","CTNS · AR","CLCN5 / OCRL · ligada al X","OCRL · ligada al X","Adquirido"],["Inicio","6–12 meses","Infancia, varones","Al nacer","Exposición"],
   ["Fanconi","Completo y grave","Incompleto (acidosis rara)","Completo","Completo o parcial"],["Hipercalciuria","No","Sí (≈90 % en Europa; 50–70 % en Asia), nefrocalcinosis","Variable","No"],["Clave extra","Cristales corneales, hipotiroidismo","β2M muy alta, proteinuria \"nefrótica\" sin albúmina baja","Cataratas, hipotonía, retraso","TDF: dolor óseo; ifosfamida: niños"],
   ["Tratamiento","Cisteamina oral y en gotas de por vida","Agua, citrato; tiazida e IECA no de rutina; vitamina D nativa si falta, nunca calcitriol","Sintomático","Retirar o cambiar (TDF → TAF)"]],
  nota:"Otras causas de Fanconi: mieloma (cadenas ligeras κ), Wilson, galactosemia, tirosinemia, intolerancia a la fructosa, Fanconi-Bickel (GLUT2), HNF4A, plomo y cadmio, aminoglucósidos, valproato, deferasirox.",
  ref:"Bökenkamp A, NDT 2025;40:852 (Dent) · Levtchenko E, Clin Kidney J 2022 (cistinosis) · CCN 7.ª ed.",
  dib:(x,f)=>{pFondo(x);nefrona(x,"tcp",f);celula(x,72,88,"Fanconi",COL.tcp);[["glu","#ffe08a"],["aa","#9ad0a0"],["PO₄",TPAL.morado],["HCO₃",C_AG],["β2M","#e8e08a"]].forEach(([l,c],i)=>{
   const t=((f+i*5)%30)/30;const X=80+i*16,Y=Math.round(16+t*0);x.fillStyle=c;x.fillRect(X,14+Math.round(Math.sin((f+i*7)/4)*3),3,3);pTxt(x,l,X-2,22,c,5)});pTxt(x,"no se reabsorben",80,40,TPAL.ink,6)}}];
TB.TABLAS=TABLAS;

/* ---------- 4. Calculadoras tubulares ---------- */
const nv=(c,t)=>c?"bad":t?"warn":"ok";
const defTmP={id:"tub_tmp",titulo:"TRP y TmP/TFG",intro:"Orina y sangre en ayuno (segunda orina de la mañana). Mismas unidades en orina y suero.",
 campos:[{k:"pp",lab:"P sérico",u:"mg/dL",v:2.2,step:0.1},{k:"up",lab:"P urinario",u:"mg/dL",v:40},{k:"scr",lab:"Cr sérica",u:"mg/dL",v:0.4,step:0.01},{k:"ucr",lab:"Cr urinaria",u:"mg/dL",v:60},
  {k:"ed",lab:"Edad",v:"adu",opts:[["adu","Adulto (≥16 años)"],["ado","12–15 años"],["nin","6 meses–11 años"],["lac","<6 meses"]]}],
 calc:v=>{const trp=1-(v.up*v.scr)/(v.pp*v.ucr);if(!isFinite(trp))throw 0;const tmp=trp<=0.86?trp*v.pp:0.3*trp/(1-0.8*trp)*v.pp;const sim=v.pp-v.up*v.scr/v.ucr;
  const lo={adu:2.5,ado:3.6,nin:3.6,lac:4.4}[v.ed]||2.5,bajo=tmp<lo,hp=v.pp<({adu:2.5,ado:2.9,nin:3.7,lac:4.5}[v.ed]||2.5);
  return[{lab:"TRP",val:trp*100,u:"%",d:1,nivel:nv(trp<0.85&&hp,trp<0.85),nota:"Normal 85–95 %. Con hipofosfatemia, TRP <85 % = pérdida renal."},
   {lab:"TmP/TFG (Kenny-Glen)",val:tmp,u:"mg/dL",d:2,nivel:nv(bajo&&hp,bajo),nota:"= "+tN(tmp/3.1,2)+" mmol/L. Límite inferior usado: "+tN(lo,1)+" mg/dL. Referencia (Payne 1998): adulto 0.80–1.35 mmol/L (2.5–4.2 mg/dL); <3 meses 1.43–3.43; 3–6 meses 1.48–3.30; 6 meses–2 años 1.15–2.60; 2–15 años 1.15–2.44 mmol/L."},
   {lab:"TmP/TFG simplificada",val:sim,u:"mg/dL",d:2,nivel:"",nota:"P − (Up × Crs / Cru). Igual a la anterior si TRP ≤86 %."},
   {lab:"Interpretación",val:bajo&&hp?"pérdida renal de fosfato":hp?"hipofosfatemia de causa no renal":"sin pérdida renal",nivel:nv(bajo&&hp,hp),nota:bajo&&hp?"Mide FGF23: alto (XLH, ADHR, TIO) frente a bajo (HHRH, Fanconi).":hp?"Ingesta baja, redistribución, déficit de vitamina D.":""}]},
 pantalla:(x,v,R)=>{x.save();x.setTransform(2,0,0,2,0,0);pB(x,0,0,160,96,TPAL.scr,"#23405c");pTxt(x,"Nomograma (Walton-Bijvoet)",4,2,TPAL.amar,6);
  const X=p=>18+p/8*136,Y=t=>84-(t-0.5)/0.5*70;pB(x,18,14,136,70,"#07182a","#23405c");
  [1,2,3,4,5,6,7].forEach(p=>{x.fillStyle="#1a3550";x.fillRect(Math.round(X(p)),14,1,70);pTxt(x,String(p),Math.round(X(p))-2,86,TPAL.dim,5)});
  [0.6,0.8,1].forEach(t=>pTxt(x,t.toFixed(1),2,Math.round(Y(t))-2,TPAL.dim,5));
  [2.5,4.2].forEach(tm=>{for(let p=0.5;p<8;p+=0.05){const t=tm/p<=0.86?tm/p:null;let tt=t;if(t==null){const a=tm/p/0.3;tt=a/(1+0.8*a)}if(tt>0.5&&tt<=1){x.fillStyle=TPAL.ok;x.fillRect(Math.round(X(p)),Math.round(Y(tt)),1,1)}}});
  const trp=1-(v.up*v.scr)/(v.pp*v.ucr);if(isFinite(trp)){const px=Math.round(X(tCl(v.pp,0,8))),py=Math.round(Y(tCl(trp,0.5,1)));x.fillStyle=TPAL.amar;x.fillRect(px-1,py-1,3,3)}
  pTxt(x,"P sérico mg/dL →",90,8,TPAL.dim,5);pTxt(x,"verde: TmP 2.5 y 4.2",22,16,TPAL.ok,5);x.restore()},
 formula:"Hipofosfatemia por edad (mg/dL, límite inferior aproximado): <6 meses 4.5; 1–11 años 3.7; 12–15 años 2.9; adulto 2.5. Los rangos pediátricos de TmP/TFG son previos a la creatinina estandarizada (IDMS); con IDMS son más fiables los percentiles de Pott 2023 (calculadora de la ESPN).<br>TRP = 1 − (Up × Crs)/(Ps × Cru).<br>Si TRP ≤0.86: TmP/TFG = TRP × Ps. Si TRP >0.86: TmP/TFG = [0.3 × TRP / (1 − 0.8 × TRP)] × Ps (Kenny-Glen, equivalente al nomograma de Walton-Bijvoet; Barth, Jones y Payne, Ann Clin Biochem 2000).",
 ref:"Walton RJ, Bijvoet OL. Lancet 1975 · Barth JH y cols. Ann Clin Biochem 2000 · Payne RB, Ann Clin Biochem 1998 (rangos pediátricos) · Haffner D, Nat Rev Nephrol 2025 (XLH)"};
const defFEMg={id:"tub_femg",titulo:"Fracción excretada de Mg",intro:"Solo tiene sentido con hipomagnesemia. Usa Mg en las mismas unidades en orina y suero.",
 campos:[{k:"umg",lab:"Mg urinario",u:"mg/dL",v:6},{k:"pmg",lab:"Mg sérico",u:"mg/dL",v:1.2,step:0.1},{k:"ucr",lab:"Cr urinaria",u:"mg/dL",v:100},{k:"pcr",lab:"Cr sérica",u:"mg/dL",v:0.8,step:0.01}],
 calc:v=>{const fe=v.umg*v.pcr/(0.7*v.pmg*v.ucr)*100;if(!isFinite(fe))throw 0;const bajo=v.pmg<1.7;
  return[{lab:"FE Mg",val:fe,u:"%",d:1,nivel:!bajo?"":fe>4?"bad":fe>2?"warn":"ok",nota:"0.7 = fracción ultrafiltrable del Mg sérico."},
   {lab:"Interpretación",val:!bajo?"Mg normal: no interpretable":fe>4?"pérdida renal":fe>2?"zona gris (renal probable)":"pérdida extrarrenal",nivel:!bajo?"":fe>2?"bad":"ok",
    nota:!bajo?"":fe>2?"Gitelman, HFHNC, TRPM6, fármacos (IBP renal leve, cisplatino, CNI, anti-EGFR, diuréticos), alcohol.":"Diarrea, malabsorción, IBP (intestinal), redistribución."}]},
 formula:"FE Mg = (UMg × PCr) / (0.7 × PMg × UCr) × 100. KDIGO Gitelman: >4 % = pérdida renal inapropiada. CCN: >2 % con TFG normal sugiere pérdida renal; <2 % extrarrenal.",ref:"Blanchard A, Kidney Int 2017 · CCN 7.ª ed."};
const defFEHCO3={id:"tub_fehco3",titulo:"FE de HCO₃ con carga de álcali",intro:"Da álcali (NaHCO₃ IV u oral) hasta que el HCO₃ sérico llegue a 22–24; entonces mide orina y sangre.",
 campos:[{k:"uh",lab:"HCO₃ urinario",u:"mEq/L",v:45},{k:"ph",lab:"HCO₃ sérico",u:"mEq/L",v:23},{k:"ucr",lab:"Cr urinaria",u:"mg/dL",v:40},{k:"pcr",lab:"Cr sérica",u:"mg/dL",v:0.5,step:0.01}],
 calc:v=>{const fe=v.uh*v.pcr/(v.ph*v.ucr)*100;if(!isFinite(fe))throw 0;const norm=v.ph>=20;
  return[{lab:"FE HCO₃",val:fe,u:"%",d:1,nivel:fe>15?"bad":fe>5?"warn":"ok"},{lab:"Interpretación",val:!norm?"aún sin carga suficiente":fe>15?"ATR proximal (tipo 2)":fe>5?"ATR tipo 4 o mixta (5–15 %)":"ATR distal (<5 %)",nivel:!norm?"warn":fe>15?"bad":"warn",
   nota:!norm?"Con HCO₃ sérico bajo, el TCP proximal reabsorbe todo y la FE sale baja aun en ATR 2.":"Normal <5 %."}]},
 formula:"FE HCO₃ = (UHCO₃ × PCr) / (PHCO₃ × UCr) × 100, medida con HCO₃ sérico normalizado.",ref:"CCN 7.ª ed. · Trepiccione F, NDT 2021"};
const defTTKG={id:"tub_ttkg",titulo:"TTKG y K/Cr urinario",intro:"⚠️ El TTKG ya no se recomienda: supone que no se reabsorben osmoles en el colector medular, y la urea sí se recicla. Prefiere K/Cr urinario.",
 campos:[{k:"uk",lab:"K urinario",u:"mEq/L",v:30},{k:"pk",lab:"K sérico",u:"mEq/L",v:2.8,step:0.1},{k:"uo",lab:"Osm urinaria",u:"mOsm/kg",v:500},{k:"po",lab:"Osm sérica",u:"mOsm/kg",v:290},{k:"ucr",lab:"Cr urinaria",u:"mg/dL",v:80},{k:"una",lab:"Na urinario",u:"mEq/L",v:60}],
 calc:v=>{const tt=(v.uk/v.pk)/(v.uo/v.po),kcr=v.uk/(v.ucr*88.4/1000),kg=v.uk/(v.ucr/100);if(!isFinite(tt)||!isFinite(kcr))throw 0;const hipo=v.pk<3.5,hiper=v.pk>5.2,valido=v.uo>v.po&&v.una>25;
  return[{lab:"K/Cr urinario",val:kcr,u:"mmol/mmol",d:2,nivel:hipo?(kcr>2?"bad":kcr>1.5?"warn":"ok"):"",nota:"= "+tN(kg,0)+" mEq/g. Con K bajo: >2.0 mmol/mmol pérdida renal (KDIGO Gitelman); <1.5 extrarrenal."},
   {lab:"TTKG (histórico)",val:tt,d:1,nivel:"warn",nota:(valido?"":"No válido: requiere Uosm > Posm y Na urinario >25. ")+(hipo?"Con K bajo, >3 sugería pérdida renal.":hiper?"Con K alto, <7 sugería poca acción de aldosterona.":"")+" Solo para leer artículos viejos."}]},
 formula:"K/Cr (mmol/mmol) = K urinario / (Cr urinaria mg/dL × 0.0884). TTKG = (Uk/Pk)/(Uosm/Posm).",ref:"Kamel KS, Halperin ML. Curr Opin Nephrol Hypertens 2011 · Blanchard A, Kidney Int 2017"};
const defCaCr={id:"tub_cacr",titulo:"Ca/Cr urinario y CCCR",intro:"Ca/Cr en orina aislada para calciuria; CCCR para separar HHF de hiperparatiroidismo primario.",
 campos:[{k:"uca",lab:"Ca urinario",u:"mg/dL",v:4},{k:"ucr",lab:"Cr urinaria",u:"mg/dL",v:110},{k:"sca",lab:"Ca sérico",u:"mg/dL",v:10.9,step:0.1},{k:"scr",lab:"Cr sérica",u:"mg/dL",v:0.7,step:0.01},
  {k:"ed",lab:"Edad",v:"adu",opts:[["adu","Adulto"],["nin","7–17 años"],["pre","19 meses–6 años"],["lac","7–18 meses"],["neo","<7 meses"]]}],
 calc:v=>{const r=v.uca/v.ucr,mm=r/0.354,cc=(v.uca*v.scr)/(v.sca*v.ucr),u=CAU[v.ed]||0.2;if(!isFinite(r)||!isFinite(cc))throw 0;
  return[{lab:"Ca/Cr",val:r,u:"mg/mg",d:3,nivel:r>u?"bad":r<0.07?"warn":"ok",nota:"= "+tN(mm,2)+" mmol/mmol. Hipercalciuria >"+u+" mg/mg; hipocalciuria <0.07 mg/mg (0.2 mmol/mmol)."},
   {lab:"CCCR",val:cc,d:4,nivel:v.sca>10.4?(cc<0.01?"bad":cc>0.02?"warn":"warn"):"",nota:v.sca>10.4?(cc<0.01?"<0.01: HHF probable (CASR, GNA11, AP2S1).":cc>0.02?">0.02: hiperparatiroidismo primario probable.":"0.01–0.02: zona gris; estudio genético.") :"Solo se interpreta con hipercalcemia."}]},
 formula:"Ca/Cr (mg/mg) = Ca urinario / Cr urinaria; × 2.83 = mmol/mmol. Límite superior aproximado (mg/mg): <7 meses 0.8; 7–18 meses 0.6; 19 meses–6 años 0.42; 7–17 años 0.25; adulto 0.2 (varía por población: usa el de tu laboratorio). CCCR = (Ca orina × Cr suero)/(Ca suero × Cr orina). Asegura vitamina D normal y sin tiazida ni litio.",ref:"CCN 7.ª ed. · Sargent JD, J Pediatr 1993 (Ca/Cr por edad)"};
const defBAU={id:"tub_bau",titulo:"Brecha aniónica urinaria",intro:"⚠️ Estimación indirecta y poco fiable del NH₄⁺ (Core Curriculum AJKD 2025 no la recomienda). Prefiere NH₄⁺ en orina de 24 h (<40 mEq/d = bajo) o la brecha osmolal. Solo en acidosis sin brecha y con volemia corregida.",
 campos:[{k:"una",lab:"Na urinario",u:"mEq/L",v:40},{k:"uk",lab:"K urinario",u:"mEq/L",v:30},{k:"ucl",lab:"Cl urinario",u:"mEq/L",v:55},{k:"uph",lab:"pH urinario",v:6.4,step:0.1}],
 calc:v=>{const b=v.una+v.uk-v.ucl;return[{lab:"BAU",val:b,u:"mEq/L",d:0,nivel:b>0?"bad":"ok",nota:b>0?"Positiva: NH₄⁺ bajo → ATR distal o tipo 4.":"Negativa: NH₄⁺ adecuado → diarrea o ATR proximal."},
  {lab:"Con el pH urinario",val:b>0&&v.uph>5.5?"ATR distal (tipo 1)":b>0?"ATR tipo 4 probable":v.uph>5.5?"diarrea con NH₃ alto o ATR 2 sobre el umbral":"diarrea o ATR 2 bajo el umbral",nivel:"warn"},
  {lab:"Limitación",val:"falla con cetonas, hipurato, bicarbonaturia, hipovolemia (Na urinario <20) y en lactantes",nivel:"",nota:"Usa NH₄⁺ directo o la brecha osmolal urinaria."}]},
 formula:"BAU = Na + K − Cl (orina). En acidosis con NH₄⁺ adecuado suele ser negativa (−20 a −50 mEq/L).",ref:"CCN 7.ª ed. · Bonner R, Hladik G, AJKD 2025;85:501"};
const defUOG={id:"tub_uog",titulo:"NH₄⁺ por brecha osmolal urinaria",intro:"Más fiable que la BAU con cetonas, hipurato (tolueno) o fármacos aniónicos.",
 campos:[{k:"uo",lab:"Osm urinaria medida",u:"mOsm/kg",v:420},{k:"una",lab:"Na urinario",u:"mEq/L",v:40},{k:"uk",lab:"K urinario",u:"mEq/L",v:30},{k:"uurea",lab:"N ureico urinario",u:"mg/dL",v:600},{k:"uglu",lab:"Glucosa urinaria",u:"mg/dL",v:0}],
 calc:v=>{const calc=2*(v.una+v.uk)+v.uurea/2.8+v.uglu/18,g=v.uo-calc;if(!isFinite(g))throw 0;
  return[{lab:"Osm urinaria calculada",val:calc,u:"mOsm/kg",d:0,nivel:""},{lab:"Brecha osmolal urinaria",val:g,u:"mOsm/kg",d:0,nivel:g<100?"bad":g<150?"warn":"ok",nota:g<150?"<150: NH₄⁺ insuficiente para la acidosis (ATR distal o tipo 4).":"Adecuada para acidosis (≥150): diarrea o ATR proximal."},
   {lab:"NH₄⁺ urinario estimado",val:Math.max(0,g/2),u:"mEq/L",d:0,nivel:"",nota:"≈ brecha / 2 (NH₄⁺ acompañado de su anión)."}]},
 formula:"Brecha = Osm medida − [2 × (Na + K) + N ureico (mg/dL)/2.8 + glucosa (mg/dL)/18]. NH₄⁺ ≈ brecha/2. Si tu laboratorio reporta urea (no nitrógeno ureico), divide la urea entre 6 en vez de 2.8.",ref:"CCN 7.ª ed. · Kamel KS, Halperin ML · Bonner R, Hladik G, AJKD 2025;85:501"};
const defCit={id:"tub_cit",titulo:"Citrato urinario",intro:"Orina de 24 h. La hipocitraturia es la huella de la acidosis intracelular del TCP (ATR distal, hipopotasemia).",
 campos:[{k:"cit",lab:"Citrato urinario",u:"mg/24 h",v:150},{k:"vol",lab:"Volumen",u:"L/24 h",v:1.6,step:0.1},{k:"sx",lab:"Sexo",v:"f",opts:[["f","Mujer"],["m","Hombre"]]}],
 calc:v=>{const mmol=v.cit/192,conc=v.cit/v.vol;if(!isFinite(conc))throw 0;const bajo=v.cit<320;
  return[{lab:"Citrato",val:v.cit,u:"mg/24 h",d:0,nivel:v.cit<100?"bad":bajo?"warn":"ok",nota:"= "+tN(mmol,2)+" mmol/24 h. Hipocitraturia <320 mg/día (algunos usan <550 mujer, <450 hombre)."},
   {lab:"Concentración",val:conc,u:"mg/L",d:0,nivel:""},
   {lab:"Lectura",val:v.cit<100?"muy baja: ATR distal típica":bajo?"baja: ATR distal incompleta, hipopotasemia, diarrea, dieta":"normal: ATR proximal no la baja",nivel:v.cit<100?"bad":bajo?"warn":"ok",nota:"Tratamiento: citrato de potasio (no de sodio: el Na aumenta la calciuria)."}]},
 formula:"Peso molecular del citrato 192 g/mol: mg ÷ 192 = mmol.",ref:"CCN 7.ª ed. · Trepiccione F, NDT 2021"};
const CALCS=[["🦴","TRP y TmP/TFG","fosfaturia; nomograma",defTmP],["🧲","FE de Mg","renal o extrarrenal",defFEMg],["🧪","FE de HCO₃","ATR proximal con carga",defFEHCO3],["🍌","TTKG y K/Cr","con advertencia",defTTKG],
 ["🥛","Ca/Cr y CCCR","calciuria; HHF",defCaCr],["⚖️","Brecha aniónica urinaria","NH₄⁺ indirecto",defBAU],["🧫","NH₄⁺ por brecha osmolal","cuando la BAU falla",defUOG],["🍋","Citrato urinario","hipocitraturia",defCit]];

/* ---------- 5. Casos interactivos con estado ---------- */
const mv=(s,o)=>Object.assign(s,o);
const lvR=(v,a,b,c,d)=>v<a||v>d?"bad":v<b||v>c?"warn":"ok";
const MON={k:["K⁺",s=>tN(s.k,1),s=>lvR(s.k,2.5,3.5,5.2,6.5)],hco3:["HCO₃⁻",s=>tN(s.hco3,0),s=>lvR(s.hco3,12,22,27,35)],ph:["pH",s=>(+s.ph).toFixed(2),s=>lvR(s.ph,7.2,7.35,7.45,7.55)],
 na:["Na⁺",s=>tN(s.na,0),s=>lvR(s.na,125,135,145,155)],cl:["Cl⁻",s=>tN(s.cl,0),s=>lvR(s.cl,90,98,107,118)],mg:["Mg",s=>tN(s.mg,1),s=>lvR(s.mg,1,1.7,2.6,4)],
 ca:["Ca",s=>tN(s.ca,1),s=>lvR(s.ca,7.5,8.5,10.4,12)],p:["P",s=>tN(s.p,1),s=>lvR(s.p,1.5,2.5,5.5,7)],cr:["Cr",s=>tN(s.cr,1),s=>s.cr>1.2?"warn":"ok"],glu:["Glucosa",s=>tN(s.glu,0),s=>"ok"],
 uosm:["Osm orina",s=>tN(s.uosm,0),s=>s.uosm<300?"warn":"ok"],uph:["pH orina",s=>tN(s.uph,1),s=>s.uph>5.5?"warn":"ok"],ta:["TA",s=>s.ta,s=>""],vol:["Uresis",s=>s.vol,s=>""],
 pth:["PTH",s=>s.pth,s=>""],fa:["F. alcalina",s=>s.fa,s=>""],cis:["Cistina orina",s=>s.cis,s=>""],est:["Estado",s=>s.est,s=>s.lv||""]};
const PIERDE={"Na⁺":C_NA,"K⁺":C_K,"Cl⁻":C_CL,"Ca²⁺":C_CA,"Mg²⁺":C_MG,"H⁺":C_H,"HCO₃⁻":C_AG,glu:"#ffe08a",aa:"#9ad0a0","PO₄":TPAL.morado,"β2M":"#e8e08a",agua:"#7fdcff",proteína:"#e8e08a",Cis:"#9ad0a0"};
function caso(id,titulo,intro,st,claves,nodos,fin,ref){st.pierde=st.pierde||[];
 return{id:"tub_"+id,titulo,intro,st,nodos,inicio:"n1",ref,
  monitor:s=>claves.concat(["est"]).filter(k=>s[k]!=null).map(k=>[MON[k][0],String(MON[k][1](s)),MON[k][2](s)]),
  canvas:(x,s)=>{const f=Date.now()/110|0;x.save();x.setTransform(2,0,0,2,0,0);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);nefrona(x,s.seg,f);
   pR(x,71,0,89,96,PXO);pR(x,72,0,88,96,"#14243a");pR(x,72,0,88,10,"#0a1424");pTxt(x,"SE PIERDE EN ORINA",116,2,TPAL.amar,5,{al:"c"});
   const L=s.pierde||[];if(!L.length)pTxt(x,"nada de más",116,16,TPAL.ok,6,{al:"c"});
   L.forEach((p,i)=>{const c=PIERDE[p]||TPAL.txt,X=75+(i%2)*42,Y=12+(i/2|0)*11;pPanel(x,X,Y,40,10,"#1c3450");pBola(x,X+5,Y+5,2,c);pTxt(x,p,X+9,Y+2,c,5,{max:30})});
   /* frasco de orina: más turbia y llena cuanto más se pierde */
   const Y0=12+Math.ceil(Math.max(1,L.length)/2)*11+3,H=Math.max(18,82-Y0),h=Math.min(H-4,6+L.length*5);pR(x,99,Y0,34,H,PXO);pR(x,100,Y0+1,32,H-2,"#2a3a4a");pR(x,98,Y0-2,38,4,"#c0c8d0");pR(x,98,Y0-2,38,1,"#e8f0f8");
   pR(x,100,Y0+H-1-h,32,h,L.length?"#d8c040":"#e8e0a0");pR(x,100,Y0+H-1-h,32,1,"#fff4a0");pR(x,102,Y0+2,2,H-4,"#5a6a7a");
   for(let i=0;i<L.length*2;i++){const hh=pHash(i,7);pR(x,102+hh%28,Y0+H-h+((hh>>>5)%Math.max(1,h-3)),1,1,"#8a7a20")}
   pTxt(x,s.tag||"",116,86,TPAL.txt,5,{al:"c",max:84});x.restore()},
  fin:s=>fin(s)}}
const CASOS=[
caso("bartter","Lactante con poliuria e hipopotasemia",
 "Lactante de 6 meses, nació a las 32 semanas por polihidramnios. Poliuria, vómito ocasional y peso bajo la percentila 3. TA 85/50.",
 {k:2.6,hco3:33,na:132,cl:88,ca:9.8,ta:"85/50",est:"poliuria, falla de medro",lv:"bad",seg:"asa",pierde:["Na⁺","K⁺","Cl⁻","Ca²⁺","agua"]},["k","hco3","na","ca","ta"],{
 n1:{t:"Cl urinario 68 mEq/L, Ca/Cr 1.1 mg/mg, nefrocalcinosis medular. Renina y aldosterona altas. ¿Qué piensas?",op:[
  {t:"Gitelman de inicio temprano por defecto del NCC distal",pts:0,fb:"Gitelman da hipocalciuria y casi nunca empieza antes de nacer. Aquí la calciuria es muy alta."},
  {t:"Bartter antenatal: falla NKCC2 o ROMK en el asa",pts:2,sig:"n2",fb:D("Exacto: polihidramnios, prematurez, hipercalciuria y nefrocalcinosis apuntan a Bartter 1 o 2 (rama ascendente gruesa).","El tipo 2 (ROMK) suele empezar con hiperpotasemia neonatal transitoria. Con sordera piensa en barttina (4a) o ClC-Ka + Kb (4b). MAGED2 (tipo 5) se resuelve en semanas.")},
  {t:"Vómito crónico por estenosis pilórica con alcalosis",pts:0,fb:"El vómito da Cl urinario <20 y no explica la hipercalciuria ni la nefrocalcinosis."}].map(o=>(o.sig=o.sig||"n2",o))},
 n2:{t:"¿Cómo inicias el tratamiento?",op:[
  {t:"Hidroclorotiazida para frenar la hipercalciuria renal",pts:0,sig:"n3",ef:s=>mv(s,{k:2.3,na:128,ta:"70/40",est:"deshidratado",lv:"bad"}),fb:"Error: la tiazida suma pérdida de sal y K en un niño depletado; ERKNet no la recomienda para la calciuria del Bartter."},
  {t:"NaCl y KCl orales con agua libre, sin restringir",pts:1,sig:"n3",ef:s=>mv(s,{k:2.9,hco3:31,est:"aún poliúrico",lv:"warn"}),fb:"Necesario pero insuficiente: la PGE2 alta sigue impulsando la poliuria. ERKNet sugiere agregar un AINE en niños sintomáticos."},
  {t:"NaCl, KCl e indometacina con protección gástrica",pts:2,sig:"n3",ef:s=>mv(s,{k:3.1,hco3:29,na:136,ta:"92/55",est:"gana peso, menos poliuria",lv:"warn",pierde:["Na⁺","K⁺","Ca²⁺"]}),fb:D("Correcto (ERKNet 2021): sal, K y un AINE (indometacina, ibuprofeno o celecoxib) en niños sintomáticos; vigila TFG y tubo digestivo.","Meta realista: K ≈3.0 mEq/L. En prematuros, cuidado con la enterocolitis necrosante: el AINE suele diferirse unas semanas.")}]},
 n3:{t:"A los 2 años, K 3.0 y buen crecimiento. La madre pregunta por otro embarazo. ¿Qué ofreces?",op:[
  {t:"Suspender la indometacina porque ya mejoró el K",pts:0,ef:s=>mv(s,{k:2.6,est:"recae la poliuria",lv:"bad"}),fb:"El AINE suele necesitarse años; al retirarlo vuelve la poliuria. Se reduce en la adolescencia según la clínica."},
  {t:"Nada: el Bartter es esporádico y no se repite",pts:0,fb:"Los tipos 1–4 son autosómicos recesivos: 25 % de riesgo en cada embarazo."},
  {t:"Gen del niño y consejo genético (herencia AR)",pts:2,fb:D("Bien: confirma el gen (SLC12A1, KCNJ1, BSND, CLCNKB o MAGED2). Riesgo de 25 % por embarazo si es AR.","Con el gen conocido es posible el diagnóstico prenatal. MAGED2 es ligado al X y transitorio.")}]}},
 s=>D("Bartter antenatal: asa = furosemida congénita. Hipercalciuria y nefrocalcinosis lo separan de Gitelman.","Tratamiento ERKNet 2021: NaCl, KCl, AINE en niños sintomáticos (con protección gástrica), sin tiazidas; IECA y ahorradores de K solo en casos seleccionados. Meta K ≈3.0."),
 "Konrad M y cols. Kidney Int 2021;99:324-335 (ERKNet Bartter) · CCN 7.ª ed."),

caso("gitelman","Calambres e hipomagnesemia",
 "Mujer de 27 años con calambres, fatiga y parestesias. Trabaja en nutrición deportiva. Niega vómito. TA 100/62.",
 {k:2.9,hco3:31,mg:1.2,ca:9.6,ta:"100/62",est:"calambres, fatiga",lv:"warn",seg:"tcd",pierde:["K⁺","Mg²⁺","Cl⁻","Na⁺"]},["k","hco3","mg","ta"],{
 n1:{t:"Cl urinario 92 mEq/L, Ca/Cr 0.03 mg/mg, FE Mg 6 %, renina alta. ¿Qué haces antes de etiquetarla?",op:[
  {t:"Tamizaje de diuréticos en orina en dos o más muestras",pts:2,sig:"n2",fb:D("Correcto: el uso oculto de tiazida da el mismo perfil. Pide el tamizaje en muestras separadas, sin aviso previo.","KDIGO 2017: el diagnóstico definitivo es genético (dos variantes en SLC12A3). La prueba de tiazida no se recomienda de rutina por riesgo de hipovolemia.")},
  {t:"Prueba con tiazida para ver si cambia la excreción de Cl",pts:0,sig:"n2",fb:"KDIGO 2017 no la recomienda de rutina: riesgo de depleción de volumen; queda para casos dudosos en centros expertos."},
  {t:"TAC de suprarrenales por sospecha de aldosteronismo",pts:0,sig:"n2",fb:"Con TA baja y renina alta no es aldosteronismo primario."}]},
 n2:{t:"Tamizaje negativo en 3 muestras; dos variantes patógenas en SLC12A3. ¿Tratamiento inicial?",op:[
  {t:"Restringir la sal porque la renina está alta",pts:0,sig:"n3",ef:s=>mv(s,{k:2.6,ta:"88/50",est:"mareo ortostático",lv:"bad"}),fb:"Al revés: pierde sal por el NCC. Restringirla empeora la hipovolemia y el hiperaldosteronismo."},
  {t:"Solo KCl a dosis alta; el Mg es secundario",pts:0,sig:"n3",ef:s=>mv(s,{k:3.0,mg:1.1,est:"sigue con calambres",lv:"warn"}),fb:"Sin corregir el Mg el K no se sostiene: el Mg bajo aumenta la secreción de K por ROMK."},
  {t:"Sal libre, Mg oral (sal orgánica) y KCl",pts:2,sig:"n3",ef:s=>mv(s,{k:3.2,mg:1.5,est:"menos calambres",lv:"ok"}),fb:D("Correcto (KDIGO 2017): sal libre, Mg oral repartido en el día y KCl. Metas: K 3.0 mEq/L y Mg 0.6 mmol/L (1.46 mg/dL).","Las sales orgánicas de Mg (citrato, lactato, aspartato) se absorben mejor y dan menos diarrea que el óxido.")}]},
 n3:{t:s=>"Un año después: K "+tN(Math.min(s.k,2.8),1)+" pese a dosis plenas; diarrea con el Mg. ¿Qué agregas?",op:[
  {t:"Furosemida para aumentar la diuresis de K",pts:0,ef:s=>mv(s,{k:2.4,est:"hipopotasemia grave",lv:"bad"}),fb:"La furosemida aumenta la pérdida renal de K y Mg. Contraindicada."},
  {t:"Ahorrador de K (amilorida o espironolactona)",pts:2,ef:s=>mv(s,{k:3.3,est:"estable",lv:"ok"}),fb:D("Opción KDIGO: amilorida, espironolactona o eplerenona, con dosis bajas al inicio y vigilando hipotensión.","Los AINE son otra opción, más en niños; IECA/ARA2 con alto riesgo de hipotensión. Revisa el QT y evita fármacos que lo alarguen.")},
  {t:"Cambiar a cloruro de Mg en tomas pequeñas",pts:1,ef:s=>mv(s,{mg:1.5,est:"tolera el Mg; K aún bajo",lv:"warn"}),fb:"Útil para tolerar el Mg, pero no resuelve el K bajo. Agrega un ahorrador de K."}]}},
 s=>D("Gitelman = tiazida congénita: K y Mg bajos, Ca urinario bajo. Descarta diuréticos ocultos y vómito.","KDIGO 2017: K/Cr urinario >2.0 mmol/mmol, FE Mg >4 %, Ca/Cr <0.2 mmol/mmol (adulto), FE Cl >0.5 %. Condrocalcinosis por Mg bajo. Embarazo: suele requerir más K y Mg."),
 "Blanchard A y cols. Kidney Int 2017;91:24-33 (KDIGO Gitelman) · CCN 7.ª ed."),

caso("liddle","Adolescente con HTA y potasio bajo",
 "Adolescente de 15 años con HTA 158/98 y cefalea. Su padre es hipertenso desde los 20 años. K 3.0, HCO₃ 30.",
 {k:3.0,hco3:30,na:142,ta:"158/98",est:"cefalea",lv:"warn",seg:"col",pierde:["K⁺","H⁺"]},["k","hco3","na","ta"],{
 n1:{t:"Renina suprimida y aldosterona baja. ¿Qué estudias?",op:[
  {t:"Regaliz, cortisol/cortisona en orina y ENaC",pts:2,sig:"n2",fb:D("Exacto: renina y aldosterona bajas = seudohiperaldosteronismo (Liddle, AME o regaliz, HSC, Geller).","AME: cociente (THF + alo-THF)/THE urinario alto; HSD11B2, AR, bajo peso al nacer, nefrocalcinosis. Liddle: SCNN1B o SCNN1G, AD.")},
  {t:"TAC suprarrenal en busca de un aldosteronoma",pts:0,sig:"n2",fb:"Con aldosterona BAJA no es aldosteronismo primario."},
  {t:"Iniciar espironolactona y observar la respuesta",pts:1,sig:"n2",fb:"Responde en la AME, no en Liddle: no los separa bien y retrasa el diagnóstico."}]},
 n2:{t:"Cociente cortisol/cortisona normal, niega regaliz; variante en el motivo PY de SCNN1B. ¿Tratamiento?",op:[
  {t:"IECA junto con un diurético de asa",pts:0,sig:"n3",ef:s=>mv(s,{k:2.6,ta:"148/94",est:"K más bajo",lv:"bad"}),fb:"La renina ya está suprimida (IECA poco útil) y el asa empeora la hipopotasemia."},
  {t:"Espironolactona a dosis plena",pts:0,sig:"n3",ef:s=>mv(s,{ta:"156/96",est:"sin cambio",lv:"warn"}),fb:"No sirve: en Liddle el ENaC está activo sin depender del MR (falla su retiro por Nedd4-2)."},
  {t:"Amilorida y dieta baja en sal",pts:2,sig:"n3",ef:s=>mv(s,{k:4.1,hco3:26,ta:"126/80",est:"TA controlada",lv:"ok",pierde:[]}),fb:D("Correcto: amilorida (o triamtereno) bloquea el ENaC directamente; la restricción de sal potencia el efecto.","Liddle: ganancia de función de ENaC por variantes en el motivo PY de β o γ; el canal no se retira de la membrana.")}]},
 n3:{t:"¿Qué ofreces a la familia?",op:[
  {t:"Genotipar a hermanos y padre (AD)",pts:2,fb:"Bien: 50 % de riesgo por hijo; el tratamiento temprano evita daño de órgano blanco y EVC."},
  {t:"Nada, porque la herencia es recesiva",pts:0,fb:"Liddle es autosómico dominante."},
  {t:"Medir la TA de los hermanos cada año",pts:1,fb:"Útil pero tardío: con el gen conocido el diagnóstico es exacto y temprano."}]}},
 s=>D("HTA + K bajo + renina y aldosterona bajas: Liddle, AME o regaliz. Liddle responde a amilorida, no a espironolactona.","AME: espironolactona/eplerenona ± dexametasona. GRA: aldosterona alta, gen quimérico, suprime con dexametasona; tamizar aneurismas."),
 "CCN 7.ª ed. (seudohiperaldosteronismos)"),

caso("gordon","Hiperpotasemia con hipertensión",
 "Hombre de 24 años con HTA en un chequeo. TFG normal, sin fármacos. Su madre tiene \"potasio alto\".",
 {k:6.2,hco3:18,cl:112,na:139,ta:"150/95",est:"asintomático",lv:"warn",seg:"tcd",pierde:[]},["k","hco3","cl","ta"],{
 n1:{t:"K 6.2, HCO₃ 18, Cl 112 (brecha normal), renina baja, aldosterona normal. ¿Diagnóstico?",op:[
  {t:"PHA1 renal por resistencia del receptor MR",pts:0,sig:"n2",fb:"PHA1 cursa con pérdida de sal, TA baja y renina y aldosterona altas."},
  {t:"ATR tipo 4 por hipoaldosteronismo hiporreninémico",pts:0,sig:"n2",fb:"El hiporreninémico se ve con diabetes o ERC, no con TFG normal a los 24 años y herencia familiar."},
  {t:"Gordon (PHA2): NCC hiperactivo por la vía WNK",pts:2,sig:"n2",fb:D("Exacto: HTA + K alto + acidosis hiperclorémica con TFG normal y renina baja. El NCC hiperactivo retiene NaCl y llega menos Na a ENaC.","Genes: WNK4, WNK1 (AD), KLHL3 (AD o AR), CUL3 (AD, el más grave y precoz, a menudo de novo). También hay hipercalciuria.")}]},
 n2:{t:"¿Tratamiento?",op:[
  {t:"Tiazida a dosis baja, con control del K",pts:2,sig:"n3",ef:s=>mv(s,{k:4.4,hco3:23,cl:106,ta:"124/78",est:"normal",lv:"ok"}),fb:D("Correcto: la tiazida bloquea el NCC hiperactivo y corrige todo, a menudo con dosis bajas.","La sensibilidad exquisita a tiazidas es la huella de Gordon.")},
  {t:"Fludrocortisona para vencer la resistencia",pts:0,sig:"n3",ef:s=>mv(s,{k:6.0,ta:"164/100",lv:"bad",est:"TA peor"}),fb:"No hay resistencia: retiene más sal y sube la TA."},
  {t:"Dieta baja en K y quelante intestinal",pts:1,sig:"n3",ef:s=>mv(s,{k:5.4,est:"HTA persiste",lv:"warn"}),fb:"Baja el K, pero no corrige la HTA ni la acidosis."}]},
 n3:{t:"Otro paciente: niño de 6 años sin antecedentes familiares, K 7.0, HTA grave y talla baja. ¿Gen más probable?",op:[
  {t:"WNK1, con fenotipo leve del adulto",pts:0,fb:"La deleción intrónica de WNK1 suele dar fenotipo leve y tardío."},
  {t:"SLC12A3, que también causa Gitelman",pts:0,fb:"La pérdida de función de SLC12A3 causa Gitelman, el espejo de Gordon."},
  {t:"CUL3, a menudo de novo y más grave",pts:2,fb:"Correcto: CUL3 (pérdida del exón 9) da el fenotipo más grave y precoz; muchas veces de novo."}]}},
 s=>D("Gordon = espejo de Gitelman: HTA, K alto, acidosis hiperclorémica, renina baja; se corrige con tiazida.","El tacrolimus activa NCC y produce un Gordon adquirido en trasplantados (HTA con K alto)."),
 "CCN 7.ª ed. (PHA2/hipertensión hiperpotasémica familiar)"),

caso("atrd","ATR distal en adulta con ojo seco",
 "Mujer de 44 años con boca y ojos secos, debilidad de piernas y un cólico renal previo. K 2.4, HCO₃ 14, Cl 116.",
 {k:2.4,hco3:14,cl:116,na:140,ph:7.28,uph:6.8,est:"debilidad de piernas",lv:"bad",seg:"col",pierde:["K⁺","Ca²⁺"]},["k","hco3","ph","uph"],{
 n1:{t:"Brecha aniónica 10, pH urinario 6.8, brecha osmolal urinaria 70 (NH₄⁺ bajo), citrato urinario 60 mg/día, nefrocalcinosis. ¿Diagnóstico?",op:[
  {t:"ATR proximal con bicarbonaturia por Fanconi",pts:0,sig:"n2",fb:"En la ATR 2 el pH urinario baja de 5.5 cuando el HCO₃ cae bajo el umbral, el NH₄⁺ es adecuado y el citrato es normal."},
  {t:"ATR distal por Sjögren (H⁺-ATPasa)",pts:2,sig:"n2",fb:D("Correcto: acidosis sin brecha, pH urinario >5.5, NH₄⁺ bajo, hipocitraturia y nefrocalcinosis = ATR distal; Sjögren es la causa adquirida más común en adultos.","Mecanismo: autoanticuerpos y pérdida de H⁺-ATPasa en intercaladas α. Otras: LES, hipergammaglobulinemia, anfotericina B, litio, riñón en esponja, obstrucción.")},
  {t:"Diarrea oculta por uso de laxantes",pts:0,sig:"n2",fb:"La diarrea sube el NH₄⁺ urinario (brecha osmolal >150; BAU negativa)."}]},
 n2:{t:"K 2.4 y debilidad. ¿Qué das primero?",op:[
  {t:"Potasio primero, luego citrato de potasio",pts:2,sig:"n3",ef:s=>mv(s,{k:3.4,hco3:18,ph:7.33,est:"recupera fuerza",lv:"warn"}),fb:D("Correcto: repón K antes o junto con el álcali; después, citrato de potasio como base del tratamiento.","ERKNet 2021: el álcali corrige casi todas las complicaciones; adultos ≈1–2 mEq/kg/d en 3–4 tomas (más en niños). Sales de K; la de liberación prolongada (ADV7103) se da cada 12 h.")},
  {t:"Bicarbonato de sodio IV para corregir pronto",pts:0,sig:"n3",ef:s=>mv(s,{k:1.9,hco3:17,est:"parálisis flácida",lv:"bad"}),fb:"Peligroso: el álcali mete K a la célula y empeora la hipopotasemia; puede causar parálisis o arritmia."},
  {t:"Solo vigilar: la acidosis es crónica",pts:0,sig:"n3",ef:s=>mv(s,{k:2.2,est:"sigue débil",lv:"bad"}),fb:"La acidosis crónica causa litiasis, nefrocalcinosis y enfermedad ósea; debe tratarse."}]},
 n3:{t:"¿Qué más estudias?",op:[
  {t:"Sestamibi por hiperparatiroidismo",pts:0,fb:"La nefrocalcinosis se explica por la ATR (hipercalciuria e hipocitraturia)."},
  {t:"Panel de ATP6V1B1 y audiometría",pts:1,fb:"Las formas recesivas aparecen en la infancia; en una adulta con síntomas secos piensa primero en Sjögren."},
  {t:"Anti-Ro/La, Schirmer y biopsia salival",pts:2,ef:s=>mv(s,{est:"Sjögren confirmado",lv:"ok"}),fb:"Bien: confirma Sjögren y busca nefritis intersticial (TFG, sedimento), que puede requerir esteroide."}]}},
 s=>D("ATR distal: pH urinario >5.5 con acidosis, NH₄⁺ urinario bajo, citrato bajo, nefrocalcinosis. Repón K antes del álcali.","Niños: SLC4A1 (AD o AR), ATP6V1B1 (sordera temprana), ATP6V0A4, FOXI1, WDR72. Meta: HCO₃ normal, citrato y calcio urinarios normales, crecimiento normal."),
 "Trepiccione F y cols. NDT 2021;36:1585-1596 (ERKNet/ESPN ATRd) · Bonner R, Hladik G, AJKD 2025;85:501 (Core Curriculum ATR) · CCN 7.ª ed."),

caso("tdf","Fanconi por tenofovir",
 "Hombre de 51 años con VIH indetectable con tenofovir disoproxilo (TDF) desde hace 9 años. Dolor óseo y fractura por estrés.",
 {k:3.1,hco3:19,p:1.7,cr:1.3,glu:94,est:"dolor óseo",lv:"warn",seg:"tcp",pierde:["glu","PO₄","aa","HCO₃⁻","β2M"]},["k","hco3","p","cr","glu"],{
 n1:{t:"P 1.7 mg/dL, TmP/TFG 1.4, glucosuria con glucosa 94, aminoaciduria, β2M alta. ¿Qué es?",op:[
  {t:"Diabetes oculta con nefropatía diabética inicial",pts:0,sig:"n2",fb:"Glucosuria con glucosa normal y fosfaturia = defecto del TCP, no diabetes."},
  {t:"Fanconi por tenofovir (daño mitocondrial)",pts:2,sig:"n2",fb:D("Correcto: el TDF entra al TCP por OAT1, se acumula y daña las mitocondrias: Fanconi y osteomalacia.","Más riesgo con edad, bajo peso, ERC previa e inhibidores de proteasa potenciados (ritonavir, cobicistat). El TAF da niveles plasmáticos mucho menores.")},
  {t:"ATR distal con nefrocalcinosis secundaria",pts:0,sig:"n2",fb:"La glucosuria, aminoaciduria y fosfaturia ubican el daño en el TCP."}]},
 n2:{t:"¿Qué haces con el antirretroviral?",op:[
  {t:"Cambiar TDF por TAF u otro esquema",pts:2,sig:"n3",ef:s=>mv(s,{p:2.6,hco3:22,k:3.6,est:"mejora el dolor",lv:"ok",pierde:["β2M"]}),fb:D("Correcto, junto con infectología: retira el TDF y repón fosfato, vitamina D y álcali si hace falta.","La recuperación tubular puede ser parcial y tardar meses; la TFG puede no volver a la basal.")},
  {t:"Suspender todo el tratamiento antirretroviral",pts:0,sig:"n3",ef:s=>mv(s,{est:"carga viral detectable",lv:"bad"}),fb:"Nunca suspendas el TAR sin sustituto: rebote viral y resistencia."},
  {t:"Seguir con TDF y dar fosfato oral",pts:0,sig:"n3",ef:s=>mv(s,{p:2.0,est:"más fracturas",lv:"bad"}),fb:"Si la causa sigue, la pérdida continúa y la osteomalacia avanza."}]},
 n3:{t:"¿Qué otros fármacos pueden dar Fanconi?",op:[
  {t:"Amilorida, trimetoprim y heparina",pts:0,fb:"Esos causan hiperpotasemia (ATR tipo 4 o bloqueo de ENaC), no Fanconi."},
  {t:"Ifosfamida, aminoglucósidos, deferasirox",pts:2,fb:"Correcto. También cisplatino, valproato, tetraciclinas caducas y metales pesados (plomo, cadmio)."},
  {t:"Litio, demeclociclina y la anfotericina B",pts:0,fb:"El litio y la demeclociclina causan resistencia a la AVP; la anfotericina, ATR distal."}]}},
 s=>D("Fanconi = el TCP deja pasar glucosa, aminoácidos, fosfato, HCO₃ y proteínas pequeñas. Busca el fármaco.","Ifosfamida: sobre todo en niños, puede dar además ATR distal y DI nefrogénica. Mieloma: cadenas ligeras κ con cristales en el TCP."),
 "CCN 7.ª ed. (Fanconi y nefrotoxicidad del TCP)"),

caso("cistinosis","Lactante con Fanconi y fotofobia",
 "Lactante de 11 meses con poliuria, sed intensa, vómito, falla de medro y muñecas anchas. Le molesta la luz.",
 {k:2.8,hco3:15,p:2.2,na:134,est:"falla de medro, raquitismo",lv:"bad",seg:"tcp",pierde:["glu","PO₄","aa","K⁺","HCO₃⁻","agua"]},["k","hco3","p","na"],{
 n1:{t:"Fanconi completo: glucosuria, aminoaciduria, fosfaturia y acidosis. TFG normal. ¿Siguiente estudio?",op:[
  {t:"Cistina leucocitaria, ojo con lámpara y CTNS",pts:2,sig:"n2",fb:D("Correcto: cistina leucocitaria alta, cristales corneales y variantes en CTNS confirman cistinosis nefropática.","Es la causa hereditaria más común de Fanconi en niños. Los cristales corneales pueden faltar antes del año: no los uses para descartar.")},
  {t:"Biopsia renal para buscar cristales de cistina",pts:0,sig:"n2",fb:"Invasiva e innecesaria: el diagnóstico es bioquímico y genético."},
  {t:"Prueba de sudor por sospecha de fibrosis quística",pts:0,sig:"n2",fb:"No explica el Fanconi; la fotofobia y la edad apuntan a cistinosis."}]},
 n2:{t:"Cistina leucocitaria muy alta; CTNS bialélico. ¿Plan?",op:[
  {t:"Trasplante renal temprano para curarla",pts:0,sig:"n3",fb:"El trasplante no cura la enfermedad sistémica y la TFG aún es normal."},
  {t:"Cisteamina oral y en gotas, más reposición",pts:2,sig:"n3",ef:s=>mv(s,{k:3.4,hco3:20,p:3.4,est:"crece mejor",lv:"warn"}),fb:D("Correcto: cisteamina oral de por vida y en gotas (la oral no llega a la córnea). Repón agua, sal, K, fosfato, álcali y vitamina D.","La cisteamina no revierte el Fanconi pero retrasa años la falla renal. La indometacina reduce la poliuria. Vigila tiroides, crecimiento y deglución.")},
  {t:"Solo reposición de electrolitos y agua",pts:1,sig:"n3",ef:s=>mv(s,{k:3.2,hco3:19,est:"falla renal más rápida",lv:"warn"}),fb:"Necesaria, pero sin cisteamina la falla renal llega hacia los 10 años."}]},
 n3:{t:"A los 16 años está trasplantada, con buen injerto. ¿Y la cisteamina?",op:[
  {t:"Solo gotas oftálmicas, sin la oral",pts:0,ef:s=>mv(s,{est:"miopatía y disfagia a los 25",lv:"bad"}),fb:"La forma oral es la que protege músculo, páncreas, tiroides y cerebro."},
  {t:"Suspenderla: el injerto no acumula cistina",pts:0,ef:s=>mv(s,{est:"diabetes e hipotiroidismo",lv:"bad"}),fb:"El injerto no se afecta, pero el resto del cuerpo sí: miopatía, disfagia, diabetes, hipotiroidismo, hipogonadismo."},
  {t:"Continuarla de por vida, oral y en gotas",pts:2,ef:s=>mv(s,{est:"estable",lv:"ok"}),fb:D("Correcto: la cisteamina protege los órganos extrarrenales; la adherencia cae en la adolescencia (la forma cada 12 h ayuda).","Guía de expertos 2022: seguimiento multidisciplinario; fertilidad masculina afectada; tamizar complicaciones endocrinas y neuromusculares.")}]}},
 s=>D("Cistinosis: Fanconi a los 6–12 meses, fotofobia, cistina leucocitaria alta. Cisteamina oral y en gotas de por vida.","Sin tratamiento: falla renal hacia los 10 años. Forma juvenil: proteinuria y falla más tardía; forma ocular: solo córnea."),
 "Levtchenko E y cols. Clin Kidney J 2022;15:1675 · CCN 7.ª ed."),

caso("dent","Varón con proteinuria e hipercalciuria",
 "Niño de 7 años con proteinuria en un examen escolar. Sin edema; albúmina 4.2 g/dL. Un tío materno entró a diálisis a los 40 años.",
 {k:3.9,hco3:24,ca:9.6,p:3.6,est:"proteinuria escolar",lv:"warn",seg:"tcp",pierde:["β2M","proteína","Ca²⁺"]},["k","hco3","ca","p"],{
 n1:{t:"Proteinuria 1.1 g/día, β2-microglobulina urinaria 1000 veces lo normal, Ca/Cr 0.45 mg/mg, nefrocalcinosis. ¿Diagnóstico?",op:[
  {t:"HFHNC por defecto de la claudina 16",pts:0,sig:"n2",fb:"La HFHNC cursa con Mg bajo; la β2M masiva apunta a Dent."},
  {t:"GEFS: necesita biopsia renal y prednisona",pts:0,sig:"n2",fb:"No es nefrótico (albúmina normal): la proteinuria es tubular, de bajo peso molecular."},
  {t:"Dent: proteinuria tubular de bajo peso",pts:2,sig:"n2",fb:D("Correcto: varón con proteinuria de bajo peso y β2M enorme, hipercalciuria y nefrocalcinosis; tío materno afectado (ligado al X).","Dent 1: CLCN5 (≈50–60 %). Dent 2: OCRL (≈15 %); 25–35 % sin variante. Falla renal entre la 3.ª y la 5.ª décadas en 30–80 % de los varones.")}]},
 n2:{t:"¿Qué tratamiento?",op:[
  {t:"Prednisona e inmunosupresión por la proteinuria",pts:0,sig:"n3",ef:s=>mv(s,{est:"efectos adversos sin respuesta",lv:"bad"}),fb:"La proteinuria tubular no responde a esteroides; solo añades toxicidad."},
  {t:"Agua y citrato; sin tiazida de rutina",pts:2,sig:"n3",ef:s=>mv(s,{est:"sin cálculos nuevos",lv:"ok",pierde:["β2M","proteína","Ca²⁺"]}),fb:D("Correcto (Dent 2025): agua y citrato, sobre todo con nefrocalcinosis. Tiazida e IECA no de rutina. Vitamina D nativa solo si falta; nunca calcitriol.","La tiazida baja la calciuria, pero causa hipovolemia e hipopotasemia (más en Dent 2) y no hay datos a largo plazo. IECA/ARA2 no reducen la proteinuria tubular. Vigila vitamina A.")},
  {t:"Tiazida e IECA de rutina para frenar la ERC",pts:0,sig:"n3",ef:s=>mv(s,{k:3.2,est:"hipovolemia, K bajo",lv:"warn"}),fb:"Dent 2025 desaconseja ambos de rutina: sin beneficio probado y con hipovolemia e hipopotasemia."}]},
 n3:{t:"La madre pregunta por su riesgo y el de sus hijas.",op:[
  {t:"Es portadora obligada; hijas 50 % portadoras",pts:2,fb:"Correcto: ligado al X. Las portadoras pueden tener proteinuria de bajo peso o hipercalciuria leve."},
  {t:"Nadie más está en riesgo: la variante es de novo",pts:0,fb:"El tío materno afectado indica herencia por la línea materna."},
  {t:"Todas sus hijas tendrán falla renal",pts:0,fb:"Las mujeres portadoras rara vez llegan a falla renal."}]}},
 s=>D("Dent: varón, proteinuria de bajo peso (β2M enorme), hipercalciuria, nefrocalcinosis. No biopsiar ni dar esteroides.","Marcador preferido: RBP (la β2M se degrada en orina ácida); ≥5 veces lo normal. Dent 2 (OCRL) se superpone con Lowe: CPK y DHL altas, catarata. Portadoras: evalúalas una vez en la adultez."),
 "Bökenkamp A y cols. NDT 2025;40:852-864 (Dent) · CCN 7.ª ed."),

caso("litio","Poliuria con litio",
 "Mujer de 53 años con trastorno bipolar; litio desde hace 15 años (nivel 0.7). Orina 6 L al día y bebe mucho.",
 {na:147,uosm:140,vol:"6 L/día",k:4.0,est:"sed, nicturia",lv:"warn",seg:"col",pierde:["agua"]},["na","uosm","vol"],{
 n1:{t:"Na 147, Uosm 140. Tras desmopresina la Uosm sube a 155 (11 %). ¿Interpretación?",op:[
  {t:"Deficiencia de AVP (DI central)",pts:0,sig:"n2",fb:"En la deficiencia de AVP la desmopresina concentra la orina más de 50 %."},
  {t:"Resistencia a la AVP por litio",pts:2,sig:"n2",fb:D("Correcto: no responde a desmopresina. El litio entra a la célula principal por ENaC, inhibe GSK3β y reduce AQP2.","Nomenclatura 2022: deficiencia de AVP (central) y resistencia a la AVP (nefrogénica). Copeptina basal >21.4 pmol/L sin restricción hídrica = nefrogénica.")},
  {t:"Polidipsia primaria psicógena",pts:0,sig:"n2",fb:"Con Na 147 no es polidipsia: hay déficit de agua."}]},
 n2:{t:"¿Qué indicas?",op:[
  {t:"Desmopresina a dosis altas",pts:0,sig:"n3",ef:s=>mv(s,{na:136,est:"riesgo de hiponatremia",lv:"warn"}),fb:"No responde y, si sigue bebiendo mucho, arriesga hiponatremia."},
  {t:"Restringir líquidos a 1.5 L/día",pts:0,sig:"n3",ef:s=>mv(s,{na:156,est:"hipernatremia, confusión",lv:"bad"}),fb:"Peligroso: sigue orinando 6 L; la restricción causa hipernatremia grave."},
  {t:"Amilorida y valorar alternativa al litio",pts:2,sig:"n3",ef:s=>mv(s,{uosm:230,vol:"3.5 L/día",na:143,est:"menos poliuria",lv:"ok"}),fb:D("Correcto: la amilorida bloquea la entrada de litio por ENaC y mejora la concentración. Decide con psiquiatría si cambia el litio.","La tiazida también reduce la poliuria pero sube el nivel de litio. La resistencia puede persistir aun sin litio tras años de uso.")}]},
 n3:{t:"La operarán de urgencia y estará en ayuno. ¿Qué cuidas?",op:[
  {t:"Solución salina 0.9 % a 80 mL/h fija",pts:0,ef:s=>mv(s,{na:158,est:"hipernatremia",lv:"bad"}),fb:"La SS 0.9 % no repone agua libre y la uresis hipotónica sube el Na."},
  {t:"Líquidos IV según la uresis y Na seriado",pts:2,ef:s=>mv(s,{na:144,est:"Na estable",lv:"ok"}),fb:"Correcto: sin acceso al agua pierde agua libre igual; repón con solución hipotónica (glucosada 5 %) según la uresis y mide el Na cada 4–6 h."},
  {t:"Restringir los líquidos IV para evitar edema",pts:0,ef:s=>mv(s,{na:160,est:"hipernatremia grave",lv:"bad"}),fb:"Restringir agua en la resistencia a la AVP causa hipernatremia rápida."}]}},
 s=>D("Resistencia a la AVP (DI nefrogénica) por litio: no responde a desmopresina; amilorida. En ayuno, repón el agua que orina.","Congénita: AVPR2 (ligada al X, ≈90 %) o AQP2. Tratamiento: dieta baja en sal y proteína, tiazida (± amilorida) y AINE; amilorida en la de litio."),
 "CCN 7.ª ed. · Fenske W, NEJM 2018 · Refardt J, NEJM 2023 (copeptina)"),

caso("hhf","Hipercalcemia con calciuria baja",
 "Mujer de 38 años con Ca 10.9 en un chequeo y PTH 68 pg/mL. Su madre fue operada de paratiroides \"sin curarse\".",
 {ca:10.9,p:2.9,pth:"68 pg/mL",est:"asintomática",lv:"warn",seg:"asa",pierde:[]},["ca","p","pth"],{
 n1:{t:"Vitamina D normal, sin tiazidas. Ca urinario 70 mg/día; CCCR 0.006. ¿Qué piensas?",op:[
  {t:"HHF por pérdida de función del CaSR",pts:2,sig:"n2",fb:D("Correcto: el CaSR \"ciego\" sube el punto de ajuste en paratiroides y riñón; el asa reabsorbe Ca de más.","HHF1 CASR, HHF2 GNA11, HHF3 AP2S1; todas AD. CCCR <0.01 sugiere HHF; >0.02, hiperparatiroidismo primario.")},
  {t:"Hiperparatiroidismo primario: operar",pts:0,sig:"n2",fb:"Con CCCR <0.01 y una madre \"no curada\", la cirugía probablemente fallaría."},
  {t:"Hipercalcemia por exceso de vitamina D",pts:0,sig:"n2",fb:"La vitamina D es normal y la PTH no está suprimida."}]},
 n2:{t:"¿Cómo lo confirmas y qué haces?",op:[
  {t:"Bisfosfonato para bajar el calcio",pts:0,sig:"n3",fb:"Innecesario: la HHF suele ser asintomática y sin daño óseo."},
  {t:"Gen CASR, tamizar familia y no operar",pts:2,sig:"n3",ef:s=>mv(s,{est:"HHF1 confirmada",lv:"ok"}),fb:"Correcto: es benigna; la paratiroidectomía subtotal no la corrige. Los calcimiméticos quedan para casos sintomáticos."},
  {t:"Sestamibi y paratiroidectomía",pts:0,sig:"n3",ef:s=>mv(s,{ca:10.8,est:"operada, Ca igual",lv:"bad"}),fb:"La hipercalcemia persiste: el defecto es del sensor, no de un adenoma."}]},
 n3:{t:"Otra paciente: Ca 7.3, PTH baja-normal, Ca/Cr 0.35 mg/mg, asintomática; su hijo igual. ¿Qué haces?",op:[
  {t:"Calcio y calcitriol hasta normalizar el Ca",pts:0,ef:s=>mv(s,{ca:9.2,est:"nefrocalcinosis",lv:"bad"}),fb:"En la HAD1 subir el Ca aumenta la calciuria: nefrocalcinosis y litiasis."},
  {t:"PTH recombinante de inmediato",pts:0,fb:"No es el primer paso en una paciente asintomática."},
  {t:"Vigilar; tratar solo si hay síntomas",pts:2,fb:D("Correcto: hipocalcemia AD por CaSR activante. Con síntomas, la dosis mínima para quitarlos, no para normalizar el Ca.","Algunas variantes activantes dan patrón Bartter (antes \"Bartter tipo 5\"). Los calcilíticos están en investigación.")}]}},
 s=>D("CaSR: pérdida = HHF (Ca alto, CCCR <0.01, no operar). Ganancia = HAD1 (Ca bajo con calciuria alta, no normalizar).","Hiperparatiroidismo neonatal grave: CASR homocigoto (o hijo afectado de madre sana)."),
 "CCN 7.ª ed. (trastornos del CaSR)"),

caso("xlh","Raquitismo hipofosfatémico",
 "Niña de 3 años con piernas arqueadas y talla baja. Su padre es de baja estatura y tiene abscesos dentales.",
 {p:2.3,ca:9.4,fa:"620 U/L",pth:"normal",est:"piernas arqueadas",lv:"warn",seg:"tcp",pierde:["PO₄"]},["p","ca","fa","pth"],{
 n1:{t:"P 2.3 mg/dL, fosfatasa alcalina 620, Ca y PTH normales, 1,25(OH)₂D normal, TmP/TFG 2.1. ¿Diagnóstico?",op:[
  {t:"HHRH por defecto de NaPi-IIc",pts:0,sig:"n2",fb:"La HHRH tiene calcitriol alto e hipercalciuria; aquí el calcitriol es inapropiadamente normal."},
  {t:"XLH: FGF23 alto por variante en PHEX",pts:2,sig:"n2",fb:D("Correcto: pérdida renal de fosfato con calcitriol inapropiadamente normal y padre afectado (ligado al X dominante).","El FGF23 retira NaPi-IIa/IIc y frena la 1α-hidroxilasa. Abscesos dentales espontáneos y entesopatía son típicos.")},
  {t:"Raquitismo por falta de vitamina D",pts:0,sig:"n2",fb:"Daría PTH alta, Ca bajo o normal y 25-OH-D baja."}]},
 n2:{t:"¿Tratamiento?",op:[
  {t:"Fosfato varias veces al día y calcitriol",pts:1,sig:"n3",ef:s=>mv(s,{p:2.8,est:"mejoría parcial",lv:"warn"}),fb:"Alternativa aceptable si no hay burosumab; vigila nefrocalcinosis, PTH y calciuria."},
  {t:"Burosumab subcutáneo cada 2 semanas",pts:2,sig:"n3",ef:s=>mv(s,{p:3.2,fa:"380 U/L",est:"mejora el raquitismo",lv:"ok"}),fb:D("Correcto (2025, con su corrección): burosumab desde el diagnóstico en niños de 1 a 17 años con signos de raquitismo (deformidad, fosfatasa alcalina alta o radiografía).","El tratamiento convencional (fosfato varias veces al día + calcitriol) es alternativa si no hay acceso; riesgo de nefrocalcinosis e hiperparatiroidismo.")},
  {t:"Fosfato oral solo, sin calcitriol",pts:0,sig:"n3",ef:s=>mv(s,{pth:"alta",est:"hiperparatiroidismo secundario",lv:"bad"}),fb:"El fosfato solo baja el calcio ionizado y estimula la PTH, que aumenta la fosfaturia."}]},
 n3:{t:"Ya con burosumab, el pediatra quiere mantener fosfato y calcitriol. ¿Qué dices?",op:[
  {t:"No: suspenderlos una semana antes",pts:2,fb:D("Correcto: fosfato oral y calcitriol se suspenden 1 semana antes del burosumab. Meta: P en ayuno en el rango bajo-normal.","Vigila P en ayuno, fosfatasa alcalina, PTH, calciuria y ecografía renal.")},
  {t:"Sí, juntos sube más rápido el fósforo",pts:0,ef:s=>mv(s,{p:5.6,est:"hiperfosfatemia",lv:"bad"}),fb:"Combinarlos está contraindicado: riesgo de hiperfosfatemia y calcificación ectópica."},
  {t:"Agregar además una tiazida",pts:0,fb:"No tiene papel en la XLH."}]}},
 s=>D("XLH: P bajo, TmP/TFG bajo, calcitriol inapropiadamente normal, FGF23 alto. Burosumab en niños.","HHRH (SLC34A3): FGF23 bajo, calcitriol alto, hipercalciuria; solo fosfato. TIO en adultos: busca el tumor."),
 "Haffner D y cols. Nat Rev Nephrol 2025;21:330-354 (XLH) · CCN 7.ª ed."),

caso("cistinuria","Litiasis recurrente de cistina",
 "Hombre de 23 años con su tercer cálculo en 2 años. Cristales hexagonales en el sedimento.",
 {uph:5.8,vol:"1.4 L/día",cis:"780 mg/día",est:"tercer cálculo",lv:"warn",seg:"tcp",pierde:["Cis","aa"]},["uph","vol","cis"],{
 n1:{t:"Nitroprusiato positivo; cistina urinaria 780 mg/día. ¿Qué transportador falla?",op:[
  {t:"rBAT/b⁰⁺AT (SLC3A1 o SLC7A9)",pts:2,sig:"n2",fb:D("Correcto: cistinuria (AR); se pierden cistina, ornitina, lisina y arginina, pero solo la cistina precipita.","Tipo A: SLC3A1. Tipo B: SLC7A9 (portadores con cistinuria leve a veces). No es Fanconi.")},
  {t:"Cistinosina lisosomal (CTNS)",pts:0,sig:"n2",fb:"Eso es cistinosis: Fanconi, no litiasis."},
  {t:"Síndrome de Fanconi generalizado",pts:0,sig:"n2",fb:"En el Fanconi hay glucosuria, fosfaturia y aminoaciduria generalizada."}]},
 n2:{t:"Uresis 1.4 L/día, pH urinario 5.8. ¿Plan inicial?",op:[
  {t:"Tiazida y restricción de calcio",pts:0,sig:"n3",ef:s=>mv(s,{est:"nuevo cálculo",lv:"bad"}),fb:"Eso es para hipercalciuria; no cambia la solubilidad de la cistina."},
  {t:"Agua >3 L/día y citrato de K a pH 7.5",pts:2,sig:"n3",ef:s=>mv(s,{uph:7.4,vol:"3.2 L/día",est:"sin cálculos nuevos",lv:"ok"}),fb:D("Correcto: diluir (cistina <250 mg/L) y alcalinizar a pH 7.5–8. Reduce sal y proteína animal.","Servais 2021: uresis ≥3 L/día, incluida la noche; citrato de potasio preferido al de sodio (el Na aumenta la cistinuria). Evita pH >8: precipita fosfato de calcio.")},
  {t:"Alopurinol y acidificar la orina",pts:0,sig:"n3",ef:s=>mv(s,{uph:5.4,est:"nuevo cálculo",lv:"bad"}),fb:"Acidificar baja la solubilidad de la cistina."}]},
 n3:{t:"Un año después, otro cálculo pese a buena adherencia. ¿Qué agregas?",op:[
  {t:"Litotricia en cada episodio, sin más cambios",pts:1,fb:"Resuelve el cálculo, no la recurrencia; además la cistina es dura para la litotricia."},
  {t:"Captopril como primera opción",pts:0,fb:"Evidencia débil; los tioles son el siguiente paso."},
  {t:"Tiopronina, vigilando proteinuria",pts:2,ef:s=>mv(s,{est:"sin recurrencia",lv:"ok"}),fb:D("Correcto: los tioles (tiopronina de elección; D-penicilamina de segunda línea) forman un disulfuro soluble con la cistina.","Vigila proteinuria (nefropatía membranosa), citopenias y piel.")}]}},
 s=>D("Cistinuria: agua (≥3 L/día), álcali a pH 7.5 y tioles si recurre.","Cristales hexagonales = cistina. No confundir con cistinosis (lisosoma, Fanconi)."),
 "Servais A y cols. Kidney Int 2021;99:48-58 · CCN 7.ª ed."),

caso("pha1","Neonato con sal baja y potasio alto",
 "Neonato de 10 días con vómito, poca ganancia de peso y deshidratación. Genitales normales.",
 {na:124,k:8.1,hco3:15,ta:"60/35",est:"deshidratado",lv:"bad",seg:"col",pierde:["Na⁺","Cl⁻"]},["na","k","hco3","ta"],{
 n1:{t:"Na 124, K 8.1, HCO₃ 15. Renina y aldosterona muy altas; 17-OH-progesterona normal. ¿Diagnóstico?",op:[
  {t:"Déficit de aldosterona sintasa (CYP11B2)",pts:0,sig:"n2",fb:"Daría aldosterona baja."},
  {t:"Hiperplasia suprarrenal por 21-hidroxilasa",pts:0,sig:"n2",fb:"La 17-OH-progesterona sería alta y la aldosterona baja."},
  {t:"Seudohipoaldosteronismo tipo 1 (PHA1)",pts:2,sig:"n2",fb:D("Correcto: pérdida de sal con hiperpotasemia pese a aldosterona muy alta = resistencia a la aldosterona.","Descarta antes uropatía obstructiva o infección urinaria, que dan PHA1 secundario transitorio.")}]},
 n2:{t:"¿Tratamiento urgente?",op:[
  {t:"Fludrocortisona e hidrocortisona",pts:0,sig:"n3",ef:s=>mv(s,{k:7.9,est:"sin cambio",lv:"bad"}),fb:"Hay resistencia: el mineralocorticoide no corrige nada."},
  {t:"NaCl a dosis altas y medidas contra el K",pts:2,sig:"n3",ef:s=>mv(s,{na:133,k:5.8,hco3:19,ta:"75/45",est:"hidratado",lv:"warn"}),fb:D("Correcto: carga de NaCl (la forma sistémica puede requerir 20–50 mEq/kg/día) y tratar la hiperpotasemia (calcio, insulina-glucosa, quelantes).","La fludrocortisona no sirve: hay resistencia del MR (renal) o falla el ENaC (sistémico).")},
  {t:"Restringir el sodio para bajar el volumen",pts:0,sig:"n3",ef:s=>mv(s,{na:119,k:8.4,est:"choque",lv:"bad"}),fb:"Pierde sal: restringirla agrava el choque y la hiperpotasemia."}]},
 n3:{t:"Tiene infecciones respiratorias, sudor salado y erupción tipo miliaria. ¿Qué forma es?",op:[
  {t:"Sistémica (ENaC), grave y de por vida",pts:2,fb:D("Correcto: PHA1 sistémico (SCNN1A/B/G, AR): ENaC falla en riñón, pulmón, sudor y colon. Sal y control del K de por vida.","Puede confundirse con fibrosis quística (cloro en sudor alto).")},
  {t:"Renal (MR), leve y que mejora con la edad",pts:0,fb:"La renal (NR3C2, AD) se limita al riñón y mejora con los años."},
  {t:"Fibrosis quística típica, sin relación",pts:1,fb:"Comparte el sudor salado, pero no explica la hiperpotasemia ni la aldosterona alta."}]}},
 s=>D("PHA1: sal baja, K alto, renina y aldosterona altas. Renal (MR, AD) leve; sistémico (ENaC, AR) grave.","Amilorida y trimetoprim imitan el PHA1 al bloquear ENaC."),
 "CCN 7.ª ed. (seudohipoaldosteronismo)")
];
TB.CASOS=CASOS;

/* ---------- 6. Láminas animadas (160×96) ---------- */
const cel=(x,t,c)=>celula(x,0,160,t,c);
const mas=(x,X,Y,c,s)=>{pTxt(x,s||"+",X,Y,c||TPAL.amar,7)};
const cruza=(x,X,f,c,lab,de,a,ph)=>ion(x,X,YM[de],YM[a],f,c,lab,ph||0);
const orina=(x,f,L)=>{L.forEach(([l,c],i)=>{const X=8+i*30,Y=12+((f+i*4)%10);x.fillStyle=c;x.fillRect(X,Y,3,3);pTxt(x,l,X+5,Y-2,c,5)});pTxt(x,"→ ORINA",108,20,TPAL.bad,6)};
const lista=(x,f,L,y0)=>L.forEach(([a,b,c],i)=>{const on=(f/12|0)%L.length===i,Y=(y0||12)+i*15;pPanel(x,2,Y,156,14,on?"#22406a":"#16283f");pTxt(x,a,6,Y+3,c||TPAL.amar,8,{max:40});pTxt(x,b,48,Y+4,on?TPAL.blanco:"#a8c4dc",5,{max:108})});
const LAMINAS=[
 {t:"TCP y síndrome de Fanconi",pasos:[
  {t:"El TCP reabsorbe ≈65 % del Na y del agua, casi toda la glucosa, los aminoácidos y el fosfato, y ≈80 % del HCO₃⁻. La bomba Na/K basolateral pone la energía.",dib:(x,f)=>{cel(x,"TCP NORMAL",COL.tcp);
   [[30,"SGLT2","#e8c15a",[["Na⁺",C_NA],["glu","#ffe08a"]]],[70,"NaPi","#c2a0e8",[["PO₄",TPAL.morado]]],[110,"NHE3","#e07a5a",[["H⁺",C_H]]]].forEach(([X,l,c,io])=>{trp(x,X,29,l,c);io.forEach(([n,cc],i)=>cruza(x,X-4+i*8,f,cc,i?"":n,n==="H⁺"?"c":"l",n==="H⁺"?"l":"c",i*6))});
   pB(x,140,59,9,7,C_NA,TPAL.ink);cruza(x,144,f,C_NA,"","c","s",3)}},
  {t:"Fanconi: falla todo el TCP a la vez. Se pierden glucosa con glucemia normal, aminoácidos, fosfato, HCO₃⁻, ácido úrico y proteínas pequeñas como la β2-microglobulina.",dib:(x,f)=>{cel(x,"FANCONI",TPAL.bad);
   [[30,"SGLT2"],[70,"NaPi"],[110,"NHE3"]].forEach(([X,l])=>{trp(x,X,29,l,"#5a4a4a");pTxt(x,"✕",X-2,26,TPAL.bad,7)});orina(x,f,[["glu","#ffe08a"],["aa","#9ad0a0"],["PO₄",TPAL.morado],["HCO₃",C_AG]])}},
  {t:"Resultado: ATR proximal, hipopotasemia, poliuria y raquitismo u osteomalacia. Causas: cistinosis (lactante), Dent y Lowe (varones), tenofovir, ifosfamida, aminoglucósidos y mieloma.",dib:(x,f)=>{ttl(x,"CAUSAS DE FANCONI");
   lista(x,f,[["Niño","cistinosis (CTNS), Lowe (OCRL)"],["Varón","Dent (CLCN5, OCRL)"],["Fármaco","TDF, ifosfamida, aminoglucósido"],["Adulto","mieloma: cadenas ligeras κ"],["Otros","Wilson, tirosinemia, plomo"]])}},
  {t:"Cistinosis: la cistina queda atrapada en el lisosoma y cristaliza (córnea, riñón, músculo). La cisteamina la convierte en un complejo que sí sale del lisosoma.",dib:(x,f)=>{ttl(x,"CISTINOSIS");pB(x,20,20,120,64,"#c98a6a",TPAL.ink);
   pB(x,50,34,60,36,"#7a3a6a",TPAL.ink);for(let i=0;i<7;i++){x.fillStyle="#e8e8ff";const X=56+(i*13)%48,Y=40+(i*7)%22;x.fillRect(X,Y,4,2);x.fillRect(X+1,Y-1,2,4)}pTxt(x,"lisosoma",56,72,TPAL.txt,5);
   const t=(f%30)/30;x.fillStyle=TPAL.ok;x.fillRect(Math.round(30+t*30),50,3,3);x.fillRect(Math.round(110+t*20),46,3,3);pTxt(x,"cisteamina",24,24,TPAL.ok,5);pTxt(x,"sale →",114,38,TPAL.ok,5)}}]},
 {t:"Asa de Henle y Bartter",pasos:[
  {t:"Rama ascendente gruesa: NKCC2 mete Na⁺, K⁺ y 2 Cl⁻; ROMK recicla K⁺ a la luz; ClC-Kb con barttina saca el Cl⁻. Resultado: luz con voltaje positivo.",dib:(x,f)=>{cel(x,"RAMA ASCENDENTE GRUESA",COL.asa);
   trp(x,40,29,"NKCC2","#f2a65a");[["Na⁺",C_NA],["K⁺",C_K],["Cl⁻",C_CL]].forEach(([n,c],i)=>cruza(x,34+i*6,f,c,i===0?n:"","l","c",i*5));
   trp(x,85,29,"ROMK","#7ad08a");cruza(x,85,f,C_K,"K⁺","c","l",4);trp(x,120,62,"ClC-Kb","#7fb2ff");cruza(x,120,f,C_CL,"Cl⁻","c","s",8);
   [10,60,110,140].forEach((X,i)=>mas(x,X,18+((f+i*3)%4>1?1:0),TPAL.amar))}},
  {t:"El voltaje positivo empuja Ca²⁺ y Mg²⁺ entre las células por las claudinas 16 y 19. Sin NKCC2 (Bartter o furosemida) se pierden Na, K, Ca y Mg.",dib:(x,f)=>{cel(x,"VÍA PARACELULAR",COL.asa);x.fillStyle="#3a1220";x.fillRect(78,29,4,34);x.fillStyle=TPAL.naranja;x.fillRect(79,29,1,34);
   cruza(x,80,f,C_MG,"Mg²⁺","l","s",0);cruza(x,80,f,C_CA,"Ca²⁺","l","s",12);pTxt(x,"claudina 16/19",86,46,TPAL.ink,5);[20,40,120,140].forEach(X=>mas(x,X,18))}},
  {t:"Bartter 1 (NKCC2) y 2 (ROMK): antenatales, con hipercalciuria y nefrocalcinosis. 3 (ClC-Kb): clásico. 4: barttina, con sordera. 5 (MAGED2): transitorio, ligado al X.",dib:(x,f)=>{ttl(x,"TIPOS DE BARTTER");
   lista(x,f,[["1 NKCC2","antenatal, nefrocalcinosis"],["2 ROMK","K alto neonatal transitorio"],["3 ClC-Kb","clásico, variable"],["4 BSND","con sordera"],["5 MAGED2","transitorio, ligado al X"]])}},
  {t:"El CaSR basolateral frena el asa cuando sube el Ca: se pierde más Ca. Pérdida de función: HHF (Ca alto, calciuria baja). Ganancia: HAD1, a veces con patrón Bartter.",dib:(x,f)=>{cel(x,"CaSR",TPAL.blanco);trp(x,80,62,"CaSR",TPAL.blanco);cruza(x,80,f,C_CA,"Ca²⁺","s","c",0);
   trp(x,40,29,"NKCC2","#f2a65a");if((f/8|0)%2)pTxt(x,"✕",38,26,TPAL.bad,7);pTxt(x,"Ca alto → frena",96,40,TPAL.ink,5)}}]},
 {t:"TCD y Gitelman",pasos:[
  {t:"El TCD reabsorbe 5–10 % del Na con el NCC (sensible a tiazidas). TRPM6 hace el ajuste fino del Mg. Sin NCC: Gitelman, igual que una tiazida crónica.",dib:(x,f)=>{cel(x,"TCD",COL.tcd);
   trp(x,45,29,"NCC","#4f9de8");cruza(x,42,f,C_NA,"Na⁺","l","c",0);cruza(x,49,f,C_CL,"Cl⁻","l","c",6);trp(x,110,29,"TRPM6","#f08a24");cruza(x,110,f,C_MG,"Mg²⁺","l","c",3)}},
  {t:"Gitelman: K bajo, alcalosis, Mg bajo (menos TRPM6) e hipocalciuria (más reabsorción de Ca en TCP y TCD). Metas KDIGO: K 3.0 mEq/L y Mg 0.6 mmol/L.",dib:(x,f)=>{cel(x,"GITELMAN",TPAL.bad);trp(x,45,29,"NCC","#5a4a4a");pTxt(x,"✕",43,26,TPAL.bad,7);
   orina(x,f,[["Na⁺",C_NA],["K⁺",C_K],["Mg²⁺",C_MG]]);cruza(x,124,f,C_CA,"","l","s",0);pTxt(x,"Ca²⁺ se queda",150,67,C_CA,5,{al:"r"})}},
  {t:"Gordon (PHA2): WNK activa SPAK y este al NCC; KLHL3–CUL3 degradan WNK. Si fallan, NCC hiperactivo: HTA, K alto, acidosis. La tiazida lo corrige.",dib:(x,f)=>{ttl(x,"VÍA WNK → NCC");
   const B=[["KLHL3-CUL3",8,TPAL.morado],["WNK1/4",48,"#e07ad0"],["SPAK",88,TPAL.naranja],["NCC",124,"#4f9de8"]];B.forEach(([l,X,c],i)=>{pB(x,X,40,30,14,c,TPAL.ink);pTxt(x,l.slice(0,9),X+2,44,TPAL.ink,5);if(i)flechaT(x,X-8,47,X-1)});
   if((f/10|0)%2){pTxt(x,"✕",20,30,TPAL.bad,7);pTxt(x,"NCC ↑↑ = Gordon",40,70,TPAL.bad,7)}else pTxt(x,"degrada WNK",8,30,TPAL.dim,5)}}]},
 {t:"Colector: ENaC, Liddle, PHA1 y amilorida",pasos:[
  {t:"Célula principal: la aldosterona activa el MR; ENaC mete Na⁺ y deja la luz negativa; eso saca K⁺ por ROMK y ayuda a secretar H⁺ en la intercalada.",dib:(x,f)=>{cel(x,"CÉLULA PRINCIPAL",COL.col);
   trp(x,40,29,"ENaC","#f5d33a");cruza(x,40,f,C_NA,"Na⁺","l","c",0);trp(x,90,29,"ROMK","#7ad08a");cruza(x,90,f,C_K,"K⁺","c","l",5);pB(x,120,40,18,10,TPAL.rojo,TPAL.ink);pTxt(x,"MR",123,42,TPAL.ink,6);
   [14,64,130].forEach(X=>pTxt(x,"−",X,18,TPAL.azul,8))}},
  {t:"Liddle: ENaC no se retira de la membrana (falla Nedd4-2) y entra Na de más: HTA, K bajo, renina y aldosterona bajas. La amilorida lo tapa; la espironolactona no.",dib:(x,f)=>{cel(x,"LIDDLE",TPAL.bad);[30,50,70].forEach((X,i)=>{trp(x,X,29,"","#f5d33a");cruza(x,X,f,C_NA,i?"":"Na⁺↑","l","c",i*5)});
   trp(x,110,29,"ROMK","#7ad08a");cruza(x,110,f,C_K,"K⁺","c","l",3);if((f/10|0)%2)pTxt(x,"amilorida ⊣",86,48,TPAL.ok,6)}},
  {t:"PHA1: falla el MR (renal, AD, leve) o el ENaC (sistémico, AR, grave): pierde sal, K alto, renina y aldosterona altas. Amilorida y trimetoprim lo imitan.",dib:(x,f)=>{cel(x,"PHA1",TPAL.bad);trp(x,40,29,"ENaC","#5a4a4a");pTxt(x,"✕",38,26,TPAL.bad,7);orina(x,f,[["Na⁺",C_NA],["Cl⁻",C_CL]]);
   pTxt(x,"K⁺ se queda",90,44,TPAL.bad,6);pTxt(x,"aldo ↑↑",90,70,TPAL.amar,6)}},
  {t:"AME y regaliz: sin 11β-HSD2 el cortisol activa el MR. Renina y aldosterona bajas con HTA. Trata con espironolactona o eplerenona.",dib:(x,f)=>{ttl(x,"11β-HSD2 PROTEGE AL MR");
   pB(x,10,40,40,14,"#c2a0e8",TPAL.ink);pTxt(x,"cortisol",13,44,TPAL.ink,5);pB(x,62,40,36,14,(f/10|0)%2?"#5a4a4a":TPAL.ok,TPAL.ink);pTxt(x,"11βHSD2",64,44,TPAL.ink,5);
   pB(x,112,40,36,14,TPAL.rojo,TPAL.ink);pTxt(x,"MR",124,44,TPAL.ink,6);flechaT(x,52,47,60);flechaT(x,100,47,110);pTxt(x,(f/10|0)%2?"bloqueada: AME/regaliz":"cortisol → cortisona",30,70,(f/10|0)%2?TPAL.bad:TPAL.ok,6)}}]},
 {t:"ATR 1, 2 y 4: mecanismos",pasos:[
  {t:"ATR 1 (distal): la intercalada α no secreta H⁺ (H⁺-ATPasa o AE1). El pH urinario nunca baja de 5.5, el NH₄⁺ es bajo y hay hipocitraturia y nefrocalcinosis.",dib:(x,f)=>{cel(x,"INTERCALADA α · ATR 1",TPAL.bad);trp(x,50,29,"H⁺-ATP","#5a4a4a");pTxt(x,"✕",48,26,TPAL.bad,7);
   trp(x,110,62,"AE1","#2f7de1");cruza(x,110,f,C_AG,"HCO₃⁻","c","s",0);pTxt(x,"pH orina >5.5",90,14,TPAL.bad,6)}},
  {t:"ATR 2 (proximal): el TCP no recupera el HCO₃⁻ hasta que el sérico cae bajo el umbral (≈15–18). Entonces la orina se acidifica bien (pH <5.5).",dib:(x,f)=>{ttl(x,"UMBRAL PROXIMAL");const h=24-((f/3|0)%12);pTxt(x,"HCO₃ sérico "+h,10,16,TPAL.txt,7);pB(x,10,30,140,8,"#16243a");x.fillStyle=TPAL.azul;x.fillRect(10,30,Math.round(h/24*140),8);
   const um=Math.round(16/24*140)+10;x.fillStyle=TPAL.amar;x.fillRect(um,26,1,16);pTxt(x,"umbral",um-12,44,TPAL.amar,5);pTxt(x,h>16?"bicarbonaturia: pH orina >6":"orina ácida: pH <5.5",10,60,h>16?TPAL.bad:TPAL.ok,7)}},
  {t:"ATR 4: falta aldosterona o su acción. El K alto frena la amoniogénesis: poco NH₄⁺, pero la orina puede acidificarse (pH <5.5). Acidosis leve.",dib:(x,f)=>{ttl(x,"ATR 4: K ALTO ⊣ NH₄⁺");pB(x,10,30,40,16,TPAL.verde,TPAL.ink);pTxt(x,"aldo ↓",14,35,TPAL.ink,6);flechaT(x,52,38,62);
   pB(x,64,30,36,16,TPAL.bad,TPAL.ink);pTxt(x,"K⁺ ↑",70,35,TPAL.ink,6);flechaT(x,102,38,112);pB(x,114,30,40,16,"#5a4a4a",TPAL.ink);pTxt(x,"NH₄⁺ ↓",118,35,TPAL.txt,6);
   const n=1+((f/6|0)%3);for(let i=0;i<n;i++){x.fillStyle=TPAL.morado;x.fillRect(120+i*10,60,4,4)}pTxt(x,"NH₄⁺ bajo, pH orina <5.5",20,70,TPAL.amar,6)}},
  {t:"Resumen: pH urinario >5.5 con acidosis y NH₄⁺ bajo = distal. NH₄⁺ adecuado = proximal o diarrea. K alto con pH <5.5 = tipo 4. Citrato bajo y nefrocalcinosis = distal.",dib:(x,f)=>{ttl(x,"RESUMEN");lista(x,f,[["T1","K↓ · pH>5.5 · NH₄⁺↓ · cálculos",TPAL.rojo],["T2","K↓ · pH<5.5 · NH₄⁺ ok · Fanconi",TPAL.azul],["T4","K↑ · pH<5.5 · NH₄⁺↓ · leve",TPAL.verde]],18)}}]},
 {t:"Agua: V2, AQP2, resistencia a la AVP y NSIAD",pasos:[
  {t:"La vasopresina se une al V2 basolateral, sube el AMPc e inserta AQP2 en la membrana apical: el agua sale de la luz y la orina se concentra.",dib:(x,f)=>{cel(x,"CÉLULA PRINCIPAL · AGUA",COL.col);trp(x,110,62,"V2","#c2a0e8");cruza(x,110,f,"#c2a0e8","ADH","s","c",0);
   [40,60].forEach((X,i)=>{trp(x,X,29,i?"":"AQP2","#7fdcff");cruza(x,X,f,"#7fdcff",i?"":"H₂O","l","s",i*6)})}},
  {t:"Resistencia a la AVP (antes DI nefrogénica): falla V2 (ligada al X, ≈90 %) o AQP2. Orina diluida sin respuesta a desmopresina. Litio, hipercalcemia e hipopotasemia la imitan.",dib:(x,f)=>{cel(x,"RESISTENCIA A AVP",TPAL.bad);trp(x,110,62,"V2","#5a4a4a");pTxt(x,"✕",108,59,TPAL.bad,7);orina(x,f,[["H₂O","#7fdcff"],["H₂O","#7fdcff"],["H₂O","#7fdcff"]])}},
  {t:"SIADH nefrogénico (NSIAD): V2 activado sin ADH. Hiponatremia con orina concentrada y copeptina indetectable, típico en lactantes varones. Restricción hídrica o urea.",dib:(x,f)=>{cel(x,"NSIAD",TPAL.amar);trp(x,110,62,"V2*",TPAL.amar);pTxt(x,"sin ADH",96,70,TPAL.amar,5);
   [40,60,80].forEach((X,i)=>{trp(x,X,29,"","#7fdcff");cruza(x,X,f,"#7fdcff",i?"":"H₂O","l","s",i*4)})}}]}];
function flechaT(x,X1,Y,X2){pFlecha(x,X1,Y,X2,Y,TPAL.blanco)}
TB.LAMINAS=LAMINAS;

/* ---------- 7. Reto rápido: perfil al azar → nombra la tubulopatía ---------- */
const RP=[
 {n:"Bartter antenatal",g:"alc",gen:"SLC12A1 o KCNJ1 (NKCC2/ROMK)",f:()=>["Lactante; nació prematuro con polihidramnios","K "+rf(2.4,3)+" · HCO₃ "+rnd(30,36)+" · Mg "+rf(1.9,2.3),"Ca/Cr "+rf(0.6,1.2,2)+" mg/mg · nefrocalcinosis","TA normal · renina alta · Cl urinario "+rnd(50,90)]},
 {n:"Gitelman",g:"alc",gen:"SLC12A3 (NCC)",f:()=>["Adulta con calambres y fatiga","K "+rf(2.6,3.2)+" · HCO₃ "+rnd(29,33)+" · Mg "+rf(1,1.5),"Ca/Cr "+rf(0.02,0.06,2)+" mg/mg · FE Mg "+rnd(5,9)+" %","TA baja · renina alta · Cl urinario "+rnd(50,100)+" · diuréticos negativos"]},
 {n:"Vómito oculto",g:"alc",gen:"Ninguno: pérdida de HCl gástrico",f:()=>["Adolescente delgada; niega vómito","K "+rf(2.6,3.2)+" · HCO₃ "+rnd(31,38),"Cl urinario "+rnd(5,15)+" mEq/L · Na urinario variable","TA baja · renina alta · erosión dental"]},
 {n:"Liddle",g:"alc",gen:"SCNN1B o SCNN1G (ENaC)",f:()=>["Adolescente con HTA "+rnd(150,170)+"/"+rnd(95,105)+"; padre igual","K "+rf(2.8,3.3)+" · HCO₃ "+rnd(29,33),"Renina suprimida · aldosterona baja","Cortisol/cortisona urinario normal · responde a amilorida"]},
 {n:"Exceso aparente de mineralocorticoides",g:"alc",gen:"HSD11B2 (11β-HSD2)",f:()=>["Niño con bajo peso al nacer, HTA y poliuria","K "+rf(2.5,3.1)+" · HCO₃ "+rnd(29,34),"Renina suprimida · aldosterona baja","Cociente cortisol/cortisona urinario muy alto"]},
 {n:"Hiperaldosteronismo remediable (GRA)",g:"alc",gen:"Quimera CYP11B1/CYP11B2",f:()=>["Mujer de 22 años con HTA; tío con EVC hemorrágico a los 30","K "+rf(3.3,3.9)+" · HCO₃ "+rnd(26,29),"Renina baja · aldosterona alta","La aldosterona se suprime con dexametasona"]},
 {n:"Gordon (PHA2)",g:"k",gen:"WNK4, WNK1, KLHL3 o CUL3",f:()=>["Joven con HTA y TFG normal; madre igual","K "+rf(5.8,6.8)+" · HCO₃ "+rnd(16,19)+" · Cl "+rnd(108,114),"Renina baja · aldosterona normal","Se corrige con tiazida a dosis baja"]},
 {n:"Seudohipoaldosteronismo tipo 1",g:"k",gen:"NR3C2 (MR) o SCNN1A/B/G (ENaC)",f:()=>["Neonato con vómito y deshidratación","Na "+rnd(118,128)+" · K "+rf(7,8.5)+" · HCO₃ "+rnd(13,17),"Renina y aldosterona muy altas","17-OH-progesterona normal · sin respuesta a fludrocortisona"]},
 {n:"ATR tipo 4",g:"k",gen:"Ninguno: hipoaldosteronismo hiporreninémico",f:()=>["Hombre de 64 años con diabetes y TFG 40","K "+rf(5.6,6.4)+" · HCO₃ "+rnd(17,20)+" · brecha normal","pH urinario "+rf(5,5.4)+" · BAU +"+rnd(10,25),"Renina baja · aldosterona baja"]},
 {n:"ATR distal (tipo 1)",g:"acid",gen:"SLC4A1, ATP6V1B1 o ATP6V0A4",f:()=>["Niño con retraso de crecimiento y sordera","K "+rf(2.5,3.2)+" · HCO₃ "+rnd(11,16)+" · brecha normal","pH urinario "+rf(6.4,7.2)+" · BAU +"+rnd(12,30)+" · citrato muy bajo","Nefrocalcinosis medular"]},
 {n:"Cistinosis nefropática",g:"pt",gen:"CTNS (cistinosina)",f:()=>["Lactante de 10 meses con poliuria, raquitismo y fotofobia","K "+rf(2.6,3.2)+" · HCO₃ "+rnd(13,17)+" · P "+rf(1.8,2.6),"Glucosuria con glucosa normal · aminoaciduria","Cistina leucocitaria alta"]},
 {n:"Dent",g:"pt",gen:"CLCN5 u OCRL",f:()=>["Varón de 9 años con proteinuria sin edema","Albúmina normal · β2-microglobulina urinaria ×1000","Ca/Cr "+rf(0.35,0.6,2)+" mg/mg · nefrocalcinosis","Tío materno en diálisis"]},
 {n:"HFHNC (claudinas)",g:"mg",gen:"CLDN16 o CLDN19",f:()=>["Niña con infecciones urinarias y miopía grave","Mg "+rf(0.9,1.4)+" · K normal · PTH alta","Ca/Cr "+rf(0.4,0.8,2)+" mg/mg · nefrocalcinosis","TFG en descenso"]},
 {n:"Hipomagnesemia con hipocalcemia secundaria",g:"mg",gen:"TRPM6",f:()=>["Lactante de 6 semanas con convulsiones","Mg "+rf(0.2,0.6)+" · Ca "+rf(6.2,7.4),"PTH inapropiadamente baja","El calcio solo no corrige; el Mg sí"]},
 {n:"Hipercalcemia hipocalciúrica familiar",g:"ca",gen:"CASR (pérdida de función)",f:()=>["Adulta asintomática; madre operada sin curarse","Ca "+rf(10.6,11.4)+" · P normal","PTH normal o algo alta","CCCR 0.00"+rnd(3,8)]},
 {n:"Hipocalcemia autosómica dominante",g:"ca",gen:"CASR (ganancia de función)",f:()=>["Joven con parestesias leves; hijo igual","Ca "+rf(7,7.8)+" · Mg algo bajo","PTH baja-normal","Ca/Cr "+rf(0.3,0.5,2)+" mg/mg"]},
 {n:"Raquitismo hipofosfatémico ligado al X",g:"p",gen:"PHEX",f:()=>["Niña de 2 años con piernas arqueadas; padre bajo","P "+rf(2,2.6)+" · Ca normal · PTH normal","TmP/TFG bajo · calcitriol normal","FGF23 alto · Ca/Cr normal"]},
 {n:"HHRH (NaPi-IIc)",g:"p",gen:"SLC34A3",f:()=>["Niño con raquitismo y litiasis","P "+rf(2,2.6)+" · TmP/TFG bajo","Calcitriol alto · FGF23 bajo","Ca/Cr "+rf(0.35,0.6,2)+" mg/mg"]},
 {n:"Resistencia a la AVP ligada al X",g:"agua",gen:"AVPR2 (pérdida)",f:()=>["Lactante varón con fiebre y llanto, pañales empapados","Na "+rnd(149,158)+" · Uosm "+rnd(70,150),"Uosm sube <10 % con desmopresina","Copeptina muy alta"]},
 {n:"SIADH nefrogénico",g:"agua",gen:"AVPR2 (ganancia)",f:()=>["Lactante varón con irritabilidad","Na "+rnd(120,128)+" · Uosm "+rnd(400,600),"Euvolémico · tiroides y cortisol normales","Copeptina indetectable"]},
 {n:"Glucosuria renal familiar",g:"pt",gen:"SLC5A2 (SGLT2)",f:()=>["Adulto sano en un examen de empresa","Glucosuria "+rnd(2,10)+" g/día · glucosa "+rnd(80,95),"HbA1c normal · sin aminoaciduria","P, K y HCO₃ normales"]},
 {n:"Cistinuria",g:"pt",gen:"SLC3A1 o SLC7A9",f:()=>["Hombre joven con litiasis recurrente","Cristales hexagonales en el sedimento","Nitroprusiato positivo","Glucosa y P normales en orina"]},
 {n:"Bartter clásico (tipo 3)",g:"alc",gen:"CLCNKB (ClC-Kb)",f:()=>["Niño de 3 años con falla de medro y vómito; sin polihidramnios","K "+rf(2.3,2.9)+" · HCO₃ "+rnd(30,36)+" · Mg "+rf(1.6,2),"Ca/Cr "+rf(0.15,0.4,2)+" mg/mg · sin nefrocalcinosis","TA normal · renina alta · Cl urinario "+rnd(50,90)]},
 {n:"Pérdida digestiva de HCO₃ (diarrea, laxantes)",g:"acid",gen:"Ninguno: pérdida intestinal de HCO₃",f:()=>["Mujer de 30 años, delgada; niega diarrea","K "+rf(2.6,3.2)+" · HCO₃ "+rnd(14,18)+" · brecha normal","pH urinario "+rf(5.6,6.2)+" (NH₃ alto por K bajo)","Brecha osmolal urinaria "+rnd(250,400)+": NH₄⁺ alto"]},
 {n:"ATR proximal aislada",g:"acid",gen:"SLC4A4 (NBCe1)",f:()=>["Niño con talla baja, cataratas, glaucoma y queratopatía","K "+rf(2.8,3.3)+" · HCO₃ "+rnd(12,16)+" · brecha normal","pH urinario "+rf(5,5.4)+" en acidosis; sube a >6.5 con álcali","FE HCO₃ >15 % con carga · sin glucosuria ni fosfaturia"]},
 {n:"Deficiencia de AVP (DI central)",g:"agua",gen:"Adquirida (tumor, cirugía) o AVP (familiar, AD)",f:()=>["Adolescente con poliuria tras cirugía de craneofaringioma","Na "+rnd(146,152)+" · Uosm "+rnd(80,150),"La Uosm sube >50 % con desmopresina","Copeptina baja"]},
 {n:"Polidipsia primaria",g:"agua",gen:"Ninguno: ingesta excesiva de agua",f:()=>["Mujer con esquizofrenia que bebe todo el día","Na "+rnd(131,135)+" · Uosm "+rnd(60,100),"Concentra parcialmente al restringir agua","Copeptina estimulada con salina hipertónica <4.9 pmol/L"]},
 {n:"Hiperparatiroidismo primario",g:"ca",gen:"Adenoma esporádico; MEN1 o CDC73 si es familiar",f:()=>["Mujer de 58 años con litiasis y osteoporosis","Ca "+rf(10.8,11.6)+" · P bajo-normal","PTH alta · vitamina D normal","CCCR 0.0"+rnd(22,40)]},
 {n:"Osteomalacia oncogénica (TIO)",g:"p",gen:"Ninguno: tumor mesenquimatoso que secreta FGF23",f:()=>["Hombre de 50 años con dolor óseo y fracturas; sin familia afectada","P "+rf(1.2,1.9)+" · Ca normal","TmP/TFG bajo · calcitriol bajo-normal","FGF23 alto"]}];
// grupos vecinos: los distractores salen primero del mismo grupo y luego de los vecinos (no triviales)
const VEC={alc:["k","mg"],k:["acid","alc"],acid:["k","pt"],pt:["p","acid"],p:["pt","ca"],mg:["ca","alc"],ca:["mg","p"],agua:["ca","k"]};
// distractores: primero los de longitud parecida (±25 % de la correcta) del mismo grupo, de los vecinos y de todos;
// luego cualquiera. Así el texto más largo no delata la respuesta (el motor ya baraja el orden).
function dist(s,campo,n){const ok=z=>z[campo]!==s[campo==="n"?"dx":"gen"],t=[...s[campo==="n"?"dx":"gen"]].length,cerca=z=>Math.abs([...z[campo]].length-t)<=.25*t;const out=[];
 const P=[RP.filter(r=>r.g===s.g),RP.filter(r=>(VEC[s.g]||[]).includes(r.g)),RP],add=L=>mezcla(L.filter(ok)).forEach(z=>{if(out.length<n&&!out.includes(z[campo]))out.push(z[campo])});
 P.forEach(L=>add(L.filter(cerca)));P.forEach(add);return out}
TB.RP=RP;
const perfil=s=>'<div class="box small case">'+s.lab.map(l=>"• "+esc(l)).join("<br>")+'</div>';
function genReto(){const e=pick(RP);return{dx:e.n,gen:e.gen,g:e.g,lab:e.f()}}
const RETO={id:"tub_reto",titulo:"🎲 Perfil al azar",intro:"Perfil nuevo cada vez. Nombra la tubulopatía y luego su gen. Hazlo en voz alta, como en el examen.",
 st:genReto,inicio:"n1",
 nodos:{
  n1:{t:s=>perfil(s)+"¿Qué tubulopatía es?",op:s=>{const d=dist(s,"n",3);
   return mezcla([{t:s.dx,pts:2,fb:"¡Exacto! "+s.dx+"."}].concat(d.map(z=>({t:z,pts:0,fb:"No. Era "+s.dx+"."}))))},sig:"n2"},
  n2:{t:s=>perfil(s)+"¿Qué gen o mecanismo corresponde a <b>"+esc(s.dx)+"</b>?",op:s=>{const g=dist(s,"gen",3);
   return mezcla([{t:s.gen,pts:2,fb:"Correcto: "+s.gen+"."}].concat(g.map(z=>({t:z,pts:0,fb:"No. Es "+s.gen+"."}))))},sig:"fin"}},
 fin:s=>"<b>"+esc(s.dx)+"</b> · "+esc(s.gen)+'<br><span class="small">Toca ↻ REPETIR para otro perfil.</span>',
 ref:"CCN 7.ª ed.; consensos ERKNet/KDIGO citados en el taller"};
// los nodos del reto usan op como función con sig por opción
RETO.nodos.n1.op=((f)=>s=>f(s).map(o=>(o.sig="n2",o)))(RETO.nodos.n1.op);
RETO.nodos.n2.op=((f)=>s=>f(s).map(o=>(o.sig="fin",o)))(RETO.nodos.n2.op);
TB.genReto=genReto;

/* ---------- Registro ---------- */
taller({id:"tubulo",icon:"🧬",titulo:"Tubulopatías",desc:"mapa de la nefrona, diagnóstico por patrón, tablas, calculadoras, casos, láminas y reto",grupo:"3 · Clínica",orden:90,
 abrir:back=>tMenu("🧬 TUBULOPATÍAS","Para la consulta empieza por <b>Diagnóstico por patrón</b>. Para el examen: el <b>mapa</b> (transportador → enfermedad → gen → fármaco), las tablas y el reto.",[
  {icon:"🗺️",t:"Mapa de la nefrona",d:"toca un segmento y un transportador",fn:b=>mapaNef(b)},
  {icon:"🔎",t:"Diagnóstico por patrón",d:"K, HCO₃, Mg, calciuria, renina, orina → diferencial",fn:b=>tCalc(defPatron,b)},
  {icon:"📋",t:"Tablas rápidas",d:"Bartter/Gitelman, ATR, seudohiperaldosteronismos, Fanconi",fn:b=>tMenu("📋 TABLAS RÁPIDAS","",TABLAS.map(z=>({icon:"📋",t:z.titulo,fn:c=>tTabla(z,c)})),b)},
  {icon:"🧮",t:"Calculadoras",d:"TmP/TFG, FE Mg, FE HCO₃, K/Cr, Ca/Cr, BAU, NH₄⁺, citrato",fn:b=>tMenu("🧮 CALCULADORAS TUBULARES","",CALCS.map(([i,t,d,def])=>({icon:i,t,d,fn:c=>tCalc(def,c)})),b)},
  {icon:"🩺",t:"Casos ("+CASOS.length+")",d:"tus decisiones cambian al paciente",fn:b=>tCasos("Casos de tubulopatías",CASOS,b)},
  {icon:"📖",t:"Láminas ("+LAMINAS.length+")",d:"TCP, asa, TCD, colector, ATR y agua",fn:b=>tMenu("📖 LÁMINAS DE TUBULOPATÍAS","",LAMINAS.map(l=>({icon:"🎞️",t:l.t,fn:c=>tLamina(l.t,l.pasos,c)})),b)},
  {icon:"🎲",t:"Reto rápido",d:"perfil al azar: nombra la tubulopatía y el gen",fn:b=>tCasos("Reto de tubulopatías",[RETO],b)}],back)});
if(typeof window!=="undefined")window.__TUB=TB;
})();
