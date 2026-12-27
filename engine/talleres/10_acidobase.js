/* ================= ⚗️ TALLER: ÁCIDO-BASE =================
   Herramienta de guardia (gasometría completa, calculadoras rápidas) y de estudio (casos con estado, reto al azar, láminas).
   Fórmulas (unificadas con el minijuego FÓRMULAS/CALC de template.html): Henderson-Hasselbalch; Winter ± 2; alcalosis metabólica
   pCO₂ = 40 + 0.7 × ΔHCO₃ (± 2 Berend; ± 5 aceptado); respiratorias 1/3.5 (acidosis) y 2/4 (alcalosis) por cada 10 mmHg;
   BA corregida + 2.5 × (4 − albúmina); Δ/Δ <1 / 1–2 / >2; brecha osmolar >10; BAU; brecha osmolar urinaria (<100 bajo, >150 adecuado).
   Referencias: Comprehensive Clinical Nephrology 7.ª ed.; Berend, de Vries, Gans NEJM 2014;371:1434; KDIGO 2024 ERC;
   ADA 2024 crisis hiperglucémicas; EXTRIP metanol 2015, etilenglicol 2023, salicilatos 2015 y metformina 2015; BICAR-ICU (Lancet 2018) y BICARICU-2 (JAMA 2025). */
