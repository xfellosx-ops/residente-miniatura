// Pasar la partida entre dos dispositivos con un archivo: A exporta (📤 ENVIAR), B lo abre (📥 ABRIR PARTIDA) y recibe el avance.
const path=require('path'),fs=require('fs'),os=require('os');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const fail=m=>{console.log('PARTIDA: '+m);bad++};const url='file://'+path.join(__dirname,'..','dist','index.html');
 const ctxA=await b.newContext({viewport:{width:400,height:860}}),A=await ctxA.newPage();await A.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await A.goto(url);await A.waitForTimeout(300);
 const data=await A.evaluate(()=>{G.done["1"]=1;G.racha=4;G.rachaF=hoyF();gsave();GS["PRUEBA-1"]={b:3,due:Date.now()+864e5,t:Date.now(),last:1};gssave();return window.__G.exportar()});
 await A.evaluate(()=>partida(title));if(!(await A.$('#p6'))||!(await A.$('#p7')))fail('sin botones ENVIAR/ABRIR');
 const f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'rm-')),'residente-partida.json');fs.writeFileSync(f,data);
 const ctxB=await b.newContext({viewport:{width:400,height:860}}),B=await ctxB.newPage();await B.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await B.goto(url);await B.waitForTimeout(300);
 await B.evaluate(()=>partida(title));await B.setInputFiles('#pfile',f);await B.waitForTimeout(1500);
 const r=await B.evaluate(()=>({done:!!G.done["1"],gs:!!GS["PRUEBA-1"]}));if(!r.done||!r.gs)fail('el otro dispositivo no recibió el avance '+JSON.stringify(r));
 console.log(bad?'PARTIDA FALLA':'PARTIDA PASA');await b.close();process.exit(bad?1:0)})();
