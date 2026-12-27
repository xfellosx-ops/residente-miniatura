/* ================= 🧪 TALLERES: núcleo común =================
   Cada módulo (engine/talleres/NN_nombre.js) llama taller({...}) para registrarse.
   Ver engine/talleres/LEEME.md. El motor no conoce talleres concretos. */
const TALLERES=[];
function taller(d){TALLERES.push(d);TALLERES.sort((a,b)=>(a.orden||99)-(b.orden||99))}
function tS(){G.tall=G.tall||{casos:{},uso:{}};G.tall.casos=G.tall.casos||{};G.tall.uso=G.tall.uso||{};return G.tall}
const TPAL={ink:"#1c1f2b",bg:"#0d1526",scr:"#06121f",txt:"#d8f3ff",dim:"#6f8aa3",ok:"#4fd18b",warn:"#f2c14e",bad:"#ff5d5d",
 rojo:"#e0393e",azul:"#2f7de1",amar:"#f5d33a",verde:"#3cbf5a",morado:"#9b59d0",blanco:"#f4f4f4",naranja:"#f08a24",gris:"#9aa3ad"};
const tN=(x,d=1)=>(x==null||!isFinite(x))?"—":(+x).toLocaleString("es-MX",{maximumFractionDigits:d,minimumFractionDigits:0});
const tCl=(x,a,b)=>Math.max(a,Math.min(b,x));

/* Hub. Dentro de cualquier taller la música queda baja (tallSet) y vuelve a su nivel al salir;
   en calculadoras, simuladores, tablas y láminas ("herr") la alarma empieza DISCRETA y escala tarde (2 min: vibración doble
   y destello; 3.5 min: fase 2); en los casos, normal. */
function talleres(back){back=back||title;held=null;MODE="dialog";clearAll();tallSet("menu");KEYNAV=null;tallMusica();$("#ttl").textContent="🧪 TALLERES";OVER=drawVacio;
 const me=()=>talleres(back),S=tS(),grupos=[];TALLERES.forEach(t=>{const g=t.grupo||"Otros";if(!grupos.includes(g))grupos.push(g)});
 pn.innerHTML='<div class="who" data-mj>🧪 TALLERES CLÍNICOS</div><div class="box small">Calculadoras para la guardia, casos donde tus decisiones cambian al paciente y explicaciones visuales. Para estudiar el Consejo, empieza por ácido-base y agua/sodio.</div>'+
  (TALLERES.length?grupos.map(g=>'<div class="small" style="margin:8px 0 2px"><b>'+esc(g)+'</b></div>'+TALLERES.filter(t=>(t.grupo||"Otros")===g).map(t=>'<button class="opt" data-t="'+t.id+'"><b>'+t.icon+' '+esc(t.titulo)+'</b> '+esc(t.desc||"")+(S.uso[t.id]?'<span class="small"> · abierto '+S.uso[t.id]+'×</span>':'')+'</button>').join("")).join(""):'<div class="box small">En preparación.</div>')+
  '<div class="row"><button class="btn alt" id="tlb">ATRÁS</button></div>';
 pn.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{unlockAudio();const t=TALLERES.find(x=>x.id===b.dataset.t);S.uso[t.id]=(S.uso[t.id]||0)+1;save();t.abrir(me)});$("#tlb").onclick=back;KEYA=back}

/* música de talleres: rotan lab, torre y puzzle cada 2 vueltas (en herramientas queda en 0: AUD.tallHerr) */
const TMUS=[["lab",{}],["torre",{bpm:104}],["puzzle",{bpm:100}]];
function tallMusica(){musRot(TMUS)}

/* 🔈 LEER: resultados principales con su unidad y su nivel (normal o alerta), como el resumen fijo */
function tLeer(R,sel){const L=Array.isArray(sel)?sel.map(i=>{if(typeof i!=="string")return R[i];const [pre,corto]=i.split("=");const r=(R||[]).find(r=>r&&r.lab&&r.lab.startsWith(pre));return r&&corto?Object.assign({},r,{lab:corto}):r}).filter(Boolean):(R||[]).filter(r=>r&&r.val!==""&&r.val!=null).slice(0,typeof sel==="number"&&sel>0?sel:3);
 const niv={ok:"normal",warn:"alerta",bad:"alerta alta"};
 return L.length?L.map(r=>r.lab+": "+(typeof r.val==="number"?tN(r.val,r.d==null?1:r.d):String(r.val))+(r.u?" "+r.u:"")+(niv[r.nivel]?", "+niv[r.nivel]:"")).join(". ")+".":"Sin resultados todavía."}

