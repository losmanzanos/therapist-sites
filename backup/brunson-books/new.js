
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

let efilt='all',eq='';
function vEstimates(){
  const A=[...S.estimates].sort((a,b)=>b.no-a.no),qq=eq.trim().toLowerCase(),L=A.filter(e=>(efilt==='all'||estat(e)===efilt)&&(!qq||(e.no+' '+ejob(e)+' '+(e.job.a1||'')+' '+(e.client.email||'')).toLowerCase().includes(qq))),out=A.filter(e=>e.status==='sent'),acc=A.filter(e=>e.status==='accepted'),dec=A.filter(e=>e.status==='declined'),ready=acc.filter(e=>!e.inv),done=acc.length+dec.length;
  return `<div class="head"><h2>Estimates</h2><div class="row"><button data-act="dlest">Download CSV</button><button class="pri" data-act="enew">New estimate</button></div></div>
  <div class="figs">
   <div class="fig key"><span>Out for approval</span><b>${usd0(esum(out))}</b><small>${out.length} sent, waiting on the client</small></div>
   <div class="fig"><span>Accepted, not invoiced</span><b>${usd0(esum(ready))}</b><small>${ready.length?'ready to bill':'nothing waiting'}</small></div>
   <div class="fig"><span>Accepted so far</span><b>${usd0(esum(acc))}</b><small>${done?acc.length+' of '+done+' decided estimates':'none decided yet'}</small></div>
  </div>
  <div class="row" style="margin-bottom:14px"><label style="flex:1 1 220px">Search<input type="search" id="eq" value="${esc(eq)}" placeholder="Name, job, address or number"></label><label>Show<select id="efilt" style="width:auto">${['all','draft','sent','accepted','invoiced','declined'].map(f=>`<option value="${f}"${f===efilt?' selected':''}>${f==='all'?'All':EL[f]}</option>`).join('')}</select></label></div>
  <table class="stack"><thead><tr><th>No.</th><th>Client and job</th><th>Date</th><th>Status</th><th class="n">Total</th><th></th></tr></thead><tbody>
  ${L.map(e=>`<tr><td>${e.no}</td><td>${esc(ejob(e))}</td><td>${nice(e.date)}</td><td>${etag(e)}</td><td class="n">${usd(etot(e))}</td><td class="n"><span class="row" style="justify-content:flex-end">${e.status==='accepted'&&!e.inv?`<button class="pri" data-act="econv" data-id="${e.id}">Create invoice</button>`:''}<a class="btn" href="#estimate/${e.id}">Open</a></span></td></tr>`).join('')||`<tr><td colspan="6" class="empty">${A.length?'Nothing matches that.':'No estimates yet.'}</td></tr>`}
  </tbody></table>`}

