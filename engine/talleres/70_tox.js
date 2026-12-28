/* ================= ☠️ TALLER: Intoxicaciones y depuración extracorpórea =================
   Herramienta de guardia (¿se dializa?, con qué técnica, cuándo parar) y de estudio.
   Fuentes verificadas en PubMed (recomendaciones del grupo EXTRIP):
   metodología: Lavergne V y cols. Clin Toxicol 2012;50:403; Ghannoum M y cols. Kidney Int 2018;94:682;
   litio: Decker BS y cols. CJASN 2015;10:875 · salicilatos: Juurlink DN y cols. Ann Emerg Med 2015;66:165
   metanol: Roberts DM y cols. Crit Care Med 2015;43:461 · etilenglicol: Ghannoum M y cols. Crit Care 2023;27:56
   metformina: Calello DP y cols. Crit Care Med 2015;43:1716 · valproato: Ghannoum M y cols. Clin Toxicol 2015;53:454
   carbamazepina: Ghannoum M y cols. Clin Toxicol 2014;52:993 · fenitoína: Anseeuw K y cols. AJKD 2016;67:187
   teofilina: Ghannoum M y cols. Clin Toxicol 2015;53:215 · barbitúricos: Mactier R y cols. AJKD 2014;64:347
   paracetamol: Gosselin S y cols. Clin Toxicol 2014;52:856 · talio: Ghannoum M y cols. CJASN 2012;7:1682
   digoxina: Mowry JB y cols. Clin Toxicol 2016;54:103 · tricíclicos: Yates C y cols. Semin Dial 2014;27:381
   metotrexato: Ghannoum M y cols. CJASN 2022;17:602 · baclofeno: Ghannoum M y cols. Kidney Int 2021;100:720
   gabapentina/pregabalina: Bouchard J y cols. AJKD 2022;79:88 · isoniazida: Mowry JB y cols. Pharmacotherapy 2021;41:463
   β-bloqueadores: Bouchard J y cols. Crit Care 2021;25:201 · calcioantagonistas: Wong A y cols. Clin Toxicol 2021;59:361
   cloroquina/quinina: Berling I y cols. JASN 2020;31:2475.
   Validación en litio: DiSalvo PC y cols. Br J Clin Pharmacol 2021;87:3871 (EXTRIP supera a los criterios de París
   cuando discrepan); Buckley NA y cols. Br J Clin Pharmacol 2020;86:999 (aplicados literalmente dializarían al 58 %).
   Metotrexato sin glucarpidasa: Bielack SS y cols. J Cancer Res Clin Oncol 2024;150:441; Ramsey LB y cols. Oncologist 2018;23:52.
   Dabigatrán: Pollack CV y cols. N Engl J Med 2017;377:431 (RE-VERSE AD). Organofosforados: Eddleston M, Annu Rev Pharmacol
   Toxicol 2019;59:341. Paraquat: Gawarammana IB y Buckley NA, Br J Clin Pharmacol 2011;72:745; Li LR y cols.
   Cochrane Database Syst Rev 2021;6:CD008084 (glucocorticoide con ciclofosfamida, certeza baja).
   Otras: dabigatrán (SIN recomendación EXTRIP) Khadzhynov D y cols. Thromb Haemost 2013;109:596;
   glucarpidasa: Ramsey LB y cols. Oncologist 2018;23:52; SILENT: Adityanjee y cols. Clin Neuropharmacol 2005;28:38;
   hemoadsorción: Kenda S y cols. Antibiotics 2026;15:409 (fármacos adsorbidos por CytoSorb), Supady A y cols.
   Lancet Respir Med 2021;9:755 (CYCOV: peor supervivencia), Dellinger RP y cols. JAMA 2018;320:1455 (EUPHRATES, negativo),
   Chen JJ y cols. Crit Care Med 2023;51:1777 (metaanálisis en red de purificación sanguínea);
   ECMO en intoxicación cardiotóxica: Friedrichson B y cols. Sci Rep 2024;14:21761; Rotella JA y cols. Clin Toxicol 2020;58:943.
   El ácido-base (metanol, etilenglicol, salicilatos, metformina) se trabaja en el taller ⚗️: aquí la decisión extracorpórea.
   La cinética de dos compartimentos, las depuraciones y el rebote son MODELOS DIDÁCTICOS: muestran tendencias,
   no sustituyen el nivel medido. Pantalla "estilo" monitor de depuración: sin logotipos ni marcas. */

/* ---------- utilidades de dibujo ----------
   Todo se dibuja en coordenadas lógicas de 160×96. TOXK = 2 en las pantallas de 320×192 (tCalc / tCaso)
   y 1 en las láminas, porque tLamina ya aplica la escala ×2 al contexto. */
let TOXK=2;
const toxLam=dib=>(x,f)=>{TOXK=1;try{dib(x,f)}finally{TOXK=2}};
function toxPx(x,X,Y,W,H,c){x.fillStyle=c;x.fillRect(X*TOXK,Y*TOXK,W*TOXK,H*TOXK)}
function toxTx(x,s,X,Y,c,px){return pTxt(x,s,X*TOXK,Y*TOXK,c,(px||9)*(TOXK===1?.8:1))}
function toxLn(x,pts,c,w){x.strokeStyle=c;x.lineWidth=(w||2)*TOXK;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0]*TOXK,p[1]*TOXK):x.moveTo(p[0]*TOXK,p[1]*TOXK));x.stroke()}
function toxGotas(x,pts,c,t,vel){let L=0;const seg=[];for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);L+=d}
 if(L<=0)return;for(let k=0;k<4;k++){let s=((t*vel/1000)+k*L/4)%L;for(let i=0;i<seg.length;i++){if(s<=seg[i]){const f=seg[i]?s/seg[i]:0;toxPx(x,pts[i][0]+(pts[i+1][0]-pts[i][0])*f-1,pts[i][1]+(pts[i+1][1]-pts[i][1])*f-1,2,2,c);break}s-=seg[i]}}}

/* ---------- fichas por tóxico ----------
   pm: peso molecular (Da) · up: unión a proteínas habitual (%) · fut: fracción libre a concentraciones tóxicas
   vd: volumen de distribución (L/kg) · ke: depuración endógena (mL/min, 70 kg) · ki: depuración intercompartimental (mL/min)
   grado: dializabilidad EXTRIP + nivel de evidencia · mod: técnica preferida · rec: fuerza (recomienda / sugiere / en contra)
   u/c0/seg: unidad, nivel típico del caso grave y nivel "seguro" para la simulación */
