
/* ---------- estimates ---------- */
const est=id=>S.estimates.find(e=>e.id===id);
const etot=e=>e.items.reduce((a,i)=>a+(+i.price||0),0);
const esum=L=>L.reduce((a,e)=>a+etot(e),0);
const EL={draft:'Draft',sent:'Sent',accepted:'Accepted',declined:'Declined',invoiced:'Invoiced'};
const estat=e=>e.status==='accepted'&&e.inv?'invoiced':e.status;
const etag=e=>{const s=estat(e);return `<span class="tag ${s==='accepted'||s==='invoiced'?'paid':s==='declined'?'overdue':s==='draft'?'draft':''}">${EL[s]}</span>`};
const lines=t=>String(t||'').split('\n').map(s=>s.trim()).filter(Boolean);
const md=t=>{let o='',ul=false;for(const raw of String(t||'').split('\n')){const l=raw.trim();if(l.startsWith('- ')){if(!ul){o+='<ul>';ul=true}o+=`<li>${esc(l.slice(2))}</li>`;continue}if(ul){o+='</ul>';ul=false}if(!l)continue;o+=l.startsWith('# ')?`<h4>${esc(l.slice(2))}</h4>`:`<p>${esc(l)}</p>`}return o+(ul?'</ul>':'')};
const ejob=e=>`${e.client.name}: ${e.job.name||'Estimate '+e.no}`;
const MARK='<svg viewBox="0 0 64 64" width="40" height="40" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#15150f"/><circle cx="46.5" cy="19.5" r="4.6" fill="#2f4636"/><text x="31" y="45" font-family="\'Hanken Grotesk\',Arial,sans-serif" font-size="36" font-weight="800" fill="#e7e3d8" text-anchor="middle">B</text></svg>';

function vEstimates(){
  const L=[...S.estimates].sort((a,b)=>b.no-a.no),out=L.filter(e=>e.status==='sent'),acc=L.filter(e=>e.status==='accepted'),dec=L.filter(e=>e.status==='declined'),ready=acc.filter(e=>!e.inv),done=acc.length+dec.length;
  return `<div class="head"><h2>Estimates</h2><button class="pri" data-act="enew">New estimate</button></div>
  <div class="figs">
   <div class="fig key"><span>Out for approval</span><b>${usd0(esum(out))}</b><small>${out.length} sent, waiting on the client</small></div>
   <div class="fig"><span>Accepted, not invoiced</span><b>${usd0(esum(ready))}</b><small>${ready.length?'ready to bill':'nothing waiting'}</small></div>
   <div class="fig"><span>Accepted so far</span><b>${usd0(esum(acc))}</b><small>${done?acc.length+' of '+done+' decided estimates':'none decided yet'}</small></div>
  </div>
  <table class="stack"><thead><tr><th>No.</th><th>Client and job</th><th>Date</th><th>Status</th><th class="n">Total</th><th></th></tr></thead><tbody>
  ${L.map(e=>`<tr><td>${e.no}</td><td>${esc(ejob(e))}</td><td>${nice(e.date)}</td><td>${etag(e)}</td><td class="n">${usd(etot(e))}</td><td class="n"><span class="row" style="justify-content:flex-end">${e.status==='accepted'&&!e.inv?`<button class="pri" data-act="econv" data-id="${e.id}">Create invoice</button>`:''}<a class="btn" href="#estimate/${e.id}">Open</a></span></td></tr>`).join('')||'<tr><td colspan="6" class="empty">No estimates yet.</td></tr>'}
  </tbody></table>`}

