/* ================= 🧪 TALLERES: pixel art común (texto y formas en la cuadrícula) =================
   Todos los lienzos de talleres dibujan con estas utilidades, para que se vean como las escenas del juego:
   - pTxt: texto con la fuente de píxel del juego (F4 de 4×6, o F3 de 3×5 si el rótulo es chico) a escala entera ×2 (o ×3)
     de píxeles reales del lienzo, con contorno oscuro de 1 píxel de fuente. Misma firma que tTxt (x,s,X,Y,color,px[,o]).
   - pB/pR/pC/pO/pL/pA: rectángulos, círculos, óvalos, líneas y flechas en enteros (sin suavizado).
   - pAct: estampa un ACTOR de la memoria visual (los mismos sprites de las escenas de mecanismo).
   - pG: corre primitivas del juego (px, circ, oval, rbc, nucleus…) sobre el lienzo del taller.
   Coordenadas: las del contexto actual (en láminas 160×96 lógicos con escala 2). */
const PXO="#201c2c";
/* glifos que la F4 del juego no trae */
const PX4={"✓":"5012ic000","✔":"5012ic000","✗":"50ha4ah00","✘":"50ha4ah00","✖":"50ha4ah00","•":"300272000","±":"302720700","~":"40005a000","≈":"4005a5a00","≠":"301727400",
 "↔":"500ava000","⇄":"502v28v80","¹":"302627000","²":"306127000","³":"306316000","⁰":"302552000","\"":"305500000","^":"302500000","|":"101111111","—":"50000v000","−":"300007000","★":"5044veah0","⚠":"504earv00"};
function pLum(c){c=String(c||"");if(c[0]!=="#")return .8;if(c.length===4)c="#"+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];const n=parseInt(c.slice(1,7),16);return(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255}
/* celdas encendidas de un texto: F4 (8 filas, acentos arriba) o F3 (7 filas: 2 de acento + 5) */
const PXG={};
/* F3 de talleres: la O de 3 px era idéntica al 0 («HCO3» se leía «HC03»); aquí va redonda y de 4 px. Ancho y filas (bits, el mayor a la izquierda). */
const PX3W={O:[4,[6,9,9,9,6]],Ó:[4,[6,9,9,9,6]]};
function pGlif(s,chico){const key=(chico?"3|":"4|")+s;let g=PXG[key];if(g)return g;const C=[];let X=0;
 if(!chico){for(const ch of s){let q=PX4[ch]||f4g(ch);if(q==="0"||!q)continue;const w=+q[0];for(let r=0;r<8;r++){const v=parseInt(q[r+1]||"0",32);if(!v)continue;for(let b=0;b<w;b++)if(v&(1<<(w-1-b)))C.push([X+b,r])}X+=w+1}
  g={w:Math.max(0,X-1),h:8,c:C}}
 else{const chs=[...s],gl=glyphs(s);chs.forEach((ch,i)=>{if(PX4[ch]&&!F3[ch]&&!F3W[ch]){const q=PX4[ch],w=+q[0];for(let r=1;r<8;r++){const v=parseInt(q[r+1]||"0",32);if(!v)continue;for(let b=0;b<w;b++)if(v&(1<<(w-1-b)))C.push([X+b,r])}X+=w+1;return}
   const V=PX3W[ch];if(V){const [w,R]=V;R.forEach((v,r)=>{for(let b=0;b<w;b++)if(v&(1<<(w-1-b)))C.push([X+b,2+r])});if(ch==="Ó")C.push([X+1,0],[X+2,0]);X+=w+1;return}
   const W=F3W[ch];if(W){W.forEach((v,r)=>{for(let b=0;b<5;b++)if(v&(16>>b))C.push([X+b,2+r])});X+=6;return}
   const k=gl[i],ac=accOf(ch),low=ch!==ch.toUpperCase();for(let r=0;r<k.length;r++){const v=+k[r];if(ac&&r===0&&low)continue;for(let b=0;b<3;b++)if(v&(4>>b))C.push([X+b,2+r])}
   if(ac){const yy=2-(low?1:2);if(ac==="a")C.push([X+1,yy],[X+2,yy]);else if(ac==="t")C.push([X,yy],[X+1,yy],[X+2,yy]);else C.push([X,yy],[X+2,yy])}X+=4});
  g={w:Math.max(0,X-1),h:8,c:C}}
 return PXG[key]=g}