function vEstimate(id){const e=est(id),s=estat(e),lock=s==='accepted'||s==='invoiced';
  const F=(label,path,val,type='text')=>`<label>${label}<input type="${type}" data-ef="${path}" value="${esc(val)}"></label>`;
  return `<p class="sm" style="margin:0 0 14px"><a href="#estimates">All estimates</a></p>
  <div class="head"><div><h2>Estimate ${e.no}</h2><p style="margin:8px 0 0">${etag(e)} ${e.sig?`<span class="sm mut">Signed by ${esc(e.sig.name)} on ${nice(e.sig.date)}</span>`:e.status==='sent'&&e.sent?`<span class="sm mut">Sent ${nice(e.sent)}${e.viewedOn?', opened by the client '+nice(e.viewedOn):''}</span>`:''}</p></div>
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
  return `${PUB?'':`<div class="demo noprint"><span><strong>Client view.</strong> This is the page your customer opens from the email or text. They do not need a login.</span><a class="btn" href="#estimate/${e.id}">Back to Books</a></div>`}
  <div class="cbar noprint"><div><span class="mut">Estimate total</span> <span class="tot">${usd(etot(e))}</span></div><div class="row">${open?`<button class="pri" data-act="cacc" data-id="${e.id}">Accept estimate</button>`:`<strong>${s==='declined'?'Declined':'Accepted'}${e.sig?` by ${esc(e.sig.name)}, ${nice(e.sig.date)}`:''}</strong>`}<button data-act="print">Print or save PDF</button>${open?`<button class="lnk" data-act="cdec" data-id="${e.id}">Decline</button>`:''}</div></div>
  <article class="doc">
   <div class="dtop"><div class="row" style="align-items:flex-start;gap:12px;flex-wrap:nowrap">${MARK}<div><strong>${BIZ.name}</strong><br>${BIZ.a1}<br>${BIZ.a2}<br>${BIZ.phone}<br>${BIZ.web}</div></div><div style="overflow-wrap:anywhere">${BIZ.rep}<br>${BIZ.phone}<br>${BIZ.email}</div><h2>Estimate</h2></div>
   <div class="meta"><div><span>Contact</span><strong>${esc(e.client.name)}</strong><br>${who(e.client)}${e.client.email?'<br>'+esc(e.client.email):''}${e.client.phone?'<br>'+esc(e.client.phone):''}</div><div><span>Job address</span>${e.job.name?esc(e.job.name)+'<br>':''}${who(e.job)}</div><div><span>Estimate</span>${e.no}</div><div><span>Date</span>${nice(e.date)}</div></div>
   <table class="itab"><thead><tr><th>Item</th><th class="n">Price</th></tr></thead><tbody>${e.items.map(it=>`<tr><td><strong>${esc(it.t)}</strong>${lines(it.subs).length?`<ul>${lines(it.subs).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</td><td class="n">${usd(+it.price||0)}</td></tr>`).join('')}</tbody></table>
   ${e.blocks.map(b=>`<section><h3>${esc(b.h)}</h3>${md(b.body)}</section>`).join('')}
   ${e.photos.length?`<section><h3>Photos from the walkthrough</h3><div class="ph view">${e.photos.map((p,i)=>`<figure><img src="${esc(p.src)}" alt="${esc(p.cap||'Job photo '+(i+1))}" loading="lazy"><figcaption>${esc(p.cap)}</figcaption></figure>`).join('')}</div></section>`:''}
   <div class="row total"><span>Total</span><span class="tot">${usd(etot(e))}</span></div>
   ${e.terms?`<section class="terms"><h3>Terms</h3>${md(S.terms)}</section>`:''}
   <div class="sigs"><div><div class="sigimg">${S.mysig?`<img src="${S.mysig}" alt="Signature of ${esc(BIZ.rep)}">`:''}</div><span>${BIZ.rep}, estimator. ${nice(e.date)}</span></div><div><div class="sigimg">${e.sig?`<img src="${e.sig.data}" alt="Signature of ${esc(e.sig.name)}">`:''}</div><span>${e.sig?`${esc(e.sig.name)}, customer. ${nice(e.sig.date)}`:'Customer signature and date'}</span></div></div>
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
const dlink=(kind,d)=>API?location.origin+location.pathname+'?'+(kind==='invoice'?'i=':'e=')+d.tok:location.href.split('#')[0]+'#view/'+d.id;
function sendDlg(kind,id){const inv=kind==='invoice',d=inv?S.invoices.find(x=>x.id===id):est(id);if(!d)return;const c=inv?cli(proj(d.project)?.client):d.client;
  const first=((c.contact||c.name||'').trim().split(' ')[0])||'there',link=dlink(kind,d);
  const msg=inv?`Hi ${first},\n\nThank you for the work. Invoice ${d.no} for ${usd(itot(d))} is ready.\n\nIf you have any questions, call or text me.\n\nBest regards,\n${BIZ.rep}\n${BIZ.phone}`:`Hi ${first},\n\nThank you for having me out. It was great to meet you and talk through the project.\n\nYour estimate is ready. You can read it, sign it, or print it.\n\nIt covers everything we talked about. If anything needs adjusting, reach out and I will get it changed.\n\nBest regards,\n${BIZ.rep}\n${BIZ.phone}`;
  const mailOn=API&&CANMAIL;
  $('#dlgc').innerHTML=`<h2>Send ${kind} ${d.no}</h2><div class="form" style="margin-top:14px;grid-template-columns:minmax(0,1fr)"><label>Email<input type="email" id="sto" value="${esc(c.email||'')}"></label><label>Cell phone, for a text<input type="tel" id="sph" value="${esc(c.phone||'')}"></label><label>Message<textarea id="smsg" rows="9">${esc(msg)}</textarea></label><label>The link your client opens<input id="slink" readonly value="${esc(link)}"></label></div>
  <p class="sm mut">${API?(mailOn?`Email goes out from your own address with a button to the ${kind}. Text opens the Messages app on your phone with the link filled in.`:'Email sending is not connected yet. Text and Copy link work now.'):'Demo: nothing is sent, and this link only opens in this browser.'}</p>
  <div class="row">${mailOn?`<button class="pri" data-act="sendmailapi" data-kind="${kind}" data-id="${d.id}">Send email</button>`:''}<button${mailOn?'':' class="pri"'} data-act="sendtext" data-kind="${kind}" data-id="${d.id}">Text it</button><button data-act="sendcopy" data-kind="${kind}" data-id="${d.id}">Copy link</button><button data-act="sendmark" data-kind="${kind}" data-id="${d.id}">Mark as sent</button><button class="lnk" data-act="close">Close</button></div><p class="sm" id="sendmsg" role="status" style="margin:10px 0 0"></p>`;dlg.showModal()}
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
  else if(a==='isend')sendDlg('invoice',b.dataset.id);
  else if(/^send(mailapi|text|copy|mark)$/.test(a)){const kind=b.dataset.kind,d=kind==='invoice'?S.invoices.find(x=>x.id===b.dataset.id):est(b.dataset.id),msg=$('#sendmsg'),to=$('#sto').value.trim(),ph=$('#sph').value.trim(),link=$('#slink').value;
    const mark=()=>{if(kind==='invoice'){const c=cli(proj(d.project)?.client);if(c.id){c.email=to;c.phone=ph}if(d.status==='draft')d.status='sent'}else{d.client.email=to;d.client.phone=ph;if(d.status==='draft'||d.status==='sent'){d.status='sent';d.sent=today()}}save()};
    if(a==='sendmark'){mark();dlg.close();render()}
    else if(a==='sendcopy')copy(link,msg);
    else if(a==='sendtext'){mark();location.href='sms:'+ph.replace(/[^\d+]/g,'')+'?&body='+encodeURIComponent(`Hi, it's ${BIZ.rep.split(' ')[0]} with ${BIZ.name}. Your ${kind} is ready: ${link}`);msg.textContent='Opened your Messages app. If nothing opened, use Copy link.';render()}
    else{b.disabled=true;msg.textContent='Sending...';(async()=>{try{clearTimeout(saveT);await push();const r=await fetch(API+'send',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,id:d.id,to,message:$('#smsg').value})});const j=await r.json();if(j.ok){mark();msg.textContent='Sent to '+to+'.';render()}else{msg.textContent=j.reason||'That did not send.';b.disabled=false}}catch(x){msg.textContent='That did not send. Check your connection.';b.disabled=false}})()}}
  else if(a==='enew'){const id=uid('q');S.estimates.push({id,no:S.eseq++,status:'draft',date:today(),client:{name:'',email:'',phone:'',a1:'',a2:''},job:{name:'',a1:'',a2:''},items:[{t:'',price:0,subs:''}],blocks:[],photos:[],terms:true});save();location.hash='#estimate/'+id}
  else if(!e)return;
  else if(a==='eiadd'){e.items.push({t:'',price:0,subs:''});save();render()}
  else if(a==='eirm'){e.items.splice(+b.dataset.i,1);save();render()}
  else if(a==='ebadd'){e.blocks.push({h:'',body:''});save();render()}
  else if(a==='ebrm'){e.blocks.splice(+b.dataset.i,1);save();render()}
  else if(a==='eprm'){e.photos.splice(+b.dataset.i,1);save();render()}
  else if(a==='ecopy'){const c=JSON.parse(JSON.stringify(e));Object.assign(c,{id:uid('q'),no:S.eseq++,status:'draft',date:today()});delete c.sig;delete c.inv;delete c.proj;delete c.sent;delete c.why;delete c.viewedOn;delete c.tok;S.estimates.push(c);save();location.hash='#estimate/'+c.id}
  else if(a==='edel'){if(b.dataset.sure){S.estimates=S.estimates.filter(x=>x!==e);save();location.hash='#estimates'}else{b.dataset.sure=1;b.textContent='Click again to delete it for good'}}
  else if(a==='esend')sendDlg('estimate',e.id);
  else if(a==='cacc')acceptDlg(e.id);
  else if(a==='cdec')declineDlg(e.id);
  else if(a==='sigclr'){$('#sig').wipe();$('#sigmsg').textContent=''}
  else if(a==='sigok'){const c=$('#sig'),n=$('#signame').value.trim();if(!c.used()){$('#sigmsg').textContent='Please sign in the box first.';return}if(!n){$('#sigmsg').textContent='Please type your name.';return}
    const data=c.toDataURL('image/png');
    if(PUB){b.disabled=true;$('#sigmsg').textContent='Saving your signature...';fetch(API+'public/doc/'+PUB.tok+'/accept',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:n,sig:data})}).then(r=>r.json().then(j=>({r,j}))).then(({r,j})=>{if(!r.ok){$('#sigmsg').textContent=j.error||'That did not go through. Please try again.';b.disabled=false;return}PUB={...j,tok:PUB.tok};dlg.close();renderPub()}).catch(()=>{$('#sigmsg').textContent='That did not go through. Please try again.';b.disabled=false});return}
    e.sig={name:n,data,date:today()};e.status='accepted';save();dlg.close();render()}
  else if(a==='decok'){const why=$('#decwhy').value.trim();
    if(PUB){b.disabled=true;fetch(API+'public/doc/'+PUB.tok+'/decline',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({why})}).then(r=>r.json().then(j=>({r,j}))).then(({r,j})=>{if(r.ok){PUB={...j,tok:PUB.tok}}dlg.close();renderPub()}).catch(()=>{b.disabled=false});return}
    e.status='declined';e.why=why;save();dlg.close();render()}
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
  else if(t.id==='ephoto'){for(const f of [...t.files].slice(0,12)){const src=await shrink(f);if(!src)continue;
    if(API){try{const blob=await (await fetch(src)).blob(),r=await fetch(API+'photo',{method:'POST',headers:{'content-type':'image/jpeg'},body:blob}),j=await r.json();if(r.ok)e.photos.push({src:j.url,cap:''});else toast(j.error||'That photo did not upload.')}catch(x){toast('That photo did not upload. Check your connection.')}}
    else e.photos.push({src,cap:''})}
    if(!save())e.photos.pop();render()}});