(()=>{
const AB={};
const N=x=>x!=null&&x!==""&&isFinite(x);
const L10=Math.log10;
const phDe=(h,pc)=>6.1+L10(h/(0.03*pc));
const hDe=(ph,pc)=>0.03*pc*Math.pow(10,ph-6.1);
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const rf=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const mezcla=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- Analizador (fuente única para calculadora, reto y pistas) ---------- */
const DXN={AMBA:"acidosis metabólica con brecha",AMSB:"acidosis metabólica sin brecha",ALM:"alcalosis metabólica",
 AR:"acidosis respiratoria",ARa:"acidosis respiratoria aguda",ARc:"acidosis respiratoria crónica",ARac:"acidosis respiratoria aguda sobre crónica",
 ALR:"alcalosis respiratoria",ALRa:"alcalosis respiratoria aguda",ALRc:"alcalosis respiratoria crónica",N:"gasometría normal"};
const PRIMN={am:"Acidosis metabólica",alm:"Alcalosis metabólica",ar:"Acidosis respiratoria",alr:"Alcalosis respiratoria",
 mixA:"Acidosis mixta (metabólica + respiratoria)",mixAlk:"Alcalosis mixta (metabólica + respiratoria)",normal:"Sin trastorno primario evidente"};
const ORD=["ARa","ARc","ARac","AR","ALRa","ALRc","ALR","AMBA","AMSB","ALM"];
const dxTxt=c=>{if(!c.length)return"Gasometría normal";const s=c.slice().sort((a,b)=>ORD.indexOf(a)-ORD.indexOf(b)).map(k=>DXN[k]).join(" + ");return s[0].toUpperCase()+s.slice(1)};
AB.dxTxt=dxTxt;

function analiza(v){
 const ph=+v.ph,pc=+v.pco2,h=+v.hco3,o={dx:[],pistas:[]};
 if(!(ph>6.5&&ph<8)||!(pc>3)||!(h>1))return null;
 const agn=N(v.agn)?+v.agn:12,alb=N(v.alb)?+v.alb:null;
 o.phc=phDe(h,pc);o.Hm=Math.pow(10,9-ph);o.Hc=24*pc/h;o.coh=Math.abs(o.phc-ph)<=0.04;
 const acM=h<22,alM=h>26,acR=pc>45,alR=pc<35,dm=(24-h)/24,dr=(pc-40)/40;
 let p;
 if(ph<7.35){p=acM&&acR?"mixA":acM?"am":acR?"ar":(dm>=dr?"am":"ar")}
 else if(ph>7.45){p=alM&&alR?"mixAlk":alM?"alm":alR?"alr":(-dm>=-dr?"alm":"alr")}
 else{if(acM&&alR)p=ph<7.40?"am":"alr";else if(alM&&acR)p=ph>7.40?"alm":"ar";else if(acM)p="am";else if(alM)p="alm";else if(acR)p="ar";else if(alR)p="alr";else p="normal"}
 o.prim=p;
 // brecha aniónica
 if(N(v.na)&&N(v.cl)){o.ag=v.na-v.cl-h;o.agc=alb!=null?o.ag+2.5*(4-alb):o.ag;o.agn=agn;o.agE=o.agc>agn+3;o.agBaja=o.agc<agn-6}
 // compensación
 let comp="",exp="",cod=[];
 if(p==="am"){const e=1.5*h+8;exp="pCO₂ esperada "+tN(e,1)+" ± 2 (Winter)";o.e=[e-2,e+2];comp=pc>e+2?"+AR":pc<e-2?"+ALR":"ok";cod.push(o.agE?"AMBA":"AMSB");if(comp==="+AR")cod.push("AR");if(comp==="+ALR")cod.push("ALR")}
 else if(p==="alm"){const e=40+0.7*(h-24);exp="pCO₂ esperada "+tN(e,1)+" ± 2 (hasta ± 5) = 40 + 0.7 × ΔHCO₃";o.e=[e-5,e+5];o.almGris=Math.abs(pc-e)>2&&Math.abs(pc-e)<=5;comp=pc>e+5?"+AR":pc<e-5?"+ALR":"ok";cod.push("ALM");if(comp==="+AR")cod.push("AR");if(comp==="+ALR")cod.push("ALR")}
 else if(p==="ar"){const a=24+0.1*(pc-40),c=24+0.35*(pc-40);exp="HCO₃ esperado: aguda "+tN(a,1)+" · crónica "+tN(c,1)+" (± 2)";o.e=[a-2,c+2];
  if(h<a-2)comp="+AM";else if(h>c+2)comp="+ALM";else if(Math.abs(h-a)<=2&&Math.abs(h-c)<=2)comp="a/c";else if(Math.abs(h-a)<=2)comp="aguda";else if(Math.abs(h-c)<=2)comp="cronica";else comp="ayc";
  cod.push(comp==="aguda"?"ARa":comp==="cronica"?"ARc":comp==="ayc"?"ARac":"AR");if(comp==="+AM")cod.push(o.agE?"AMBA":"AMSB");if(comp==="+ALM")cod.push("ALM")}
 else if(p==="alr"){const a=24-0.2*(40-pc),c=24-0.4*(40-pc);exp="HCO₃ esperado: aguda "+tN(a,1)+" · crónica "+tN(c,1)+" (± 2)";o.e=[c-2,a+2];
  if(h>a+2)comp="+ALM";else if(h<c-2)comp="+AM";else if(Math.abs(h-a)<=2&&Math.abs(h-c)<=2)comp="a/c";else if(Math.abs(h-a)<=2)comp="aguda";else if(Math.abs(h-c)<=2)comp="cronica";else comp="ayc";
  cod.push(comp==="aguda"?"ALRa":comp==="cronica"?"ALRc":"ALR");if(comp==="+AM")cod.push(o.agE?"AMBA":"AMSB");if(comp==="+ALM")cod.push("ALM")}
 else if(p==="mixA"){exp="Ambos componentes empujan al pH abajo: no se compensan";comp="mix";cod.push(o.agE?"AMBA":"AMSB","AR")}
 else if(p==="mixAlk"){exp="Ambos componentes empujan al pH arriba: no se compensan";comp="mix";cod.push("ALM","ALR")}
 else{exp="pH, pCO₂ y HCO₃ en rango";comp="ok"}
 o.comp=comp;o.exp=exp;
 // delta/delta
 if(o.agE){const dA=o.agc-agn,dH=24-h;o.dA=dA;o.dH=dH;o.dgap=dA-dH;o.hcor=h+dA;
  if(dH>=1){o.dd=dA/dH;o.dcod=o.dd<1?"sb":o.dd<=2?"pura":"alm"}else{o.dd=null;o.dcod="alm"}
  if(!cod.includes("AMBA")){cod=cod.filter(c=>c!=="AMSB");cod.push("AMBA")}
  if(o.dcod==="sb"&&!cod.includes("AMSB"))cod.push("AMSB");
  if(o.dcod==="alm"&&!cod.includes("ALM")&&!/^AR/.test(cod[0]||""))cod.push("ALM");
  // en primario respiratorio con brecha, la clasificación aguda/crónica pierde sentido
  if((p==="ar"||p==="alr")&&!/^\+/.test(comp))o.comp=comp="+AM"; // la brecha alta ya es un trastorno metabólico agregado
  cod=cod.map(c=>({ALRa:"ALR",ALRc:"ALR",ARa:"AR",ARc:"AR",ARac:"AR"}[c]||c))}
 else o.dcod="na";
 o.dx=[...new Set(cod)];
 // osmolar
 if(N(v.osm)&&v.na!=null){const g=N(v.glu)?+v.glu:100,b=N(v.bun)?+v.bun:14,et=N(v.etoh)?+v.etoh:0;o.osmc=2*v.na+g/18+b/2.8+et/3.7;o.og=v.osm-o.osmc;o.ogSup=!N(v.glu)||!N(v.bun)}
 // orina
 if(N(v.una)&&N(v.uk)&&N(v.ucl))o.bau=v.una+v.uk-v.ucl;
 // pistas
 const P=o.pistas;
 if(!o.coh)P.push("pH medido y calculado no coinciden: revisa captura, muestra (¿venosa?) o tiempo de transporte.");
 if(o.agE){if(N(v.lac)&&v.lac>=4)P.push("Lactato ≥4: acidosis láctica (tipo A hipoperfusión; tipo B metformina, linfoma, tiamina, propilenglicol).");
  if(N(v.lac)&&o.agc-o.agn-v.lac>4)P.push("El lactato no explica toda la brecha (sobran "+tN(o.agc-o.agn-v.lac,0)+" mEq/L): busca cetonas, uremia, tóxicos.");
  else if(N(v.lac)&&v.lac>2)P.push("Lactato 2–4: aporta, pero puede no explicar toda la brecha.");
  if(N(v.glu)&&v.glu>=250)P.push("Glucosa alta + brecha: busca cetoacidosis (β-hidroxibutirato ≥3 mmol/L).");
  else if(N(v.glu))P.push("Glucosa <250 + brecha: piensa CAD euglucémica (iSGLT2), cetoacidosis alcohólica o de ayuno, uremia, tóxicos (metanol, etilenglicol, salicilatos), 5-oxoprolina.");
  else P.push("Brecha alta: mide glucosa, cetonas, lactato, creatinina y osmolalidad (cetoacidosis, láctica, uremia, tóxicos, 5-oxoprolina).");
  if(o.og!=null&&o.og>10)P.push("Brecha osmolar alta + brecha aniónica: alcohol tóxico (metanol/etilenglicol) hasta demostrar lo contrario.");
  if(o.og!=null&&o.og>10&&N(v.lac)&&v.lac>=4)P.push("Brecha osmolar + lactato alto en UCI: propilenglicol (lorazepam o diazepam IV en dosis altas).");}
 if(o.agBaja)P.push("Brecha muy baja: hipoalbuminemia, paraproteína IgG catiónica, litio o bromuro (artefacto de cloro).");
 if(p==="am"&&!o.agE)P.push("Sin brecha: diarrea, SS 0.9 %, ATR, ERC temprana, ureterosigmoidostomía. Usa la BAU (NH₄⁺) y el pH urinario.");
 if((p==="alm"||o.dx.includes("ALM"))&&N(v.ucl))P.push(v.ucl<20?"Cl urinario <20: cloro-sensible (vómito, SNG, diurético previo, poshipercapnia). Responde a NaCl + KCl.":"Cl urinario ≥20: cloro-resistente (diurético actual, Bartter/Gitelman, exceso mineralocorticoide si hay HTA, hipopotasemia grave).");
 if(o.almGris)P.push("pCO₂ a 2–5 mmHg de lo esperado: zona gris; decide con la clínica respiratoria.");
 if(p==="alm"&&pc>55)P.push("pCO₂ >55 en alcalosis metabólica: rara como solo compensación; busca acidosis respiratoria agregada.");
 if(o.dx.includes("ALR")&&o.agE)P.push("Alcalosis respiratoria + acidosis con brecha: salicilatos (pide salicilemia) o sepsis.");
 if(N(v.k)&&v.k>5.5&&p==="am"&&!o.agE)P.push("K alto + acidosis sin brecha: ATR tipo 4 (hipoaldosteronismo) o ATR distal por voltaje.");
 if(N(v.k)&&v.k<3.5&&p==="am"&&!o.agE)P.push("K bajo + acidosis sin brecha: diarrea, ATR distal o proximal, acetazolamida.");
 return o}
AB.analiza=analiza;

/* ---------- Pantalla: gasómetro con mapa pH–HCO₃ (Davenport simplificado) ---------- */
const MX=58,MY=6,MW=98,MH=78;
const mX=ph=>MX+(ph-6.9)/0.8*MW,mY=h=>MY+MH-h/50*MH;
const enM=(x,y)=>x>=MX&&x<=MX+MW&&y>=MY&&y<=MY+MH;
function curva(x,pts,c){x.fillStyle=c;pts.forEach(([ph,h])=>{const X=Math.round(mX(ph)),Y=Math.round(mY(h));if(enM(X,Y))x.fillRect(X,Y,1,1)})}
const CUR=[];
(()=>{const am=[],alm=[],ara=[],arc=[],ala=[],alc=[];
 for(let h=3;h<=24;h+=0.1)am.push([phDe(h,1.5*h+8),h]);
 for(let h=24;h<=48;h+=0.1)alm.push([phDe(h,40+0.7*(h-24)),h]);
 for(let p=40;p<=110;p+=0.5){ara.push([phDe(24+0.1*(p-40),p),24+0.1*(p-40)]);arc.push([phDe(24+0.35*(p-40),p),24+0.35*(p-40)])}
 for(let p=40;p>=10;p-=0.25){ala.push([phDe(24-0.2*(40-p),p),24-0.2*(40-p)]);alc.push([phDe(24-0.4*(40-p),p),24-0.4*(40-p)])}
 CUR.push([am,TPAL.rojo,"AM"],[alm,TPAL.naranja,"AlM"],[ara,"#7fb2ff","ARa"],[arc,TPAL.azul,"ARc"],[ala,"#b5f08a","ALa"],[alc,TPAL.verde,"ALc"])})();
function mapa(x,P,t){
 pB(x,MX,MY,MW,MH,"#07182a","#23405c");
 // isóbaras de pCO₂
 [20,40,60,80].forEach(p=>{x.fillStyle=p===40?"#2d5a80":"#1a3550";for(let ph=6.9;ph<=7.7;ph+=0.004){const X=Math.round(mX(ph)),Y=Math.round(mY(hDe(ph,p)));if(enM(X,Y)&&((X>>1)%2===0))x.fillRect(X,Y,1,1)}});
 const e40=[7.62,hDe(7.62,40)];pTxt(x,"40",Math.round(mX(e40[0]))-2,Math.round(mY(e40[1]))-7,"#2d5a80",5);
 // zona normal
 x.strokeStyle=TPAL.ok;x.lineWidth=1;x.strokeRect(Math.round(mX(7.35))+.5,Math.round(mY(26))+.5,Math.round(mX(7.45)-mX(7.35)),Math.round(mY(22)-mY(26)));
 CUR.forEach(([pts,c,lab])=>{curva(x,pts,c);let k=pts.length-1;while(k>0){const X=mX(pts[k][0]),Y=mY(pts[k][1]);if(enM(X,Y))break;k--}
  if(lab==="AM"){k=0;while(k<pts.length-1&&!enM(mX(pts[k][0]),mY(pts[k][1])))k++}
  const X=Math.round(mX(pts[k][0])),Y=Math.round(mY(pts[k][1]));pTxt(x,lab,tCl(X-(lab==="AM"?-2:6),MX+1,MX+MW-12),tCl(Y+(lab==="ALc"?1:lab==="AM"?-8:-7),MY+1,MY+MH-6),c,5)});
 // ejes
 [7.0,7.2,7.4,7.6].forEach(ph=>{const X=Math.round(mX(ph));x.fillStyle=TPAL.dim;x.fillRect(X,MY+MH,1,2);pTxt(x,ph.toFixed(1),X-5,MY+MH+2,TPAL.dim,5)});
 [10,24,40].forEach(h=>{const Y=Math.round(mY(h));x.fillStyle=TPAL.dim;x.fillRect(MX-2,Y,2,1);pTxt(x,String(h),MX-11,Y-2,TPAL.dim,5)});
 pTxt(x,"HCO₃",MX+2,MY+1,TPAL.dim,5);pTxt(x,"pH",MX+MW-9,MY+MH-7,TPAL.dim,5);
 // trayectoria
 const tr=(P.tr||[]).concat(P.ph!=null?[[P.ph,P.h]]:[]);
 for(let i=1;i<tr.length;i++){const a=tr[i-1],b=tr[i];for(let s=0;s<=1;s+=0.06){const X=Math.round(mX(a[0]+(b[0]-a[0])*s)),Y=Math.round(mY(a[1]+(b[1]-a[1])*s));if(enM(X,Y)&&Math.round(s/0.06)%2===0){x.fillStyle=TPAL.gris;x.fillRect(X,Y,1,1)}}}
 tr.slice(0,-1).forEach(([ph,h])=>{const X=Math.round(mX(ph)),Y=Math.round(mY(h));if(enM(X,Y)){x.fillStyle=TPAL.gris;x.fillRect(X-1,Y-1,2,2)}});
 if(P.ph!=null&&isFinite(P.ph)&&isFinite(P.h)){let X=Math.round(mX(P.ph)),Y=Math.round(mY(P.h));const fuera=!enM(X,Y);X=tCl(X,MX+2,MX+MW-3);Y=tCl(Y,MY+2,MY+MH-3);
  const on=((t||0)/400|0)%2===0;x.fillStyle="rgba(244,244,244,.25)";x.fillRect(MX+1,Y,MW-2,1);x.fillRect(X,MY+1,1,MH-2);
  x.fillStyle=on?TPAL.amar:TPAL.blanco;x.fillRect(X-1,Y-1,3,3);x.fillStyle=TPAL.ink;x.fillRect(X,Y,1,1);if(fuera)pTxt(x,"!",X+3,Y-3,TPAL.bad,6)}}
const nivPH=ph=>!N(ph)?"":ph<7.2||ph>7.55?TPAL.bad:ph<7.35||ph>7.45?TPAL.warn:TPAL.ok;
function gasometro(x,P,t){x.save();x.setTransform(2,0,0,2,0,0);x.imageSmoothingEnabled=false;
 pB(x,0,0,160,96,"#39404f");pB(x,1,1,158,94,"#2a3142");pB(x,3,3,52,90,TPAL.scr,"#23405c");
 /* rótulo F3 (filas y+1…y+6) y valor F4 debajo, sin que el contorno del valor tape la base del rótulo («pCO₂» se leía «prO2») */
 const fila=(lab,val,c,y)=>{pTxt(x,lab,6,y,TPAL.dim,5);pTxt(x,val,6,y+7,c,9)};
 fila("pH",N(P.ph)?(+P.ph).toFixed(2):"—",nivPH(P.ph)||TPAL.txt,5);
 fila("pCO₂",N(P.pc)?String(Math.round(P.pc)):"—",!N(P.pc)?TPAL.txt:P.pc<35||P.pc>45?TPAL.warn:TPAL.ok,24);
 fila("HCO₃",N(P.h)?String(Math.round(P.h)):"—",!N(P.h)?TPAL.txt:P.h<22||P.h>26?TPAL.warn:TPAL.ok,43);
 fila(P.l4||"BA",N(P.v4)?(+P.v4).toFixed(P.d4||0):"—",P.c4||TPAL.txt,62);
 pTxt(x,(P.tag||"").slice(0,10),6,82,P.ctag||TPAL.txt,5);
 const on=((t||0)/500|0)%2===0;x.fillStyle=on?TPAL.ok:"#1d5a3a";x.fillRect(50,5,2,2);
 mapa(x,P,t);x.restore()}
AB.gasometro=gasometro;
const TAGP={am:"AC MET",alm:"ALC MET",ar:"AC RESP",alr:"ALC RESP",mixA:"AC MIXTA",mixAlk:"ALC MIXTA",normal:"NORMAL"};

/* ---------- Calculadora estrella: gasometría completa ---------- */
const CAMPOS=[
 {k:"ph",lab:"pH",v:7.25,step:0.01},{k:"pco2",lab:"pCO₂",u:"mmHg",v:26},{k:"hco3",lab:"HCO₃⁻",u:"mEq/L",v:11},
 {k:"na",lab:"Na⁺",u:"mEq/L",v:138},{k:"cl",lab:"Cl⁻",u:"mEq/L",v:100},{k:"k",lab:"K⁺",u:"mEq/L",v:4.6},
 {k:"alb",lab:"Albúmina",u:"g/dL",v:4},{k:"agn",lab:"BA normal de tu lab",u:"mEq/L",v:12},
 {k:"lac",lab:"Lactato (opc.)",u:"mmol/L",v:null},{k:"glu",lab:"Glucosa (opc.)",u:"mg/dL",v:null},
 {k:"bun",lab:"BUN (opc.)",u:"mg/dL",v:null},{k:"osm",lab:"Osm medida (opc.)",u:"mOsm/kg",v:null},
 {k:"etoh",lab:"Etanol (opc.)",u:"mg/dL",v:null},{k:"una",lab:"Na urinario (opc.)",u:"mEq/L",v:null},
 {k:"uk",lab:"K urinario (opc.)",u:"mEq/L",v:null},{k:"ucl",lab:"Cl urinario (opc.)",u:"mEq/L",v:null},
 {k:"mu",lab:"Muestra",v:"art",opts:[["art","Arterial"],["ven","Venosa"]]}];
function calcGaso(v){const o=analiza(v);if(!o)return[{lab:"Captura pH (6.5–8), pCO₂ y HCO₃",val:"—",nivel:"warn"}];const R=[];
 const mixto=o.dx.length>1,grave=v.ph<7.2||v.ph>7.55;
 R.push({lab:"Diagnóstico",val:dxTxt(o.dx),nivel:grave?"bad":(o.prim==="normal"&&!o.dx.length)?"ok":"warn",nota:mixto?"Trastorno mixto: "+o.dx.length+" procesos.":(o.prim==="normal"&&!o.dx.length?"Sin trastorno ácido-base.":"Trastorno simple.")});
 R.push({lab:"Primario",val:PRIMN[o.prim],nivel:o.prim==="normal"?"ok":grave?"bad":"warn",nota:v.ph<7.35?"Acidemia":v.ph>7.45?"Alcalemia":"pH en rango: si hay valores anormales, sospecha mixto"});
 const cn={ok:"adecuada",["+AR"]:"pCO₂ alta: acidosis respiratoria agregada",["+ALR"]:"pCO₂ baja: alcalosis respiratoria agregada",["+AM"]:"HCO₃ bajo: acidosis metabólica agregada",["+ALM"]:"HCO₃ alto: alcalosis metabólica agregada",
  aguda:"coincide con aguda",cronica:"coincide con crónica",["a/c"]:"pCO₂ poco alterada: aguda o crónica",ayc:"intermedia: aguda sobre crónica o en evolución",mix:"no aplica"}[o.comp]||"";
 R.push({lab:"Compensación",val:cn,nivel:/agregada/.test(cn)?"warn":"ok",nota:o.exp});
 R.push({lab:"Coherencia (Henderson)",val:"pH calc "+tN(o.phc,2),nivel:o.coh?"ok":"warn",nota:"[H⁺] medido "+tN(o.Hm,0)+" vs 24·pCO₂/HCO₃ = "+tN(o.Hc,0)+" nEq/L"+(o.coh?"":" → no cuadran")});
 if(o.ag!=null){R.push({lab:"Brecha aniónica",val:o.ag,u:"mEq/L",d:1,nivel:o.agE?(o.agc>o.agn+10?"bad":"warn"):o.agBaja?"warn":"ok",
   nota:(N(v.alb)?"Corregida por albúmina: "+tN(o.agc,1)+" · ":"")+"normal ≈ "+tN(o.agn,0)+" ± 2"+(o.agE?" → ELEVADA":"")});
  if(o.agE)R.push({lab:"Δ/Δ (delta ratio)",val:o.dd==null?"> 2":tN(o.dd,2),nivel:o.dcod==="pura"?"ok":"warn",
   nota:({sb:"< 1: además acidosis sin brecha"+(o.dd>=0.8?" (0.8–1 limítrofe: en CAD lo explica la cetonuria)":""),pura:"1–2: acidosis con brecha pura",alm:"> 2: además alcalosis metabólica (o acidosis respiratoria crónica previa)"}[o.dcod])+
    " · Δ gap "+tN(o.dgap,1)+" · HCO₃ corregido "+tN(o.hcor,1)});
  if(o.agE&&N(v.lac))R.push({lab:"BA no explicada por lactato",val:o.agc-o.agn-v.lac,u:"mEq/L",d:0,nivel:o.agc-o.agn-v.lac>4?"warn":"ok",nota:"(BA corr − normal) − lactato. >4: hay otros aniones (cetonas, uremia, tóxicos, 5-oxoprolina)"})}
 if(o.og!=null)R.push({lab:"Brecha osmolar",val:o.og,u:"mOsm/kg",d:1,nivel:o.og>20?"bad":o.og>10?"warn":"ok",nota:"Calculada "+tN(o.osmc,0)+(o.ogSup?" (glucosa 100 y BUN 14 supuestos)":"")+" · >10 anormal; >20 muy sugestiva de alcohol tóxico"});
 if(o.bau!=null)R.push({lab:"BA urinaria",val:o.bau,u:"mEq/L",d:0,nivel:o.prim==="am"&&!o.agE?(o.bau>0?"warn":"ok"):"ok",nota:(o.bau<0?"Negativa: NH₄⁺ adecuado (diarrea/pérdida digestiva)":"Positiva: NH₄⁺ bajo (ATR distal, ERC)")+(v.una<20?" · ⚠ Na urinario <20: poco confiable":"")});
 if(v.mu==="ven")R.push({lab:"Muestra venosa",val:"orientadora",nivel:"warn",nota:"Venosa periférica: pH ≈0.03 menor, pCO₂ ≈4–5 mayor, HCO₃ ≈1–2 mayor. No sirve para pO₂ ni para descartar hipercapnia si es alta."});
 o.pistas.forEach(p=>R.push({lab:"💡 Pista",val:"",nota:p}));
 return R}
const FORM_G='<b>Henderson:</b> pH = 6.1 + log(HCO₃ / 0.03·pCO₂); [H⁺] = 24·pCO₂/HCO₃ (nEq/L).<br><b>Winter:</b> pCO₂ = 1.5·HCO₃ + 8 ± 2.<br><b>Alcalosis metabólica:</b> pCO₂ = 40 + 0.7·ΔHCO₃ ± 2 (Berend; se acepta ± 5). >55 casi nunca es solo compensación.<br>'+
 '<b>Acidosis respiratoria:</b> HCO₃ +1 (aguda) o +3.5 (crónica; 3.5–4) por cada 10 mmHg.<br><b>Alcalosis respiratoria:</b> HCO₃ −2 (aguda) o −4 (crónica; 4–5) por cada 10 mmHg.<br>'+
 '<b>BA</b> = Na − (Cl + HCO₃); corregida = BA + 2.5·(4 − albúmina g/dL).<br><b>Δ/Δ</b> = (BA − normal)/(24 − HCO₃); Δ gap = ΔBA − ΔHCO₃; HCO₃ corregido = HCO₃ + ΔBA (>28–30 alcalosis; <22 acidosis sin brecha). Cortes: <1 además sin brecha; 1–2 pura; >2 además alcalosis.<br>'+
 '<b>Osm calculada</b> = 2·Na + glucosa/18 + BUN/2.8 (+ etanol/3.7).<br><b>BAU</b> = Na_u + K_u − Cl_u.<br><i>Las reglas de compensación son de adultos y para estado estable; úsalas como guía, no como sentencia.</i>';
const REF_G="Comprehensive Clinical Nephrology 7.ª ed. (cap. 13 y 15); Palmer BF, Clegg DJ. Mixed acid-base disturbances: core curriculum 2025. AJKD 2025;86:372; Berend, de Vries, Gans. NEJM 2014;371:1434; Seifter. NEJM 2014;371:1821; ADA 2024 crisis hiperglucémicas (Diabetes Care 2024).";
const defGaso={id:"ab_gaso",titulo:"Gasometría completa",intro:"Captura la gasometría y la química del mismo momento. Opcionales: lactato, glucosa, BUN, osmolalidad y orina. El punto amarillo es tu paciente en el mapa pH–HCO₃.",
 campos:CAMPOS,calc:calcGaso,formula:FORM_G,ref:REF_G,
 pantalla:(x,v)=>dibG(x,v,Date.now()),anima:(x,v,t)=>dibG(x,v,t)};
function dibG(x,v,t){const o=analiza(v)||{};gasometro(x,{ph:v.ph,pc:v.pco2,h:v.hco3,v4:o.agc!=null?o.agc:o.ag,l4:N(v.alb)?"BA corr":"BA",c4:o.agE?TPAL.warn:TPAL.ok,tag:TAGP[o.prim]||"",ctag:o.prim==="normal"?TPAL.ok:TPAL.warn},t)}

/* ---------- Calculadoras rápidas ---------- */
const defDef={id:"ab_def",titulo:"Déficit de bicarbonato",intro:"Para decidir cuánto dar y de qué presentación. En acidosis aguda la meta inicial es HCO₃ 12–15 o pH ≥7.20–7.30, no 24.",
 campos:[{k:"kg",lab:"Peso",u:"kg",v:70},{k:"h",lab:"HCO₃ actual",u:"mEq/L",v:8},{k:"m",lab:"HCO₃ meta",u:"mEq/L",v:15},
  {k:"pres",lab:"Presentación",v:"75",opts:[["75","NaHCO₃ 7.5 % (0.89 mEq/mL; amp 10 mL = 8.9 mEq)"],["84","NaHCO₃ 8.4 % (1 mEq/mL)"]]}],
 calc:v=>{if(!(v.kg>0&&v.h>0))return[{lab:"Captura peso y HCO₃",val:"—",nivel:"warn"}];const d=Math.max(0,v.m-v.h);
  const e1=0.5*v.kg*d,esp=(0.4+2.6/v.h),e2=esp*v.kg*d,c=v.pres==="84"?1:0.89,mitad=e1/2;
  const R=[{lab:"Déficit (espacio 50 %)",val:e1,u:"mEq",d:0,nivel:"ok",nota:"0.5 × peso × (meta − actual)"},
   {lab:"Déficit (espacio variable)",val:e2,u:"mEq",d:0,nivel:v.h<8?"warn":"ok",nota:"Espacio = 0.4 + 2.6/HCO₃ = "+tN(esp*100,0)+" % del peso: crece cuando el HCO₃ es muy bajo"},
   {lab:"Primera fase (mitad, 50 %)",val:mitad,u:"mEq",d:0,nivel:"ok",nota:"≈ "+tN(mitad/c,0)+" mL"+(v.pres==="75"?" (≈ "+tN(mitad/8.9,0)+" ampolletas)":"")+" en 2–4 h; vuelve a medir"},
   {lab:"Sodio que aportas",val:mitad,u:"mEq Na⁺",d:0,nivel:mitad>150?"warn":"ok",nota:"Igual a los mEq de bicarbonato: cuenta volumen y Na sérico"}];
  if(v.m>v.h+10)R.push({lab:"⚠ Meta ambiciosa",val:"",nivel:"warn",nota:"Subir más de ~10 mEq/L a la vez aumenta el riesgo de alcalosis de rebote, hipopotasemia e hipocalcemia."});
  if(v.h<5)R.push({lab:"⚠ HCO₃ <5",val:"",nivel:"bad",nota:"Acidemia extrema: piensa en TRR urgente (sobre todo con LRA, sobrecarga o tóxico dializable)."});
  R.push({lab:"⚠ Vigila",val:"",nivel:"warn",nota:"Na y volumen, K (baja), Ca ionizado (baja), pCO₂ (el HCO₃ genera CO₂: sube la ventilación minuto). En láctica y cetoacidosis los aniones regeneran HCO₃ al tratar la causa."});
  return R},
 formula:"Déficit = espacio × peso × (HCO₃ meta − HCO₃). Espacio clásico 0.5; variable 0.4 + 2.6/HCO₃ (Fernández y cols., Kidney Int 1989). Solución isotónica: 150 mEq en 1 L de SG 5 % (≈17 ampolletas de 7.5 % = 170 mL + 830 mL).<details><summary>Evidencia</summary>BICAR-ICU (Lancet 2018): en pH ≤7.20 con LRA moderada-grave, menos mortalidad en el subgrupo con LRA. BICARICU-2 (JAMA 2025; 640 pacientes con pH ≤7.20 y LRA): sin cambio en mortalidad a 90 días, pero menos TRR (35 % vs 50 %). En CAD, ADA 2024 solo lo indica con pH <7.0.</details>",
 ref:"Jaber S y cols. Lancet 2018 (BICAR-ICU); Jung B y cols. JAMA 2025;334:2000 (BICARICU-2); ADA 2024; CCN 7.ª ed."};

const defHen={id:"ab_hen",titulo:"Henderson y pH ↔ [H⁺]",intro:"Comprueba si la gasometría es coherente (errores de captura o de muestra) y convierte pH a [H⁺].",
 campos:[{k:"ph",lab:"pH",v:7.3,step:0.01},{k:"pc",lab:"pCO₂",u:"mmHg",v:30},{k:"h",lab:"HCO₃",u:"mEq/L",v:14}],
 calc:v=>{if(!(v.pc>0&&v.h>0&&v.ph>6))return[{lab:"Captura pH, pCO₂ y HCO₃",val:"—",nivel:"warn"}];const Hm=Math.pow(10,9-v.ph),Hc=24*v.pc/v.h,phc=phDe(v.h,v.pc),dif=Math.abs(Hm-Hc)/Hm*100;
  const dec=Math.round((v.ph-7)*100),r80=80-dec;
  return[{lab:"[H⁺] desde el pH",val:Hm,u:"nEq/L",d:1,nivel:"ok",nota:"10^(9 − pH)"},
   {lab:"[H⁺] por Henderson",val:Hc,u:"nEq/L",d:1,nivel:dif>10?"warn":"ok",nota:"24 × pCO₂ / HCO₃ · diferencia "+tN(dif,0)+" %"+(dif>10?" → NO cuadra":" → cuadra")},
   {lab:"pH calculado",val:phc,d:2,nivel:Math.abs(phc-v.ph)>0.04?"warn":"ok",nota:"6.1 + log(HCO₃ / 0.03·pCO₂)"},
   {lab:"Regla del 80",val:v.ph>=7.2&&v.ph<=7.5?r80:"fuera de 7.20–7.50",u:v.ph>=7.2&&v.ph<=7.5?"nEq/L":"",d:0,nivel:"ok",nota:"[H⁺] ≈ 80 − decimales del pH (útil entre 7.20 y 7.50)"},
   {lab:"HCO₃ que correspondería",val:24*v.pc/Hm,u:"mEq/L",d:1,nivel:"ok",nota:"24 × pCO₂ / [H⁺ medido]"}]},
 pantalla:(x,v)=>dibH(x,v,0),anima:(x,v,t)=>dibH(x,v,t),
 formula:"pH 7.40 = 40 nEq/L; 7.30 = 50; 7.20 = 63; 7.10 = 79; 7.00 = 100; 7.50 = 32; 7.60 = 25. Cada 0.3 de pH duplica o divide a la mitad la [H⁺].",
 ref:"CCN 7.ª ed.; Berend NEJM 2014."};
function dibH(x,v,t){x.save();x.setTransform(2,0,0,2,0,0);pB(x,0,0,160,96,TPAL.scr,"#23405c");
 pTxt(x,"pH →  [H⁺] nEq/L",6,4,TPAL.dim,6);const tabla=[[7.0,100],[7.1,79],[7.2,63],[7.3,50],[7.4,40],[7.5,32],[7.6,25],[7.7,20]];
 tabla.forEach(([ph,H],i)=>{const y=14+i*9,w=Math.round(H*0.9),act=N(v.ph)&&Math.abs(v.ph-ph)<0.05;pTxt(x,ph.toFixed(1),6,y,act?TPAL.amar:TPAL.txt,6);
  pB(x,28,y+1,w,5,act?TPAL.amar:ph===7.4?TPAL.ok:ph<7.4?TPAL.rojo:TPAL.azul);pTxt(x,String(H),30+w,y,TPAL.dim,5)});
 if(N(v.ph)&&v.ph>6){const Hm=Math.pow(10,9-v.ph),w=tCl(Math.round(Hm*0.9),1,120);const on=((t||0)/400|0)%2===0;x.fillStyle=on?TPAL.blanco:TPAL.amar;x.fillRect(28+w,12,1,74);pTxt(x,"tú "+tN(Hm,0),tCl(30+w,30,128),86,TPAL.amar,6)}
 x.restore()}

const defClNa={id:"ab_clna",titulo:"Cloro / sodio",intro:"Lectura rápida del cloro respecto al sodio. Orienta, no diagnostica: confirma con la BA y la gasometría.",
 campos:[{k:"na",lab:"Na⁺",u:"mEq/L",v:140},{k:"cl",lab:"Cl⁻",u:"mEq/L",v:112}],
 calc:v=>{if(!(v.na>0&&v.cl>0))return[{lab:"Captura Na y Cl",val:"—",nivel:"warn"}];const d=v.na-v.cl,r=v.cl/v.na,cc=v.cl*140/v.na;
  return[{lab:"Na − Cl",val:d,u:"mEq/L",d:0,nivel:d<32||d>40?"warn":"ok",nota:d<32?"<32: cloro relativamente alto → acidosis sin brecha (o compensación de alcalosis respiratoria)":d>40?">40: cloro relativamente bajo → alcalosis metabólica (o compensación de acidosis respiratoria)":"32–40: proporción normal (≈36)"},
   {lab:"Cl / Na",val:r,d:2,nivel:r>0.79||r<0.72?"warn":"ok",nota:r>0.79?">0.79: hipercloremia relativa":r<0.72?"<0.72: hipocloremia relativa":"0.72–0.79: normal (≈0.75)"},
   {lab:"Cl corregido por Na",val:cc,u:"mEq/L",d:1,nivel:cc>108||cc<100?"warn":"ok",nota:"Cl × 140/Na: separa el efecto de dilución o concentración del agua"}]},
 formula:"Na − Cl normal ≈ 36 (32–40). Cl/Na normal ≈ 0.75. Cl corregido = Cl medido × 140 / Na medido (normal ≈ 100–108).",
 ref:"CCN 7.ª ed.; Berend K. Kidney Dis 2017;3:149 (acidosis sin brecha)."};

const defOrina={id:"ab_orina",titulo:"Orina en acidosis sin brecha",intro:"Estima el NH₄⁺ urinario (BAU y brecha osmolar urinaria) y combina pH urinario y K para orientar el tipo de ATR.",
 campos:[{k:"una",lab:"Na urinario",u:"mEq/L",v:40},{k:"uk",lab:"K urinario",u:"mEq/L",v:30},{k:"ucl",lab:"Cl urinario",u:"mEq/L",v:50},
  {k:"uosm",lab:"Osm urinaria",u:"mOsm/kg",v:350},{k:"uun",lab:"Nitrógeno ureico urinario",u:"mg/dL",v:500},{k:"uglu",lab:"Glucosa urinaria",u:"mg/dL",v:0},
  {k:"uph",lab:"pH urinario",v:6.8,step:0.1},{k:"k",lab:"K sérico",u:"mEq/L",v:2.9},{k:"h",lab:"HCO₃ sérico",u:"mEq/L",v:15}],
 calc:v=>{const R=[];let nh4=null;
  if(N(v.una)&&N(v.uk)&&N(v.ucl)){const b=v.una+v.uk-v.ucl;R.push({lab:"BA urinaria",val:b,u:"mEq/L",d:0,nivel:b>0?"warn":"ok",nota:(b<0?"Negativa: NH₄⁺ adecuado (pérdida digestiva o ATR proximal)":"Positiva: NH₄⁺ bajo (ATR distal, ATR 4, ERC)")+(v.una<20?" · ⚠ Na_u <20: poco confiable; usa la brecha osmolar":"")});nh4=b<0}
  if(N(v.uosm)&&N(v.una)&&N(v.uk)){const calc=2*(v.una+v.uk)+(N(v.uun)?v.uun:0)/2.8+(N(v.uglu)?v.uglu:0)/18,g=v.uosm-calc;
   R.push({lab:"Brecha osmolar urinaria",val:g,u:"mOsm/kg",d:0,nivel:g<150?"warn":"ok",nota:"Calculada "+tN(calc,0)+" · NH₄⁺ ≈ brecha/2 = "+tN(g/2,0)+" mmol/L · en acidosis: <100 NH₄⁺ bajo; 100–150 zona gris; >150 adecuado"});nh4=g>=150?true:g<100?false:nh4}
  if(N(v.uph)){const k=v.k,acid=N(v.h)&&v.h<22;let pat="",niv="ok";
   if(!acid){pat="Sin acidosis sistémica el pH urinario no se interpreta como ATR.";niv="ok"}
   else if(nh4===true){pat=v.uph<5.5?"NH₄⁺ adecuado y orina ácida: pérdida digestiva (diarrea) o ATR proximal en estado estable.":"NH₄⁺ adecuado con pH >5.5: diarrea con mucho NH₃ urinario o infección por ureasa; repite.";niv="ok"}
   else if(nh4===false){if(N(k)&&k>5.2){pat=v.uph<5.5?"NH₄⁺ bajo, pH <5.5, K alto: ATR tipo 4 (hipoaldosteronismo, IECA/ARA, trimetoprim, heparina).":"NH₄⁺ bajo, pH >5.5, K alto: ATR distal por voltaje (obstrucción, amilorida, trimetoprim, drepanocitosis).";niv="warn"}
    else{pat=v.uph>5.5?"NH₄⁺ bajo, pH >5.5, K bajo/normal: ATR distal (tipo 1) — Sjögren, LES, anfotericina, litio, genética.":"NH₄⁺ bajo con orina ácida y K normal: piensa ERC (pocas nefronas) o ATR 4 incipiente.";niv="warn"}}
   else pat="Captura la orina para estimar el NH₄⁺.";
   R.push({lab:"pH urinario "+tN(v.uph,1),val:v.uph>5.5?"> 5.5":"< 5.5",nivel:niv,nota:pat})}
  if(!R.length)R.push({lab:"Captura Na, K y Cl urinarios",val:"—",nivel:"warn"});
  R.push({lab:"⚠ Cuidado",val:"",nivel:"warn",nota:"Cetonas, hipurato (tolueno), D-lactato o penicilinas suben aniones no medidos en orina: la BAU falla; usa la brecha osmolar urinaria. ATR proximal: pH urinario >5.5 y FE HCO₃ >15 % al dar álcali."});
  return R},
 formula:"BAU = Na_u + K_u − Cl_u (negativa ≈ NH₄⁺ alto). Osm urinaria calculada = 2·(Na_u + K_u) + NUU/2.8 + glucosa_u/18; brecha = medida − calculada; NH₄⁺ ≈ brecha/2. Sin acidosis es 10–100. En acidosis: <100 = NH₄⁺ bajo (ATR, ERC); >150 (NH₄⁺ ≥75 mmol/L) = adecuado; 100–150 zona gris: decide con BAU y pH urinario.",
 ref:"CCN 7.ª ed., cap. 13 (Palmer; brecha osmolar urinaria); Berend K. Kidney Dis 2017;3:149 (acidosis sin brecha); Palmer, Kelepouris, Clegg. Adv Ther 2021 (ATR); CCN 7.ª ed."};

/* ---------- Casos con estado ---------- */
const mv=(st,o)=>{st.tr=(st.tr||[]).concat([[st.ph,st.hco3]]).slice(-5);Object.assign(st,o);if(o.ph==null)st.ph=r2(phDe(st.hco3,st.pco2));if(st.na!=null&&st.cl!=null)st.ag=st.na-st.cl-st.hco3};
const lvPH=p=>p<7.2||p>7.55?"bad":p<7.35||p>7.45?"warn":"ok";
const MON={ph:["pH",s=>(+s.ph).toFixed(2),s=>lvPH(s.ph)],pco2:["pCO₂",s=>Math.round(s.pco2),s=>s.pco2<35||s.pco2>45?"warn":"ok"],
 hco3:["HCO₃",s=>Math.round(s.hco3),s=>s.hco3<15||s.hco3>32?"bad":s.hco3<22||s.hco3>26?"warn":"ok"],k:["K⁺",s=>tN(s.k,1),s=>s.k<3||s.k>6?"bad":s.k<3.5||s.k>5.2?"warn":"ok"],
 ag:["BA",s=>Math.round(s.ag),s=>s.ag>20?"bad":s.ag>14?"warn":"ok"],cl:["Cl⁻",s=>Math.round(s.cl),s=>s.cl>110||s.cl<95?"warn":"ok"],
 na:["Na⁺",s=>Math.round(s.na),s=>s.na<130||s.na>148?"bad":s.na<135||s.na>145?"warn":"ok"],glu:["Glucosa",s=>Math.round(s.glu),s=>s.glu<70||s.glu>300?"bad":s.glu>180?"warn":"ok"],
 lac:["Lactato",s=>tN(s.lac,1),s=>s.lac>=4?"bad":s.lac>2?"warn":"ok"],og:["Brecha osm",s=>Math.round(s.og),s=>s.og>20?"bad":s.og>10?"warn":"ok"],
 mg:["Mg",s=>tN(s.mg,1),s=>s.mg<1.7?"warn":"ok"],est:["Estado",s=>s.est,s=>s.lv||"warn"]};
function caso(id,titulo,intro,st,claves,nodos,fin,ref){if(st.na!=null&&st.cl!=null)st.ag=st.na-st.cl-st.hco3;if(st.ph==null)st.ph=r2(phDe(st.hco3,st.pco2));st.tr=[];
 return{id:"ab_"+id,titulo,intro,st,nodos,inicio:"n1",ref,
  monitor:s=>["ph","pco2","hco3"].concat(claves,["est"]).filter(k=>s[k]!=null).map(k=>[MON[k][0],String(MON[k][1](s)),MON[k][2](s)]),
  canvas:(x,s)=>{const o=analiza({ph:s.ph,pco2:s.pco2,hco3:s.hco3,na:s.na,cl:s.cl})||{};gasometro(x,{ph:s.ph,pc:s.pco2,h:s.hco3,tr:s.tr,v4:s.k,l4:"K⁺",d4:1,c4:s.k<3.5||s.k>5.2?TPAL.warn:TPAL.ok,tag:TAGP[o.prim]||"",ctag:TPAL.warn},Date.now())},
  fin:s=>fin(s)+'<br><span class="small">Final: pH '+(+s.ph).toFixed(2)+' · pCO₂ '+Math.round(s.pco2)+' · HCO₃ '+Math.round(s.hco3)+(s.k!=null?' · K '+tN(s.k,1):'')+'</span>'}}
const D=(vis,mas)=>vis+(mas?'<details><summary>Ver más</summary>'+mas+'</details>':'');

const CASOS=[
caso("cad","Cetoacidosis diabética",
 "Mujer de 19 años con DM1. Dos días de vómito y dolor abdominal. Respira profundo y rápido; mucosas secas, FC 124, PA 96/60.",
 {na:132,cl:96,hco3:8,pco2:20,k:5.6,glu:520,est:"Kussmaul, deshidratada",lv:"bad"},["k","ag","glu"],{
 n1:{t:"β-hidroxibutirato 6.2 mmol/L. Acidosis con brecha 28 y Winter adecuado (20 ± 2). ¿Qué haces primero?",op:[
  {t:"Cristaloide 0.5–1 L/h; insulina tras ver el K",pts:2,ef:s=>{mv(s,{hco3:9,pco2:21,k:5.4,glu:440,est:"mejor perfundida",lv:"warn"})},fb:D("Correcto: el volumen baja la glucosa, mejora la perfusión y permite revisar el K.","ADA 2024: SS 0.9 % o balanceado a 500–1000 mL/h las primeras 2–4 h; luego según volemia y Na corregido.")},
  {t:"Bolo de insulina IV ya: la glucosa es lo más urgente",pts:0,ef:s=>{mv(s,{hco3:8,pco2:20,k:4.6,glu:470,est:"hipotensa (PA 82/50)",lv:"bad"})},fb:"La insulina sin volumen mete agua y K a la célula: cae la PA y baja el K. Primero volumen; revisa K antes de la insulina."},
  {t:"Bicarbonato 100 mEq IV por el HCO₃ de 8 y Kussmaul",pts:0,ef:s=>{mv(s,{hco3:11,pco2:24,k:5.0,est:"sin cambio clínico",lv:"bad"})},fb:D("Con pH ≥7.0 no está indicado (ADA 2024). Baja el K, sube la pCO₂ y retrasa la depuración de cetonas.","El bicarbonato se considera solo con pH <7.0.")}]},
 n2:{t:s=>"K⁺ "+tN(s.k,1)+". ¿Cómo inicias la insulina?",op:[
  {t:"Insulina 0.1 U/kg/h; KCl cuando baje de 5.0",pts:2,ef:s=>{mv(s,{hco3:13,pco2:26,k:4.3,glu:260,est:"mejorando",lv:"warn"})},fb:"Bien (ADA 2024): con K <5.0 agrega 20–30 mEq por litro (meta 4–5); con K <3.5 retrasa la insulina y repón 10 mEq/h."},
  {t:"Insulina IV y KCl 40 mEq/h desde ahora, preventivo",pts:0,ef:s=>{mv(s,{hco3:12,pco2:25,k:6.2,glu:270,est:"ondas T picudas",lv:"bad"})},fb:"Con K ≥5.0 no se agrega K: se mide a las 2 h y luego cada 4 h. Provocaste hiperpotasemia."},
  {t:"Solo líquidos por ahora: la glucosa bajará sola",pts:0,ef:s=>{mv(s,{hco3:9,pco2:21,k:5.2,glu:330,est:"cetosis persistente",lv:"bad"})},fb:"Los líquidos bajan la glucosa, pero solo la insulina frena la cetogénesis. La brecha no cierra."}]},
 n3:{pre:s=>{mv(s,{hco3:15,pco2:29,cl:110,na:136,glu:220,k:4.1,est:"despierta, tolera VO",lv:"warn"})},t:"A las 10 h: glucosa 220, HCO₃ 15, Cl 110, BA 11; β-hidroxibutirato 0.8. ¿Qué pasa?",op:[
  {t:"Ya es sin brecha: sigue insulina con dextrosa",pts:2,ef:s=>{mv(s,{hco3:19,pco2:33,cl:109,est:"resolviendo",lv:"ok"})},fb:D("Exacto: se perdieron cetoaniones (potencial HCO₃) en la orina y entró Cl del SS. Es esperable y se corrige solo.","Resolución ADA 2024: cetonas <0.6 mmol/L y pH venoso ≥7.3 o HCO₃ ≥18. Agrega dextrosa cuando la glucosa baje de 250.")},
  {t:"Cambiar a solución balanceada para frenar el Cl",pts:2,ef:s=>{mv(s,{hco3:19,pco2:33,cl:107,est:"resolviendo",lv:"ok"})},fb:"Razonable: menos Cl, menos acidosis hiperclorémica. No cambia el plan de insulina."},
  {t:"Cetosis persistente: duplica insulina sin dextrosa",pts:0,ef:s=>{mv(s,{glu:58,est:"hipoglucemia",lv:"bad"})},fb:"La brecha ya cerró: el HCO₃ bajo es hiperclorémico, no cetosis. Provocaste hipoglucemia."},
  {t:"Bicarbonato IV hasta normalizar el HCO₃ a 24",pts:0,ef:s=>{mv(s,{hco3:20,pco2:35,k:3.4,na:140,est:"hipopotasemia",lv:"warn"})},fb:"Innecesario: el riñón regenerará HCO₃. Bajaste el K."}]}},
 s=>D("La CAD empieza con brecha y suele terminar sin brecha. Δ/Δ inicial ≈1 por la cetonuria.","Diagnóstico ADA 2024: glucosa ≥200 (o DM conocida), cetonas ≥3 mmol/L, pH <7.3 o HCO₃ <18. Insulina IV fija 0.1 U/kg/h; K 3.5–5.0: agregar; <3.5: retrasar insulina. Bicarbonato solo si pH <7.0. Fosfato solo con debilidad respiratoria o cardiaca y P <1 mmol/L (3.1 mg/dL). La BA no es criterio de resolución."),
 "Umpierrez GE y cols. Hyperglycemic crises in adults with diabetes: consensus report. Diabetes Care 2024;47:1257; CCN 7.ª ed."),

caso("metanol","Metanol (alcohol adulterado)",
 "Hombre de 45 años tras beber alcohol de origen dudoso en una fiesta. 24 h después: visión borrosa \"como nieve\", dolor abdominal, taquipnea.",
 {na:140,cl:102,hco3:7,pco2:18,k:4.6,lac:2.6,og:39,est:"visión borrosa",lv:"bad"},["ag","og","lac"],{
 n1:{t:"BA 31, osmolalidad medida 330 (calculada 291): brecha osmolar 39. Etanol negativo. ¿Qué explica el cuadro?",op:[
  {t:"Metanol: el formato daña la retina",pts:2,fb:D("Brecha aniónica + brecha osmolar alta + síntomas visuales = metanol hasta demostrar lo contrario.","Al inicio la brecha osmolar es alta y la aniónica baja; al metabolizarse, sube la BA y baja la brecha osmolar. Una brecha osmolar normal no descarta el tóxico tardío.")},
  {t:"Cetoacidosis alcohólica con acetona",pts:0,fb:D("Puede subir la brecha osmolar, pero casi nunca a ~39 ni con daño visual.","En cetoacidosis alcohólica la brecha osmolar suele ser <20 (acetona, glicerol).")},
  {t:"Acidosis láctica por crisis convulsiva",pts:0,fb:"Lactato 2.6 no explica una BA de 31 ni la brecha osmolar."}]},
 n2:{t:"Metanol sérico 850 mg/L. ¿Tratamiento?",op:[
  {t:"Fomepizol, ácido fólico y hemodiálisis",pts:2,ef:s=>{mv(s,{hco3:14,pco2:27,og:18,est:"en hemodiálisis",lv:"warn"})},fb:D("Correcto: EXTRIP indica TRE con BA >24, pH ≤7.15, déficit visual, coma o metanol >700 mg/L con fomepizol.","Hemodiálisis intermitente de elección; con etanol el corte es >600 mg/L y sin bloqueo >500. El folato es cofactor para eliminar el ácido fórmico. Bicarbonato IV para pH <7.30 mientras tanto.")},
  {t:"Sin fomepizol: etanol y hemodiálisis",pts:2,ef:s=>{mv(s,{hco3:13,pco2:26,og:24,est:"en hemodiálisis",lv:"warn"})},fb:"Válido: el etanol bloquea la alcohol deshidrogenasa. Meta de etanol 100–150 mg/dL; ajusta dosis durante la HD."},
  {t:"Solo fomepizol y vigilar la visión",pts:1,ef:s=>{mv(s,{hco3:9,pco2:21,est:"visión peor",lv:"bad"})},fb:"El antídoto frena el metabolismo, pero el formato ya formado sigue dañando. Con estos criterios EXTRIP indica TRE."},
  {t:"Bicarbonato y furosemida para eliminarlo",pts:0,ef:s=>{mv(s,{hco3:11,pco2:24,est:"ceguera progresiva",lv:"bad"})},fb:"El metanol no se elimina por diuresis forzada. Faltan antídoto y diálisis."}]},
 n3:{t:"Va en hemodiálisis. ¿Qué ajustas?",op:[
  {t:"Fomepizol cada 4 h en HD; parar con metanol <200",pts:2,ef:s=>{mv(s,{hco3:21,pco2:36,og:6,est:"visión mejora",lv:"ok"})},fb:D("Exacto: el fomepizol se dializa; durante la HD se da cada 4 h.","Fomepizol 15 mg/kg, luego 10 mg/kg c/12 h. EXTRIP 2015: suspender TRE con metanol <200 mg/L y mejoría clínica; sin heparina sistémica. Vigila rebote.")},
  {t:"Suspender fomepizol: la diálisis ya lo depura bien",pts:0,ef:s=>{mv(s,{hco3:17,pco2:31,og:12,est:"rebote de acidosis",lv:"warn"})},fb:"El metanol remanente se sigue metabolizando a formato. Mantén el antídoto."},
  {t:"Sesión única de 1 h y pase a piso si mejora",pts:0,ef:s=>{mv(s,{hco3:13,pco2:26,og:22,est:"rebote",lv:"bad"})},fb:"Insuficiente: la duración depende de la concentración (a menudo 6–8 h o más)."}]}},
 s=>D("Brecha osmolar + brecha aniónica + síntomas visuales: metanol. Antídoto + folato + hemodiálisis.","Etilenglicol (EXTRIP 2023): TRE si BA >27, glicolato >12 mmol/L, coma, convulsiones o LRA; EG >50 mmol/L o brecha osmolar >50 (recomendada con etanol, sugerida con fomepizol). Suspender con BA <18. Oxalato de calcio en orina; tiamina y piridoxina."),
 "Roberts DM y cols. EXTRIP methanol. Crit Care Med 2015;43:461; Ghannoum M y cols. EXTRIP ethylene glycol. Crit Care 2023;27:56; CCN 7.ª ed."),

caso("lactica","Acidosis láctica en choque séptico",
 "Hombre de 67 años con choque séptico por neumonía, intubado. Norepinefrina 0.3 µg/kg/min, oliguria 12 h, creatinina 3.1 (basal 1.0).",
 {na:138,cl:100,hco3:7,pco2:19,k:5.4,lac:9,est:"choque, LRA KDIGO 3",lv:"bad"},["k","ag","lac"],{
 n1:{t:"Lactato 9, BA 31, Δ/Δ ≈1.1. Winter 18.5 ± 2: adecuado. ¿Prioridad?",op:[
  {t:"Fuente, antibiótico y reanimación guiada",pts:2,ef:s=>{mv(s,{lac:7,hco3:7,pco2:19,est:"perfusión mejora",lv:"warn"})},fb:"Sí: el lactato es consecuencia. Tratar la causa es lo único que baja la producción."},
  {t:"Bicarbonato para pH >7.30 como prioridad",pts:1,ef:s=>{mv(s,{hco3:14,pco2:28,na:143,est:"sin cambio hemodinámico",lv:"bad"})},fb:"Puede ayudar después, pero no sustituye control de la fuente ni reanimación."},
  {t:"Repetir lactato en 6 h antes de actuar",pts:0,ef:s=>{mv(s,{lac:12,hco3:5,pco2:17,est:"peor",lv:"bad"})},fb:"El choque no espera: la acidosis empeora."}]},
 n2:{t:s=>"pH "+(+s.ph).toFixed(2)+" con LRA KDIGO 3. ¿Bicarbonato IV?",op:[
  {t:"Sí: infusión a pH ≥7.30 y más ventilación",pts:2,ef:s=>{mv(s,{hco3:17,pco2:31,na:144,k:4.6,est:"pH mejora, sin TRR aún",lv:"warn"})},fb:D("Razonable: BICARICU-2 no bajó la mortalidad; en un desenlace secundario hubo menos TRR (35 % vs 50 %).","BICAR-ICU (2018) mostró beneficio en el subgrupo con LRA; BICARICU-2 (JAMA 2025; pH ≤7.20 y LRA moderada-grave) fue neutro en mortalidad a 90 días (62 % en ambos).")},
  {t:"No: en BICARICU-2 no bajó la mortalidad",pts:1,ef:s=>{mv(s,{hco3:9,pco2:22,k:5.9,est:"se indica TRR",lv:"bad"})},fb:"Defendible (mortalidad igual), pero renuncias a la menor necesidad de TRR que sugirió BICARICU-2."},
  {t:"Bolos de 8.4 % sin cambiar el ventilador",pts:0,ef:s=>{mv(s,{hco3:16,pco2:48,na:147,est:"hipercapnia, Ca ionizado bajo",lv:"bad"})},fb:"El HCO₃ genera CO₂: si no subes la ventilación, la pCO₂ sube y empeora la acidosis intracelular."}]},
 n3:{t:"Ya recibe bicarbonato. ¿Qué vigilas?",op:[
  {t:"Na, volumen, K, Ca iónico y ventilación",pts:2,ef:s=>{mv(s,{lac:3,hco3:20,pco2:34,est:"estable",lv:"ok"})},fb:"Exacto: hipernatremia, sobrecarga, hipopotasemia e hipocalcemia iónica son los riesgos."},
  {t:"Solo el pH y el lactato cada 6 h, nada más",pts:0,ef:s=>{mv(s,{na:152,est:"hipernatremia y edema",lv:"bad"})},fb:"Te faltaron Na, volumen y electrolitos: aparecieron hipernatremia y sobrecarga."}]}},
 s=>D("La acidosis láctica se trata con la causa. Con pH ≤7.20 y LRA, el bicarbonato es opción: menos TRR, misma mortalidad.","Tipo A: hipoperfusión. Tipo B: metformina, linfomas, déficit de tiamina, linezolid, propofol. D-láctica: síndrome de intestino corto (el lactato habitual sale normal)."),
 "Jung B, Jaber S y cols. BICARICU-2. JAMA 2025;334:2000; Jaber S y cols. BICAR-ICU. Lancet 2018;392:31; CCN 7.ª ed."),

caso("atr1","ATR distal (tipo 1)",
 "Mujer de 34 años con boca y ojos secos, debilidad generalizada y litiasis renal de repetición.",
 {na:140,cl:115,hco3:15,pco2:30,k:2.6,est:"debilidad proximal",lv:"bad"},["k","ag","cl"],{
 n1:{t:"Acidosis sin brecha (BA 10). Orina: Na 40, K 30, Cl 50, pH 6.8. ¿Interpretación?",op:[
  {t:"ATR distal: BAU positiva y pH urinario >5.5",pts:2,fb:D("Correcto: con acidosis sistémica, la orina debería ser ácida y con NH₄⁺ alto.","Causas en adulta: Sjögren, LES, cirrosis biliar primaria, anfotericina, litio, ifosfamida. Nefrocalcinosis por hipercalciuria e hipocitraturia.")},
  {t:"Pérdida digestiva oculta de bicarbonato",pts:0,fb:"En diarrea la BAU es negativa (NH₄⁺ alto). Aquí es positiva."},
  {t:"ATR proximal (tipo 2) por bicarbonaturia",pts:0,fb:"En la proximal, con HCO₃ bajo el umbral, la orina se acidifica (pH <5.5)."}]},
 n2:{t:"K⁺ 2.6 con debilidad. ¿Qué corriges primero?",op:[
  {t:"Potasio IV primero; el álcali después",pts:2,ef:s=>{mv(s,{k:3.4,est:"fuerza mejora",lv:"warn"})},fb:"Exacto: corregir la acidosis mete K a la célula y puede causar parálisis o arritmia."},
  {t:"Bicarbonato de sodio IV rápido",pts:0,ef:s=>{mv(s,{hco3:20,pco2:35,cl:110,k:2.0,est:"parálisis, extrasístoles",lv:"bad"})},fb:"Error clásico: el álcali bajó el K a 2.0."},
  {t:"Citrato de potasio oral, ambos a la vez",pts:1,ef:s=>{mv(s,{k:2.9,hco3:16,pco2:31,est:"sigue débil",lv:"warn"})},fb:"Es el tratamiento crónico, pero con K 2.6 sintomática necesitas KCl IV."}]},
 n3:{t:"¿Tratamiento a largo plazo?",op:[
  {t:"Citrato de potasio 1–2 mEq/kg/día",pts:2,ef:s=>{mv(s,{hco3:23,pco2:39,cl:106,k:3.9,est:"estable, sin litos nuevos",lv:"ok"})},fb:D("Bien: corrige acidosis y K, y el citrato urinario protege contra los litos.","En niños se requieren dosis mayores (hasta 4–8 mEq/kg/día).")},
  {t:"Bicarbonato de sodio como único álcali",pts:1,ef:s=>{mv(s,{hco3:22,pco2:38,cl:107,k:3.1,est:"K bajo persiste",lv:"warn"})},fb:"Corrige el HCO₃, pero no el K y la carga de Na aumenta la calciuria."},
  {t:"Tiazida para bajar el calcio urinario",pts:0,ef:s=>{mv(s,{k:2.7,est:"hipopotasemia",lv:"bad"})},fb:"No corrige la acidosis y empeora el K."}]}},
 s=>D("ATR distal: BAU positiva, pH urinario >5.5, K bajo, litiasis. K primero, luego citrato de potasio.","Variante hiperpotasémica (por voltaje): obstrucción, amilorida, trimetoprim; pH urinario >5.5 con K alto."),
 "Palmer BF, Kelepouris E, Clegg DJ. Renal tubular acidosis and management strategies. Adv Ther 2021;38:949; CCN 7.ª ed."),

caso("atr2","ATR proximal (Fanconi)",
 "Hombre de 52 años con VIH en tratamiento con tenofovir disoproxil (TDF). Dolor óseo; glucosuria con glucosa sérica 95; fosfato 1.9 mg/dL; ácido úrico 2.1.",
 {na:139,cl:112,hco3:16,pco2:31,k:3.2,est:"dolor óseo",lv:"warn"},["k","ag"],{
 n1:{t:"Acidosis sin brecha; pH urinario 5.2. Al dar bicarbonato, el pH urinario sube a 7.8 y la FE de HCO₃ es 20 %. ¿Diagnóstico?",op:[
  {t:"Fanconi por TDF con ATR proximal",pts:2,fb:D("Correcto: umbral bajo de reabsorción de HCO₃; con carga, bicarbonaturia (FE >15 %).","Fanconi: glucosuria normoglucémica, fosfaturia (osteomalacia), uricosuria, aminoaciduria, proteinuria de bajo peso molecular. Otras causas: mieloma (cadenas ligeras), ifosfamida, acetazolamida.")},
  {t:"ATR distal (tipo 1) por el TDF",pts:0,fb:"En la distal el pH urinario nunca baja de 5.5; aquí bajó a 5.2."},
  {t:"Diabetes con glucosuria intermitente",pts:0,fb:"La glucosuria con glucosa sérica de 95 es tubular."}]},
 n2:{t:"¿Manejo?",op:[
  {t:"Retirar TDF; reponer fosfato, K y álcali",pts:2,ef:s=>{mv(s,{hco3:20,pco2:35,cl:109,k:3.7,est:"mejora tubular",lv:"ok"})},fb:"Correcto: retirar la causa. Tenofovir alafenamida (TAF) tiene menos toxicidad tubular."},
  {t:"Bicarbonato 1 mEq/kg/día y seguir igual",pts:1,ef:s=>{mv(s,{hco3:17,pco2:32,k:2.9,est:"sin cambio",lv:"warn"})},fb:"La proximal pide 10–15 mEq/kg/día (se orina el álcali) y empeora el K. Falta retirar la causa."},
  {t:"Seguir TDF: la tubulopatía es benigna",pts:0,ef:s=>{mv(s,{hco3:15,pco2:30,k:3.0,est:"osteomalacia",lv:"bad"})},fb:"La toxicidad tubular progresa: osteomalacia y deterioro de la TFG."}]}},
 s=>D("ATR proximal: orina ácida en estado estable, bicarbonaturia al dar álcali, rasgos de Fanconi.",""),
 "Palmer BF y cols. Adv Ther 2021; CCN 7.ª ed. (tubulopatías y nefrotoxicidad por antivirales)."),

caso("atr4","ATR tipo 4 en diabetes",
 "Hombre de 66 años con DM2, ERC G3b (TFGe 38) e HTA tratada con IECA. En control: K⁺ 6.1.",
 {na:138,cl:112,hco3:17,pco2:32,k:6.1,est:"asintomático",lv:"warn"},["k","ag","cl"],{
 n1:{t:"BA 9. Orina: pH 5.2, BAU +15. Renina y aldosterona bajas. ¿Patrón?",op:[
  {t:"ATR tipo 4 (hipoaldosteronismo)",pts:2,fb:D("Correcto: acidifica (pH <5.5), pero produce poco NH₄⁺.","Hipoaldosteronismo hiporreninémico típico de nefropatía diabética; también IECA/ARA, AINE, heparina, trimetoprim, inhibidores de calcineurina.")},
  {t:"ATR distal clásica (tipo 1) por DM",pts:0,fb:"En la tipo 1 el pH urinario es >5.5 y el K suele estar bajo."},
  {t:"ATR proximal por nefropatía diabética",pts:0,fb:"La proximal no produce hiperpotasemia ni BAU positiva en estado estable."}]},
 n2:{t:"¿Cómo bajas el K sin perder la nefroprotección?",op:[
  {t:"Dieta, diurético y quelante de K",pts:2,ef:s=>{mv(s,{k:5.0,hco3:19,pco2:34,cl:110,est:"K controlado con IECA",lv:"ok"})},fb:D("Bien: al bajar el K se recupera la amoniogénesis y sube el HCO₃.","KDIGO 2024 favorece manejar la hiperpotasemia para mantener el bloqueo del SRAA.")},
  {t:"Suspender el IECA definitivamente",pts:1,ef:s=>{mv(s,{k:5.3,hco3:18,pco2:33,est:"pierde nefroprotección",lv:"warn"})},fb:"Baja el K, pero pierdes protección renal y cardiovascular. Es el último recurso."},
  {t:"Fludrocortisona 0.1 mg/día por la ATR",pts:1,ef:s=>{mv(s,{k:5.0,hco3:19,pco2:34,est:"edema, PA 160/95",lv:"warn"})},fb:"Funciona, pero retiene Na: HTA y edema. Mejor en pacientes sin HTA ni sobrecarga."}]},
 n3:{pre:s=>{mv(s,{hco3:17,pco2:32,k:5.0,cl:113})},t:"Tres meses después: K 5.0, HCO₃ 17. ¿Álcali?",op:[
  {t:"Bicarbonato oral sin pasar de lo normal",pts:2,ef:s=>{mv(s,{hco3:22,pco2:37,cl:109,k:4.7,est:"estable",lv:"ok"})},fb:"KDIGO 2024: considerar tratamiento farmacológico si HCO₃ <18, sin exceder el límite normal."},
  {t:"Meta HCO₃ 30 para proteger el hueso",pts:0,ef:s=>{mv(s,{hco3:30,pco2:45,cl:101,est:"edema, alcalosis",lv:"warn"})},fb:"No: no debe pasar del límite normal; carga de Na y alcalosis."},
  {t:"No dar álcali: empeora la PA en ERC",pts:0,ef:s=>{mv(s,{hco3:16,pco2:31,est:"acidosis persiste",lv:"warn"})},fb:"Con HCO₃ <18 la guía sugiere considerarlo."}]}},
 s=>D("ATR 4: K alto, pH urinario <5.5, NH₄⁺ bajo. Bajar el K mejora la acidosis.",""),
 "KDIGO 2024 Clinical Practice Guideline for CKD. Kidney Int 2024;105(4S):S117; Palmer BF y cols. Adv Ther 2021; CCN 7.ª ed."),

caso("vomito","Alcalosis por vómito",
 "Hombre de 40 años con 5 días de vómito por estenosis pilórica ulcerosa. Mareo al ponerse de pie, FC 112.",
 {na:136,cl:84,hco3:38,pco2:49,k:2.9,est:"hipovolémico",lv:"warn"},["k","cl","ag"],{
 n1:{t:"pCO₂ esperada ≈ 40 + 0.7 × 14 = 50: compensada. Orina: Na 35, K 40, Cl 8, pH 7.5. ¿Volumen?",op:[
  {t:"Hipovolémico: lo dice el Cl urinario",pts:2,fb:D("Correcto: el Na urinario sube por bicarbonaturia (arrastra Na y K); el Cl <20 refleja la avidez real.","En vómito crónico, cuando se alcanza nuevo estado estable, el Na urinario también baja.")},
  {t:"Euvolémico: lo dice el Na urinario >20",pts:0,fb:"En alcalosis metabólica el Na urinario engaña; usa el Cl urinario."},
  {t:"Exceso de mineralocorticoide primario",pts:0,fb:"No hay HTA y el Cl urinario es bajo: es cloro-sensible."}]},
 n2:{t:"¿Tratamiento?",op:[
  {t:"SS 0.9 % con KCl e IBP",pts:2,ef:s=>{mv(s,{hco3:28,pco2:42,cl:99,k:3.7,est:"euvolémico",lv:"ok"})},fb:"Correcto: Cl, volumen y K permiten que el riñón excrete el HCO₃."},
  {t:"Solo SS 0.9 %, sin KCl",pts:1,ef:s=>{mv(s,{hco3:32,pco2:45,cl:94,k:2.6,est:"K más bajo",lv:"warn"})},fb:"Mejora, pero la hipopotasemia mantiene la reabsorción de HCO₃ y la amoniogénesis."},
  {t:"Acetazolamida 250 mg IV",pts:0,ef:s=>{mv(s,{hco3:34,pco2:47,k:2.3,est:"más hipovolemia",lv:"bad"})},fb:"Con hipovolemia y K bajo, empeora ambos. Se usa en alcalosis con sobrecarga de volumen."}]},
 n3:{t:"¿Por qué el riñón no excretaba el exceso de HCO₃?",op:[
  {t:"Hipovolemia y déficit de Cl y de K",pts:2,fb:D("Exacto: la pendrina necesita Cl luminal para secretar HCO₃.","Aldosterona alta y K bajo estimulan la secreción de H⁺ distal y la amoniogénesis.")},
  {t:"La hipoventilación retuvo el CO₂",pts:0,fb:"La hipoventilación es compensación, no la causa del mantenimiento."},
  {t:"Un hiperaldosteronismo primario",pts:0,fb:"El aldosteronismo secundario a hipovolemia participa, pero no es primario."}]}},
 s=>D("Alcalosis cloro-sensible: Cl urinario <20; se corrige con NaCl y KCl.","Generación (pérdida de H⁺) vs mantenimiento (volumen, Cl, K): separarlas guía el tratamiento."),
 "Do C, Vasquez PC, Soleimani M. Metabolic alkalosis: core curriculum 2022. Am J Kidney Dis 2022;80:536; CCN 7.ª ed."),

caso("gitelman","Diurético o Gitelman",
 "Mujer de 24 años, delgada, con calambres y fatiga. PA 100/60. Niega medicamentos.",
 {na:137,cl:92,hco3:32,pco2:45,k:2.8,mg:1.2,est:"calambres",lv:"warn"},["k","mg","cl"],{
 n1:{t:"Alcalosis metabólica compensada. Cl urinario 60. ¿Qué significa?",op:[
  {t:"Cloro-resistente: diurético o tubulopatía",pts:2,fb:"Correcto: con PA normal-baja, el riñón pierde NaCl de forma primaria."},
  {t:"Cloro-sensible: vómito autoinducido oculto",pts:0,fb:"En vómito el Cl urinario es <20 (salvo si también usa diuréticos)."},
  {t:"Exceso mineralocorticoide primario",pts:0,fb:"Daría HTA, no PA 100/60."}]},
 n2:{t:"Mg 1.2, calciuria baja. Antes de etiquetarlo como Gitelman, ¿qué pides?",op:[
  {t:"Diuréticos en orina, luego genética",pts:2,fb:D("Correcto: el uso oculto de tiazidas imita a Gitelman.","Gitelman: hipocalciuria + hipomagnesemia (NCC). Bartter: calciuria normal o alta (NKCC2/ROMK/ClC-Kb), a veces nefrocalcinosis.")},
  {t:"Ya es Gitelman: inicia tratamiento",pts:1,fb:"Probable, pero falta descartar diuréticos ocultos o vómito."},
  {t:"Biopsia renal para tipificar la tubulopatía",pts:0,fb:"No aporta al diagnóstico de una tubulopatía."}]},
 n3:{t:"Escrutinio negativo; variantes en SLC12A3. ¿Tratamiento?",op:[
  {t:"Sal libre, KCl y Mg; amilorida si falta",pts:2,ef:s=>{mv(s,{hco3:28,pco2:42,k:3.3,mg:1.7,cl:97,est:"menos calambres",lv:"ok"})},fb:"Bien: metas realistas K ≥3.0 y Mg ≥1.46 mg/dL (0.6 mmol/L)."},
  {t:"Tiazida a dosis baja como en la litiasis",pts:0,ef:s=>{mv(s,{hco3:35,pco2:47,k:2.3,mg:1.0,est:"peor",lv:"bad"})},fb:"Imitas el defecto: más pérdida de K y Mg."},
  {t:"Solo dieta rica en plátano y aguacate",pts:0,ef:s=>{mv(s,{k:2.9,mg:1.2,est:"sin cambio",lv:"warn"})},fb:"Insuficiente: necesita suplementos de K y Mg."}]}},
 s=>D("Alcalosis cloro-resistente sin HTA: diurético, Gitelman o Bartter. Descarta diurético oculto antes de la genética.",""),
 "Blanchard A y cols. Gitelman syndrome: consensus and guidance from a KDIGO Controversies Conference. Kidney Int 2017;91:24 (guía vigente no actualizada); CCN 7.ª ed."),

caso("epoc","EPOC con alcalosis superpuesta",
 "Hombre de 72 años con EPOC, retenedor crónico (basal pCO₂ 60, HCO₃ 32). Ingresa por exacerbación con somnolencia.",
 {na:138,cl:92,hco3:34,pco2:80,k:4.0,est:"somnoliento",lv:"bad"},["k","cl"],{
 n1:{t:"pCO₂ 80, HCO₃ 34. Crónica esperada a 80: 38. Desde su basal (60 → 80), aguda: 32 + 2 = 34. ¿Lectura?",op:[
  {t:"Acidosis respiratoria aguda sobre crónica",pts:2,fb:"Correcto: el HCO₃ subió solo 1 por cada 10 desde su basal."},
  {t:"Acidosis respiratoria crónica compensada",pts:0,fb:"Para crónica a 80 esperarías HCO₃ ≈38 y pH menos bajo."},
  {t:"Acidosis respiratoria + acidosis metabólica",pts:0,fb:"El HCO₃ está por encima del rango agudo desde 40: no hay acidosis metabólica."}]},
 n2:{t:"Ventilación mecánica. ¿Meta de pCO₂?",op:[
  {t:"Bajar despacio hasta su basal (~55–60)",pts:2,ef:s=>{mv(s,{pco2:58,hco3:33,est:"despierto",lv:"warn"})},fb:"Correcto: su riñón ya retiene HCO₃; normalizar la pCO₂ produce alcalemia."},
  {t:"Normalizar la pCO₂ a 40 en la primera hora",pts:0,ef:s=>{mv(s,{pco2:40,hco3:33,est:"alcalemia, arritmias",lv:"bad"})},fb:"Alcalosis poshipercápnica: pH ~7.53 con riesgo de convulsiones y arritmias."}]},
 n3:{pre:s=>{mv(s,{pco2:60,hco3:40,cl:86,k:3.3,est:"recibió furosemida",lv:"warn"})},t:"Día 3, tras furosemida: pCO₂ 60, HCO₃ 40 (crónica esperada ≈31). ¿Qué hay?",op:[
  {t:"Alcalosis metabólica: KCl y acetazolamida",pts:2,ef:s=>{mv(s,{hco3:33,pco2:56,cl:93,k:4.0,est:"mejor destete",lv:"ok"})},fb:D("Exacto: el HCO₃ excede la compensación; la alcalemia deprime el estímulo respiratorio y dificulta el destete.","Acetazolamida 250–500 mg; si hay hipovolemia, NaCl en lugar de acetazolamida.")},
  {t:"Es compensación renal: no hacer nada",pts:0,ef:s=>{mv(s,{hco3:41,pco2:62,k:3.1,est:"destete difícil",lv:"warn"})},fb:"Un HCO₃ 9 por encima de lo esperado no es compensación."},
  {t:"Más furosemida para destetar del ventilador",pts:0,ef:s=>{mv(s,{hco3:43,pco2:63,cl:83,k:2.9,est:"peor",lv:"bad"})},fb:"La contracción de volumen y la hipopotasemia agravan la alcalosis."}]}},
 s=>D("En retenedores crónicos, la meta es su basal. Un HCO₃ por arriba de lo esperado es alcalosis metabólica agregada.",""),
 "Berend K, de Vries APJ, Gans ROB. NEJM 2014;371:1434; CCN 7.ª ed."),

caso("triple","Triple trastorno",
 "Hombre de 50 años con alcoholismo, 4 días de vómito y sin comer. Febril, FR 32, crepitantes en base derecha. Glucosa 82.",
 {na:135,cl:86,hco3:18,pco2:22,k:3.1,est:"taquipneico",lv:"bad"},["k","ag","cl"],{
 n1:{t:"pH alcalémico, HCO₃ 18, pCO₂ 22, BA 31 (Δ/Δ ≈3). ¿Cuántos trastornos?",op:[
  {t:"Tres: dos metabólicos y uno respiratorio",pts:2,fb:D("Correcto: la BA subió 19 y el HCO₃ bajó solo 6.","Para acidosis con HCO₃ 18 esperarías pCO₂ 35 (Winter); 22 es alcalosis respiratoria (sepsis, abstinencia). El Δ/Δ >2 revela el vómito.")},
  {t:"Dos: acidosis con brecha y alcalosis respiratoria",pts:1,fb:"Te faltó el Δ/Δ: el HCO₃ cayó mucho menos que lo que subió la BA."},
  {t:"Uno: alcalosis respiratoria crónica",pts:0,fb:"Una BA de 31 nunca es compensación."}]},
 n2:{t:"β-hidroxibutirato 5, lactato 2, brecha osmolar 8. ¿Tratamiento?",op:[
  {t:"Tiamina, SG 5 % con NaCl y KCl",pts:2,ef:s=>{mv(s,{hco3:24,pco2:36,cl:100,k:3.8,est:"mejorando",lv:"warn"})},fb:"Correcto: cetoacidosis alcohólica. La glucosa y el volumen frenan la cetogénesis; tiamina antes."},
  {t:"Insulina en infusión por la cetosis",pts:0,ef:s=>{mv(s,{k:2.6,est:"hipoglucemia",lv:"bad"})},fb:"La glucosa es 82: es cetoacidosis alcohólica, no CAD. Provocaste hipoglucemia e hipopotasemia."},
  {t:"Bicarbonato IV por la brecha de 31",pts:0,ef:s=>{mv(s,{hco3:24,pco2:22,est:"alcalemia grave",lv:"bad"})},fb:"¡El pH ya está alto! Agravaste la alcalemia."}]}},
 s=>D("Lee siempre el Δ/Δ: puede esconder un tercer trastorno.","Salicilatos: otro clásico de alcalosis respiratoria + acidosis con brecha."),
 "Berend K y cols. NEJM 2014;371:1434; CCN 7.ª ed."),

caso("salina","Acidosis por SS 0.9 %",
 "Mujer de 55 años en el posoperatorio de colectomía. Recibió 8 L de SS 0.9 % en 24 h. Hemodinámicamente estable.",
 {na:141,cl:117,hco3:17,pco2:32,k:4.0,est:"estable",lv:"warn"},["cl","ag"],{
 n1:{t:"BA 7 (albúmina 3.0 → corregida 9.5). ¿Causa principal?",op:[
  {t:"Hiperclorémica por la SS 0.9 %",pts:2,fb:D("Correcto: el SS tiene Na y Cl iguales (154): baja la diferencia Na − Cl plasmática.","Visión de Stewart: menos diferencia de iones fuertes = más disociación de agua = más H⁺.")},
  {t:"Acidosis láctica oculta por hipoperfusión",pts:1,fb:"Vale medir el lactato, pero la BA corregida es normal."},
  {t:"ATR distal desenmascarada por cirugía",pts:0,fb:"El contexto explica todo; no hay razón para pensar en ATR."}]},
 n2:{t:"¿Qué cambias?",op:[
  {t:"Balanceado si aún los necesita; si no, nada",pts:2,ef:s=>{mv(s,{hco3:21,pco2:36,cl:110,est:"mejora",lv:"ok"})},fb:"Correcto: se corrige sola al dejar de aportar Cl."},
  {t:"Bicarbonato IV hasta llevar el HCO₃ a 24",pts:0,ef:s=>{mv(s,{hco3:22,pco2:37,na:145,est:"más sodio y volumen",lv:"warn"})},fb:"Innecesario: corrige un número y agrega Na y volumen."},
  {t:"Más SS 0.9 % para mejorar la diuresis",pts:0,ef:s=>{mv(s,{hco3:15,pco2:30,cl:120,est:"edema",lv:"bad"})},fb:"Más Cl, más acidosis y edema."}]},
 n3:{t:"¿Qué dice la evidencia de balanceadas vs SS?",op:[
  {t:"Balanceadas: menos eventos renales (SMART)",pts:2,fb:"Correcto: beneficio modesto, mayor con volúmenes grandes."},
  {t:"SS 0.9 %: menos LRA en SMART y también en PLUS",pts:0,fb:"No: en SMART fue al revés."}]}},
 s=>D("La acidosis por SS es sin brecha y se resuelve al dejar de aportar cloro.",""),
 "Semler MW y cols. SMART. NEJM 2018; Zampieri FG y cols. BaSICS. JAMA 2021; Finfer S y cols. PLUS. NEJM 2022."),

caso("erc","Bicarbonato en ERC",
 "Hombre de 78 años con ERC G4 (TFGe 22). HCO₃ venoso 20, PA 150/90, edema leve. Pregunta si el bicarbonato \"protege el riñón\".",
 {na:139,cl:108,hco3:20,pco2:36,k:5.0,est:"edema leve",lv:"warn"},["k","ag"],{
 n1:{t:"HCO₃ 20. ¿Inicias bicarbonato de sodio?",op:[
  {t:"Aún no: dieta con más vegetales y vigilar",pts:2,ef:s=>{mv(s,{hco3:20,pco2:36,est:"igual",lv:"warn"})},fb:D("Correcto: KDIGO 2024 sugiere considerar fármacos si HCO₃ <18. BiCARB (≥60 años, TFGe <30, HCO₃ <22): sin beneficio y más eventos adversos.","Ley anterior: KDIGO 2012 sugería álcali si HCO₃ <22. Cambió tras BiCARB y VALOR-CKD (veverimer, neutro).")},
  {t:"Sí, bicarbonato oral para una meta de 24–26",pts:0,ef:s=>{mv(s,{hco3:24,pco2:39,est:"más edema, PA 160/95",lv:"bad"})},fb:"Ley anterior. Con HCO₃ 20 no hay beneficio probado y la carga de Na empeoró PA y edema."}]},
 n2:{pre:s=>{mv(s,{hco3:16,pco2:31,k:5.6,cl:112})},t:"Seis meses después: HCO₃ 16, K 5.6. ¿Ahora?",op:[
  {t:"Bicarbonato oral sin pasar de lo normal",pts:2,ef:s=>{mv(s,{hco3:21,pco2:36,k:5.1,cl:108,est:"estable",lv:"ok"})},fb:"Correcto: HCO₃ <18. Vigila PA, edema y K; el álcali también baja el K."},
  {t:"Esperar a iniciar la diálisis crónica",pts:0,ef:s=>{mv(s,{hco3:14,pco2:29,k:5.9,est:"debilidad, catabolismo",lv:"bad"})},fb:"La acidosis persistente causa catabolismo muscular, pérdida ósea y más K."},
  {t:"Veverimer para evitar la carga de sodio",pts:0,fb:"No está disponible y VALOR-CKD no mostró beneficio renal."}]},
 n3:{t:"Con bicarbonato de sodio aparece más edema y PA 165/95.",op:[
  {t:"Diurético de asa, menos sal; sigue álcali",pts:2,ef:s=>{mv(s,{est:"PA 140/85, sin edema",lv:"ok"})},fb:"Correcto: el diurético también ayuda con el K."},
  {t:"Suspender el álcali y aceptar un HCO₃ 16",pts:1,ef:s=>{mv(s,{hco3:16,pco2:31,est:"acidosis persiste",lv:"warn"})},fb:"Opción si no tolera, pero primero intenta el diurético."},
  {t:"Cambiar a citrato de sodio a dosis más alta",pts:0,ef:s=>{mv(s,{est:"edema igual",lv:"warn"})},fb:"El citrato de sodio aporta el mismo Na."}]}},
 s=>D("En ERC: tratar si HCO₃ <18, sin pasar del límite normal y vigilando PA, volumen y K.",""),
 "KDIGO 2024 CKD. Kidney Int 2024;105(4S):S117; BiCARB (Witham MD y cols. BMC Med 2020); VALOR-CKD (Tangri N y cols. JASN 2024)."),

caso("oxoprolina","5-oxoprolina y D-láctica",
 "Mujer de 76 años, desnutrida, con sepsis urinaria y ERC G3a. Recibe paracetamol 1 g cada 6 h desde hace 3 semanas y flucloxacilina.",
 {na:138,cl:104,hco3:10,pco2:23,k:4.2,lac:1.4,og:6,est:"confusa",lv:"bad"},["ag","lac","og"],{
 n1:{t:"BA 24. Lactato normal, cetonas negativas, brecha osmolar 6, creatinina estable. ¿Qué sospechas?",op:[
  {t:"5-oxoprolina (ácido piroglutámico)",pts:2,fb:D("Correcto: paracetamol crónico con glutatión agotado (desnutrición, sepsis, ERC, mujer, flucloxacilina).","Confirma con ácidos orgánicos en orina. Es una brecha sin explicación por las causas habituales.")},
  {t:"Acidosis urémica por progresión de ERC",pts:0,fb:"Con ERC G3a y creatinina estable, la uremia no explica una BA de 24."},
  {t:"Cetoacidosis de ayuno por desnutrición",pts:0,fb:"Las cetonas son negativas."}]},
 n2:{t:"¿Manejo?",op:[
  {t:"Retirar paracetamol; N-acetilcisteína",pts:2,ef:s=>{mv(s,{hco3:19,pco2:33,cl:105,est:"más despierta",lv:"warn"})},fb:"Correcto: la NAC repone glutatión y corta el ciclo del γ-glutamilo."},
  {t:"Bicarbonato y seguir con el paracetamol",pts:0,ef:s=>{mv(s,{hco3:12,pco2:25,est:"sin mejoría",lv:"bad"})},fb:"La producción continúa mientras siga el paracetamol."}]},
 n3:{t:"Otro paciente: intestino corto, confusión y ataxia tras comer pan dulce. Lactato del laboratorio normal. ¿Qué pides?",op:[
  {t:"D-lactato por método específico",pts:2,ef:s=>{mv(s,{hco3:21,pco2:35,est:"D-láctica identificada",lv:"ok"})},fb:D("Correcto: el ensayo habitual solo mide L-lactato.","Manejo: restringir carbohidratos simples, antibiótico oral (metronidazol) y bicarbonato.")},
  {t:"Repetir el lactato en gasometría",pts:0,fb:"Volverá a salir normal: mide L-lactato."},
  {t:"TC de cráneo como único estudio",pts:0,fb:"Puede ser normal; la clave es metabólica."}]}},
 s=>D("Brecha \"sin explicación\": piensa 5-oxoprolina (paracetamol) y D-lactato (intestino corto).","Otra en UCI: propilenglicol (vehículo de lorazepam o diazepam IV): brecha osmolar y lactato altos; suspende la infusión."),
 "Comprehensive Clinical Nephrology 7.ª ed. (acidosis metabólica con brecha); Emmett M. Acetaminophen toxicity and 5-oxoproline. CJASN 2014;9:191 (parteaguas)."),

caso("salicilatos","Salicilatos",
 "Mujer de 34 años tras ingerir unas 40 tabletas de ácido acetilsalicílico. Tinnitus, náusea y respiración rápida y profunda. Está alerta.",
 {na:140,cl:103,hco3:13,pco2:20,k:3.4,glu:88,lac:2.2,est:"tinnitus, taquipnea",lv:"warn"},["k","ag","glu"],{
 n1:{t:"pH 7.44, pCO₂ 20, HCO₃ 13, BA 24. ¿Cómo lo lees?",op:[
  {t:"Alcalosis respiratoria con acidosis de brecha",pts:2,fb:D("Correcto: el salicilato estimula el centro respiratorio y desacopla la fosforilación oxidativa.","En el adulto domina la alcalosis respiratoria; en el niño, la acidosis. Winter para HCO₃ 13 da 27.5 ± 2: una pCO₂ de 20 es demasiado baja.")},
  {t:"Alcalosis respiratoria crónica bien compensada",pts:0,fb:"Una brecha aniónica de 24 nunca es compensación renal de nada."},
  {t:"Acidosis metabólica con brecha, sola y simple",pts:0,fb:"Con HCO₃ 13 esperarías pCO₂ 27.5 ± 2 (Winter). La de 20 revela alcalosis respiratoria primaria."}]},
 n2:{t:"Salicilemia 76 mg/dL y sube. K⁺ 3.4. ¿Qué haces?",op:[
  {t:"KCl y bicarbonato IV: orina pH 7.5–8",pts:2,ef:s=>{mv(s,{hco3:17,pco2:24,k:3.9,est:"orina pH 7.6",lv:"warn"})},fb:D("Correcto: alcalinizar atrapa el salicilato ionizado fuera del SNC y del túbulo. Sin K⁺ la orina no se alcaliniza.","150 mEq de NaHCO₃ en 1 L de SG 5 % más 20–40 mEq de KCl. Vigila el K, que cae.")},
  {t:"Intubar y ventilar con frecuencia baja",pts:0,ef:s=>{mv(s,{pco2:45,hco3:16,est:"coma, convulsión",lv:"bad"})},fb:"Error letal clásico: al bajar la ventilación cae el pH, el salicilato entra al cerebro. Si hay que intubar, hiperventila."},
  {t:"Carbón activado y vigilancia, nada más",pts:1,ef:s=>{mv(s,{hco3:11,pco2:18,k:3.2,est:"confusa",lv:"bad"})},fb:"El carbón seriado ayuda, pero con niveles en ascenso hace falta alcalinizar."}]},
 n3:{pre:s=>{mv(s,{hco3:12,pco2:22,k:3.6,est:"desorientada",lv:"bad"})},t:"Salicilemia 105 mg/dL y ahora desorientada. ¿Conducta?",op:[
  {t:"Hemodiálisis intermitente urgente",pts:2,ef:s=>{mv(s,{hco3:20,pco2:33,k:4.0,est:"alerta, nivel 28",lv:"ok"})},fb:D("Correcto: EXTRIP recomienda TRE con estado mental alterado o nivel >100 mg/dL, sin importar lo demás.","También con SDRA que requiere oxígeno, falla del tratamiento estándar o pH ≤7.20. Con riñón afectado baja el umbral a 80–90 mg/dL.")},
  {t:"Subir el bicarbonato y esperar 6 h más",pts:0,ef:s=>{mv(s,{hco3:14,pco2:24,est:"convulsión",lv:"bad"})},fb:"Con neurotoxicidad y nivel >100 mg/dL esperar es perder tiempo: toca diálisis."},
  {t:"Diálisis peritoneal por acceso más rápido",pts:0,ef:s=>{mv(s,{hco3:13,pco2:23,est:"sin mejoría",lv:"bad"})},fb:"Depura demasiado poco. La hemodiálisis intermitente es la modalidad de elección."}]}},
 s=>D("Adulto: alcalosis respiratoria + acidosis con brecha. Alcaliniza con KCl; nunca hipoventiles. Diálisis si hay neurotoxicidad.","Nivel y clínica no van de la mano: el tinnitus aparece pronto, el coma tarde. Hipoglucemia del SNC con glucosa normal: da dextrosa."),
 "Juurlink DN y cols. EXTRIP salicylate. Ann Emerg Med 2015;66:165; CCN 7.ª ed., cap. 13."),

caso("eudka","Cetoacidosis euglucémica (iSGLT2)",
 "Mujer de 58 años con DM2 que toma empagliflozina. Dos días tras colecistectomía sigue en ayuno, con vómito y dolor abdominal. Glucosa 190.",
 {na:136,cl:98,hco3:8,pco2:22,k:4.9,glu:190,lac:2.0,est:"náusea, ayuno",lv:"bad"},["k","ag","glu"],{
 n1:{t:"BA 30, albúmina 4.0, Winter 20 ± 2 (pCO₂ 22). ¿Qué pides?",op:[
  {t:"β-hidroxibutirato en sangre",pts:2,ef:s=>{mv(s,{est:"BHB 6.2 mmol/L",lv:"bad"})},fb:D("Correcto: la glucemia normal retrasa el diagnóstico. Mide BHB en toda brecha alta con iSGLT2.","Definición ADA 2024 de euDKA: glucosa <200 mg/dL con cetonas y acidosis. Son ~10 % de las cetoacidosis.")},
  {t:"Cetonas en tira reactiva de orina",pts:1,ef:s=>{mv(s,{est:"tira débilmente positiva",lv:"bad"})},fb:"La tira mide acetoacetato y subestima el BHB: puede salir casi negativa al inicio."},
  {t:"Lipasa y TC: es dolor posquirúrgico",pts:0,ef:s=>{mv(s,{hco3:7,pco2:20,est:"peor acidosis",lv:"bad"})},fb:"La brecha de 30 exige explicación ahora; perdiste horas."}]},
 n2:{t:"BHB 6.2 mmol/L. ¿Cómo tratas?",op:[
  {t:"Insulina IV con dextrosa, más volumen",pts:2,ef:s=>{mv(s,{hco3:14,pco2:28,glu:150,k:4.2,est:"brecha cerrando",lv:"warn"})},fb:D("Correcto: sin dextrosa no puedes sostener la insulina que frena la cetogénesis.","Insulina 0.05–0.1 U/kg/h con glucosado al 5–10 %; suspende el iSGLT2. K <5.0: repón 20–30 mEq/L.")},
  {t:"Solo volumen e insulina IV, sin dextrosa",pts:0,ef:s=>{mv(s,{glu:54,hco3:10,pco2:24,est:"hipoglucemia",lv:"bad"})},fb:"Con glucosa de 190 la insulina sin dextrosa la desploma y hay que suspenderla: la cetosis sigue."},
  {t:"Solo líquidos; la glucosa no está alta",pts:0,ef:s=>{mv(s,{hco3:7,pco2:20,est:"cetosis persistente",lv:"bad"})},fb:"La cetogénesis solo se frena con insulina. La acidosis avanza."}]},
 n3:{pre:s=>{mv(s,{hco3:17,pco2:31,cl:109,na:138,glu:140,k:4.0,est:"tolera la vía oral",lv:"warn"})},t:"BHB 0.4, HCO₃ 17, Cl 109, BA 12. ¿Alta y qué le dices?",op:[
  {t:"Resuelta: iSGLT2 fuera en ayuno o cirugía",pts:2,ef:s=>{mv(s,{hco3:21,pco2:36,est:"resuelta",lv:"ok"})},fb:D("Correcto: BHB <0.6 y pH ≥7.3 es resolución. Lo que queda es hiperclorémico.","Reglas de días de enfermedad: suspender el iSGLT2 en ayuno, vómito, infección aguda o cirugía, y reiniciar al comer bien.")},
  {t:"Seguir la insulina IV hasta llevar HCO₃ a 24",pts:0,ef:s=>{mv(s,{k:3.2,glu:62,est:"hipoglucemia",lv:"bad"})},fb:"El HCO₃ bajo ya es hiperclorémico por el suero. La BA cerró."},
  {t:"Reanudar el iSGLT2 hoy mismo, al egreso",pts:0,ef:s=>{mv(s,{hco3:15,pco2:29,est:"recaída de cetosis",lv:"bad"})},fb:"Aún come poco: reanudarlo ahora repite el cuadro."}]}},
 s=>D("Con iSGLT2, una brecha alta sin hiperglucemia es cetoacidosis hasta medir el BHB. Insulina con dextrosa.","ADA 2024 bajó el corte de glucosa a ≥200 mg/dL o diabetes conocida, con cetonas ≥3 y pH <7.3 o HCO₃ <18."),
 "Umpierrez GE y cols. Diabetes Care 2024;47:1257 (Diabetologia 2024;67:1455); CCN 7.ª ed., cap. 13."),

caso("metformina","Metformina y lactato (MALA)",
 "Hombre de 71 años con DM2 y ERC G3b que siguió tomando metformina durante 4 días de diarrea. Llega hipotenso, anúrico y somnoliento.",
 {na:140,cl:100,hco3:4,pco2:18,k:5.8,lac:22,glu:96,est:"choque, anuria",lv:"bad"},["k","ag","lac"],{
 n1:{t:"pH 6.97, BA 36, lactato 22, creatinina 5.2. pCO₂ 18 > Winter 14 ± 2: ya se fatiga. ¿Causa?",op:[
  {t:"Acidosis láctica asociada a metformina",pts:2,fb:D("Correcto: la LRA por diarrea acumuló el fármaco, que inhibe la gluconeogénesis y el complejo I.","El lactato explica casi toda la brecha. Se suspende en enfermedad aguda, vómito o diarrea (reglas de días de enfermedad).")},
  {t:"Cetoacidosis diabética con glucosa normal",pts:0,fb:"Sin iSGLT2 y con glucosa de 96 es improbable; mide BHB, pero el lactato de 22 ya explica la brecha."},
  {t:"Intoxicación por metanol o etilenglicol",pts:0,fb:"Sin brecha osmolar ni exposición. El lactato de 22 basta."}]},
 n2:{t:"pH 6.97, lactato 22, choque, anuria y fatiga respiratoria. ¿Depuración?",op:[
  {t:"Hemodiálisis intermitente ya",pts:2,ef:s=>{mv(s,{hco3:14,pco2:28,k:4.6,lac:7,est:"menos aminas",lv:"warn"})},fb:D("Correcto: EXTRIP indica TRE con lactato >20, pH ≤7.0, choque o deterioro del estado de alerta.","Suspender cuando el lactato baje de 3 y el pH suba de 7.35; vigila el rebote, porque la metformina sale del compartimento tisular.")},
  {t:"Solo bicarbonato en infusión y aminas",pts:1,ef:s=>{mv(s,{hco3:9,pco2:24,k:5.5,lac:21,est:"sin mejorar",lv:"bad"})},fb:"Gana tiempo, pero no retira el fármaco ni el lactato. Con pH ≤7.0 y choque, toca diálisis."},
  {t:"Terapia continua porque está hipotenso",pts:1,ef:s=>{mv(s,{hco3:10,pco2:25,lac:15,est:"mejora lenta",lv:"warn"})},fb:"Aceptable si no hay HD, pero depura menos; EXTRIP prefiere la intermitente en el cuadro grave."}]},
 n3:{t:"Sale de la UCI con creatinina 1.9 (basal 1.6). ¿Y la metformina?",op:[
  {t:"Reanudar con TFGe ≥30 y días de enfermedad",pts:2,ef:s=>{mv(s,{hco3:22,pco2:38,k:4.4,lac:1.6,est:"estable",lv:"ok"})},fb:D("Correcto: no está contraindicada en ERC G3; lo que mata es seguirla en la enfermedad aguda.","Contraindicada con TFGe <30; entre 30 y 45 no se inicia y se usa dosis reducida. Se suspende en vómito, diarrea, sepsis, contraste o ayuno.")},
  {t:"Prohibirla de por vida por el antecedente",pts:0,fb:"Pierde un fármaco útil y barato. El problema fue no suspenderla al enfermar."},
  {t:"Reanudarla hoy a dosis plena y sin reglas nuevas",pts:0,fb:"Con la creatinina aún sin recuperar, repites el episodio."}]}},
 s=>D("Metformina + enfermedad aguda con LRA = lactato muy alto. Diálisis con pH ≤7.0, lactato >20 o choque.","Lactato tipo B: metformina, linezolid, propofol, tiamina, linfoma. Tipo A: hipoperfusión."),
 "Calello DP y cols. EXTRIP metformin. Crit Care Med 2015;43:1716; Roberts DM, Ghannoum M. Clin Toxicol 2023;61:203; CCN 7.ª ed.")
];

/* ---------- Reto: gasometrías generadas al azar ---------- */
const ESC={
 ambp:{ctx:["Sepsis abdominal","Cetoacidosis diabética","Convulsión tónico-clónica","Intoxicación por metanol"],f:()=>{const h=rnd(6,17);return{h,pc:1.5*h+8+rf(-1.5,1.5),dA:(24-h)*rf(1.1,1.8)}}},
 amsb:{ctx:["Diarrea de 5 días","Reanimación con SS 0.9 %","Síndrome de Sjögren","Ureterosigmoidostomía"],f:()=>{const h=rnd(9,18);return{h,pc:1.5*h+8+rf(-1.5,1.5),dA:rf(-2,2)}}},
 alm:{ctx:["Vómito persistente","Uso de furosemida","Aspiración por sonda nasogástrica"],f:()=>{const h=rnd(31,42);return{h,pc:40+0.7*(h-24)+rf(-1.5,1.5),dA:rf(-1,2)}}},
 ara:{ctx:["Sobredosis de opioides","Crisis asmática que se agota"],f:()=>{const pc=rnd(58,85);return{h:24+0.1*(pc-40)+rf(-1,1),pc,dA:0}}},
 arc:{ctx:["EPOC estable","Obesidad-hipoventilación"],f:()=>{const pc=rnd(55,72);return{h:24+0.35*(pc-40)+rf(-1,1),pc,dA:0}}},
 alra:{ctx:["Ataque de pánico","Tromboembolia pulmonar"],f:()=>{const pc=rnd(22,30);return{h:24-0.2*(40-pc)+rf(-1,1),pc,dA:0}}},
 alrc:{ctx:["Embarazo de 30 semanas","Cirrosis","Altitud (residente en mina de altura)"],f:()=>{const pc=rnd(24,30);return{h:24-0.4*(40-pc)+rf(-1,1),pc,dA:0}}},
 ambp_ar:{ctx:["Paro cardiorrespiratorio","Choque séptico con fatiga respiratoria"],f:()=>{const h=rnd(8,16);return{h,pc:1.5*h+8+rf(7,15),dA:(24-h)*rf(1.1,1.8)}}},
 ambp_alr:{ctx:["Intoxicación por salicilatos","Sepsis con taquipnea"],f:()=>{const h=rnd(10,17);return{h,pc:1.5*h+8-rf(6,10),dA:(24-h)*rf(1.1,1.8)}}},
 amsb_alr:{ctx:["Cirrosis con diarrea por lactulosa"],f:()=>{const h=rnd(14,19);return{h,pc:1.5*h+8-rf(6,9),dA:rf(-1,2)}}},
 arc_alm:{ctx:["EPOC tratado con furosemida","EPOC tras ventilación agresiva"],f:()=>{const pc=rnd(55,70);return{h:24+0.35*(pc-40)+rf(5,9),pc,dA:0}}},
 ambp_sb:{ctx:["CAD en recuperación con SS 0.9 %","LRA con diarrea"],f:()=>{const h=rnd(8,13),dH=24-h;return{h,pc:1.5*h+8+rf(-1.5,1.5),dA:dH*rf(0.35,0.65),min:6}}},
 ambp_alm:{ctx:["Uremia con vómito","Cetoacidosis alcohólica con vómito"],f:()=>{const h=rnd(14,20);return{h,pc:1.5*h+8+rf(-1.5,1.5),dA:(24-h)*rf(2.4,3.5)}}},
 triple:{ctx:["Alcoholismo, vómito y neumonía","Salicilatos y vómito"],f:()=>{const h=rnd(15,20);return{h,pc:1.5*h+8-rf(8,12),dA:(24-h)*rf(2.4,3.2)}}}};
const NIVR={1:["ambp","amsb","alm","ara","arc","alra","alrc"],2:["ambp","amsb","alm","arc","ambp_ar","ambp_alr","amsb_alr","arc_alm"],3:["ambp_ar","ambp_alr","ambp_sb","ambp_alm","triple","arc_alm","amsb_alr"]};
function genReto(nivel){for(let i=0;i<80;i++){const k=pick(NIVR[nivel]),e=ESC[k],g=e.f();let dA=g.min?Math.max(g.min,g.dA):g.dA;
  const h=Math.round(g.h),pc=Math.round(g.pc),na=rnd(134,144),alb=nivel===3?pick([2,2.5,3,3.5,4]):nivel===2?pick([3.5,4]):4;
  const agc=12+dA,ag=Math.round(agc-2.5*(4-alb)),cl=na-h-ag,ph=r2(phDe(h,pc));if(cl<80||cl>125||ph<6.85||ph>7.65)continue;if(ph>7.36&&ph<7.44)continue; // pH casi normal: el primario sería ambiguo
  const v={ph,pco2:pc,hco3:h,na,cl,alb};const o=analiza(v);if(!o||o.prim==="mixA"||o.prim==="mixAlk"||o.prim==="normal"||o.comp==="ayc"||o.comp==="a/c")continue;
  if(o.agE&&o.dd!=null&&(Math.abs(o.dd-1)<0.12||Math.abs(o.dd-2)<0.15))continue;
  if(o.almGris)continue; // pCO₂ en zona gris de la alcalosis metabólica
  if(Math.abs(o.agc-15)<1.5)continue; // evita BA limítrofe
  return{v,ctx:pick(e.ctx),prim:o.prim,comp:o.comp,agE:o.agE,agc:r1(o.agc),ag:o.ag,dcod:o.dcod,dd:o.dd==null?null:r2(o.dd),dx:o.dx,exp:o.exp,ph,pco2:pc,hco3:h,na,cl,alb,tr:[]}}
 const v={ph:7.25,pco2:26,hco3:11,na:138,cl:100,alb:4},o=analiza(v);return{v,ctx:"Sepsis",prim:o.prim,comp:o.comp,agE:o.agE,agc:o.agc,ag:o.ag,dcod:o.dcod,dd:r2(o.dd),dx:o.dx,exp:o.exp,ph:7.25,pco2:26,hco3:11,na:138,cl:100,alb:4,tr:[]}}
const datos=s=>'<div class="box small case">'+esc(s.ctx)+'. <b>pH '+s.ph.toFixed(2)+' · pCO₂ '+s.pco2+' · HCO₃ '+s.hco3+'</b> · Na '+s.na+' · Cl '+s.cl+' · albúmina '+tN(s.alb,1)+'</div>';
function variantes(dx){const out=new Set(),k=dx.join("|"),T=c=>dxTxt(c);
 const sw={AMBA:"AMSB",AMSB:"AMBA",AR:"ALR",ALR:"AR",ARa:"ARc",ARc:"ARa",ALRa:"ALRc",ALRc:"ALRa",ALM:"AMSB"};
 dx.forEach((c,i)=>{const d=dx.slice();d[i]=sw[c]||c;out.add(T([...new Set(d)]))});
 if(dx.length>1)out.add(T(dx.slice(0,-1)));
 if(!dx.includes("ALM"))out.add(T(dx.concat("ALM")));if(!dx.includes("AMSB")&&dx.includes("AMBA"))out.add(T(dx.concat("AMSB")));
 [["AMBA"],["AMSB"],["ALM"],["ARc"],["ALRa"],["AMBA","ALR"],["AMBA","ALM"],["ARc","ALM"]].forEach(c=>out.add(T(c)));
 // los 3 distractores de longitud más parecida a la respuesta (el texto más largo no la delata)
 out.delete(T(dx));const t=T(dx).length;return mezcla([...out]).sort((a,b)=>Math.abs(a.length-t)-Math.abs(b.length-t)).slice(0,3)}
function reto(nivel,tit){return{id:"ab_reto"+nivel,titulo:tit,intro:"Gasometría nueva cada vez. Hazlo en papel: primario → compensación → brecha → Δ/Δ → diagnóstico.",
 st:()=>genReto(nivel),inicio:"n1",
 monitor:s=>[["pH",s.ph.toFixed(2),lvPH(s.ph)],["pCO₂",String(s.pco2),s.pco2<35||s.pco2>45?"warn":"ok"],["HCO₃",String(s.hco3),s.hco3<22||s.hco3>26?"warn":"ok"],["Na",String(s.na),"ok"],["Cl",String(s.cl),"ok"],["Alb",tN(s.alb,1),s.alb<3.5?"warn":"ok"]],
 canvas:(x,s)=>gasometro(x,{ph:s.ph,pc:s.pco2,h:s.hco3,v4:s.cl,l4:"Cl⁻",c4:TPAL.txt,tag:"RETO "+nivel,ctag:TPAL.amar},Date.now()),
 nodos:{
  n1:{t:s=>datos(s)+"1) ¿Cuál es el trastorno primario?",op:s=>[["am","Acidosis metabólica"],["alm","Alcalosis metabólica"],["ar","Acidosis respiratoria"],["alr","Alcalosis respiratoria"]].map(([c,t])=>({t,pts:c===s.prim?2:0,
   fb:c===s.prim?"Correcto. "+(s.ph<7.4?"pH bajo":"pH alto")+" y el valor que lo explica es el "+(/m$/.test(s.prim)||s.prim==="am"?"HCO₃":"pCO₂")+".":"No. Es "+PRIMN[s.prim].toLowerCase()+": mira hacia dónde va el pH y qué valor lo explica."})),sig:"n2"},
  n2:{t:s=>datos(s)+"2) ¿Y la compensación?",op:s=>{const met=s.prim==="am"||s.prim==="alm";
   const L=met?[["ok","Adecuada (trastorno simple)"],["+AR","Además acidosis respiratoria"],["+ALR","Además alcalosis respiratoria"]]:[["aguda","Aguda (compensación celular)"],["cronica","Crónica (compensación renal)"],["+AM","Además acidosis metabólica"],["+ALM","Además alcalosis metabólica"]];
   return L.map(([c,t])=>({t,pts:c===s.comp?2:0,fb:(c===s.comp?"Correcto. ":"No. ")+s.exp+"."}))},sig:"n3"},
  n3:{t:s=>datos(s)+"3) ¿Brecha aniónica corregida por albúmina?",op:s=>{const ok=s.agc,cand=[ok,r1(s.ag),r1(ok+6),r1(ok-5)].filter((x,i,a)=>a.indexOf(x)===i);while(cand.length<4)cand.push(r1(ok+3*cand.length));
   return mezcla(cand.slice(0,4)).map(x=>({t:tN(x,1)+(x>15?" → elevada":" → normal"),pts:x===ok?2:0,fb:(x===ok?"Correcto. ":"No. ")+"BA = "+s.na+" − ("+s.cl+" + "+s.hco3+") = "+s.ag+"; + 2.5 × (4 − "+tN(s.alb,1)+") = "+tN(ok,1)+"."}))},sig:"n4"},
  n4:{t:s=>datos(s)+"4) ¿Qué dice el Δ/Δ?",op:s=>[["na","No aplica: la BA es normal"],["sb","< 1: además acidosis sin brecha"],["pura","1–2: acidosis con brecha pura"],["alm","> 2: además alcalosis metabólica"]].map(([c,t])=>({t,pts:c===s.dcod?2:0,
   fb:(c===s.dcod?"Correcto. ":"No. ")+(s.agE?"Δ/Δ = ("+tN(s.agc,1)+" − 12) / (24 − "+s.hco3+") = "+(s.dd==null?"> 2":tN(s.dd,2))+".":"La BA corregida es normal: no hay Δ/Δ que calcular.")})),sig:"n5"},
  n5:{t:s=>datos(s)+"5) Diagnóstico completo:",op:s=>mezcla([{t:dxTxt(s.dx),pts:2,fb:"¡Exacto! "+dxTxt(s.dx)+"."}].concat(variantes(s.dx).map(t=>({t,pts:0,fb:"No. Era: "+dxTxt(s.dx)+"."})))),sig:"fin"}},
 fin:s=>"<b>"+esc(dxTxt(s.dx))+"</b><br>"+esc(s.exp)+(s.agE?"<br>BA corregida "+tN(s.agc,1)+"; Δ/Δ "+(s.dd==null?"> 2":tN(s.dd,2)):"")+'<br><span class="small">Toca ↻ REPETIR para otra gasometría.</span>',
 ref:"Reglas de compensación: CCN 7.ª ed.; Berend NEJM 2014."}}
const RETOS=[reto(1,"🎲 Fácil: un solo trastorno"),reto(2,"🎲 Intermedio: compensación y mixtos"),reto(3,"🎲 Difícil: Δ/Δ, albúmina y triples")];

/* ---------- Láminas animadas (160×96) ---------- */
const bola=(x,X,Y,c,lab)=>{x.fillStyle=c;x.fillRect(X-2,Y-1,5,3);x.fillRect(X-1,Y-2,3,5);if(lab)pTxt(x,lab,X+4,Y-3,c,5)};
const pulmon=(x,X,Y,f,vel)=>{const r=Math.round(Math.sin(f*vel)*1.5);x.fillStyle="#e88f9c";x.fillRect(X-9-r,Y-8-r,8+r,16+2*r);x.fillRect(X+1,Y-8-r,8+r,16+2*r);x.fillStyle="#b45b6c";x.fillRect(X-1,Y-12,2,6);x.fillRect(X-6,Y-4,5,1);x.fillRect(X+1,Y-4,5,1)};
const rinon=(x,X,Y)=>{x.fillStyle="#b4515f";x.fillRect(X-6,Y-9,10,18);x.fillRect(X-8,Y-6,2,12);x.fillRect(X+4,Y-7,2,14);x.fillStyle="#7a2f3c";x.fillRect(X+2,Y-2,4,4);x.fillStyle="#f2c531";x.fillRect(X+5,Y+1,1,7)};
const flecha=(x,X1,Y,X2,c)=>{x.fillStyle=c;const a=Math.min(X1,X2),b=Math.max(X1,X2);x.fillRect(a,Y,b-a,1);const d=X2>X1?-1:1;x.fillRect(X2+d,Y-1,1,3);x.fillRect(X2+2*d,Y-2,1,5)};
const titulo=(x,s,c)=>{pB(x,0,0,160,9,"#16243a");pTxt(x,s,3,1,c||TPAL.amar,6)};
const LAMINAS=[
 {t:"Amortiguadores y Henderson",pasos:[
  {t:"CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻. La anhidrasa carbónica acelera el paso lento. Es un sistema abierto: el pulmón saca CO₂ y el riñón regula el HCO₃⁻.",dib:(x,f)=>{titulo(x,"SISTEMA ABIERTO");pulmon(x,18,50,f,0.4);rinon(x,142,50);
   pTxt(x,"CO₂",34,30,TPAL.azul,7);pTxt(x,"⇌ H₂CO₃ ⇌",54,30,TPAL.txt,7);pTxt(x,"HCO₃⁻",110,30,TPAL.naranja,7);pTxt(x,"H⁺",100,48,TPAL.rojo,7);
   for(let i=0;i<4;i++){const p=((f*2+i*20)%70);bola(x,100-p,60+i*5,TPAL.azul)}for(let i=0;i<3;i++){const p=((f*1.5+i*20)%40);bola(x,96+p,72+i*4,TPAL.naranja)}
   pTxt(x,"pulmón",6,70,TPAL.dim,5);pTxt(x,"riñón",128,70,TPAL.dim,5)}},
  {t:"pH = 6.1 + log (HCO₃⁻ / 0.03 × pCO₂). Normal: 24 / 1.2 = 20 : 1 → pH 7.40. Importa el cociente, no cada valor por separado.",dib:(x,f)=>{titulo(x,"LA BALANZA 20 : 1");const a=Math.sin(f*0.15)*6;
   x.fillStyle=TPAL.gris;x.fillRect(78,40,4,40);x.fillRect(66,80,28,3);for(let i=-40;i<=40;i++){x.fillRect(80+i,Math.round(40+a*i/40),1,2)}
   const yl=Math.round(40-a),yr=Math.round(40+a);pB(x,32,yl+2,24,14,TPAL.naranja);pTxt(x,"HCO₃",34,yl+5,TPAL.ink,6);pB(x,104,yr+2,24,14,TPAL.azul);pTxt(x,"pCO₂",106,yr+5,TPAL.blanco,6);
   pTxt(x,"riñón",34,yl+17,TPAL.dim,5);pTxt(x,"pulmón",104,yr+17,TPAL.dim,5);pTxt(x,"pH "+(7.4-a*0.012).toFixed(2),60,14,TPAL.amar,8)}},
  {t:"[H⁺] (nEq/L) = 24 × pCO₂ / HCO₃⁻. pH 7.40 = 40 nEq/L. Entre 7.20 y 7.50, [H⁺] ≈ 80 − decimales del pH. Sirve para cazar errores de captura.",dib:(x,f)=>{titulo(x,"pH ↔ [H⁺]");[[7.0,100],[7.1,79],[7.2,63],[7.3,50],[7.4,40],[7.5,32],[7.6,25]].forEach(([p,H],i)=>{const w=Math.min(Math.round(H*0.95),Math.max(0,f*4-i*8));const y=13+i*11;
   pTxt(x,p.toFixed(1),4,y,TPAL.txt,6);pB(x,24,y+1,w,6,p===7.4?TPAL.ok:p<7.4?TPAL.rojo:TPAL.azul);if(w>=Math.round(H*0.95))pTxt(x,String(H),27+w,y,TPAL.dim,6)})}},
  {t:"Otros amortiguadores: hemoglobina, proteínas, fosfato y hueso (la acidosis crónica desmineraliza). Medimos el HCO₃⁻ porque está en equilibrio con todos.",dib:(x,f)=>{titulo(x,"OTROS AMORTIGUADORES");
   const b=Math.round(Math.sin(f*0.3)*2);x.fillStyle=TPAL.rojo;x.fillRect(14,30+b,18,10);x.fillRect(12,32+b,22,6);x.fillStyle="#a02a2e";x.fillRect(19,33+b,8,4);pTxt(x,"Hb",16,44,TPAL.txt,6);
   x.fillStyle="#efe6c8";x.fillRect(58,34,26,4);x.fillRect(55,31,5,10);x.fillRect(82,31,5,10);pTxt(x,"hueso",58,44,TPAL.txt,6);
   pTxt(x,"HPO₄²⁻",104,32,TPAL.morado,7);pTxt(x,"fosfato",104,44,TPAL.txt,6);
   for(let i=0;i<5;i++){const p=(f*2+i*30)%150;bola(x,p,66+((i*7)%14),TPAL.rojo,i===0?"H⁺":"")}pB(x,0,84,160,1,TPAL.dim)}}]},
 {t:"Compensación renal y respiratoria",pasos:[
  {t:"Acidosis metabólica: el pulmón hiperventila en minutos a horas (Kussmaul). Winter: pCO₂ = 1.5 × HCO₃ + 8 ± 2. Más alta: acidosis respiratoria agregada; más baja: alcalosis respiratoria.",dib:(x,f)=>{titulo(x,"AC. METABÓLICA → PULMÓN");pulmon(x,40,50,f,1.1);
   for(let i=0;i<5;i++){const p=(f*4+i*14)%60;bola(x,52+p,46+(i%3)*4,TPAL.azul,i===0?"CO₂":"")}pTxt(x,"HCO₃ 10",100,22,TPAL.naranja,7);pTxt(x,"pCO₂ = 23±2",100,34,TPAL.azul,6)}},
  {t:"Alcalosis metabólica: hipoventilación; pCO₂ = 40 + 0.7 × ΔHCO₃ (± 2; se acepta ± 5). La hipoxemia la limita: pCO₂ >55 sugiere problema respiratorio agregado.",dib:(x,f)=>{titulo(x,"ALC. METABÓLICA → PULMÓN");pulmon(x,40,50,f,0.18);
   pTxt(x,"HCO₃ 34",96,22,TPAL.naranja,7);pTxt(x,"pCO₂ ≈ 47",96,34,TPAL.azul,6);pTxt(x,"respira",20,72,TPAL.dim,5);pTxt(x,"lento",20,78,TPAL.dim,5)}},
  {t:"Respiratorios agudos: solo amortiguadores celulares. Acidosis: HCO₃ +1 por cada 10 de pCO₂. Alcalosis: HCO₃ −2 por cada 10.",dib:(x,f)=>{titulo(x,"AGUDO: MINUTOS");const c=(f%30)/30;
   pTxt(x,"pCO₂ +10",8,20,TPAL.azul,7);flecha(x,50,24,70,TPAL.txt);pTxt(x,"HCO₃ +1",76,20,TPAL.naranja,7);
   pTxt(x,"pCO₂ −10",8,48,TPAL.azul,7);flecha(x,50,52,70,TPAL.txt);pTxt(x,"HCO₃ −2",76,48,TPAL.naranja,7);pB(x,8,74,Math.round(144*c),4,TPAL.amar);pTxt(x,"reloj",8,80,TPAL.dim,5)}},
  {t:"Crónicos (3–5 días): el riñón ajusta. Acidosis: HCO₃ +3.5 (3.5–4) por 10. Alcalosis: HCO₃ −4 (4–5) por 10. La alcalosis respiratoria crónica es la única que puede llevar el pH a rango normal.",dib:(x,f)=>{titulo(x,"CRÓNICO: DÍAS");rinon(x,20,52);
   for(let i=0;i<4;i++){const p=(f*1.5+i*16)%60;bola(x,34+p,52+(i%2)*6,TPAL.naranja,i===0?"HCO₃":"")}pTxt(x,"+3.5 / 10",100,30,TPAL.naranja,7);pTxt(x,"−4 a −5 / 10",96,60,TPAL.naranja,6);
   for(let d=0;d<5;d++)pB(x,98+d*11,76,9,6,f/8%5>d?TPAL.ok:"#23405c")}},
  {t:"La compensación nunca sobrecorrige. Si el pH cruza 7.40 hacia el otro lado o el valor queda fuera del rango esperado, hay un segundo trastorno.",dib:(x,f)=>{titulo(x,"¿SIMPLE O MIXTO?");gasometroMini(x,f)}}]},
 {t:"Cómo leer el delta/delta",pasos:[
  {t:"Cada mEq de ácido no medido (lactato, cetoácido) que entra consume ≈1 de HCO₃⁻ y sube ≈1 la brecha. Compara lo que subió la BA con lo que bajó el HCO₃.",dib:(x,f)=>{titulo(x,"ΔBA vs ΔHCO₃");const k=Math.min(14,f/3|0);barras(x,12+k,24-k)}},
  {t:"Δ/Δ = (BA − 12) / (24 − HCO₃). Entre 1 y 2: acidosis con brecha pura (láctica ≈1.6; CAD ≈1 por la cetonuria).",dib:(x,f)=>{titulo(x,"Δ/Δ 1–2: PURA");barras(x,28,10);pTxt(x,"16/14 = 1.1",92,70,TPAL.ok,6)}},
  {t:"Menor de 1: el HCO₃ bajó más de lo que explica la brecha → además acidosis sin brecha (diarrea, ATR, SS 0.9 %, CAD en recuperación). Entre 0.8 y 1, limítrofe.",dib:(x,f)=>{titulo(x,"Δ/Δ < 1: + SIN BRECHA");barras(x,18,8);pTxt(x,"6/16 = 0.4",92,70,TPAL.warn,6)}},
  {t:"Mayor de 2: el HCO₃ bajó menos → alcalosis metabólica agregada (vómito, diurético) o acidosis respiratoria crónica previa. Igual: HCO₃ corregido (HCO₃ + ΔBA) >28–30.",dib:(x,f)=>{titulo(x,"Δ/Δ > 2: + ALCALOSIS");barras(x,30,18);pTxt(x,"18/6 = 3",92,70,TPAL.warn,6)}},
  {t:"Antes de interpretar: corrige la BA por albúmina (+2.5 por cada g/dL debajo de 4) y usa la BA normal de tu laboratorio. Es orientador, no dogma.",dib:(x,f)=>{titulo(x,"CORRIGE POR ALBÚMINA");const a=Math.round(Math.abs(Math.sin(f*0.1))*20);
   pB(x,20,30,20,40,"#23405c");pB(x,20,70-(40-a),20,40-a,TPAL.amar);pTxt(x,"alb",22,74,TPAL.txt,6);pTxt(x,"BA medida 12",56,30,TPAL.txt,6);pTxt(x,"alb 2.0 → +5",56,44,TPAL.amar,6);pTxt(x,"BA corr 17",56,58,TPAL.warn,7)}}]},
 {t:"Generación de bicarbonato (amoniogénesis)",pasos:[
  {t:"Túbulo proximal: reabsorbe ≈80 % del HCO₃⁻ filtrado. NHE3 secreta H⁺; la anhidrasa carbónica luminal lo convierte en CO₂, que entra y vuelve a formar HCO₃⁻.",dib:(x,f)=>{tubulo(x,f,"PROXIMAL: RECUPERA");for(let i=0;i<4;i++){const p=(f*2+i*18)%40;bola(x,30+i*30,22+p,TPAL.naranja)}pTxt(x,"NHE3",8,36,TPAL.rojo,5)}},
  {t:"La glutamina se metaboliza en el proximal: 1 glutamina → 2 NH₄⁺ + 2 HCO₃⁻ nuevos. El HCO₃⁻ va a la sangre; el NH₄⁺ debe salir por la orina o se pierde la ganancia.",dib:(x,f)=>{tubulo(x,f,"GLUTAMINA → 2 NH₄⁺ + 2 HCO₃⁻");
   pB(x,60,42,26,12,"#f4e3c8",TPAL.ink);pTxt(x,"Gln",64,44,TPAL.ink,8);const p=(f*1.5)%24;bola(x,73,38-p,TPAL.morado);bola(x,73,58+p,TPAL.naranja);
   pTxt(x,"2 NH₄⁺ → orina",92,13,TPAL.morado,6);pTxt(x,"2 HCO₃⁻ → sangre",92,76,TPAL.naranja,6)}},
  {t:"Asa gruesa: el NH₄⁺ se reabsorbe por NKCC2 (en lugar de K⁺) y se acumula NH₃ en el intersticio medular, listo para el colector.",dib:(x,f)=>{titulo(x,"ASA GRUESA → MÉDULA");pB(x,30,12,14,80,"#23405c");pB(x,46,12,14,80,"#23405c");
   for(let i=0;i<5;i++){const p=(f*1.2+i*16)%80;bola(x,53,12+p,TPAL.morado)}for(let i=0;i<6;i++){const p=(f+i*9)%60;bola(x,64+p,40+(i*7)%40,TPAL.morado,i===0?"NH₃":"")}}},
  {t:"Colector: la célula intercalada α secreta H⁺ (H⁺-ATPasa). NH₃ + H⁺ → NH₄⁺ queda atrapado en la luz. Además, acidez titulable (fosfato). pH urinario mínimo ≈4.5.",dib:(x,f)=>{tubulo(x,f,"COLECTOR: ATRAPA NH₄⁺");
   for(let i=0;i<3;i++){const p=(f*1.5+i*14)%30;bola(x,40+i*36,60-p,TPAL.rojo,i===0?"H⁺":"")}for(let i=0;i<3;i++){const p=(f+i*20)%60;bola(x,30+p,20,TPAL.morado,i===0?"NH₄⁺":"")}}},
  {t:"La acidosis y la hipopotasemia aumentan la amoniogénesis; la hiperpotasemia la suprime (ATR 4). El NH₄⁺ urinario se estima con la BAU o la brecha osmolar urinaria.",dib:(x,f)=>{titulo(x,"QUIÉN MANDA EN EL NH₄⁺");
   pTxt(x,"acidosis ↑",8,22,TPAL.ok,7);pTxt(x,"K⁺ bajo ↑",8,36,TPAL.ok,7);pTxt(x,"K⁺ alto ↓",8,50,TPAL.bad,7);pTxt(x,"ERC ↓",8,64,TPAL.bad,7);
   const n=4+Math.round(Math.sin(f*0.2)*3);for(let i=0;i<n;i++)bola(x,100+(i%4)*12,30+(i/4|0)*12,TPAL.morado);pTxt(x,"NH₄⁺",104,70,TPAL.morado,7)}}]},
 {t:"Abordaje en la guardia (6 pasos)",pasos:[
  {t:"1) ¿Cuadra Henderson? 2) ¿Acidemia o alcalemia? 3) ¿Qué valor la explica (primario)? 4) ¿La compensación es la esperada? 5) BA corregida y Δ/Δ. 6) Causa: lactato, cetonas, brecha osmolar, BAU, Cl urinario.",dib:(x,f)=>{titulo(x,"6 PASOS");
   ["Henderson","pH","Primario","Compensación","BA y Δ/Δ","Causa"].forEach((s,i)=>{const on=(f/10|0)%6===i;pB(x,6,12+i*13,148,11,on?"#2d5a80":"#16243a");pTxt(x,(i+1)+". "+s,10,14+i*13,on?TPAL.amar:TPAL.txt,7)})}},
  {t:"Atajos: pH normal con valores anormales = mixto. BA alta aun con pH normal = acidosis oculta. La clínica manda: busca la causa de cada trastorno que nombres.",dib:(x,f)=>{titulo(x,"ATAJOS");gasometroMini(x,f)}}]}
];
function barras(x,ba,h){const k=2.2,Y=v=>Math.round(86-v*k);pB(x,14,86,140,1,TPAL.dim);pB(x,24,Y(ba),20,86-Y(ba),TPAL.morado);pTxt(x,"BA "+ba,48-24,Math.max(11,Y(ba)-8),TPAL.morado,6);
 pB(x,56,Y(h),20,86-Y(h),TPAL.naranja);pTxt(x,"HCO₃ "+h,52,Math.max(11,Y(h)-8),TPAL.naranja,6);x.fillStyle=TPAL.blanco;x.fillRect(22,Y(12),24,1);x.fillRect(54,Y(24),24,1)}
function tubulo(x,f,t){titulo(x,t);
 /* luz con orina, epitelio con borde en cepillo, núcleos y uniones, intersticio y capilar peritubular (mismo estilo que el taller de túbulo) */
 pR(x,0,10,160,24,"#f6e8b8");for(let i=0;i<160;i+=6)pR(x,i+((i/6)%2?2:0),16,3,1,"#e8d898");pTxt(x,"luz",157,25,"#7a6a30",5,{al:"r",ol:false});
 pR(x,0,34,160,30,"#e0a080");pR(x,0,35,160,2,"#f0c0a0");for(let i=0;i<160;i+=2)pR(x,i,33,1,2,"#e0a080");pR(x,0,33,160,1,PXO);pR(x,0,63,160,1,PXO);
 for(let i=0;i<160;i+=20){pR(x,i,35,1,28,"#b87058");pR(x,i-1,35,3,2,"#8a4a3a");pO(x,i+10,50,3,2,"#6a3a8a");for(let m=0;m<2;m++)pO(x,i+6+m*7,59,2,1,"#c86848")}
 pR(x,0,64,160,32,"#f4d4cc");pR(x,0,74,160,14,PXO);pR(x,0,75,160,12,"#c04050");for(let i=0;i<160;i+=18)pG(x,()=>rbc(i+((f||0)%18),81,3));pTxt(x,"sangre",156,89,"#ffd0d8",5,{al:"r"})}
function gasometroMini(x,f){const P=[[7.32,14,"simple"],[7.40,14,"¡mixto!"],[7.48,30,"simple"],[7.40,30,"¡mixto!"]][(f/18|0)%4];
 pTxt(x,"pH "+P[0].toFixed(2)+"  HCO₃ "+P[1],8,20,TPAL.txt,7);pTxt(x,P[2],8,36,P[2]==="simple"?TPAL.ok:TPAL.bad,9);
 const X=Math.round(20+(P[0]-7.2)/0.4*120);pB(x,20,62,120,4,"#23405c");x.fillStyle=TPAL.ok;x.fillRect(Math.round(20+(7.35-7.2)/0.4*120),60,Math.round(0.1/0.4*120),8);x.fillStyle=TPAL.amar;x.fillRect(X-1,58,3,12);pTxt(x,"7.20",14,72,TPAL.dim,5);pTxt(x,"7.60",128,72,TPAL.dim,5)}

/* ---------- Registro ---------- */
taller({id:"acidobase",icon:"⚗️",titulo:"Ácido-base",desc:"gasometría completa para la guardia, casos, reto al azar y láminas",grupo:"1 · Para el Consejo",orden:10,
 abrir:back=>tMenu("⚗️ ÁCIDO-BASE","Para la guardia empieza por <b>Gasometría completa</b>. Para estudiar: casos donde tus decisiones cambian al paciente, retos al azar y láminas.",[
  {icon:"🧮",t:"Gasometría completa",d:"primario, compensación, BA, Δ/Δ, brecha osmolar, BAU y pistas",fn:b=>tCalc(defGaso,b)},
  {icon:"🧰",t:"Calculadoras rápidas",d:"déficit de HCO₃, Henderson, Cl/Na, orina",fn:b=>tMenu("🧰 CALCULADORAS RÁPIDAS","",[
   {icon:"💉",t:"Déficit de bicarbonato",d:"y reposición con advertencias",fn:c=>tCalc(defDef,c)},
   {icon:"⚖️",t:"Henderson y pH ↔ [H⁺]",d:"¿cuadra la gasometría?",fn:c=>tCalc(defHen,c)},
   {icon:"🧂",t:"Cloro / sodio",d:"Na − Cl, Cl/Na, Cl corregido",fn:c=>tCalc(defClNa,c)},
   {icon:"🧪",t:"Orina en acidosis sin brecha",d:"BAU, brecha osmolar urinaria, NH₄⁺, pH urinario y ATR",fn:c=>tCalc(defOrina,c)}],b)},
  {icon:"🩺",t:"Casos",d:CASOS.length+" pacientes: tus decisiones cambian la gasometría",fn:b=>tCasos("Casos ácido-base",CASOS,b)},
  {icon:"🎲",t:"Reto",d:"gasometrías nuevas cada vez: diagnóstico completo en 5 pasos",fn:b=>tCasos("Reto ácido-base",RETOS,b)},
  {icon:"📖",t:"Aprende",d:"láminas animadas",fn:b=>tMenu("📖 APRENDE ÁCIDO-BASE","",LAMINAS.map(l=>({icon:"🎞️",t:l.t,fn:c=>tLamina(l.t,l.pasos,c)})),b)}],back)});
AB.CASOS=CASOS;AB.genReto=genReto;AB.LAMINAS=LAMINAS;
if(typeof window!=="undefined")window.__AB=AB;
})();