/* ===== alarmas de máquina (simuladores de TRRC, HD y ECMO; caso de LVAD) =====
   Sonido propio, distinto de la alarma de inactividad, al estilo IEC 60601-1-8: prioridad ALTA = 10 pulsos (3+2, 3+2) cada 4 s;
   MEDIA = 3 pulsos cada 8 s. Tonos de 523–880 Hz en pulso 25 % (con armónicos), subida de 20 ms; ALTA ≈ −20 dB y MEDIA ≈ −23 dB (RMS máx. en 400 ms), sobre el efecto de acierto.
   Van por el bus de efectos (🔉 suenan, 🔇 no), se callan mientras suena la alarma de inactividad y se silencian 2 min con 🔕. */
/* r9: ALTA ≈ 3 dB sobre MEDIA y por encima del efecto de acierto (ok ≈ −22 dB, RMS máx. en 400 ms) */
const MAQ={k:"",pr:"media",next:0,mute:0,iv:0,cv:null,g:null,v:{alta:.07,media:.045},ult:0};
const MAQ_ALTA=/AIRE|COAGUL|RETORNO|VENOSA|ARTERIAL|ACCESO|CHATTERING|SIN CONTROL|DESCONEX|FLUJO|SUCCI/;
const maqPr=al=>al.some(a=>MAQ_ALTA.test(a))?"alta":"media";
function maqEv(w,pr,out){const P=pr==="alta"?[[0,523],[.2,659],[.4,784],[.85,659],[1.05,784],[1.8,523],[2,659],[2.2,784],[2.65,659],[2.85,784]]:[[0,659],[.3,587],[.6,523]],d=pr==="alta"?.15:.2,V=MAQ.v[pr==="alta"?"alta":"media"];
 P.forEach(([dt,f])=>{try{const o=osc("p25"),a=AC.createGain(),t=w+dt;o.frequency.setValueAtTime(f,t);a.gain.value=0;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(V,t+.02);a.gain.setValueAtTime(V,t+d-.02);a.gain.linearRampToValueAtTime(0,t+d);o.connect(a);a.connect(out);o.start(t);o.stop(t+d+.02)}catch(e){}});
 return P[P.length-1][0]+d}
function maqBus(){if(!AC||!FG)return null;if(!MAQ.g||MAQ.g.context!==AC){MAQ.g=AC.createGain();MAQ.g.connect(FG)}return MAQ.g}
const maqCalla=()=>almOn()||Date.now()<MAQ.mute||SND<1;
function maqBtn(){const b=document.getElementById("tmq");if(!MAQ.k||!MAQ.cv||!MAQ.cv.isConnected){if(b)b.remove();return}
 let x=b;if(!x){const row=[...pn.querySelectorAll(".row")].pop();if(!row)return;x=document.createElement("button");x.id="tmq";x.className="btn alt";x.title="Silencia las alarmas de la máquina 2 minutos";
  x.onclick=()=>{unlockAudio();MAQ.mute=Date.now()<MAQ.mute?0:Date.now()+120000;if(MAQ.mute)maqGain(0);else MAQ.next=0;maqBtn()};row.insertBefore(x,row.firstChild)}
 const r=Math.ceil((MAQ.mute-Date.now())/1000),t=r>0?"🔕 "+Math.floor(r/60)+":"+String(r%60).padStart(2,"0"):"🔕 2 min";if(x.textContent!==t)x.textContent=t}
function maqGain(v){const g=maqBus();if(!g)return;try{g.gain.cancelScheduledValues(AC.currentTime);g.gain.setTargetAtTime(v,AC.currentTime,.01)}catch(e){}}
function maqStop(){clearInterval(MAQ.iv);MAQ.iv=0;MAQ.k="";MAQ.cv=null;maqGain(0);maqBtn()}
function maqPump(){if(!MAQ.cv||!MAQ.cv.isConnected||!MAQ.k)return maqStop();maqBtn();const g=maqBus();if(!g)return;const now=AC.currentTime;
 if(maqCalla()){maqGain(0);return}maqGain(1);if(MAQ.next<now+.1){const w=Math.max(now+.03,MAQ.next);maqEv(w,MAQ.pr,g);MAQ.ult=Date.now();MAQ.next=w+(MAQ.pr==="alta"?4:8)}}