/* ---------- search, downloads, bank import, settings, public pages ---------- */
document.addEventListener('change',ev=>{const t=ev.target;if(t.id==='efilt'){efilt=t.value;render()}
  else if(t.id==='bankcsv'&&t.files[0]){const r=new FileReader();r.onload=()=>bankDlg(String(r.result));r.readAsText(t.files[0]);t.value=''}});
document.addEventListener('input',ev=>{const t=ev.target;
  if(t.id==='eq'){eq=t.value;render();const q=$('#eq');q.focus();q.setSelectionRange(q.value.length,q.value.length)}
  else if(t.dataset.sb){S.biz[t.dataset.sb]=t.value;save()}
  else if(t.dataset.ss){const k=t.dataset.ss;S[k]=k==='seq'||k==='eseq'?Math.max(1,parseInt(t.value)||1):t.value;save()}
  else if(t.dataset.li!==undefined){S.lib[+t.dataset.li][t.dataset.lk]=t.value;save()}});
const dl=(name,rows)=>{const q=s=>'"'+String(s??'').replace(/"/g,'""')+'"',blob=new Blob(['﻿'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
function parseCSV(t){const rows=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===','){r.push(c);c=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';if(r.some(x=>x.trim()!==''))rows.push(r);r=[]}else c+=ch}r.push(c);if(r.some(x=>x.trim()!==''))rows.push(r);return rows}
const guessCat=d=>/sherwin|home depot|lowe'?s|paint|ace hardware|benjamin moore|ppg|supply/i.test(d)?'Materials and supplies':/shell|chevron|conoco|exxon|fuel|gas |parking|king soopers fuel|toll/i.test(d)?'Travel and mileage':/insur|geico|state farm|pinnacol/i.test(d)?'Insurance':/google|microsoft|adobe|intuit|procore|apple\.com|software|paintscout|cloudflare/i.test(d)?'Software':/restaurant|cafe|coffee|grill|doordash|pizza|taco|starbucks/i.test(d)?'Meals':/secretary of state|license|permit|fee/i.test(d)?'Fees and licenses':'Other';
let bank=[];
function bankDlg(text){const rows=parseCSV(text),hi=rows.findIndex(r=>r.some(x=>/date/i.test(x))&&r.some(x=>/amount|debit/i.test(x)));
  if(hi<0){toast('That file does not look like a bank export. It needs Date and Amount columns.');return}
  const H=rows[hi].map(x=>x.trim().toLowerCase()),col=re=>H.findIndex(x=>re.test(x)),first=(...res)=>{for(const re of res){const i=col(re);if(i>=0)return i}return -1};
  const cd=first(/^(posting|transaction|post|trans\.?)? ?date$/,/date/),cx=first(/description/,/payee|memo|name|details/),ca=first(/^amount$/,/amount/),cdeb=col(/debit/),ccr=col(/credit/);
  const iso=x=>{x=String(x||'').trim();let m=x.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);if(m)return `${m[3].length===2?'20'+m[3]:m[3]}-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}`;m=x.match(/^\d{4}-\d{2}-\d{2}/);return m?m[0]:''};
  const num=x=>parseFloat(String(x||'').replace(/[$,\s]/g,'').replace(/^\((.*)\)$/,'-$1'))||0;
  bank=rows.slice(hi+1).map(r=>{let amt=ca>=0?num(r[ca]):0;if(!amt&&(cdeb>=0||ccr>=0))amt=(ccr>=0?Math.abs(num(r[ccr])):0)-(cdeb>=0?Math.abs(num(r[cdeb])):0);return{date:iso(r[cd]),desc:String(r[cx]||'').trim().replace(/\s+/g,' ').slice(0,80),amt:Math.round(amt*100)/100}}).filter(x=>x.date&&x.amt);
  const used=new Set();
  bank.forEach(x=>{if(x.amt<0){x.dup=S.expenses.some(e=>e.date===x.date&&Math.abs(e.amount+x.amt)<.005);x.cat=guessCat(x.desc)}else{const i=S.invoices.find(i=>i.status==='sent'&&!used.has(i.id)&&Math.abs(itot(i)-x.amt)<.005);if(i){x.inv=i.id;used.add(i.id)}}});
  const out=bank.filter(x=>x.amt<0),dep=bank.filter(x=>x.amt>0&&x.inv);
  if(!bank.length){toast('No transactions found in that file.');return}
  $('#dlgc').innerHTML=`<h2>Bank import</h2><p>${out.length} payment${out.length===1?'':'s'} out and ${bank.filter(x=>x.amt>0).length} deposit${bank.filter(x=>x.amt>0).length===1?'':'s'} in this file. Uncheck anything that is not a business expense.</p>
  ${dep.length?`<h3 style="margin:14px 0 6px">Deposits that match an open invoice</h3>${dep.map(x=>{const i=S.invoices.find(v=>v.id===x.inv);return `<label class="chk" style="margin:6px 0"><input type="checkbox" data-x="${bank.indexOf(x)}" checked> ${nice(x.date)}, ${usd(x.amt)}: mark invoice ${i.no} paid (${esc(pname(proj(i.project)))})</label>`}).join('')}`:''}
  ${out.length?`<h3 style="margin:16px 0 6px">Expenses</h3><div class="scroll"><table><thead><tr><th></th><th>Date</th><th>Paid to</th><th>Category</th><th class="n">Amount</th></tr></thead><tbody>${out.map(x=>{const k=bank.indexOf(x);return `<tr><td><input type="checkbox" aria-label="Add ${esc(x.desc)}" data-x="${k}"${x.dup?'':' checked'} style="width:22px;min-height:22px"></td><td style="white-space:nowrap">${nice(x.date)}</td><td>${esc(x.desc)}${x.dup?'<br><span class="mut sm">Looks like one you already have</span>':''}</td><td><select aria-label="Category for ${esc(x.desc)}" data-xc="${k}" style="min-width:9em">${CATS.map(c=>`<option${c===x.cat?' selected':''}>${c}</option>`).join('')}</select></td><td class="n">${usd(-x.amt)}</td></tr>`}).join('')}</tbody></table></div>`:''}
  <div class="row" style="margin-top:18px"><button class="pri" data-act="bankok">Add the checked items</button><button class="lnk" data-act="close">Cancel</button></div>`;dlg.showModal()}

function vSettings(){const b=S.biz,F=(l,k,t='text')=>`<label>${l}<input type="${t}" data-sb="${k}" value="${esc(b[k]||'')}"></label>`;
  return `<div class="head"><h2>Settings</h2></div>
  <div class="cols2"><div class="panel"><h3 style="margin-bottom:12px">Your business</h3><div class="form">${F('Business name','name')}${F('Your name','rep')}${F('Phone','phone','tel')}${F('Email','email','email')}${F('Street address','a1')}${F('City, state, ZIP','a2')}${F('Website','web')}</div></div>
  <div class="panel"><h3 style="margin-bottom:12px">Numbers and payment</h3><div class="form"><label>Next estimate number<input type="number" min="1" data-ss="eseq" value="${S.eseq}"></label><label>Next invoice number<input type="number" min="1" data-ss="seq" value="${S.seq}"></label></div><label style="margin-top:12px">How clients pay you (printed on every invoice)<textarea rows="4" data-ss="pay" placeholder="Check, Zelle, card...">${esc(S.pay)}</textarea></label></div></div>
  <h3 class="sec">Your signature</h3><div class="row" style="align-items:flex-end;gap:18px"><div class="sigimg" style="min-width:220px;border-bottom:1px solid var(--ink)">${S.mysig?`<img src="${S.mysig}" alt="Your signature">`:''}</div><button data-act="mysig">${S.mysig?'Sign again':'Add your signature'}</button></div>
  <h3 class="sec">Saved text for estimates</h3><p class="sm mut" style="margin:0 0 12px">These show up under "Add saved text" on every estimate. Start a line with a dash for a bullet, or with # for a bold heading.</p>
  ${S.lib.map((x,i)=>`<div class="blk"><label>Title<input data-li="${i}" data-lk="h" value="${esc(x.h)}"></label><label style="margin-top:10px">Text<textarea rows="${Math.min(12,Math.max(3,String(x.body).split('\n').length+1))}" data-li="${i}" data-lk="body">${esc(x.body)}</textarea></label><button class="lnk" data-act="librm" data-i="${i}">Remove</button></div>`).join('')}
  <button data-act="libadd">Add saved text</button>
  <h3 class="sec">Standard terms</h3><textarea rows="18" data-ss="terms" aria-label="Standard terms">${esc(S.terms)}</textarea>`}

document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,y=today().slice(0,4);
  if(a==='dlest')dl(`brunsonworks-estimates-${today()}.csv`,[['Estimate','Date','Status','Client','Job','Job address','Total','Sent','Accepted by','Accepted on','Invoice'],...[...S.estimates].sort((p,q)=>p.no-q.no).map(e=>[e.no,e.date,EL[estat(e)],e.client.name,e.job.name,[e.job.a1,e.job.a2].filter(Boolean).join(', '),etot(e).toFixed(2),e.sent||'',e.sig?.name||'',e.sig?.date||'',e.inv?(S.invoices.find(i=>i.id===e.inv)?.no||''):''])]);
  else if(a==='dlinv')dl(`brunsonworks-invoices-${today()}.csv`,[['Invoice','Date','Due','Status','Paid on','Client','Project','Total'],...[...S.invoices].sort((p,q)=>p.no-q.no).map(i=>{const p=proj(i.project);return[i.no,i.date,i.due,SL[istat(i)],i.paidOn||'',cli(p?.client).name,p?.name||'',itot(i).toFixed(2)]})]);
  else if(a==='dlmoney'){const yr=$('#dly')?.value||y,inY=d=>yr==='all'||String(d||'').slice(0,4)===yr;
    dl(`brunsonworks-income-expenses-${yr}.csv`,[['Date','Type','Description','Category','Project','Amount'],...[...S.invoices.filter(i=>i.status==='paid'&&inY(i.paidOn)).map(i=>[i.paidOn,'Income','Invoice '+i.no,'Income',pname(proj(i.project)),itot(i).toFixed(2)]),...S.expenses.filter(x=>inY(x.date)).map(x=>[x.date,'Expense',x.vendor,x.cat,x.project?pname(proj(x.project)):'General',(-x.amount).toFixed(2)])].sort((p,q)=>String(p[0]).localeCompare(String(q[0])))])}
  else if(a==='bankok'){let n=0,m=0;document.querySelectorAll('#dlgc input[data-x]:checked').forEach(c=>{const x=bank[+c.dataset.x];if(x.amt<0){S.expenses.push({id:uid('e'),date:x.date,vendor:x.desc||'Bank transaction',cat:document.querySelector(`#dlgc select[data-xc="${c.dataset.x}"]`).value,amount:-x.amt,project:''});n++}else{const i=S.invoices.find(v=>v.id===x.inv);if(i&&i.status==='sent'){i.status='paid';i.paidOn=x.date;m++}}});save();dlg.close();render();toast(`Added ${n} expense${n===1?'':'s'}${m?` and marked ${m} invoice${m===1?'':'s'} paid`:''}.`)}
  else if(a==='libadd'){S.lib.push({h:'',body:''});save();render()}
  else if(a==='librm'){S.lib.splice(+b.dataset.i,1);save();render()}
  else if(a==='mysig'){$('#dlgc').innerHTML=`<h2>Your signature</h2><p>Sign in the box. It goes on every estimate you send.</p><canvas id="sig" width="640" height="200" role="img" aria-label="Signature box"></canvas><div class="row" style="justify-content:space-between"><button class="lnk" data-act="sigclr">Clear the box</button><span class="sm" id="sigmsg" role="status" style="color:var(--bad)"></span></div><div class="row" style="margin-top:14px"><button class="pri" data-act="mysigok">Save signature</button><button class="lnk" data-act="close">Cancel</button></div>`;dlg.showModal();pad($('#sig'))}
  else if(a==='mysigok'){const c=$('#sig');if(!c.used()){$('#sigmsg').textContent='Please sign in the box first.';return}S.mysig=c.toDataURL('image/png');save();dlg.close();render()}
  else if(a==='sigclr'&&!cur&&!PUB&&$('#sig')){$('#sig').wipe();$('#sigmsg').textContent=''}
});

