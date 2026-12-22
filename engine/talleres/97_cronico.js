/* ================= 🍎 TALLER: NUTRICIÓN, ANEMIA Y ENFERMEDAD MINERAL ÓSEA =================
   Guía de tratamiento del paciente con ERC avanzada y en diálisis, y "paciente virtual": pones el perfil,
   eliges el tratamiento, avanzas meses y ves si mejora o empeora, con consejos y alertas.
   El simulador es un MODELO DIDÁCTICO (tendencias, no predicción clínica).
   Referencias:
   · KDIGO 2026 Anemia en ERC. Kidney Int 2026;109(1S):S1-S99 (doi 10.1016/j.kint.2025.06.006);
     resumen ejecutivo Kidney Int 2026;109(1):44-56 (doi 10.1016/j.kint.2025.06.005);
     comentario ERBP, Nephrol Dial Transplant 2026;41(8):1554-1572 (doi 10.1093/ndt/gfag014).
   · Macdougall IC y cols. PIVOTAL: hierro IV proactivo en hemodiálisis. N Engl J Med 2019;380:447-458 (doi 10.1056/NEJMoa1810742).
   · KDIGO 2017 ERC-EMO (Kidney Int Suppl 2017;7:1-59) + Ketteler M y cols. Conferencia de Controversias ERC-EMO.
     Kidney Int 2025;107:405-423 (doi 10.1016/j.kint.2024.11.013): las recomendaciones de 2017 siguen vigentes.
   · Bird ST y cols. Hipocalcemia grave con denosumab por estadio de ERC. Ann Intern Med 2025;178:29-38 (doi 10.7326/M24-0013).
   · Sprague SM y cols. Tenapanor (OPTIMIZE). Kidney360 2024;5:732-742 (doi 10.34067/KID.0000000000000387).
   · Ikizler TA y cols. KDOQI nutrición en ERC, actualización 2020. Am J Kidney Dis 2020;76(3 Supl 1):S1-S107 (doi 10.1053/j.ajkd.2020.05.006).
   · Fouque D y cols. Nomenclatura del desgaste proteico energético (ISRNM). Kidney Int 2008;73:391-398 (parteaguas).
   · Sinha S y cols. CALCIPHYX: hexasodio fitato en calcifilaxis. EClinicalMedicine 2024;75:102784 (doi 10.1016/j.eclinm.2024.102784).
   · Huish S y cols. Calcifilaxis, actualización del grupo ERC-EMO de la ERA. Clin Kidney J 2025;18:sfaf338 (doi 10.1093/ckj/sfaf338).
   · Depner TA, Daugirdas JT. Ecuaciones de nPCR. J Am Soc Nephrol 1996;7:780-785 (doi 10.1681/ASN.V75780).
   · KDIGO 2024 ERC. Kidney Int 2024;105(4S) (bicarbonato: punto de práctica 3.10.1, ejemplo <18 mmol/L; potasio).
     Comprehensive Clinical Nephrology, 7.ª ed.
   Sin confirmar (revisión de dic 2026, marcado también en el taller): el grado GRADE de la meta de Hb de KDIGO 2026;
   la tabla de conversión a CERA y la equivalencia didáctica de 50 UI/sem por µg/mes; a qué día de la semana corresponde
   cada juego de coeficientes de la nPCR; y el registro sanitario de los HIF-PHI en México (COFEPRIS). */
