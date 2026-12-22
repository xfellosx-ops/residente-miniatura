// Capturas de todos los lienzos de los talleres (láminas, calculadoras, casos, simuladores) para revisión visual.
// Uso: node tests/capturas_talleres.js <carpeta> [ancho] [alto] [id_taller]
const path=require('path'),fs=require('fs');const {chromium}=require('playwright');
(async()=>{const out=process.argv[2]||'capturas';const W=+(process.argv[3]||360),H=+(process.argv[4]||640),only=process.argv[5]||'';fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'..','dist','index.html'));await p.waitForTimeout(300);
 const clr=async()=>{for(let i=0;i<4&&await p.$('.modal button');i++)await p.click('.modal button')};
 const ids=await p.evaluate(()=>window.__G.TALLERES.map(t=>t.id));let n=0;
 const shot=async(nom)=>{const c=await p.$('.tscr');if(!c)return;await p.waitForTimeout(250);await c.scrollIntoViewIfNeeded();await c.screenshot({path:path.join(out,nom+'.png')});n++};
 const abre=async(id)=>{await clr();await p.evaluate(()=>window.__G.talleres());await p.click('[data-t="'+id+'"]');await p.waitForTimeout(60)};
 const recorre=async(lab,reabrir)=>{
  if(await p.$('#tres')||(await p.$('.tscr')&&await p.$('[data-a]'))){await shot(lab);return}
  if(await p.$('[data-c]')){const nc=(await p.$$('[data-c]')).length;for(let c=0;c<nc;c++){await reabrir();await p.click('[data-c="'+c+'"]');await p.waitForTimeout(60);await shot(lab+'_c'+c)}return}
  if(await p.$('.tscr')){let k=0;await shot(lab+'_p0');for(;k<40&&await p.$('#tln');k++){await p.click('#tln');await shot(lab+'_p'+(k+1))}return}
  if(await p.$('[data-s]')){const n2=(await p.$$('[data-s]')).length;for(let j=0;j<n2;j++){await reabrir();if(!(await p.$('[data-s="'+j+'"]')))break;await p.click('[data-s="'+j+'"]');await p.waitForTimeout(60);
    await recorre(lab+'-'+j,async()=>{await reabrir();await p.click('[data-s="'+j+'"]');await p.waitForTimeout(40)})}}};
 for(const id of ids){if(only&&id!==only)continue;await abre(id);const ns=(await p.$$('[data-s]')).length;
  for(let s=0;s<ns;s++){const re=async()=>{await abre(id);await p.click('[data-s="'+s+'"]');await p.waitForTimeout(60)};await re();await recorre(id+'_'+s,re)}}
 console.log('capturas',n,'en',out);await b.close()})();
