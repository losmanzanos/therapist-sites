h=open('books-v1.html').read(); new=open('new.js').read(); seed=open('seed.js').read()
def rep(a,b,n=1):
    global h
    assert h.count(a)==n,(a[:60],h.count(a))
    h=h.replace(a,b)
css='''
.cols2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:20px}
.sec{margin:34px 0 12px}
.ed{border:0;padding:0;margin:0;min-width:0}
.item,.blk{border:1px solid var(--ln);padding:16px;margin-bottom:12px;background:var(--pl)}
textarea{resize:vertical;line-height:1.45}
.chk{display:flex;align-items:center;gap:10px;font-size:16px;font-weight:400;flex-wrap:wrap}
.chk input[type=checkbox],.chk input[type=radio]{width:22px;min-height:22px;height:22px;flex:none;accent-color:#2f4636}
a{color:inherit;text-underline-offset:4px}
a.btn,label.btn{display:inline-flex;align-items:center;text-decoration:none}
label.btn:focus-within{outline:3px solid var(--yl);outline-offset:2px}
.ph{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;margin-bottom:14px}
.ph figure{margin:0;display:grid;gap:6px;align-content:start}
.ph img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;border:1px solid var(--ln)}
.ph.view{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}
.ph figcaption{font-size:14px;color:var(--mut)}
details{margin-top:12px}
summary{cursor:pointer;min-height:44px;display:flex;align-items:center;text-decoration:underline;text-underline-offset:4px}
.demo{display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;justify-content:space-between;background:#2f4636;color:#e7e3d8;padding:12px 16px;margin-bottom:16px;font-size:15px}
.demo .btn{background:#e7e3d8;color:#15150f;border-color:#e7e3d8}
.cbar{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;justify-content:space-between;background:var(--bg);border:1px solid var(--ink);padding:10px 16px;margin-bottom:20px}
.doc{background:var(--pl);padding:clamp(18px,4vw,48px);max-width:920px;margin:0 auto}
.dtop{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:18px;font-size:15px;align-items:start}
.dtop h2{justify-self:end}
.dtop svg{flex:none}
.meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:18px;margin:28px 0;font-size:15px;overflow-wrap:anywhere}
.meta span,.sigs span{display:block;font-size:13px;color:var(--mut);border-top:1px solid var(--ink);padding-top:6px;margin-bottom:4px}
.itab thead th{background:var(--ink);color:var(--bg);padding:10px 12px;border:0}
.itab td,.itab th.n,.itab td.n{padding:14px 12px}
.itab thead th.n{padding:10px 12px}
.doc ul{margin:6px 0 0;padding-left:1.2em}.doc li{margin:2px 0}
.doc section{margin-top:28px}.doc section h3{margin-bottom:8px}
.doc h4{font:600 16px 'Instrument Sans',sans-serif;margin:16px 0 4px}
.doc p{margin:0 0 8px}
.total{justify-content:flex-end;gap:20px;margin-top:24px;padding-top:14px;border-top:1px solid var(--ink)}
.terms{font-size:15px}
.sigs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:28px;margin:36px 0 18px}
.sigimg{height:92px;display:flex;align-items:flex-end}
.sigimg img{max-height:88px;max-width:100%;background:#f2efe8}
#sig{width:100%;height:auto;aspect-ratio:16/5;background:#fff;border:1px solid var(--ink);touch-action:none;display:block;margin:12px 0 4px;cursor:crosshair}
body.client header,body.client .note{display:none}
#toast{position:fixed;left:50%;bottom:18px;translate:-50% 0;background:var(--ink);color:var(--bg);padding:10px 16px;font-size:15px;width:max-content;max-width:calc(100% - 24px);z-index:20}
#toast:empty{display:none}
@media(max-width:600px){.dtop h2{justify-self:start}.cbar .row{width:100%}}
@media print{header,.note,.noprint,button,.btn,#toast{display:none!important}body{background:#fff;color:#000}.doc{background:#fff;padding:0;max-width:none}main.wrap{padding:0}body:has(dialog[open]) main{display:none}dialog{position:static;border:0;width:100%;max-height:none}.itab thead th{background:#000;color:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.doc section h3,.doc h4{break-after:avoid}.ph figure,.sigs{break-inside:avoid}}
'''
i=h.index('</style>'); h=h[:i]+css.strip('\n')+'\n'+h[i:]
rep('<a href="#overview">Overview</a><a href="#projects">Projects</a><a href="#invoices">Invoices</a><a href="#money">Money</a>','<a href="#overview">Overview</a><a href="#estimates">Estimates</a><a href="#projects">Projects</a><a href="#invoices">Invoices</a><a href="#money">Money</a><a href="#settings">Settings</a>')
rep("let S;const KEY='bw-books-demo-2';\ntry{S=JSON.parse(localStorage.getItem(KEY))}catch(_){}\nif(!S||!S.projects)S=sample();\nconst save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}};",seed.replace("const BIZ={","const DEFBIZ={")+r"""let S=null,API=null,VER=0,ME='',CANMAIL=false,PUB=null;const KEY='bw-books-demo-3',QS=new URLSearchParams(location.search);
const BIZ=new Proxy({},{get:(_,k)=>((S&&S.biz)||DEFBIZ)[k]||''});
const toast=m=>{const t=$('#toast');t.textContent=m;clearTimeout(toast.t);toast.t=setTimeout(()=>t.textContent='',7000)};
const tok=()=>{const a=new Uint8Array(24);crypto.getRandomValues(a);return Array.from(a,x=>'abcdefghijkmnpqrstuvwxyz23456789'[x%32]).join('')};
const fix=s=>{s.biz=s.biz||{...DEFBIZ};s.pay=s.pay||'';s.lib=s.lib||[];s.terms=s.terms??TERMS;s.mysig=s.mysig||'';for(const k of ['clients','projects','time','invoices','expenses','estimates'])s[k]=s[k]||[];s.seq=s.seq||1001;s.eseq=s.eseq||120;[...s.estimates,...s.invoices].forEach(d=>{if(!d.tok)d.tok=tok()});return s};
const blank=()=>fix({seq:1001,eseq:120,lib:LIB.map(x=>({...x})),terms:TERMS});
let saveT=null,saving=false,dirty=false;
async function push(){if(!API||PUB)return;if(saving){dirty=true;return}saving=true;dirty=false;
  try{const r=await fetch(API+'state',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({state:S,ver:VER})}),j=await r.json();
    if(r.status===409){const srv=j.state||{};for(const k of ['estimates','invoices'])for(const d of S[k]){const o=(srv[k]||[]).find(x=>x.id===d.id);if(!o)continue;if(o.viewedOn&&!d.viewedOn)d.viewedOn=o.viewedOn;if(k==='estimates'&&['accepted','declined'].includes(o.status)&&['draft','sent'].includes(d.status)){d.status=o.status;d.sig=o.sig;d.why=o.why}}VER=j.ver;dirty=true;render()}else if(r.ok)VER=j.ver;else toast('That did not save. Check your connection.')}
  catch(x){toast('That did not save. Check your connection.')}
  saving=false;if(dirty)push()}
const save=()=>{if(PUB)return true;[...S.estimates,...S.invoices].forEach(d=>{if(!d.tok)d.tok=tok()});
  if(API){clearTimeout(saveT);saveT=setTimeout(push,350);return true}
  try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(_){toast('This demo browser is out of room for photos. The finished version stores them on the server.');return false}};""")