(()=>{
const CR={};
const N=x=>x!=null&&x!==""&&isFinite(x);
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100,r0=x=>Math.round(x);
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const D=(vis,mas)=>vis+(mas?'<details><summary>Ver más</summary>'+mas+'</details>':'');
const PTHU=65; /* límite superior habitual de la PTH intacta (pg/mL); 2–9× = 130–585 */

/* ---------- Modalidades: valores "sin tratamiento" del modelo didáctico ---------- */
const MOD={
 g3:{n:"ERC G3b",hb:10.4,p:3.9,ca:8.9,pth:130,bic:22,k:4.6,prot:0.6,perd:20,dial:0},
 g4:{n:"ERC G4",hb:9.7,p:4.2,ca:8.8,pth:210,bic:21,k:4.9,prot:0.6,perd:25,dial:0},
 g5:{n:"ERC G5 sin diálisis",hb:8.9,p:4.8,ca:8.6,pth:360,bic:19,k:5.2,prot:0.6,perd:30,dial:0},
 hd:{n:"Hemodiálisis",hb:8.4,p:5.8,ca:8.7,pth:420,bic:21,k:5.3,prot:1.1,perd:125,dial:1},
 dp:{n:"Diálisis peritoneal",hb:8.8,p:5.3,ca:8.8,pth:380,bic:24,k:4.4,prot:1.1,perd:45,dial:1}};
CR.MOD=MOD;

/* ---------- Estímulo eritropoyético: todo a "UI de epoetina por semana" ---------- */
/* epoetina 1 UI/sem = 1; darbepoetina 1 µg/sem = 200 UI (razón 200:1); CERA 1 µg/mes ≈ 50 UI/sem (120 µg/mes ↔ <8000 UI/sem, ficha técnica).
   Los HIF-PHI no tienen equivalencia oficial: aquí se usa la dosis inicial habitual como "equivalente didáctico" de 6000 UI/sem. */
const AEE={no:{n:"ninguno",u:"",f:0,d:0},
 epo:{n:"epoetina alfa/beta SC",u:"UI/sem",f:1,d:4000,paso:1000},
 darbe:{n:"darbepoetina alfa",u:"µg/sem",f:200,d:30,paso:5},
 cera:{n:"CERA (metoxi-PEG-epoetina beta)",u:"µg/mes",f:50,d:120,paso:30},
 dapro:{n:"daprodustat VO",u:"mg/día",f:1500,d:4,paso:1},
 roxa:{n:"roxadustat VO",u:"mg/3×sem",f:60,d:100,paso:20},
 vada:{n:"vadadustat VO",u:"mg/día",f:20,d:300,paso:50}};
const esHif=a=>a==="dapro"||a==="roxa"||a==="vada";
CR.AEE=AEE;

const QUEL={no:{n:"ninguno",e:0,ca:0,fe:0,u:""},
 caco3:{n:"carbonato de calcio 500 mg",e:0.34,ca:0.16,fe:0,u:"tomas/día"},
 sev:{n:"sevelámero 800 mg",e:0.40,ca:0,fe:0,u:"tomas/día"},
 lan:{n:"carbonato de lantano 500 mg",e:0.46,ca:0,fe:0,u:"tomas/día"},
 suc:{n:"oxihidróxido sucroférrico 500 mg",e:0.48,ca:0,fe:11,u:"tomas/día"},
 cit:{n:"citrato férrico 1 g",e:0.36,ca:0,fe:17,u:"tomas/día"},
 ten:{n:"tenapanor 30 mg",e:0.45,ca:0,fe:0,u:"tomas/día (máx 2)"}};
CR.QUEL=QUEL;
const VDA={no:{n:"ninguno",pth:0,ca:0,p:0},cal:{n:"calcitriol",pth:1,ca:0.55,p:0.22},par:{n:"paricalcitol",pth:0.34,ca:0.11,p:0.07}};
const CAM={no:{n:"ninguno",f:0},cina:{n:"cinacalcet VO",f:1/60},etel:{n:"etelcalcetida IV",f:1/5}};

/* ---------- Motor del paciente virtual (modelo didáctico) ---------- */
function inicia(V){
 const m=MOD[V.mod]||MOD.hd;
 const E={mes:0,hb:+V.hb,fer:+V.fer,tsat:+V.tsat,pth:+V.pth,ca:+V.ca,p:+V.p,fa:+V.fa,vd:+V.vd,alb:+V.alb,bic:+V.bic,k:+V.k,peso:+V.peso,
  hist:[],notas:[],tx:0,dhb:0};
 ["hb","fer","tsat","pth","ca","p","fa","vd","alb","bic","k","peso"].forEach(k=>{if(!N(E[k]))E[k]=0});
 E.peso0=E.peso;                                             /* peso de partida: sirve para ver si recupera lo perdido */
 E.base=m;E.hist.push(foto(E));return E}
const foto=E=>({mes:E.mes,hb:E.hb,fer:E.fer,tsat:E.tsat,pth:E.pth,ca:E.ca,p:E.p,fa:E.fa,vd:E.vd,alb:E.alb,bic:E.bic,k:E.k,peso:E.peso});

/* Factores que frenan la respuesta al AEE (0–1) */
function frenos(V,E){
 const F={};
 F.hierro=E.tsat<15?0.30:E.tsat<20?0.50:E.tsat<25?0.75:E.tsat<30?0.90:1;
 if(E.fer<100&&E.tsat<25)F.hierro=Math.min(F.hierro,0.35);
 if(E.fer<50)F.hierro=Math.min(F.hierro,0.18);
 /* el HIF-PHI depende menos de la hepcidina: con inflamación rinde algo más que el AEE */
 F.inflam=V.oculto==="inflam"?(esHif(V.aee)?0.75:0.55):1;
 F.sangra=V.oculto==="sangra"?0.70:1;
 F.alum=V.oculto==="alum"?0.60:1;
 F.aplasia=V.oculto==="aplasia"?0.05:1;
 F.pth=E.pth>1200?0.68:E.pth>800?0.82:1;
 F.ktv=(E.base.dial&&+V.ktv>0&&+V.ktv<(V.mod==="hd"?1.2:1.7))?0.80:1;
 F.total=F.hierro*F.inflam*F.sangra*F.alum*F.aplasia*F.pth*F.ktv;
 return F}
CR.frenos=frenos;

function avanza(V,E,meses){
 for(let i=0;i<(meses||1);i++)unMes(V,E);
 return E}

function unMes(V,E){
 const m=E.base,mod=V.mod,dial=m.dial,ag=AEE[V.aee]||AEE.no,q=QUEL[V.quel]||QUEL.no,vda=VDA[V.vda]||VDA.no,cam=CAM[V.cam]||CAM.no;
 const prot=cl(+V.prot||0,0,2.5),kcal=cl(+V.kcal||0,0,45),peso=cl(E.peso||70,25,200);
 const ktv=+V.ktv||0;
 const tomas=cl(+V.queld||0,0,V.quel==="ten"?2:6);
 const vdu=cl(+V.vdad||0,0,10),camu=cl(+V.camd||0,0,200)*cam.f;
 /* --- hierro --- */
 const feIV=cl(+V.feiv||0,0,2000),feVO=cl(+V.fevo||0,0,400);
 const absVO=feVO*30*(dial?0.03:0.08);                       /* VO: casi nada se absorbe en HD */
 const feQuel=tomas*q.fe;                                    /* hierro que aportan el sucroférrico y el citrato férrico */
 const eeq0=(V.aee==="no"?0:(+V.dosis||0)*ag.f);             /* UI de epoetina equivalentes por semana */
 const F=frenos(V,E);
 const demanda=150*Math.max(0,eeq0/6000)*(F.aplasia<0.5?0:1); /* mg de hierro al mes que consume la médula */
 const dstore=feIV+absVO+feQuel*8-demanda-m.perd-(V.oculto==="sangra"?120:0);
 E.fer=cl(E.fer+dstore/8+(V.oculto==="inflam"?25:0),8,2500);
 const infl=V.oculto==="inflam";                             /* con hepcidina alta el depósito no se traduce en TSAT */
 let tsq=12+0.028*E.fer*(infl?0.3:1)+(feIV+absVO+feQuel*8)/45*(infl?0.4:1)-(infl?6:0)-(V.oculto==="sangra"?4:0);
 if(esHif(V.aee)&&eeq0>0)tsq+=4;                             /* el HIF-PHI baja la hepcidina y moviliza hierro */
 E.tsat=cl(E.tsat+(cl(tsq,4,58)-E.tsat)*0.6,4,60);
 /* --- hemoglobina --- */
 const F2=frenos(V,E),eef=eeq0*F2.total;
 let hbEq=m.hb+4.4*eef/(eef+5200)*(eef>0?1:0);
 /* la ferropenia no solo frena al AEE: por sí sola baja la Hb por debajo del punto de partida */
 const defFe=E.tsat<15?1:E.tsat<20?0.6:E.tsat<25?0.3:0;
 hbEq-=1.2*defFe+(E.fer<30?0.6:E.fer<100?0.3:0);
 if(V.oculto==="sangra")hbEq-=1.3;if(V.oculto==="alum")hbEq-=0.6;if(V.oculto==="inflam")hbEq-=0.7;
 if(V.oculto==="aplasia")hbEq=Math.min(hbEq,6.2);
 if(+V.dm)hbEq-=0.1;
 if(+V.raasi)hbEq-=0.3;                                      /* IECA/ARA: baja algo la eritropoyesis */
 if(E.bic<20)hbEq-=0.2;
 const dhb=cl((hbEq-E.hb)*0.5,-1.8,1.8);
 E.dhb=r2(dhb);E.hb=cl(E.hb+dhb,4,18);
 /* --- mineral y óseo --- */
 const pIng=prot*peso*13;                                    /* ≈13 mg de fósforo por gramo de proteína */
 let pEq=m.p+(pIng-prot*0+0)/1;                              /* se recalcula abajo */
 pEq=m.p+1.15*(prot-m.prot)-tomas*q.e+vda.p*vdu-(dial?cl(ktv-(mod==="hd"?1.2:1.7),-0.5,0.9)*0.8:0);
 if(V.oculto==="inflam")pEq+=0.1;
 E.p=cl(E.p+(pEq-E.p)*0.6,1.5,12);
 const chole=cl(+V.chole||0,0,10000);
 E.vd=cl(E.vd+(cl(18+chole/180,10,70)-E.vd)*0.35,4,100);
 /* con la PTH suprimida el hueso ya no suelta calcio: el calcimimético hipocalcemiza más */
 const camCa=camu*0.55*(E.pth<2*PTHU?1.6:1);
 const cab=dial?cl(+V.cabano||2.5,2,4):2.5;                  /* calcio del baño o del líquido de DP (mEq/L) */
 let caEq=8.75+vda.ca*vdu+tomas*q.ca-camCa+(E.vd>30?0.15:0)-(E.pth>900?0.25:0)+(E.pth<110?0.2:0)+(dial?(cab-2.5)*0.45:0);
 E.ca=cl(E.ca+(caEq-E.ca)*0.6,5.5,14);
 /* la glándula suprimida responde cada vez menos: la caída de la PTH se amortigua, no llega a cero */
 const sup=cl((E.pth-60)/300,0,1);
 const kr=0.6*(0.07*(E.p-5.0)+0.20*(8.6-E.ca)+0.004*(30-E.vd)+(E.bic<20?0.03:0))
  -(0.20*vda.pth*vdu+0.40*camu)*(0.25+0.75*sup);
 E.pth=cl(E.pth*(1+cl(kr,-0.45,0.18)),15,3000);
 const faEq=E.pth<100?48:70+0.14*Math.max(0,E.pth-250);
 E.fa=cl(E.fa+(cl(faEq,30,600)-E.fa)*0.4,25,900);
 /* --- nutrición y ácido-base --- */
 const need=dial?1.1:0.6,ceto=+V.ceto?1:0;
 const defp=Math.max(0,(need-prot)/need)*(ceto&&!dial?0.25:1);
 const defe=Math.max(0,(25-kcal)/25);
 let albEq=4.25-1.3*defp-1.0*defe-(V.oculto==="inflam"?0.55:0)-(E.bic<22?0.2:0)-(F2.ktv<1?0.25:0)-(+V.dm?0.1:0);
 E.alb=cl(E.alb+(cl(albEq,2.2,4.6)-E.alb)*0.4,1.8,5);
 /* con energía y proteína suficientes el peso perdido se recupera poco a poco, hasta el de partida */
 const recup=(defe===0&&defp===0&&E.peso<(E.peso0||E.peso))?0.4:(defe===0&&E.alb<3.5&&prot>=need?0.2:0);
 E.peso=cl(Math.min(E.peso-(defe>0?defe*1.4:0)+recup,recup>0?Math.max(E.peso,E.peso0||E.peso):1e9),25,200);
 const bicEq=m.bic+1.6*cl(+V.bicar||0,0,6)-1.0*Math.max(0,prot-1.0)+(dial?cl(ktv-(mod==="hd"?1.2:1.7),-0.5,0.9)*1.2:0);
 E.bic=cl(E.bic+(cl(bicEq,12,32)-E.bic)*0.6,10,36);
 const kEq=m.k+0.45*((+V.kdieta||1)-1)-(+V.lig?0.7:0)+(E.bic<20?0.25:0)-(dial?cl(ktv-(mod==="hd"?1.2:1.7),-0.5,0.9)*0.4:0)+(+V.dm?0.15:0)+(+V.raasi?0.35:0);
 E.k=cl(E.k+(cl(kEq,3,7.5)-E.k)*0.65,2.8,8);
 E.mes++;E.hist.push(foto(E));if(E.hist.length>40)E.hist.shift();
 return E}
CR.unMes=unMes;CR.inicia=inicia;CR.consejos=consejos;

/* ---------- Metas del modelo (para el monitor y el semáforo) ---------- */
const META={hb:[10,11.5,"g/dL","Hb"],fer:[100,700,"ng/mL","Ferritina"],tsat:[20,40,"%","TSAT"],
 pth:[2*PTHU,9*PTHU,"pg/mL","PTH"],ca:[8.5,10.2,"mg/dL","Calcio"],p:[2.5,4.5,"mg/dL","Fósforo"],
 fa:[40,120,"U/L","F. alcalina"],vd:[20,80,"ng/mL","25-OH D"],alb:[4,5,"g/dL","Albúmina"],
 bic:[22,26,"mEq/L","Bicarbonato"],k:[3.5,5.5,"mEq/L","Potasio"],peso:[0,999,"kg","Peso seco"]};
const nivM=(k,v)=>{const M=META[k];if(!M||!N(v))return"";const [a,b]=M;const w=(b-a)*0.18;
 return v<a-w||v>b+w?"bad":(v<a||v>b)?"warn":"ok"};
CR.META=META;

/* ---------- Monitor pixel art con zonas meta ---------- */
function monitor(ctx,V,E){
 const x=ctx;x.setTransform(2,0,0,2,0,0);x.imageSmoothingEnabled=false;
 pB(x,0,0,160,96,"#39404f");pB(x,1,1,158,94,"#2a3142");
 const k=V.graf||"hb",M=META[k]||META.hb,H=E.hist||[],GX=28,GY=12,GW=126,GH=70;
 pB(x,GX,GY,GW,GH,TPAL.scr,"#23405c");
 pTxt(x,M[3]+" ("+M[2]+")",3,3,TPAL.amar,6);
 const vals=H.map(h=>h[k]).filter(v=>N(v));
 let lo=Math.min(M[0],...vals),hi=Math.max(M[1],...vals);
 if(k==="pth"||k==="fer"||k==="fa"){lo=0}
 if(!(hi>lo)){hi=lo+1}
 const pad=(hi-lo)*0.12;lo-=pad;hi+=pad;
 const Y=v=>GY+GH-1-cl((v-lo)/(hi-lo),0,1)*(GH-2);
 /* zona meta */
 const y1=Y(M[1]),y2=Y(M[0]);pB(x,GX+1,Math.round(Math.min(y1,y2)),GW-2,Math.max(1,Math.round(Math.abs(y2-y1))),"#123a2a");
 x.fillStyle="#1d6b47";for(let X=GX+1;X<GX+GW-1;X+=2){x.fillRect(X,Math.round(y1),1,1);x.fillRect(X,Math.round(y2),1,1)}
 /* ejes */
 pTxt(x,String(r1(hi)),2,GY-1,TPAL.dim,5);pTxt(x,String(r1(lo)),2,GY+GH-6,TPAL.dim,5);
 pTxt(x,"meta "+r1(M[0])+"-"+r1(M[1]),GX+2,GY+GH+1,"#4fd18b",5);
 pTxt(x,"mes "+E.mes,GX+GW-26,GY+GH+1,TPAL.dim,5);
 /* serie */
 const n=Math.max(1,vals.length-1);
 for(let i=0;i<vals.length;i++){const X=Math.round(GX+2+(GW-5)*(vals.length>1?i/n:0)),YY=Math.round(Y(vals[i]));
  if(i>0){const X0=Math.round(GX+2+(GW-5)*((i-1)/n)),Y0=Math.round(Y(vals[i-1]));
   const pas=Math.max(Math.abs(X-X0),Math.abs(YY-Y0))||1;x.fillStyle="#3e6e9a";
   for(let s=1;s<pas;s++)x.fillRect(Math.round(X0+(X-X0)*s/pas),Math.round(Y0+(YY-Y0)*s/pas),1,2)}
  const nv=nivM(k,vals[i]),c=nv==="ok"?TPAL.ok:nv==="warn"?TPAL.warn:TPAL.bad;
  pR(x,X-2,YY-2,i===vals.length-1?5:4,i===vals.length-1?5:4,PXO);x.fillStyle=c;x.fillRect(X-1,YY-1,i===vals.length-1?3:2,i===vals.length-1?3:2)}
 /* valor grande */
 const v=vals.length?vals[vals.length-1]:null;
 const nv=nivM(k,v);pTxt(x,N(v)?String(r1(v)):"—",3,GY+18,nv==="ok"?TPAL.ok:nv==="warn"?TPAL.warn:TPAL.bad,11);
 pTxt(x,(MOD[V.mod]||MOD.hd).n,148,3,"#a8c4dc",5,{al:"r",max:60});
 const on=((Date.now()/500)|0)%2===0;x.fillStyle=on?TPAL.ok:"#1d5a3a";x.fillRect(152,4,3,3);
 x.setTransform(1,0,0,1,0,0)}

/* ---------- Consejos y alertas ---------- */
function consejos(V,E){
 const A=[],m=E.base,F=frenos(V,E),ag=AEE[V.aee]||AEE.no,eeq=(V.aee==="no"?0:(+V.dosis||0)*ag.f);
 const add=(n,t)=>A.push([n,t]);
 if(E.mes===0)add("ok","<b>Mes 0.</b> Elige el tratamiento y toca «▶ 1 MES». El modelo mueve tendencias, no predice a un paciente.");
 /* anemia */
 if(E.hb>11.5)add("bad","<b>Hb >11.5 g/dL.</b> KDIGO 2026: no rebases 11.5 con AEE. Baja 25 % o espacia la dosis.");
 if(E.dhb>1)add("bad","<b>Sube más de 1 g/dL al mes.</b> Reduce la dosis 25 %: subir rápido se asoció a EVC y pérdida del acceso.");
 if(E.hb<9&&V.aee==="no")add("warn","<b>Anemia sin tratar.</b> Antes del AEE: corrige hierro, B12/folato, revisa sangrado y pérdidas.");
 if(E.tx>=1)add("warn","<b>Transfusión:</b> sensibiliza (anti-HLA) y aporta ≈200 mg de hierro por unidad. Justifícala por síntomas, no por una cifra.");
 if(eeq/Math.max(30,E.peso||70)>300)add("warn","<b>Dosis de AEE muy alta</b> ("+r0(eeq/Math.max(30,E.peso||70))+" UI/kg/semana; inicio habitual 80–120). Busca la causa antes de subir más.");
 if((eeq>=9000||eeq/Math.max(30,E.peso||70)>200)&&E.hb<10){
  const c=[];if(F.hierro<0.9)c.push("hierro funcional bajo (TSAT "+r0(E.tsat)+" %)");if(F.inflam<1)c.push("inflamación o infección");
  if(F.pth<1)c.push("hiperparatiroidismo (PTH "+r0(E.pth)+")");if(F.ktv<1)c.push("dosis de diálisis baja");
  if(F.alum<1)c.push("aluminio");if(F.aplasia<1)c.push("aplasia pura de serie roja");if(F.sangra<1)c.push("sangrado oculto");
  add("bad","<b>Hiporrespuesta al AEE.</b> Causas activas: "+(c.length?c.join(", "):"ninguna evidente; revisa B12, folato, hemólisis, mieloma")+".");}
 if(V.oculto==="aplasia"&&eeq>0)add("bad","<b>Aplasia pura:</b> reticulocitos casi en cero. Suspende todo AEE, no cambies de AEE, mide anticuerpos anti-EPO.");
 if(E.fer>700||E.tsat>=40)add("warn","<b>Suspende el hierro de rutina</b> (ferritina >700 ng/mL o TSAT ≥40 %), como en PIVOTAL.");
 else if(E.fer>500&&E.tsat<20)add("warn","<b>Ferritina alta con TSAT baja:</b> hierro secuestrado por inflamación. Busca el foco; más hierro IV rinde poco.");
 else if(E.tsat<20||E.fer<(m.dial?200:100))add("warn","<b>Falta hierro.</b> "+(m.dial?"En HD prefiere hierro IV; VO casi no se absorbe (KDIGO 2026, 2D).":"Prueba VO y pasa a IV si no responde o no lo tolera."));
 if(E.tsat<15&&E.fer<100&&+V.feiv<=400&&m.dial)add("warn","<b>Ferropenia franca:</b> el mantenimiento solo no alcanza. Calcula el déficit (Ganzoni) y repón en carga antes de pasar a 400 mg/mes.");
 if(m.dial&&V.mod==="hd"&&+V.feiv===0&&eeq>0)add("warn","Sin hierro IV de mantenimiento: en HD el esquema proactivo (400 mg/mes) bajó eventos y ahorró AEE (PIVOTAL).");
 if(esHif(V.aee)&&E.mes>=4&&E.hb<10)add("warn","<b>HIF-PHI sin respuesta a 3–4 meses:</b> KDIGO 2026 sugiere suspenderlo.");
 /* mineral y óseo */
 if(E.p>5.5)add("bad","<b>Fósforo alto.</b> Orden: fósforo oculto (aditivos, refrescos de cola), quelante con los alimentos, "+(m.dial?"más diálisis o más frecuente":"dieta")+".");
 else if(E.p>4.5)add("warn","Fósforo arriba de lo normal: baja los aditivos y revisa la toma del quelante <i>con</i> el alimento, no después.");
 if(E.ca>10.2){add("bad","<b>Hipercalcemia.</b> Suspende el análogo de vitamina D y el quelante con calcio; el calcimimético baja Ca.");
  if(m.dial&&+V.cabano>2.5)add("bad","El calcio del baño en "+tN(+V.cabano,1)+" mEq/L está cargando calcio: bájalo a 2.5.");}
 if(E.ca<8.0)add("warn","Hipocalcemia: revisa calcimimético y 25-OH D."+(m.dial?" En diálisis puedes subir el calcio del baño a 3.0 mEq/L.":""));
 if(m.dial&&+V.cabano>=3&&E.pth<2*PTHU)add("warn","Baño con calcio alto y PTH suprimida: favorece hueso adinámico y calcificación. Baja el calcio del baño.");
 if(E.pth>9*PTHU)add("bad","<b>PTH >9× el límite (>"+r0(9*PTHU)+").</b> Trata P y Ca primero; añade calcimimético, calcitriol o paricalcitol.");
 if(E.pth>800&&E.ca>10.2&&E.p>5.5)add("bad","PTH muy alta con Ca y P altos pese a tratamiento: valora <b>paratiroidectomía</b>.");
 if(E.pth<2*PTHU)add(E.fa<70?"bad":"warn","<b>PTH sobresuprimida</b> (&lt;2× el límite). Riesgo de <b>enfermedad ósea adinámica</b>: baja o suspende el análogo de vitamina D y el calcimimético.");
 if(E.vd<20)add("warn","25-OH D &lt;20 ng/mL: repone colecalciferol como en población general antes de usar análogos activos.");
 if(E.fa>150&&E.pth>600)add("warn","Fosfatasa alcalina y PTH altas: recambio óseo alto. Vigila fracturas y dolor óseo.");
 /* nutrición */
 if(E.alb<3.8)add("bad","<b>Albúmina baja.</b> Valora desgaste proteico energético: SGA/MIS, suplemento oral y, en HD, nutrición intradialítica.");
 if(E.bic<18)add("bad","<b>Bicarbonato &lt;18:</b> KDIGO 2024 pone aquí el ejemplo para tratar con álcali. La acidosis gasta músculo y hueso.");
 else if(E.bic<22)add("warn","Bicarbonato 18–22: KDOQI 2020 busca 24–26; KDIGO 2024 ya no manda tratar a todos arriba de 18. Decide por catabolismo, hueso, potasio y progresión.");
 if(E.k>5.5)add("bad","<b>Potasio alto.</b> Antes de prohibir frutas y verduras: revisa IECA/ARA, acidosis, estreñimiento y ligantes nuevos.");
 if(E.k>5.5&&+V.raasi&&!+V.lig)add("warn","Con IECA/ARA: añade un ligante (patirómero o ciclosilicato) y corrige la acidosis antes de suspender el bloqueo del eje.");
 if(E.k<3.5)add("warn","Potasio bajo (frecuente en DP y con restricciones rígidas): la dieta muy restringida también daña.");
 if(+V.kcal<25)add("warn","Energía &lt;25 kcal/kg: con eso ni la mejor dieta proteica evita el catabolismo.");
 if(!m.dial&&+V.prot>0.8)add("warn","ERC sin diálisis con proteína >0.8 g/kg: KDOQI 2020 sugiere 0.55–0.60 g/kg (o 0.28–0.43 con cetoanálogos).");
 if(m.dial&&+V.prot<1.0)add("warn","En diálisis la meta es 1.0–1.2 g/kg/día: por debajo pierdes masa magra.");
 if(m.dial&&+V.ktv>0&&+V.ktv<(V.mod==="hd"?1.2:1.7))add("warn","Dosis de diálisis baja: frena la respuesta al AEE, sube el fósforo y empeora la nutrición.");
 /* qué más puedes hacer */
 const mas=[];
 if(E.p>5.5&&V.quel!=="no"&&+V.queld<3)mas.push("subir las tomas del quelante a cada alimento");
 if(E.p>5.5&&m.dial&&V.quel!=="ten")mas.push("añadir tenapanor (inhibe la absorción paracelular; diarrea en ~40 %)");
 if(E.hb<10&&E.tsat<25)mas.push("corregir el hierro antes de subir el AEE");
 if(E.hb<10&&eeq>0&&E.tsat>=30&&F.inflam===1&&!esHif(V.aee)&&V.oculto!=="aplasia")mas.push("valorar HIF-PHI si hay hiporrespuesta o intolerancia al AEE");
 if(E.alb<3.9)mas.push("consulta con nutrición: SGA de 7 puntos y MIS cada 3 meses");
 if(E.fer>700&&E.hb<10)mas.push("buscar sangrado digestivo o pérdidas en el circuito");
 /* primero lo grave; como máximo 6 avisos para que la pantalla siga siendo legible, y al final "qué más" */
 const ord={bad:0,warn:1,ok:2};
 const T=A.map((a,i)=>[a,i]).sort((x,y)=>(ord[x[0][0]]-ord[y[0][0]])||(x[1]-y[1])).map(x=>x[0]);
 const L=T.slice(0,6);
 if(T.length>6)L.push(["ok","Hay "+(T.length-6)+(T.length-6===1?" aviso más":" avisos más")+" de menor prioridad: resuelve estos y vuelve a avanzar un mes."]);
 if(mas.length)L.push(["ok","<b>Qué más podrías hacer:</b> "+mas.join("; ")+"."]);
 return L}

/* ---------- Pantalla del paciente virtual ---------- */
function PACIENTE(back){
 const camposPerfil=[
  {k:"mod",lab:"Estadio o terapia",v:"hd",opts:Object.keys(MOD).map(k=>[k,MOD[k].n])},
  {k:"peso",lab:"Peso seco",u:"kg",v:70,step:1},
  {k:"dm",lab:"Diabetes",v:1,opts:[[0,"no"],[1,"sí"]]},
  {k:"hb",lab:"Hb",u:"g/dL",v:9,step:0.1},
  {k:"fer",lab:"Ferritina",u:"ng/mL",v:180,step:10},
  {k:"tsat",lab:"TSAT",u:"%",v:18,step:1},
  {k:"pth",lab:"PTH intacta",u:"pg/mL",v:480,step:10},
  {k:"ca",lab:"Calcio",u:"mg/dL",v:8.8,step:0.1},
  {k:"p",lab:"Fósforo",u:"mg/dL",v:6.2,step:0.1},
  {k:"fa",lab:"Fosfatasa alcalina",u:"U/L",v:130,step:5},
  {k:"vd",lab:"25-OH vitamina D",u:"ng/mL",v:18,step:1},
  {k:"alb",lab:"Albúmina",u:"g/dL",v:3.6,step:0.1},
  {k:"bic",lab:"Bicarbonato",u:"mEq/L",v:20,step:1},
  {k:"k",lab:"Potasio",u:"mEq/L",v:5.4,step:0.1},
  {k:"oculto",lab:"Factor de fondo",v:"no",opts:[["no","ninguno"],["inflam","inflamación o infección"],["sangra","sangrado oculto"],["alum","aluminio"],["aplasia","aplasia pura (anti-EPO)"]]}];
 const camposTx=[
  {k:"aee",lab:"AEE o HIF-PHI",v:"epo",opts:Object.keys(AEE).map(k=>[k,AEE[k].n])},
  {k:"dosis",lab:"Dosis del AEE",u:"según el agente",v:4000,step:500},
  {k:"feiv",lab:"Hierro IV",u:"mg/mes",v:0,step:50},
  {k:"fevo",lab:"Hierro VO elemental",u:"mg/día",v:0,step:30},
  {k:"quel",lab:"Quelante de fósforo",v:"no",opts:Object.keys(QUEL).map(k=>[k,QUEL[k].n])},
  {k:"queld",lab:"Tomas del quelante",u:"al día",v:3,step:1},
  {k:"vda",lab:"Vitamina D activa",v:"no",opts:Object.keys(VDA).map(k=>[k,VDA[k].n])},
  {k:"vdad",lab:"Dosis",u:"µg por toma o sesión",v:0,step:0.25},
  {k:"cam",lab:"Calcimimético",v:"no",opts:Object.keys(CAM).map(k=>[k,CAM[k].n])},
  {k:"camd",lab:"Dosis",u:"mg (día o sesión)",v:0,step:5},
  {k:"cabano",lab:"Calcio del baño",u:"solo en diálisis",v:2.5,opts:[[2,"2.0 mEq/L"],[2.5,"2.5 mEq/L"],[3,"3.0 mEq/L"],[3.5,"3.5 mEq/L"]]},
  {k:"chole",lab:"Colecalciferol",u:"UI/día",v:0,step:400},
  {k:"bicar",lab:"Bicarbonato de sodio",u:"g/día",v:0,step:0.5},
  {k:"prot",lab:"Proteína de la dieta",u:"g/kg/día",v:0.9,step:0.05},
  {k:"ceto",lab:"Cetoanálogos",v:0,opts:[[0,"no"],[1,"sí"]]},
  {k:"kcal",lab:"Energía",u:"kcal/kg/día",v:28,step:1},
  {k:"kdieta",lab:"Potasio de la dieta",v:1,opts:[[0,"bajo"],[1,"habitual"],[2,"alto"]]},
  {k:"lig",lab:"Ligante de potasio",v:0,opts:[[0,"no"],[1,"patirómero o ciclosilicato"]]},
  {k:"raasi",lab:"IECA o ARA",v:0,opts:[[0,"no"],[1,"sí"]]},
  {k:"ktv",lab:"Kt/V",u:"HD por sesión · DP semanal",v:1.4,step:0.05},
  {k:"graf",lab:"Qué grafica el monitor",v:"hb",opts:Object.keys(META).map(k=>[k,META[k][3]])}];
 tSim({id:"cronico_sim",titulo:"🧪 PACIENTE VIRTUAL",
  intro:'<b>Modelo didáctico</b>, no una predicción clínica: sirve para ver hacia dónde empuja cada decisión. Captura el perfil, elige el tratamiento y avanza meses.',
  grupos:[{t:"🧍 Perfil del paciente (cambiarlo reinicia)",campos:camposPerfil},{t:"💊 Tratamiento (cambia el futuro)",vivo:true,campos:camposTx}],
  acciones:[{t:"▶ 1 MES",fn:(V,E)=>avanza(V,E,1)},{t:"▶▶ 3 MESES",fn:(V,E)=>avanza(V,E,3)},
   {t:"🩸 TRANSFUNDIR",alt:true,fn:(V,E)=>{E.hb=cl(E.hb+1,4,18);E.fer=cl(E.fer+25,8,2500);E.tx++;E.hist.push(foto(E))}},
   {t:"↻ REINICIAR",alt:true,fn:(V,E)=>inicia(V)}],
  init:V=>inicia(V),
  res:(V,E)=>{const o=[{lab:"Mes",val:E.mes,d:0}];
   ["hb","p","ca","pth","tsat","fer","alb","bic","k","fa","vd","peso"].forEach(k=>{
    o.push({lab:META[k][3],val:E[k],u:META[k][2],d:k==="pth"||k==="fer"||k==="fa"||k==="peso"?0:(k==="hb"||k==="ca"||k==="p"||k==="alb")?1:0,nivel:nivM(k,E[k])})});
   if((MOD[V.mod]||MOD.hd).dial)o.push({lab:"Proteína que come",val:+V.prot||0,u:"g/kg/día",d:2,nivel:(+V.prot>=1&&+V.prot<=1.2)?"ok":"warn",nota:"Es lo que capturaste, no una nPCR medida: para eso usa la calculadora de nPCR"});
   o.push({lab:"Cambio de Hb el último mes",val:E.dhb,u:"g/dL",d:2,nivel:Math.abs(E.dhb)>1?"bad":"ok"});
   if(E.tx)o.push({lab:"Transfusiones",val:E.tx,d:0,nivel:"warn"});
   const ag=AEE[V.aee]||AEE.no;
   o.push({lab:"Tratamiento eritropoyético",val:V.aee==="no"?"ninguno":ag.n+" "+tN(+V.dosis||0,0)+" "+ag.u,
    nota:V.aee==="no"?"":"Equivale a "+tN((+V.dosis||0)*ag.f,0)+" UI de epoetina por semana"});
   return o},
  consejos:(V,E)=>consejos(V,E),
  pantalla:(ctx,V,E)=>monitor(ctx,V,E),
  formula:'Cada mes el modelo mueve cada variable hacia su "equilibrio" con el tratamiento actual (≈50–60 % del camino por mes).<br>'+
   '• <b>Hierro:</b> depósitos = hierro IV + lo absorbido VO + el del quelante férrico − consumo de la médula − pérdidas (HD ≈125 mg/mes). 8 mg ≈ 1 ng/mL de ferritina.<br>'+
   '• <b>Hb:</b> depende del estímulo eritropoyético equivalente (epoetina 1 UI/sem = 1; darbepoetina ×200; CERA ×50 aproximado; HIF-PHI por dosis inicial) multiplicado por los frenos: hierro, inflamación, PTH, Kt/V, aluminio, aplasia. La ferropenia además baja la Hb por sí sola, y el IECA/ARA le resta ≈0.3 g/dL. El HIF-PHI baja la hepcidina: sube algo la TSAT y rinde más con inflamación.<br>'+
   '• <b>Fósforo:</b> proteína de la dieta − quelante (por toma) − aclaramiento. <b>Calcio:</b> análogo activo + quelante cálcico + calcio del baño − calcimimético (que hipocalcemiza más si la PTH ya está baja). <b>PTH:</b> sube con P alto, Ca y 25-OH D bajos; baja con análogos y calcimiméticos, con efecto cada vez menor conforme se suprime (no llega a cero).<br>'+
   '• <b>Albúmina y peso:</b> déficit de proteína o de energía, inflamación, acidosis y diálisis insuficiente.',
  ref:"Modelo didáctico propio con metas de KDIGO 2026 (anemia), KDIGO 2017 ERC-EMO y KDOQI nutrición 2020"},back)}
CR.PACIENTE=PACIENTE;

/* ---------- Arte compartido ---------- */
function ttl(x,s,c){pFondo(x);pR(x,0,0,160,10,"#0a1424");pR(x,0,10,160,1,PXO);pTxt(x,s,3,1,c||TPAL.amar,8,{max:154})}
function lista(x,f,fil,c){fil.forEach((r,i)=>{const y=12+i*16,on=(f/14|0)%fil.length===i;
 pPanel(x,2,y,156,16,on?"#22406a":"#16283f");pBola(x,8,y+8,2,on?(c||TPAL.amar):"#5a7a98");
 pTxt(x,r[0],14,y+1,on?(c||TPAL.amar):TPAL.txt,8,{max:142});pTxt(x,r[1],14,y+10,on?"#ffffff":"#a8c4dc",5,{max:142})})}
function barra(x,X,Y,W,v,max,c){pB(x,X,Y,W,6,"#102030","#23405c");pB(x,X+1,Y+1,Math.max(0,Math.round((W-2)*cl(v/max,0,1))),4,c)}
function pill(x,X,Y,W,H,c,t){pB(x,X,Y,W,H,c,TPAL.ink);if(t)pTxt(x,t,X+2,Y+2,TPAL.ink,5)}
function glob(x,X,Y,c){pAct(x,"eri","",X,Y)}
function hueso(x,X,Y,W,c){c=c||"#e8e0c8";pR(x,X,Y-1,W,7,PXO);pR(x,X,Y,W,5,c);pR(x,X,Y,W,1,tint(c,.4));for(const xx of[X,X+W])for(const dy of[-3,3]){pC(x,xx,Y+2+dy,3,PXO);pC(x,xx,Y+2+dy,2,c)}}

/* ---------- Tablas de repaso ---------- */
const TABLAS=[
{titulo:"Anemia: metas y umbrales (KDIGO 2026)",
 intro:'Cambio grande frente a 2012: techo de Hb <b>&lt;11.5 g/dL</b> y umbrales de hierro <b>más proactivos</b> en hemodiálisis.',
 cols:["","KDIGO 2026","Nota"],
 filas:[["Definición de anemia","Hb &lt;13 g/dL en hombres, &lt;12 g/dL en mujeres","Umbrales de la OMS; sin graduar"],
  ["Meta con AEE","por debajo de 11.5 g/dL; habitualmente 10–11.5","No uses el AEE para mantener la Hb en 11.5 o más"],
  ["Inicio del AEE","Hb 8.5–10.0 g/dL en la mayoría; en diálisis 9.0–10.0","Individualiza por síntomas, riesgo CV y trasplante"],
  ["Hierro: iniciar en HD","ferritina ≤500 ng/mL <i>y</i> TSAT ≤30 %","IV mejor que VO en hemodiálisis (2D)"],
  ["Hierro: iniciar sin HD o en DP","ferritina &lt;100 con TSAT &lt;40 %, o ferritina 100–300 con TSAT &lt;25 %","VO primero; IV si no responde o no lo tolera"],
  ["Hierro: suspender","ferritina &gt;700 ng/mL o TSAT ≥40 %","Punto de práctica 2.2 (techo de PIVOTAL); también en infección activa"],
  ["Primera línea","AEE antes que HIF-PHI, una vez corregidas las causas reversibles","El hierro y la causa van primero: el AEE no sustituye nada de eso"],
  ["HIF-PHI","solo si hay hiporrespuesta o intolerancia al AEE, o si inyectar no es práctico","No combinar AEE + HIF-PHI; suspender si no responde a 3–4 meses"],
  ["Transfusión","decide por síntomas, no por una cifra fija","Cuida la sensibilización si es candidato a trasplante"],
  ["Hiporrespuesta","no alcanza la meta pese a subir mucho la dosis, o necesita dosis altas para mantenerla","2026 quitó la definición por tiempo fijo de 2012"]],
 nota:'<b>Ley anterior (2012):</b> meta 10–11.5 con techo &lt;13; hiporrespuesta = sin subir la Hb tras 1 mes de dosis adecuada.',
 ref:"KDIGO 2026 anemia en ERC, Kidney Int 2026;109(1S); resumen ejecutivo 109(1):44-56",
 dib:(x,f,sel)=>{ttl(x,"META DE Hb");const Y=40;
  pB(x,10,Y,140,14,"#102030","#23405c");
  const px=h=>10+Math.round((h-6)/(16-6)*140);
  pB(x,px(10),Y+1,px(11.5)-px(10),12,"#1d6b47");
  pTxt(x,"10",px(10)-4,Y+16,TPAL.ok,5);pTxt(x,"11.5",px(11.5)-6,Y+16,TPAL.ok,5);pTxt(x,"13",px(13)-4,Y+16,TPAL.bad,5);
  for(let i=0;i<4;i++){const X=px(13)+i;x.fillStyle=TPAL.bad;x.fillRect(X,Y+1,1,12)}
  const h=10+2.6*Math.abs(Math.sin(f/22));const X=px(h);
  x.fillStyle=h>11.5?TPAL.bad:TPAL.ok;x.fillRect(X-1,Y-3,3,20);
  pTxt(x,"Hb "+r1(h),X-10,Y-11,h>11.5?TPAL.bad:TPAL.ok,6);
  pTxt(x,h>11.5?"EVC, trombosis del acceso":"zona habitual con AEE",10,Y+24,h>11.5?TPAL.bad:TPAL.txt,6);
  for(let i=0;i<6;i++)glob(x,20+i*24,24,h>11.5?"#ff7070":TPAL.rojo)}},

{titulo:"AEE: dosis y conversión",
 intro:'Un agente, tres ritmos. La equivalencia práctica es <b>epoetina 200 UI = darbepoetina 1 µg</b>.',
 cols:["Agente","Inicio habitual","Ritmo"],
 filas:[["Epoetina alfa/beta","50–100 UI/kg 3×/semana IV o SC (150–300 UI/kg/semana)","3×/semana; SC rinde más que IV"],
  ["Darbepoetina alfa","0.45 µg/kg/semana, o 0.75 µg/kg cada 2 semanas","Semanal o quincenal"],
  ["CERA (metoxi-PEG-epoetina beta)","0.6 µg/kg cada 2 semanas; después mensual","Mensual: menos pinchazos"],
  ["Conversión a CERA mensual","&lt;8000 UI/sem o &lt;40 µg/sem → 120 µg; 8000–16000 o 40–80 → 200 µg; más → 360 µg","Según ficha técnica; después se titula"],
  ["Ajuste de dosis","sube o baja 25 % y espera 4 semanas","No subas si la Hb ya subió &gt;1 g/dL en un mes"],
  ["Vía","SC en no diálisis y DP; IV o SC en HD","En DP y prediálisis se prefiere SC"]],
 nota:'La dosis de AEE no es una meta: es un medio. Dosis altas sostenidas con Hb baja = hiporrespuesta, no "resistencia que se vence subiendo".',
 ref:"KDIGO 2026 anemia; fichas técnicas de epoetina, darbepoetina y CERA",
 dib:(x,f,sel)=>{ttl(x,"MISMO EFECTO, OTRA DOSIS");
  const fil=[["EPOETINA","6000 UI/sem"],["DARBEPO","30 µg/sem"],["CERA","120 µg/mes"]];
  fil.forEach((r,i)=>{const Y=18+i*24;pTxt(x,r[0],4,Y,TPAL.amar,6);pTxt(x,r[1],60,Y,TPAL.txt,6);
   const on=((f+i*9)/9|0)%3===i;barra(x,4,Y+8,120,1,1,on?TPAL.ok:"#2b5a7a");
   for(let j=0;j<3;j++)glob(x,130+j*8,Y+4,on?TPAL.rojo:"#7a3a3a")})}},

{titulo:"HIF-PHI: dónde están y qué cuidar",
 intro:'Estabilizan el HIF: suben EPO endógena y mueven el hierro. <b>Orales</b>, pero no de primera línea.',
 cols:["","Dosis habitual","Dónde / seguridad"],
 filas:[["Daprodustat","1–24 mg/día VO","EUA (feb 2023): solo en diálisis ≥4 meses. Retirado del trámite europeo por el fabricante"],
  ["Roxadustat","20–50 mg (≈0.7–1 mg/kg) 3×/semana, hasta 400 mg/semana","Europa, Japón, China, Chile, Corea. EUA rechazó la solicitud en 2021"],
  ["Vadadustat","300 mg/día, rango 150–600 mg","EUA (27 mar 2024) y Europa: solo en diálisis ≥3 meses. Falló la no inferioridad CV en prediálisis"],
  ["Riesgos de clase","—","Trombosis (acceso, TVP), eventos CV, hipertensión, riesgo teórico de progresión tumoral y retinopatía"],
  ["No usar","—","Cáncer activo, evento CV o trombótico reciente; no combinar con AEE"],
  ["Suspender","—","Si no hay respuesta eritropoyética a los 3–4 meses"],
  ["En México","—","No los vas a encontrar en la unidad: no hay registro vigente confirmado. <b>Verifícalo en el visor de registros sanitarios de COFEPRIS</b>"]],
 nota:'Los ensayos fueron de <b>no inferioridad</b> frente al AEE: muestran que no son peores, no que sean mejores. Por eso KDIGO 2026 deja el AEE como primera línea y reserva el HIF-PHI para hiporrespuesta, intolerancia o cuando inyectar no es práctico.',
 ref:"KDIGO 2026 anemia; comentario ERBP, Nephrol Dial Transplant 2026;41:1554-1572",
 dib:(x,f,sel)=>{ttl(x,"VÍA DEL HIF");
  const ox=(f/16|0)%2===0;
  pB(x,8,22,60,40,"#1b3550","#23405c");pTxt(x,ox?"O2 NORMAL":"HIPOXIA / HIF-PHI",10,24,ox?TPAL.txt:TPAL.amar,5);
  pTxt(x,"PHD",14,36,ox?TPAL.ok:"#5a4a4a",7);if(!ox)pTxt(x,"X",32,34,TPAL.bad,8);
  pTxt(x,"HIF-α",14,48,ox?TPAL.dim:TPAL.amar,7);
  x.fillStyle=ox?TPAL.dim:TPAL.amar;for(let i=0;i<5;i++)x.fillRect(70+i*4,52-(ox?0:i*4),2,2);
  pB(x,96,22,56,40,"#102030","#23405c");pTxt(x,"EPO",100,26,ox?TPAL.dim:TPAL.ok,7);
  pTxt(x,"hepcidina ↓",100,38,ox?TPAL.dim:TPAL.ok,5);pTxt(x,"hierro ↑",100,46,ox?TPAL.dim:TPAL.ok,5);
  pTxt(x,ox?"sin estímulo":"eritropoyesis",100,54,ox?TPAL.dim:TPAL.ok,5);
  pTxt(x,"trombosis y cáncer: lo que se vigila",6,74,TPAL.warn,6);
  pTxt(x,"no combinar con AEE",6,84,TPAL.bad,6)}},

{titulo:"Quelantes de fósforo",
 intro:'Se toman <b>con</b> el alimento. El mejor quelante es el que el paciente sí toma.',
 cols:["","Dosis habitual","Qué cuidar"],
 filas:[["Carbonato de calcio","500–1500 mg de sal con cada alimento","Carga de calcio: hipercalcemia y calcificación. Evítalo si Ca alto, PTH baja o calcifilaxis"],
  ["Acetato de calcio","667 mg, 1–3 con cada alimento","Quela más por gramo de calcio que el carbonato"],
  ["Sevelámero (carbonato)","800–1600 mg con cada alimento","Sin calcio; baja LDL; náusea y distensión. El clorhidrato acidifica"],
  ["Carbonato de lantano","500–1000 mg masticable con cada alimento","Masticarlo bien; se deposita en hueso (sin daño demostrado)"],
  ["Oxihidróxido sucroférrico","500 mg masticable, 1–3 al día","Pocas pastillas; heces negras y diarrea; aporta algo de hierro"],
  ["Citrato férrico","1–2 g con cada alimento","Sube ferritina y TSAT y ahorra AEE; el citrato aumenta la absorción de aluminio"],
  ["Tenapanor","30 mg 2 veces al día, antes del alimento","No es quelante: inhibe el NHE3 y la absorción paracelular. En OPTIMIZE 34–38 % llegó a P ≤5.5 y bajó la carga de pastillas; diarrea en 40 %"]],
 nota:'KDIGO 2017: <b>restringe</b> los quelantes con calcio en ERC G3a–G5D (recomendación 2B). Baja el fósforo "hacia lo normal" y trátalo cuando sube de forma progresiva o persistente, no por una cifra aislada.',
 ref:"KDIGO 2017 ERC-EMO; Sprague SM y cols. Kidney360 2024;5:732-742 (tenapanor)",
 dib:(x,f,sel)=>{ttl(x,"DÓNDE ACTÚAN");
  pB(x,4,26,152,30,"#c98a6a",TPAL.ink);pTxt(x,"LUZ INTESTINAL",8,18,TPAL.dim,5);
  for(let i=0;i<6;i++){const X=10+((f*2+i*26)%150);pTxt(x,"P",X,30,TPAL.morado,7)}
  pB(x,4,56,152,10,"#8a5a3a",TPAL.ink);pTxt(x,"sangre",8,58,TPAL.txt,5);
  const on=(f/20|0)%2===0;
  pTxt(x,on?"quelante: une el P en la luz":"tenapanor: cierra la vía paracelular",6,72,on?TPAL.amar:TPAL.ok,6);
  if(on){for(let i=0;i<4;i++)pill(x,20+i*32,38,14,8,TPAL.blanco,"Q")}
  else{pB(x,74,26,4,30,TPAL.ok);pTxt(x,"NHE3",80,30,TPAL.ok,5);pTxt(x,"X",68,36,TPAL.bad,8)}
  pTxt(x,"con el alimento, no después",6,84,TPAL.txt,6)}},

{titulo:"Vitamina D, calcimiméticos y paratiroides",
 intro:'Primero P y Ca; después la PTH. Meta en diálisis: <b>2–9×</b> el límite superior del ensayo (≈130–585 pg/mL).',
 cols:["","Dosis habitual","Qué cuidar"],
 filas:[["Colecalciferol","1000–4000 UI/día, o 50 000 UI/semana 8–12 semanas","Repón la deficiencia como en población general antes del análogo activo"],
  ["Calcitriol","0.25–0.5 µg/día, o 0.5–2 µg 3×/semana en HD","Sube Ca y P. Vigila Ca cada 2–4 semanas al inicio"],
  ["Paricalcitol","1–2 µg/día VO, o 0.04–0.1 µg/kg IV 3×/semana","Menos calcémico que el calcitriol a igual efecto sobre PTH"],
  ["Cinacalcet","30 mg/día VO, hasta 180 mg","Baja PTH y Ca. Náusea y vómito; se toma con alimento"],
  ["Etelcalcetida","2.5–5 mg IV al final de cada sesión, hasta 15 mg","Solo HD; más hipocalcemia que cinacalcet; vigila QT"],
  ["Paratiroidectomía","—","Hiperparatiroidismo grave que no responde, con hipercalcemia, P alto, calcifilaxis, prurito o fracturas"],
  ["Hueso adinámico","—","PTH por debajo de 2× el límite con fosfatasa alcalina baja: suspende análogo y calcimimético"]],
 nota:'KDIGO 2017 no fija "la cifra de PTH": trata si está <b>progresiva o persistentemente</b> arriba del rango, después de corregir P, Ca y vitamina D. En ERC G3–G5 sin diálisis no se usa calcitriol de rutina.',
 ref:"KDIGO 2017 ERC-EMO; Ketteler M y cols. Kidney Int 2025;107:405-423",
 dib:(x,f,sel)=>{ttl(x,"PTH: 2-9x EL LIMITE");
  const px=p=>8+Math.round(cl(p/1200,0,1)*144);
  pB(x,8,40,144,12,"#102030","#23405c");pB(x,px(130),41,px(585)-px(130),10,"#1d6b47");
  pTxt(x,"130",px(130)-6,56,TPAL.ok,5);pTxt(x,"585",px(585)-6,56,TPAL.ok,5);
  const p=600+560*Math.sin(f/26);const X=px(p);
  const c=p<130?TPAL.warn:p>585?TPAL.bad:TPAL.ok;
  x.fillStyle=c;x.fillRect(X-1,36,3,20);pTxt(x,"PTH "+r0(p),X-12,26,c,6);
  pTxt(x,p<130?"adinamia: baja el analogo":p>585?"alto recambio: osteitis fibrosa":"zona meta en dialisis",8,68,c,6);
  hueso(x,20,82,40,p<130?"#bdb8a0":"#e8e0c8");hueso(x,100,82,40,p>585?"#c89a6a":"#e8e0c8")}},

{titulo:"Paratiroidectomía y hueso hambriento",
 intro:'Cuándo se opera, qué se opera y qué pasa después. Lo que más se pregunta: el <b>posoperatorio</b>.',
 cols:["","Qué","Nota"],
 filas:[["Cuándo referir","hiperparatiroidismo grave que no responde al tratamiento médico máximo","KDIGO 2017 (2B): cirugía si falla el tratamiento médico. No hay cifra de PTH obligatoria"],
  ["Lo que empuja a operar","hipercalcemia, hiperfosfatemia que no cede, calcifilaxis, prurito intratable, fracturas, dolor óseo, anemia resistente","Suma siempre: ¿ya probaste quelante sin calcio, calcimimético y análogo?"],
  ["Antes de operar","repón 25-OH D, localiza con gammagrama con sestamibi y ultrasonido","La imagen planea la cirugía; no sustituye la indicación clínica"],
  ["Técnicas","subtotal, total con autotrasplante, total sin autotrasplante","La total sin autotrasplante deja hipoparatiroidismo y hueso adinámico"],
  ["Hueso hambriento","hipocalcemia grave en las primeras 24–72 h, con hipofosfatemia e hipomagnesemia","Más riesgo con PTH muy alta, FA alta y tumores grandes"],
  ["Qué hacer después","calcio cada 6–12 h, gluconato de calcio IV en infusión, calcitriol en dosis altas y magnesio","Puede durar semanas; no suspendas el calcio VO al alta sin un plan"],
  ["Después, la PTH","si queda muy baja, el hueso se vuelve adinámico","Baja o quita el análogo y deja que suba hacia 2–9× el límite"]],
 nota:'La paratiroidectomía se asocia a menor mortalidad en cohortes, pero no hay ensayos aleatorizados. El error que se paga caro es mandar al paciente a casa sin vigilar el calcio.',
 ref:"KDIGO 2017 ERC-EMO; Ketteler M y cols. Kidney Int 2025;107:405-423",
 dib:(x,f,sel)=>{ttl(x,"DESPUES DE LA CIRUGIA");
  const t=(f/18|0)%3;
  pTxt(x,"PTH",6,16,TPAL.dim,5);barra(x,30,16,120,t===0?1200:60,1200,t===0?TPAL.bad:TPAL.warn);
  pTxt(x,"Ca",6,30,TPAL.dim,5);barra(x,30,30,120,t===0?10.8:t===1?6.8:9.0,12,t===1?TPAL.bad:t===0?TPAL.warn:TPAL.ok);
  pTxt(x,"P",6,44,TPAL.dim,5);barra(x,30,44,120,t===0?6.8:t===1?2.0:4.0,9,t===1?TPAL.warn:TPAL.ok);
  hueso(x,40,62,80,t===1?"#d8d0b0":"#e8e0c8");
  pTxt(x,["antes: PTH muy alta","hueso hambriento: Ca IV","estable: vigila la PTH"][t],6,78,t===1?TPAL.bad:TPAL.ok,6);
  pTxt(x,"calcio cada 6-12 h las primeras 72 h",6,88,TPAL.txt,5)}},

{titulo:"Nutrición en ERC (KDOQI 2020)",
 intro:'Dos preguntas cada vez: <b>¿cuánta proteína?</b> y <b>¿come lo suficiente?</b>',
 cols:["Escenario","Proteína","Energía y notas"],
 filas:[["ERC G3–G5 sin diálisis, sin diabetes","0.55–0.60 g/kg/día, con vigilancia estrecha","25–35 kcal/kg/día. Mejora los síntomas urémicos y retrasa la diálisis"],
  ["ERC G3–G5 con cetoanálogos","0.28–0.43 g/kg/día más cetoácidos","Solo con seguimiento nutricional cercano"],
  ["ERC G3–G5 con diabetes","0.6–0.8 g/kg/día","Prioriza el control glucémico; evita la proteína muy baja sin vigilancia"],
  ["Hemodiálisis y DP","1.0–1.2 g/kg/día","La sesión quita aminoácidos; la DP además pierde proteína en el líquido"],
  ["Enfermedad aguda o cirugía","hasta 1.2–1.3 g/kg/día","Evita la restricción mientras hay catabolismo"],
  ["Sodio","&lt;2.3 g/día (≈100 mmol o 5.8 g de sal)","Baja TA, edema y sed"],
  ["Potasio","ajusta al potasio sérico, no por reglas rígidas","Frutas, verduras y fibra protegen; revisa fármacos, acidosis y estreñimiento"],
  ["Bicarbonato","KDOQI 2020: mantener 24–26 mEq/L","KDIGO 2024 pone el ejemplo para tratar en &lt;18 (antes &lt;22); no pases del límite alto ni empeores TA, K o volumen"],
  ["Suplementos","oral primero, 3 meses","Si no basta: intradialítico (NPID) o enteral"]],
 nota:'Mide con <b>SGA de 7 puntos</b> o <b>MIS</b> cada 3–6 meses y con nPCR en diálisis. El peso solo no basta: en diálisis esconde el líquido.',
 ref:"Ikizler TA y cols. KDOQI nutrición en ERC 2020, Am J Kidney Dis 2020;76(3 Supl 1):S1-S107",
 dib:(x,f,sel)=>{ttl(x,"PROTEINA POR ESCENARIO");
  const fil=[["No dialisis","0.55-0.60 g/kg",0.6],["Cetoanalogos","0.28-0.43",0.35],["Diabetes","0.6-0.8",0.7],["Dialisis","1.0-1.2",1.1]];
  fil.forEach((r,i)=>{const Y=16+i*18,on=(f/16|0)%4===i;
   pTxt(x,r[0],4,Y,on?TPAL.amar:TPAL.txt,6);pTxt(x,r[1],62,Y,TPAL.dim,5);
   barra(x,62,Y+8,90,r[2],1.3,on?TPAL.ok:"#2b5a7a")})}},

{titulo:"Hueso frágil en ERC",
 intro:'La densitometría <b>sí</b> predice fractura en ERC (cambio de 2017). La biopsia dejó de ser obligatoria antes de tratar.',
 cols:["","Qué hacer","Nota"],
 filas:[["Densitometría (DXA)","hazla si el resultado cambiará el tratamiento, en G3a–G5D","KDIGO 2017 (1B): la DMO baja predice fractura también en ERC"],
  ["Biopsia ósea","ya no es obligatoria antes de antirresortivos","Útil si sospechas aluminio, dolor atípico o respuesta rara"],
  ["Bifosfonatos con TFG ≥30","igual que en población general","Alendronato, risedronato, ácido zoledrónico"],
  ["Bifosfonatos con TFG &lt;30","fuera de ficha técnica; valora caso por caso","Primero descarta PTH muy alta o muy baja y aluminio"],
  ["Denosumab","no se acumula en ERC, pero causa hipocalcemia grave","En mujeres ≥65 años de Medicare, en diálisis la hipocalcemia tratada en urgencias fue 3.0 % contra 0 % con bifosfonato VO (12 semanas)"],
  ["Antes de denosumab","corrige 25-OH D y calcio; da calcio y vitamina D y vigila a los 7–14 días","Con ERC-EMO en G4–G5 el riesgo fue 1.5 % contra 0.02 %; sin ERC-EMO, 0.2 %"],
  ["Calcifilaxis","suspende calcio, calcitriol y warfarina; cuida la herida y el dolor","Hexasodio fitato (CALCIPHYX, 2024): herida y dolor igual que con placebo, aunque con menos muertes y hospitalizaciones. El tiosulfato sigue usándose sin ensayos que lo respalden"]],
 nota:'Nunca suspendas denosumab sin relevo: al retirarlo hay pérdida rápida de masa ósea y fracturas vertebrales múltiples.',
 ref:"KDIGO 2017 ERC-EMO; Bird ST y cols. Ann Intern Med 2025;178:29-38; Sinha S y cols. EClinicalMedicine 2024;75:102784",
 dib:(x,f,sel)=>{ttl(x,"DENOSUMAB Y CALCIO");
  const t=(f/14|0)%4;
  hueso(x,20,30,110,"#e8e0c8");
  pTxt(x,"osteoclasto frenado",24,20,TPAL.dim,5);
  for(let i=0;i<4;i++){const Y=44+((f+i*7)%26);x.fillStyle=i<=t?TPAL.bad:TPAL.dim;x.fillRect(30+i*28,Y,3,3)}
  pTxt(x,"Ca serico",6,74,TPAL.txt,6);barra(x,56,74,96,3-t*0.6,3,t>=2?TPAL.bad:TPAL.ok);
  pTxt(x,t>=2?"hipocalcemia: mas riesgo en G4-G5D":"repone Ca y vit D antes y vigila 7-14 dias",6,86,t>=2?TPAL.bad:TPAL.ok,5)}},

{titulo:"Fármacos: presentaciones en México",
 intro:'Lo que de verdad vas a encontrar en la unidad y en la receta.',
 cols:["Fármaco","Presentación","Dosis de arranque"],
 filas:[["Eritropoyetina humana (epoetina alfa/beta)","jeringa o frasco de 1000, 2000, 4000 y 10 000 UI","2000–4000 UI 3×/semana SC o IV"],
  ["Darbepoetina alfa","jeringa de 20, 30, 40, 60, 100 y 150 µg","0.45 µg/kg/semana o 30 µg/semana"],
  ["CERA","jeringa de 50, 75, 100, 150 y 200 µg","según conversión; luego mensual"],
  ["Hierro sacarosa IV","ampolleta de 100 mg/5 mL","100 mg por sesión hasta completar la dosis; mantenimiento 100 mg cada 1–2 semanas o 400 mg/mes"],
  ["Carboximaltosa férrica","frasco de 500 y 1000 mg","hasta 20 mg/kg (máx 1000 mg) en una infusión"],
  ["Sulfato ferroso VO","tableta de 200 mg (≈65 mg de hierro elemental)","1 tableta al día en ayuno; en días alternos se absorbe mejor"],
  ["Carbonato de calcio","tableta de 500 y 1250 mg","500 mg con cada alimento"],
  ["Sevelámero","tableta de 800 mg","800 mg con cada alimento"],
  ["Calcitriol","cápsula de 0.25 y 0.5 µg; ampolleta de 1 µg","0.25 µg/día o 0.5–1 µg 3×/semana"],
  ["Paricalcitol","ampolleta de 5 µg/mL","0.04–0.1 µg/kg IV 3×/semana"],
  ["Cinacalcet","tableta de 30, 60 y 90 mg","30 mg/día con alimento"],
  ["Bicarbonato de sodio","tableta de 650 mg (≈7.7 mEq)","650 mg 2–3 veces al día y se titula"],
  ["Colecalciferol","gotas de 1000–2000 UI; cápsula de 50 000 UI","1000–4000 UI/día o 50 000 UI/semana"],
  ["Etelcalcetida","ampolleta de 2.5, 5 y 10 mg","2.5–5 mg IV al final de cada sesión; disponibilidad irregular"],
  ["Carbonato de lantano","tableta masticable de 500 y 1000 mg","500 mg con cada alimento; disponibilidad irregular"],
  ["Oxihidróxido sucroférrico","tableta masticable de 500 mg","500 mg con cada alimento; no está en todos los cuadros básicos"],
  ["Patirómero o ciclosilicato","sobre de 8.4 g · sobre de 5 y 10 g","8.4 g/día · 10 g 3 veces al día 48 h y luego 5–10 g/día"],
  ["Tenapanor","tableta de 30 mg","30 mg 2 veces al día; sin disponibilidad confirmada en México"],
  ["HIF-PHI (roxadustat y otros)","—","Sin registro vigente confirmado: verifica en el visor de COFEPRIS"]],
 nota:'Las marcas y las presentaciones cambian entre institución y cuadro básico: confirma siempre en la farmacia de tu unidad.',
 ref:"Fichas técnicas y cuadro básico; dosis de KDIGO 2026 y KDIGO 2017",
 dib:(x,f,sel)=>{ttl(x,"LA RECETA");
  const fil=[["AEE","Hb baja"],["Hierro","TSAT baja"],["Quelante","P alto"],["Vit D / cinacalcet","PTH alta"],["Bicarbonato","HCO3 bajo"]];
  fil.forEach((r,i)=>{const Y=15+i*15,on=(f/15|0)%5===i;
   pill(x,4,Y,10,9,on?TPAL.amar:"#8a8f9a","");pTxt(x,r[0],18,Y+1,on?TPAL.amar:TPAL.txt,6);
   pTxt(x,"← "+r[1],90,Y+1,TPAL.dim,5)})}}
];
CR.TABLAS=TABLAS;

/* ---------- Calculadoras ---------- */
const ceraTier=ui=>ui<8000?120:ui<=16000?200:360;
const CALCS=[
{id:"cr_aee",titulo:"AEE: dosis por kg y conversión",
 intro:'Convierte entre agentes y revisa si la dosis por kilo es razonable. <b>200 UI de epoetina ≈ 1 µg de darbepoetina.</b>',
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70,step:1},
  {k:"ag",lab:"Agente actual",v:"epo",opts:[["epo","epoetina (UI/sem)"],["darbe","darbepoetina (µg/sem)"],["cera","CERA (µg/mes)"]]},
  {k:"dosis",lab:"Dosis actual",u:"en las unidades del agente",v:6000,step:100},
  {k:"hb",lab:"Hb actual",u:"g/dL",v:9.5,step:0.1},
  {k:"dhb",lab:"Cambio de Hb en 4 semanas",u:"g/dL",v:0.2,step:0.1}],
 calc:v=>{const d=+v.dosis||0,p=cl(+v.peso||70,20,250);
  const ui=v.ag==="epo"?d:v.ag==="darbe"?d*200:d*50;
  const o=[{lab:"Equivalente de epoetina",val:r0(ui),u:"UI/semana",d:0},
   {lab:"Por kilo",val:r1(ui/p),u:"UI/kg/semana",d:1,nivel:ui/p>300?"bad":ui/p>200?"warn":"ok",nota:ui/p>300?"Dosis muy alta: busca causas de hiporrespuesta antes de subir más":"Inicio: epoetina 150–300 UI/kg/semana; darbepoetina 0.45 µg/kg/semana ≈ 90 UI/kg/semana equivalentes"},
   {lab:"Darbepoetina equivalente",val:r1(ui/200),u:"µg/semana",d:1},
   {lab:"CERA mensual equivalente",val:ceraTier(ui),u:"µg/mes",d:0,nota:"Escalones de la ficha técnica (sin confirmar en esta revisión): comprueba la tabla vigente; después se titula"},
   {lab:"Inicio sugerido si empezara hoy",val:r0(50*p)+" UI 3×/semana",nota:"Epoetina 50 UI/kg por aplicación ("+r0(150*p)+" UI/semana); darbepoetina 0.45 µg/kg/semana = "+r1(0.45*p)+" µg"}];
  const hb=+v.hb,dhb=+v.dhb;
  if(N(hb)&&N(dhb)){let ac="mantén la dosis";let nv="ok";
   if(hb>11.5){ac="baja 25 % o suspende: pasaste de 11.5 g/dL";nv="bad"}
   else if(dhb>1){ac="baja 25 %: sube más de 1 g/dL al mes";nv="bad"}
   else if(hb<10&&dhb<0.2){ac="sube 25 % solo si hierro, inflamación, PTH y Kt/V ya están resueltos";nv="warn"}
   else if(hb>=10&&hb<=11.5)ac="en zona meta: mantén y revalora en 4 semanas";
   o.push({lab:"Decisión",val:ac,nivel:nv});
   o.push({lab:"Dosis tras el ajuste",val:r0(d*(nv==="bad"?0.75:nv==="warn"?1.25:1)),u:"unidades del agente",d:0})}
  return o},
 formula:'Equivalencias prácticas: <b>epoetina 200 UI = darbepoetina 1 µg</b>. Ojo: la dosis de inicio por kilo no es la misma en los dos agentes (epoetina 150–300 UI/kg/semana; darbepoetina 0.45 µg/kg/semana, que equivale a ≈90). CERA mensual por tabla: &lt;8000 UI/sem → 120 µg; 8000–16 000 → 200 µg; &gt;16 000 → 360 µg.<br>Ajuste: ±25 % y esperar 4 semanas. Nunca subas si la Hb ya subió más de 1 g/dL en un mes.',
 ref:"KDIGO 2026 anemia en ERC; fichas técnicas de epoetina, darbepoetina y CERA",
 pantalla:(x,v,R)=>{x.setTransform(2,0,0,2,0,0);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);
  ttl(x,"DOSIS Y META");
  const ui=v.ag==="epo"?(+v.dosis||0):v.ag==="darbe"?(+v.dosis||0)*200:(+v.dosis||0)*50,p=cl(+v.peso||70,20,250);
  pTxt(x,"UI/kg/sem",4,16,TPAL.dim,5);barra(x,4,24,150,ui/p,400,ui/p>300?TPAL.bad:ui/p>150?TPAL.warn:TPAL.ok);
  pTxt(x,String(r0(ui/p)),4,32,TPAL.txt,7);
  const hb=+v.hb;pTxt(x,"Hb",4,46,TPAL.dim,5);
  pB(x,4,54,150,12,"#102030","#23405c");
  const px=h=>4+Math.round(cl((h-6)/10,0,1)*150);
  pB(x,px(10),55,px(11.5)-px(10),10,"#1d6b47");
  if(N(hb)){const X=px(hb);x.fillStyle=hb>11.5?TPAL.bad:hb<10?TPAL.warn:TPAL.ok;x.fillRect(X-1,51,3,18);pTxt(x,r1(hb)+"",X-6,70,TPAL.txt,6)}
  pTxt(x,"10 - 11.5 g/dL",4,82,TPAL.ok,6);x.setTransform(1,0,0,1,0,0)}},