const TOX_FICHAS=[
 {id:"litio",nom:"Litio",pm:7,up:0,fut:1,vd:.8,ke:25,ki:60,u:"mEq/L",c0:4.5,seg:1,
  grado:"DIALIZABLE (evidencia A)",rec:"recomendado",mod:"HD intermitente de alto flujo; TRRC es alternativa aceptable",
  ini:["Intoxicación grave (1D).","LRA con Li⁺ > 4.0 mEq/L (1D).","Alteración de la conciencia, convulsiones o arritmias letales, sea cual sea el nivel (1D).","Sugerido: Li⁺ > 5.0, confusión importante o tiempo previsto a < 1.0 mEq/L mayor de 36 h (2D)."],
  fin:"Hasta mejoría clínica o Li⁺ < 1.0 mEq/L; mínimo 6 h si no puedes medir el nivel (1D).",
  reb:"Rebote marcado: el litio sale despacio del intracelular. Mide a las 6–12 h de terminar; a menudo hace falta otra sesión o TRRC seguida.",
  anti:"No hay antídoto. Suspende el litio y los fármacos que lo retienen (AINE, IECA/ARA, tiazida), hidrata con salina si hay depleción.",
  nota:"Crónica: el nivel engaña (el intracelular es alto) y la neurotoxicidad manda; aguda pura: nivel alto con poca clínica y buena respuesta renal. SILENT = secuela cerebelosa persistente > 2 meses.",
  nota2:"Validación: cuando EXTRIP y los criterios de París discrepan, EXTRIP detecta mejor a quien se deteriora (4/19 no dializados empeoraron, 1 murió; DiSalvo 2021). Pero aplicados al pie de la letra dializarían al 58 % (Buckley 2020, 361 casos, solo 2.5 % se dializó): exige un criterio de nivel Y uno clínico antes de poner el catéter.",
  ref:"Decker, CJASN 2015;10:875 · DiSalvo, Br J Clin Pharmacol 2021;87:3871 · Buckley, Br J Clin Pharmacol 2020;86:999"},
 {id:"salicil",nom:"Salicilatos (ácido acetilsalicílico)",pm:138,up:85,fut:.5,vd:.2,ke:12,ki:200,u:"mg/dL",c0:110,seg:30,
  grado:"DIALIZABLE por HD y hemoperfusión (evidencia B)",rec:"recomendado",mod:"HD intermitente (HP y TRRC solo si no hay HD; exanguinotransfusión en el neonato)",
  ini:["Intoxicación grave (1D): alteración del estado mental, SDRA con necesidad de oxígeno o falla del tratamiento estándar, sea cual sea el nivel.","Nivel > 100 mg/dL (7.2 mmol/L) (1D) o > 90 mg/dL (2D).","Con función renal alterada: > 90 mg/dL (1D) o > 80 mg/dL (2D).","pH ≤ 7.20 sin otra indicación (2D)."],
  fin:"Mejoría clínica y nivel claramente a la baja; repite gasometría y nivel cada 2–4 h.",
  reb:"El modelo casi no marca rebote (Vd 0.2 L/kg), pero en la práctica el nivel vuelve a subir por concreciones y absorción prolongada. La acidemia lo reparte al cerebro: nunca intubes y dejes hipoventilar.",
  anti:"Bicarbonato: alcaliniza orina (pH 7.5–8.0) y suero; repón potasio. Glucosa aunque la glucemia sea normal (neuroglucopenia).",
  nota:"Unión a proteínas saturable: en intoxicación la fracción libre sube y se dializa bien. Ver el caso completo en el taller ⚗️ Ácido-base.",
  ref:"Juurlink, Ann Emerg Med 2015;66:165"},
 {id:"metformina",nom:"Metformina (acidosis láctica)",pm:129,up:0,fut:1,vd:3,ke:35,ki:200,u:"mg/L",c0:40,seg:5,
  grado:"MODERADAMENTE DIALIZABLE (evidencia C)",rec:"recomendado",mod:"HD intermitente primero (baño de bicarbonato); TRRC si no hay HD o no la tolera",
  ini:["Intoxicación grave (1D).","Lactato > 20 mmol/L (1D).","pH ≤ 7.0 (1D).","Choque (1D) o falla de las medidas estándar (1D).","Sugerido: deterioro del estado de alerta (2D)."],
  fin:"Lactato < 3 mmol/L y pH > 7.35 (1D); vigila de cerca, porque suele hacer falta otra sesión.",
  reb:"Rebote claro: Vd grande y salida lenta desde el tejido. Vuelve a medir lactato y pH 6–12 h después.",
  anti:"No hay antídoto. Bicarbonato solo como puente; trata la causa de la LRA.",
  nota:"La diálisis corrige la acidemia antes que el nivel. El nivel de metformina no se consigue a tiempo: decide con lactato, pH y clínica.",
  ref:"Calello, Crit Care Med 2015;43:1716 · Roberts, Clin Toxicol 2023;61:203"},
 {id:"metanol",nom:"Metanol",pm:32,up:0,fut:1,vd:.6,ke:8,ki:450,u:"mg/L",c0:900,seg:200,
  grado:"DIALIZABLE",rec:"recomendado",mod:"HD intermitente de alto flujo; TRRC es alternativa aceptable",
  ini:["Coma, convulsiones o déficit visual nuevo atribuidos al metanol.","pH ≤ 7.15 o acidosis metabólica persistente pese a antídoto y soporte.","Brecha aniónica > 24 mmol/L.","Metanol > 700 mg/L con fomepizol, > 600 con etanol o > 500 sin bloqueador de la alcohol-deshidrogenasa.","Función renal alterada."],
  fin:"Metanol < 200 mg/L con mejoría clínica; mantén fomepizol o etanol y folato durante toda la sesión.",
  reb:"Rebote leve del metanol, pero el formato sigue haciendo daño: repite gasometría y revisa la visión.",
  anti:"Fomepizol 15 mg/kg; luego 10 mg/kg c/12 h por 4 dosis y después 15 mg/kg c/12 h (c/4 h o infusión 1–1.5 mg/kg/h mientras dializas). Alternativa: etanol con meta de 100–150 mg/dL. Folato o ácido folínico 50 mg c/4–6 h.",
  nota:"Evita la anticoagulación sistémica: hay riesgo de hemorragia intracerebral (ganglios basales). El caso clínico está en el taller ⚗️.",
  ref:"Roberts, Crit Care Med 2015;43:461"},
 {id:"etilen",nom:"Etilenglicol",pm:62,up:0,fut:1,vd:.6,ke:10,ki:440,u:"mmol/L",c0:60,seg:4,
  grado:"DIALIZABLE por HD (evidencia B; glicolato C)",rec:"recomendado / sugerido según el criterio",mod:"HD intermitente; si no hay, TRRC antes que otras técnicas",
  ini:["Glicolato > 12 mmol/L o brecha aniónica > 27 (recomendado).","Glicolato 8–12 mmol/L o brecha aniónica 23–27 (sugerido).","Etilenglicol > 50 mmol/L o brecha osmolar > 50: sugerido con fomepizol, recomendado con etanol.","Clínica grave: coma, convulsiones o LRA (recomendado)."],
  fin:"Brecha aniónica < 18 mmol/L (recomendado) o etilenglicol < 4 mmol/L (sugerido).",
  reb:"Rebote leve. Con fomepizol y riñón sano, muchas intoxicaciones se manejan sin diálisis.",
  anti:"Fomepizol 15 mg/kg y luego 10 mg/kg c/12 h (c/4 h durante la diálisis; sube a 15 mg/kg desde la quinta dosis) o etanol; tiamina 100 mg y piridoxina 50–100 mg.",
  nota:"Con glicolato ≤ 12 mmol/L (o BA ≤ 28) la mortalidad fue 3.6 % y la diálisis no mejoró el desenlace: el antídoto basta.",
  ref:"Ghannoum, Crit Care 2023;27:56"},
 {id:"valproato",nom:"Ácido valproico",pm:144,up:90,fut:.3,vd:.2,ke:10,ki:120,u:"mg/L",c0:1400,seg:100,
  grado:"MODERADAMENTE DIALIZABLE (evidencia B)",rec:"recomendado",mod:"HD intermitente; HP o TRRC si no hay HD",
  ini:["Intoxicación grave (1D).","Nivel > 1300 mg/L (9000 µmol/L) (1D), edema cerebral (1D) o choque (1D).","Sugerido: nivel > 900 mg/L (6250 µmol/L), coma o depresión respiratoria con ventilación mecánica, hiperamonemia aguda o pH ≤ 7.10 (2D)."],
  fin:"Mejoría clínica (1D) o nivel de 50–100 mg/L (350–700 µmol/L) (2D).",
  reb:"El modelo no lo calcula (Vd 0.2 L/kg): el rebote real viene de la unión a proteínas, que al bajar el nivel vuelve a captar el fármaco, y de la absorción lenta. Mide nivel y amonio a las 6 h.",
  anti:"L-carnitina IV 100 mg/kg (máximo 6 g) y luego 15 mg/kg c/4 h en la hiperamonemia o la hepatotoxicidad.",
  nota:"Con 90 % de unión parecería no dializable, pero la unión se satura: a niveles tóxicos la fracción libre llega a 30 % o más.",
  ref:"Ghannoum, Clin Toxicol 2015;53:454"},
 {id:"carbamaz",nom:"Carbamazepina",pm:236,up:75,fut:.25,vd:1.4,ke:35,ki:70,u:"mg/L",c0:45,seg:10,
  grado:"MODERADAMENTE DIALIZABLE",rec:"sugerido (recomendado con convulsiones o arritmias)",mod:"HD intermitente; HP o TRRC como alternativa; la hemoadsorción se ha usado, con evidencia muy débil",
  ini:["Intoxicación grave (2D).","Convulsiones múltiples refractarias al tratamiento (1D).","Arritmias que amenazan la vida (1D).","Sugerido: coma prolongado o depresión respiratoria con ventilación (2D), o toxicidad persistente con niveles que suben pese al carbón activado multidosis (2D)."],
  fin:"Mejoría clínica (1D) o nivel < 10 mg/L (2D). Continúa el carbón activado multidosis durante la sesión (1D).",
  reb:"El porcentaje solo cuenta la redistribución; el rebote grande de la carbamazepina es por absorción errática (bezoar, liberación prolongada). Mide a las 4–6 h de terminar.",
  anti:"No hay antídoto. Carbón activado multidosis; bicarbonato si el QRS se ensancha.",
  nota:"Hiponatremia y QRS ancho acompañan al cuadro. El carbón multidosis solo no basta cuando el nivel sigue subiendo.",
  ref:"Ghannoum, Clin Toxicol 2014;52:993"},
 {id:"fenitoina",nom:"Fenitoína",pm:252,up:90,fut:.2,vd:.7,ke:25,ki:90,u:"mg/L",c0:60,seg:20,
  grado:"MODERADAMENTE DIALIZABLE (evidencia C)",rec:"neutral: razonable en casos selectos",mod:"HD intermitente; HP como alternativa",
  ini:["Razonable en casos selectos de intoxicación grave (recomendación neutral, 3D).","Sugerido si hay coma prolongado, presente o esperado (2D).","Razonable si hay ataxia incapacitante prolongada (3D)."],
  fin:"Suspender cuando haya mejoría clínica (1D).",
  reb:"Rebote leve. Lo que engaña es la cinética de orden cero a niveles altos: el nivel baja lentísimo por sí solo y la ataxia dura días.",
  anti:"No hay antídoto. Soporte; cuida el extravasado y la hipotensión del fosfenitoína IV rápido.",
  nota:"La mortalidad es baja y la depuración extracorpórea aporta poco: casi nunca se dializa. Mide fenitoína libre si tienes.",
  ref:"Anseeuw, AJKD 2016;67:187"},
 {id:"teofilina",nom:"Teofilina",pm:180,up:55,fut:.6,vd:.5,ke:45,ki:30,u:"mg/L",c0:110,seg:15,
  grado:"DIALIZABLE (evidencia A)",rec:"recomendado",mod:"HD intermitente (1C); HP si no hay HD; TRRC solo como último recurso",
  ini:["Intoxicación grave (1C).","Aguda: nivel > 100 mg/L (555 µmol/L) (1C).","Convulsiones, arritmias letales o choque (1D).","Nivel que sube pese al tratamiento óptimo o deterioro clínico (1D).","Crónica: > 60 mg/L (333 µmol/L), o > 50 mg/L (278 µmol/L) si es menor de 6 meses o mayor de 60 años (2D).","También se sugiere si no puedes dar descontaminación gastrointestinal (2D)."],
  fin:"Mejoría clínica o nivel < 15 mg/L (83 µmol/L) (1D); vigila de cerca al terminar. Continúa el carbón multidosis (1D).",
  reb:"Rebote real al terminar: vuelve a medir a las 2–4 h. Las convulsiones de la teofilina son refractarias: benzodiacepinas y barbitúrico, no fenitoína.",
  anti:"No hay antídoto. Carbón activado multidosis; β-bloqueo con esmolol en la taquiarritmia con hipotensión; repón potasio.",
  nota:"Hipopotasemia, hiperglucemia, acidosis láctica y taquicardia: cuadro β-adrenérgico. En la crónica el nivel de corte es mucho menor.",
  ref:"Ghannoum, Clin Toxicol 2015;53:215"},
 {id:"barbit",nom:"Barbitúricos de acción larga (fenobarbital)",pm:232,up:50,fut:.6,vd:.6,ke:8,ki:200,u:"mg/L",c0:120,seg:40,
  grado:"DIALIZABLE (acción larga); los de acción corta, moderadamente",rec:"recomendado solo en el cuadro grave",mod:"HD intermitente; mantén el carbón activado multidosis durante la sesión",
  ini:["Solo en intoxicación grave por barbitúrico de acción larga.","Coma prolongado.","Depresión respiratoria con ventilación mecánica.","Choque.","Toxicidad persistente o niveles que suben pese al carbón activado multidosis."],
  fin:"Cuando haya mejoría clínica.",
  reb:"Rebote leve. La diuresis alcalina forzada ya no se recomienda.",
  anti:"No hay antídoto. Soporte respiratorio y carbón activado multidosis.",
  nota:"Con buen soporte en terapia intensiva la mortalidad es baja: la diálisis acorta el coma y la ventilación, no salva por sí sola.",
  ref:"Mactier, AJKD 2014;64:347"},
 {id:"paracet",nom:"Paracetamol (sobredosis masiva)",pm:151,up:20,fut:.85,vd:.9,ke:300,ki:200,u:"mg/L",c0:1000,seg:150,
  grado:"DIALIZABLE",rec:"sugerido solo en la sobredosis masiva con disfunción mitocondrial",mod:"HD intermitente (1D); aumenta la dosis de NAC porque también se dializa",
  ini:["Nivel > 1000 mg/L (≈ 6620 µmol/L) si no se administra NAC (1D).","Signos de disfunción mitocondrial (alteración temprana del estado mental y acidosis metabólica grave antes de la falla hepática) con nivel > 700 mg/L (4630 µmol/L) sin NAC (1D).","Los mismos signos con nivel > 900 mg/L (5960 µmol/L) estando con NAC (1D)."],
  fin:"Mejoría de la acidemia y del estado mental con nivel claramente a la baja.",
  reb:"Rebote leve. El riesgo real es hepático: la diálisis no sustituye a la NAC.",
  anti:"NAC es el tratamiento (sube la dosis o la velocidad durante la diálisis). Fomepizol se ha propuesto como adyuvante en la sobredosis masiva.",
  nota:"Casi nunca se dializa: solo la ingesta enorme con acidemia y coma tempranos, cuadro de disfunción mitocondrial, no de hepatitis. Conversión: mg/L × 6.62 = µmol/L (PM 151); si tu laboratorio reporta µmol/L, divide entre 6.62 para comparar con los cortes.",
  ref:"Gosselin, Clin Toxicol 2014;52:856"},
 {id:"talio",nom:"Talio",pm:204,up:0,fut:1,vd:4,ke:3,ki:30,u:"mg/L",c0:1.5,seg:.1,
  grado:"LIGERAMENTE DIALIZABLE, pero se recomienda igual",rec:"recomendado en el cuadro grave",mod:"HD intermitente de alto flujo prolongada; la depuración extracorpórea supera a la renal pese al Vd grande",
  ini:["Intoxicación grave (1D).","Exposición muy probable por historia o clínica (2D).","Talio sérico > 1.0 mg/L (2D).","Empieza lo antes posible, idealmente en las primeras 24–48 h (1D)."],
  fin:"Talio < 0.1 mg/L, con un mínimo de 72 h de tratamiento (2D).",
  reb:"Rebote grande e inevitable: Vd enorme. Por eso se dializa muchas horas y varios días, junto con el azul de Prusia.",
  anti:"Azul de Prusia 250 mg/kg/día en 2–4 tomas (interrumpe la circulación enterohepática); potasio con cautela (puede movilizar talio al SNC).",
  nota:"Alopecia, dolor neuropático ardoroso y líneas de Mees. Ejemplo de tóxico poco dializable en el que aun así se recomienda la diálisis por lo grave del daño.",
  ref:"Ghannoum, CJASN 2012;7:1682"},
 {id:"digoxina",nom:"Digoxina",pm:781,up:25,fut:.75,vd:6,ke:70,ki:30,u:"ng/mL",c0:8,seg:2,
  grado:"LIGERAMENTE DIALIZABLE (evidencia B)",rec:"EN CONTRA: no se dializa",mod:"Ninguna: anticuerpos antidigoxina (Fab). Tampoco se remueve el complejo digoxina-Fab",
  ini:["No hay indicación de depuración extracorpórea con Fab disponible (1D) ni sin él (2D)."],
  fin:"No aplica.",
  reb:"No aplica. Después del Fab la digoxina total medida sube (unida al Fab): no la interpretes como fracaso.",
  anti:"Fab antidigoxina: en la intoxicación aguda con arritmia o K⁺ > 5, o la crónica sintomática. Atropina y marcapaso si hay bradicardia.",
  nota:"Vd de 6 L/kg y unión tisular alta: la diálisis solo tocaría el plasma. En LRA el Fab también se acumula, pero sigue siendo el tratamiento.",
  ref:"Mowry, Clin Toxicol 2016;54:103"},
 {id:"adt",nom:"Antidepresivos tricíclicos",pm:277,up:95,fut:.1,vd:15,ke:60,ki:25,u:"ng/mL",c0:1500,seg:500,
  grado:"NO DIALIZABLE",rec:"EN CONTRA (1D)",mod:"Ninguna. Bicarbonato de sodio, soporte y, en el choque refractario, ECMO venoarterial",
  ini:["No se recomienda ninguna depuración extracorpórea en la intoxicación grave por tricíclicos (1D)."],
  fin:"No aplica.",
  reb:"No aplica; cualquier descenso del nivel plasmático se repone al instante desde el tejido.",
  anti:"Bicarbonato de sodio en bolo (1–2 mEq/kg) con QRS > 100 ms o hipotensión; meta de pH 7.45–7.55. Salina hipertónica si no cede; emulsión lipídica al 20 % (1.5 mL/kg y luego 0.25 mL/kg/min) solo en extremis; evita antiarrítmicos Ia, Ic y III.",
  nota:"Vd de 15 L/kg y 95 % de unión: la diálisis no sirve. Si alguien pide diálisis en un tricíclico, la respuesta es bicarbonato y ECMO.",
  ref:"Yates, Semin Dial 2014;27:381"},
 {id:"mtx",nom:"Metotrexato",pm:454,up:50,fut:.5,vd:.6,ke:100,ki:60,u:"µmol/L",c0:30,seg:.1,
  grado:"MODERADAMENTE DIALIZABLE por HD",rec:"EN CONTRA de la diálisis; el tratamiento es la glucarpidasa",mod:"Glucarpidasa 50 U/kg IV; hidratación alcalina y folínico a dosis altas",
  ini:["Se sugiere NO dializar cuando no hay glucarpidasa (recomendación débil, evidencia muy baja).","Se recomienda NO dializar cuando sí se administra glucarpidasa.","Se recomienda NO dializar en lugar de dar glucarpidasa."],
  fin:"No aplica. Sigue el folínico guiado por niveles hasta que el metotrexato baje de 0.05–0.1 µmol/L.",
  reb:"Con riñón funcionante el modelo marca poco rebote; con LRA (cámbiala arriba) el nivel vuelve a subir en horas, porque el metotrexato se redistribuye desde las células y el tercer espacio.",
  anti:"Glucarpidasa (hidroliza el metotrexato en minutos). Umbrales de Ramsey 2018 con LRA: > 30 µmol/L a las 36 h, > 10 a las 42 h o > 5 a las 48 h; darla antes de las 48–60 h. El folínico se da 2 h después y no se dializa a propósito.",
  nota:"La diálisis también quita folínico y no reduce la toxicidad: la LRA por metotrexato se trata con glucarpidasa, alcalinización e hidratación, no con el catéter.",
  nota2:"SIN GLUCARPIDASA (lo habitual en México): EXTRIP igual sugiere no dializar. El plan es folínico a dosis altas escalado por el nivel (c/6 h, o c/3 h si el nivel dobla lo esperado) hasta que baje de 0.1 µmol/L, hidratación de 2.5–3 L/m²/día con bicarbonato y pH urinario > 7, retirar AINE, IBP, TMP-SMX, penicilinas y otros nefrotóxicos, y soporte de la mucositis y la mielosupresión. Con nivel extremo y anuria, la HD prolongada es un recurso desesperado, no un estándar.",
  ref:"Ghannoum, CJASN 2022;17:602 · Ramsey, Oncologist 2018;23:52 · Bielack, J Cancer Res Clin Oncol 2024;150:441"},
 {id:"dabi",nom:"Dabigatrán",pm:472,up:35,fut:.65,vd:1,ke:120,ki:120,u:"ng/mL",c0:600,seg:50,
  grado:"DIALIZABLE (fármaco: 35 % de unión y Vd de 1 L/kg). SIN recomendación EXTRIP publicada",rec:"el antídoto va primero",mod:"Idarucizumab 5 g IV; HD intermitente si no hay antídoto o si hay LRA con nivel alto y sangrado",
  ini:["Sangrado que amenaza la vida o cirugía urgente: idarucizumab 5 g (dos viales de 2.5 g). En RE-VERSE AD revirtió 100 % del efecto y el sangrado cedió en una mediana de 2.5 h.","Sin idarucizumab: HD de 4 h, que remueve 49 % del compartimento central con Qb 200 y 59 % con Qb 400.","LRA con acumulación: la HD baja el nivel y de paso trata la causa.","Apixabán y rivaroxabán NO se dializan (unión a proteínas alta): su reversión es andexanet o concentrado de complejo protrombínico."],
  fin:"Cuando el sangrado cede y las pruebas de coagulación (TTP, tiempo de trombina diluido) se normalizan.",
  reb:"Redistribución menor del 16 % tras la sesión; después del idarucizumab se ha descrito reelevación a las 12–24 h, sobre todo si no hay riñón. Vuelve a medir y considera repetir la dosis.",
  anti:"Idarucizumab 5 g IV; carbón activado si la ingesta es de menos de 2 h.",
  nota:"La HD necesita catéter en un paciente anticoagulado y que sangra: no la pongas antes del antídoto si lo tienes.",
  ref:"Khadzhynov, Thromb Haemost 2013;109:596 (fase I en ERCT, no sobredosis) · Pollack, N Engl J Med 2017;377:431 (RE-VERSE AD)"},
 {id:"baclo",nom:"Baclofeno",pm:214,up:30,fut:.7,vd:.7,ke:120,ki:115,u:"mg/L",c0:2,seg:.3,
  grado:"MODERADAMENTE DIALIZABLE con función renal normal; DIALIZABLE con función renal alterada (evidencia C)",rec:"depende del escenario",mod:"HD intermitente",
  ini:["Se sugiere NO dializar la intoxicación aguda por baclofeno con función renal normal.","Se sugiere SÍ dializar la toxicidad por dosis terapéutica en enfermedad renal, sobre todo con coma y ventilación mecánica."],
  fin:"Cuando despierta; el encefalopático renal mejora en horas tras la sesión.",
  reb:"Rebote leve. Ojo con el síndrome de supresión si el paciente lo tomaba crónicamente (sobre todo intratecal).",
  anti:"No hay antídoto. Soporte respiratorio; no suspendas de golpe el baclofeno intratecal.",
  nota:"Ejemplo claro de que la ficha depende del riñón: el mismo fármaco cambia de 'no dializar' a 'dializar' según la función renal.",
  ref:"Ghannoum, Kidney Int 2021;100:720"},
 {id:"gabapent",nom:"Gabapentina y pregabalina",pm:171,up:0,fut:1,vd:.8,ke:110,ki:300,u:"mg/L",c0:40,seg:8,
  grado:"DIALIZABLE con función renal disminuida (evidencia A y B)",rec:"se sugiere no dializar si el riñón funciona",mod:"HD intermitente",
  ini:["Con función renal normal se sugiere NO dializar: el cuadro es leve y se resuelve solo.","Con función renal disminuida y coma que requiere ventilación mecánica, se sugiere dializar."],
  fin:"Cuando despierta.",
  reb:"Rebote leve.",
  anti:"No hay antídoto; soporte.",
  nota:"Depuración extracorpórea alta (> 150 mL/min) y vida media corta en diálisis, pero sin riñón el paciente se queda días en coma.",
  ref:"Bouchard, AJKD 2022;79:88"},
 {id:"isonia",nom:"Isoniazida",pm:137,up:10,fut:.9,vd:.6,ke:120,ki:150,u:"mg/L",c0:40,seg:5,
  grado:"MODERADAMENTE DIALIZABLE (normal) / DIALIZABLE con función renal alterada (A)",rec:"se sugiere no dializar",mod:"Piridoxina; HD solo si no hay piridoxina y hay convulsiones refractarias",
  ini:["Se sugiere NO dializar: con piridoxina a dosis adecuada el pronóstico es excelente.","Si no puedes dar piridoxina, se sugiere dializar solo con convulsiones refractarias a los agonistas GABA-A."],
  fin:"Cuando ceden las convulsiones.",
  reb:"Rebote leve. La diálisis también quita piridoxina.",
  anti:"Piridoxina IV 1 g por cada gramo ingerido (máximo 5 g; si no sabes la dosis, 5 g) más benzodiacepinas.",
  nota:"Tríada: convulsiones refractarias, acidosis láctica y coma. El error caro es dializar en vez de dar piridoxina.",
  ref:"Mowry, Pharmacotherapy 2021;41:463"},
 {id:"betab",nom:"β-bloqueadores (atenolol, sotalol / propranolol)",pm:266,up:40,fut:.6,vd:1,ke:90,ki:60,u:"mg/L",c0:5,seg:1,
  grado:"Atenolol, nadolol y sotalol DIALIZABLES; propranolol, carvedilol y labetalol NO",rec:"en contra en propranolol; sugerido en atenolol o sotalol con falla renal",mod:"HD intermitente para los hidrosolubles; ECMO venoarterial en el choque refractario",
  ini:["Propranolol: se recomienda NO dializar (1D).","Atenolol o sotalol con función renal alterada: se sugiere dializar si hay bradicardia e hipotensión refractarias.","Sotalol con función renal alterada: también si hay torsades de pointes recurrente."],
  fin:"Cuando la hemodinamia se estabiliza sin aminas.",
  reb:"Rebote variable; el sotalol se acumula si no hay riñón.",
  anti:"Insulina a dosis altas con glucosa (1 U/kg en bolo y luego 0.5–1 U/kg/h, titulando hasta 10 U/kg/h), catecolaminas, atropina, calcio, glucagón; marcapaso en el sotalol; ECMO venoarterial si nada funciona.",
  nota:"Hay que separar hidrosolubles de liposolubles: el propranolol atraviesa el SNC, convulsiona y bloquea canales de sodio (bicarbonato), y no se dializa.",
  ref:"Bouchard, Crit Care 2021;25:201 · Rotella, Clin Toxicol 2020;58:943"},
 {id:"bcc",nom:"Calcioantagonistas (amlodipino, verapamilo, diltiazem)",pm:409,up:93,fut:.12,vd:5,ke:80,ki:40,u:"ng/mL",c0:200,seg:50,
  grado:"NO DIALIZABLES",rec:"EN CONTRA (1D)",mod:"Ninguna. Insulina a dosis altas, aminas y ECMO venoarterial",
  ini:["Se recomienda NO dializar la intoxicación grave por amlodipino, diltiazem o verapamilo (1D)."],
  fin:"No aplica.",
  reb:"No aplica.",
  anti:"Insulina a dosis altas con glucosa (1 U/kg en bolo y 0.5–1 U/kg/h, hasta 10 U/kg/h; vigila glucemia y K c/30 min), calcio, noradrenalina, azul de metileno en la vasoplejía del amlodipino, ECMO venoarterial.",
  nota:"Es la intoxicación en la que el ECMO ha dado mejores resultados. La diálisis solo tiene papel si hay LRA que la exija por sí misma.",
  ref:"Wong, Clin Toxicol 2021;59:361 · Friedrichson, Sci Rep 2024;14:21761"},
 {id:"cloroq",nom:"Cloroquina, hidroxicloroquina y quinina",pm:320,up:60,fut:.4,vd:150,ke:60,ki:20,u:"mg/L",c0:8,seg:2,
  grado:"NO DIALIZABLES",rec:"EN CONTRA en cloroquina y quinina",mod:"Ninguna. Diazepam a dosis altas, adrenalina, bicarbonato y potasio con cautela",
  ini:["Se recomienda NO dializar la intoxicación grave por cloroquina o quinina (recomendación fuerte, evidencia muy baja).","La hidroxicloroquina también es no dializable, pero no hubo datos para una recomendación formal."],
  fin:"No aplica.",
  reb:"No aplica: Vd de 100–200 L/kg.",
  anti:"Intubación temprana, diazepam a dosis altas, adrenalina, bicarbonato con QRS ancho; repón potasio solo con cautela, porque rebota al recuperarse.",
  nota:"La hipopotasemia es por redistribución, no por déficit: corregirla a ciegas provoca hiperpotasemia de rebote.",
  ref:"Berling, JASN 2020;31:2475"},
 {id:"organof",nom:"Organofosforados y carbamatos",pm:300,up:95,fut:.08,vd:4,ke:60,ki:40,u:"mg/L",c0:1,seg:.1,
  grado:"NO DIALIZABLES (sin ficha EXTRIP; muy unidos y muy liposolubles)",rec:"EN CONTRA: no pierdas tiempo en el catéter",mod:"Ninguna. Atropina titulada, oxima y benzodiacepinas",
  ini:["No hay indicación de depuración extracorpórea: el tratamiento que salva es la atropina titulada.","Atropina en dosis que se duplican cada 5 min hasta secar secreciones bronquiales, sin hipoxemia ni sibilancias; luego infusión.","Pralidoxima 30 mg/kg en 30 min y después 8–10 mg/kg/h (su beneficio sigue sin demostrarse en los ensayos).","Benzodiacepinas para las convulsiones; descontaminación con guantes y bata, no con tu piel.","Solo se dializa si hay LRA que lo exija por sí misma."],
  fin:"No aplica. Vigila 48–96 h por el síndrome intermedio (debilidad proximal y respiratoria) aunque el cuadro colinérgico haya cedido.",
  reb:"No aplica al circuito. Lo que sí 'rebota' es la toxicidad: los liposolubles (fentión, clorfenvinfós) salen del tejido graso durante días.",
  anti:"Atropina titulada a secreciones (el dato duro: pulmones limpios), oxima, benzodiacepinas e intubación temprana. El sulfato de magnesio es adyuvante con evidencia débil.",
  nota:"Es la pregunta de guardia más frecuente en el medio rural mexicano: 'se intoxicó con insecticida, ¿lo dializamos?'. No. Vd grande, unión alta y, sobre todo, un antídoto que funciona. El veneno acompañante (solvente hidrocarburo) explica parte del coma.",
  ref:"Eddleston, Annu Rev Pharmacol Toxicol 2019;59:341"},
 {id:"paraquat",nom:"Paraquat (herbicida)",pm:186,up:5,fut:.95,vd:2.3,ke:150,ki:60,u:"mg/L",c0:3,seg:.05,
  grado:"SE REMUEVE del plasma, pero no cambia el curso clínico (sin ficha EXTRIP)",rec:"en contra como rutina; hemoperfusión muy temprana es opcional y de evidencia muy baja",mod:"Hemoperfusión con carbón solo en las primeras 2–4 h; HD o TRRC por la LRA",
  ini:["La revisión sistemática concluye que la hemodiálisis y la hemoperfusión difícilmente cambian el curso clínico: no son tratamiento estándar.","Si llega en la primera hora: tierra de Fuller o carbón activado. NO hagas lavado gástrico.","Solo en la ingesta conocida y muy temprana (< 2–4 h) se ha usado hemoperfusión con carbón, con evidencia de muy baja calidad.","Pasadas unas horas el paraquat ya está dentro del neumocito y del túbulo: quitarlo del plasma no cambia el desenlace.","LRA establecida: HD o TRRC por indicación renal. El pronóstico lo marcan la dosis, el nivel plasmático y la prueba de ditionita en orina."],
  fin:"No hay criterio validado. La hemoperfusión se suspende al saturar el cartucho o al confirmar que la dosis es letal.",
  reb:"Rebote claro: Vd de 2–3 L/kg y captación activa en el pulmón, que concentra el paraquat 10 veces contra gradiente.",
  anti:"No hay antídoto. Tierra de Fuller o carbón si llega en la primera hora. NO des oxígeno salvo SpO₂ < 90 %: el oxígeno acelera la fibrosis pulmonar. Glucocorticoide con ciclofosfamida puede reducir algo la mortalidad hospitalaria (certeza baja, Cochrane 2021).",
  nota:"Caso frecuente en el campo mexicano (Gramoxone). Es el ejemplo de que 'dializable' no significa 'tratable': la molécula sale del plasma, el daño pulmonar y renal ya está hecho. Avisa pronto al centro toxicológico y plantea cuidados paliativos si la dosis es claramente letal.",
  ref:"Li, Cochrane Database Syst Rev 2021;6:CD008084 · Gawarammana, Br J Clin Pharmacol 2011;72:745"},
 {id:"propio",nom:"Otro tóxico: captura sus propiedades",pm:300,up:50,fut:.5,vd:1,ke:60,ki:80,u:"unidades",c0:100,seg:20,
  grado:"Sin ficha EXTRIP: decide con las propiedades y la clínica",rec:"juicio clínico",mod:"Según el peso molecular, la unión y el Vd",
  ini:["Mide: ¿el tóxico causa daño irreversible?, ¿la depuración extracorpórea aporta al menos 30 % sobre la endógena?, ¿hay alternativa mejor (antídoto)?","Si no está en la lista de EXTRIP, llama al centro toxicológico antes de poner el catéter."],
  fin:"Mejoría clínica y nivel a la baja sin rebote.",
  reb:"Depende del Vd: mientras mayor sea, mayor el rebote.",
  anti:"Busca antídoto antes que catéter.",
  nota:"Captura abajo el peso molecular, la unión a proteínas, el Vd y la depuración endógena para ver la estimación.",
  ref:"Lavergne, Clin Toxicol 2012;50:403 · Ghannoum, Kidney Int 2018;94:682"}
];
const toxF=id=>TOX_FICHAS.find(f=>f.id===id)||TOX_FICHAS[0];
const TOX_MODS=[["hd","HD intermitente de alto flujo"],["hdhi","HD de alto flujo prolongada (SLED)"],["hp","Hemoperfusión con carbón"],["ha","Hemoadsorción (resina de poliestireno)"],["trrc","TRRC (HDFVVC 35 mL/kg/h)"],["tpe","Plasmaféresis (TPE, 1.2 volúmenes)"],["nada","Solo soporte y antídoto"]];