/* sprite cacheado del texto: 1 px por píxel de fuente, con contorno (8 vecinos) */
const PXS={};
function pSpr(s,c,chico,ol){const key=(chico?1:0)+"|"+(ol||"")+"|"+c+"|"+s;let sp=PXS[key];if(sp)return sp;const g=pGlif(s,chico);sp=document.createElement("canvas");sp.width=g.w+2;sp.height=g.h+2;const q=sp.getContext("2d");
 if(ol){q.fillStyle=ol;for(const [x,y] of g.c)q.fillRect(x,y,3,3)}q.fillStyle=c;for(const [x,y] of g.c)q.fillRect(x+1,y+1,1,1);return PXS[key]=sp}
/* tamaño: px es el tamaño de letra que pediría la fuente monoespaciada en las coordenadas actuales */
function pEsc(x,px){const m=x.getTransform?x.getTransform():{a:1,d:1,e:0,f:0};const a=Math.abs(m.a)||1,cs=(px||7)*a;return{m,a,chico:cs<11,k:cs>=26?4:2}}
function pW(x,s,px,o){s=String(s==null?"":s);const E=pEsc(x,px);const ch=o&&o.f?o.f==="3":E.chico;return pGlif(s,ch).w*E.k/E.a}
/* texto de píxel. o={al:"c"|"r", ol:false (sin contorno) o color, f:"3"|"4" (forzar fuente), max: ancho lógico máximo (cambia a F3 y recorta con …)} */
function pTxt(x,s,X,Y,c,px,o){s=String(s==null?"":s);if(!s)return 0;o=o||{};c=c||TPAL.txt;const E=pEsc(x,px);let chico=o.f?o.f==="3":E.chico;
 if(o.max){if(pGlif(s,chico).w*E.k/E.a>o.max)chico=true;if(pGlif(s,chico).w*E.k/E.a>o.max){while(s.length>1&&pGlif(s+"…",chico).w*E.k/E.a>o.max)s=s.slice(0,-1).trimEnd();s+="…"}}
 const ol=o.ol===false?null:(typeof o.ol==="string"?o.ol:(pLum(c)<.38?null:PXO));
 const k=E.k,m=E.m;let cx0=m.a*X+m.e,cy0=m.d*Y+m.f;
 /* red de seguridad: si no cabe en el lienzo, pasa a la fuente chica; si aún no cabe, se recorre a la izquierda o se recorta con … (la prueba de rótulos lo reporta) */
 const CW=x.canvas&&x.canvas.width||1e4,anc=()=>pGlif(s,chico).w*k,ini=()=>o.al==="c"?cx0-anc()/2:o.al==="r"?cx0-anc():cx0;
 if(ini()+anc()>CW-1||ini()<0){if(!chico&&!o.f)chico=true;if(ini()+anc()>CW-1&&!o.al&&anc()<=CW-4)cx0=CW-2-anc();
  if(ini()+anc()>CW-1||ini()<0){const lim=o.al==="c"?Math.min(cx0,CW-cx0)*2-4:o.al==="r"?cx0-2:CW-2-cx0;while(s.length>1&&pGlif(s+"…",chico).w*k>lim)s=s.slice(0,-1).trimEnd();s+="…";
   if(typeof window!=="undefined"&&window.__RTRUNC)try{window.__RTRUNC(x.canvas,s)}catch(e){}}}
 const sp=pSpr(s,c,chico,ol),g=pGlif(s,chico),W=g.w*k;
 if(o.al==="c")cx0-=W/2;else if(o.al==="r")cx0-=W;cx0=Math.round(cx0/2)*2;cy0=Math.round(cy0/2)*2;if(chico)cy0-=k;
 x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;try{x.drawImage(sp,cx0-k,cy0-k,sp.width*k,sp.height*k)}catch(e){}x.restore();
 if(typeof window!=="undefined"&&window.__ROTH)try{window.__ROTH(x.canvas,s,cx0,cy0+(chico?2*k:k),W,(chico?5:6)*k)}catch(e){}
 return W/E.a}