function vInvPub(P){const i=P.doc,c=P.client;
  return `<div class="cbar noprint"><div><span class="mut">Invoice total</span> <span class="tot">${usd(itot(i))}</span></div><div class="row"><strong>${i.status==='paid'?'Paid '+nice(i.paidOn):'Due '+nice(i.due)}</strong><button data-act="print">Print or save PDF</button></div></div>
  <article class="doc"><div class="dtop"><div class="row" style="align-items:flex-start;gap:12px;flex-wrap:nowrap">${MARK}<div><strong>${esc(BIZ.name)}</strong><br>${esc(BIZ.a1)}<br>${esc(BIZ.a2)}<br>${esc(BIZ.phone)}<br>${esc(BIZ.web)}</div></div><div style="overflow-wrap:anywhere">${esc(BIZ.rep)}<br>${esc(BIZ.phone)}<br>${esc(BIZ.email)}</div><h2>Invoice</h2></div>
  <div class="meta"><div><span>Bill to</span><strong>${esc(c.name)}</strong>${c.contact?'<br>'+esc(c.contact):''}${c.addr?'<br>'+esc(c.addr):''}${c.email?'<br>'+esc(c.email):''}</div><div><span>Project</span>${esc(P.project.name)}</div><div><span>Invoice</span>${i.no}<br>${nice(i.date)}</div><div><span>Due</span>${nice(i.due)}</div></div>
  <table class="itab"><thead><tr><th>Description</th><th class="n">Qty</th><th class="n">Rate</th><th class="n">Amount</th></tr></thead><tbody>${i.lines.map(l=>`<tr><td>${esc(l.d)}</td><td class="n">${l.q}</td><td class="n">${usd(+l.r)}</td><td class="n">${usd(l.q*l.r)}</td></tr>`).join('')}</tbody></table>
  <div class="row total"><span>Total due</span><span class="tot">${usd(itot(i))}</span></div>
  ${P.photos.length?`<section><h3>Job photos</h3><div class="ph view">${P.photos.map((p,k)=>`<figure><img src="${esc(p.src)}" alt="${esc(p.cap||'Job photo '+(k+1))}" loading="lazy"><figcaption>${esc(p.cap)}</figcaption></figure>`).join('')}</div></section>`:''}
  ${P.pay?`<section><h3>How to pay</h3>${md(P.pay)}</section>`:''}
  <p class="sm mut" style="margin:24px 0 0">${P.estNo?`From estimate ${P.estNo}. `:''}Questions? Call or text ${esc(BIZ.phone)}.</p></article>`}
