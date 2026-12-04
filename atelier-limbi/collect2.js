// Collect every visible UI string (text nodes + placeholder/aria-label/title) across views and states.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const HTML=process.argv[2],OUT=process.argv[3];const FIX=fs.readFileSync(path.join(__dirname,'..','audit','fixture.json'),'utf8');
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
const VIEWS=['stoc','jurnal','curent','ture','profit','reteta','pret','comenzi','catalog','etichete','logo','asistent','furnizori','facturi','documente','de-comandat','ceramica','calendar','cal-zile','cal-grafica'];
(async()=>{const srv=http.createServer((q,r)=>{if(q.url.startsWith('/logo/')){const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));if(fs.existsSync(f)){r.writeHead(200,{'content-type':f.endsWith('.svg')?'image/svg+xml':'image/png'});r.end(fs.readFileSync(f));return}}
  if(q.url.startsWith('/_blob/')||q.url.startsWith('/cal/')){r.writeHead(200,{'content-type':'image/png'});r.end(PNG);return}
  r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(HTML))}).listen(8780+Math.floor(Math.random()*15));
const port=srv.address().port;const b=await chromium.launch();const all=new Set();const errs=[];
const grab=async p=>{const a=await p.evaluate(()=>{const o=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){const pe=n.parentElement;if(!pe||pe.closest('script,style,svg,#lcanvas,option'))continue;const t=n.nodeValue.replace(/\s+/g,' ').trim();if(t)o.push(t)}
  document.querySelectorAll('option').forEach(e=>{const t=e.textContent.replace(/\s+/g,' ').trim();if(t)o.push(t)});
  document.querySelectorAll('[placeholder],[aria-label],[title],img[alt]').forEach(e=>['placeholder','aria-label','title','alt'].forEach(k=>{const v=e.getAttribute(k);if(v&&v.trim())o.push(v.trim())}));return o});a.forEach(x=>all.add(x))};
for(const fix of [FIX,null]){const c=await b.newContext({...devices['iPhone 13']});if(fix)await c.addInitScript(f=>{localStorage.setItem('tfh-atelier-v1',f)},fix);
  await c.addInitScript(l=>{localStorage.setItem('fh-lang',l)},process.env.LNG||'en');const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(`http://localhost:${port}/#reteta`);await p.waitForTimeout(11000);
  for(const v of VIEWS){await p.goto(`http://localhost:${port}/#`+v);await p.waitForTimeout(500);await grab(p);
    // open all details, then click safe toggles one by one
    await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.waitForTimeout(150);await grab(p);
    const acts=await p.$$eval('#view [data-act]',a=>a.map((x,i)=>({i,act:x.dataset.act})));
    const SAFE=/^(catTab|calcMode|layerMode|labWhich|cerMode|cbDest|cpType|recPick|railSet|docPick|catInfo|editCat|waxEdit|newRec|recEdit|newExp|expAddLine|enStart|enStop|stkTab|aiTab|aiMode|go|calArt|calDay|calTab|shopOpen|expEdit|editOrder|docEdit|recLine|addLayer|addBlend|phOpen|labSel|ordNew|toggle\w*|show\w*|open\w*|tab\w*|mode\w*)$/;
    const seen=new Set();for(const a of acts){if(!SAFE.test(a.act))continue;const key=a.act+(a.act==='catTab'||a.act==='railSet'||a.act==='go'?a.i:'');if(seen.has(a.act)&&!/catTab|calcMode|layerMode|labWhich|cerMode|cbDest|cpType|aiTab|aiMode|calTab/.test(a.act))continue;seen.add(a.act);
      try{await p.evaluate(i=>{const el=document.querySelectorAll('#view [data-act]')[i];el&&el.click()},a.i);await p.waitForTimeout(200);await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await grab(p);
        if(await p.$('#pour')){await p.evaluate(()=>document.querySelector('#pour [data-act="pourClose"]').click())}
        if(await p.$('#sheet')){await p.evaluate(()=>document.querySelector('#sheet').remove())}
      }catch(e){}
      if(!(await p.evaluate(v=>location.hash==='#'+v,v))){await p.goto(`http://localhost:${port}/#`+v);await p.waitForTimeout(300)}}}
  // pour mode steps
  await p.goto(`http://localhost:${port}/#ture`);await p.waitForTimeout(400);
  try{await p.evaluate(()=>document.querySelector('[data-act="pourStart"]').click());for(let i=0;i<7;i++){await p.waitForTimeout(150);await grab(p);await p.evaluate(()=>{const b=document.querySelector('#pour [data-act="pourNext"]');b&&b.click()})}await p.evaluate(()=>{const b=document.querySelector('#pour [data-act="pourSave"]');b&&b.click()});await p.waitForTimeout(200);await grab(p);await p.evaluate(()=>document.querySelector('#pour [data-act="pourClose"]').click())}catch(e){}
  await c.close()}
fs.writeFileSync(OUT,JSON.stringify([...all].sort(),null,0));console.log('strings',all.size,'errors',errs.length,errs.slice(0,3));await b.close();srv.close()})();