/* ---------- motor cinético (dos compartimentos, didáctico) ---------- */
function toxNum(x,d){const n=+x;return isFinite(n)?n:d}
function toxPmF(pm){return pm<=500?.95:pm<=1500?.7:pm<=5000?.45:pm<=15000?.2:.08} // paso por membrana de alto flujo
function toxKec(p){ // depuración extracorpórea (mL/min) por modalidad
 const qb=tCl(p.qb,50,500),qd=tCl(p.qd,0,900),fu=tCl(p.fu,.02,1),pf=toxPmF(p.pm);
 switch(p.mod){
  case "hd": return .55*Math.min(qb*.9,qd)*pf*fu;                 // 0.55 = dialisancia efectiva medida
  case "hdhi":return .55*Math.min(qb*.9,qd)*pf*fu*.85;            // Qb/Qd menores, pero muchas horas
  case "hp":  return qb*.8*(p.ads?1:.25);                         // el carbón adsorbe aunque esté unido a proteínas
  case "ha":  return qb*.6*(p.ads?1:.2);
  case "trrc":return Math.min(qb*.25,p.efl||40)*fu*(p.pm<=25000?1:.3);
  case "tpe": return 0;                                           // se modela aparte (recambio de plasma)
  default:    return 0}}
function toxSim(p){ // devuelve curvas y métricas
 const peso=tCl(toxNum(p.peso,70),20,200),vd=tCl(toxNum(p.vd,1),.05,200);
 const Vc=Math.max(2,Math.min(vd,.3)*peso),Vp=Math.max(.5,(vd-.3)*peso); // L
 const ke=Math.max(0,toxNum(p.ke,60))*(p.ren==="anu"?.05:p.ren==="lra"?.3:p.ren==="leve"?.7:1); // mL/min
 const ki=Math.max(2,toxNum(p.ki,80));                                   // mL/min entre compartimentos
 const kec=Math.max(0,toxKec(p)),tses=tCl(toxNum(p.tses,360),30,1440),horas=tCl(toxNum(p.horas,24),6,72);
 const tpe=p.mod==="tpe",fpl=tpe?1-Math.exp(-1.2):0;                      // fracción del plasma recambiada
 const c0=Math.max(.0001,toxNum(p.c0,100)),seg=Math.max(.00001,toxNum(p.seg,c0/5));
 const sim=(con)=>{let A=c0*Vc,B=c0*Vc*(Vp/Vc)*(p.eq===false?0:1),out=[],tmax=null,cmin=1e18,creb=0;
  const N=Math.round(horas*60);
  for(let t=0;t<=N;t++){const C=A/Vc;out.push(C);
   if(t<=tses){if(C<cmin)cmin=C}else if(C>creb&&t<=tses+180)creb=C;
   const act=con&&t<tses,k=act?kec:0;
   const jj=ki*(A/Vc-B/Vp)/1000;                                          // L/min × conc → masa/min
   let dA=-(ke/1000)*(A/Vc)-(k/1000)*(A/Vc)-jj,dB=jj;
   if(act&&tpe)dA-=A*fpl/Math.max(1,tses);                                 // TPE: un recambio repartido en la sesión
   A=Math.max(0,A+dA);B=Math.max(0,B+dB)}
  for(let t=out.length-1;t>=0;t--){if(out[t]>seg){tmax=t<out.length-1?t+1:null;break}if(t===0)tmax=0}
  return {c:out,tmax,cfin:out[Math.min(Math.round(tses),out.length-1)],creb}};
 const con=sim(true),sinT=sim(false);
 const ktot=ke+kec,burden=c0*(Vc+Vp);
 const i6=Math.min(360,con.c.length-1);
 const pct6=Math.min(99,100*Math.max(0,1-con.c[i6]/Math.max(1e-9,sinT.c[i6]))); // ventaja relativa sobre no tratar
 // % del contenido corporal removido por la técnica en 6 h (criterio primario EXTRIP)
 const masaEc=(()=>{let A=c0*Vc,B=c0*Vc*(Vp/Vc),m=0;for(let t=0;t<Math.min(360,tses);t++){const C=A/Vc;m+=(kec/1000)*C;const jj=ki*(A/Vc-B/Vp)/1000;A=Math.max(0,A-(ke/1000)*C-(kec/1000)*C-jj);B=Math.max(0,B+jj)}return m})();
 const pctCuerpo=Math.min(99,100*masaEc/Math.max(1e-9,burden));
 const grado=pctCuerpo>30?"dializable":pctCuerpo>10?"moderadamente dializable":pctCuerpo>3?"ligeramente dializable":"no dializable";
 const t12=(K)=>K>0?.693*Vc*1000/K:Infinity;
 const reb=con.cfin>0?Math.max(0,100*(con.creb-con.cfin)/con.cfin):0;
 return {peso,vd,Vc,Vp,ke,ki,kec,ktot,tses,horas,c0,seg,con,sin:sinT,pct6,pctCuerpo,grado,t12sin:t12(ke),t12con:t12(ktot),reb,
  ratio:ke>0?kec/ke:Infinity,aporte:ktot>0?100*kec/ktot:0,tsegCon:con.tmax,tsegSin:sinT.tmax,tpe}}

/* ---------- pantalla estilo monitor de depuración ---------- */
function toxPant(x,S,f,t,extra){
 const P=TPAL;t=t||0;x.fillStyle=P.scr;x.fillRect(0,0,320,192);
 const mod=(TOX_MODS.find(m=>m[0]===S.modo)||TOX_MODS[0])[1];
 toxPx(x,0,0,160,10,"#0b2338");toxTx(x,mod.slice(0,22).toUpperCase(),3,1.5,"#9fe8ff",9);
 const al=extra&&extra.al||[];const parp=al.length&&Math.floor(t/420)%2===0;
 if(al.length){toxPx(x,88,0,72,10,parp?"#7a1420":"#3a1018");toxTx(x,"⚠ "+al[0].slice(0,15),90,1.5,parp?"#ffd2d2":"#ff8d8d",9)}
 else toxTx(x,S.modo==="nada"?"SIN CIRCUITO":"EN TRATAMIENTO",108,1.5,S.modo==="nada"?P.dim:P.ok,9);
 // ---- circuito (izquierda) ----
 const viva=S.modo!=="nada";
 toxPx(x,3,66,26,16,"#1d3550");toxPx(x,5,68,22,12,"#2b4a6b");toxPx(x,14,60,4,8,"#d8d8d8");toxTx(x,"CVC",6,72,"#bcd8f0",8);
 const art=[[12,66],[12,28],[18,22]];
 if(viva){toxLn(x,[[12,66],[12,24],[18,20]],P.rojo,2);toxGotas(x,art,"#ffb3b3",t,220);
  toxPx(x,9,20,14,10,"#17283a");x.strokeStyle=P.rojo;x.lineWidth=3;x.beginPath();x.arc(32,48,10,0,7);x.stroke();
  const a=(t/260)%(Math.PI*2);for(let k=0;k<2;k++){x.fillStyle=P.rojo;x.beginPath();x.arc(32+Math.cos(a+k*Math.PI)*6,48+Math.sin(a+k*Math.PI)*6,3,0,7);x.fill()}}
 // cartucho / dializador
 const ads=S.modo==="hp"||S.modo==="ha",tpe=S.modo==="tpe";
 toxPx(x,36,18,14,48,"#132b40");toxPx(x,36,18,14,2,"#2b4a6b");toxPx(x,36,64,14,2,"#2b4a6b");
 if(ads){for(let i=0;i<22;i++){const gx=37+(i*7%12),gy=21+((i*13)%42);toxPx(x,gx,gy,2,2,i%3?"#3a4652":"#60707e")}
  const sat=tCl((extra&&extra.sat)||0,0,1);toxPx(x,36,18+48*(1-sat),14,Math.max(0,48*sat),"rgba(120,60,30,.45)");
  toxTx(x,"carbón",52,20,"#9aa3ad",8)}
 else if(tpe){toxPx(x,37,20,12,44,"#2a3550");for(let i=0;i<5;i++)toxPx(x,38,22+i*9,10,3,i%2?"#d8c58a":"#6f8aa3");toxTx(x,"plasma",52,20,"#e6d49a",8)}
 else {for(let i=0;i<5;i++)toxPx(x,38+i*2.4,20,1,44,"#c42a2c");toxTx(x,"filtro",52,20,"#9aa3ad",8)}
 if(viva&&!ads&&!tpe){toxLn(x,[[78,58],[50,58]],P.verde,2);toxLn(x,[[50,26],[78,26]],P.amar,2);
  toxGotas(x,[[78,58],[50,58]],"#bff5c8",t,300);toxGotas(x,[[50,26],[78,26]],"#fff2a8",t,300)}
 if(viva){toxLn(x,[[43,66],[43,78],[30,78],[30,72]],P.azul,2);toxGotas(x,[[43,66],[43,78],[32,78]],"#bcd8f0",t,220)}
 // ---- gráfica de concentración (derecha) ----
 const gx=84,gy=16,gw=74,gh=58;toxPx(x,gx,gy,gw,gh,"#0a1a2a","#2b4a6b");
 const R=extra&&extra.R;
 if(R){const n=R.sin.c.length-1,mx=Math.max(R.c0,R.sin.c[0])*1.05,esc=v=>gy+gh-Math.max(0,Math.min(gh,gh*v/mx));
  // nivel seguro
  const ys=esc(R.seg);x.strokeStyle="#2f5a3f";x.lineWidth=2;x.setLineDash([6,4]);x.beginPath();x.moveTo(gx*TOXK,ys*TOXK);x.lineTo((gx+gw)*TOXK,ys*TOXK);x.stroke();x.setLineDash([]);
  const curva=(arr,c)=>{const pts=[];for(let i=0;i<=gw;i++){const k=Math.round(i*n/gw);pts.push([gx+i,esc(arr[k])])}toxLn(x,pts,c,1.5)};
  curva(R.sin.c,"#6f8aa3");curva(R.con.c,"#4fd18b");
  // barra de sesión
  const wses=Math.max(1,gw*Math.min(1,R.tses/(R.horas*60)));toxPx(x,gx,gy+gh-1.5,wses,1.5,"#2f7de1");
  // cursor animado
  const cx=gx+(Math.floor(t/60)%gw);toxPx(x,cx,gy,1,gh,"rgba(255,255,255,.10)");
  toxTx(x,"sin",gx+gw-16,gy+2,"#6f8aa3",8);toxTx(x,"con",gx+gw-16,gy+10,"#4fd18b",8);
  toxTx(x,"seguro "+tN(R.seg,R.seg<1?2:R.seg<10?1:0),gx+1,gy+gh-9,"#4f9a6b",8);
  toxTx(x,tN(R.horas,0)+" h",gx+gw-12,gy+gh-9,"#6f8aa3",8)}
 toxTx(x,(f&&f.nom?f.nom:"tóxico").slice(0,18),gx,gy-8,"#9fe8ff",8);
 // ---- panel inferior ----
 toxPx(x,0,84,160,12,"#0b2338");
 if(R){toxTx(x,"Kec "+tN(R.kec,0),2,85.5,R.kec>R.ke?P.ok:P.warn,9);
  toxTx(x,"Kend "+tN(R.ke,0),38,85.5,"#9fe8ff",9);
  toxTx(x,"6 h "+tN(R.pctCuerpo,0)+"%",76,85.5,R.pctCuerpo>30?P.ok:R.pctCuerpo>10?P.warn:P.bad,9);
  toxTx(x,"reb "+tN(R.reb,0)+"%",114,85.5,R.reb>30?P.bad:R.reb>10?P.warn:P.ok,9)}
 else toxTx(x,"captura los datos",2,85.5,P.dim,9)}