/* formas en la cuadrícula lógica */
function pR(x,X,Y,W,H,c){if(c)x.fillStyle=c;const x0=Math.round(X),y0=Math.round(Y),x1=Math.round(X+W),y1=Math.round(Y+H);if(x1>x0&&y1>y0)x.fillRect(x0,y0,x1-x0,y1-y0)}
function pB(x,X,Y,W,H,c,borde){pR(x,X,Y,W,H,c);if(borde){const x0=Math.round(X),y0=Math.round(Y),w=Math.round(X+W)-x0,h=Math.round(Y+H)-y0;x.fillStyle=borde;x.fillRect(x0,y0,w,1);x.fillRect(x0,y0+h-1,w,1);x.fillRect(x0,y0,1,h);x.fillRect(x0+w-1,y0,1,h)}}
/* caja con biselado de pixel art: luz arriba-izquierda, sombra abajo-derecha y contorno oscuro */
function pPanel(x,X,Y,W,H,c,o){o=o||{};X=Math.round(X);Y=Math.round(Y);W=Math.round(W);H=Math.round(H);pR(x,X,Y,W,H,o.borde||PXO);pR(x,X+1,Y+1,W-2,H-2,c);pR(x,X+1,Y+1,W-2,1,tint(c,.25));pR(x,X+1,Y+1,1,H-2,tint(c,.15));pR(x,X+1,Y+H-2,W-2,1,tint(c,-.3));pR(x,X+W-2,Y+1,1,H-2,tint(c,-.2))}
function pC(x,X,Y,r,c){X=Math.round(X);Y=Math.round(Y);r=Math.max(0,Math.round(r));x.fillStyle=c;for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y)+.35);x.fillRect(X-w,Y+y,w*2+1,1)}}
function pO(x,X,Y,rx,ry,c){X=Math.round(X);Y=Math.round(Y);rx=Math.max(0,Math.round(rx));ry=Math.max(1,Math.round(ry));x.fillStyle=c;for(let y=-ry;y<=ry;y++){const w=Math.floor(rx*Math.sqrt(1-(y*y)/(ry*ry))+.35);x.fillRect(X-w,Y+y,w*2+1,1)}}
function pAro(x,X,Y,r,c,g){g=g||1;X=Math.round(X);Y=Math.round(Y);x.fillStyle=c;for(let y=-r;y<=r;y++){const wo=Math.floor(Math.sqrt(r*r-y*y)+.35),ri=r-g,wi=Math.abs(y)<=ri?Math.floor(Math.sqrt(ri*ri-y*y)+.35):-1;
  if(wi<0)x.fillRect(X-wo,Y+y,wo*2+1,1);else{x.fillRect(X-wo,Y+y,wo-wi,1);x.fillRect(X+wi+1,Y+y,wo-wi,1)}}}