function vEstimate(id){const e=est(id),s=estat(e),lock=s==='accepted'||s==='invoiced';
  const F=(label,path,val,type='text')=>`<label>${label}<input type="${type}" data-ef="${path}" value="${esc(val)}"></label>`;
  return `<p class="sm" style="margin:0 0 14px"><a href="#estimates">All estimates</a></p>
  <div class="head"><div><h2>Estimate ${e.no}</h2><p style="margin:8px 0 0">${etag(e)} ${e.sig?`<span class="sm mut">Signed by ${esc(e.sig.name)} on ${nice(e.sig.date)}</span>`:e.status==='sent'&&e.sent?`<span class="sm mut">Sent ${nice(e.sent)}</span>`:''}</p></div>
  <div class="row"><a class="btn" href="#view/${e.id}">See it as the client</a>${s==='draft'||s==='sent'?`<button data-act="esend" data-id="${e.id}">${s==='sent'?'Send again':'Send to client'}</button>`:''}${s==='accepted'?`<button class="pri" data-act="econv" data-id="${e.id}">Create invoice</button>`:''}${e.inv?`<button data-act="view" data-id="${e.inv}">Open the invoice</button>`:''}</div></div>
  ${lock?'<p class="panel sm" style="margin:0 0 18px">The client signed this estimate, so it is locked. Copy it if you need a revised one.</p>':''}
  <fieldset class="ed"${lock?' disabled':''}>
  <div class="cols2">
   <div class="panel"><h3 style="margin-bottom:12px">Client</h3><div class="form">${F('Name','client.name',e.client.name)}${F('Email','client.email',e.client.email,'email')}${F('Phone','client.phone',e.client.phone,'tel')}${F('Street address','client.a1',e.client.a1)}${F('City, state, ZIP','client.a2',e.client.a2)}</div></div>
   <div class="panel"><h3 style="margin-bottom:12px">Job</h3><div class="form">${F('Job name','job.name',e.job.name)}${F('Estimate date','date',e.date,'date')}${F('Job address','job.a1',e.job.a1)}${F('City, state, ZIP','job.a2',e.job.a2)}</div></div>
  </div>
  <h3 class="sec">Items and prices</h3>
  ${e.items.map((it,i)=>`<div class="item"><div class="form" style="grid-template-columns:minmax(0,1fr) minmax(0,9em)"><label>Item<input data-ei="${i}" data-ek="t" value="${esc(it.t)}"></label><label>Price<input type="number" step="0.01" inputmode="decimal" data-ei="${i}" data-ek="price" value="${it.price}"></label></div><label style="margin-top:10px">What it covers, one per line<textarea rows="${Math.max(3,lines(it.subs).length+1)}" data-ei="${i}" data-ek="subs">${esc(it.subs)}</textarea></label><button class="lnk" data-act="eirm" data-i="${i}">Remove this item</button></div>`).join('')}
  <div class="row" style="justify-content:space-between"><button data-act="eiadd">Add an item</button><div><span class="mut">Estimate total</span> <span class="tot" id="etot">${usd(etot(e))}</span></div></div>
  <h3 class="sec">Details the client reads</h3>
  <p class="sm mut" style="margin:0 0 12px">Start a line with a dash to make a bullet, or with # to make a bold heading.</p>
  ${e.blocks.map((b,i)=>`<div class="blk"><label>Section title<input data-bi="${i}" data-bk="h" value="${esc(b.h)}"></label><label style="margin-top:10px">Text<textarea rows="${Math.min(14,Math.max(3,String(b.body).split('\n').length+1))}" data-bi="${i}" data-bk="body">${esc(b.body)}</textarea></label><button class="lnk" data-act="ebrm" data-i="${i}">Remove this section</button></div>`).join('')}
  <div class="row"><label style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">Add saved text<select id="elib" style="width:auto;max-width:100%"><option value="">Choose one</option>${S.lib.map((b,i)=>`<option value="${i}">${esc(b.h)}</option>`).join('')}</select></label><button data-act="ebadd">Add a blank section</button></div>
  <h3 class="sec">Photos</h3>
  ${e.photos.length?`<div class="ph">${e.photos.map((p,i)=>`<figure><img src="${esc(p.src)}" alt="${esc(p.cap||'Job photo '+(i+1))}"><input aria-label="Caption, photo ${i+1}" placeholder="Caption" data-pi="${i}" value="${esc(p.cap)}"><button class="lnk" data-act="eprm" data-i="${i}">Remove</button></figure>`).join('')}</div>`:'<p class="mut" style="margin:0 0 12px">No photos on this estimate yet.</p>'}
  <div class="row"><label class="btn">Add photos<input type="file" id="ephoto" accept="image/*" multiple hidden></label><span class="sm mut">On a phone this opens the camera or the photo library.</span></div>
  <h3 class="sec">Terms</h3>
  <label class="chk"><input type="checkbox" data-ef="terms"${e.terms?' checked':''}> Include the standard BrunsonWorks terms</label>
  <details><summary>Edit the standard terms (this changes them on every estimate)</summary><textarea rows="18" id="eterms" aria-label="Standard terms">${esc(S.terms)}</textarea></details>
  </fieldset>
  <div class="row" style="margin-top:30px;padding-top:16px;border-top:1px solid var(--ln)"><button data-act="ecopy" data-id="${e.id}">Copy to a new estimate</button>${lock?'':`<button class="lnk" data-act="edel" data-id="${e.id}">Delete this estimate</button>`}</div>`}