/* lo llaman los dibujos en vivo con la lista de alarmas que marcan (cv = su lienzo); lista vacía = máquina sin alarmas */
function tMaqAl(cv,al){const k=al&&al.length?al.join("|"):"";if(!k){if(MAQ.cv===cv&&MAQ.k){MAQ.k="";maqGain(0);maqBtn()}return}
 if(MAQ.cv!==cv||MAQ.k!==k){const pr=maqPr(al),nueva=MAQ.cv!==cv||!MAQ.k||(pr==="alta"&&MAQ.pr!=="alta");MAQ.cv=cv;MAQ.k=k;MAQ.pr=pr;if(nueva&&Date.now()-MAQ.ult>3000)MAQ.next=0}
 if(!MAQ.iv)MAQ.iv=setInterval(maqPump,150);maqPump()}
/* una sola ráfaga (casos: «suena la alarma del LVAD») */
function tMaqSuena(pr){const g=maqBus();if(!g||maqCalla())return 0;maqGain(1);maqEv(AC.currentTime+.05,pr||"alta",g);return 1}

/* Menú de un taller: secciones [{icon,t,d,fn(back)}] */
function tMenu(tit,intro,secs,back){held=null;MODE="dialog";clearAll();tallSet("menu");KEYNAV=null;$("#ttl").textContent=tit;OVER=drawVacio;const me=()=>tMenu(tit,intro,secs,back);
 pn.innerHTML='<div class="who" data-mj>'+esc(tit)+'</div>'+(intro?'<div class="box small">'+intro+'</div>':'')+secs.map((s,i)=>'<button class="opt" data-s="'+i+'"><b>'+s.icon+' '+esc(s.t)+'</b> '+esc(s.d||"")+'</button>').join("")+'<div class="row"><button class="btn alt" id="tmb">ATRÁS</button></div>';
 pn.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{clearAll();secs[+b.dataset.s].fn(me)});$("#tmb").onclick=back;KEYA=back}

/* Calculadora genérica.
   def={titulo, intro, campos:[{k,lab,u,v,step,min,max,opts:[[valor,texto]], ver:(v)=>bool, nota:"ayuda"}], calc(v)->[{lab,val,u,d,nivel:"ok"|"warn"|"bad",nota}],
        formula:"texto", ref:"texto", pantalla:(cv,v,res)=>dibujo opcional (canvas 160×96 escalado),
        botones:[{t:"texto",fn:(v,back)=>{}}] (van arriba de ATRÁS)}
   Un campo con ver:(v)=>bool solo se muestra cuando su función es verdadera (p. ej. los campos de citrato
   solo con anticoagulación con citrato); su valor se sigue leyendo, así que los cálculos no cambian al ocultarlo. */