/* ---------- 1. ¿SE DIALIZA? ---------- */
const TOX_SEM={id:"tox_sem",titulo:"¿Se dializa? Semáforo y ficha",
 intro:'Elige el tóxico (o captura sus propiedades) y mira la ficha EXTRIP, la técnica y la cinética. <b>Modelo didáctico:</b> decide con el nivel medido y la clínica.',
 campos:[{k:"tox",lab:"Tóxico",v:"litio",opts:TOX_FICHAS.map(f=>[f.id,f.nom])},
  {k:"modo",lab:"Técnica a simular",v:"hd",opts:TOX_MODS},
  {k:"ren",lab:"Función renal",v:"ok",opts:[["ok","Normal"],["leve","Reducida (TFG 30–60)"],["lra","LRA / TFG < 30"],["anu","Anuria o terapia dependiente"]]},
  {k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"nivel",lab:"Nivel actual del tóxico",v:0,step:.1},
  {k:"qb",lab:"Qb",u:"mL/min",v:350,step:25},{k:"qd",lab:"Qd (dializado)",u:"mL/min",v:500,step:50},
  {k:"tses",lab:"Duración de la sesión",u:"min",v:360,step:30},
  {k:"pm",lab:"Peso molecular (si capturas)",u:"Da",v:300,step:10},
  {k:"up",lab:"Unión a proteínas (si capturas)",u:"%",v:50,step:5},
  {k:"vd",lab:"Vd (si capturas)",u:"L/kg",v:1,step:.1},
  {k:"ke",lab:"Depuración endógena (si capturas)",u:"mL/min",v:60,step:5}],
 _p:v=>{const f=toxF(v.tox),prop=f.id==="propio";
  const pm=prop?Math.max(1,toxNum(v.pm,300)):f.pm,up=prop?tCl(toxNum(v.up,50),0,100):f.up;
  const fu=prop?Math.max(.02,1-up/100):(f.fut!=null?f.fut:1-f.up/100);
  const vd=prop?Math.max(.05,toxNum(v.vd,1)):f.vd,ke=prop?Math.max(0,toxNum(v.ke,60)):f.ke;
  const c0=toxNum(v.nivel,0)>0?+v.nivel:f.c0;
  const ads=/carbamaz|valproato|teofilina|barbit|fenitoina|salicil|paracet|paraquat|propio/.test(f.id);
  return {f,pm,up,fu,vd,ke,ki:f.ki||80,mod:v.modo||"hd",ren:v.ren||"ok",peso:toxNum(v.peso,70),qb:toxNum(v.qb,350),qd:toxNum(v.qd,500),
   tses:toxNum(v.tses,360),horas:24,c0,seg:f.seg,ads,efl:Math.round(35*toxNum(v.peso,70)/60)}},
 pantalla:(x,v)=>{const p=TOX_SEM._p(v);toxPant(x,{modo:p.mod},p.f,Date.now(),{R:toxSim(p),sat:.4})},
 anima:(x,v,t)=>{const p=TOX_SEM._p(v);toxPant(x,{modo:p.mod},p.f,t,{R:toxSim(p),sat:.3+.2*Math.sin(t/1200)})},
 calc:v=>{const p=TOX_SEM._p(v),R=toxSim(p),f=p.f,o=[];
  const niv=/NO DIALIZ/.test(f.grado)?"bad":/LIGERAMENTE/.test(f.grado)?"warn":/MODERAD/.test(f.grado)?"warn":"ok";
  o.push({lab:"EXTRIP: dializabilidad",val:f.grado,nivel:niv,nota:"Recomendación: "+f.rec+"."});
  o.push({lab:"Técnica preferida",val:f.mod,nivel:/Ninguna|NO/.test(f.mod)?"warn":"ok"});
  o.push({lab:"Estimación con estas propiedades",val:R.grado,nivel:R.pctCuerpo>30?"ok":R.pctCuerpo>10?"warn":"bad",
   nota:"Remueve "+tN(R.pctCuerpo,0)+" % del contenido corporal en 6 h. Cortes de EXTRIP: > 30 % dializable, 10–30 % moderada, 3–10 % ligera, < 3 % nula."});
  o.push({lab:"Depuración extracorpórea vs endógena",val:tN(R.kec,0)+" vs "+tN(R.ke,0),u:"mL/min",nivel:R.aporte>30?"ok":R.aporte>15?"warn":"bad",
   nota:"La técnica aporta "+tN(R.aporte,0)+" % de la depuración total. Por debajo de ~30 % casi nunca vale el catéter."});
  o.push({lab:"Vida media (sin / con la técnica)",val:tN(R.t12sin/60,1)+" h → "+(isFinite(R.t12con)?tN(R.t12con/60,1)+" h":"—"),nivel:R.t12con<R.t12sin/2?"ok":"warn",
   nota:"Compartimento central "+tN(R.Vc,1)+" L; periférico "+tN(R.Vp,1)+" L (Vd "+tN(p.vd,2)+" L/kg)."});
  const hs=t=>t==null?"no lo alcanza en "+tN(R.horas,0)+" h":tN(t/60,1)+" h";
  o.push({lab:"Tiempo hasta nivel seguro",val:hs(R.tsegCon)+" (sin técnica: "+hs(R.tsegSin)+")",nivel:R.tsegCon!=null?"ok":"warn",
   nota:"Cuenta el rebote: es el momento a partir del cual ya no vuelve a subir del nivel seguro ("+tN(R.seg,R.seg<1?2:R.seg<10?1:0)+" "+f.u+"), partiendo de "+tN(R.c0,R.c0<1?2:R.c0<10?1:0)+" "+f.u+"."});
  o.push({lab:"Rebote previsto al terminar",val:tN(R.reb,0),u:"%",nivel:R.reb>30?"bad":R.reb>10?"warn":"ok",nota:f.reb});
  const sinX=/paraquat|organof|dabi|propio/.test(f.id);
  o.push({lab:sinX?"Cuándo conectar (sin ficha EXTRIP)":"Criterios EXTRIP de inicio",val:f.ini.length+" criterios",nivel:"ok",nota:f.ini.join(" ")});
  o.push({lab:"Cuándo suspender",val:"ver nota",nivel:"ok",nota:f.fin});
  o.push({lab:"Antídoto y tratamiento que manda",val:"ver nota",nivel:"ok",nota:f.anti});
  o.push({lab:"Perla",val:"ver nota",nivel:"warn",nota:f.nota});
  if(f.nota2)o.push({lab:"Letra chica que cambia la conducta",val:"ver nota",nivel:"warn",nota:f.nota2});
  if(p.mod==="tpe")o.push({lab:"Plasmaféresis",val:"solo con unión > 90 % y Vd < 0.3 L/kg",nivel:"warn",nota:"Recambia plasma, no agua corporal: inútil si el Vd es grande. Opciones reales: tiroxina, amanitina (discutida), algunos inmunosupresores."});
  if(p.mod==="trrc")o.push({lab:"TRRC",val:"más lenta, menos rebote",nivel:"warn",nota:"Depuración de 25–45 mL/min: sirve si no toleras la HD o para seguir después de ella (litio, metformina, talio), no como primera opción en el tóxico grave."});
  return o},
 formula:'<b>Modelo de dos compartimentos</b>: V<sub>c</sub> = mín(Vd, 0.3)·peso; V<sub>p</sub> = (Vd − 0.3)·peso; intercambio K<sub>i</sub>·(C<sub>c</sub> − C<sub>p</sub>).<br>'+
  '<b>HD</b>: K ≈ 0.55 × mín(0.9·Qb, Qd) × factor de PM × fracción libre. El 0.55 calibra la <i>dialisancia real</i> medida en los estudios de EXTRIP (litio 120–170, teofilina ~100, dabigatrán ~110 mL/min), muy por debajo del aclaramiento teórico de urea. Factor de PM (alto flujo): ≤ 500 Da 0.95; 1 500 Da 0.70; 5 000 Da 0.45; 15 000 Da 0.20.<br>'+
  '<b>Hemoperfusión / hemoadsorción</b>: K ≈ 0.6–0.8·Qb si el tóxico se adsorbe, con saturación del cartucho a las 2–4 h.<br>'+
  '<b>TRRC</b>: K ≈ flujo de efluente × fracción libre. <b>TPE</b>: remueve el plasma, no el agua corporal.<br>'+
  '<b>Rebote</b> = (pico en las 3 h siguientes − nivel al terminar) / nivel al terminar. Solo cuenta la redistribución desde el tejido: el rebote por <b>absorción prolongada</b> (carbamazepina con bezoar, salicilato con concreciones) o por <b>reunión a proteínas</b> (valproato) no aparece en la curva, aunque sea el que te sorprende en la cama. El <b>tiempo hasta nivel seguro</b> es el instante tras el cual ya no vuelve a rebasarlo.<br>'+
  '<b>Dializabilidad</b> (criterio primario de EXTRIP): % del contenido corporal removido en 6 h — > 30 % dializable, 10–30 % moderada, 3–10 % ligera, < 3 % nula.<br>'+
  '<small>La unión a proteínas que usa el cálculo es la fracción libre <b>a concentraciones tóxicas</b> (saturable en valproato, salicilatos, carbamazepina y fenitoína), por eso se dializan mejor de lo que su ficha de farmacología sugiere.</small>',
 ref:"Lavergne, Clin Toxicol 2012;50:403 (metodología) · Ghannoum, Kidney Int 2018;94:682 · fichas EXTRIP por tóxico (ver cada resultado)"};

/* ---------- 2. ELECCIÓN DE TÉCNICA Y HEMOADSORCIÓN ---------- */
const TOX_TEC={id:"tox_tec",titulo:"Qué técnica: difusión, adsorción o recambio",
 intro:'Compara técnicas con las propiedades del tóxico y el estado del paciente. Incluye lo que hoy se sabe de la <b>hemoadsorción</b>: poca evidencia y mucho mercado.',
 campos:[{k:"pm",lab:"Peso molecular",u:"Da",v:400,step:50},{k:"up",lab:"Unión a proteínas",u:"%",v:50,step:5},
  {k:"vd",lab:"Volumen de distribución",u:"L/kg",v:1,step:.1},{k:"ke",lab:"Depuración endógena",u:"mL/min",v:60,step:5},
  {k:"peso",lab:"Peso",u:"kg",v:70,step:1},{k:"pas",lab:"TA sistólica",u:"mmHg",v:110,step:5},
  {k:"ads",lab:"¿Se adsorbe al carbón o a la resina?",v:"si",opts:[["si","Sí (orgánico, liposoluble)"],["no","No (ion pequeño: litio, metanol)"]]},
  {k:"hd",lab:"¿Hay HD disponible ya?",v:"si",opts:[["si","Sí"],["no","No (solo TRRC)"]]},
  {k:"atb",lab:"¿Lleva antibióticos o antiepilépticos clave?",v:"si",opts:[["si","Sí"],["no","No"]]},
  {k:"qb",lab:"Qb posible",u:"mL/min",v:300,step:25},{k:"qd",lab:"Qd posible",u:"mL/min",v:500,step:50}],
 calc:v=>{const peso=toxNum(v.peso,70),pm=Math.max(1,toxNum(v.pm,400)),up=tCl(toxNum(v.up,50),0,100),fu=Math.max(.02,1-up/100);
  const vd=Math.max(.05,toxNum(v.vd,1)),ke=Math.max(0,toxNum(v.ke,60)),ads=v.ads!=="no",o=[];
  const base={pm,fu,vd,ke,ki:80,peso,qb:toxNum(v.qb,300),qd:toxNum(v.qd,500),tses:360,c0:100,seg:20,ads,efl:Math.round(35*peso/60),ren:"ok"};
  const K=m=>toxKec(Object.assign({},base,{mod:m}));
  const khd=K("hd"),khp=K("hp"),kha=K("ha"),ktr=K("trrc");
  o.push({lab:"HD intermitente de alto flujo",val:khd,u:"mL/min",d:0,nivel:khd>=ke?"ok":"warn",
   nota:"Primera opción en casi toda la lista EXTRIP: Qb y Qd altos, filtro grande, sin límite de saturación."});
  o.push({lab:"Hemoperfusión con carbón",val:khp,u:"mL/min",d:0,nivel:ads&&khp>khd?"ok":"warn",
   nota:ads?"Adsorbe aunque esté unido a proteínas, pero el cartucho se satura en 2–4 h y cuesta plaquetas, calcio y glucosa. Hoy es alternativa cuando no hay HD.":"Un ion pequeño e hidrosoluble no se adsorbe: aquí no sirve."});
  o.push({lab:"Hemoadsorción (resina)",val:kha,u:"mL/min",d:0,nivel:"warn",
   nota:"Depuración parecida a la del carbón para moléculas medianas, pero la evidencia en intoxicación es de muy baja calidad (series y casos). No la pongas en lugar de la HD cuando EXTRIP recomienda HD."});
  o.push({lab:"TRRC",val:ktr,u:"mL/min",d:0,nivel:ktr>=ke?"warn":"bad",
   nota:"Lenta pero continua: útil si la TA no aguanta la HD ("+(toxNum(v.pas,110)<90?"es tu caso":"hoy no es el caso")+") o para seguir después de la sesión y frenar el rebote."});
  o.push({lab:"Plasmaféresis (TPE)",val:up>90&&vd<.3?"puede tener sentido":"no tiene sentido",nivel:up>90&&vd<.3?"warn":"bad",
   nota:"Solo con unión > 90 % y Vd pequeño (tiroxina, algunos inmunosupresores). No sirve si el Vd es grande: recambias plasma, no tejido."});
  o.push({lab:"MARS / diálisis con albúmina",val:vd<1&&up>90?"opción de rescate":"no indicada",nivel:"warn",
   nota:"Mueve tóxicos muy unidos a albúmina (amanitina, fenitoína, algunos en falla hepática), pero no hay evidencia de beneficio en desenlaces: cara, compleja y solo en centros con experiencia."});
  const rec=(()=>{if(vd>5&&up>90)return "Ninguna técnica: Vd y unión enormes (ve antídoto y soporte)";
   if(v.hd==="no")return ads?"Hemoperfusión o TRRC mientras consigues HD":"TRRC mientras consigues HD";
   if(toxNum(v.pas,110)<85)return "TRRC o SLED: la HD clásica no la tolera";
   return khp>khd*1.3&&ads?"HD de alto flujo (o hemoperfusión si está disponible y el nivel es extremo)":"HD intermitente de alto flujo"})();
  o.push({lab:"Sugerencia",val:rec,nivel:/Ninguna/.test(rec)?"bad":"ok",nota:"Antes de conectar: ¿hay antídoto mejor?, ¿el tóxico causa daño irreversible?, ¿el aporte extracorpóreo supera 30 % de la depuración total?"});
  if(v.atb!=="no")o.push({lab:"Ojo: también quitas fármacos útiles",val:"ajusta dosis",nivel:"bad",
   nota:"Los adsorbentes y la HD remueven vancomicina, linezolid, aminoglucósidos, piperacilina, antiepilépticos, NAC, piridoxina, folínico y carnitina. Dosifica después de la sesión y monitoriza niveles."});
  o.push({lab:"Aporte total sobre la depuración endógena",val:ke>0?Math.max(khd,ads?khp:0,ktr)/ke:Infinity,d:1,u:"veces",nivel:"ok",
   nota:"Regla práctica: si la técnica no suma al menos 30 % a la depuración total, no cambia la evolución."});
  return o},
 formula:'<b>Difusión (HD)</b>: solo la fracción libre y pequeña. <b>Adsorción (carbón o resina)</b>: la molécula se pega al sorbente, así que también quita lo unido a proteínas, pero se satura.<br>'+
  '<b>Convección (TRRC)</b>: arrastra con el ultrafiltrado; depende del flujo de efluente. <b>Recambio (TPE)</b>: cambia plasma completo, útil solo con Vd pequeño y unión alta.<br>'+
  '<b>Albúmina (MARS)</b>: dializado con albúmina que capta lo muy unido.<br><small>Evidencia: la hemoadsorción no mostró beneficio en sepsis ni en ECMO por COVID (CYCOV: peor supervivencia); la hemoperfusión con polimixina B fue negativa (EUPHRATES). En intoxicación, todo es serie de casos.</small>',
 ref:"Ghannoum, Kidney Int 2018;94:682 · Kenda, Antibiotics 2026;15:409 · Supady, Lancet Respir Med 2021;9:755 · Dellinger, JAMA 2018;320:1455 · Chen, Crit Care Med 2023;51:1777"};

/* ---------- 3. CASOS ---------- */
const toxSt=o=>Object.assign({niv:"—",neuro:"alerta",ph:7.4,k:4,pas:120,fc:88,est:"estable",modo:"nada",horas:0,lv:"ok"},o||{});
function toxMon(st){return [["Nivel del tóxico",String(st.niv),st.lv||"ok"],["Neurológico",st.neuro,/alerta|despiert|mejor/.test(st.neuro)?"ok":"warn"],
 ["pH",tN(st.ph,2),st.ph<7.2?"bad":st.ph<7.3?"warn":"ok"],["K⁺",tN(st.k,1)+" mmol/L",st.k<3||st.k>5.5?"warn":"ok"],
 ["TA / FC",st.pas+" / "+st.fc,st.pas<90?"bad":st.pas<105?"warn":"ok"],["Estado",st.est,/estable|mejor|extubad/.test(st.est)?"ok":"warn"]]}
const toxCv=(x,st)=>{const f=toxF(st.fid||"litio"),c0=+st.nivn||f.c0;
 const R=toxSim({f,pm:f.pm,fu:f.fut!=null?f.fut:1-f.up/100,vd:f.vd,ke:f.ke,ki:f.ki,mod:st.modo==="nada"?"nada":st.modo,ren:st.ren||"ok",
  peso:st.peso||70,qb:350,qd:500,tses:360,c0,seg:f.seg,ads:!!st.ads,efl:40,horas:24});
 toxPant(x,{modo:st.modo},f,Date.now(),{R,al:st.al||[],sat:.4})};
const D=(a,b)=>a+'<details class="small"><summary>Ver más</summary>'+b+'</details>';