{id:"cr_fe",titulo:"Hierro: déficit (Ganzoni) y esquemas",
 intro:'Cuánto hierro falta y en cuántas dosis se repone.',
 campos:[{k:"peso",lab:"Peso",u:"kg",v:70,step:1},
  {k:"hb",lab:"Hb actual",u:"g/dL",v:8.5,step:0.1},
  {k:"meta",lab:"Hb meta",u:"g/dL",v:11,step:0.1},
  {k:"dep",lab:"Hierro de depósito",u:"mg",v:500,step:100},
  {k:"fer",lab:"Ferritina",u:"ng/mL",v:150,step:10},
  {k:"tsat",lab:"TSAT",u:"%",v:17,step:1},
  {k:"mod",lab:"Situación",v:"hd",opts:[["hd","hemodiálisis"],["dp","diálisis peritoneal"],["nd","ERC sin diálisis"]]}],
 calc:v=>{const p=cl(+v.peso||70,20,250),hb=+v.hb,m=+v.meta,dep=cl(+v.dep||0,0,1500);
  const def=N(hb)&&N(m)?Math.max(0,p*(m-hb)*2.4+dep):0;
  const o=[{lab:"Déficit total de hierro",val:r0(def),u:"mg",d:0,nota:"Ganzoni: peso × (Hb meta − Hb) × 2.4 + depósito (≈500 mg en el adulto)"},
   {lab:"Sesiones con hierro sacarosa 100 mg",val:Math.ceil(def/100),d:0,nota:"100 mg por sesión; máximo habitual 200 mg por aplicación"},
   {lab:"Con carboximaltosa férrica",val:Math.ceil(def/1000),u:Math.ceil(def/1000)===1?"infusión de hasta 1000 mg":"infusiones de hasta 1000 mg",d:0,nota:"Hasta 20 mg/kg por infusión = "+r0(Math.min(1000,20*p))+" mg"}];
  const fer=+v.fer,ts=+v.tsat;
  let dx="",nv="ok";
  if(N(fer)&&N(ts)){
   if(fer>700||ts>=40){dx="Suspende el hierro de rutina (ferritina >700 o TSAT ≥40 %)";nv="bad"}
   else if(fer>500&&ts<20){dx="Ferritina alta con TSAT baja: hierro secuestrado por inflamación; más hierro IV rinde poco";nv="warn"}
   else if(v.mod==="hd"){dx=(fer<=500&&ts<=30)?"Cumple el umbral de KDIGO 2026 para iniciar hierro IV en HD":"Arriba del umbral de inicio en HD";nv=(fer<=500&&ts<=30)?"ok":"warn"}
   else{dx=((fer<100&&ts<40)||(fer>=100&&fer<=300&&ts<25))?"Cumple el umbral de KDIGO 2026 sin HD o en DP (empieza por VO)":"Fuera del umbral de inicio";nv=((fer<100&&ts<40)||(fer>=100&&fer<=300&&ts<25))?"ok":"warn"}}
  o.push({lab:"Lectura de los índices",val:dx||"—",nivel:nv});
  o.push({lab:"Mantenimiento en HD",val:v.mod==="hd"?"400 mg/mes mientras ferritina ≤700 y TSAT <40":"revalora cada 3 meses",nota:"Esquema proactivo de PIVOTAL: menos eventos y ≈7500 UI menos de AEE al mes"});
  return o},
 formula:'<b>Ganzoni:</b> déficit (mg) = peso (kg) × (Hb meta − Hb actual) (g/dL) × 2.4 + hierro de depósito (500 mg; 15 mg/kg si pesa &lt;35 kg).<br>El 2.4 sale de: 0.24 L de volumen sanguíneo por kg × 10 (conversión de unidades) × 1 mg de hierro por cada 1 g/dL y litro.',
 ref:"KDIGO 2026 anemia; Macdougall IC y cols. PIVOTAL, N Engl J Med 2019;380:447-458",
 pantalla:(x,v,R)=>{x.setTransform(2,0,0,2,0,0);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);
  ttl(x,"FERRITINA Y TSAT");
  const fer=cl(+v.fer||0,0,1200),ts=cl(+v.tsat||0,0,60);
  pTxt(x,"Ferritina",4,16,TPAL.dim,5);barra(x,4,24,150,fer,1200,fer>700?TPAL.warn:fer<100?TPAL.bad:TPAL.ok);
  pTxt(x,r0(fer)+" ng/mL",4,32,TPAL.txt,6);
  pTxt(x,"TSAT",4,44,TPAL.dim,5);barra(x,4,52,150,ts,60,ts>=40?TPAL.warn:ts<20?TPAL.bad:TPAL.ok);
  pTxt(x,r0(ts)+" %",4,60,TPAL.txt,6);
  x.fillStyle="#2b5a7a";[700,500].forEach(q=>x.fillRect(4+Math.round(148*q/1200),24,1,6));
  x.fillStyle="#2b5a7a";[20,40].forEach(q=>x.fillRect(4+Math.round(148*q/60),52,1,6));
  const txt=(fer>700||ts>=40)?"techo: suspende hierro":(fer>500&&ts<20)?"bloqueo por inflamacion":"ventana para reponer";
  pTxt(x,txt,4,74,(fer>700||ts>=40)?TPAL.warn:(fer>500&&ts<20)?TPAL.bad:TPAL.ok,6);
  for(let i=0;i<6;i++){const on=((i*7+Math.floor(Date.now()/160))%12)<6;x.fillStyle=on?"#c88a3a":"#6a4a20";x.fillRect(4+i*10,84,6,6)}
  x.setTransform(1,0,0,1,0,0)}},