function tCalc(def,back){held=null;MODE="dialog";clearAll();tallSet("herr");KEYNAV=null;$("#ttl").textContent=def.titulo;OVER=drawVacio;
 const V={};def.campos.forEach(c=>V[c.k]=c.v);const S=tS();const mem=(S.calc||{})[def.id||def.titulo];if(mem)Object.assign(V,mem);
 pn.innerHTML='<div class="who" data-mj>🧮 '+esc(def.titulo)+'</div>'+(def.intro?'<div class="box small">'+def.intro+'</div>':'')+
  tFix(!!def.pantalla,true)+
  '<div class="tgrid">'+def.campos.map(c=>'<label class="tlab" data-f="'+c.k+'">'+esc(c.lab)+(c.u?' <span class="small">('+esc(c.u)+')</span>':'')+
   (c.opts?'<select class="tin" data-k="'+c.k+'">'+c.opts.map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(V[c.k])?' selected':'')+'>'+esc(o[1])+'</option>').join("")+'</select>'
   :'<input class="tin" type="number" inputmode="decimal" data-k="'+c.k+'" value="'+esc(V[c.k])+'"'+(c.step!=null?' step="'+c.step+'"':' step="any"')+'>')+'</label>').join("")+'</div>'+
  '<div id="tres"></div>'+(def.formula?'<details class="box small"><summary>📐 <b>Fórmulas</b> (toca)</summary>'+def.formula+'</details>':'')+(def.ref?'<div class="small">📖 '+esc(def.ref)+'</div>':'')+
  '<div class="row">'+(def.botones||[]).map((b,i)=>'<button class="btn" data-b="'+i+'">'+esc(b.t)+'</button>').join("")+'<button class="btn alt" id="tlee" title="Lee en voz alta los resultados principales">🔈 LEER</button><button class="btn alt" id="tcb">ATRÁS</button></div>';
 const cv=pn.querySelector(".tscr");let RL=[];
 const upd=()=>{pn.querySelectorAll("[data-k]").forEach(e=>{const c=def.campos.find(x=>x.k===e.dataset.k);V[e.dataset.k]=c.opts?(isNaN(+e.value)?e.value:+e.value):(e.value===""?null:+e.value)});
  def.campos.forEach(c=>{if(!c.ver)return;const el=pn.querySelector('[data-f="'+c.k+'"]');if(!el)return;let on=true;try{on=!!c.ver(Object.assign({},V))}catch(e){}el.style.display=on?"":"none"});
  let R=[];try{R=def.calc(Object.assign({},V))||[]}catch(e){R=[{lab:"Revisa los datos",val:"",nivel:"warn"}]}
  RL=R;tSum(R,def.resumen);$("#tres").innerHTML=R.map(r=>'<div class="tres '+(r.nivel||"")+'"><span>'+esc(r.lab)+'</span><b>'+(typeof r.val==="number"?tN(r.val,r.d==null?1:r.d):esc(r.val))+(r.u?' <span class="small">'+esc(r.u)+'</span>':'')+'</b>'+(r.nota?'<div class="small">'+esc(r.nota)+'</div>':'')+'</div>').join("");
  if(cv&&def.pantalla){const x=cv.getContext("2d");x.imageSmoothingEnabled=false;try{def.pantalla(x,Object.assign({},V),R)}catch(e){}}
  S.calc=S.calc||{};S.calc[def.id||def.titulo]=Object.assign({},V)};
 pn.querySelectorAll("[data-k]").forEach(e=>{e.oninput=upd;e.onchange=()=>{upd();save()}});upd();
 pn.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{unlockAudio();save();try{def.botones[+b.dataset.b].fn(Object.assign({},V),back)}catch(e){}});
 if(cv&&def.anima){const iv=setInterval(()=>{if(!cv.isConnected)return clearInterval(iv);const x=cv.getContext("2d");x.imageSmoothingEnabled=false;try{def.anima(x,Object.assign({},V),Date.now())}catch(e){}},120);T.iv.add(iv)}
 $("#tlee").onclick=()=>{unlockAudio();say(tLeer(RL,def.resumen),null,1)};
 $("#tcb").onclick=()=>{save();back()};KEYA=()=>{save();back()}}

/* Caso clínico interactivo con estado: las decisiones cambian al paciente (no siempre hay una sola correcta).
   caso={id,titulo,intro, st:{...estado inicial}, inicio:"n1",
     nodos:{n1:{t:(st)=>"texto", monitor:(st)=>[[etiqueta,valor,nivel]] o (ctx,st)=>dibujo,
                op:[{t:"opción", ef:(st)=>{muta st}, fb:"consecuencia" o (st)=>texto, pts:0..2, sig:"n2"|"fin"}]}},
     fin:(st)=>"resumen", ref:"texto"}
   Opcional: st puede ser función (genera un estado nuevo cada vez, p. ej. retos al azar); op puede ser (st)=>[...];
   pts y sig pueden ser (st)=>valor (se evalúan antes de ef); pre:(st)=>{} corre al entrar al nodo; canvas:(ctx,st) a nivel de caso sirve de pantalla para
   todos los nodos y se redibuja tras cada decisión. Con anima:true (en el caso o en el nodo) el lienzo se redibuja cada 120 ms
   y la función recibe un tercer argumento t (ms) para animar: canvas:(ctx,st,t). */
