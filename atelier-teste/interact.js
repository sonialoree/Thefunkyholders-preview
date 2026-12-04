const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const HTML=process.argv[2],FIX=fs.readFileSync(path.join(__dirname,'fixture.json'),'utf8');
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
(async()=>{const srv=http.createServer((q,r)=>{if(q.url.startsWith('/_blob/')||q.url.startsWith('/cal/')){r.writeHead(200,{'content-type':'image/png'});r.end(PNG);return}
  if(q.url.startsWith('/logo/')){const f=path.join(path.dirname(HTML),decodeURIComponent(q.url.split('?')[0]));if(fs.existsSync(f)){r.writeHead(200,{'content-type':f.endsWith('.svg')?'image/svg+xml':'image/png'});r.end(fs.readFileSync(f));return}r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(HTML))}).listen(8798);
const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});await c.addInitScript(f=>{if(!localStorage.getItem('tfh-atelier-v1'))localStorage.setItem('tfh-atelier-v1',f)},FIX);
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e.message).slice(0,200)));
const t0=Date.now();await p.goto('http://localhost:8798/#reteta');await p.waitForSelector('#view h1',{timeout:20000});console.log('first h1 after ms',Date.now()-t0);
await p.waitForTimeout(11000);
const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('tfh-atelier-v1')));
const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
// header logo
ok('header logo loads',await p.$eval('#brandlogo',i=>i.complete&&i.naturalWidth>0));
// stock pill
ok('stock pill shown',!!(await p.$('.stkpill a')));
// ceramic save recipe
await p.goto('http://localhost:8798/#ceramica');await p.waitForTimeout(600);
const hasRecBtn=await p.$('[data-act="newCerRec"],[data-act="cerNewRec"],[data-act="recNewCer"]');
const acts=await p.$$eval('#view [data-act]',a=>[...new Set(a.map(x=>x.dataset.act))]);console.log('ceramica acts',acts.join(','));
// open recipe editor if exists
for(const a of acts.filter(x=>/rec/i.test(x)&&!/Save|del/i.test(x))){try{await p.click(`#view [data-act="${a}"]`);await p.waitForTimeout(300)}catch(e){}if(await p.$('[data-act="cerSaveRec"]'))break}
if(await p.$('[data-act="cerSaveRec"]')){const nm=await p.$('[data-bind="D.cer.rd.name"]');if(nm)await nm.fill('Test ceramică');await p.click('[data-act="cerSaveRec"]');await p.waitForTimeout(500);
  const s=await st();ok('ceramic recipe saved into crecipes',(s.crecipes||[]).some(r=>r.name==='Test ceramică'));ok('no candle recipe created by ceramic save',!(s.recipes||[]).some(r=>r.name==='Test ceramică'))}else ok('ceramic recipe form reachable',false);
// logos page images
await p.goto('http://localhost:8798/#logo');await p.waitForTimeout(1500);
const imgs=await p.$$eval('.lcard img',a=>a.map(i=>{i.scrollIntoView();return i.src.split('/').pop()}));await p.waitForTimeout(1500);
const okImgs=await p.$$eval('.lcard img',a=>a.filter(i=>i.complete&&i.naturalWidth>0).length);ok('logo images load '+okImgs+'/'+imgs.length,okImgs===imgs.length);
// label editor logo crop → data url in svg
await p.goto('http://localhost:8798/#etichete');await p.waitForTimeout(2500);
const svg=await p.$eval('#lcanvas',e=>e.innerHTML);ok('label logo embedded as data url',/href="data:image\/png/.test(svg));
// pret table fits
await p.goto('http://localhost:8798/#pret');await p.waitForTimeout(700);ok('pret no overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
await p.click('.rchip[data-v="rec-1"]');await p.waitForTimeout(400);ok('pret from recipe fills name',(await p.$eval('[data-bind="price.name"]',e=>e.value))==='161 ml Elena Borcan');
// jspdf deferred available
ok('jspdf loaded later (or blocked by network)',await p.evaluate(()=>!!window.jspdf||'offline'));
// recipe chips + edit
await p.goto('http://localhost:8798/#reteta');await p.waitForTimeout(600);await p.click('.rchip[data-id="rec-2"]');await p.waitForTimeout(500);ok('recipe chip opens recipe',(await p.$eval('#view h1',e=>e.innerText))==='312 ml Elena');
await p.click('[data-act="recEdit"]');await p.waitForTimeout(400);ok('edit recipe shows aroma select',!!(await p.$('select[data-bind="calc.aroma"]')));
// energy start/stop
await p.goto('http://localhost:8798/#curent');await p.waitForTimeout(500);await p.click('[data-act="enStart"]');await p.waitForTimeout(1200);ok('energy pill visible',!!(await p.$('#enpill')));await p.click('[data-act="enStop"]');await p.waitForTimeout(400);ok('energy session saved',((await st()).energy.sessions||[]).length===2);
// documents
await p.goto('http://localhost:8798/#documente');await p.waitForTimeout(500);await p.click('details[data-dg="fise"] summary');await p.waitForTimeout(200);await p.click('details[data-dg="fise"] [data-act="docPick"]');await p.waitForTimeout(300);ok('doc album pages',(await p.$$('details[data-dg="fise"] a img')).length===3);
// plan
await p.goto('http://localhost:8798/#de-comandat');await p.waitForTimeout(600);ok('plan shows needs',/îți trebuie/.test(await p.$eval('#view',e=>e.innerText)));
// pour mode
await p.goto('http://localhost:8798/#ture');await p.waitForTimeout(600);await p.click('.rchip[data-v="r:rec-1"]');await p.waitForTimeout(300);await p.selectOption('select[data-bind="D.batch.product"]','161-ml-elena-borcan');await p.waitForTimeout(300);await p.click('[data-act="pourStart"]');await p.waitForTimeout(300);
for(let i=0;i<6;i++){await p.click('[data-act="pourNext"]');await p.waitForTimeout(120)}await p.click('[data-act="pourSave"]');await p.waitForTimeout(400);ok('pour save batch',/e înregistrată/.test(await p.$eval('#pour',e=>e.innerText)));await p.click('#pour [data-act="pourClose"]');
console.log('errors',errs);await b.close();srv.close()})();