/* círculo con contorno oscuro y brillo (bola de pixel art) */
function pBola(x,X,Y,r,c){pC(x,X,Y,r+1,PXO);pC(x,X,Y,r,c);if(r>=2){pC(x,X+(r>3?1:0),Y+(r>3?1:0),Math.max(1,r-1),c);x.fillStyle=tint(c,-.25);for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y)+.35);if(y>r/3)x.fillRect(Math.round(X)-w,Math.round(Y)+y,w*2+1,1)}pC(x,X,Y,Math.max(1,r-1),c);pR(x,X-r/2,Y-r/2,Math.max(1,r/3),Math.max(1,r/3),tint(c,.55))}}
function pL(x,x1,y1,x2,y2,c,w){w=w||1;x.fillStyle=c;const n=Math.max(1,Math.round(Math.max(Math.abs(x2-x1),Math.abs(y2-y1))));for(let i=0;i<=n;i++)x.fillRect(Math.round(x1+(x2-x1)*i/n-(w>>1)),Math.round(y1+(y2-y1)*i/n-(w>>1)),w,w)}
function pPoli(x,pts,c,w){for(let i=1;i<pts.length;i++)pL(x,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],c,w)}
function pA(x,x1,y1,x2,y2,c,w){pL(x,x1,y1,x2,y2,c,w);const a=Math.atan2(y2-y1,x2-x1);for(const s of[-1,1])pL(x,x2,y2,x2-Math.cos(a+s*.6)*4,y2-Math.sin(a+s*.6)*4,c,w)}
/* flecha gruesa con contorno (para rótulos de causa→efecto) */
function pFlecha(x,x1,y1,x2,y2,c){pA(x,x1,y1+1,x2,y2+1,PXO,2);pA(x,x1,y1,x2,y2,c,2)}
/* tramado 50 % (sombra o textura sin mezclar colores) */
function pTrama(x,X,Y,W,H,c,fase){x.fillStyle=c;X=Math.round(X);Y=Math.round(Y);for(let y=0;y<H;y++)for(let i=(y+(fase||0))%2;i<W;i+=2)x.fillRect(X+i,Y+y,1,1)}
/* ruido determinista (textura estable entre cuadros) */
function pHash(a,b){let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return(h^(h>>>16))>>>0}
/* corre primitivas del juego (px, circ, oval, line, rbc, nucleus, memb…) sobre este lienzo */
function pG(x,fn){const o=cx;cx=x;try{fn()}catch(e){}finally{cx=o}}
/* actor de la memoria visual (sprite con contorno), centrado en X,Y; z=2 lo amplía con Scale2x */
function pAct(x,n,st,X,Y,z,k){try{let sp=actSpr(n,st||"",k||0);if(!sp)return;if(z===2)sp=sprX2(sp);x.drawImage(sp,Math.round(X-sp.width/2),Math.round(Y-sp.height/2))}catch(e){}}
/* fondo de lámina: pizarra con luz de arriba y viñeta, en vez de un azul marino plano */
function pFondo(x,tipo,X,Y,W,H){X=X||0;Y=Y||0;W=W||160;H=H||96;const P={pizarra:["#14243c","#0c1628"],noche:["#0e1a30","#070f1e"],papel:["#f4ecd8","#e6dcc2"],tejido:["#f8e8e0","#efd2cc"],verde:["#16352a","#0b2019"]}[tipo||"pizarra"]||["#14243c","#0c1628"];
 const n=Math.ceil(H/6);for(let i=0;i<n;i++)pR(x,X,Y+i*6,W,6,mix(P[0],P[1],i/n));for(let i=0;i<28;i++){const h=pHash(i,W+H);pR(x,X+h%W,Y+(h>>>8)%H,1,1,tint(P[0],tipo==="papel"||tipo==="tejido"?-.05:.08))}}