function tCaso(caso,back){held=null;MODE="dialog";clearAll();tallSet("caso");KEYNAV=null;OVER=drawVacio;$("#ttl").textContent="🩺 "+caso.titulo;OVER=drawVacio;
 const st=JSON.parse(JSON.stringify((typeof caso.st==="function"?caso.st():caso.st)||{}));let pts=0,max=0,paso=0;const log=[];
 const vis=(m)=>{if(!m)return"";const r=typeof m==="function"?m(st):m;if(!Array.isArray(r))return"";return'<div class="tmon">'+r.map(z=>'<div class="'+(z[2]||"")+'"><span>'+esc(z[0])+'</span><b>'+esc(z[1])+'</b></div>').join("")+'</div>'};
 const show=(id)=>{if(id==="fin"||!caso.nodos[id]){const S=tS(),C=S.casos[caso.id]=S.casos[caso.id]||{n:0,mejor:0};C.n++;const pc=max?Math.round(100*pts/max):100;C.mejor=Math.max(C.mejor,pc);save();
   pn.innerHTML='<div class="who" data-mj>🩺 '+esc(caso.titulo)+' · resultado</div>'+vis(caso.monitor)+'<div class="box">'+(caso.fin?caso.fin(st):"")+'</div><div class="box small"><b>Tus decisiones ('+pc+' %):</b><br>'+log.map(l=>'• '+esc(l)).join("<br>")+'</div>'+(caso.ref?'<div class="small">📖 '+esc(caso.ref)+'</div>':'')+
    '<div class="row"><button class="btn" id="tcr">↻ REPETIR</button><button class="btn alt" id="tcb">ATRÁS</button></div>';pc>=70?sfx.win():sfx.small();
   $("#tcr").onclick=()=>tCaso(caso,back);$("#tcb").onclick=back;KEYA=back;return}
  const n=caso.nodos[id];paso++;if(n.pre)n.pre(st);const m=n.monitor||caso.monitor,ops=typeof n.op==="function"?n.op(st):n.op,cd=n.canvas||caso.canvas,P=o=>+(typeof o.pts==="function"?o.pts(st):(o.pts||0));const ord=ops.map((_,i)=>i);if(!n.fijo&&!caso.fijo)for(let i=ord.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}
  pn.innerHTML='<div class="who" data-mj>🩺 '+esc(caso.titulo)+' · paso '+paso+'</div>'+(paso===1&&caso.intro?'<div class="box small case">'+caso.intro+'</div>':'')+vis(m)+
   (cd?'<canvas class="tscr" width="320" height="192"></canvas>':'')+'<div class="q">'+(typeof n.t==="function"?n.t(st):n.t)+'</div>'+
   ord.map((i,k)=>'<button class="opt" data-o="'+i+'"><b>'+"ABCDEF"[k]+'</b>'+esc(ops[i].t)+'</button>').join("")+'<div class="row"><button class="btn alt" id="tcb">SALIR</button></div>';
  const cv=pn.querySelector(".tscr");const dc=()=>{if(cv){const x=cv.getContext("2d");x.imageSmoothingEnabled=false;try{cd(x,st,Date.now())}catch(e){}}};dc();
  if(cv&&(n.anima||caso.anima)){const iv=setInterval(()=>{if(!cv.isConnected)return clearInterval(iv);dc()},120);T.iv.add(iv)}
  $("#tcb").onclick=back;KEYA=back;
  /* en teléfono, a partir del 2.º paso la pregunta y sus opciones quedan a la vista (el monitor queda arriba) */
  if(paso>1&&innerWidth<700){const qe=pn.querySelector(".q");if(qe)setTimeout(()=>{try{qe.scrollIntoView({block:"start"})}catch(e){}},40)}
  /* con VOZ activa se lee la pregunta del paso (y las opciones si PARTIDA lo pide) */
  if(S.voice){const qe=pn.querySelector(".q");if(qe)say(qe.innerText+(vozCfg().o?". "+ord.map((i,k)=>"Opción "+"ABCDEF"[k]+": "+ops[i].t).join(". "):""))}
  pn.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{const o=ops[+b.dataset.o];const mp=Math.max(...ops.map(P)),op=P(o),sg0=o.sig!==undefined?o.sig:n.sig,sg=typeof sg0==="function"?sg0(st):sg0;max+=mp;pts+=op;if(o.ef)o.ef(st);dc();
   const fb=typeof o.fb==="function"?o.fb(st):(o.fb||"");log.push(o.t+(op<mp?' → '+(fb.split(". ")[0]||""):''));op>=mp?sfx.ok():sfx.bad();
   pn.querySelectorAll("[data-o]").forEach(x=>{x.disabled=true;const j=+x.dataset.o;if(j===+b.dataset.o)x.classList.add(op>=mp?"ok":"bad");else if(op<mp&&P(ops[j])>=mp)x.classList.add("ok")});
   pn.insertAdjacentHTML("beforeend",vis(m).replace('class="tmon"','class="tmon tdes"')+'<div class="box small">'+fb+'</div><div class="row"><button class="btn" id="tcn">A · SIGUIENTE ▶</button></div>');
   const go=()=>show(sg||"fin");$("#tcn").onclick=go;KEYA=go;setTimeout(()=>{const b=$("#tcn");if(b)b.scrollIntoView({block:"end"})},60)})};
 show(caso.inicio||Object.keys(caso.nodos)[0])}