function renderPub(){const P=PUB;document.body.classList.add('client');S=fix({biz:P.biz,pay:P.pay,terms:P.terms||'',mysig:P.mysig||'',lib:[],estimates:P.kind==='estimate'?[P.doc]:[],invoices:[]});
  document.title=`${BIZ.name} | ${P.kind==='estimate'?'Estimate':'Invoice'} ${P.doc.no}`;$('#view').innerHTML=P.kind==='estimate'?vClient(P.doc.id):vInvPub(P)}
function note(){if(API&&!PUB)$('.note').innerHTML=`Signed in as ${esc(ME)}. Changes save on their own.`}
async function refresh(){if(!API||PUB||saving||dlg.open)return;const f=document.activeElement;if(f&&/INPUT|TEXTAREA|SELECT/.test(f.tagName))return;
  try{const j=await (await fetch(API+'state')).json();if(j.ver&&j.ver!==VER&&!saving){S=fix(j.state);VER=j.ver;render()}}catch(x){}}
async function boot(){const pt=QS.get('e')||QS.get('i');
  if(pt){try{const r=await fetch('api/public/doc/'+encodeURIComponent(pt));if(r.ok){PUB=await r.json();PUB.tok=pt;API='api/';return renderPub()}}catch(x){}
    document.body.classList.add('client');$('#view').innerHTML='<article class="doc"><h2>This link is not working</h2><p style="margin-top:12px">It may have been mistyped or replaced. Reply to the message it came in and we will send a fresh one.</p></article>';return}
  try{const r=await fetch('api/state',{redirect:'manual',headers:{accept:'application/json'}});
    if(r.status===200&&(r.headers.get('content-type')||'').includes('json')){const j=await r.json();API='api/';VER=j.ver;ME=j.user;CANMAIL=j.email;S=j.state?fix(j.state):blank()}
    else if(r.type==='opaqueredirect'||r.status===401){let tried=false;try{tried=sessionStorage.getItem('bwTried')==='1';sessionStorage.setItem('bwTried','1')}catch(x){}
      if(!tried){location.href='api/login';return}
      $('#view').innerHTML='<h2>Sign-in is not finished setting up</h2><p style="margin-top:12px">The tool is installed, but the login in front of it is not switched on yet.</p>';return}
  }catch(x){}
  if(!API){try{S=JSON.parse(localStorage.getItem(KEY))}catch(_){}if(!S||!S.projects||!S.estimates)S=seed(sample());fix(S)}
  try{sessionStorage.removeItem('bwTried')}catch(x){}
  note();render();if(API){addEventListener('focus',refresh);setInterval(refresh,60000)}}