rep("percent:'Percent of cost'};","percent:'Percent of cost',fixed:'Fixed price'};")
rep("  return 0}\nconst feeTotal","  if(p.type==='fixed')return Math.max(0,Math.round((p.total-S.invoices.filter(i=>i.project===p.id).reduce((a,i)=>a+itot(i),0))*100)/100);\n  return 0}\nconst feeTotal")
rep("const todo=S.projects.map(p=>({p,u:unbilled(p)})).filter(x=>x.u>0);","const todo=S.projects.map(p=>({p,u:unbilled(p)})).filter(x=>x.u>0);\n  const ea=S.estimates.filter(e=>e.status==='accepted'&&!e.inv),ef=S.estimates.filter(e=>e.status==='sent'&&e.sent&&e.sent<=ago(7));")
rep("<td>Bill unbilled ${x.p.type==='hourly'?'hours':'monthly fee'}</td>","<td>${x.p.type==='fixed'?'Bill the remaining balance':'Bill unbilled '+(x.p.type==='hourly'?'hours':'monthly fee')}</td>")
rep("   ${od.length+todo.length?'':","   ${ea.map(e=>`<tr><td>Invoice accepted estimate ${e.no}</td><td>${esc(ejob(e))}</td><td class=\"n\">${usd(etot(e))}</td><td class=\"n\"><button data-act=\"econv\" data-id=\"${e.id}\">Create invoice</button></td></tr>`).join('')}\n   ${ef.map(e=>`<tr><td>Follow up on estimate ${e.no}, sent ${nice(e.sent)}</td><td>${esc(ejob(e))}</td><td class=\"n\">${usd(etot(e))}</td><td class=\"n\"><a class=\"btn\" href=\"#estimate/${e.id}\">Open</a></td></tr>`).join('')}\n   ${od.length+todo.length+ea.length+ef.length?'':")
rep("<button class=\"pri\" data-act=\"new\">New invoice</button></div>\n  <div class=\"figs\">\n   <div class=\"fig key\"><span>Clients owe you","<div class=\"row\"><button data-act=\"enew\">New estimate</button><button class=\"pri\" data-act=\"new\">New invoice</button></div></div>\n  <div class=\"figs\">\n   <div class=\"fig key\"><span>Clients owe you")
rep("const how=p.type==='hourly'?","const how=p.type==='fixed'?`${usd(p.total)} from estimate`:p.type==='hourly'?")
rep('<option value="percent">Percent of project cost</option>','<option value="percent">Percent of project cost</option><option value="fixed">Fixed price</option>')
rep("Rate, monthly fee, or project cost in dollars","Rate, monthly fee, fixed price, or project cost in dollars")
rep("else if(d.type==='monthly')p.fee=+d.amt;else{","else if(d.type==='monthly')p.fee=+d.amt;else if(d.type==='fixed')p.total=+d.amt;else{")
rep("function propose(p){\n","function propose(p){\n  if(p.type==='fixed')return[{d:`${p.name}, remaining balance`,q:1,r:unbilled(p)}];\n")
rep("const VIEWS={overview:vOverview,projects:vProjects,invoices:vInvoices,money:vMoney};","const VIEWS={overview:vOverview,estimates:()=>vEstimates(),projects:vProjects,invoices:vInvoices,money:vMoney,settings:()=>vSettings()};")
a=h.index("function render(){"); b=h.index("addEventListener('hashchange',render);")
h=h[:a]+"""let cur=null,lastH=null;
function render(){if(PUB)return renderPub();const h=(location.hash||'#overview').slice(1),[a,b]=h.split('/');let v=VIEWS[a]?a:'overview',html;cur=null;
  document.body.classList.toggle('client',a==='view'&&!!est(b));
  if(a==='estimate'&&est(b)){cur=b;v='estimates';html=vEstimate(b)}else if(a==='view'&&est(b)){v='estimates';html=vClient(b)}else html=VIEWS[v]();
  document.querySelectorAll('nav a').forEach(x=>x.getAttribute('href')==='#'+v?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
  $('#view').innerHTML=html;if(h!==lastH){lastH=h;scrollTo(0,0)}}
"""+h[b:]
rep("<strong>BrunsonWorks</strong><br>[Your address]<br>[Your email]","<strong>${BIZ.name}</strong><br>${BIZ.a1}<br>${BIZ.a2}<br>${BIZ.phone}")
rep("${esc(c.email||'')}</div><div><span class=\"mut\">Project</span>","${esc(c.email||'')}${c.addr?'<br>'+esc(c.addr):''}</div><div><span class=\"mut\">Project</span>")
rep("<p class=\"sm mut\">Terms: net 30. [Your payment instructions go here.]</p>","${i.photos&&est(i.est)?.photos.length?`<h3 style=\"margin:22px 0 10px\">Job photos</h3><div class=\"ph view\">${est(i.est).photos.map((p,k)=>`<figure><img src=\"${esc(p.src)}\" alt=\"${esc(p.cap||'Job photo '+(k+1))}\"><figcaption>${esc(p.cap)}</figcaption></figure>`).join('')}</div>`:''}\n  <p class=\"sm mut\">${i.est?`From estimate ${est(i.est)?.no||''}. Payment is due on completion, after the final walkthrough.`:'Terms: net 30.'} ${esc(S.pay||'')}</p>")
rep("<button data-act=\"copyinv\" data-id=\"${i.id}\">Copy as text</button>","<button data-act=\"isend\" data-id=\"${i.id}\">Send to client</button><button data-act=\"print\">Print or save PDF</button><button data-act=\"copyinv\" data-id=\"${i.id}\">Copy as text</button>")
rep("else if(a==='reset'){S=sample();save();render()}","else if(a==='reset'&&!API){S=fix(seed(sample()));save();render()}")
rep("render();\n}\n</script>",new+"boot();\n}\n</script>")
rep('<dialog id="dlg" aria-label="Invoice">','<div id="toast" role="status"></div>\n<dialog id="dlg" aria-label="Estimate or invoice">')
rep("<title>BrunsonWorks Books</title>","<title>BrunsonWorks Books</title>")
rep("const CATS=['Software','Travel and mileage','Insurance','Subcontractors','Office','Meals','Fees and licenses'];","const CATS=['Materials and supplies','Subcontractors','Travel and mileage','Insurance','Software','Office','Meals','Fees and licenses','Other'];")
rep('<button data-act="csv">Copy for accountant (CSV)</button></div>','<div class="row"><label style="display:flex;align-items:center;gap:8px">Year<select id="dly" style="width:auto">${[...new Set([today().slice(0,4),...S.expenses.map(e=>e.date.slice(0,4)),...S.invoices.map(i=>(i.paidOn||i.date).slice(0,4))])].sort().reverse().map(y=>`<option>${y}</option>`).join("")}<option value="all">All years</option></select></label><button data-act="dlmoney">Download CSV</button><label class="btn">Import bank CSV<input type="file" id="bankcsv" accept=".csv,text/csv" hidden></label></div></div>')
rep("""<button class="pri" data-act="new">New invoice</button></div></div>\n  <table class="stack"><thead><tr><th>No.</th><th>Client and project</th>""","""<button data-act="dlinv">Download CSV</button><button class="pri" data-act="new">New invoice</button></div></div>\n  <table class="stack"><thead><tr><th>No.</th><th>Client and project</th>""")
rep("<strong>${BIZ.name}</strong><br>${BIZ.a1}<br>${BIZ.a2}<br>${BIZ.phone}","<strong>${esc(BIZ.name)}</strong><br>${esc(BIZ.a1)}<br>${esc(BIZ.a2)}<br>${esc(BIZ.phone)}",2)
import os
os.makedirs('app/public/books',exist_ok=True)
open('app/public/books/index.html','w').write(h); open('index.html','w').write(h); print(len(h))
