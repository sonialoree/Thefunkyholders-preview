// Audit crawler: every view at phone + desktop width, collects errors, overflow, tiny text, overlap with fixed nav.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const HTML=process.argv[2],OUT=process.argv[3]||'shots',FIX=fs.readFileSync(path.join(__dirname,'fixture.json'),'utf8');
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
fs.mkdirSync(OUT,{recursive:true});
(async()=>{const srv=http.createServer((q,r)=>{if(q.url.startsWith('/_blob/')){r.writeHead(200,{'content-type':'image/png'});r.end(PNG);return}
  if(q.url.startsWith('/cal/')){r.writeHead(200,{'content-type':'image/png'});r.end(PNG);return}
  if(q.url.startsWith('/logo/')){const f=path.join(path.dirname(HTML),decodeURIComponent(q.url.split('?')[0]));if(fs.existsSync(f)){r.writeHead(200,{'content-type':f.endsWith('.svg')?'image/svg+xml':'image/png'});r.end(fs.readFileSync(f));return}r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(HTML))}).listen(8799);
const b=await chromium.launch();const res={};
for(const [label,ctxOpt] of [['phone',{...devices['iPhone 13']}],['wide',{viewport:{width:1100,height:900}}]]){
  const c=await b.newContext(ctxOpt);await c.addInitScript(f=>{localStorage.setItem('tfh-atelier-v1',f)},FIX);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e.message).slice(0,200)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|Failed to load resource/.test(m.text()))errs.push('console: '+m.text().slice(0,200))});
  await p.goto('http://localhost:8799/#reteta');await p.waitForTimeout(11000);
  const views=await p.evaluate(()=>{try{return (window.__V||null)}catch(e){return null}});
  const VIEWS=['stoc','jurnal','curent','ture','profit','reteta','pret','comenzi','catalog','etichete','logo','asistent','furnizori','facturi','documente','de-comandat','ceramica','calendar'];
  for(const v of VIEWS){errs.length=0;await p.goto('http://localhost:8799/#'+v);await p.waitForTimeout(900);
    const info=await p.evaluate(()=>{const W=document.documentElement.clientWidth,out={sw:document.documentElement.scrollWidth,W,wide:[],small:[],h1:(document.querySelector('#view h1')||{}).innerText||'',len:document.querySelector('#view').innerText.length,view:location.hash};
      document.querySelectorAll('#view *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&r.right>W+2&&!e.closest('.rrail,.seg,.calart,pre,.scroll'))out.wide.length<6&&out.wide.push(e.tagName+'.'+(e.className||'').toString().slice(0,30)+' '+Math.round(r.right));
        if(e.children.length===0&&e.innerText&&e.innerText.trim()){const fs=parseFloat(getComputedStyle(e).fontSize);if(fs<12)out.small.length<5&&out.small.push(e.tagName+' '+fs+' '+e.innerText.slice(0,25))}});
      return out});
    await p.screenshot({path:`${OUT}/${label}-${v}.png`,fullPage:true});
    res[label+':'+v]={...info,errors:errs.slice()};}
  await c.close()}
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify(res,null,1));
for(const [k,v] of Object.entries(res)){const bad=v.errors.length||v.sw>v.W+2||v.wide.length||v.small.length;console.log((bad?'!! ':'ok ')+k,'h1='+v.h1,v.sw>v.W+2?'OVERFLOW '+v.sw+'>'+v.W:'',v.wide.length?'wide:'+v.wide.join('|'):'',v.small.length?'small:'+v.small.join('|'):'',v.errors.length?'ERR:'+v.errors.join(' || '):'')}
await b.close();srv.close()})();