/* rótulo inferior como en las escenas: franja oscura y texto amarillo centrado */
function pRot(x,s,c){pR(x,0,86,160,10,PXO);pTxt(x,s,80,87,c||"#ffea33",8,{al:"c",max:156})}
/* título superior en franja */
function pTit(x,s,c){pR(x,0,0,160,10,"#0a1424");pR(x,0,10,160,1,PXO);pTxt(x,s,3,1,c||"#9fe8ff",8,{max:154})}
/* etiqueta con placa (para rótulos sobre dibujos) */
function pEti(x,s,X,Y,c,bg,o){o=o||{};const w=pW(x,s,8,o);const X0=o.al==="c"?X-w/2:o.al==="r"?X-w:X;pR(x,X0-2,Y-1,w+4,10,PXO);pR(x,X0-1,Y,w+2,8,bg||"#2a2848");pTxt(x,s,X0,Y,c||"#ffffff",8,{ol:false,f:o.f});return w}
/* --- piezas de pixel art reutilizables --- */
/* gota de agua */
function pGota(x,X,Y,c){c=c||"#7fd6ea";X=Math.round(X);Y=Math.round(Y);pR(x,X,Y-3,1,1,PXO);pR(x,X-1,Y-2,3,1,PXO);pC(x,X,Y+1,3,PXO);pR(x,X,Y-2,1,1,c);pR(x,X-1,Y-1,3,1,c);pC(x,X,Y+1,2,c);pR(x,X-1,Y,1,1,"#e6fbff")}
/* ion: bola de color con signo */
function pIon(x,X,Y,c,sig){pBola(x,X,Y,3,c);if(sig==="+"){pR(x,X+3,Y-5,3,1,"#ffffff");pR(x,X+4,Y-6,1,3,"#ffffff")}else if(sig==="-")pR(x,X+3,Y-5,3,1,"#ffffff")}
/* célula: membrana con borde, citoplasma y núcleo */
function pCelula(x,X,Y,r,c,nu){pC(x,X,Y,r+1,PXO);pC(x,X,Y,r,tint(c,-.25));pC(x,X,Y,r-1,c);pC(x,X-1,Y-1,Math.max(1,r-3),tint(c,.18));if(nu!==false){pC(x,X+1,Y+1,Math.max(1,Math.round(r*.38)),"#4a2a7a");pR(x,X,Y,1,1,"#8a6ac0")}}
/* riñón en silueta */
function pRinon(x,X,Y,s,c){s=s||1;c=c||"#b8505a";pO(x,X,Y,9*s+1,13*s+1,PXO);pO(x,X,Y,9*s,13*s,c);pO(x,X+4*s,Y,3*s+1,5*s+1,PXO);pO(x,X+5*s,Y,3*s,5*s,"#f6d6a8");pO(x,X-2*s,Y-3*s,4*s,6*s,tint(c,.2));pR(x,X+6*s,Y-1,6*s,2,"#d84a40")}
/* corazón */
function pCorazon(x,X,Y,c){c=c||"#e0393e";pC(x,X-3,Y-2,4,PXO);pC(x,X+3,Y-2,4,PXO);for(let i=0;i<8;i++)pR(x,X-7+i,Y-1+i,15-2*i,1,PXO);pC(x,X-3,Y-2,3,c);pC(x,X+3,Y-2,3,c);for(let i=0;i<7;i++)pR(x,X-6+i,Y-1+i,13-2*i,1,c);pR(x,X-4,Y-4,2,1,tint(c,.5))}
/* cerebro */
function pCerebro(x,X,Y,c){c=c||"#e8a0b4";pO(x,X,Y,13,9,PXO);pO(x,X,Y,12,8,c);for(const [dx,dy] of[[-6,-3],[0,-5],[6,-2],[-4,3],[4,4]])pR(x,X+dx-2,Y+dy,5,1,tint(c,-.25));pR(x,X,Y-7,1,14,tint(c,-.3))}
/* bolsa de solución con etiqueta */
function pBolsa(x,X,Y,c,niv,et){niv=niv==null?1:niv;pR(x,X+4,Y-3,4,3,"#9aa3ad");pPanel(x,X,Y,12,18,"#dfe9f0");pR(x,X+1,Y+1+16*(1-niv),10,16*niv,tint(c||"#7fd6ea",.45));pR(x,X+1,Y+4,10,4,c||"#7fd6ea");pR(x,X+5,Y+18,2,4,"#9aa3ad");if(et)pTxt(x,et,X+6,Y+24,TPAL.txt,6,{al:"c"})}
/* persona de pie (vista frontal) */
function pPersona(x,X,Y,o){o=o||{};const piel=o.piel||"#e5b48f",ropa=o.ropa||"#2f7de1";pR(x,X+4,Y-1,10,10,PXO);pR(x,X+5,Y,8,8,piel);pR(x,X+5,Y,8,2,"#3a2a1c");pR(x,X+7,Y+4,1,1,PXO);pR(x,X+10,Y+4,1,1,PXO);
 pR(x,X+1,Y+8,16,20,PXO);pR(x,X+2,Y+9,14,18,ropa);pR(x,X+2,Y+9,14,2,tint(ropa,.25));pR(x,X,Y+10,2,12,piel);pR(x,X+16,Y+10,2,12,piel);pR(x,X+3,Y+27,5,10,PXO);pR(x,X+10,Y+27,5,10,PXO);pR(x,X+4,Y+27,3,9,"#22344d");pR(x,X+11,Y+27,3,9,"#22344d")}