const TOX_CASOS=[
{id:"tox_c1",titulo:"Litio crónico: el nivel no manda",
 intro:'Mujer de 68 años con litio desde hace 20 años. Empezó enalapril e ibuprofeno. Llega con temblor grueso, ataxia y confusión. Li⁺ 2.6 mEq/L, creatinina 2.4 mg/dL.',
 st:toxSt({fid:"litio",niv:"Li 2.6 mEq/L",nivn:2.6,neuro:"confusa, ataxia",pas:112,fc:96,ren:"lra",est:"deshidratada",peso:62}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"¿Qué haces con un nivel de solo 2.6?",
  op:[
   {t:"Suspender el litio, hidratar y repetir el nivel en seis horas",pts:1,sig:"n2",ef:s=>{s.est="hidratada";s.niv="Li 2.4 mEq/L";s.nivn=2.4},fb:"Es el primer paso, pero en la crónica el nivel subestima el contenido cerebral y la neurotoxicidad ya está instalada."},
   {t:"Dializar: hay LRA y neurotoxicidad, el nivel pesa menos aquí",pts:2,sig:"n2",ef:s=>{s.modo="hd";s.est="en hemodiálisis";s.niv="Li 1.4 mEq/L";s.nivn=1.4},fb:D("Correcto: con alteración de la conciencia EXTRIP recomienda tratamiento extracorpóreo sea cual sea el nivel (1D).","En la intoxicación crónica el litio intracelular es alto y el riesgo de SILENT (secuela cerebelosa persistente) es real. La LRA además impide que el riñón lo elimine.")},
   {t:"Esperar a que el nivel pase de 4.0 mEq/L para indicar la diálisis",pts:0,sig:"n2",ef:s=>{s.neuro="estuporosa";s.est="empeora";s.lv="warn"},fb:"El corte de 4.0 aplica a la LRA sin clínica. Con confusión y convulsiones el nivel deja de mandar."}]},
  n2:{t:"Va en hemodiálisis de 4 h. ¿Cómo la terminas?",
  op:[
   {t:"Suspender al llegar a Li⁺ 1.0 y medir de nuevo a las 6–12 h",pts:2,sig:"n3",ef:s=>{s.niv="Li 1.0 → rebote 1.6";s.nivn=1.6;s.est="rebote esperado"},fb:D("Exacto: hay que continuar hasta mejoría clínica o Li⁺ < 1.0, y luego vigilar el rebote (1D).","Si no puedes medir el nivel, EXTRIP pide un mínimo de 6 h de tratamiento. El rebote viene del compartimento intracelular, que se vacía lento.")},
   {t:"Terminar a las 4 h porque el nivel plasmático ya bajó de 1.0",pts:1,sig:"n3",ef:s=>{s.niv="Li 1.8 a las 8 h";s.nivn=1.8;s.est="vuelve a confundirse";s.lv="warn"},fb:"El nivel plasmático baja rápido y rebota: sin medir después puedes mandarla a piso en plena recarga."},
   {t:"Continuar la diálisis 12 h seguidas para evitar cualquier rebote",pts:1,sig:"n3",ef:s=>{s.niv="Li 0.6";s.nivn=.6;s.est="estable, catéter 12 h"},fb:"Funciona, pero una TRRC después de la sesión consigue lo mismo con menos tiempo de máquina ocupada."}]},
  n3:{t:"A las 8 h el litio rebotó a 1.8 y vuelve a estar confusa. ¿Qué sigue?",
  op:[
   {t:"Segunda sesión de HD, o TRRC seguida si no hay máquina libre",pts:2,sig:"fin",ef:s=>{s.modo="trrc";s.niv="Li 0.8";s.nivn=.8;s.neuro="despierta";s.est="mejorando"},fb:"Así es: el rebote se trata con otra sesión o con TRRC continua, que es la alternativa aceptable (1D)."},
   {t:"Solo hidratar con salina y repetir el nivel por la mañana",pts:0,sig:"fin",ef:s=>{s.niv="Li 1.7";s.nivn=1.7;s.neuro="ataxia persistente";s.est="secuela";s.lv="bad"},fb:"Con LRA el riñón no lo saca: la ataxia puede quedarse (SILENT)."},
   {t:"Reiniciar el litio a dosis baja porque la ataxia puede ser abstinencia",pts:0,sig:"fin",ef:s=>{s.niv="Li 2.1";s.nivn=2.1;s.neuro="peor";s.est="deterioro";s.lv="bad"},fb:"El litio no da abstinencia aguda. Reiniciarlo con LRA solo recarga el cuadro."}]}},
 fin:s=>"Litio crónico: la clínica neurológica indica la diálisis aunque el nivel sea 'solo' 2.5. Siempre mide después: el rebote es la regla.",
 ref:"Decker, CJASN 2015;10:875 (EXTRIP litio) · Adityanjee, Clin Neuropharmacol 2005;28:38 (SILENT)"},

{id:"tox_c2",titulo:"Litio agudo en paciente con riñón sano",
 intro:'Hombre de 24 años, ingesta de 60 tabletas de carbonato de litio hace 4 h. Vómito, temblor leve, alerta. Li⁺ 4.2 mEq/L, creatinina 0.8 mg/dL, diuresis buena.',
 st:toxSt({fid:"litio",niv:"Li 4.2 mEq/L",nivn:4.2,neuro:"alerta, temblor",pas:124,fc:92,est:"vómito",peso:70}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"Nivel de 4.2 con riñón sano y sin clínica neurológica grave. ¿Dializas?",
  op:[
   {t:"No: hidrato, vigilo niveles seriados y reevalúo la clínica",pts:2,sig:"n2",ef:s=>{s.est="con salina";s.niv="Li 3.1 a las 6 h";s.nivn=3.1},fb:D("Razonable: el corte de 4.0 aplica a la función renal alterada; aquí el riñón lo está depurando.","En la ingesta aguda el litio aún no ha entrado al intracelular: nivel alto con poca clínica. Lo que decide es la curva del nivel y el estado neurológico.")},
   {t:"Sí, de inmediato: cualquier nivel mayor de 4.0 obliga a dializar",pts:0,sig:"n2",ef:s=>{s.modo="hd";s.est="catéter yugular";s.niv="Li 1.2";s.nivn=1.2},fb:"El criterio de > 4.0 va con función renal alterada. Aquí pones un catéter que quizá no hacía falta."},
   {t:"Lavado gástrico con carbón activado y después decido",pts:0,sig:"n2",ef:s=>{s.est="broncoaspira";s.lv="warn";s.neuro="somnoliento"},fb:"El carbón no adsorbe litio. El irrigado intestinal con polietilenglicol sí se considera en liberación prolongada."}]},
  n2:{t:"A las 12 h el litio está en 3.6 y empieza a desorientarse. ¿Ahora?",
  op:[
   {t:"Hemodiálisis: la confusión con nivel alto ya es criterio",pts:2,sig:"fin",ef:s=>{s.modo="hd";s.niv="Li 1.0";s.nivn=1;s.neuro="mejora";s.est="en hemodiálisis"},fb:"Correcto. EXTRIP sugiere tratamiento con confusión importante o nivel > 5.0, y lo recomienda con alteración de la conciencia."},
   {t:"Seguir con salina y medir cada 4 h; el riñón lo sacará solo",pts:1,sig:"fin",ef:s=>{s.niv="Li 2.9";s.nivn=2.9;s.neuro="confusión fluctuante";s.est="lento"},fb:"Puede acabar bien, pero el tiempo previsto a < 1.0 supera 36 h: ese también es criterio para dializar."},
   {t:"Forzar diuresis con furosemida para que elimine más rápido",pts:0,sig:"fin",ef:s=>{s.niv="Li 4.0";s.nivn=4;s.est="hipovolémico";s.k=3.1;s.lv="bad"},fb:"La furosemida y las tiazidas retienen litio: depleción de sodio igual a más reabsorción proximal."}]}},
 fin:s=>"Aguda pura: nivel alto, clínica pobre y riñón que depura. Lo que cambia la conducta es la neurología o un tiempo previsto a < 1.0 mEq/L mayor de 36 h.",
 ref:"Decker, CJASN 2015;10:875 · Buckley, Br J Clin Pharmacol 2020;86:999"},

{id:"tox_c3",titulo:"Valproato con hiperamonemia",
 intro:'Mujer de 31 años, ingesta de 30 g de valproato. Coma, intubada. Nivel 1 450 mg/L, amonio 180 µmol/L, pH 7.12, lactato 5.',
 st:toxSt({fid:"valproato",niv:"VPA 1450 mg/L",nivn:1450,neuro:"coma, intubada",ph:7.12,k:3.2,pas:98,fc:104,est:"amonio 180",lv:"bad"}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"¿Qué indicas además del soporte?",
  op:[
   {t:"Carnitina IV y hemodiálisis: cumple varios criterios EXTRIP",pts:2,sig:"n2",ef:s=>{s.modo="hd";s.niv="VPA 420 mg/L";s.nivn=420;s.ph=7.28;s.est="amonio 120"},fb:D("Correcto: nivel > 1300 mg/L lo recomienda (1D); coma con ventilación, hiperamonemia y pH ≤ 7.10 lo sugieren (2D).","L-carnitina 100 mg/kg IV (máximo 6 g) y luego 15 mg/kg c/4 h. La HD intermitente es la técnica preferida; HP o TRRC si no hay HD.")},
   {t:"Solo carnitina y carbón activado; el valproato se une 90 % a proteínas",pts:0,sig:"n2",ef:s=>{s.neuro="coma profundo";s.est="edema cerebral";s.lv="bad"},fb:"La unión se satura a niveles tóxicos: la fracción libre llega a 30 % o más y por eso es moderadamente dializable."},
   {t:"Hemoperfusión con carbón porque adsorbe lo unido a proteínas",pts:1,sig:"n2",ef:s=>{s.modo="hp";s.niv="VPA 500 mg/L";s.nivn=500;s.ph=7.24;s.est="plaquetas 90 mil"},fb:"Es alternativa válida si no hay HD, pero el cartucho se satura y cuesta plaquetas; EXTRIP prefiere la HD."}]},
  n2:{t:"A las 4 h el nivel es 420 y sigue en coma. ¿Hasta cuándo dializas?",
  op:[
   {t:"Hasta mejoría clínica o nivel de 50–100 mg/L con amonio",pts:2,sig:"fin",ef:s=>{s.niv="VPA 90 mg/L";s.nivn=90;s.neuro="despierta, extubada";s.ph=7.38;s.est="amonio 45"},fb:"Así es: mejoría clínica (1D) o nivel de 50–100 mg/L (2D). El amonio baja después del nivel."},
   {t:"Suspender ahora: 420 mg/L ya está por debajo del umbral de 900",pts:1,sig:"fin",ef:s=>{s.niv="VPA 380 mg/L";s.nivn=380;s.neuro="sigue en coma";s.est="amonio 150"},fb:"El criterio de suspensión no es el de inicio: sigue en coma y con hiperamonemia."},
   {t:"Cambiar a TRRC por 48 h para evitar por completo el rebote",pts:1,sig:"fin",ef:s=>{s.modo="trrc";s.niv="VPA 150 mg/L";s.nivn=150;s.neuro="despierta lento";s.est="estable"},fb:"Aceptable como continuación, pero depura menos: el coma se prolonga más de lo necesario."}]}},
 fin:s=>"Valproato: la unión a proteínas saturable lo vuelve dializable en intoxicación. Carnitina para la hiperamonemia, HD para el nivel y el coma.",
 ref:"Ghannoum, Clin Toxicol 2015;53:454 (EXTRIP valproato)"},

{id:"tox_c4",titulo:"Carbamazepina: el nivel que sigue subiendo",
 intro:'Varón de 19 años con carbamazepina de liberación prolongada. A las 8 h: nivel 38 mg/L, somnoliento, nistagmo, QRS 112 ms, Na 128.',
 st:toxSt({fid:"carbamaz",niv:"CBZ 38 mg/L",nivn:38,neuro:"somnoliento, nistagmo",k:3.8,pas:104,fc:112,est:"QRS 112 ms, Na 128",lv:"warn"}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"Primer movimiento",
  op:[
   {t:"Carbón activado multidosis y vigilar la neurología y el QRS",pts:2,sig:"n2",ef:s=>{s.est="carbón c/4 h, QRS 108";s.niv="CBZ 44 mg/L";s.nivn=44},fb:D("Correcto para empezar: el carbón multidosis interrumpe la circulación enterohepática y la absorción prolongada.","En la liberación prolongada el nivel sigue subiendo horas después. Bicarbonato si el QRS pasa de 100–120 ms.")},
   {t:"Hemodiálisis de entrada porque el nivel es mayor de 30 mg/L",pts:0,sig:"n2",ef:s=>{s.modo="hd";s.niv="CBZ 22 mg/L";s.nivn=22;s.est="catéter femoral"},fb:"No hay un nivel de corte: EXTRIP sugiere el tratamiento extracorpóreo por la gravedad clínica, no por el número."},
   {t:"Hemoadsorción porque se une 75 % a proteínas y es lo moderno",pts:0,sig:"n2",ef:s=>{s.modo="ha";s.niv="CBZ 30 mg/L";s.nivn=30;s.est="cartucho, sin evidencia"},fb:"Hay casos publicados, pero la evidencia es muy pobre y EXTRIP prefiere HD. Primero el carbón multidosis."}]},
  n2:{t:"A las 14 h: nivel 52 mg/L, dos crisis convulsivas y QRS 130 ms. ¿Ahora?",
  op:[
   {t:"Hemodiálisis con bicarbonato y carbón multidosis",pts:2,sig:"n3",ef:s=>{s.modo="hd";s.niv="CBZ 18 mg/L";s.nivn=18;s.est="QRS 102, sin crisis";s.neuro="sedado"},fb:D("Correcto: convulsiones refractarias y arritmias letales son recomendación fuerte (1D), igual que mantener el carbón multidosis.","También se sugiere con coma o ventilación mecánica (2D) y con toxicidad que persiste pese al carbón (2D).")},
   {t:"Doblar la dosis de carbón y añadir levetiracetam, sin diálisis",pts:1,sig:"n3",ef:s=>{s.niv="CBZ 48 mg/L";s.nivn=48;s.est="QRS 128";s.neuro="otra crisis";s.lv="bad"},fb:"El carbón solo ya falló: el nivel sigue subiendo y las crisis se repiten. Ese es justo el criterio para dializar."},
   {t:"Plasmaféresis: la carbamazepina viaja unida a la albúmina",pts:0,sig:"n3",ef:s=>{s.niv="CBZ 44 mg/L";s.nivn=44;s.est="sin cambio";s.lv="bad"},fb:"Con Vd de 1.4 L/kg el recambio de plasma casi no mueve el contenido corporal."}]},
  n3:{t:"Lleva 4 h de HD, nivel 18 mg/L y ya no convulsiona. ¿Terminas?",
  op:[
   {t:"Sí, pero mido otra vez a las 4–6 h por la absorción lenta",pts:2,sig:"fin",ef:s=>{s.modo="nada";s.niv="CBZ 21 → 12 mg/L";s.nivn=12;s.neuro="despierta";s.est="estable"},fb:"Correcto: se suspende con mejoría clínica (1D) o nivel < 10 mg/L (2D), y el rebote por bezoar es clásico."},
   {t:"Sí, y alta a piso sin medir otra vez porque ya mejoró",pts:0,sig:"fin",ef:s=>{s.niv="CBZ 34 mg/L";s.nivn=34;s.neuro="vuelve a convulsionar";s.est="regresa a UCI";s.lv="bad"},fb:"La liberación prolongada rebota: sin control del nivel el paciente vuelve peor."},
   {t:"No, continúo 4 h más hasta tener un nivel menor de 5 mg/L",pts:1,sig:"fin",ef:s=>{s.niv="CBZ 7 mg/L";s.nivn=7;s.neuro="despierta";s.est="8 h de catéter"},fb:"No hace daño, pero el criterio es clínica o < 10 mg/L: estás alargando el catéter sin ganancia."}]}},
 fin:s=>"Carbamazepina: carbón multidosis siempre; la diálisis entra por convulsiones refractarias, arritmia, coma o nivel que sube pese al carbón. Mide después.",
 ref:"Ghannoum, Clin Toxicol 2014;52:993 (EXTRIP carbamazepina)"},

{id:"tox_c5",titulo:"Teofilina con convulsiones",
 intro:'Mujer de 71 años con EPOC que tomó de más su teofilina por varios días. Convulsión tónico-clónica, vómito, FC 148, K 2.7, nivel 68 mg/L.',
 st:toxSt({fid:"teofilina",niv:"teofilina 68 mg/L",nivn:68,neuro:"poscrítica",k:2.7,pas:96,fc:148,est:"vómito, temblor",lv:"bad"}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"Intoxicación crónica con convulsión. ¿Qué haces?",
  op:[
   {t:"Hemodiálisis urgente, benzodiacepinas y reponer potasio",pts:2,sig:"n2",ef:s=>{s.modo="hd";s.niv="teofilina 24 mg/L";s.nivn=24;s.k=3.4;s.fc=118;s.est="sin crisis"},fb:D("Correcto: las convulsiones son indicación (1D) y en la crónica el corte baja a 60 mg/L, o 50 si es mayor de 60 años (2D).","La teofilina es dializable con evidencia A. La HD intermitente es la preferida (1C); la hemoperfusión es alternativa si no hay HD.")},
   {t:"Esperar: en la crónica el corte para dializar es 100 mg/L",pts:0,sig:"n2",ef:s=>{s.neuro="estado epiléptico";s.est="arritmia";s.lv="bad"},fb:"El corte de 100 mg/L es para la intoxicación aguda. En la crónica el daño aparece con niveles mucho menores."},
   {t:"Fenitoína para las crisis y carbón multidosis, sin circuito",pts:0,sig:"n2",ef:s=>{s.neuro="crisis repetidas";s.est="hipotensión";s.pas=84;s.lv="bad"},fb:"La fenitoína no sirve en las convulsiones por teofilina. El carbón multidosis sí, pero no basta con convulsiones."}]},
  n2:{t:"Taquicardia de 118 con TA de 96. ¿Qué agregas?",
  op:[
   {t:"Esmolol en infusión y seguir reponiendo potasio con cuidado",pts:2,sig:"fin",ef:s=>{s.fc=96;s.pas=108;s.k=3.8;s.est="mejor"},fb:"Correcto: el cuadro es β-adrenérgico; el β-bloqueo de vida media corta revierte taquicardia e hipotensión. El K bajo es por redistribución."},
   {t:"Amiodarona en bolo para controlar la frecuencia cardiaca",pts:0,sig:"fin",ef:s=>{s.pas=78;s.est="hipotensión grave";s.lv="bad"},fb:"Hipotensa más y no corrige el mecanismo adrenérgico."},
   {t:"Reponer potasio agresivamente hasta llegar a 4.5 mmol/L",pts:1,sig:"fin",ef:s=>{s.k=5.6;s.est="hiperpotasemia al mejorar";s.lv="warn"},fb:"Es redistribución, no déficit: al revertir la toxicidad el potasio regresa y puedes provocar hiperpotasemia."}]}},
 fin:s=>"Teofilina: dializable (evidencia A). En la crónica basta un nivel mucho menor, y las convulsiones por sí solas indican el tratamiento extracorpóreo.",
 ref:"Ghannoum, Clin Toxicol 2015;53:215 (EXTRIP teofilina)"},