/* Lista de casos de un taller */
function tCasos(tit,casos,back){held=null;MODE="dialog";clearAll();tallSet("menu");KEYNAV=null;OVER=drawVacio;const S=tS(),me=()=>tCasos(tit,casos,back);
 pn.innerHTML='<div class="who" data-mj>🩺 '+esc(tit)+'</div>'+casos.map((c,i)=>{const r=S.casos[c.id];return'<button class="opt" data-c="'+i+'"><b>'+esc(c.titulo)+'</b>'+(r?'<span class="small"> · mejor '+r.mejor+' %</span>':'')+'</button>'}).join("")+'<div class="row"><button class="btn alt" id="tlb">ATRÁS</button></div>';
 pn.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>tCaso(casos[+b.dataset.c],me));$("#tlb").onclick=back;KEYA=back}

/* Bloque fijo (sticky) arriba del panel: el monitor (.tscr, que se puede contraer en el teléfono) y, en calculadoras, el resumen de 2–3 resultados con su semáforo.
   En escritorio va en la columna izquierda. tSum(R,sel) lo llena; sel = número de resultados o lista de índices (def.resumen; por omisión, los 3 primeros con valor). */
function tFix(cv,sum){const S=tS();return'<div class="tfix'+(cv&&S.tmin?' min':'')+'">'+(cv?'<canvas class="tscr" width="320" height="192"></canvas>':'')+(sum||cv?'<div class="tsum" id="tsum"></div>':'')+'</div>'}
function tSum(R,sel){const el=$("#tsum");if(!el)return;const fx=el.parentElement,cv=fx&&fx.querySelector(".tscr");
 const L=Array.isArray(sel)?sel.map(i=>{if(typeof i!=="string")return R[i];const [pre,corto]=i.split("=");const r=(R||[]).find(r=>r&&r.lab&&r.lab.startsWith(pre));return r&&corto?Object.assign({},r,{lab:corto}):r}).filter(Boolean):(R||[]).filter(r=>r&&r.val!==""&&r.val!=null).slice(0,typeof sel==="number"?sel:3);
 const ic={ok:"●",warn:"▲",bad:"■"};
 el.innerHTML=L.map(r=>'<div class="'+(r.nivel||"")+(typeof r.val==="number"?'':' tx')+'"><span>'+esc(r.lab)+'</span><b>'+(ic[r.nivel]?'<i>'+ic[r.nivel]+'</i> ':'')+(typeof r.val==="number"?tN(r.val,r.d==null?1:r.d):esc(r.val))+(r.u?' <small>'+esc(r.u)+'</small>':'')+'</b></div>').join("")+
  (cv?'<button class="tmin" title="Mostrar u ocultar el monitor">'+(fx.classList.contains("min")?'▾<br>VER':'▴<br>OCULTAR')+'</button>':'');
 const b=el.querySelector(".tmin");if(b)b.onclick=()=>{const S=tS();S.tmin=!fx.classList.contains("min");fx.classList.toggle("min",S.tmin);b.innerHTML=S.tmin?'▾<br>VER':'▴<br>OCULTAR';save()};
 el.style.display=L.length||cv?"":"none"}

/* Lámina explicativa animada: pasos [{t:"texto ≤40 palabras", dib:(ctx,f)=>{...}}] sobre canvas 160×96 (escala 2) */
function tLamina(tit,pasos,back){held=null;MODE="dialog";clearAll();tallSet("herr");KEYNAV=null;OVER=drawVacio;let i=0,f=0;
 const show=()=>{const p=pasos[i];pn.innerHTML='<div class="who" data-mj>📖 '+esc(tit)+' · '+(i+1)+'/'+pasos.length+'</div><canvas class="tscr" width="320" height="192"></canvas><div class="box small">'+p.t+'</div><div class="row">'+(i?'<button class="btn alt" id="tlp">◀</button>':'')+(i<pasos.length-1?'<button class="btn" id="tln">▶ SIGUE</button>':'')+'<button class="btn alt" id="tlb">ATRÁS</button></div>';
  const cv=pn.querySelector(".tscr"),x=cv.getContext("2d");x.imageSmoothingEnabled=false;f=0;const dr=()=>{x.save();x.scale(2,2);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);try{p.dib(x,f++)}catch(e){}x.restore()};dr();
  const iv=setInterval(()=>{if(!cv.isConnected)return clearInterval(iv);dr()},110);T.iv.add(iv);
  if($("#tlp"))$("#tlp").onclick=()=>{i--;show()};if($("#tln"))$("#tln").onclick=()=>{i++;show()};$("#tlb").onclick=back;KEYA=()=>{if(i<pasos.length-1){i++;show()}else back()}};show()}