/* frasco/vaso de orina */
function pOrina(x,X,Y,c,niv){pPanel(x,X,Y,12,16,"#dfe9f0");pR(x,X+1,Y+15-Math.round(13*(niv==null?.7:niv)),10,Math.round(13*(niv==null?.7:niv)),c||"#f2d24a");pR(x,X-1,Y-2,14,3,"#9aa3ad")}
/* barra-medidor con contorno */
function pMed(x,X,Y,W,H,v,c,fondo){pR(x,X-1,Y-1,W+2,H+2,PXO);pR(x,X,Y,W,H,fondo||"#22324a");pR(x,X,Y,Math.round(W*tCl(v,0,1)),H,c);pR(x,X,Y,Math.round(W*tCl(v,0,1)),1,tint(c,.4))}
/* membrana vertical (bicapa amarilla de las escenas) con poros opcionales */
function pMemb(x,X,Y0,Y1,poros){for(let y=Y0;y<Y1;y++){pR(x,X,y,1,1,"#c89040");pR(x,X+2,y,1,1,"#c89040");pR(x,X+1,y,1,1,y%2?"#f2d8a0":"#e8c070")}if(poros)for(const y of poros)pR(x,X,y,3,3,"#0c1628")}
/* línea discontinua */
function pDash(x,x1,y1,x2,y2,c,on,off){on=on||3;off=off||2;const n=Math.max(1,Math.round(Math.max(Math.abs(x2-x1),Math.abs(y2-y1))));x.fillStyle=c;for(let i=0;i<=n;i++)if(i%(on+off)<on)x.fillRect(Math.round(x1+(x2-x1)*i/n),Math.round(y1+(y2-y1)*i/n),1,1)}
/* marco de gráfica: fondo, ejes y etiquetas; devuelve {X:(v)=>x, Y:(v)=>y} para valores 0–1 */
function pGraf(x,X,Y,W,H,o){o=o||{};pPanel(x,X,Y,W,H,o.c||"#0a1a2c");const L=X+(o.izq==null?4:o.izq),B=Y+H-(o.abajo==null?4:o.abajo),R=X+W-4,T=Y+4;pR(x,L,T,1,B-T,"#5a7a98");pR(x,L,B,R-L,1,"#5a7a98");
 if(o.ylab)pTxt(x,o.ylab,X+3,Y+2,TPAL.dim,5);if(o.xlab)pTxt(x,o.xlab,R,B+1,TPAL.dim,5,{al:"r"});return{X:v=>L+1+(R-L-2)*v,Y:v=>B-1-(B-T-2)*v,L,B,R,T}}