{id:"tox_c6",titulo:"Dabigatrán con sangrado y LRA",
 intro:'Hombre de 79 años con fibrilación auricular y dabigatrán 150 mg c/12 h. Gastroenteritis, creatinina de 1.1 a 3.8 mg/dL. Melena, Hb 7.1, TTP 86 s.',
 st:toxSt({fid:"dabi",niv:"dabigatrán ≈ 600 ng/mL",nivn:600,neuro:"alerta",k:5.1,pas:94,fc:108,ren:"lra",est:"melena activa",lv:"bad"}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"Sangrado que amenaza la vida. ¿Primera medida?",
  op:[
   {t:"Idarucizumab 5 g IV, transfundir y buscar el sangrado",pts:2,sig:"n2",ef:s=>{s.niv="dabigatrán no detectable";s.nivn=50;s.est="TTP 32 s, sangrado cede";s.pas=108},fb:D("Correcto: el antídoto revierte en minutos y evita puncionar una yugular en alguien que sangra.","El dabigatrán se dializa bien (35 % de unión, Vd 1 L/kg), pero el antídoto va primero cuando existe. Apixabán y rivaroxabán no se dializan.")},
   {t:"Hemodiálisis de 4 h: remueve cerca de la mitad del fármaco",pts:1,sig:"n2",ef:s=>{s.modo="hd";s.niv="dabigatrán ≈ 260 ng/mL";s.nivn=260;s.est="sangrado por el sitio del catéter"},fb:"Es la opción si no hay idarucizumab (remueve 49–59 % en 4 h), pero implica un catéter en un paciente anticoagulado."},
   {t:"Plasma fresco congelado y vitamina K mientras se decide",pts:0,sig:"n2",ef:s=>{s.est="sigue sangrando";s.lv="bad";s.pas=86},fb:"El dabigatrán es inhibidor directo de trombina: ni el plasma ni la vitamina K lo revierten."}]},
  n2:{t:"A las 14 h el TTP vuelve a alargarse y reaparece la melena. ¿Qué piensas?",
  op:[
   {t:"Rebote por LRA: repetir idarucizumab y valorar HD por el nivel",pts:2,sig:"fin",ef:s=>{s.modo="hd";s.niv="dabigatrán bajo";s.nivn=60;s.est="hemostasia, K 4.6";s.k=4.6},fb:"Correcto: con anuria el fármaco se reacumula desde el tejido; está descrito el rebote tras el antídoto y tras la sesión (10–16 %)."},
   {t:"Reiniciar el dabigatrán a dosis reducida para evitar un ictus",pts:0,sig:"fin",ef:s=>{s.est="hemorragia mayor";s.lv="bad";s.pas=80},fb:"Con LRA y sangrado activo no se reinicia: se suspende y se replantea la anticoagulación después."},
   {t:"Solo transfundir y esperar: la vida media terminará por caer",pts:1,sig:"fin",ef:s=>{s.est="sangra menos, Hb 6.8";s.lv="warn"},fb:"Sin riñón, la vida media se alarga mucho: esperar significa seguir sangrando por horas."}]}},
 fin:s=>"Dabigatrán: no hay recomendación EXTRIP publicada. Antídoto primero; la HD es el plan B y además trata la LRA que causó la acumulación. Vigila el rebote.",
 ref:"Khadzhynov, Thromb Haemost 2013;109:596 · Peetermans, Clin Toxicol 2016;54:644"},

{id:"tox_c7",titulo:"Metotrexato con LRA: glucarpidasa, no diálisis",
 intro:'Varón de 16 años con osteosarcoma, metotrexato a dosis altas. A las 42 h el nivel es 18 µmol/L y la creatinina subió de 0.7 a 2.6 mg/dL. Mucositis, oliguria.',
 st:toxSt({fid:"mtx",niv:"MTX 18 µmol/L (42 h)",nivn:18,neuro:"alerta",k:4.4,pas:112,fc:98,ren:"lra",est:"mucositis, oliguria",lv:"bad"}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"¿Qué indicas?",
  op:[
   {t:"Glucarpidasa, folínico a dosis altas e hidratación alcalina",pts:2,sig:"n2",ef:s=>{s.niv="MTX 0.4 µmol/L";s.nivn=.4;s.est="folínico c/6 h"},fb:D("Correcto: con LRA y nivel > 10 µmol/L a las 42 h está indicada la glucarpidasa, y antes de las 48–60 h.","EXTRIP recomienda NO dializar cuando se da glucarpidasa y sugiere no dializar aunque no la haya: la diálisis remueve folínico y el metotrexato rebota desde las células.")},
   {t:"Hemodiálisis diaria porque es moderadamente dializable",pts:0,sig:"n2",ef:s=>{s.modo="hd";s.niv="MTX 7 → rebote 13 µmol/L";s.nivn=13;s.est="mielosupresión";s.lv="bad"},fb:"Baja el nivel unas horas y rebota; además quita folínico. EXTRIP recomienda explícitamente no hacerlo."},
   {t:"Solo subir el folínico y alcalinizar; la glucarpidasa es muy cara",pts:1,sig:"n2",ef:s=>{s.niv="MTX 12 µmol/L";s.nivn=12;s.est="mucositis grave";s.lv="warn"},fb:"Es el soporte correcto, pero con este nivel y LRA el folínico solo no evita la toxicidad grave."}]},
  n2:{t:"Después de la glucarpidasa, ¿cómo sigues el nivel?",
  op:[
   {t:"Folínico guiado por nivel; el inmunoensayo sobrestima",pts:2,sig:"fin",ef:s=>{s.niv="MTX < 0.1 µmol/L";s.nivn=.09;s.est="recupera diuresis";s.neuro="alerta"},fb:"Correcto: los metabolitos (DAMPA) interfieren el inmunoensayo durante días; el folínico se da 2 h después de la glucarpidasa y se guía por clínica y por cromatografía si hay."},
   {t:"Suspender el folínico porque el nivel ya bajó de 1 µmol/L",pts:0,sig:"fin",ef:s=>{s.est="mucositis y pancitopenia";s.lv="bad";s.neuro="febril"},fb:"La glucarpidasa no toca el metotrexato intracelular: el folínico se mantiene hasta que el nivel real sea seguro."},
   {t:"Repetir la glucarpidasa cada 24 h de forma programada",pts:1,sig:"fin",ef:s=>{s.est="estable, costo alto";s.niv="MTX < 0.1 µmol/L";s.nivn=.09},fb:"Una dosis suele bastar; solo se repite si el nivel verdadero sigue alto."}]}},
 fin:s=>"Metotrexato con LRA: glucarpidasa, folínico e hidratación alcalina. La depuración extracorpórea está contraindicada por EXTRIP, no es que 'no sirva mucho'.",
 ref:"Ghannoum, CJASN 2022;17:602 (EXTRIP metotrexato) · Ramsey, Oncologist 2018;23:52"},

{id:"tox_c8",titulo:"Paracetamol masivo con acidosis temprana",
 intro:'Mujer de 22 años, ingesta de unos 60 g de paracetamol hace 5 h. Somnolienta, pH 7.10, lactato 9, transaminasas normales. Nivel 1 150 mg/L. Ya lleva NAC.',
 st:toxSt({fid:"paracet",niv:"paracetamol 1150 mg/L",nivn:1150,neuro:"somnolienta",ph:7.1,k:3.5,pas:100,fc:118,est:"lactato 9, TGO normal",lv:"bad"}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"Transaminasas normales pero acidosis y coma temprano. ¿Qué significa?",
  op:[
   {t:"Disfunción mitocondrial por sobredosis masiva: indica diálisis",pts:2,sig:"n2",ef:s=>{s.modo="hd";s.niv="paracetamol 420 mg/L";s.nivn=420;s.ph=7.3;s.est="despierta"},fb:D("Correcto: coma y acidosis antes de la falla hepática es el cuadro mitocondrial; con NAC y nivel > 900 mg/L se sugiere dializar (1D).","Sin NAC los cortes son > 1000 mg/L, o > 700 con signos mitocondriales. La HD es la técnica preferida y hay que subir la NAC porque también se dializa.")},
   {t:"Es hepatitis inicial: solo NAC y repetir pruebas en 12 h",pts:0,sig:"n2",ef:s=>{s.ph=7.02;s.neuro="coma";s.est="choque";s.lv="bad"},fb:"La hepatitis llega a las 24–48 h con transaminasas altas. Aquí el problema es la inhibición mitocondrial aguda."},
   {t:"Acidosis láctica por hipoperfusión: líquidos y bicarbonato solos",pts:1,sig:"n2",ef:s=>{s.ph=7.18;s.est="lactato 8";s.lv="warn"},fb:"Repón volumen, sí, pero con este nivel la acidosis es del tóxico, no de la perfusión."}]},
  n2:{t:"Vas a dializar. ¿Qué haces con la NAC?",
  op:[
   {t:"Mantenerla y subir la dosis o la velocidad en la sesión",pts:2,sig:"fin",ef:s=>{s.est="NAC a doble velocidad";s.niv="paracetamol 180 mg/L";s.nivn=180;s.neuro="alerta";s.ph=7.37},fb:"Correcto: la NAC se dializa; suspenderla o dejarla igual deja al hígado sin protección justo en el momento clave."},
   {t:"Suspenderla durante la sesión y reanudarla al terminar",pts:0,sig:"fin",ef:s=>{s.est="TGO 1800 a las 24 h";s.lv="bad";s.neuro="ictericia"},fb:"Nunca se suspende: el daño hepático se decide en estas horas."},
   {t:"Dejar la misma dosis: lo que se pierde en diálisis es mínimo",pts:1,sig:"fin",ef:s=>{s.est="TGO 600";s.niv="paracetamol 200 mg/L";s.nivn=200;s.lv="warn"},fb:"Se pierde una fracción relevante; la recomendación es aumentarla mientras dure la sesión."}]}},
 fin:s=>"Paracetamol: la NAC manda. La diálisis es excepción, solo en la ingesta enorme con acidemia y coma tempranos, y obliga a subir la NAC.",
 ref:"Gosselin, Clin Toxicol 2014;52:856 (EXTRIP paracetamol)"},

{id:"tox_c9",titulo:"Talio: poco dializable y aun así se dializa",
 intro:'Varón de 35 años con dolor urente en pies, vómito y alopecia incipiente dos semanas después de un conflicto familiar. Talio sérico 1.8 mg/L, creatinina normal.',
 st:toxSt({fid:"talio",niv:"talio 1.8 mg/L",nivn:1.8,neuro:"dolor neuropático",k:3.6,pas:126,fc:102,est:"alopecia, líneas de Mees",lv:"bad"}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"El talio tiene Vd de 4 L/kg. ¿Vale la pena dializar?",
  op:[
   {t:"Sí: pese al Vd grande, EXTRIP lo recomienda si es grave",pts:2,sig:"n2",ef:s=>{s.modo="hd";s.niv="talio 0.9 mg/L";s.nivn=.9;s.est="azul de Prusia iniciado"},fb:D("Correcto: es solo ligeramente dializable, pero la depuración extracorpórea supera a la renal y el daño neurológico es irreversible (1D).","Indicado con exposición muy probable (2D) o talio > 1.0 mg/L (2D). Hay que empezar en las primeras 24–48 h (1D).")},
   {t:"No: con Vd de 4 L/kg la diálisis solo tocaría el plasma",pts:0,sig:"n2",ef:s=>{s.est="neuropatía progresiva";s.neuro="dolor intenso";s.lv="bad"},fb:"El razonamiento cinético es correcto, pero aquí la clínica pesa más: el talio deja secuelas permanentes."},
   {t:"Solo azul de Prusia: la diálisis no cambia nada en el talio",pts:1,sig:"n2",ef:s=>{s.niv="talio 1.5 mg/L";s.nivn=1.5;s.est="mejora lenta";s.lv="warn"},fb:"El azul de Prusia es indispensable, pero EXTRIP recomienda sumar la depuración extracorpórea en el cuadro grave."}]},
  n2:{t:"¿Cuánto tiempo mantienes el tratamiento extracorpóreo?",
  op:[
   {t:"Hasta talio menor de 0.1 mg/L, con un mínimo de 72 h",pts:2,sig:"fin",ef:s=>{s.niv="talio 0.08 mg/L";s.nivn=.08;s.est="azul de Prusia continúa";s.neuro="dolor menor"},fb:"Correcto (2D). Es de las pocas intoxicaciones en las que el tratamiento dura días, justamente por el rebote desde el tejido."},
   {t:"Una sola sesión de 4 h y luego solo azul de Prusia",pts:0,sig:"fin",ef:s=>{s.niv="talio 1.4 mg/L";s.nivn=1.4;s.est="rebote";s.lv="bad"},fb:"Con Vd de 4 L/kg una sesión corta solo vacía el plasma: el nivel vuelve casi al punto de partida."},
   {t:"Hasta que desaparezca la alopecia y mejore la neuropatía",pts:1,sig:"fin",ef:s=>{s.niv="talio 0.1 mg/L";s.nivn=.1;s.est="semanas de catéter"},fb:"El pelo y los nervios tardan meses: el criterio es el nivel, no el síntoma tardío."}]}},
 fin:s=>"Talio: ejemplo de que la dializabilidad no decide sola. Poco dializable, pero el daño es irreversible y aun así se recomienda, junto con azul de Prusia.",
 ref:"Ghannoum, CJASN 2012;7:1682 (EXTRIP talio)"},

{id:"tox_c10",titulo:"Tricíclicos: cuando piden diálisis y la respuesta es bicarbonato",
 intro:'Mujer de 27 años, ingesta de amitriptilina. Coma, QRS 148 ms, TA 82/50, convulsión en urgencias. El residente de guardia pide hemodiálisis urgente.',
 st:toxSt({fid:"adt",niv:"nivel no disponible",nivn:1500,neuro:"coma, convulsión",ph:7.22,k:3.4,pas:82,fc:132,est:"QRS 148 ms",lv:"bad"}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"¿Qué contestas?",
  op:[
   {t:"No se dializa: bolo de bicarbonato de sodio y soporte agresivo",pts:2,sig:"n2",ef:s=>{s.ph=7.48;s.est="QRS 108 ms";s.pas=96;s.fc=118},fb:D("Correcto: EXTRIP recomienda NO usar depuración extracorpórea en tricíclicos (1D): Vd de 15 L/kg y 95 % de unión.","Bicarbonato 1–2 mEq/kg en bolo con QRS > 100 ms o hipotensión, meta de pH 7.45–7.55; salina hipertónica si no cede. Nada de antiarrítmicos Ia, Ic ni III.")},
   {t:"Dializar igual porque el paciente está muy grave y no hay más",pts:0,sig:"n2",ef:s=>{s.modo="hd";s.est="sin cambio, catéter";s.pas=78;s.lv="bad"},fb:"Pierdes tiempo y accesos: la concentración plasmática se repone al instante desde el tejido."},
   {t:"Hemoperfusión, que sí adsorbe fármacos unidos a proteínas",pts:0,sig:"n2",ef:s=>{s.modo="hp";s.est="plaquetas bajas";s.pas=80;s.lv="bad"},fb:"La adsorción no vence un Vd de 15 L/kg: lo que quitas del plasma es una fracción mínima del total."}]},
  n2:{t:"Pese al bicarbonato sigue con TA de 84 y QRS ancho. ¿Siguiente paso?",
  op:[
   {t:"Noradrenalina, más bicarbonato y activar el equipo de ECMO",pts:2,sig:"fin",ef:s=>{s.pas=104;s.est="ECMO en espera, QRS 102";s.neuro="sedada"},fb:"Correcto: en el choque refractario por cardiotóxicos el ECMO venoarterial es el rescate con mejor evidencia observacional."},
   {t:"Emulsión lipídica como primera línea para atrapar el fármaco",pts:1,sig:"fin",ef:s=>{s.pas=92;s.est="respuesta parcial";s.lv="warn"},fb:"Se usa en extremis y puede ayudar, pero interfiere con pruebas de laboratorio y con el circuito del ECMO: no es la primera línea."},
   {t:"Flumazenil y fisostigmina para revertir el cuadro anticolinérgico",pts:0,sig:"fin",ef:s=>{s.neuro="estado epiléptico";s.est="paro";s.lv="bad"},fb:"Ambos están contraindicados en tricíclicos: provocan convulsiones y asistolia."}]}},
 fin:s=>"Tricíclicos: no dializables (1D). Bicarbonato, soporte y ECMO. Saber decir que no a la diálisis también es parte de la consulta de nefrología.",
 ref:"Yates, Semin Dial 2014;27:381 (EXTRIP tricíclicos) · Rotella, Clin Toxicol 2020;58:943"},

{id:"tox_c11",titulo:"Intoxicación mixta con choque: ECMO o circuito",
 intro:'Varón de 48 años: verapamilo de liberación prolongada, metoprolol y alcohol. TA 68/40, FC 38, glucosa 240, lactato 8. No responde a líquidos ni a atropina.',
 st:toxSt({fid:"bcc",niv:"verapamilo (no medible)",nivn:200,neuro:"obnubilado",ph:7.19,k:4.2,pas:68,fc:38,est:"choque, lactato 8",lv:"bad"}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"Te llaman por 'posible diálisis'. ¿Qué indicas?",
  op:[
   {t:"Insulina a dosis altas con glucosa, calcio y noradrenalina",pts:2,sig:"n2",ef:s=>{s.pas=86;s.fc=52;s.est="responde parcialmente"},fb:D("Correcto: los calcioantagonistas no son dializables (1D) y el tratamiento es insulina a dosis altas, calcio y aminas.","Insulina 1 U/kg en bolo y luego 1–10 U/kg/h con glucosa y vigilancia de K y glucemia. La hiperglucemia sin diabetes marca gravedad en el bloqueo de calcio.")},
   {t:"Hemodiálisis urgente por la acidosis láctica y el choque",pts:0,sig:"n2",ef:s=>{s.modo="hd";s.pas=58;s.est="paro durante la conexión";s.lv="bad"},fb:"Ni el verapamilo ni el metoprolol se dializan, y conectar a un paciente en choque sin soporte puede matarlo."},
   {t:"Hemoadsorción para quitar los dos fármacos a la vez",pts:0,sig:"n2",ef:s=>{s.modo="ha";s.pas=64;s.est="sin cambio";s.lv="bad"},fb:"No hay evidencia que la respalde en estos fármacos y retrasa lo que sí funciona."}]},
  n2:{t:"Con aminas a dosis altas sigue en 70/40 y el lactato sube. ¿Qué más?",
  op:[
   {t:"ECMO venoarterial ya, mientras el soporte farmacológico sigue",pts:2,sig:"n3",ef:s=>{s.modo="nada";s.pas=92;s.est="en ECMO VA";s.neuro="sedado"},fb:"Correcto: en intoxicación por cardiotóxicos el ECMO temprano mejoró la supervivencia (63 % en la serie alemana, con calcioantagonistas y β-bloqueadores a la cabeza)."},
   {t:"Marcapaso transvenoso para subir la frecuencia cardiaca",pts:1,sig:"n3",ef:s=>{s.fc=70;s.pas=74;s.est="captura sin perfusión";s.lv="warn"},fb:"Captura eléctrica sin contractilidad: sube la frecuencia pero no el gasto. En sotalol con torsades sí tiene lugar."},
   {t:"Azul de metileno y después decidir si escala a soporte mecánico",pts:1,sig:"n3",ef:s=>{s.pas=80;s.est="vasoplejía algo mejor";s.lv="warn"},fb:"Ayuda en la vasoplejía del amlodipino, pero el problema aquí es la bomba: no retrases el ECMO."}]},
  n3:{t:"En ECMO, al tercer día la creatinina es 3.9 y está anúrico. ¿Ahora sí hay circuito?",
  op:[
   {t:"Sí: TRRC por indicación renal, no para quitar el tóxico",pts:2,sig:"fin",ef:s=>{s.modo="trrc";s.est="TRRC en el circuito del ECMO";s.k=4.1;s.ph=7.36},fb:"Correcto. Es la distinción que hay que tener clara: se dializa por la LRA y la sobrecarga, no por el verapamilo."},
   {t:"Sí, y aprovechar para intentar depurar el verapamilo restante",pts:1,sig:"fin",ef:s=>{s.modo="trrc";s.est="TRRC, sin cambio en el tóxico"},fb:"La indicación renal es correcta; la expectativa sobre el tóxico, no: sigue siendo no dializable."},
   {t:"No: la anuria en ECMO se resuelve sola al retirar el soporte",pts:0,sig:"fin",ef:s=>{s.k=6.4;s.ph=7.18;s.est="sobrecarga e hiperpotasemia";s.lv="bad"},fb:"La LRA del choque tóxico necesita terapia como cualquier otra: no esperes al destete."}]}},
 fin:s=>"Mixta cardiotóxica: insulina a dosis altas, aminas y ECMO. Si después hay LRA, se dializa por el riñón, no por el tóxico.",
 ref:"Wong, Clin Toxicol 2021;59:361 · Bouchard, Crit Care 2021;25:201 · Friedrichson, Sci Rep 2024;14:21761"},