/* Dibujo: texto pixelado pequeño y barras */
function tTxt(x,s,X,Y,c,px){x.fillStyle=c||TPAL.txt;x.font=(px||7)+"px monospace";x.textBaseline="top";x.fillText(s,X,Y)}
function tBox(x,X,Y,W,H,c,borde){x.fillStyle=c;x.fillRect(X,Y,W,H);if(borde){x.strokeStyle=borde;x.lineWidth=1;x.strokeRect(X+.5,Y+.5,W-1,H-1)}}

/* Tabla comparativa rápida (para repasar antes del examen).
   def={titulo, intro, cols:["", "A", "B"], filas:[["rasgo","a","b"]], nota:"html", ref:"texto",
        dib:(ctx,f)=>dibujo animado 160×96 (opcional; escala 2), clave:índice de fila a resaltar al inicio}
   Toca una fila para resaltarla. En pantallas angostas la tabla se desplaza a lo ancho. */
function tTabla(def,back){held=null;MODE="dialog";clearAll();tallSet("herr");KEYNAV=null;$("#ttl").textContent=def.titulo;OVER=drawVacio;let sel=def.clave==null?-1:def.clave,f=0;
 const td='padding:3px 4px;border:1px solid #c8c2ac;vertical-align:top';
 const fila=(r,i)=>'<tr data-f="'+i+'" style="cursor:pointer;background:'+(i===sel?'#fff3b0':(i%2?'#f1efe4':'#fbfaf2'))+'">'+r.map((c,j)=>(j?'<td style="'+td+'">':'<th style="'+td+';text-align:left;background:#e6e1cc">')+c+(j?'</td>':'</th>')).join("")+'</tr>';
 pn.innerHTML='<div class="who" data-mj>📋 '+esc(def.titulo)+'</div>'+(def.intro?'<div class="box small">'+def.intro+'</div>':'')+(def.dib?'<canvas class="tscr" width="320" height="192"></canvas>':'')+
  '<div style="overflow-x:auto;margin:6px 0"><table style="border-collapse:collapse;font-size:14px;line-height:1.15;min-width:100%;color:#1c1f2b"><thead><tr>'+def.cols.map(c=>'<th style="'+td+';background:#1c1f2b;color:#f4f4f4;text-align:left">'+c+'</th>').join("")+'</tr></thead><tbody>'+def.filas.map(fila).join("")+'</tbody></table></div>'+
  (def.nota?'<div class="box small">'+def.nota+'</div>':'')+(def.ref?'<div class="small">📖 '+esc(def.ref)+'</div>':'')+'<div class="row"><button class="btn alt" id="tlb">ATRÁS</button></div>';
 const pinta=()=>pn.querySelectorAll("[data-f]").forEach(t=>{const i=+t.dataset.f;t.style.background=i===sel?'#fff3b0':(i%2?'#f1efe4':'#fbfaf2')});
 pn.querySelectorAll("[data-f]").forEach(t=>t.onclick=()=>{sel=+t.dataset.f===sel?-1:+t.dataset.f;pinta()});
 const cv=pn.querySelector(".tscr");if(cv){const x=cv.getContext("2d");x.imageSmoothingEnabled=false;const dr=()=>{x.save();x.setTransform(2,0,0,2,0,0);x.fillStyle=TPAL.bg;x.fillRect(0,0,160,96);try{def.dib(x,f++,sel)}catch(e){}x.restore()};dr();
  const iv=setInterval(()=>{if(!cv.isConnected)return clearInterval(iv);dr()},110);T.iv.add(iv)}
 $("#tlb").onclick=back;KEYA=back}

/* Consola de simulación por pasos (p. ej. "paciente virtual"): perfil + tratamiento + acciones que avanzan el tiempo.
   def={id,titulo,intro, grupos:[{t:"Perfil",vivo:false,campos:[{k,lab,u,v,step,opts}]}],
        acciones:[{t:"▶ 1 MES",alt:false,fn:(V,E)=>{muta E}}], init:(V)=>estadoInicial,
        res:(V,E)=>[{lab,val,u,d,nivel,nota}], consejos:(V,E)=>[["ok|warn|bad","texto html"]],
        pantalla:(ctx,V,E)=>dibujo (canvas 320×192, pon tú setTransform(2,...) si quieres 160×96), formula, ref}
   Los campos de un grupo con vivo:true solo cambian el futuro; cambiar cualquier otro reinicia la simulación. */