{id:"cr_ca",titulo:"Calcio corregido y Ca×P",
 intro:'Con albúmina baja el calcio total engaña: corrígelo antes de decidir.',
 campos:[{k:"ca",lab:"Calcio total",u:"mg/dL",v:8.1,step:0.1},
  {k:"alb",lab:"Albúmina",u:"g/dL",v:2.8,step:0.1},
  {k:"p",lab:"Fósforo",u:"mg/dL",v:6.0,step:0.1}],
 calc:v=>{const ca=+v.ca,alb=+v.alb,p=+v.p;
  const cc=N(ca)&&N(alb)?ca+0.8*(4-alb):ca;
  const o=[{lab:"Calcio corregido",val:r2(cc),u:"mg/dL",d:2,nivel:!N(cc)?"":cc>10.2?"bad":cc<8.5?"warn":"ok",nota:"Ca + 0.8 × (4 − albúmina)"},
   {lab:"En mmol/L",val:r2(cc/4),u:"mmol/L",d:2},
   {lab:"Producto Ca × P",val:N(cc)&&N(p)?r0(cc*p):0,u:"mg²/dL²",d:0,nivel:N(cc)&&N(p)&&cc*p>55?"warn":"ok",nota:"Ya no es una meta formal; sigue siendo señal de alarma arriba de 55"},
   {lab:"Fósforo",val:N(p)?r1(p):0,u:"mg/dL",d:1,nivel:!N(p)?"":p>5.5?"bad":p>4.5?"warn":p<2.5?"warn":"ok"}];
  if(N(alb)&&alb<3.5)o.push({lab:"Ojo",val:"albúmina <3.5: la fórmula pierde exactitud; mide calcio ionizado",nivel:"warn"});
  if(N(cc)&&cc>10.2)o.push({lab:"Qué hacer",val:"suspende análogo de vitamina D y quelante con calcio; valora calcimimético",nivel:"bad"});
  return o},
 formula:'Calcio corregido = Ca total + 0.8 × (4 − albúmina en g/dL). Para pasar a mmol/L divide entre 4.<br>KDIGO 2017 sugiere evitar la hipercalcemia y trata las decisiones con <b>tendencias</b>, no con un valor aislado. Con albúmina muy baja o acidosis, el calcio ionizado es el patrón de referencia.',
 ref:"KDIGO 2017 ERC-EMO; Comprehensive Clinical Nephrology, 7.ª ed.",
 pantalla:(x,v,R)=>{x.setTransform(2,0,0,2,0,0);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);
  ttl(x,"CALCIO TOTAL vs CORREGIDO");
  const ca=+v.ca||0,alb=+v.alb||4,cc=ca+0.8*(4-alb);
  const px=c=>8+Math.round(cl((c-6)/6,0,1)*144);
  pB(x,8,34,144,12,"#102030","#23405c");pB(x,px(8.5),35,px(10.2)-px(8.5),10,"#1d6b47");
  x.fillStyle=TPAL.dim;x.fillRect(px(ca)-1,30,3,20);pTxt(x,"total "+r1(ca),px(ca)-14,22,TPAL.dim,5);
  x.fillStyle=cc>10.2?TPAL.bad:cc<8.5?TPAL.warn:TPAL.ok;x.fillRect(px(cc)-1,30,3,20);
  pTxt(x,"corr "+r1(cc),px(cc)-14,52,cc>10.2?TPAL.bad:cc<8.5?TPAL.warn:TPAL.ok,6);
  pTxt(x,"albumina "+r1(alb)+" g/dL",8,66,TPAL.txt,6);
  barra(x,8,74,144,alb,5,alb<3.5?TPAL.bad:TPAL.ok);
  pTxt(x,alb<3.5?"corrige y mide Ca ionizado":"correccion confiable",8,84,alb<3.5?TPAL.warn:TPAL.ok,6);
  x.setTransform(1,0,0,1,0,0)}},

{id:"cr_pth",titulo:"PTH: múltiplos del límite del ensayo",
 intro:'La meta en diálisis no es un número absoluto: son <b>2 a 9 veces</b> el límite superior <i>de tu laboratorio</i>.',
 campos:[{k:"pth",lab:"PTH intacta del paciente",u:"pg/mL",v:850,step:10},
  {k:"lim",lab:"Límite superior del ensayo",u:"pg/mL",v:65,step:1},
  {k:"mod",lab:"Situación",v:"hd",opts:[["hd","en diálisis"],["nd","ERC G3–G5 sin diálisis"]]},
  {k:"fa",lab:"Fosfatasa alcalina",u:"U/L",v:130,step:5}],
 calc:v=>{const pth=+v.pth,L=cl(+v.lim||65,10,200),fa=+v.fa;
  const x=N(pth)?pth/L:0;
  const o=[{lab:"Múltiplos del límite",val:r1(x),u:"×",d:1,nivel:v.mod!=="hd"?(x>1?"warn":"ok"):(x<2?"warn":x>9?"bad":"ok")},
   {lab:"Meta en diálisis (2–9×)",val:r0(2*L)+" – "+r0(9*L),u:"pg/mL"},
   {lab:"Lectura",val:v.mod!=="hd"?(x>1?"Arriba del rango: corrige P, Ca y 25-OH D; trata si sube de forma progresiva o persistente":"Dentro del rango del ensayo"):(x<2?"Sobresuprimida: riesgo de hueso adinámico":x>9?"Muy alta: hiperparatiroidismo que ya necesita tratamiento":"Dentro de la meta"),
    nivel:v.mod!=="hd"?(x>1?"warn":"ok"):(x<2?"bad":x>9?"bad":"ok")}];
  if(N(fa)){o.push({lab:"Fosfatasa alcalina",val:r0(fa),u:"U/L",d:0,nivel:fa>150?"warn":fa<40?"warn":"ok",
   nota:x<2&&fa<70?"PTH baja + FA baja: muy sugestivo de enfermedad ósea adinámica":x>9&&fa>150?"PTH alta + FA alta: recambio óseo alto (osteítis fibrosa)":"Úsala junto con la PTH para estimar el recambio óseo"})}
  o.push({lab:"Ojo con el ensayo",val:"los métodos de 2.ª y 3.ª generación no son intercambiables; usa siempre el mismo"});
  return o},
 formula:'KDIGO 2017 (2C): en ERC G5D mantén la PTH intacta entre <b>2 y 9 veces</b> el límite superior del ensayo. En G3a–G5 sin diálisis no hay cifra meta: trata si la PTH sube de forma progresiva o persistente, tras corregir hiperfosfatemia, hipocalcemia, deficiencia de vitamina D y exceso de fósforo en la dieta.',
 ref:"KDIGO 2017 ERC-EMO; Ketteler M y cols. Kidney Int 2025;107:405-423",
 pantalla:(x,v,R)=>{x.setTransform(2,0,0,2,0,0);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);
  ttl(x,"PTH EN MULTIPLOS");
  const L=cl(+v.lim||65,10,200),p=+v.pth||0,mx=12*L;
  const px=q=>8+Math.round(cl(q/mx,0,1)*144);
  pB(x,8,38,144,12,"#102030","#23405c");pB(x,px(2*L),39,px(9*L)-px(2*L),10,"#1d6b47");
  pTxt(x,"2x",px(2*L)-3,52,TPAL.ok,5);pTxt(x,"9x",px(9*L)-3,52,TPAL.ok,5);
  const c=p<2*L?TPAL.warn:p>9*L?TPAL.bad:TPAL.ok;
  x.fillStyle=c;x.fillRect(px(p)-1,34,3,20);pTxt(x,r0(p),px(p)-8,26,c,6);
  pTxt(x,"limite del ensayo "+r0(L),8,64,TPAL.dim,5);
  hueso(x,16,80,44,p>9*L?"#c89a6a":"#e8e0c8");pTxt(x,"alto recambio",14,90,p>9*L?TPAL.bad:TPAL.dim,5);
  hueso(x,100,80,44,p<2*L?"#bdb8a0":"#e8e0c8");pTxt(x,"adinamico",104,90,p<2*L?TPAL.warn:TPAL.dim,5);
  x.setTransform(1,0,0,1,0,0)}},

{id:"cr_nut",titulo:"Proteína y energía por peso",
 intro:'Calcula con el peso que corresponde: el real si el IMC es normal, el ajustado si hay obesidad o bajo peso.',
 campos:[{k:"peso",lab:"Peso actual (seco)",u:"kg",v:82,step:1},
  {k:"talla",lab:"Talla",u:"cm",v:165,step:1},
  {k:"sexo",lab:"Sexo",v:"h",opts:[["h","hombre"],["m","mujer"]]},
  {k:"esc",lab:"Escenario",v:"hd",opts:[["nd","ERC G3–G5 sin diálisis"],["ceto","sin diálisis + cetoanálogos"],["dm","sin diálisis con diabetes"],["hd","hemodiálisis"],["dp","diálisis peritoneal"],["agudo","enfermedad aguda"]]},
  {k:"kcal",lab:"Energía elegida",u:"kcal/kg/día",v:30,step:1}],
 calc:v=>{const p=cl(+v.peso||70,20,250),t=cl(+v.talla||165,100,220),h=t/100;
  const imc=p/(h*h);
  const pulg=t/2.54;const pid=(v.sexo==="m"?45.5:50)+2.3*Math.max(0,pulg-60);
  const usaAj=imc>30||imc<18.5;
  const paj=pid+0.25*(p-pid);
  const pu=usaAj?paj:p;
  const R={nd:[0.55,0.6],ceto:[0.28,0.43],dm:[0.6,0.8],hd:[1.0,1.2],dp:[1.0,1.2],agudo:[1.2,1.3]}[v.esc]||[1,1.2];
  const kcal=cl(+v.kcal||30,15,45);
  const o=[{lab:"IMC",val:r1(imc),u:"kg/m²",d:1,nivel:imc<18.5?"bad":imc>30?"warn":"ok"},
   {lab:"Peso ideal (Devine)",val:r1(pid),u:"kg",d:1},
   {lab:"Peso ajustado",val:r1(paj),u:"kg",d:1,nota:"Peso ideal + 0.25 × (actual − ideal)"},
   {lab:"Peso que conviene usar",val:r1(pu),u:"kg",d:1,nivel:"ok",nota:usaAj?"IMC fuera de 18.5–30: usa el ajustado":"IMC normal: usa el peso seco real"},
   {lab:"Proteína al día",val:r0(R[0]*pu)+" – "+r0(R[1]*pu),u:"g",nota:R[0]+"–"+R[1]+" g/kg/día"},
   {lab:"Proteína de alto valor biológico",val:r0(R[0]*pu*0.5)+" – "+r0(R[1]*pu*0.5),u:"g",nota:"Al menos la mitad: huevo, pescado, pollo, lácteos"},
   {lab:"Energía al día",val:r0(kcal*pu),u:"kcal",d:0,nivel:kcal<25?"warn":kcal>35?"warn":"ok",nota:"KDOQI 2020: 25–35 kcal/kg/día"},
   {lab:"Reparto en 3 comidas",val:r0(R[1]*pu/3),u:"g de proteína por comida",d:0},
   {lab:"Sodio",val:"menos de 2.3",u:"g/día",nota:"≈100 mmol o 5.8 g de sal de mesa"}];
  if(v.esc==="ceto")o.push({lab:"Condición",val:"solo con vigilancia nutricional estrecha y apego real",nivel:"warn"});
  if(kcal<25)o.push({lab:"Alerta",val:"con menos de 25 kcal/kg la proteína se quema como energía",nivel:"bad"});
  return o},
 formula:'<b>Peso ideal (Devine):</b> hombre 50 kg + 2.3 × (pulgadas arriba de 5 pies); mujer 45.5 + 2.3 ×.<br><b>Peso ajustado:</b> ideal + 0.25 × (actual − ideal). KDOQI 2020 sugiere usar el peso ajustado cuando el IMC sale del rango normal.<br>Proteína: 0.55–0.60 g/kg sin diálisis (0.28–0.43 con cetoanálogos), 0.6–0.8 con diabetes, 1.0–1.2 en diálisis. Energía 25–35 kcal/kg/día.',
 ref:"Ikizler TA y cols. KDOQI nutrición en ERC 2020, Am J Kidney Dis 2020;76(3 Supl 1):S1-S107",
 pantalla:(x,v,R)=>{x.setTransform(2,0,0,2,0,0);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);
  ttl(x,"EL PLATO DEL DIA");
  const p=cl(+v.peso||70,20,250),t=cl(+v.talla||165,100,220),h=t/100,imc=p/(h*h);
  const pid=(v.sexo==="m"?45.5:50)+2.3*Math.max(0,t/2.54-60),pu=(imc>30||imc<18.5)?pid+0.25*(p-pid):p;
  const R2={nd:0.6,ceto:0.43,dm:0.8,hd:1.2,dp:1.2,agudo:1.3}[v.esc]||1.2;
  const g=R2*pu,kc=cl(+v.kcal||30,15,45)*pu;
  pB(x,8,20,66,40,"#1b3550","#23405c");pTxt(x,"PROTEINA",12,22,TPAL.amar,5);pTxt(x,r0(g)+" g",12,34,TPAL.txt,11);
  pB(x,86,20,66,40,"#1b3550","#23405c");pTxt(x,"ENERGIA",90,22,TPAL.amar,5);pTxt(x,r0(kc),90,34,TPAL.txt,11);pTxt(x,"kcal",126,42,TPAL.dim,5);
  pTxt(x,"peso usado "+r1(pu)+" kg  IMC "+r1(imc),8,64,TPAL.dim,5);
  for(let i=0;i<8;i++){const on=((Date.now()/200|0)+i)%8<4;x.fillStyle=on?"#e8c15a":"#8a7a3a";x.fillRect(8+i*18,76,12,10)}
  pTxt(x,"mitad de alto valor biologico",8,88,TPAL.ok,5);
  x.setTransform(1,0,0,1,0,0)}},

{id:"cr_npcr",titulo:"nPCR (aparición de nitrógeno ureico)",
 intro:'En estado estable, lo que aparece de urea ≈ lo que se come de proteína.',
 campos:[{k:"modo",lab:"Modo",v:"hd",opts:[["hd","hemodiálisis 3×/semana"],["nd","ERC sin diálisis (orina de 24 h)"]]},
  {k:"bun",lab:"BUN prediálisis",u:"mg/dL",v:60,step:1},
  {k:"ktv",lab:"spKt/V de esa sesión",u:"",v:1.4,step:0.05},
  {k:"coef",lab:"Juego de coeficientes",v:"a",opts:[["a","intervalo largo (lun/mar)"],["b","mitad de semana (mié/jue)"],["c","fin de semana (vie/sáb)"]]},
  {k:"uun",lab:"Nitrógeno ureico en orina de 24 h",u:"g/día",v:4,step:0.1},
  {k:"peso",lab:"Peso",u:"kg",v:70,step:1}],
 calc:v=>{const p=cl(+v.peso||70,20,250);const o=[];
  if(v.modo==="hd"){const C=+v.bun,k=cl(+v.ktv||1.2,0.4,3);
   const CF={a:[25.8,1.15,56.4],b:[16.3,4.3,56.6],c:[36.3,5.48,53.5]}[v.coef]||[25.8,1.15,56.4];
   const n=N(C)?C/(CF[0]+CF[1]*k+CF[2]/k)+0.168:0;
   o.push({lab:"nPCR (nPNA)",val:r2(n),u:"g/kg/día",d:2,nivel:n<0.8?"bad":n<1?"warn":n>1.4?"warn":"ok"});
   o.push({lab:"Proteína estimada al día",val:r0(n*p),u:"g",d:0});
   o.push({lab:"Lectura",val:n<0.8?"Ingesta claramente insuficiente: riesgo de desgaste proteico energético":n<1?"Por debajo de la meta de 1.0–1.2 g/kg/día":n>1.4?"Alta: revisa si es ingesta real o catabolismo (infección, acidosis, corticoide)":"Dentro de la meta en diálisis",
    nivel:n<0.8?"bad":n<1?"warn":n>1.4?"warn":"ok"});
   o.push({lab:"Ojo",val:"una nPCR que cae mes a mes vale más que un valor aislado"})}
  else{const u=+v.uun;const una=N(u)?u+0.031*p:0;const pr=6.25*una;
   o.push({lab:"Aparición de nitrógeno ureico (UNA)",val:r2(una),u:"g/día",d:2,nota:"Urea urinaria + 0.031 g de N/kg/día por pérdidas no ureicas"});
   o.push({lab:"Proteína estimada al día",val:r0(pr),u:"g",d:0});
   o.push({lab:"Por kilo",val:r2(pr/p),u:"g/kg/día",d:2,nivel:pr/p>0.8?"warn":pr/p<0.4?"warn":"ok",
    nota:"Meta sin diálisis: 0.55–0.60 g/kg/día (0.28–0.43 con cetoanálogos)"});
   o.push({lab:"Condición",val:"solo es válido en estado estable, sin catabolismo agudo"})}
  return o},
 formula:'<b>Hemodiálisis (Depner y Daugirdas, JASN 1996;7:780-785):</b> nPNA = BUN prediálisis / (a + b × spKt/V + c / spKt/V) + 0.168. Juegos de coeficientes: 25.8 / 1.15 / 56.4; 16.3 / 4.3 / 56.6; 36.3 / 5.48 / 53.5. <i>No pudimos confirmar a qué día corresponde cada juego: las fuentes se contradicen. Usa el que indique tu unidad y comprueba en Depner y Daugirdas, JASN 1996;7:780-785.</i><br><b>Sin diálisis (Maroni):</b> proteína (g/día) = 6.25 × (nitrógeno ureico urinario + 0.031 × peso).',
 ref:"KDOQI nutrición 2020; Depner T, Daugirdas J. J Am Soc Nephrol 1996;7:780-785",
 pantalla:(x,v,R)=>{x.setTransform(2,0,0,2,0,0);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);
  ttl(x,"LO QUE ENTRA Y LO QUE SALE");
  const n=(R&&R[0]&&typeof R[0].val==="number")?+R[0].val:0;
  const meta=v.modo==="hd"?1.1:0.6;
  pTxt(x,"nPCR",4,16,TPAL.dim,5);barra(x,4,24,150,n,2,n<meta*0.8?TPAL.bad:n>meta*1.3?TPAL.warn:TPAL.ok);
  pTxt(x,r2(n)+" g/kg/dia",4,32,TPAL.txt,7);
  x.fillStyle=TPAL.ok;x.fillRect(4+Math.round(148*meta/2),24,1,6);
  pTxt(x,"meta "+meta,4+Math.round(148*meta/2)-8,42,TPAL.ok,5);
  for(let i=0;i<5;i++){const on=((Date.now()/180|0)+i)%5<3;pill(x,8+i*30,56,20,10,on?"#e8c15a":"#6a5a2a","")}
  pTxt(x,"comida",8,68,TPAL.dim,5);
  for(let i=0;i<5;i++){const on=((Date.now()/180|0)+i)%5<3;x.fillStyle=on?"#7fdcff":"#2b5a7a";x.fillRect(8+i*30,80,20,6)}
  pTxt(x,"urea que aparece",8,88,TPAL.dim,5);
  x.setTransform(1,0,0,1,0,0)}},