/* reloj pequeño */
function pReloj(x,X,Y,h){pC(x,X,Y,6,PXO);pC(x,X,Y,5,"#f4f4f4");pR(x,X,Y-4,1,4,PXO);const a=(h||0)/12*2*Math.PI;pL(x,X,Y,X+Math.round(Math.sin(a)*3),Y-Math.round(Math.cos(a)*3),TPAL.rojo)}
/* túbulo horizontal en corte: epitelio cúbico arriba y abajo, luz al centro. Devuelve la y de la luz */
function pTuboH(x,X,Y,W,H,o){o=o||{};const ep=o.ep||"#f0a8c0",lu=o.luz||"#fff4dc",cel=o.cel||8,g=o.grosor||9;
 pR(x,X,Y-1,W,H+2,PXO);pR(x,X,Y,W,H,ep);pR(x,X,Y+g,W,H-2*g,lu);pR(x,X,Y+g-1,W,1,"#c86a88");pR(x,X,Y+H-g,W,1,"#c86a88");
 for(let i=X;i<X+W;i+=cel){pR(x,i,Y,1,g,"#d27a98");pR(x,i,Y+H-g,1,g,"#d27a98");pC(x,i+cel/2,Y+g/2,1,"#4a2a7a");pC(x,i+cel/2,Y+H-g/2,1,"#4a2a7a")}
 for(let i=X;i<X+W;i+=2){pR(x,i,Y+g,1,1,"#f8d8e4");pR(x,i,Y+H-g-1,1,1,"#f8d8e4")}return Y+H/2}
/* capilar horizontal con eritrocitos que fluyen */
function pVasoH(x,X,Y,W,H,f,o){o=o||{};pR(x,X,Y-1,W,H+2,PXO);pR(x,X,Y,W,H,"#c86a7a");pR(x,X,Y+2,W,H-4,o.luz||"#f2b8b4");for(let i=0;i<Math.floor(W/14);i++){const xx=X+((i*14+(f||0)*(o.v||1))%W);pG(x,()=>rbc(xx,Y+H/2,Math.max(1,Math.min(3,(H>>1)-2))))}}
/* tarjeta con valor grande: rótulo chico arriba, valor grande abajo */
function pDato(x,X,Y,W,lab,val,c,bg){pPanel(x,X,Y,W,22,bg||"#16283f");pTxt(x,lab,X+W/2,Y+2,TPAL.dim,5,{al:"c",max:W-4});pTxt(x,val,X+W/2,Y+10,c||TPAL.txt,8,{al:"c",max:W-4})}
/* figura humana sentada/de pie con nivel de agua (cuerpo como recipiente) */
function pCuerpoAgua(x,X,Y,niv,c){c=c||"#3a8ad8";pC(x,X+9,Y+5,6,PXO);pC(x,X+9,Y+5,5,"#e5b48f");pR(x,X+1,Y+11,17,32,PXO);pR(x,X+2,Y+12,15,30,"#e5b48f");pR(x,X-2,Y+13,4,16,PXO);pR(x,X+17,Y+13,4,16,PXO);pR(x,X-1,Y+14,2,14,"#e5b48f");pR(x,X+18,Y+14,2,14,"#e5b48f");
 const h=Math.round(30*(niv==null?.6:niv));pR(x,X+2,Y+42-h,15,h,c);pR(x,X+2,Y+42-h,15,1,tint(c,.45));pTrama(x,X+2,Y+43-h,15,Math.max(0,h-2),tint(c,-.15));pR(x,X+3,Y+43,5,10,PXO);pR(x,X+11,Y+43,5,10,PXO)}
/* chip (botón de pixel art) con texto */
function pChip(x,s,X,Y,W,on,c){pPanel(x,X,Y,W,12,on?(c||TPAL.ok):"#22324a");pTxt(x,s,X+W/2,Y+2,on?PXO:TPAL.dim,8,{al:"c",ol:false,max:W-4})}
/* fila de datos (HUD de monitor): reparte los rótulos [texto,color] entre X0 y X1 con huecos iguales; si no caben, pasa a fuente chica */
function pFila(x,items,X0,X1,Y,px){items=items.filter(Boolean);let ws=items.map(h=>pW(x,h[0],px)),tot=ws.reduce((a,b)=>a+b,0),f;if(tot>X1-X0){f="3";ws=items.map(h=>pW(x,h[0],px,{f:"3"}));tot=ws.reduce((a,b)=>a+b,0)}
 const gap=items.length>1?Math.max(0,(X1-X0-tot)/(items.length-1)):0;let X=X0;items.forEach((h,i)=>{pTxt(x,h[0],X,Y,h[1],px,{f});X+=ws[i]+gap})}