function tSim(def,back){held=null;MODE="dialog";clearAll();tallSet("herr");KEYNAV=null;$("#ttl").textContent=def.titulo;OVER=drawVacio;
 const V={};def.grupos.forEach(g=>g.campos.forEach(c=>V[c.k]=c.v));const S=tS();const mem=(S.sim||{})[def.id];if(mem)Object.keys(V).forEach(k=>{if(mem[k]!=null)V[k]=mem[k]});
 let E=def.init(V);
 const campo=c=>'<label class="tlab">'+esc(c.lab)+(c.u?' <span class="small">('+esc(c.u)+')</span>':'')+
  (c.opts?'<select class="tin" data-k="'+c.k+'">'+c.opts.map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(V[c.k])?' selected':'')+'>'+esc(o[1])+'</option>').join("")+'</select>'
  :'<input class="tin" type="number" inputmode="decimal" data-k="'+c.k+'" value="'+esc(V[c.k])+'"'+(c.step!=null?' step="'+c.step+'"':' step="any"')+'>')+'</label>';
 pn.innerHTML='<div class="who" data-mj>'+esc(def.titulo)+'</div>'+(def.intro?'<div class="box small">'+def.intro+'</div>':'')+
  tFix(true,false)+'<div id="tres"></div><div id="tcon"></div>'+
  '<div class="row">'+def.acciones.map((a,i)=>'<button class="btn'+(a.alt?' alt':'')+'" data-a="'+i+'">'+esc(a.t)+'</button>').join("")+'</div>'+
  def.grupos.map((g,i)=>'<details'+(g.cerrado?'':' open')+'><summary><b>'+esc(g.t)+'</b></summary><div class="tgrid">'+g.campos.map(campo).join("")+'</div></details>').join("")+
  (def.formula?'<details class="box small"><summary>📐 <b>Cómo se mueve el modelo</b> (toca)</summary>'+def.formula+'</details>':'')+
  (def.ref?'<div class="small">📖 '+esc(def.ref)+'</div>':'')+'<div class="row"><button class="btn alt" id="tlee" title="Lee en voz alta los resultados principales">🔈 LEER</button><button class="btn alt" id="tcb">ATRÁS</button></div>';
 const cv=pn.querySelector(".tscr"),ctx=cv.getContext("2d");ctx.imageSmoothingEnabled=false;
 const pinta=()=>{let R=[];try{R=def.res(V,E)||[]}catch(e){R=[{lab:"Revisa los datos",val:"",nivel:"warn"}]}
  RL=R;tSum(R,0);$("#tres").innerHTML=R.map(r=>'<div class="tres '+(r.nivel||"")+'"><span>'+esc(r.lab)+'</span><b>'+(typeof r.val==="number"?tN(r.val,r.d==null?1:r.d):esc(r.val))+(r.u?' <span class="small">'+esc(r.u)+'</span>':'')+'</b>'+(r.nota?'<div class="small">'+esc(r.nota)+'</div>':'')+'</div>').join("");
  let C=[];try{C=def.consejos?def.consejos(V,E)||[]:[]}catch(e){C=[]}
  $("#tcon").innerHTML=C.length?C.map(c=>'<div class="tres '+(c[0]||"")+'"><div>'+c[1]+'</div></div>').join(""):"";
  try{def.pantalla(ctx,V,E)}catch(e){}
  S.sim=S.sim||{};S.sim[def.id]=Object.assign({},V)};
 const lee=()=>pn.querySelectorAll("[data-k]").forEach(e=>{let c=null;def.grupos.forEach(g=>g.campos.forEach(x=>{if(x.k===e.dataset.k)c=x}));
  V[e.dataset.k]=c&&c.opts?(isNaN(+e.value)?e.value:+e.value):(e.value===""?null:+e.value)});
 pn.querySelectorAll("[data-k]").forEach(e=>{const g=def.grupos.find(g=>g.campos.some(c=>c.k===e.dataset.k));
  const h=()=>{lee();if(!g||!g.vivo)E=def.init(V);pinta()};e.oninput=h;e.onchange=()=>{h();save()}});
 pn.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{unlockAudio();const a=def.acciones[+b.dataset.a];lee();try{const r=a.fn(V,E);if(r)E=r}catch(e){}pinta();save();sfx.small()});
 let RL=[];pinta();$("#tlee").onclick=()=>{unlockAudio();say(tLeer(RL,3),null,1)};$("#tcb").onclick=()=>{save();back()};KEYA=()=>{save();back()}}