{id:"tox_c12",titulo:"Choque séptico y la tentación de la hemoadsorción",
 intro:'Mujer de 59 años con choque séptico abdominal, noradrenalina a 0.6 µg/kg/min, lactato 6, LRA KDIGO 3. El intensivista propone poner un cartucho de hemoadsorción.',
 st:toxSt({fid:"propio",niv:"IL-6 alta",nivn:100,neuro:"sedada",ph:7.26,k:5,pas:78,fc:124,ren:"lra",est:"noradrenalina 0.6",lv:"warn"}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"¿Qué le respondes?",
  op:[
   {t:"Sin evidencia: control del foco, antibiótico y TRRC",pts:2,sig:"n2",ef:s=>{s.modo="trrc";s.est="drenaje percutáneo, TRRC";s.pas=88;s.k=4.4},fb:D("Correcto: los ensayos no muestran beneficio y uno mostró daño (CYCOV: 18 % vs 76 % de supervivencia con adsorción en ECMO por COVID).","EUPHRATES, con polimixina B, fue negativo. Un metaanálisis en red sugiere señal con recambio plasmático y polimixina B, pero con certeza baja o muy baja. La TRRC se indica por la LRA.")},
   {t:"Ponerlo: baja citocinas y mejora la hemodinamia en las series",pts:0,sig:"n2",ef:s=>{s.est="cartucho puesto, vancomicina baja";s.pas=80;s.lv="bad"},fb:"La mejoría hemodinámica de las series no se tradujo en supervivencia, y el cartucho adsorbe antibióticos."},
   {t:"Ponerlo solo si la IL-6 pasa de cierto umbral de laboratorio",pts:1,sig:"n2",ef:s=>{s.est="esperando IL-6";s.lv="warn"},fb:"No hay umbral validado: el nivel de citocinas no identifica a quién beneficia."}]},
  n2:{t:"Si de todos modos se pone el cartucho, ¿qué vigilas?",
  op:[
   {t:"Niveles de antibióticos: adsorbe vancomicina y linezolid",pts:2,sig:"fin",ef:s=>{s.est="dosis tras el cartucho, niveles";s.pas=90},fb:"Correcto: la revisión sistemática encontró remoción de vancomicina y linezolid, no de meropenem. Dosifica después del cartucho y monitoriza."},
   {t:"Solo la presión transmembrana y la coagulación del circuito",pts:1,sig:"fin",ef:s=>{s.est="circuito vigilado";s.lv="warn"},fb:"Hay que vigilarlo, pero el riesgo clínico mayor es subdosificar el antibiótico en una sepsis."},
   {t:"Nada en especial: adsorbe citocinas, no fármacos de uso habitual",pts:0,sig:"fin",ef:s=>{s.est="fracaso del antibiótico";s.lv="bad";s.pas=76},fb:"Falso: adsorbe muchos fármacos, incluidos antibióticos, sedantes y antiepilépticos."}]}},
 fin:s=>"Hemoadsorción en sepsis: mucha difusión comercial y poca evidencia. Si se usa, vigila los niveles de antibiótico; la TRRC se indica por la LRA.",
 ref:"Supady, Lancet Respir Med 2021;9:755 (CYCOV) · Dellinger, JAMA 2018;320:1455 (EUPHRATES) · Chen, Crit Care Med 2023;51:1777 · Kenda, Antibiotics 2026;15:409"},

{id:"tox_c13",titulo:"Fenobarbital en coma: ¿dializar o esperar?",
 intro:'Varón de 44 años, ingesta de fenobarbital. Coma, intubado, TA 88/52 con noradrenalina baja. Nivel 118 mg/L, riñón normal. Lleva 36 h ventilado y el nivel baja poco.',
 st:toxSt({fid:"barbit",niv:"fenobarbital 118 mg/L",nivn:118,neuro:"coma, intubado",k:3.9,pas:88,fc:92,est:"36 h de ventilación",lv:"bad"}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"¿Qué ofreces?",
  op:[
   {t:"Hemodiálisis y seguir el carbón multidosis durante la sesión",pts:2,sig:"n2",ef:s=>{s.modo="hd";s.niv="fenobarbital 52 mg/L";s.nivn=52;s.neuro="abre ojos";s.est="destete iniciado"},fb:D("Correcto: coma prolongado con ventilación y toxicidad persistente pese al carbón son indicaciones en el barbitúrico de acción larga.","Los de acción larga son dializables; los de acción corta, moderadamente. El carbón multidosis se mantiene durante la sesión.")},
   {t:"Diuresis alcalina forzada, que es lo clásico en fenobarbital",pts:0,sig:"n2",ef:s=>{s.est="sobrecarga, K 3.1";s.k=3.1;s.lv="bad"},fb:"Ya no se recomienda: riesgo de sobrecarga e hipopotasemia sin beneficio probado."},
   {t:"Nada más: con buen soporte la mortalidad es baja, hay que esperar",pts:1,sig:"n2",ef:s=>{s.niv="fenobarbital 104 mg/L";s.nivn=104;s.est="neumonía asociada";s.lv="warn"},fb:"Es verdad que la mortalidad es baja, pero cada día de ventilación suma complicaciones: por eso se dializa el coma prolongado."}]},
  n2:{t:"Tras 6 h de HD el nivel es 52 y empieza a despertar. ¿Terminas?",
  op:[
   {t:"Sí: el criterio de suspensión es la mejoría clínica",pts:2,sig:"fin",ef:s=>{s.modo="nada";s.neuro="obedece órdenes";s.est="extubado al día siguiente";s.niv="fenobarbital 44 mg/L";s.nivn=44},fb:"Correcto: se suspende con mejoría clínica, no al alcanzar un número determinado."},
   {t:"No, sigo hasta que el nivel esté en rango terapéutico (< 40)",pts:1,sig:"fin",ef:s=>{s.niv="fenobarbital 32 mg/L";s.nivn=32;s.neuro="despierto";s.est="más horas de catéter"},fb:"No hay nivel de corte para suspender; estás alargando el tratamiento sin necesidad."},
   {t:"No, cambio a TRRC por 24 h para evitar cualquier rebote",pts:0,sig:"fin",ef:s=>{s.modo="trrc";s.est="UCI prolongada";s.niv="fenobarbital 30 mg/L";s.nivn=30},fb:"El rebote del fenobarbital es leve: no justifica un día más de circuito."}]}},
 fin:s=>"Fenobarbital: dializable. La indicación no es el nivel sino el coma prolongado con ventilación, el choque o la toxicidad que persiste pese al carbón multidosis.",
 ref:"Mactier, AJKD 2014;64:347 (EXTRIP barbitúricos)"},

{id:"tox_c14",titulo:"Organofosforado en el hospital rural: no es del nefrólogo",
 intro:'Campesino de 42 años que fumigó sin equipo. Miosis puntiforme, salivación, broncorrea, fasciculaciones, FC 44. El médico de guardia pide hemodiálisis urgente.',
 st:toxSt({fid:"organof",niv:"colinesterasa 12 %",nivn:1,neuro:"somnoliento",k:4.2,pas:96,fc:44,est:"broncorrea, miosis",lv:"bad"}),monitor:toxMon,canvas:toxCv,
 nodos:{n1:{t:"Te llaman del hospital rural. ¿Qué indicas?",
  op:[
   {t:"Atropina duplicando la dosis hasta secar los pulmones",pts:2,sig:"n2",ef:s=>{s.est="pulmones limpios, atropina en infusión";s.fc=92;s.pas=112},fb:D("Correcto: la atropina titulada es lo que salva, y la meta es la auscultación seca, no la pupila ni la frecuencia.","Se duplica cada 5 min hasta que no haya secreciones bronquiales ni sibilancias, con buena oxigenación; después, infusión. Añade benzodiacepinas y oxima.")},
   {t:"Hemodiálisis: el insecticida es pequeño e hidrosoluble",pts:0,sig:"n2",ef:s=>{s.est="traslado de 3 h, sin atropina";s.neuro="paro respiratorio";s.lv="bad"},fb:"No se dializa: Vd grande y unión alta. Peor aún, el traslado retrasa la única medida que funciona."},
   {t:"Pralidoxima sola y esperar antes de atropinizar al paciente",pts:1,sig:"n2",ef:s=>{s.est="sigue con broncorrea";s.fc=50;s.lv="warn"},fb:"La oxima se da, pero su beneficio no está demostrado y nunca sustituye a la atropina."}]},
  n2:{t:"A las 72 h, ya sin crisis colinérgica, no puede levantar los brazos y dessatura.",
  op:[
   {t:"Síndrome intermedio: intubar y ventilar unos días",pts:2,sig:"fin",ef:s=>{s.est="ventilación 5 días";s.neuro="alerta, débil";s.pas=118},fb:"Correcto: aparece a las 24–96 h, afecta músculos proximales y respiratorios, y solo necesita ventilación hasta que cede."},
   {t:"Recaída colinérgica: subir mucho la dosis de atropina",pts:0,sig:"fin",ef:s=>{s.est="delirio anticolinérgico, fiebre";s.neuro="agitado";s.lv="bad"},fb:"Sin secreciones ni miosis no es recaída: atropinizar de más da delirio e hipertermia."},
   {t:"Neuropatía tardía: pide electromiografía y da de alta",pts:1,sig:"fin",ef:s=>{s.est="desatura en piso";s.lv="warn"},fb:"La neuropatía tardía llega a las 2–3 semanas y es distal; esto es debilidad respiratoria y no espera un estudio."}]}},
 fin:s=>"Organofosforados: no se dializan. Atropina titulada a pulmones secos, oxima, benzodiacepinas y vigilancia 96 h por el síndrome intermedio.",
 ref:"Eddleston, Annu Rev Pharmacol Toxicol 2019;59:341"}
];

/* ---------- 4. LÁMINAS ---------- */
function toxFl(x,X,Y,X2,c){toxLn(x,[[X,Y],[X2,Y]],c,1.5);const d=X2>X?-3:3;toxLn(x,[[X2+d,Y-2],[X2,Y],[X2+d,Y+2]],c,1.5)}
function toxGraf(x,X,Y,W,H,fn,c,dash){const pts=[];for(let i=0;i<=W;i++)pts.push([X+i,Y-H*tCl(fn(i/W),0,1)]);
 if(dash){x.setLineDash([5,4]);toxLn(x,pts,c,1.5);x.setLineDash([])}else toxLn(x,pts,c,1.5)}
function toxMol(x,X,Y,r,c,prot){toxPx(x,X,Y,r,r,c);if(prot){toxPx(x,X-3,Y-2,3,r+4,"#8a7a52");toxPx(x,X+r,Y-2,3,r+4,"#8a7a52")}}

/* --- piezas de pixel art de las láminas --- */
const TXC="#a8c4dc";
function toxDroga(x,X,Y,c){pBola(x,X,Y,2,c||TPAL.rojo)}
function toxUnida(x,X,Y,c){pAct(x,"alb","",X,Y);toxDroga(x,X+4,Y-3,c)}
/* fibra del dializador en corte: sangre arriba, membrana con poros, dializado abajo; devuelve la y de la membrana */
function toxFibra(x,Y,o){o=o||{};pR(x,0,Y,160,22,"#5a1f2a");pR(x,0,Y+1,160,20,"#8a2f3a");for(let i=0;i<160;i+=3)pR(x,i,Y+21,2,3,"#e8c070");pR(x,0,Y+21,160,1,"#c89040");pR(x,0,Y+24,160,1,"#c89040");
 pR(x,0,Y+25,160,20,o.dz||"#1f5a6a");return Y+22}
function toxTinaco(x,X,Y,W,H,niv,c,et){pPanel(x,X,Y,W,H,"#22324a");const h=Math.round((H-4)*niv);pR(x,X+2,Y+H-2-h,W-4,h,c);pR(x,X+2,Y+H-2-h,W-4,1,tint(c,.4));pTrama(x,X+2,Y+H-1-h,W-4,Math.max(0,h-2),tint(c,-.2));if(et)pTxt(x,et,X+W/2,Y+H+2,TPAL.txt,5,{al:"c"})}
const TOX_L1=[
 {t:"Tres propiedades deciden si un tóxico se dializa: <b>peso molecular</b> pequeño, <b>poca unión a proteínas</b> y <b>volumen de distribución</b> chico. Las tres a la vez.",
  dib:(x,f)=>{pFondo(x);pTit(x,"¿QUÉ SE DIALIZA?");
   const L=[["PM pequeño","litio 7 Da"],["Libre en plasma","sin proteína"],["Vd < 1 L/kg","queda en el agua"]];
   L.forEach((e,i)=>{const Y=13+i*24,on=Math.min(1,Math.max(0,(f-i*6)/10));pPanel(x,2,Y,156,22,"#16283f");
    if(i===0){pAct(x,"ion","li",14,Y+11,2);pAct(x,"igg","",30,Y+11)}else if(i===1){toxDroga(x,13,Y+11,TPAL.ok);toxUnida(x,30,Y+12)}else{toxTinaco(x,8,Y+4,10,14,.7,"#2f7de1");toxTinaco(x,22,Y+3,16,16,.9,"#6a3a8a")}
    pL(x,36,Y+4,40,Y+18,TPAL.bad);pTxt(x,e[0],46,Y+3,TPAL.txt,8);pTxt(x,e[1],46,Y+13,TXC,5);pMed(x,118,Y+8,34,6,.9*on,TPAL.ok)});
   pRot(x,"se necesitan las tres")}},
 {t:"La membrana solo deja pasar lo pequeño y libre. Lo unido a albúmina viaja demasiado grande; el fármaco escondido en el tejido ni siquiera pasa por el filtro.",
  dib:(x,f)=>{pFondo(x);const m=toxFibra(x,14);pTxt(x,"SANGRE",4,16,"#ffc0c0",5);pTxt(x,"DIALIZADO",4,m+5,"#9fe8ff",5);
   for(let i=0;i<5;i++){const p=(f*1.5+i*32)%160;const baja=p>60&&i%2===0;toxDroga(x,p,baja?Math.min(m+12,26+(p-60)*.5):26,TPAL.ok)}
   for(let i=0;i<3;i++)toxUnida(x,((f*1.1+i*55)%170)-6,28);
   pCelula(x,138,72,10,"#6a3a8a");for(let i=0;i<4;i++)toxDroga(x,133+(i%2)*9,68+Math.floor(i/2)*8,TPAL.rojo);
   pEti(x,"libre: pasa",30,62,TPAL.ok);pEti(x,"unido: no",86,4,TPAL.warn);pTxt(x,"en tejido",138,50,TXC,5,{al:"c"});pRot(x,"pasa lo pequeño y libre")}},
 {t:"Un Vd grande significa que casi todo el tóxico está fuera del plasma. Por mucho que limpies la sangre, limpias un vaso de un tinaco: así son los tricíclicos y la digoxina.",
  dib:(x,f)=>{pFondo(x);const k=(f%60)/60;
   toxTinaco(x,8,30,26,40,.85-.5*k,"#2f7de1","litio 0.8");pTxt(x,"vaso",21,20,TPAL.txt,8,{al:"c"});
   toxTinaco(x,82,8,70,62,.9-.04*k,"#6a3a8a","tricíclico 15");pR(x,84,58,66,10,"#2f7de1");pTxt(x,"plasma",117,60,TPAL.txt,5,{al:"c"});pTxt(x,"tinaco",117,12,TPAL.txt,8,{al:"c"});
   pPanel(x,46,40,22,16,"#d9dee4");pR(x,49,43,16,3,"#2f7de1");pR(x,49,49,16,3,"#2f7de1");pTxt(x,"filtro",57,58,TXC,5,{al:"c"});pPoli(x,[[34,50],[46,50]],TPAL.rojo,2);pPoli(x,[[68,50],[84,62]],TPAL.rojo,2);
   pRot(x,"un vaso de un tinaco")}},
 {t:"Por eso EXTRIP mide la dializabilidad como <b>porcentaje del tóxico del cuerpo removido en 6 h</b>: más de 30 % dializable, 10–30 % moderada, 3–10 % ligera, menos de 3 % nula.",
  dib:(x,f)=>{pFondo(x);pTit(x,"% DEL CUERPO EN 6 h");pReloj(x,148,4,6);
   const L=[["Dializable","> 30 %",TPAL.ok,.95,"litio"],["Moderada","10-30 %",TPAL.warn,.5,"valproato"],["Ligera","3-10 %",TPAL.naranja,.22,"talio"],["Nula","< 3 %",TPAL.bad,.06,"TCA"]];
   L.forEach((e,i)=>{const Y=14+i*18;toxTinaco(x,4,Y,12,15,1-e[3]*Math.min(1,f/20),"#6a3a8a");pTxt(x,e[0],20,Y+1,e[2],8);pTxt(x,e[1],20,Y+10,TXC,5);pMed(x,80,Y+5,40,6,e[3]*Math.min(1,f/20),e[2]);pTxt(x,e[4],124,Y+4,TXC,5)});
   pRot(x,"EXTRIP: removido en 6 h")}}];