function vClient(id){const e=est(id),s=estat(e),open=s==='draft'||s==='sent',who=o=>[o.a1,o.a2].filter(Boolean).map(esc).join('<br>');
  return `<div class="demo noprint"><span><strong>Client view.</strong> This is the page your customer opens from the email. They do not need a login.</span><a class="btn" href="#estimate/${e.id}">Back to Books</a></div>
  <div class="cbar noprint"><div><span class="mut">Estimate total</span> <span class="tot">${usd(etot(e))}</span></div><div class="row">${open?`<button class="pri" data-act="cacc" data-id="${e.id}">Accept estimate</button>`:`<strong>${s==='declined'?'Declined':'Accepted'}${e.sig?` by ${esc(e.sig.name)}, ${nice(e.sig.date)}`:''}</strong>`}<button data-act="print">Print or save PDF</button>${open?`<button class="lnk" data-act="cdec" data-id="${e.id}">Decline</button>`:''}</div></div>
  <article class="doc">
   <div class="dtop"><div class="row" style="align-items:flex-start;gap:12px;flex-wrap:nowrap">${MARK}<div><strong>${BIZ.name}</strong><br>${BIZ.a1}<br>${BIZ.a2}<br>${BIZ.phone}<br>${BIZ.web}</div></div><div style="overflow-wrap:anywhere">${BIZ.rep}<br>${BIZ.phone}<br>${BIZ.email}</div><h2>Estimate</h2></div>
   <div class="meta"><div><span>Contact</span><strong>${esc(e.client.name)}</strong><br>${who(e.client)}${e.client.email?'<br>'+esc(e.client.email):''}${e.client.phone?'<br>'+esc(e.client.phone):''}</div><div><span>Job address</span>${e.job.name?esc(e.job.name)+'<br>':''}${who(e.job)}</div><div><span>Estimate</span>${e.no}</div><div><span>Date</span>${nice(e.date)}</div></div>
   <table class="itab"><thead><tr><th>Item</th><th class="n">Price</th></tr></thead><tbody>${e.items.map(it=>`<tr><td><strong>${esc(it.t)}</strong>${lines(it.subs).length?`<ul>${lines(it.subs).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</td><td class="n">${usd(+it.price||0)}</td></tr>`).join('')}</tbody></table>
   ${e.blocks.map(b=>`<section><h3>${esc(b.h)}</h3>${md(b.body)}</section>`).join('')}
   ${e.photos.length?`<section><h3>Photos from the walkthrough</h3><div class="ph view">${e.photos.map((p,i)=>`<figure><img src="${esc(p.src)}" alt="${esc(p.cap||'Job photo '+(i+1))}" loading="lazy"><figcaption>${esc(p.cap)}</figcaption></figure>`).join('')}</div></section>`:''}
   <div class="row total"><span>Total</span><span class="tot">${usd(etot(e))}</span></div>
   ${e.terms?`<section class="terms"><h3>Terms</h3>${md(S.terms)}</section>`:''}
   <div class="sigs"><div><div class="sigimg"><img src="${S.mysig}" alt="Signature of ${BIZ.rep}"></div><span>${BIZ.rep}, estimator. ${nice(e.date)}</span></div><div><div class="sigimg">${e.sig?`<img src="${e.sig.data}" alt="Signature of ${esc(e.sig.name)}">`:''}</div><span>${e.sig?`${esc(e.sig.name)}, customer. ${nice(e.sig.date)}`:'Customer signature and date'}</span></div></div>
   <p class="sm mut" style="margin:0">Estimate ${e.no} for ${esc(e.client.name)}. Total value ${usd(etot(e))}.</p>
  </article>`}

function pad(c){const x=c.getContext('2d');let on=false,used=false;const pos=ev=>{const r=c.getBoundingClientRect();return[(ev.clientX-r.left)*c.width/r.width,(ev.clientY-r.top)*c.height/r.height]};
  x.lineWidth=3;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#15150f';
  c.onpointerdown=ev=>{on=true;used=true;c.setPointerCapture(ev.pointerId);x.beginPath();x.moveTo(...pos(ev))};
  c.onpointermove=ev=>{if(on){x.lineTo(...pos(ev));x.stroke()}};c.onpointerup=c.onpointercancel=()=>{on=false};
  c.used=()=>used;c.wipe=()=>{x.clearRect(0,0,c.width,c.height);used=false}}
function acceptDlg(id){const e=est(id);
  $('#dlgc').innerHTML=`<h2>Accept estimate ${e.no}</h2><p>Total ${usd(etot(e))}. Sign in the box with your finger or mouse, then type your name.</p>
  <canvas id="sig" width="640" height="200" role="img" aria-label="Signature box"></canvas>
  <div class="row" style="justify-content:space-between"><button class="lnk" data-act="sigclr">Clear the box</button><span class="sm" id="sigmsg" role="status" style="color:var(--bad)"></span></div>
  <label>Your full name<input id="signame" value="${esc(e.client.contact||e.client.name)}" autocomplete="name"></label>
  <div class="row" style="margin-top:18px"><button class="pri" data-act="sigok" data-id="${e.id}">Accept and sign</button><button class="lnk" data-act="close">Cancel</button></div>`;
  dlg.showModal();pad($('#sig'))}
function declineDlg(id){const e=est(id);
  $('#dlgc').innerHTML=`<h2>Decline estimate ${e.no}</h2><label style="margin-top:14px">Anything you want ${BIZ.rep.split(' ')[0]} to know? (optional)<textarea id="decwhy" rows="3"></textarea></label>
  <div class="row" style="margin-top:18px"><button class="pri" data-act="decok" data-id="${e.id}">Decline the estimate</button><button class="lnk" data-act="close">Keep it open</button></div>`;dlg.showModal()}
function sendDlg(id){const e=est(id),link=location.href.split('#')[0]+'#view/'+e.id,first=(e.client.contact||e.client.name).split(' ')[0];
  const msg=`Hi ${first},\n\nThank you for having me out. It was great to meet you and talk through the project.\n\nYour estimate is ready. You can read it, sign it, or print it here:\n${link}\n\nIt covers everything we talked about. If anything needs adjusting, reach out and I will get it changed.\n\nBest regards,\n${BIZ.rep}\n${BIZ.phone}`;
  $('#dlgc').innerHTML=`<h2>Send estimate ${e.no}</h2><div class="form" style="margin-top:14px;grid-template-columns:minmax(0,1fr)"><label>To<input type="email" id="sto" value="${esc(e.client.email)}"></label><label>Message<textarea id="smsg" rows="12">${esc(msg)}</textarea></label></div>
  <p class="sm mut">In this demo the link only opens in this browser. On the finished version, Send emails the client from your own address with a link that works anywhere.</p>
  <div class="row"><button class="pri" data-act="sendok" data-id="${e.id}">Mark as sent</button><button data-act="sendmail" data-id="${e.id}">Open in my email app</button><button class="lnk" data-act="close">Cancel</button></div>`;dlg.showModal()}
function convDlg(id){const e=est(id),t=etot(e),n=e.photos.length;
  $('#dlgc').innerHTML=`<h2>Invoice estimate ${e.no}</h2><p>${esc(ejob(e))}. Accepted total ${usd(t)}.</p>
  <div style="display:grid;gap:12px"><label class="chk"><input type="radio" name="cv" value="full" checked> Bill the full amount, ${usd(t)}</label>
  <label class="chk"><input type="radio" name="cv" value="dep"> Bill a deposit of <input type="number" id="cvpct" value="30" min="1" max="99" aria-label="Deposit percent" style="width:5em"> percent now and the rest later</label>
  <label style="max-width:14em">Due date<input type="date" id="cvdue" value="${today()}"></label>
  ${n?`<label class="chk"><input type="checkbox" id="cvph" checked> Put the ${n} job photo${n>1?'s':''} on the invoice</label>`:''}</div>
  <div class="row" style="margin-top:20px"><button class="pri" data-act="convok" data-id="${e.id}">Create the invoice</button><button class="lnk" data-act="close">Cancel</button></div>`;dlg.showModal()}
const shrink=f=>new Promise(res=>{const r=new FileReader();r.onerror=()=>res(null);r.onload=()=>{const im=new Image();im.onerror=()=>res(null);im.onload=()=>{const k=Math.min(1,1100/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.72))};im.src=r.result};r.readAsDataURL(f)});

document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,e=est(b.dataset.id||cur);
  if(a==='print')window.print();
  else if(a==='enew'){const id=uid('q');S.estimates.push({id,no:S.eseq++,status:'draft',date:today(),client:{name:'',email:'',phone:'',a1:'',a2:''},job:{name:'',a1:'',a2:''},items:[{t:'',price:0,subs:''}],blocks:[],photos:[],terms:true});save();location.hash='#estimate/'+id}
  else if(!e)return;
  else if(a==='eiadd'){e.items.push({t:'',price:0,subs:''});save();render()}
  else if(a==='eirm'){e.items.splice(+b.dataset.i,1);save();render()}
  else if(a==='ebadd'){e.blocks.push({h:'',body:''});save();render()}
  else if(a==='ebrm'){e.blocks.splice(+b.dataset.i,1);save();render()}
  else if(a==='eprm'){e.photos.splice(+b.dataset.i,1);save();render()}
  else if(a==='ecopy'){const c=JSON.parse(JSON.stringify(e));Object.assign(c,{id:uid('q'),no:S.eseq++,status:'draft',date:today()});delete c.sig;delete c.inv;delete c.proj;delete c.sent;delete c.why;S.estimates.push(c);save();location.hash='#estimate/'+c.id}
  else if(a==='edel'){if(b.dataset.sure){S.estimates=S.estimates.filter(x=>x!==e);save();location.hash='#estimates'}else{b.dataset.sure=1;b.textContent='Click again to delete it for good'}}
  else if(a==='esend')sendDlg(e.id);
  else if(a==='sendok'||a==='sendmail'){e.client.email=$('#sto').value.trim();if(e.status==='draft'||e.status==='sent'){e.status='sent';e.sent=today()}save();
    if(a==='sendmail')location.href='mailto:'+encodeURIComponent(e.client.email)+'?subject='+encodeURIComponent('Your estimate from '+BIZ.name)+'&body='+encodeURIComponent($('#smsg').value);dlg.close();render()}
  else if(a==='cacc')acceptDlg(e.id);
  else if(a==='cdec')declineDlg(e.id);
  else if(a==='sigclr'){$('#sig').wipe();$('#sigmsg').textContent=''}
  else if(a==='sigok'){const c=$('#sig'),n=$('#signame').value.trim();if(!c.used()){$('#sigmsg').textContent='Please sign in the box first.';return}if(!n){$('#sigmsg').textContent='Please type your name.';return}
    e.sig={name:n,data:c.toDataURL('image/png'),date:today()};e.status='accepted';save();dlg.close();render()}
  else if(a==='decok'){e.status='declined';e.why=$('#decwhy').value.trim();save();dlg.close();render()}
  else if(a==='econv')convDlg(e.id);
  else if(a==='convok'){const t=etot(e),dep=document.querySelector('input[name=cv]:checked').value==='dep',pct=Math.min(99,Math.max(1,+$('#cvpct').value||30)),nm=e.client.name.trim();
    let c=S.clients.find(x=>x.name.toLowerCase()===nm.toLowerCase());if(!c){c={id:uid('c'),name:nm};S.clients.push(c)}
    c.email=e.client.email||c.email||'';c.addr=[e.client.a1,e.client.a2].filter(Boolean).join(', ');
    const p={id:uid('p'),client:c.id,name:e.job.name||e.items[0]?.t||'Estimate '+e.no,type:'fixed',total:t,est:e.id};S.projects.push(p);
    const ls=dep?[{d:`Deposit, ${pct}% of estimate ${e.no}`,q:1,r:Math.round(t*pct)/100}]:e.items.map(it=>({d:it.t,q:1,r:+it.price||0}));
    const iid=uid('i');S.invoices.push({id:iid,no:S.seq++,project:p.id,date:today(),due:$('#cvdue').value||today(),status:'draft',lines:ls,est:e.id,photos:!!$('#cvph')?.checked});
    e.inv=iid;e.proj=p.id;save();location.hash='#invoices';render();viewer(iid)}
});
document.addEventListener('input',ev=>{const t=ev.target,e=est(cur);if(!e)return;
  if(t.dataset.ef){const[a,b]=t.dataset.ef.split('.'),v=t.type==='checkbox'?t.checked:t.value;if(b)e[a][b]=v;else e[a]=v}
  else if(t.dataset.ei!==undefined){e.items[+t.dataset.ei][t.dataset.ek]=t.dataset.ek==='price'?+t.value:t.value;$('#etot').textContent=usd(etot(e))}
  else if(t.dataset.bi!==undefined)e.blocks[+t.dataset.bi][t.dataset.bk]=t.value;
  else if(t.dataset.pi!==undefined)e.photos[+t.dataset.pi].cap=t.value;
  else if(t.id==='eterms')S.terms=t.value;
  else return;save()});
document.addEventListener('change',async ev=>{const t=ev.target,e=est(cur);if(!e)return;
  if(t.id==='elib'&&t.value!==''){e.blocks.push({...S.lib[+t.value]});save();render()}
  else if(t.id==='ephoto'){for(const f of [...t.files].slice(0,12)){const src=await shrink(f);if(src)e.photos.push({src,cap:''})}if(!save())e.photos.pop();render()}});
