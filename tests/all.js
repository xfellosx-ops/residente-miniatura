// Construye y juega cada nivel (o los indicados: node tests/all.js levels/9-6-anca) en modo correcto y con 35 % de errores,
// y luego corre las pruebas del mapa, la Torre, etc.
// Por partes (cada una en menos de 30 min): npm test -- --parte 1/3 (o --parte=2/3). Reparte niveles y pruebas en turno rotativo;
// correr 1/n … n/n cubre lo mismo que la suite completa.
const {execFileSync,spawn}=require('child_process');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'..');
const argv=process.argv.slice(2),pick=[];let parte=null;
for(let i=0;i<argv.length;i++){const m=argv[i].match(/^--parte(?:=(.*))?$/);if(!m){pick.push(argv[i]);continue}
 const v=(m[1]!=null?m[1]:argv[++i]||'').match(/^(\d+)\/(\d+)$/);if(!v||+v[1]<1||+v[1]>+v[2]){console.error('Uso: npm test -- --parte k/n (1 ≤ k ≤ n)');process.exit(2)}parte=[+v[1],+v[2]]}
const mine=(a)=>parte?a.filter((_,i)=>i%parte[1]===parte[0]-1):a;
const all=pick.length?pick:fs.readdirSync(path.join(root,'levels')).filter(d=>fs.existsSync(path.join(root,'levels',d,'story.json'))).sort((a,b)=>a.localeCompare(b,'es',{numeric:true})).map(d=>'levels/'+d);
const levels=pick.length?all:mine(all);
const EXTRAS=["map.js","torre.js","sync.js","pwa.js","audio.js","estudio.js","alarma.js","partida.js","escenas.js","pruebas.js","equipo.js","imagenes.js","decision.js","narco.js","contrarreloj.js","mortal.js","portema.js","guardiafx.js","minijuegos.js","algoritmos.js","talleres.js","rotulos.js"];
const extras=mine(EXTRAS);
if(parte)console.log('Parte '+parte[0]+'/'+parte[1]+': '+levels.length+' nivel(es) y '+extras.length+' prueba(s): '+extras.join(', '));
const run=(file,mode)=>new Promise(res=>{const p=spawn('node',[path.join(__dirname,'play.js'),mode,file],{cwd:root});let out='';p.stdout.on('data',d=>{out+=d});p.stderr.on('data',d=>process.stderr.write(d));p.on('close',code=>res({code,out}))});
(async()=>{const jobs=[],todo=[];
 for(const l of levels){const id=JSON.parse(fs.readFileSync(path.join(root,l,'story.json'),'utf8')).meta.id;execFileSync('python3',['build.py',l],{cwd:root,stdio:'inherit'});
  for(const m of ['correct','errors'])todo.push([l,m,path.join(root,'dist',id+'.html')])}
 const worker=async()=>{while(todo.length){const [l,m,f]=todo.shift();jobs.push({l,m,...await run(f,m)})}};await Promise.all(Array.from({length:6},worker));
 const rs=await Promise.all(jobs);let bad=0;
 if(extras.length){execFileSync("python3",["build.py"],{cwd:root,stdio:"inherit"});execFileSync("python3",["build.py","--pwa"],{cwd:root,stdio:"inherit"})}
 for(const f of extras)try{execFileSync("node",[path.join(__dirname,f)],{cwd:root,stdio:"inherit"})}catch(e){bad++;console.log('FALLA '+f)}
 for(const r of rs){const ok=r.code===0&&/DONE/.test(r.out)&&/errors \[\]/.test(r.out);if(!ok)bad++;console.log((ok?'PASA ':'FALLA')+' '+r.l+' '+r.m)}
 process.exit(bad?1:0)})();