const TOX_L2=[
 {t:"<b>Difusión</b>: el tóxico libre cruza la membrana hacia el dializado a favor de gradiente. Es lo que hace la hemodiálisis, y por eso le estorba la unión a proteínas.",
  dib:(x,f)=>{pFondo(x);pTit(x,"DIFUSIÓN · HD");const m=toxFibra(x,14);for(let i=0;i<4;i++)pG(x,()=>rbc((f*2+i*40)%160,24,3));
   for(let i=0;i<7;i++){const p=(f*1.7+i*23)%160;toxDroga(x,p,30)}for(let i=0;i<4;i++){const p=(f*1.1+i*17)%22;toxDroga(x,20+i*36,m+2+p,TPAL.amar)}
   toxUnida(x,(f*1.7+70)%160,20);pFlecha(x,100,66,40,66,"#9fe8ff");pTxt(x,"dializado ←",70,70,"#9fe8ff",5,{al:"c"});pFlecha(x,40,8+3,100,8+3,TPAL.rojo);
   pEti(x,"gradiente",4,76,TPAL.amar);pRot(x,"pasa lo libre, de más a menos")}},
 {t:"<b>Adsorción</b>: el tóxico se pega al carbón o a la resina. Quita también lo unido a proteínas y lo mediano, pero el cartucho se <b>satura</b> en dos a cuatro horas.",
  dib:(x,f)=>{pFondo(x);pTit(x,"ADSORCIÓN · CARTUCHO");const sat=Math.min(1,(f%90)/70);pPanel(x,46,14,56,66,"#2a2a2a");
   for(let i=0;i<60;i++){const h=pHash(i,5),gx=49+h%50,gy=17+(h>>>8)%60;pR(x,gx,gy,3,2,(i/60)<sat?"#9a5a3a":"#5a5a5a");pR(x,gx,gy,1,1,"#8a8a8a")}
   pR(x,70,10,8,4,"#9aa3ad");pR(x,70,80,8,4,"#9aa3ad");for(let i=0;i<3;i++){const p=(f*1.6+i*22)%40;toxUnida(x,6+p,34+i*14)}
   pFlecha(x,8,22,40,22,TPAL.rojo);pMed(x,108,30,46,6,sat,sat>.9?TPAL.bad:TPAL.warn);pTxt(x,sat>.9?"SATURADO":"saturación",131,20,sat>.9?TPAL.bad:TPAL.txt,5,{al:"c"});
   pAct(x,"plaq","",112,52);pTxt(x,"plaquetas",120,50,TXC,5);pTxt(x,"Ca, glucosa",108,60,TXC,5);pRot(x,"se pega, pero se satura")}},
 {t:"<b>Convección</b> (TRRC): arrastra el tóxico con el ultrafiltrado. Depura menos por hora, pero sin parar: sirve si la presión no aguanta la hemodiálisis.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CONVECCIÓN · TRRC");const m=toxFibra(x,14,{dz:"#2a4a3a"});
   for(let i=0;i<8;i++){const p=(f*1+i*20)%160,q=((f*1.4+i*9)%30)/30;pGota(x,p,22+q*30);if(i%2)toxDroga(x,p+4,22+q*30,TPAL.rojo)}
   pTxt(x,"ultrafiltrado arrastra",80,m+8,"#c8f0c8",5,{al:"c"});pDato(x,4,62,70,"por hora","25-45 mL/min",TPAL.warn);pReloj(x,92,72,(f>>2)%12);pTxt(x,"24 h al día",104,68,TPAL.ok,5);pRot(x,"lento, pero sin parar")}},
 {t:"<b>Recambio plasmático</b> (TPE): cambia el plasma completo. Solo tiene sentido si el tóxico casi no sale del plasma: unión mayor de 90 % y Vd pequeño.",
  dib:(x,f)=>{pFondo(x);pTit(x,"RECAMBIO PLASMÁTICO");pPanel(x,58,16,40,40,"#d9dee4");pC(x,78,36,14,"#9aa3ad");pC(x,78,36,11,"#c8d0d8");const a=f*.3;for(let i=0;i<3;i++)pR(x,78+Math.cos(a+i*2.1)*7,36+Math.sin(a+i*2.1)*7,3,3,i?TPAL.rojo:"#e8d070");
   pTxt(x,"separador",78,58,TXC,5,{al:"c"});pPoli(x,[[4,36],[58,36]],TPAL.rojo,2);for(let i=0;i<2;i++)toxUnida(x,(f*1.2+i*28)%50+4,28);
   pPoli(x,[[98,30],[120,30],[120,50]],"#e8d070",2);pBolsa(x,114,50,"#e8d070",.8);pTxt(x,"plasma +",120,74,"#e8d070",5,{al:"c"});pTxt(x,"tóxico",120,80,"#e8d070",5,{al:"c"});
   pBolsa(x,136,14,"#f4f4f4",.8);pTxt(x,"albúmina",142,38,TXC,5,{al:"c"});pChip(x,"Vd grande: no",4,60,56,((f>>4)%2)===1,TPAL.bad);pRot(x,"unión >90 % y Vd chico")}},
 {t:"<b>Albúmina (MARS)</b>: dializado con albúmina que capta lo muy unido. Mueve el tóxico, pero sin evidencia de mejores desenlaces: rescate en centros con experiencia.",
  dib:(x,f)=>{pFondo(x);pTit(x,"DIÁLISIS CON ALBÚMINA");const m=toxFibra(x,14,{dz:"#5a5a2a"});
   for(let i=0;i<3;i++)toxUnida(x,(f*1.3+i*55)%170-6,28);for(let i=0;i<4;i++){pAct(x,"alb","",20+i*36,m+12);if(((f>>3)+i)%2)toxDroga(x,24+i*36,m+9,TPAL.rojo)}
   pTxt(x,"albúmina en el dializado",80,m+21,"#f0e0a0",5,{al:"c"});pChip(x,"sin beneficio claro",30,72,100,true,TPAL.warn);pRot(x,"mueve el tóxico, sin desenlaces")}}];
const TOX_L3=[
 {t:"El tóxico vive en dos lugares: la sangre (que sí puedes limpiar) y el tejido (que no). La diálisis vacía el compartimento central muy rápido.",
  dib:(x,f)=>{pFondo(x);pTit(x,"DOS COMPARTIMENTOS");const k=(f%80)/80;
   toxTinaco(x,14,20,34,50,.9-.75*k,"#2f7de1","");pTxt(x,"SANGRE",31,13,TPAL.txt,5,{al:"c"});toxTinaco(x,104,14,46,56,.92-.1*k,"#6a3a8a","TEJIDO");
   pFlecha(x,100,44,54,44,"#c8a0f0");pTxt(x,"sale lento",77,34,"#c8a0f0",5,{al:"c"});pPanel(x,16,74,30,8,"#d9dee4");pTxt(x,"filtro",31,74,PXO,5,{al:"c",ol:false});
   for(let i=0;i<2;i++){const p=((f*2+i*10)%20)/20;toxDroga(x,31,70+p*4)}pRot(x,"el filtro solo vacía la sangre")}},
 {t:"Al terminar la sesión el tejido sigue soltando tóxico y el nivel <b>rebota</b>. Por eso litio, metformina, carbamazepina y talio se miden otra vez horas después.",
  dib:(x,f)=>{pFondo(x);pTit(x,"REBOTE");const G=pGraf(x,2,12,156,72,{ylab:"nivel",xlab:"horas",izq:6,abajo:8});
   const fn=u=>u<.45?1-1.6*u:.28+.42*(1-Math.exp(-(u-.45)*7)),g=u=>Math.exp(-1.1*u);const P=[],Q=[];for(let i=0;i<=50;i++){P.push([G.X(i/50),G.Y(fn(i/50)*.95)]);Q.push([G.X(i/50),G.Y(g(i/50)*.95)])}
   for(let i=0;i<Q.length;i+=2)pR(x,Q[i][0],Q[i][1],1,1,TPAL.dim);pPoli(x,P,PXO,3);pPoli(x,P,TPAL.ok,1);const e=P[Math.floor(((f%50)/50)*50)];pBola(x,e[0],e[1],2,TPAL.ok);
   const xf=G.X(.45);pDash(x,xf,G.T,xf,G.B,"#5ab4e8");pEti(x,"fin",xf,G.B-12,"#5ab4e8","#1c2a44",{al:"c"});pEti(x,"rebote",120,30,TPAL.warn);pTxt(x,"sin HD",130,52,TPAL.dim,5);pRot(x,"mide otra vez 4-12 h después")}},
 {t:"Mientras mayor es el Vd, mayor el rebote. Con litio y talio hace falta otra sesión o seguir con TRRC; con metanol el rebote casi no existe.",
  dib:(x,f)=>{pFondo(x);pTit(x,"CUÁNTO REBOTA");
   const L=[["Talio","Vd 4",.9,TPAL.bad],["Litio","lento",.7,TPAL.warn],["Metformina","Vd 3",.6,TPAL.warn],["CBZ","Vd 1.4",.45,TPAL.naranja],["Metanol","Vd 0.6",.1,TPAL.ok]];
   L.forEach((e,i)=>{const Y=13+i*14;toxTinaco(x,4,Y,8+Math.round(e[2]*8),12,.8,"#6a3a8a");pTxt(x,e[0],24,Y+2,TPAL.txt,8);pTxt(x,e[1],80,Y+4,TXC,5);pMed(x,108,Y+4,46,6,e[2]*Math.min(1,f/22),e[3])});pRot(x,"más Vd, más rebote")}},
 {t:"Truco de guardia: la diálisis baja el <b>nivel plasmático</b>, no el contenido del cuerpo. Mide siempre al terminar y 4 a 12 h después antes de dar de alta.",
  dib:(x,f)=>{pFondo(x);pTit(x,"ANTES DE DAR DE ALTA");
   const P=["Nivel al terminar","Nivel 4-12 h después","Clínica neurológica","¿Otra sesión?"];
   P.forEach((e,i)=>{const on=(Math.floor(f/16)%5)>i,Y=14+i*17;pPanel(x,4,Y,14,14,on?"#1b4a32":"#22324a");if(on)pTxt(x,"✓",11,Y+3,TPAL.ok,8,{al:"c"});pTxt(x,e,24,Y+3,on?TPAL.txt:TXC,8)});
   pR(x,138,20,8,30,PXO);pR(x,139,21,6,28,"#f4f4f4");pR(x,139,36,6,13,TPAL.morado);pR(x,137,18,10,4,TPAL.rojo);pReloj(x,142,62,4);pRot(x,"nivel, no contenido")}}];
const TOX_L4=[
 {t:"Antes de conectar, cuatro preguntas: ¿el tóxico hace daño irreversible?, ¿se dializa?, ¿hay antídoto mejor?, ¿el circuito suma al menos 30 % a la depuración total?",
  dib:(x,f)=>{pFondo(x);pTit(x,"¿CONECTO O NO?");
   const Q=["¿Daño irreversible?","¿Es dializable?","¿Hay antídoto mejor?","¿Suma > 30 %?"];
   Q.forEach((e,i)=>{const on=(Math.floor(f/18)%5)>i,Y=14+i*17;pPanel(x,4,Y,14,14,on?"#1b4a32":"#22324a");pTxt(x,on?"✓":"?",11,Y+3,on?TPAL.ok:TXC,8,{al:"c"});pTxt(x,e,24,Y+3,on?TPAL.txt:TXC,8)});
   pR(x,136,24,4,40,"#d9dee4");pR(x,134,22,8,4,"#9aa3ad");pR(x,137,64,2,8,TPAL.rojo);pRot(x,"si una falla, sin catéter")}},
 {t:"La <b>hemodiálisis intermitente de alto flujo</b> es la primera opción en casi toda la lista de EXTRIP: Qb y Qd altos, filtro grande y sin saturación.",
  dib:(x,f)=>{pFondo(x);pTit(x,"PRIMERA OPCIÓN: HD");
   const L=["Litio","Salicilatos","Metformina","Valproato","Teofilina","Metanol / EG"];
   L.forEach((e,i)=>{const on=Math.min(1,Math.max(0,(f-i*8)/10)),Y=13+i*12;pTxt(x,e,6,Y,TPAL.txt,8);pMed(x,72,Y+3,30,5,on,TPAL.ok);pTxt(x,"HD",106,Y,on>.8?TPAL.ok:TXC,8)});
   pPanel(x,124,16,32,52,"#d9dee4");pR(x,128,20,24,12,"#0b2a3a");pTxt(x,"HD",140,22,"#9fe8ff",5,{al:"c"});pC(x,134,44,5,"#5a6a7a");pC(x,134,44,3,"#9aa3ad");pR(x,146,38,4,22,"#f4f4f4");pR(x,146,46,4,6,"#2f7de1");pRot(x,"Qb y Qd altos, filtro grande")}},
 {t:"Cambia la técnica cuando la presión no aguanta (TRRC o SLED), cuando no hay máquina (hemoperfusión) o cuando el tóxico va pegado a la albúmina con Vd chico (TPE).",
  dib:(x,f)=>{pFondo(x);pTit(x,"CUÁNDO CAMBIAR");
   const L=[["TA < 85 o aminas","TRRC/SLED",TPAL.warn],["No hay HD","carbón",TPAL.naranja],["Unión >90 %","TPE",TPAL.morado],["Falla hepática","albúmina",TPAL.azul]];
   L.forEach((e,i)=>{const Y=14+i*17,on=((f>>4)%4)===i;pPanel(x,2,Y,156,15,on?"#22406a":"#16283f");pTxt(x,e[0],6,Y+4,TPAL.txt,5);pFlecha(x,84,Y+7,98,Y+7,e[2]);pTxt(x,e[1],102,Y+3,e[2],8)});pRot(x,"la técnica sigue al paciente")}},
 {t:"Y recuerda a quién <b>no</b> se dializa: tricíclicos, calcioantagonistas, propranolol, digoxina, cloroquina y organofosforados. El plan es antídoto, bicarbonato, insulina o ECMO.",
  dib:(x,f)=>{pFondo(x);pTit(x,"NO SE DIALIZAN",TPAL.bad);
   const L=[["Tricíclicos","bicarbonato"],["Calcioantag.","insulina+ECMO"],["Propranolol","soporte+ECMO"],["Digoxina","Fab"],["Cloroquina","diazepam"],["Organofosf.","atropina"]];
   L.forEach((e,i)=>{const p=Math.floor(f/12)%6===i,Y=13+i*12;pTxt(x,"✗",6,Y,TPAL.bad,8);pTxt(x,e[0],16,Y,p?TPAL.bad:TPAL.txt,8);pTxt(x,e[1],156,Y+2,p?TPAL.ok:TXC,5,{al:"r"})});pRot(x,"antídoto o soporte, no filtro")}},
 {t:"El <b>ECMO venoarterial</b> no depura: sostiene la circulación mientras el hígado y el riñón hacen su trabajo. Es el rescate del choque por cardiotóxicos.",
  dib:(x,f)=>{pFondo(x);pTit(x,"ECMO: GANAR TIEMPO");pPersona(x,8,22,{ropa:"#5a6a7a"});pCorazon(x,17,38,(f>>3)%2?"#e0393e":"#a02a2e");pTxt(x,"aturdido",40,40,TPAL.bad,5);
   pPoli(x,[[24,50],[24,76],[60,76]],"#3a6ad8",2);pC(x,70,74,8,PXO);pC(x,70,74,7,"#9aa3ad");const a=f*.4;pL(x,70,74,70+Math.cos(a)*5,74+Math.sin(a)*5,PXO,2);pTxt(x,"bomba",70,62,TXC,5,{al:"c"});
   pPoli(x,[[78,74],[100,74]],"#3a6ad8",2);pPanel(x,100,56,28,30,"#17283a");for(let i=0;i<5;i++)pR(x,103,59+i*5,22,3,i%2?"#6f8aa3":"#9fe8ff");pTxt(x,"O2",114,48,"#9fe8ff",8,{al:"c"});
   pPoli(x,[[128,64],[146,64],[146,16],[24,16],[24,30]],TPAL.rojo,2);for(let i=0;i<3;i++){const p=((f*2+i*20)%60)/60;pR(x,146-1,64-p*48,3,3,"#ff8080")}pRot(x,"63 % sobrevive (serie)")}}];

/* Las láminas usan el mismo juego de dibujo, pero en escala 1 (tLamina ya escala ×2) */
[TOX_L1,TOX_L2,TOX_L3,TOX_L4].forEach(L=>L.forEach(p=>{p.dib=toxLam(p.dib)}));

/* ---------- registro ---------- */
taller({id:"tox",icon:"☠️",titulo:"Intoxicaciones y depuración extracorpórea",
 desc:"¿Se dializa? Semáforo y 25 fichas EXTRIP, cinética con rebote, hemoadsorción, 14 casos y 4 series de láminas.",
 grupo:"2 · Terapias extracorpóreas",orden:70,
 abrir:back=>tMenu("☠️ INTOXICACIONES",
  'Para la llamada de las 3 de la mañana: <b>¿se dializa?</b>, con qué técnica, cuándo parar y cuánto rebota. Criterios del grupo <b>EXTRIP</b> con su grado. Metanol, etilenglicol, salicilatos y metformina tienen además su caso en ⚗️ Ácido-base.',
  [{icon:"🚦",t:"¿Se dializa? Semáforo y ficha",d:"Elige el tóxico: dializabilidad, criterios de inicio y suspensión, antídoto, cinética y rebote.",fn:b=>tCalc(TOX_SEM,b)},
   {icon:"🧽",t:"Qué técnica y hemoadsorción",d:"HD, hemoperfusión, hemoadsorción, TRRC, TPE y albúmina: depuración, evidencia y fármacos que también quitan.",fn:b=>tCalc(TOX_TEC,b)},
   {icon:"🩺",t:"Casos",d:"14 casos donde tus decisiones mueven el nivel, el pH, el potasio y la neurología.",fn:b=>tCasos("Casos de intoxicación",TOX_CASOS,b)},
   {icon:"📖",t:"Láminas",d:"Qué se dializa, difusión vs adsorción vs recambio, rebote por redistribución y elección de técnica.",fn:b=>tMenu("📖 Láminas de intoxicaciones","",
    [{icon:"⚖️",t:"Qué hace que un tóxico se dialice",fn:c=>tLamina("PM, unión y Vd",TOX_L1,c)},
     {icon:"🔀",t:"Difusión, adsorción, convección y recambio",fn:c=>tLamina("Las técnicas por dentro",TOX_L2,c)},
     {icon:"↩️",t:"Rebote por redistribución",fn:c=>tLamina("Rebote",TOX_L3,c)},
     {icon:"🧭",t:"Cómo elegir la modalidad",fn:c=>tLamina("Elección de modalidad",TOX_L4,c)}],b)}],back)});