{id:"cr_mis",titulo:"MIS: desnutrición e inflamación",
 intro:'Diez apartados de 0 a 3. Arriba de 5–6 puntos ya hay señal de desgaste proteico energético.',
 campos:[{k:"a1",lab:"1. Cambio de peso seco",v:0,opts:[[0,"sin cambio"],[1,"pérdida <5 %"],[2,"pérdida 5–10 %"],[3,"pérdida >10 %"]]},
  {k:"a2",lab:"2. Ingesta dietética",v:0,opts:[[0,"normal"],[1,"dieta sólida algo menor"],[2,"líquidos o dieta muy baja"],[3,"líquidos claros o ayuno"]]},
  {k:"a3",lab:"3. Síntomas digestivos",v:0,opts:[[0,"ninguno"],[1,"poco apetito o náusea"],[2,"vómito o diarrea"],[3,"vómito frecuente, anorexia grave"]]},
  {k:"a4",lab:"4. Capacidad funcional",v:0,opts:[[0,"normal"],[1,"cansancio ocasional"],[2,"dificultad para caminar"],[3,"en cama o silla"]]},
  {k:"a5",lab:"5. Comorbilidad y años en diálisis",v:0,opts:[[0,"<1 año, sana"],[1,"1–4 años o 1 comorbilidad leve"],[2,">4 años o comorbilidad moderada"],[3,"comorbilidad grave o múltiple"]]},
  {k:"a6",lab:"6. Grasa subcutánea",v:0,opts:[[0,"normal"],[1,"pérdida leve"],[2,"pérdida moderada"],[3,"pérdida grave"]]},
  {k:"a7",lab:"7. Masa muscular",v:0,opts:[[0,"normal"],[1,"pérdida leve"],[2,"pérdida moderada"],[3,"pérdida grave"]]},
  {k:"a8",lab:"8. IMC",v:0,opts:[[0,"≥20"],[1,"18–19.99"],[2,"16–17.99"],[3,"<16"]]},
  {k:"a9",lab:"9. Albúmina",v:0,opts:[[0,"≥4.0"],[1,"3.5–3.9"],[2,"3.0–3.4"],[3,"<3.0"]]},
  {k:"a10",lab:"10. Capacidad de fijación de hierro (TIBC)",v:0,opts:[[0,"≥250"],[1,"200–249"],[2,"150–199"],[3,"<150"]]}],
 calc:v=>{let s=0;for(let i=1;i<=10;i++)s+=cl(+v["a"+i]||0,0,3);
  const nut=cl(+v.a1,0,3)+cl(+v.a2,0,3)+cl(+v.a3,0,3)+cl(+v.a4,0,3);
  const ex=cl(+v.a6,0,3)+cl(+v.a7,0,3);
  const lab=cl(+v.a9,0,3)+cl(+v.a10,0,3);
  return[{lab:"MIS total",val:s,u:"de 30",d:0,nivel:s>=8?"bad":s>=5?"warn":"ok"},
   {lab:"Interpretación",val:s>=8?"Desgaste proteico energético claro: intervención nutricional ya":s>=5?"En riesgo: refuerza la ingesta y revalora en 1 mes":"Sin datos de desgaste",nivel:s>=8?"bad":s>=5?"warn":"ok"},
   {lab:"Historia nutricional (1–4)",val:nut,u:"de 12",d:0,nivel:nut>=5?"warn":"ok"},
   {lab:"Exploración física (6–7)",val:ex,u:"de 6",d:0,nivel:ex>=3?"warn":"ok"},
   {lab:"Laboratorio (9–10)",val:lab,u:"de 6",d:0,nivel:lab>=3?"warn":"ok"},
   {lab:"Criterios de desgaste (ISRNM)",val:"albúmina <3.8, colesterol <100, pérdida de peso, IMC <23, masa muscular baja, ingesta baja",nota:"Se necesitan 3 de las 4 categorías: bioquímica, masa corporal, masa muscular e ingesta"},
   {lab:"Siguiente paso",val:s>=5?"suplemento oral 3 meses; si no basta, intradialítico o enteral":"revalora el MIS cada 3–6 meses",nivel:s>=5?"warn":"ok"}]},
 formula:'<b>MIS</b> (Kalantar-Zadeh y cols., 2001): 10 apartados de 0 a 3 = 0 a 30; más puntos = peor. Incluye los 4 apartados de la SGA, el IMC, la albúmina y la TIBC.<br>La <b>SGA de 7 puntos</b> califica de 1 (desnutrición grave) a 7 (bien nutrido) con los mismos apartados de historia y exploración. KDOQI 2020 recomienda SGA de 7 puntos o MIS cada 3–6 meses en diálisis.<br><b>Desgaste proteico energético (ISRNM 2008):</b> 3 de 4 categorías: bioquímica, masa corporal, masa muscular e ingesta.',
 ref:"KDOQI nutrición 2020; Fouque D y cols. Kidney Int 2008;73:391-398",
 pantalla:(x,v,R)=>{x.setTransform(2,0,0,2,0,0);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);
  ttl(x,"MIS");
  let s=0;for(let i=1;i<=10;i++)s+=cl(+v["a"+i]||0,0,3);
  pB(x,8,20,144,14,"#102030","#23405c");
  pB(x,9,21,Math.round(142*cl(s/30,0,1)),12,s>=8?TPAL.bad:s>=5?TPAL.warn:TPAL.ok);
  pTxt(x,s+" / 30",68,38,TPAL.txt,9);
  for(let i=1;i<=10;i++){const q=cl(+v["a"+i]||0,0,3),X=6+(i-1)*15;
   for(let j=0;j<3;j++){x.fillStyle=j<q?(q>=2?TPAL.bad:TPAL.warn):"#2b5a7a";x.fillRect(X,62-j*5,10,4)}
   pTxt(x,String(i),X+2,66,TPAL.dim,5)}
  pTxt(x,s>=8?"desgaste proteico energetico":s>=5?"en riesgo":"sin datos de desgaste",8,80,s>=8?TPAL.bad:s>=5?TPAL.warn:TPAL.ok,6);
  x.setTransform(1,0,0,1,0,0)}}
];
CR.CALCS=CALCS;

/* ---------- Casos interactivos con estado ---------- */
const mv=(s,o)=>Object.assign(s,o);
const lvR=(v,a,b,c,d)=>v<a||v>d?"bad":v<b||v>c?"warn":"ok";
const MONC={hb:["Hb",s=>r1(s.hb),s=>lvR(s.hb,8,10,11.5,13)],fer:["Ferritina",s=>r0(s.fer),s=>lvR(s.fer,50,100,700,1200)],
 tsat:["TSAT",s=>r0(s.tsat)+" %",s=>lvR(s.tsat,10,20,40,50)],pth:["PTH",s=>r0(s.pth),s=>lvR(s.pth,60,130,585,900)],
 ca:["Ca",s=>r1(s.ca),s=>lvR(s.ca,7.5,8.5,10.2,11.5)],p:["P",s=>r1(s.p),s=>lvR(s.p,2,2.5,5.5,7)],
 fa:["F. alcalina",s=>r0(s.fa),s=>lvR(s.fa,30,40,120,200)],alb:["Albúmina",s=>r1(s.alb),s=>lvR(s.alb,2.8,3.8,5,5.5)],
 k:["K",s=>r1(s.k),s=>lvR(s.k,3,3.5,5.5,6.2)],bic:["HCO₃",s=>r0(s.bic),s=>lvR(s.bic,16,22,28,32)],
 vd:["25-OH D",s=>r0(s.vd),s=>lvR(s.vd,10,20,80,100)],aee:["AEE",s=>s.aee,s=>""],pcr:["PCR",s=>s.pcr,s=>""],
 crea:["Creatinina",s=>r1(s.crea),s=>"warn"],tfg:["TFG",s=>r0(s.tfg),s=>lvR(s.tfg,10,30,120,130)],
 imc:["IMC",s=>r1(s.imc),s=>lvR(s.imc,16,20,30,35)],npcr:["nPCR",s=>r2(s.npcr),s=>lvR(s.npcr,0.6,1,1.4,1.8)],
 est:["Estado",s=>s.est,s=>s.lv||""]};
function persona(x,X,Y,c,mal){
 pB(x,X+3,Y,10,9,"#e8c0a0",TPAL.ink);x.fillStyle=TPAL.ink;x.fillRect(X+5,Y+3,2,2);x.fillRect(X+10,Y+3,2,2);
 x.fillStyle=mal?TPAL.bad:TPAL.ink;x.fillRect(X+6,Y+6,5,1);
 pB(x,X,Y+9,16,18,c||"#4f9de8",TPAL.ink);pB(x,X+2,Y+27,4,7,"#2a3142",TPAL.ink);pB(x,X+10,Y+27,4,7,"#2a3142",TPAL.ink)}
function fichaCv(x,s,claves,extra){
 x.setTransform(2,0,0,2,0,0);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);
 pB(x,0,0,160,11,"#101a2b");pTxt(x,"FICHA DEL PACIENTE",3,2,TPAL.amar,7);
 persona(x,8,24,s.col||"#4f9de8",(s.lv||"")==="bad");
 {const e=String(s.est||""),c=s.lv==="bad"?TPAL.bad:s.lv==="warn"?TPAL.warn:TPAL.ok,L=[""];
  e.split(" ").forEach(p=>{const k=(L[L.length-1]+" "+p).trim();if(pW(x,k,5)<=42||!L[L.length-1])L[L.length-1]=k;else L.push(p)});
  L.slice(0,3).forEach((l,i)=>pTxt(x,l,3,64+i*8,c,5,{max:42}))}
 pPanel(x,46,14,112,80,TPAL.scr);
 claves.slice(0,5).forEach((k,i)=>{const M=MONC[k];if(!M)return;const Y=18+i*15;
  pTxt(x,M[0],50,Y,TPAL.dim,5,{max:54});const nv=M[2](s),c=nv==="ok"?TPAL.ok:nv==="warn"?TPAL.warn:nv==="bad"?TPAL.bad:TPAL.txt;
  {const vv=M[1](s);pTxt(x,vv==null||vv===""?"—":String(vv),50,Y+6,c,7,{max:52})}
  const mx={hb:16,fer:1200,tsat:60,pth:1600,ca:14,p:9,fa:300,alb:5,k:8,bic:32,vd:60,crea:12,tfg:60,imc:40,npcr:2}[k]||100;
  barra(x,106,Y+2,48,+String(M[1](s)).replace(/[^\d.\-]/g,"")||0,mx,c)});
 if(extra)extra(x,s);
 x.setTransform(1,0,0,1,0,0)}
function caso(id,titulo,intro,st,claves,nodos,fin,ref,extra){
 return{id:"cro_"+id,titulo,intro,st,nodos,inicio:"n1",ref,
  monitor:s=>claves.concat(["est"]).filter(k=>MONC[k]&&s[k]!=null).map(k=>[MONC[k][0],String(MONC[k][1](s)),MONC[k][2](s)]),
  canvas:(x,s)=>fichaCv(x,s,claves,extra),
  fin:s=>fin(s)}}

const CASOS=[
caso("hipo","Hiporrespuesta al AEE en hemodiálisis",
 "Mujer de 58 años, 3 años en HD 3×/semana, diabética. Recibe epoetina 12 000 UI/semana y sigue con Hb de 8.6 g/dL.",
 {hb:8.6,fer:420,tsat:16,pth:620,alb:3.7,aee:"12 000 UI/sem",est:"cansancio, disnea",lv:"bad",col:"#9b59d0"},["hb","fer","tsat","pth","alb"],{
 n1:{t:"Kt/V 1.1, sin sangrado evidente, PCR 4 mg/L. ¿Cuál es tu primer movimiento?",op:[{t:"Dar hierro IV 100 mg por sesión hasta completar el déficit calculado",pts:2,sig:"n2",fb:D("Bien: TSAT 16 % con ferritina 420 cumple el umbral de KDIGO 2026 en HD (ferritina ≤500 y TSAT ≤30).","El hierro es la causa reversible más frecuente y la más barata de corregir."),ef:s=>mv(s,{tsat:26,fer:560,est:"igual, en tratamiento",lv:"warn"})},
  {t:"Subir la epoetina a 18 000 UI por semana y revalorar en un mes",pts:0,sig:"n2",fb:"Subir sin corregir la causa expone a dosis altas sin ganancia; es la definición de hiporrespuesta.",ef:s=>mv(s,{aee:"18 000 UI/sem"})},
  {t:"Cambiar a darbepoetina a dosis equivalente por comodidad de la enfermera",pts:0,sig:"n2",fb:"Cambiar de agente no resuelve nada: la equivalencia es 200 UI = 1 µg y el freno sigue puesto."},
  {t:"Transfundir dos unidades para llevar la Hb arriba de 10 g/dL",pts:0,sig:"n2",fb:"Sin síntomas graves no se transfunde, y además sensibiliza si llega a ser candidata a trasplante."}]},
 n2:{t:"Un mes después: TSAT 27 %, Hb 9.0. ¿Qué más revisas en la lista de hiporrespuesta?",op:[{t:"Nada más: con el hierro repuesto hay que esperar seis meses de evolución",pts:0,sig:"n3",fb:"Esperar medio año con Hb de 9 y dosis altas no es conducta expectante, es inercia."},
  {t:"Kt/V bajo, PTH alta, inflamación, aluminio y aplasia pura de serie roja",pts:2,sig:"n3",fb:D("Exacto: con el hierro ya corregido, el Kt/V de 1.1 se queda abajo de 1.2 y la PTH de 620 también frena la médula.","Completa con B12, folato, hemólisis, mieloma y fármacos (IECA en dosis alta).")},
  {t:"Solicitar anticuerpos anti-eritropoyetina de entrada en toda hiporrespuesta",pts:1,sig:"n3",fb:"La aplasia pura es rarísima y cursa con reticulocitos casi en cero: búscala al final, no al principio."},
  {t:"Pedir biopsia de médula ósea para descartar mielodisplasia antes de seguir",pts:0,sig:"n3",fb:"Es un estudio invasivo para una sospecha que todavía no tiene sustento aquí."}]},
 n3:{t:"Subes el Kt/V a 1.4 y tratas la PTH. A los dos meses la Hb llega a 10.8 g/dL. ¿Qué haces con la epoetina?",op:[{t:"Mantener la dosis y vigilar la Hb cada mes para no pasar de 11.5",pts:1,fb:"Razonable, aunque con la causa corregida casi siempre se puede bajar la dosis.",ef:s=>mv(s,{hb:11.2})},
  {t:"Suspenderla por completo ahora que la hemoglobina ya está en la meta",pts:0,fb:"Al suspenderla la Hb cae en semanas y regresas al punto de partida."},
  {t:"Bajar 25 % y revalorar en cuatro semanas, con meta de 10 a 11.5 g/dL",pts:2,fb:D("Bien: el objetivo es la menor dosis que evite síntomas y transfusiones, no una cifra alta.","KDIGO 2026: meta por debajo de 11.5 g/dL, habitualmente entre 10 y 11.5."),ef:s=>mv(s,{hb:10.6,aee:"9000 UI/sem",est:"con energía",lv:"ok"})},
  {t:"Subir la meta a 12.5 g/dL porque la paciente refiere más energía",pts:0,fb:"Arriba de 11.5 con AEE aumentan EVC, trombosis del acceso y mortalidad; no se persigue."}]}},
 s=>D("Hiporrespuesta = no llegar a la meta pese a subir mucho la dosis. Primero las causas, después el AEE.","Lista: hierro, inflamación o infección, PTH alta, diálisis insuficiente, sangrado oculto, aluminio, B12 y folato, hemólisis, mieloma, aplasia pura."),
 "KDIGO 2026 anemia en ERC, Kidney Int 2026;109(1S)"),

caso("ferri","Ferritina alta con saturación baja",
 "Hombre de 66 años en HD, con úlcera del pie diabético infectada. Hb 8.2, ferritina 820 ng/mL, TSAT 13 %.",
 {hb:8.2,fer:820,tsat:13,alb:3.1,pcr:"48 mg/L",est:"úlcera infectada",lv:"bad",col:"#e0393e"},["hb","fer","tsat","alb","pcr"],{
 n1:{t:"El residente propone más hierro IV porque la TSAT está baja. ¿Qué opinas?",op:[{t:"Dar 1000 mg de carboximaltosa férrica en una sola infusión esta semana",pts:0,sig:"n2",fb:"Con ferritina de 820 y PCR alta el hierro se queda secuestrado; además se suspende en infección activa."},
  {t:"Pedir receptor soluble de transferrina para decidir si hay ferropenia real",pts:1,sig:"n2",fb:"Ayuda a separar ferropenia de bloqueo, pero no cambia lo urgente: tratar la infección."},
  {t:"Cambiar a hierro oral mientras dure el cuadro infeccioso de la úlcera",pts:0,sig:"n2",fb:"La hepcidina alta también bloquea la ferroportina del enterocito: el hierro oral no se absorbe."},
  {t:"Suspender el hierro y tratar la infección: la ferritina es reactante",pts:2,sig:"n2",fb:D("Correcto: la hepcidina sube con la inflamación, atrapa el hierro en el macrófago y la TSAT cae.","KDIGO 2026: suspende el hierro de rutina con ferritina >700 o TSAT ≥40, y durante la infección activa."),ef:s=>mv(s,{est:"en antibiótico",lv:"warn"})}]},
 n2:{t:"La úlcera cicatriza en ocho semanas. PCR 4 mg/L, ferritina 430, TSAT 17 %, Hb 8.8. ¿Ahora qué?",op:[{t:"Esperar a que la ferritina baje de 100 ng/mL antes de reponer nada",pts:0,fb:"Ese umbral es el de la población sin ERC; en HD se repone mucho antes."},
  {t:"Reiniciar el hierro IV: ya cumple el umbral de inicio en hemodiálisis",pts:2,fb:D("Sí: con la inflamación resuelta, ferritina ≤500 y TSAT ≤30 vuelven a indicar reposición.","Esquema proactivo: 400 mg al mes mientras ferritina ≤700 y TSAT <40 (PIVOTAL)."),ef:s=>mv(s,{fer:600,tsat:28,hb:10.2,est:"mejor",lv:"ok"})},
  {t:"Dejar solo el AEE a dosis alta y no volver a usar hierro parenteral",pts:0,fb:"Sin hierro la médula no responde y acabas con dosis altas de AEE sin ganancia."},
  {t:"Mantener la vigilancia y medir ferritina y TSAT cada tres meses sin tratar",pts:1,fb:"La vigilancia es correcta, pero aquí ya hay indicación de reponer."}]}},
 s=>D("Ferritina alta + TSAT baja = hierro secuestrado por inflamación, no sobrecarga. Busca el foco.","La ferritina sube con inflamación, hepatopatía y neoplasia. La TSAT refleja el hierro disponible para la médula."),
 "KDIGO 2026 anemia en ERC; PIVOTAL, N Engl J Med 2019;380:447-458"),

caso("hpt","PTH de 1500 con fósforo alto",
 "Hombre de 41 años, 7 años en HD. PTH 1500 pg/mL (límite del ensayo 65), P 7.2, Ca 9.4, fosfatasa alcalina 340. Dolor óseo y prurito.",
 {hb:10.5,pth:1500,ca:9.4,p:7.2,fa:340,est:"dolor óseo, prurito",lv:"bad",col:"#f08a24"},["pth","ca","p","fa","hb"],{
 n1:{t:"Toma carbonato de calcio de 500 mg con cada alimento y no usa vitamina D activa. ¿Por dónde empiezas?",op:[{t:"Iniciar calcitriol 1 µg tres veces por semana para frenar la paratiroides",pts:0,sig:"n2",fb:"Con P de 7.2 el calcitriol sube más el fósforo y el calcio: primero hay que bajar el fósforo."},
  {t:"Programar paratiroidectomía esta misma semana por el nivel de la PTH",pts:0,sig:"n2",fb:"Es el último recurso: antes hay que probar tratamiento médico completo."},
  {t:"Cambiar a un quelante sin calcio y revisar el fósforo oculto de la dieta",pts:2,sig:"n2",fb:D("Bien: KDIGO 2017 restringe los quelantes con calcio, y el primer paso es bajar el fósforo.","Busca aditivos: refrescos de cola, embutidos, quesos procesados y panadería industrial. El fósforo de los aditivos se absorbe casi al 100 %."),ef:s=>mv(s,{p:5.4,est:"menos prurito",lv:"warn"})},
  {t:"Quitar el quelante y bajar la proteína de la dieta a 0.6 g/kg al día",pts:0,sig:"n2",fb:"Restringir proteína en diálisis provoca desgaste proteico energético, que mata más que el fósforo."}]},
 n2:{t:"Con el quelante sin calcio el P baja a 5.4 y la PTH sigue en 1400. Ca 9.2. ¿Siguiente paso?",op:[{t:"Añadir solo paricalcitol en dosis altas tres veces por semana",pts:1,sig:"n3",fb:"Es menos calcémico que el calcitriol, pero con PTH de 1400 y P alto conviene empezar por el calcimimético."},
  {t:"Aumentar el calcio del baño de diálisis a 3.5 mEq/L para frenar la glándula",pts:0,sig:"n3",fb:"Cargar calcio frena poco y favorece calcificación vascular."},
  {t:"Repetir la PTH en seis meses antes de añadir cualquier otro fármaco",pts:0,sig:"n3",fb:"Con dolor óseo, prurito y FA de 340 el hueso ya está sufriendo: no es momento de esperar."},
  {t:"Añadir cinacalcet 30 mg al día, o etelcalcetida al final de la sesión",pts:2,sig:"n3",fb:D("Correcto: el calcimimético baja PTH y además baja Ca y P, lo que aquí conviene.","Etelcalcetida es IV al final de cada sesión (asegura apego) pero da más hipocalcemia que cinacalcet."),ef:s=>mv(s,{pth:700,ca:8.6,est:"en tratamiento",lv:"warn"})}]},
 n3:{t:"Un año después: PTH 1800 pese a cinacalcet 180 mg, paricalcitol y quelante; Ca 10.8, P 6.8, fracturas costales. ¿Ahora?",op:[{t:"Referir a paratiroidectomía: hiperparatiroidismo grave que no responde",pts:2,fb:D("Sí: PTH muy alta con hipercalcemia, hiperfosfatemia y fracturas pese a tratamiento médico máximo.","Tras la cirugía vigila el síndrome de hueso hambriento: calcio cada 6–12 horas, calcio IV y calcitriol."),ef:s=>mv(s,{pth:90,ca:7.4,p:3.8,est:"posoperatorio",lv:"warn"})},
  {t:"Subir el cinacalcet a 240 mg diarios y esperar otros tres meses",pts:0,fb:"La dosis máxima aprobada es 180 mg al día; arriba de eso solo añades náusea."},
  {t:"Cambiar cinacalcet por etelcalcetida y mantener todo lo demás igual",pts:1,fb:"Puede ganar algo por apego, pero con fracturas e hipercalcemia ya hay indicación quirúrgica."},
  {t:"Suspender todo el tratamiento y repetir el gammagrama paratiroideo",pts:0,fb:"La imagen sirve para planear la cirugía, no para sustituirla ni para suspender el tratamiento."}]}},
 s=>D("Orden: fósforo, calcio, vitamina D y después la PTH. La cirugía es para el que no responde.","Indicaciones de paratiroidectomía: PTH muy alta refractaria con hipercalcemia o hiperfosfatemia, calcifilaxis, prurito intratable, fracturas o dolor óseo progresivo."),
 "KDIGO 2017 ERC-EMO; Ketteler M y cols. Kidney Int 2025;107:405-423"),

caso("hiperca","Hipercalcemia por calcitriol",
 "Mujer de 52 años en HD con calcitriol 1 µg tres veces por semana y carbonato de calcio con cada alimento. Ca 11.1, P 5.8, PTH 95.",
 {hb:10.8,pth:95,ca:11.1,p:5.8,fa:52,est:"náusea, estreñimiento",lv:"bad",col:"#f5d33a"},["ca","p","pth","fa","hb"],{
 n1:{t:"Albúmina 4.1 g/dL, así que el calcio corregido también es de 11.1. ¿Qué haces primero?",op:[{t:"Bajar el calcio del baño de diálisis y dejar el resto del tratamiento igual",pts:1,sig:"n2",fb:"Ayuda, pero no corrige la causa: sigue entrando calcio por la boca y por el análogo."},
  {t:"Añadir cinacalcet para bajar el calcio aprovechando su efecto sobre el CaSR",pts:0,sig:"n2",fb:"Con PTH ya suprimida el calcimimético causa hipocalcemia grave; no es la salida."},
  {t:"Suspender el calcitriol y cambiar a un quelante de fósforo sin calcio",pts:2,sig:"n2",fb:D("Correcto: las dos fuentes de calcio son el análogo activo y el quelante cálcico.","Con PTH de 95 (1.5× el límite) el análogo ya no tiene indicación: está sobresuprimiendo la glándula."),ef:s=>mv(s,{ca:9.6,p:5.0,est:"mejor",lv:"warn"})},
  {t:"Dar furosemida y suero salino durante la sesión para forzar calciuria",pts:0,sig:"n2",fb:"En anuria no hay calciuria que forzar; la diálisis ya es el mejor depurador."}]},
 n2:{t:"Un mes después Ca 9.6, P 5.0, PTH 180 y fosfatasa alcalina 48 U/L. ¿Qué te preocupa del hueso?",op:[{t:"Nada: con PTH de 180 y Ca normal el hueso ya quedó bien controlado",pts:0,fb:"La PTH de 180 queda abajo de 2× el límite (130) y la FA baja apunta a recambio bajo."},
  {t:"Hay que reiniciar el calcitriol a dosis baja para proteger la masa ósea",pts:0,fb:"Es justo lo contrario: el análogo suprime más la PTH y empeora la adinamia."},
  {t:"Debe pedirse densitometría urgente para decidir si inicia bifosfonato",pts:1,fb:"La DXA informa, pero un antirresortivo en hueso adinámico empeora el problema."},
  {t:"PTH abajo de 2× el límite del ensayo con FA baja: hueso adinámico",pts:2,fb:D("Exacto: en diálisis la meta es 2 a 9 veces el límite del ensayo. Un hueso que no recambia no amortigua el calcio.","Consecuencia: hipercalcemia fácil, calcificación vascular y fracturas. El tratamiento es permitir que la PTH suba."),ef:s=>mv(s,{est:"vigilancia ósea",lv:"warn"})}]}},
 s=>D("Dos fuentes de calcio a la vez: análogo activo y quelante cálcico. Con PTH baja, quítalas.","Vigila calcio y fósforo cada 2–4 semanas al iniciar o subir un análogo de vitamina D."),
 "KDIGO 2017 ERC-EMO"),

caso("adin","Enfermedad ósea adinámica",
 "Hombre de 70 años, diabético, 5 años en DP. PTH 70 pg/mL, Ca 10.4, P 4.0, fosfatasa alcalina 38. Fractura de cadera con caída desde su altura.",
 {pth:70,ca:10.4,p:4.0,fa:38,alb:3.5,est:"fractura de cadera",lv:"bad",col:"#9aa3ad"},["pth","ca","p","fa","alb"],{
 n1:{t:"Toma carbonato de calcio y calcitriol desde hace años. ¿Qué explica este hueso?",op:[{t:"Hueso adinámico por sobresupresión: diabetes, calcio y análogo activo",pts:2,sig:"n2",fb:D("Correcto: diabetes, edad, carga de calcio, análogos de vitamina D y DP con baño de calcio alto son los factores clásicos.","El hueso no capta calcio: por eso hay hipercalcemia fácil y calcificación vascular."),ef:s=>mv(s,{est:"en revisión",lv:"warn"})},
  {t:"Hiperparatiroidismo secundario de larga evolución mal tratado",pts:0,sig:"n2",fb:"Con PTH de 70 y FA de 38 ocurre lo contrario: el recambio óseo está apagado."},
  {t:"Osteomalacia por deficiencia grave de vitamina D sin tratamiento",pts:1,sig:"n2",fb:"La osteomalacia suele cursar con FA alta y PTH alta; vale medir 25-OH D de todos modos."},
  {t:"Osteoporosis posmenopáusica clásica, que no depende de la función renal",pts:0,sig:"n2",fb:"Es un hombre de 70 años en diálisis: la causa predominante es la ósea de la ERC."}]},
 n2:{t:"¿Qué haces con el tratamiento?",op:[{t:"Iniciar ácido zoledrónico anual para prevenir la siguiente fractura",pts:0,sig:"n3",fb:"Un antirresortivo sobre un hueso que ya no recambia empeora la fragilidad."},
  {t:"Suspender el calcitriol y cambiar a un quelante de fósforo sin calcio",pts:2,sig:"n3",fb:D("Sí: dejar que la PTH suba hacia 2–9× el límite es el tratamiento del hueso adinámico.","Revalora PTH y fosfatasa alcalina cada 3 meses mientras se recupera el recambio."),ef:s=>mv(s,{pth:210,ca:9.3,fa:72,est:"recambio en recuperación",lv:"warn"})},
  {t:"Iniciar denosumab semestral porque no se acumula en la insuficiencia renal",pts:0,sig:"n3",fb:"Además de frenar más el recambio, en diálisis causa hipocalcemia grave con frecuencia."},
  {t:"Subir el calcitriol para mejorar la absorción intestinal de calcio",pts:0,sig:"n3",fb:"Suprime aún más la PTH: es exactamente el mecanismo que produjo el problema."}]},
 n3:{t:"La familia pregunta qué más se puede hacer por sus huesos. ¿Qué incluyes?",op:[{t:"Solo esperar a que la PTH suba y repetir la densitometría en dos años",pts:1,fb:"Es parte del plan, pero deja fuera caídas, acidosis y ejercicio."},
  {t:"Dar calcio de 1500 mg al día como suplemento para fortalecer el hueso",pts:0,fb:"Más calcio en hueso adinámico va a los vasos, no al esqueleto."},
  {t:"Solicitar biopsia ósea con tetraciclina antes de cualquier otra medida",pts:1,fb:"Confirma el diagnóstico, pero ya no es obligatoria y aquí el cuadro bioquímico basta para actuar."},
  {t:"Ejercicio con carga, prevención de caídas, 25-OH D y revisar la acidosis",pts:2,fb:D("Bien: lo que sostiene el hueso no es solo el fármaco. La acidosis crónica disuelve mineral y activa osteoclastos.","Revisa también fármacos que causan caídas, visión, hipotensión en la sesión y sarcopenia."),ef:s=>mv(s,{est:"plan integral",lv:"ok"})}]}},
 s=>D("Hueso adinámico: PTH baja, FA baja, hipercalcemia fácil y fracturas. El tratamiento es dejar de suprimir.","Factores de riesgo: diabetes, edad avanzada, carga de calcio, análogos de vitamina D, calcimiméticos en exceso, DP, nutrición pobre."),
 "KDIGO 2017 ERC-EMO; Comprehensive Clinical Nephrology, 7.ª ed."),

caso("calcif","Calcifilaxis",
 "Mujer de 61 años, obesa y diabética, 4 años en HD, con warfarina por fibrilación auricular. Placas violáceas muy dolorosas en muslos, con úlcera central y escara.",
 {pth:540,ca:10.3,p:6.4,alb:2.9,est:"dolor intenso, úlcera",lv:"bad",col:"#7a3a6a"},["ca","p","pth","alb","hb"],{
 n1:{t:"Hb 9.4. El dolor es desproporcionado y la lesión tiene livedo alrededor. ¿Qué piensas y qué haces?",op:[{t:"Calcifilaxis: suspende warfarina, calcio y vitamina D activa, y cuida la herida",pts:2,sig:"n2",fb:D("Correcto: la warfarina inhibe la proteína Gla de la matriz, que protege contra la calcificación.","Cambia a otro anticoagulante si realmente lo necesita; valora apixabán o suspender la anticoagulación si el riesgo embólico es bajo."),ef:s=>mv(s,{ca:9.4,est:"manejo de herida",lv:"warn"})},
  {t:"Vasculitis de vaso pequeño: inicia metilprednisolona en pulsos y ciclofosfamida",pts:0,sig:"n2",fb:"Los inmunosupresores aquí aumentan el riesgo de sepsis, que es la primera causa de muerte en calcifilaxis."},
  {t:"Celulitis necrosante: desbridamiento amplio inmediato y antibiótico de amplio espectro",pts:0,sig:"n2",fb:"El desbridamiento amplio sin control del proceso suele ampliar la úlcera; se desbrida solo lo necrótico e infectado."},
  {t:"Úlcera arterial diabética: estudia el eje vascular y programa revascularización",pts:1,sig:"n2",fb:"Hay que descartar isquemia, pero el dolor desproporcionado con livedo y la escara central orientan a calcifilaxis."}]},
 n2:{t:"¿Qué más incluyes en el tratamiento?",op:[{t:"Tiosulfato de sodio IV como tratamiento de eficacia ya demostrada",pts:1,sig:"n3",fb:D("Se usa mucho, pero ningún ensayo lo respalda (revisión del grupo ERC-EMO de la ERA, 2025).","Vigila náusea, acidosis metabólica y carga de sodio. La plataforma BEAT-Calci evalúa varios tratamientos a la vez.")},
  {t:"Dolor, nutrición, quelante sin calcio, calcimimético y más diálisis",pts:2,sig:"n3",fb:D("Sí: es un cuadro multimodal. El calcimimético baja PTH, Ca y P a la vez, y mejoró la calcifilaxis en análisis del EVOLVE.","Aumenta la frecuencia o la duración de la sesión y baja el calcio del baño a 2.5 mEq/L."),ef:s=>mv(s,{p:4.9,pth:280,est:"tratamiento multimodal",lv:"warn"})},
  {t:"Hexasodio fitato, que demostró cerrar las úlceras en el ensayo CALCIPHYX",pts:0,sig:"n3",fb:D("No lo demostró: en CALCIPHYX la herida y el dolor mejoraron igual que con placebo.","Sí hubo menos muertes (2/38 contra 7/33) y menos hospitalizaciones por calcifilaxis, pero fueron desenlaces secundarios. No está disponible en México.")},
  {t:"Oxígeno hiperbárico como única medida mientras cicatriza la lesión",pts:0,sig:"n3",fb:"Puede ayudar en casos seleccionados, pero como medida única no trata la causa."}]},
 n3:{t:"La paciente pregunta por el pronóstico. ¿Qué le dices?",op:[{t:"Con el tratamiento actual la mayoría cicatriza por completo en un mes",pts:0,fb:"Dar esa expectativa rompe la confianza cuando la evolución sea tórpida."},
  {t:"Depende solo de que el fósforo baje de 5.5 mg/dL en las próximas semanas",pts:0,fb:"El fósforo importa, pero el pronóstico no se reduce a una cifra de laboratorio."},
  {t:"Es grave: la mortalidad al año supera el 50 %, casi siempre por sepsis",pts:2,fb:D("Honestidad útil: la sepsis de la úlcera es la causa principal de muerte, por eso el cuidado de la herida y el dolor son centrales.","Suma cuidados paliativos desde temprano: el dolor suele requerir opioides y apoyo especializado."),ef:s=>mv(s,{est:"plan y paliativos",lv:"warn"})},
  {t:"El pronóstico mejora si se suspende la diálisis y se pasa a tratamiento conservador",pts:0,fb:"Suspender la diálisis no es una medida terapéutica para la calcifilaxis."}]}},
 s=>D("Calcifilaxis: dolor desproporcionado, livedo y escara. Quita warfarina, calcio y vitamina D activa; cuida herida y dolor.","Factores: obesidad, diabetes, mujer, warfarina, albúmina baja, hiperparatiroidismo, carga de calcio e inyecciones subcutáneas repetidas."),
 "KDIGO 2017 ERC-EMO; Sinha S y cols. EClinicalMedicine 2024;75:102784 (CALCIPHYX); Huish S y cols. Clin Kidney J 2025;18:sfaf338"),

caso("dpnut","Desnutrición en diálisis peritoneal",
 "Mujer de 68 años, 2 años en DP con 4 recambios de glucosa al 2.5 %. Perdió 6 kg en 6 meses. Albúmina 2.9, IMC 18.6, nPCR 0.72.",
 {alb:2.9,imc:18.6,npcr:0.72,k:3.4,bic:23,est:"anorexia, saciedad",lv:"bad",col:"#3cbf5a"},["alb","imc","npcr","k","bic"],{
 n1:{t:"Kt/V peritoneal semanal 1.8, sin peritonitis ni infección. ¿Cómo lo nombras y con qué lo mides?",op:[{t:"Desgaste proteico energético: SGA de 7 puntos o MIS más los criterios ISRNM",pts:2,sig:"n2",fb:D("Correcto: no basta la albúmina. Los criterios ISRNM piden 3 de 4 categorías: bioquímica, masa corporal, masa muscular e ingesta.","En DP la albúmina baja también por pérdida peritoneal de proteínas, de 5 a 15 g al día."),ef:s=>mv(s,{est:"en valoración",lv:"warn"})},
  {t:"Hipoalbuminemia aislada por pérdida peritoneal, sin valor nutricional alguno",pts:0,sig:"n2",fb:"La pérdida peritoneal contribuye, pero con 6 kg perdidos y nPCR de 0.72 hay desgaste real."},
  {t:"Caquexia tumoral: hay que buscar neoplasia oculta antes de intervenir la dieta",pts:0,sig:"n2",fb:"El tamizaje puede valer, pero no se pospone la intervención nutricional mientras tanto."},
  {t:"Sarcopenia de la edad: se corrige solamente con ejercicio de resistencia",pts:1,sig:"n2",fb:"El ejercicio es parte del tratamiento, pero sin proteína ni energía no reconstruye músculo."}]},
 n2:{t:"¿Qué le indicas de entrada?",op:[{t:"Dieta hiperproteica libre sin restricción de fósforo, potasio ni sodio",pts:1,sig:"n3",fb:"Aflojar restricciones es correcto, pero sin contar fósforo acabas con hiperfosfatemia difícil."},
  {t:"Proteína de 1.0 a 1.2 g/kg, energía de 25 a 35 kcal/kg y suplemento oral",pts:2,sig:"n3",fb:D("Bien: en diálisis la meta proteica es 1.0–1.2 g/kg/día. Cuenta las calorías que aporta la glucosa del líquido.","El suplemento oral es el primer escalón y se prueba al menos 3 meses antes de escalar."),ef:s=>mv(s,{npcr:1.0,alb:3.3,imc:19.4,est:"mejorando",lv:"warn"})},
  {t:"Nutrición parenteral intraperitoneal con aminoácidos desde el primer día",pts:0,sig:"n3",fb:"La bolsa de aminoácidos es una opción posterior, cuando lo oral falló."},
  {t:"Bajar la proteína a 0.8 g/kg para no empeorar la urea y el apetito",pts:0,sig:"n3",fb:"Restringir proteína aquí acelera la pérdida de masa magra."}]},
 n3:{t:"Tres meses después sigue con albúmina de 3.3 y poco apetito. ¿Qué más puedes ofrecer?",op:[{t:"Aumentar el número de recambios para mejorar el apetito por mejor depuración",pts:1,fb:"Si hay subdiálisis ayuda, pero con Kt/V de 1.8 más recambios dan más saciedad y más glucosa."},
  {t:"Iniciar acetato de megestrol como estimulante del apetito de forma indefinida",pts:0,fb:"Aumenta el riesgo de trombosis y de supresión suprarrenal; su lugar es muy limitado."},
  {t:"Revisar saciedad por el líquido, estreñimiento, dientes, ánimo y dinero",pts:2,fb:D("Sí: en DP el volumen intraabdominal da saciedad precoz. Prueba volúmenes menores diurnos o un régimen con cicladora nocturna.","Suma trabajo social y salud bucal: comer requiere dinero, dientes y ganas."),ef:s=>mv(s,{alb:3.7,est:"con apetito",lv:"ok"})},
  {t:"Cambiar a hemodiálisis de inmediato porque la DP causó la desnutrición",pts:0,fb:"Cambiar de terapia no corrige por sí solo el desgaste y tiene su propio costo."}]}},
 s=>D("Desgaste proteico energético: mídelo con SGA o MIS, no solo con albúmina. Primero comida y suplemento oral.","En DP cuenta las calorías de la glucosa del líquido, la pérdida de proteínas y la saciedad por el volumen."),
 "KDOQI nutrición 2020; Fouque D y cols. Kidney Int 2008;73:391-398"),

caso("kdieta","Hiperpotasemia y dieta",
 "Hombre de 59 años con ERC G4, TFG 22, diabético, con enalapril. K 6.0 mEq/L, HCO₃ 18, sin cambios en el electrocardiograma.",
 {k:6.0,bic:18,tfg:22,crea:2.9,alb:4.0,est:"asintomático",lv:"bad",col:"#2f7de1"},["k","bic","tfg","crea","alb"],{
 n1:{t:"Lo primero que escribe el interno es «dieta sin frutas ni verduras». ¿Qué corriges?",op:[{t:"Suspender el enalapril de inmediato, que es la causa más probable del potasio",pts:1,sig:"n2",fb:"El IECA protege riñón y corazón: primero se intenta conservarlo con las demás medidas."},
  {t:"Prohibir plátano, jitomate, papa, aguacate y cítricos de forma permanente",pts:0,sig:"n2",fb:"Esa lista empobrece la dieta, quita fibra y empeora el estreñimiento y el riesgo cardiovascular."},
  {t:"Iniciar diálisis por hiperpotasemia refractaria en enfermedad renal avanzada",pts:0,sig:"n2",fb:"Con K de 6.0 sin cambios eléctricos y sin tratar nada todavía, no hay indicación de diálisis."},
  {t:"Corregir la acidosis y revisar fármacos antes de restringir frutas y verduras",pts:2,sig:"n2",fb:D("Correcto: la acidosis saca potasio de la célula. KDOQI 2020 y KDIGO 2024 desaconsejan la restricción rígida.","Revisa también AINE, trimetoprim, heparina, betabloqueador no selectivo y estreñimiento."),ef:s=>mv(s,{bic:23,k:5.4,est:"con álcali",lv:"warn"})}]},
 n2:{t:"Con bicarbonato oral el HCO₃ sube a 23 y el K baja a 5.4. Quieres conservar el enalapril. ¿Qué añades?",op:[{t:"Resina de poliestireno sulfonato de calcio diaria por tiempo indefinido",pts:1,sig:"n3",fb:"Sirve en agudo, pero su uso crónico se asocia a intolerancia digestiva y a necrosis intestinal con sorbitol."},
  {t:"Añadir un ligante nuevo de potasio: patirómero o ciclosilicato de circonio",pts:2,sig:"n3",fb:D("Bien: permiten mantener el bloqueo del sistema renina-angiotensina, que es lo que protege al riñón.","El ciclosilicato aporta sodio (vigila el edema); el patirómero quela magnesio y se separa 3 horas de otros fármacos."),ef:s=>mv(s,{k:4.7,est:"estable",lv:"ok"})},
  {t:"Furosemida en dosis altas como único recurso para eliminar más potasio",pts:1,sig:"n3",fb:"Ayuda si hay volumen, pero sola no basta y puede empeorar la función renal."},
  {t:"Fludrocortisona para aumentar la secreción distal de potasio en el colector",pts:0,sig:"n3",fb:"Causa retención de sodio e hipertensión; su lugar es el hipoaldosteronismo seleccionado."}]},
 n3:{t:"Ahora quiere saber qué puede comer. ¿Qué le explicas?",op:[{t:"Solo arroz, pasta y pan blanco para mantener el potasio en rango seguro",pts:0,fb:"Una dieta así empeora el control glucémico, el estreñimiento y el riesgo cardiovascular."},
  {t:"Que no cambie nada porque el ligante ya resuelve todo el problema del potasio",pts:0,fb:"El ligante acompaña a la dieta y a la corrección de la acidosis, no las sustituye."},
  {t:"Un patrón con frutas, verduras y fibra, evitando los aditivos con potasio",pts:2,fb:D("Sí: el potasio de los aditivos se absorbe casi por completo, el de los vegetales no. La fibra también mejora la eliminación intestinal.","Técnicas útiles: remojar y hervir tubérculos, variar porciones en vez de prohibir grupos enteros."),ef:s=>mv(s,{est:"dieta sostenible",lv:"ok"})},
  {t:"Contar miligramos de potasio en cada alimento con una aplicación cada día",pts:1,fb:"Contar todo es poco sostenible: funciona mejor enseñar patrones y porciones."}]}},
 s=>D("Antes de prohibir comida: acidosis, fármacos, estreñimiento y ligantes. El bloqueo del eje renina-angiotensina vale la pena conservarlo.","Sodio <2.3 g/día, bicarbonato 22–26 mEq/L y un patrón rico en vegetales son parte del tratamiento del potasio, no su enemigo."),
 "KDOQI nutrición 2020; KDIGO 2024 ERC, Kidney Int 2024;105(4S)"),

caso("tx","Anemia después del trasplante",
 "Hombre de 44 años con trasplante renal hace 5 meses. Creatinina 1.6, TFG estimada 48. Hb 9.8, ferritina 60, TSAT 14 %. Toma tacrolimús, micofenolato y trimetoprim-sulfametoxazol.",
 {hb:9.8,fer:60,tsat:14,crea:1.6,tfg:48,est:"fatiga leve",lv:"warn",col:"#4fd18b"},["hb","fer","tsat","crea","tfg"],{
 n1:{t:"¿Cuál es la causa más probable y qué pides primero?",op:[{t:"Déficit de eritropoyetina del injerto: inicia darbepoetina esta semana",pts:0,sig:"n2",fb:"Con TFG de 48 el injerto produce EPO; además no se usa AEE sin corregir el hierro."},
  {t:"Microangiopatía trombótica por tacrolimús: pide frotis y haploglobina",pts:1,sig:"n2",fb:"Hay que tenerla en mente, pero el patrón de hierro aquí es claramente ferropénico."},
  {t:"Aplasia por parvovirus B19: solicita carga viral y valora inmunoglobulina",pts:1,sig:"n2",fb:"Es causa clásica postrasplante, pero cursa con reticulocitos muy bajos y hierro normal."},
  {t:"Ferropenia absoluta: pide sangre oculta en heces y repón el hierro",pts:2,sig:"n2",fb:D("Bien: ferritina 60 con TSAT 14 es ferropenia verdadera, muy frecuente tras el trasplante por sangrados y cirugía.","Sin diálisis se empieza por hierro oral, en ayuno y en días alternos, y se pasa a IV si no responde o no se tolera."),ef:s=>mv(s,{fer:160,tsat:26,hb:11,est:"mejor",lv:"ok"})}]},
 n2:{t:"A los dos meses: Hb 11.0, pero aparece leucopenia de 2600 y la Hb vuelve a caer a 10.2. ¿Qué revisas?",op:[{t:"Fármacos: micofenolato, valganciclovir y trimetoprim como causa medular",pts:2,fb:D("Correcto: la citopenia por fármacos es la causa más frecuente de anemia tardía del trasplante.","Revisa también el bloqueo del eje renina-angiotensina, que baja la Hb, y busca parvovirus si hay reticulocitopenia."),ef:s=>mv(s,{hb:11.3,est:"ajuste de fármacos",lv:"ok"})},
  {t:"Rechazo agudo del injerto: programa biopsia renal en las próximas 48 horas",pts:1,fb:"Con creatinina estable no hay datos de rechazo; la biopsia no es el primer paso."},
  {t:"Hemólisis autoinmunitaria: inicia prednisona en dosis altas desde hoy",pts:0,fb:"Sin datos de hemólisis, los esteroides solo añaden riesgo infeccioso."},
  {t:"Sobrecarga de hierro por el tratamiento: inicia quelación con deferasirox",pts:0,fb:"Con ferritina de 160 no hay nada que quelar."}]}},
 s=>D("Anemia postrasplante: hierro, fármacos (micofenolato, valganciclovir, trimetoprim), bloqueo del eje renina-angiotensina y parvovirus B19.","Si persiste con injerto funcional, trátala como anemia de la ERC, con las mismas metas de Hb."),
 "KDIGO 2026 anemia en ERC; KDIGO 2009 receptor de trasplante renal (en actualización)"),

caso("onco","Cáncer activo y AEE",
 "Mujer de 63 años en HD con adenocarcinoma de colon en quimioterapia paliativa. Hb 8.3, ferritina 240, TSAT 22 %. Pregunta si puede seguir con su eritropoyetina.",
 {hb:8.3,fer:240,tsat:22,alb:3.2,est:"en quimioterapia",lv:"warn",col:"#9b59d0"},["hb","fer","tsat","alb","aee"],{
 n1:{t:"Recibía epoetina 6000 UI por semana. ¿Qué haces con el AEE?",op:[{t:"Suspender todo AEE de forma definitiva por el antecedente de neoplasia",pts:1,sig:"n2",fb:"Es prudente, pero deja a la paciente dependiente de transfusiones sin discutirlo con ella."},
  {t:"Subir la epoetina a 12 000 UI y llevar la Hb arriba de 12 para mejorar la fatiga",pts:0,sig:"n2",fb:"Es justo lo que mostró daño en los ensayos oncológicos: más progresión y más mortalidad."},
  {t:"Decidir junto con oncología según el objetivo del tratamiento oncológico",pts:2,sig:"n2",fb:D("Correcto: en cáncer con intención curativa los AEE se evitan; en paliación pueden usarse para evitar transfusiones, con consentimiento informado.","La señal de daño es mayor progresión y mortalidad con metas de Hb altas; los HIF-PHI están contraindicados con cáncer activo."),ef:s=>mv(s,{aee:"6000 UI/sem",est:"decisión compartida",lv:"warn"})},
  {t:"Cambiar a roxadustat, que al ser oral evita el riesgo del AEE inyectado",pts:0,sig:"n2",fb:"Los HIF-PHI están contraindicados en cáncer activo: estabilizar el HIF favorece angiogénesis tumoral."}]},
 n2:{t:"Deciden continuar en paliación. ¿Qué metas y qué vigilancia pones?",op:[{t:"Meta fija de 11 a 12 g/dL con control mensual de biometría hemática",pts:1,fb:"Arriba de 11.5 con AEE no se persigue, y menos con cáncer activo."},
  {t:"Transfundir cada vez que la Hb baje de 9 g/dL, sin usar ya ningún AEE",pts:1,fb:"Es una opción si ella la prefiere, pero las transfusiones repetidas sobrecargan hierro y sensibilizan."},
  {t:"No vigilar nada más: la anemia ya no cambia el pronóstico en paliación",pts:0,fb:"La anemia sintomática afecta mucho la calidad de vida, que es el objetivo de la paliación."},
  {t:"La dosis mínima que evite las transfusiones y los síntomas de anemia",pts:2,fb:D("Sí: la meta es evitar la transfusión y los síntomas, no alcanzar una cifra.","Revisa hierro, sangrado digestivo y quimioterapia mielotóxica antes de subir la dosis."),ef:s=>mv(s,{hb:10.1,est:"estable",lv:"ok"})}]}},
 s=>D("Con cáncer activo: decisión compartida con oncología, dosis mínima, sin pasar de 11.5. HIF-PHI contraindicados.","El daño demostrado del AEE en oncología fue con metas de Hb altas y en intención curativa."),
 "KDIGO 2026 anemia en ERC"),

caso("g4","ERC G4: proteína, acidosis y cetoanálogos",
 "Hombre de 56 años, ERC G4 con TFG 24 por nefropatía diabética. Come 1.3 g/kg de proteína al día. HCO₃ 19, albúmina 4.1, IMC 27, K 5.0.",
 {tfg:24,bic:19,alb:4.1,imc:27,k:5.0,est:"asintomático",lv:"warn",col:"#2f7de1"},["tfg","bic","alb","imc","k"],{
 n1:{t:"¿Qué le indicas de proteína?",op:[{t:"Bajar a 0.6 a 0.8 g/kg al día por la diabetes, con vigilancia nutricional",pts:2,sig:"n2",fb:D("Correcto: KDOQI 2020 sugiere 0.6–0.8 g/kg/día en ERC con diabetes, y 0.55–0.60 sin diabetes.","La mitad debe ser de alto valor biológico, y siempre con energía suficiente: 25–35 kcal/kg/día."),ef:s=>mv(s,{est:"dieta ajustada",lv:"warn"})},
  {t:"Mantener 1.3 g/kg porque la restricción siempre causa desnutrición",pts:0,sig:"n2",fb:"Con vigilancia la restricción es segura y mejora síntomas urémicos y acidosis."},
  {t:"Bajar a 0.28 g/kg con cetoanálogos desde hoy, que es lo más renoprotector",pts:1,sig:"n2",fb:"Esa opción existe, pero exige seguimiento estrecho y mucho apego; no es el primer paso."},
  {t:"Dejar la proteína libre y controlar solo el fósforo y el potasio de la dieta",pts:0,sig:"n2",fb:"La carga proteica arrastra fósforo, ácido y urea: no se separan así."}]},
 n2:{t:"¿Y con el bicarbonato de 19 mEq/L?",op:[{t:"No tratarlo: la acidosis leve no tiene consecuencias clínicas relevantes",pts:1,sig:"n3",fb:D("La frase es falsa, pero no tratar un HCO₃ de 19 es defendible: KDIGO 2024 pone el ejemplo para tratar en menos de 18.","Aquí pesa que come 1.3 g/kg de proteína, con K de 5.0: bajar la carga ácida y dar álcali ayuda a las dos cosas.")},
  {t:"Dar bicarbonato de sodio oral y llevarlo a un rango de 22 a 26 mEq/L",pts:2,sig:"n3",fb:D("Sí: la acidosis acelera el catabolismo muscular, la pérdida ósea y la progresión, y aquí además sube el potasio.","650 mg dos o tres veces al día y titula. KDOQI 2020 busca 24–26; KDIGO 2024 subió el listón para tratar (ejemplo: &lt;18). Vigila sodio, volumen y TA."),ef:s=>mv(s,{bic:24,k:4.6,est:"con álcali",lv:"ok"})},
  {t:"Dar citrato de potasio, que corrige la acidosis sin aportar sodio",pts:0,sig:"n3",fb:"El citrato aumenta la absorción de aluminio y aquí además aporta potasio, que ya está en 5.0."},
  {t:"Aumentar frutas y verduras como única fuente de álcali de la dieta",pts:1,sig:"n3",fb:"Los vegetales aportan álcali y es buena medida, pero con HCO₃ de 19 suele hacer falta la sal."}]},
 n3:{t:"Un año después la TFG es de 16 y pregunta cuándo se dializa. ¿Qué respondes?",op:[{t:"Cuando la TFG baje de 15 mL/min, que es el límite del estadio 5",pts:0,fb:"Empezar solo por la cifra no mejoró desenlaces; IDEAL mostró que esperar con vigilancia es seguro."},
  {t:"Cuando la creatinina pase de 8 mg/dL en dos mediciones seguidas",pts:0,fb:"La creatinina depende de la masa muscular: un desnutrido llega tarde a esa cifra."},
  {t:"Después de iniciar diálisis peritoneal de urgencia si aparece cualquier edema",pts:0,fb:"El edema se trata primero con diurético y sal; no indica diálisis por sí solo."},
  {t:"Por síntomas urémicos y control, no por una cifra fija de filtrado glomerular",pts:2,fb:D("Correcto: la decisión es por síntomas, nutrición, volumen, potasio y ácido-base, no por el número.","Es momento de educar sobre modalidades, crear el acceso y valorar trasplante anticipado."),ef:s=>mv(s,{est:"plan y acceso",lv:"ok"})}]}},
 s=>D("ERC G4: proteína ajustada con vigilancia, energía suficiente, álcali según el caso y decisión de diálisis por síntomas.","Ley anterior: KDIGO 2012 mandaba álcali para todos con HCO₃ &lt;22; KDIGO 2024 pone el ejemplo en &lt;18 y pide no pasarse del límite alto. KDOQI 2020 sigue en 24–26. Educa temprano sobre modalidades, acceso y trasplante anticipado."),
 "KDOQI nutrición 2020; KDIGO 2024 ERC"),

caso("osteo","Osteoporosis en ERC G4",
 "Mujer de 72 años con ERC G4, TFG 26, sin diálisis. Fractura vertebral por compresión. T-score de cadera −2.8. PTH 190, Ca 9.0, P 4.2, 25-OH D 14, fosfatasa alcalina 95.",
 {tfg:26,pth:190,ca:9.0,p:4.2,vd:14,fa:95,est:"dolor lumbar",lv:"warn",col:"#f5d33a"},["tfg","pth","ca","vd","fa"],{
 n1:{t:"¿Qué haces antes de iniciar cualquier antirresortivo?",op:[{t:"Repón 25-OH vitamina D y revisa PTH, fosfatasa alcalina y aluminio",pts:2,sig:"n2",fb:D("Correcto: tratar osteoporosis sobre una osteodistrofia no caracterizada puede empeorarla.","KDIGO 2017 (1B): la densitometría sí predice fractura en ERC G3a–G5D; hazla si el resultado va a cambiar la conducta."),ef:s=>mv(s,{vd:32,pth:150,est:"vitamina D repuesta",lv:"ok"})},
  {t:"Iniciar denosumab semestral, que no requiere ajuste por filtrado glomerular",pts:0,sig:"n2",fb:"Con 25-OH D de 14 el riesgo de hipocalcemia grave es alto; primero se repone."},
  {t:"Solicitar biopsia ósea con doble marcado de tetraciclina antes de tratar",pts:1,sig:"n2",fb:"Útil en dudas, pero ya no es obligatoria: KDIGO 2017 quitó ese requisito."},
  {t:"No tratar: en ERC la densitometría no sirve y los fármacos están contraindicados",pts:0,sig:"n2",fb:"Eso era la ley anterior; desde 2017 la DXA sí se usa y los antirresortivos tienen lugar."}]},
 n2:{t:"Con 25-OH D en 32 y PTH en 150, ¿qué antirresortivo eliges?",op:[{t:"Denosumab, vigilando calcio a los 7 y 14 días con calcio y vitamina D",pts:2,sig:"n3",fb:D("También válido: no se acumula, pero el riesgo de hipocalcemia sube con el estadio de ERC.","En diálisis la hipocalcemia tratada en urgencias llegó al 3 % contra 0 % con bifosfonato oral (Ann Intern Med 2025)."),ef:s=>mv(s,{ca:8.4,est:"en vigilancia",lv:"warn"})},
  {t:"Bifosfonato: con TFG de 26 va fuera de ficha, valora el caso",pts:2,sig:"n3",fb:D("Razonable: con fractura vertebral y T-score de −2.8 el beneficio probablemente supera al riesgo.","Con TFG ≥30 se usan igual que en población general; abajo de 30 no hay ensayos, así que se decide individualmente."),ef:s=>mv(s,{est:"en tratamiento",lv:"ok"})},
  {t:"Teriparatida mensual porque estimula la formación de hueso nuevo",pts:1,sig:"n3",fb:"La teriparatida es diaria, no mensual, y su papel en ERC avanzada está poco estudiado."},
  {t:"Solo calcio de 1500 mg al día y ejercicio, sin ningún fármaco antirresortivo",pts:0,sig:"n3",fb:"Con fractura vertebral ya establecida eso deja a la paciente sin tratamiento."}]},
 n3:{t:"Elige denosumab. Dos años después quiere suspenderlo. ¿Qué le adviertes?",op:[{t:"No pasa nada: el efecto del denosumab persiste varios años tras la última dosis",pts:0,fb:"No persiste: a diferencia del bifosfonato, no se fija al hueso y su efecto desaparece."},
  {t:"Debe suspenderse de golpe y repetir densitometría en dos años para decidir",pts:0,fb:"Esperar dos años es justo el periodo de mayor riesgo de fractura vertebral múltiple."},
  {t:"Al suspenderlo hay pérdida rápida de hueso y fracturas vertebrales múltiples",pts:2,fb:D("Exacto: el efecto rebote exige relevo con un bifosfonato al terminar, nunca suspender y ya.","Programa el relevo antes de la fecha de la siguiente dosis, no meses después."),ef:s=>mv(s,{est:"relevo programado",lv:"ok"})},
  {t:"Hay que cambiar a calcio y vitamina D en dosis altas durante seis meses",pts:1,fb:"Calcio y vitamina D acompañan, pero no evitan el rebote: hace falta un antirresortivo."}]}},
 s=>D("En ERC: caracteriza el hueso, repón 25-OH D y después trata la osteoporosis. Denosumab exige vigilar calcio y relevo al suspender.","Ley anterior: antes de 2017 se pedía biopsia ósea antes de los antirresortivos y no se usaba la densitometría en ERC avanzada."),
 "KDIGO 2017 ERC-EMO; Bird ST y cols. Ann Intern Med 2025;178:29-38"),

caso("mezcla","Consulta de ERC-EMO y anemia a la vez",
 "Hombre de 48 años, 2 años en HD. Hb 9.2 con darbepoetina 40 µg/semana, ferritina 180, TSAT 19 %, P 6.0, Ca 8.4, PTH 780, albúmina 3.6, HCO₃ 20, K 5.8.",
 {hb:9.2,fer:180,tsat:19,p:6.0,ca:8.4,pth:780,alb:3.6,bic:20,k:5.8,est:"consulta mensual",lv:"warn",col:"#e0393e"},["hb","tsat","p","pth","k"],{
 n1:{t:"Tienes diez minutos y cinco problemas. ¿Cuál atiendes primero?",op:[{t:"Hierro: la TSAT de 19 es lo que frena la respuesta al AEE",pts:2,sig:"n2",fb:D("Bien: ferritina ≤500 con TSAT ≤30 en HD cumple el umbral de inicio, y el hierro desbloquea todo lo demás.","Además la PTH de 780 también contribuye a la hiporrespuesta: queda en la lista."),ef:s=>mv(s,{tsat:28,fer:420,hb:10.3,est:"hierro repuesto",lv:"warn"})},
  {t:"Subir la darbepoetina a 60 µg por semana para alcanzar la meta de Hb",pts:0,sig:"n2",fb:"Subir el AEE con TSAT de 19 es tratar el síntoma y gastar dosis sin ganancia."},
  {t:"Iniciar cinacalcet por la PTH de 780, que es más de 9 veces el límite",pts:1,sig:"n2",fb:"La PTH importa, pero con Ca de 8.4 el calcimimético puede provocar hipocalcemia; primero hierro y fósforo."},
  {t:"Transfundir un paquete globular para subir la hemoglobina rápidamente",pts:0,sig:"n2",fb:"Sin síntomas graves no se transfunde: sensibiliza y no corrige la causa."}]},
 n2:{t:"Un mes después: Hb 10.3, TSAT 28, P 6.0, PTH 760, Ca 8.5, HCO₃ 20, K 5.8. ¿Qué sigue?",op:[{t:"Iniciar calcitriol en dosis alta para bajar la PTH de forma más rápida",pts:0,sig:"n3",fb:"Con P de 6.0 el calcitriol sube más el fósforo: sería empeorar lo que ya está mal."},
  {t:"Fósforo y bicarbonato: quelante con cada alimento y álcali por vía oral",pts:2,sig:"n3",fb:D("Correcto: bajar el fósforo también baja la PTH, y corregir la acidosis mejora músculo, hueso y potasio.","Revisa que el quelante se tome con el alimento y no después, y busca aditivos en la dieta."),ef:s=>mv(s,{p:4.8,bic:23,k:5.1,pth:600,est:"mejor control",lv:"ok"})},
  {t:"Restringir la proteína a 0.8 g/kg al día para controlar fósforo y potasio",pts:0,sig:"n3",fb:"En HD eso produce desgaste proteico energético, que pesa más en la mortalidad."},
  {t:"Pedir radiografías de manos y pelvis para buscar resorción subperióstica",pts:1,sig:"n3",fb:"La imagen documenta, pero no cambia la conducta que ya está indicada."}]},
 n3:{t:"Con P en 4.8 y HCO₃ en 23, la PTH sigue en 600. Ca 8.9. ¿Qué haces?",op:[{t:"Añadir cinacalcet hasta llevar la PTH abajo de 150 pg/mL como meta",pts:0,fb:"Esa meta sobresuprime la glándula y lleva a enfermedad ósea adinámica."},
  {t:"Añadir paricalcitol para llevar la PTH al rango normal del laboratorio",pts:0,fb:"El rango normal no es la meta en diálisis: con PTH normal el hueso urémico no recambia."},
  {t:"Está dentro de la meta de 2 a 9 veces el límite: vigila sin añadir nada",pts:2,fb:D("Exacto: con límite de 65 pg/mL, la meta es 130 a 585; 600 está prácticamente dentro y la tendencia es a la baja.","KDIGO 2017 trata la PTH que sube de forma progresiva o persistente, no un valor aislado."),ef:s=>mv(s,{est:"en meta",lv:"ok"})},
  {t:"Referir a paratiroidectomía porque lleva dos años con la PTH elevada",pts:0,fb:"La cirugía es para el refractario con hipercalcemia, hiperfosfatemia o complicaciones."}]}},
 s=>D("Orden práctico en la consulta: hierro, fósforo, acidosis y después PTH. Casi siempre un paso arregla varios.","No persigas cifras normales de PTH en diálisis: la meta es 2 a 9 veces el límite superior del ensayo."),
 "KDIGO 2026 anemia; KDIGO 2017 ERC-EMO; KDOQI nutrición 2020")
];
CR.CASOS=CASOS;

/* ---------- Láminas animadas ---------- */
const rinon=(x,X,Y,c)=>pRinon(x,X+8,Y+10,.8,c||"#b8505a");
const medula=(x,X,Y)=>{pB(x,X,Y,34,22,"#e8e0c8",TPAL.ink);for(let i=0;i<6;i++){x.fillStyle="#c05050";x.fillRect(X+3+(i%3)*11,Y+4+(i/3|0)*9,5,5)}};
const TXC2="#a8c4dc";
/* médula ósea en corte: trabéculas y eritroblastos; n = cuántos están activos */
function medulaP(x,X,Y,n){pPanel(x,X,Y,40,30,"#e8dcc0");pR(x,X+3,Y+3,34,24,"#c86a6a");for(let i=0;i<5;i++)pR(x,X+3+i*8,Y+3,2,24,"#e8dcc0");for(let i=0;i<6;i++){const ax=X+8+(i%3)*12,ay=Y+9+Math.floor(i/3)*12;if(i<n)pAct(x,"eblasto","",ax,ay);else pC(x,ax,ay,2,"#8a5a5a")}}
/* PHD: enzima con O2 (tijera) */
function phd(x,X,Y,on){pC(x,X,Y,7,PXO);pC(x,X,Y,6,on?"#3cbf5a":"#4a5a4a");pR(x,X-1,Y-6,3,7,on?"#1c1f2b":"#2a3a2a");pTxt(x,"PHD",X,Y+8,on?TPAL.ok:TPAL.dim,5,{al:"c"})}
/* núcleo celular grande con el gen */
function nucleoP(x,X,Y,W,H,on){pO(x,X+W/2,Y+H/2,W/2+1,H/2+1,PXO);pO(x,X+W/2,Y+H/2,W/2,H/2,"#6a4a9a");pO(x,X+W/2-2,Y+H/2-2,W/2-4,H/2-4,"#7a5aaa");pAct(x,"gen",on?"on":"",X+W/2,Y+H/2)}
const LAM_EPO={t:"Eritropoyesis: EPO y HIF",pasos:[
 {t:"El riñón mide el oxígeno con los fibroblastos del intersticio peritubular. Si baja, producen eritropoyetina y la médula fabrica eritrocitos.",
  dib:(x,f)=>{pFondo(x);ttl(x,"EL SENSOR DE OXÍGENO");pRinon(x,22,46,1.1);pAro(x,22,46,8,"#ffea33");
   pPanel(x,40,14,40,30,"#f4dcd4");pVasoH(x,42,16,36,10,f);pCelula(x,60,36,6,"#e8b8a0");pTxt(x,"fibroblasto",60,46,TPAL.txt,5,{al:"c"});pL(x,30,40,40,30,"#ffea33");
   for(let i=0;i<3;i++){const p=((f*2+i*20)%60)/60;pAct(x,"epo","",44+p*62,60+Math.sin(p*6)*3)}pTxt(x,"EPO",74,66,TPAL.ok,8,{al:"c"});
   medulaP(x,114,40,6);pTxt(x,"médula",134,72,TPAL.txt,5,{al:"c"});for(let i=0;i<3;i++){const p=((f+i*10)%30)/30;pAct(x,"eri","",120+p*30,26)}pTxt(x,"O2 ↓",22,70,TPAL.amar,8,{al:"c"});pRot(x,"O2 baja → EPO → eritrocitos")}},
 {t:"En la ERC esas células se vuelven miofibroblastos y dejan de producir eritropoyetina. Por eso la anemia aparece desde el estadio 3 y empeora al avanzar.",
  dib:(x,f)=>{pFondo(x);ttl(x,"ERC: SE APAGA LA FÁBRICA");pRinon(x,22,46,1.1,"#7a6a6a");for(let i=0;i<3;i++)pAct(x,"fibro","",22,38+i*8);
   pAct(x,"epo","",70,56);pTxt(x,"poca EPO",70,66,TPAL.dim,5,{al:"c"});pL(x,60,48,80,62,TPAL.bad);
   medulaP(x,114,40,2);pTxt(x,"médula",134,72,TPAL.txt,5,{al:"c"});pAct(x,"eri","",134,26);
   pChip(x,"miofibroblastos",46,16,64,true,TPAL.warn);pChip(x,"eritrocito vive menos",4,74,90,((f>>4)%2)===0,TPAL.bad);pRot(x,"anemia desde G3")}},
 {t:"Con oxígeno normal, las prolil-hidroxilasas marcan al HIF-α para destruirlo. En hipoxia dejan de hacerlo: el HIF entra al núcleo y enciende el gen de la EPO.",
  dib:(x,f)=>{pFondo(x);ttl(x,"LA VÍA DEL HIF");pR(x,79,11,2,75,"#2a3a5a");
   pTxt(x,"O2 normal",40,13,TPAL.txt,8,{al:"c"});phd(x,18,34,true);pAct(x,"ion","",18,24);pAct(x,"hif","",40,34,2);pA(x,26,34,32,34,TPAL.ok);
   pPanel(x,54,52,20,18,"#5a5a6a");pR(x,57,49,14,3,"#7a7a8a");for(let i=0;i<3;i++)pR(x,58+i*4,56,2,10,"#3a3a4a");pTxt(x,"proteasoma",40,74,TXC2,5,{al:"c"});
   const p=(f%30)/30;pAct(x,"hif","",44+p*18,42+p*14);pTxt(x,"HIF-α se destruye",40,60,TPAL.dim,5,{al:"r"});
   pTxt(x,"hipoxia",120,13,TPAL.amar,8,{al:"c"});phd(x,96,30,false);pL(x,90,24,102,36,TPAL.bad);for(let i=0;i<3;i++)pAct(x,"hif","",112+i*8,30-((f+i*4)%8>4?1:0));
   nucleoP(x,98,44,44,28,true);pAct(x,"arnm","",146,50);pAct(x,"epo","",150,64);pTxt(x,"gen EPO",120,74,TPAL.ok,5,{al:"c"});pRot(x,"los HIF-PHI imitan la hipoxia")}},
 {t:"Los HIF-PHI bloquean esa enzima: suben la EPO endógena, bajan la hepcidina y movilizan hierro. Son orales, pero no son de primera línea.",
  dib:(x,f)=>{pFondo(x);ttl(x,"QUÉ HACE UN HIF-PHI");phd(x,22,34,false);pAct(x,"hifphi","",22,24,2);pTxt(x,"oral",22,52,TPAL.amar,5,{al:"c"});pFlecha(x,36,34,50,34,TPAL.txt);
   const R=[["epo","EPO ↑",TPAL.ok],["hepc","hepcidina ↓",TPAL.ok],["ferro","hierro ↑",TPAL.ok]];R.forEach(([a,t,c],i)=>{const Y=18+i*16,on=((f>>3)%3)===i;pPanel(x,54,Y-6,100,14,on?"#22406a":"#16283f");pAct(x,a,"",64,Y);pTxt(x,t,76,Y-3,c,8)});
   pChip(x,"trombosis",4,64,46,true,TPAL.bad);pChip(x,"cáncer activo",54,64,58,true,TPAL.bad);pChip(x,"CV",116,64,24,true,TPAL.bad);pRot(x,"no es de primera línea")}}]};
const LAM_FE={t:"Hepcidina y el hierro",pasos:[
 {t:"La hepcidina es la llave del hierro: la fabrica el hígado y cierra la ferroportina, la única puerta de salida del hierro del enterocito y del macrófago.",
  dib:(x,f)=>{pFondo(x);ttl(x,"LA LLAVE DEL HIERRO");pAct(x,"hepato","",22,36,2);pTxt(x,"hígado",22,58,TPAL.txt,5,{al:"c"});
   for(let i=0;i<3;i++){const p=((f*2+i*20)%60)/60;pAct(x,"hepc","",42+p*60,30)}pTxt(x,"hepcidina",72,20,TPAL.warn,5,{al:"c"});
   pPanel(x,108,18,40,48,"#e8b896");for(let i=0;i<4;i++)pR(x,111+(i%2)*16,22+Math.floor(i/2)*16,12,12,"#f0c8a8");for(let i=0;i<5;i++)pAct(x,"ion","fe",116+(i*7)%24,28+(i*9)%24);
   pAct(x,"ferro","",128,68);pTxt(x,"ferroportina",128,78,TPAL.txt,5,{al:"c"});pTxt(x,"enterocito",128,12,TPAL.txt,5,{al:"c"});pRot(x,"hepcidina cierra la puerta")}},
 {t:"Inflamación: la interleucina 6 sube la hepcidina. El hierro queda atrapado en el macrófago. Resultado: ferritina alta con saturación de transferrina baja.",
  dib:(x,f)=>{pFondo(x);ttl(x,"HIERRO SECUESTRADO");pAct(x,"macro","",30,40,2);for(let i=0;i<5;i++)pAct(x,"ion","fe",20+(i*9)%26,34+(i*7)%14);
   pAct(x,"tnf","",70,22);pTxt(x,"IL-6",80,20,TPAL.bad,8);pAct(x,"hepc","",66,46);pAct(x,"hepc","",74,50);pAct(x,"ferro","",56,46);pL(x,52,40,60,52,TPAL.bad);
   pDato(x,94,26,62,"ferritina","ALTA",TPAL.warn);pDato(x,94,52,62,"TSAT","BAJA",TPAL.bad);pRot(x,"hay hierro, pero encerrado")}},
 {t:"Por eso en hemodiálisis el hierro oral casi no sirve: la hepcidina alta cierra la puerta del intestino. El IV entra directo al macrófago y a la transferrina.",
  dib:(x,f)=>{pFondo(x);ttl(x,"ORAL vs INTRAVENOSO");const p=(f%40)/40;
   pTxt(x,"VO",4,16,TPAL.amar,8);pTuboH(x,20,14,90,20,{grosor:6});pAct(x,"ferro","",112,24);pL(x,106,18,118,30,TPAL.bad);for(let i=0;i<4;i++)pAct(x,"ion","fe",24+((p*80+i*20)%80),24);pTxt(x,"3-5 %",140,20,TPAL.bad,8,{al:"c"});
   pTxt(x,"IV",4,48,TPAL.ok,8);pBolsa(x,22,40,"#c0783a",.8);pPoli(x,[[28,62],[28,66],[96,66]],"#9aa3ad");for(let i=0;i<3;i++)pAct(x,"ion","fe",30+((p*66+i*22)%66),66);pAct(x,"macro","",112,60);pTxt(x,"100 %",140,56,TPAL.ok,8,{al:"c"});
   pRot(x,"HD: hierro IV proactivo")}},
 {t:"Ferritina y TSAT se leen juntas. Ferritina baja: faltan depósitos. TSAT baja con ferritina alta: hay hierro, pero está encerrado.",
  dib:(x,f)=>{pFondo(x);ttl(x,"CÓMO SE LEEN JUNTAS");const G=pGraf(x,2,12,104,74,{ylab:"TSAT",xlab:"ferritina",izq:6,abajo:8});
   const Q=[[0,0,"absoluta",TPAL.bad],[1,0,"inflamación",TPAL.warn],[0,1,"normal",TPAL.ok],[1,1,"sobrecarga",TPAL.morado]];const mx=(G.L+G.R)/2,my=(G.T+G.B)/2;
   pDash(x,mx,G.T,mx,G.B,"#5a7a98");pDash(x,G.L,my,G.R,my,"#5a7a98");const k=(f>>4)%4;
   Q.forEach(([a,b,t,c],i)=>{const X=a?mx+(G.R-mx)/2:G.L+(mx-G.L)/2,Y=b?G.T+(my-G.T)/2:my+(G.B-my)/2;pTxt(x,t,X,Y-6,i===k?c:TPAL.dim,5,{al:"c"});if(i===k)pBola(x,X,Y+4,3,c)});
   const L=[["Fer↓ TSAT↓","repón"],["Fer↑ TSAT↓","trata el foco"],["Fer↑ TSAT↑","suspende"],["techo","700 / 40 %"]];L.forEach(([a,b],i)=>{pTxt(x,a,110,14+i*18,TPAL.txt,5);pTxt(x,b,110,22+i*18,i===3?TPAL.warn:TPAL.ok,5)});pRot(x,"siempre las dos juntas")}}]};
const LAM_MO1=[
 {t:"El primer cambio de la ERC no es el fósforo: es el Klotho que baja y el FGF23 que sube, años antes de que el fósforo salga del rango.",
  dib:(x,f)=>{pFondo(x);ttl(x,"QUIÉN SE MUEVE PRIMERO");const G=pGraf(x,2,12,156,74,{xlab:"G1 → G5",izq:6,abajo:8});
   const S=[["Klotho",t=>1-t*.8,"#5ac46a",.2],["FGF23",t=>.1+Math.max(0,t-.15)*1.05,"#c070e0",.3],["PTH",t=>.1+Math.max(0,t-.45)*1.4,TPAL.warn,.6],["fósforo",t=>.1+Math.max(0,t-.7)*2.4,TPAL.bad,.85]];
   const ph=((f%60)/60);S.forEach(([n,fn,c,lx])=>{const P=[];for(let i=0;i<=40;i++)P.push([G.X(i/40),G.Y(tCl(fn(i/40),0,1))]);pPoli(x,P,PXO,3);pPoli(x,P,c,1);const e=P[Math.round(ph*40)];pBola(x,e[0],e[1],2,c);
    pEti(x,n,G.X(lx),G.Y(tCl(fn(lx),0,1))-12,c,"#1c2a44",{al:"c"})});pRot(x,"Klotho y FGF23, años antes")}},
 {t:"El FGF23 viene del osteocito. Necesita Klotho como correceptor en el riñón. Allí hace dos cosas: echa fósforo por la orina y apaga la 1-alfa-hidroxilasa.",
  dib:(x,f)=>{pFondo(x);ttl(x,"QUÉ HACE EL FGF23");pAct(x,"osteo","",20,32,2);pTxt(x,"osteocito",20,48,TPAL.txt,5,{al:"c"});
   for(let i=0;i<3;i++){const p=((f*2+i*20)%60)/60;pAct(x,"fgf23","",40+p*44,30)}pRinon(x,104,36,.9);pAct(x,"klotho","",120,30);pTxt(x,"+Klotho",134,18,TPAL.ok,5,{al:"c"});
   pOrina(x,140,56,"#f2d24a",.6);for(let i=0;i<2;i++)pAct(x,"ion","p",146,60+i*8);pTxt(x,"1) fosfaturia",4,60,TPAL.txt,8);pAct(x,"calcitriol","",88,72);pL(x,80,66,96,78,TPAL.bad);pTxt(x,"2) calcitriol ↓",4,72,TPAL.txt,8);pRot(x,"sin Klotho no funciona")}},
 {t:"Menos calcitriol significa menos calcio absorbido y menos freno sobre la paratiroides. La PTH sube: es hiperparatiroidismo secundario.",
  dib:(x,f)=>{pFondo(x);ttl(x,"EL CÍRCULO");const N=[["fgf23","FGF23 ↑"],["calcitriol","calcitriol ↓"],["ion","Ca ↓","ca"],["pth","PTH ↑"],["ion","P ↑","p"],["osteo","hueso"]];
   const cx0=80,cy0=48,k=(f>>3)%6;N.forEach((n,i)=>{const a=-Math.PI/2+i*Math.PI/3,X=cx0+Math.cos(a)*56,Y=cy0+Math.sin(a)*26,b=-Math.PI/2+(i+1)*Math.PI/3;
    pA(x,cx0+Math.cos(a+.35)*46,cy0+Math.sin(a+.35)*22,cx0+Math.cos(b-.35)*46,cy0+Math.sin(b-.35)*22,"#5a7a98");
    pPanel(x,X-24,Y-8,48,16,i===k?"#22406a":"#16283f");pAct(x,n[0],n[2]||"",X-16,Y);pTxt(x,n[1],X-8,Y-4,i===k?TPAL.amar:TPAL.txt,5)});pRot(x,"córtalo en varios puntos")}}];
const LAMINAS=[
LAM_EPO,

LAM_FE,

{t:"FGF23, Klotho, PTH y vitamina D",pasos:[
 ...LAM_MO1,
 {t:"El FGF23 alto se asocia a hipertrofia del ventrículo izquierdo y mortalidad. Hoy no es una meta terapéutica: no hay tratamiento que mejore desenlaces bajándolo.",
  dib:(x,f)=>{ttl(x,"FGF23 Y CORAZÓN");const b=((f>>3)%2);pAct(x,"fgf23","",22,30,2);for(let i=0;i<3;i++){const p=((f*2+i*16)%48)/48;pAct(x,"fgf23","",34+p*30,36)}
   pO(x,92,44,22+b,24+b,PXO);pO(x,92,44,21+b,23+b,"#a02a3a");pO(x,94,46,10,13,"#5a1a24");pO(x,94,46,7,10,"#e07080");pTxt(x,"VI",94,42,PXO,8,{al:"c",ol:false});pEti(x,"pared gruesa",92,74,TPAL.bad,"#3a1a24",{al:"c"});
   pChip(x,"asociación",120,14,38,true,TPAL.warn);pChip(x,"no es meta",120,30,38,true,TPAL.dim);pTxt(x,"no hay",139,48,"#a8c4dc",5,{al:"c"});pTxt(x,"fármaco",139,56,"#a8c4dc",5,{al:"c"});pTxt(x,"que sirva",139,64,"#a8c4dc",5,{al:"c"});pRot(x,"mide P, Ca y PTH, no FGF23")}},
 {t:"En la práctica: mide fósforo, calcio y PTH juntos y en el tiempo. KDIGO 2017 decide por tendencias, no por un valor aislado.",
  dib:(x,f)=>{ttl(x,"LOS TRES JUNTOS");
   lista(x,f,[["Fosforo","bajalo hacia lo normal"],["Calcio","evita la hipercalcemia"],["PTH en dialisis","2-9x el limite del ensayo"],["Decide","por tendencia, no por un dato"],["Primero","dieta, quelante y dialisis"]])}}]},

{t:"Calcificación vascular",pasos:[
 {t:"No es un depósito pasivo de calcio: la célula de músculo liso del vaso cambia de oficio y se comporta como osteoblasto.",
  dib:(x,f)=>{ttl(x,"LA CÉLULA CAMBIA DE OFICIO");pR(x,0,14,160,40,"#c86a7a");pR(x,0,14,160,4,"#e898ac");pR(x,0,50,160,4,"#9a4058");pTxt(x,"pared arterial (media)",80,20,"#ffffff",5,{al:"c"});
   const t=(f/14|0)%3;for(let i=0;i<5;i++){const X=16+i*30;if(i<=t+1&&i>=1&&t>0){pO(x,X,38,9,4,PXO);pO(x,X,38,8,3,i<=t?"#f0f0f8":"#e8b0c0");if(i<=t)for(let k=0;k<3;k++)pR(x,X-5+k*4,36,2,2,"#c8c8d8")}else{pO(x,X,38,9,3,PXO);pO(x,X,38,8,2,"#e07890");pR(x,X-1,38,3,1,"#4a2a7a")}}
   pAct(x,"ion","p",20+((f*2)%120),62,2);pTxt(x,"P alto dispara",40,58,TPAL.bad,5);pChip(x,["músculo liso","transición","osteoblasto"][t],100,58,56,true,t===2?TPAL.bad:TPAL.warn);
   pTxt(x,"RUNX2, osteocalcina, FA",80,74,"#a8c4dc",5,{al:"c"});pRot(x,"no es depósito pasivo")}},
 {t:"Hay inhibidores naturales: fetuína A, pirofosfato, proteína Gla de la matriz. La warfarina bloquea esta última, y por eso se asocia a calcifilaxis.",
  dib:(x,f)=>{ttl(x,"LOS FRENOS NATURALES");
   lista(x,f,[["Fetuina A","baja en inflamacion y desnutricion"],["Pirofosfato","baja en dialisis"],["Proteina Gla (MGP)","depende de vitamina K"],["Warfarina","bloquea la MGP: no la uses"],["Magnesio","inhibidor, en estudio"]])}},
 {t:"Dos patrones distintos: la calcificación de la íntima es placa aterosclerosa; la de la media endurece el tubo y sube la presión de pulso.",
  dib:(x,f)=>{ttl(x,"ÍNTIMA vs MEDIA");const arteria=(X,media)=>{pC(x,X,42,24,PXO);pC(x,X,42,23,"#c86a7a");pC(x,X,42,17,"#e898ac");pC(x,X,42,15,"#f6c6c0");
     if(media){for(let i=0;i<14;i++){const a=i/14*2*Math.PI;pR(x,X+Math.cos(a)*20-1,42+Math.sin(a)*20-1,3,3,"#f0f0f8")}}else{pO(x,X+6,36,7,5,PXO);pO(x,X+6,36,6,4,"#f4e8a0");pR(x,X+3,34,4,2,"#ffffff")}
     pG(x,()=>{rbc(X-5,46,3)})};arteria(40,false);arteria(120,true);pTxt(x,"ÍNTIMA",40,12,TPAL.amar,8,{al:"c"});pTxt(x,"MEDIA",120,12,TPAL.amar,8,{al:"c"});
   pTxt(x,"placa: infarto",40,68,"#a8c4dc",5,{al:"c"});pTxt(x,"rigidez, HVI",120,68,"#a8c4dc",5,{al:"c"});pEti(x,"ERC",120,74,TPAL.ok,"#1c3a2a",{al:"c"});const p=((f/8|0)%2)?"80":"60";pTxt(x,"PP "+p,80,40,TPAL.warn,5,{al:"c"});pRot(x,"la media es la de la ERC")}},
 {t:"Qué se puede hacer: fósforo hacia lo normal, evitar carga de calcio, nada de warfarina si hay alternativa, y diálisis suficiente.",
  dib:(x,f)=>{ttl(x,"QUE SI PUEDES HACER");
   lista(x,f,[["Fosforo","hacia lo normal, con la dieta primero"],["Quelantes","restringe los que llevan calcio"],["Vitamina D activa","la minima que controle la PTH"],["Warfarina","cambiala si hay alternativa"],["Dialisis","suficiente y con Ca del bano 2.5"]])}}]},

{t:"Desgaste proteico energético",pasos:[
 {t:"No es solo comer poco. La uremia, la inflamación, la acidosis y la propia diálisis empujan al catabolismo al mismo tiempo.",
  dib:(x,f)=>{ttl(x,"VARIOS EMPUJONES A LA VEZ");const b=(f>>4)%2;pPersona(x,71,30,{ropa:"#4f9de8"});pR(x,73-b,39,2,17,"#e5b48f");pR(x,85+b,39,2,17,"#e5b48f");
   const et=[["anorexia",4,16],["inflamación",4,38],["acidosis",4,60],["diálisis",156,16],["comorbilidad",156,38],["sedentarismo",156,60]];
   et.forEach((e,i)=>{const on=(f/7|0)%6===i,izq=e[1]<80,w=pW(x,e[0],8);pPanel(x,izq?e[1]:e[1]-w-6,e[2],w+6,13,on?"#5a2030":"#16283f");pTxt(x,e[0],izq?e[1]+3:e[1]-w-3,e[2]+2,on?TPAL.blanco:"#a8c4dc",8);if(on)pFlecha(x,izq?e[1]+w+8:e[1]-w-8,e[2]+6,izq?68:94,48,TPAL.bad)});pRot(x,"se gasta el músculo")}},
 {t:"Criterios ISRNM: tres de cuatro categorías. Bioquímica (albúmina baja, colesterol bajo), masa corporal baja, masa muscular reducida e ingesta insuficiente.",
  dib:(x,f)=>{ttl(x,"CRITERIOS ISRNM");
   lista(x,f,[["Bioquimica","albumina <3.8, colesterol <100"],["Masa corporal","IMC <23 o perdida de peso"],["Masa muscular","perdida en 3-6 meses"],["Ingesta","proteina o energia bajas"],["Diagnostico","3 de las 4 categorias"]])}},
 {t:"La albúmina baja no es solo nutrición: también es inflamación y pérdida peritoneal. Úsala con la SGA de 7 puntos o el MIS, nunca sola.",
  dib:(x,f)=>{ttl(x,"LA ALBÚMINA ENGAÑA");const t=(f/16|0)%3;pDato(x,4,14,50,"albúmina","2.9 g/dL",TPAL.bad);pAct(x,"alb","",29,48,2);
   const cau=[["nutrición","come poco",["mol","#e8c860"]],["inflamación","PCR alta",["tnf",""]],["pérdidas","DP, proteinuria",["alb",""]]];
   cau.forEach((c,i)=>{const Y=14+i*22,on=t===i;pPanel(x,60,Y,98,20,on?"#22406a":"#16283f");pAct(x,c[2][0],c[2][1],70,Y+10);pTxt(x,c[0],80,Y+2,on?TPAL.amar:TPAL.txt,8);pTxt(x,c[1],80,Y+11,"#a8c4dc",5)});
   pRot(x,"úsala con SGA o MIS")}},
 {t:"Escalera del tratamiento: comida y consejo, suplemento oral tres meses, nutrición intradialítica y, al final, enteral o parenteral.",
  dib:(x,f)=>{ttl(x,"LA ESCALERA");const esc=[["comida y consejo","siempre primero"],["suplemento oral","3 meses"],["NPID","intradiálisis"],["enteral o parenteral","último"]];
   const k=(f/14|0)%4;esc.forEach((e,i)=>{const X=4+i*22,Y=70-i*16,on=k===i;pPanel(x,X,Y,156-X-2,16,on?"#1d6b47":"#16283f");pTxt(x,e[0],X+4,Y+1,on?TPAL.blanco:TPAL.txt,8,{max:150-X-8});pTxt(x,e[1],X+4,Y+9,"#a8c4dc",5)});
   const i=k;pPersona(x,8+i*22,52-i*16,{ropa:"#4f9de8"});pRot(x,"y corrige acidosis y Kt/V")}}]},

{t:"Las cuatro osteodistrofias (TMV)",pasos:[
 {t:"El sistema TMV clasifica el hueso urémico por recambio, mineralización y volumen. En la práctica te mueves entre recambio alto y recambio bajo.",
  dib:(x,f)=>{ttl(x,"TURNOVER - MINERAL - VOLUMEN");
   lista(x,f,[["T recambio","alto, normal o bajo"],["M mineralizacion","normal o anormal"],["V volumen","alto, normal o bajo"],["Biopsia","ya no obligatoria antes de tratar"],["En la clinica","PTH + fosfatasa alcalina"]])}},
 {t:"Osteítis fibrosa: recambio alto por PTH alta. Fosfatasa alcalina alta, dolor óseo, fracturas y resorción subperióstica en las falanges.",
  dib:(x,f)=>{ttl(x,"OSTEÍTIS FIBROSA");pPanel(x,4,14,80,54,"#e8dcc0");for(let i=0;i<5;i++)pR(x,8+i*16,18,8,46,"#f4ecd8");
   for(let i=0;i<4;i++){const X=12+i*18,on=((f+i*4)>>3)%2;pO(x,X+4,40,5,3,"#c87878");if(on)pAct(x,"osteo","",X+4,30)}pAct(x,"macro","",60,56);pTxt(x,"resorción",44,70,TPAL.bad,5,{al:"c"});
   pAct(x,"pth","",100,24,2);for(let i=0;i<2;i++){const p=((f*2+i*14)%28)/28;pAct(x,"pth","",96-p*16,40+i*8)}pDato(x,112,14,46,"PTH","ALTA",TPAL.bad);pDato(x,112,40,46,"FA","ALTA",TPAL.bad);pRot(x,"recambio alto: baja P y PTH")}},
 {t:"Hueso adinámico: recambio bajo por PTH sobresuprimida. Hipercalcemia fácil, calcificación vascular y fracturas. El tratamiento es dejar de suprimir.",
  dib:(x,f)=>{ttl(x,"HUESO ADINÁMICO");pPanel(x,4,14,80,54,"#d8d4c4");for(let i=0;i<5;i++)pR(x,8+i*16,18,8,46,"#e8e4d8");pTxt(x,"quieto",44,36,"#7a7a6a",8,{al:"c",ol:false});
   pDato(x,92,14,32,"PTH","BAJA",TPAL.warn);pDato(x,126,14,32,"FA","BAJA",TPAL.warn);if((f/12|0)%2)pEti(x,"Ca ↑",108,42,TPAL.bad);pAct(x,"ion","ca",140,46,2);
   ["calcitriol","calcio","calcimimético"].forEach((t,i)=>{pTxt(x,t,6+i*52,74,"#a8c4dc",5);pL(x,4+i*52,78,4+i*52+pW(x,t,5)+4,78,TPAL.bad)});pRot(x,"deja de suprimir la PTH")}},
 {t:"Osteomalacia: mineralización anormal, hoy casi siempre por deficiencia de vitamina D; antes, por aluminio. Y la osteoporosis puede coexistir con cualquiera.",
  dib:(x,f)=>{ttl(x,"OSTEOMALACIA Y OSTEOPOROSIS");pPanel(x,4,14,70,46,"#e8dcc0");for(let i=0;i<4;i++){pR(x,8+i*16,18,10,38,"#f4ecd8");pR(x,8+i*16,18,3,38,"#f0d070")}pTxt(x,"osteoide",39,62,TPAL.warn,5,{al:"c"});pTxt(x,"sin mineral",39,70,TPAL.warn,5,{al:"c"});
   pPanel(x,86,14,70,46,"#e8dcc0");for(let i=0;i<14;i++){const h=pHash(i,3);pO(x,92+h%58,20+(h>>>8)%34,3,2,"#2a2438")}pTxt(x,"poca masa",121,62,"#a8c4dc",5,{al:"c"});
   pAct(x,"calcitriol","",30,78);pTxt(x,"vit D (antes Al)",42,75,TPAL.txt,5);pRot(x,"coexisten: mira PTH y FA")}}]}
];
CR.LAMINAS=LAMINAS;

/* ---------- Registro del taller ---------- */
taller({id:"cronico",icon:"🍎",titulo:"Nutrición, anemia y enfermedad mineral ósea",
 desc:"paciente virtual por meses, 9 tablas de guía, 8 calculadoras, 13 casos y 6 láminas",
 grupo:"3 · Clínica",orden:97,
 abrir:back=>tMenu("🍎 NUTRICIÓN, ANEMIA Y EMO",
  "Para ajustar un tratamiento real empieza por el <b>paciente virtual</b>. Para el examen: las tablas, las calculadoras y los casos.",[
  {icon:"🧪",t:"Paciente virtual",d:"pon el perfil, elige tratamiento y avanza meses (modelo didáctico)",fn:b=>PACIENTE(b)},
  {icon:"📋",t:"Guía rápida ("+TABLAS.length+" tablas)",d:"anemia, AEE, HIF-PHI, quelantes, vitamina D, cirugía, nutrición, hueso y fármacos",
   fn:b=>tMenu("📋 GUÍA RÁPIDA","Toca una fila para resaltarla.",TABLAS.map(z=>({icon:"📋",t:z.titulo,fn:c=>tTabla(z,c)})),b)},
  {icon:"🧮",t:"Calculadoras ("+CALCS.length+")",d:"AEE y conversión, Ganzoni, Ca corregido, PTH, proteína, nPCR y MIS",
   fn:b=>tMenu("🧮 CALCULADORAS","",CALCS.map(z=>({icon:"🧮",t:z.titulo,fn:c=>tCalc(z,c)})),b)},
  {icon:"🩺",t:"Casos ("+CASOS.length+")",d:"tus decisiones cambian al paciente",fn:b=>tCasos("Casos de nutrición, anemia y EMO",CASOS,b)},
  {icon:"📖",t:"Láminas ("+LAMINAS.length+")",d:"EPO/HIF, hepcidina, FGF23-Klotho, calcificación, desgaste y osteodistrofias",
   fn:b=>tMenu("📖 LÁMINAS","",LAMINAS.map(l=>({icon:"🎞️",t:l.t,fn:c=>tLamina(l.t,l.pasos,c)})),b)}],back)});
if(typeof window!=="undefined")window.__cronico=CR;
})();
