// BrunsonWorks Books API. Cloudflare Pages Function.
// Bindings: DB (D1), PHOTOS (R2). Vars: ACCESS_TEAM, ACCESS_AUD, ALLOWED_EMAILS,
// RESEND_API_KEY, FROM_EMAIL, OWNER_EMAIL, DEV_OPEN (local testing only).

const json = (d, s = 200, h = {}) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...h } });
const b64d = s => atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '='));
const b64buf = s => Uint8Array.from(b64d(s), c => c.charCodeAt(0));
const rid = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join(''); };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toISOString().slice(0, 10);
const usd = n => '$' + (+n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

let ready = false, certCache = null, certAt = 0;
async function init(env) {
  if (ready) return;
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, ver INTEGER NOT NULL DEFAULT 0, updated TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT, kind TEXT, ref TEXT, ip TEXT, ua TEXT, detail TEXT)'),
  ]);
  ready = true;
}
async function getState(env) {
  const r = await env.DB.prepare("SELECT v, ver FROM kv WHERE k='state'").first();
  return r ? { state: JSON.parse(r.v), ver: r.ver } : { state: null, ver: 0 };
}
async function putState(env, state, ver) {
  const v = JSON.stringify(state), now = new Date().toISOString();
  if (ver === 0) {
    const r = await env.DB.prepare("INSERT OR IGNORE INTO kv (k, v, ver, updated) VALUES ('state', ?, 1, ?)").bind(v, now).run();
    return r.meta.changes ? 1 : null;
  }
  const r = await env.DB.prepare("UPDATE kv SET v=?, ver=ver+1, updated=? WHERE k='state' AND ver=?").bind(v, now, ver).run();
  return r.meta.changes ? ver + 1 : null;
}
// Change one document inside the stored state, retrying if another save lands first.
async function mutate(env, fn) {
  for (let i = 0; i < 4; i++) {
    const { state, ver } = await getState(env);
    if (!state) return null;
    const out = fn(state);
    if (out === false) return { state, ver, changed: false };
    const nv = await putState(env, state, ver);
    if (nv) return { state, ver: nv, changed: true };
  }
  throw new Error('busy');
}
const log = (env, req, kind, ref, detail) => env.DB.prepare('INSERT INTO events (at, kind, ref, ip, ua, detail) VALUES (?,?,?,?,?,?)')
  .bind(new Date().toISOString(), kind, ref, req.headers.get('cf-connecting-ip') || '', (req.headers.get('user-agent') || '').slice(0, 300), JSON.stringify(detail || {})).run();

async function user(req, env) {
  if (env.DEV_OPEN === '1') return { email: 'dev@local' };
  const tok = req.headers.get('Cf-Access-Jwt-Assertion');
  if (!tok || !env.ACCESS_TEAM || !env.ACCESS_AUD) return null;
  try {
    const [h, p, s] = tok.split('.');
    const hd = JSON.parse(b64d(h)), pl = JSON.parse(b64d(p));
    if (!pl.exp || pl.exp * 1000 < Date.now()) return null;
    if (![].concat(pl.aud).includes(env.ACCESS_AUD)) return null;
    if (pl.iss !== `https://${env.ACCESS_TEAM}.cloudflareaccess.com`) return null;
    if (!certCache || Date.now() - certAt > 3600e3) {
      certCache = await (await fetch(`https://${env.ACCESS_TEAM}.cloudflareaccess.com/cdn-cgi/access/certs`)).json(); certAt = Date.now();
    }
    const jwk = certCache.keys.find(k => k.kid === hd.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64buf(s), new TextEncoder().encode(h + '.' + p));
    if (!ok || !pl.email) return null;
    const allow = (env.ALLOWED_EMAILS || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
    if (allow.length && !allow.includes(pl.email.toLowerCase())) return null;
    return { email: pl.email };
  } catch (e) { return null; }
}

async function mail(env, { to, subject, text, link, button, replyTo }) {
  if (!env.RESEND_API_KEY || !env.FROM_EMAIL) return { ok: false, reason: 'Email is not set up yet.' };
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#15150f;max-width:560px">${esc(text).split(/\n{2,}/).map(p => `<p style="margin:0 0 16px">${p.replace(/\n/g, '<br>')}</p>`).join('')}${link ? `<p style="margin:24px 0"><a href="${esc(link)}" style="background:#2f4636;color:#ffffff;text-decoration:none;padding:13px 22px;display:inline-block;font-weight:bold">${esc(button || 'Open')}</a></p><p style="font-size:13px;color:#55513f">If the button doesn't work, copy this into your browser:<br>${esc(link)}</p>` : ''}</div>`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env.FROM_EMAIL, to: [to], subject, text: text + (link ? `\n\n${link}` : ''), html, reply_to: replyTo || env.OWNER_EMAIL || undefined }),
  });
  return r.ok ? { ok: true } : { ok: false, reason: 'The email service refused the message.' };
}
const tellOwner = (env, subject, text, link) => env.OWNER_EMAIL ? mail(env, { to: env.OWNER_EMAIL, subject, text, link, button: 'Open Books' }).catch(() => null) : null;

const etot = e => (e.items || []).reduce((a, i) => a + (+i.price || 0), 0);
const itot = i => (i.lines || []).reduce((a, l) => a + (+l.q || 0) * (+l.r || 0), 0);
function findDoc(state, tok) {
  if (!tok || tok.length < 16) return null;
  const e = (state.estimates || []).find(x => x.tok === tok);
  if (e) return { kind: 'estimate', doc: e };
  const i = (state.invoices || []).find(x => x.tok === tok);
  if (i) return { kind: 'invoice', doc: i };
  return null;
}
function publicView(state, f) {
  const base = { biz: state.biz || {}, pay: state.pay || '' };
  if (f.kind === 'estimate') return { kind: 'estimate', doc: f.doc, terms: state.terms || '', mysig: state.mysig || '', ...base };
  const p = (state.projects || []).find(x => x.id === f.doc.project) || {};
  const c = (state.clients || []).find(x => x.id === p.client) || {};
  const e = f.doc.est ? (state.estimates || []).find(x => x.id === f.doc.est) : null;
  return { kind: 'invoice', doc: f.doc, project: { name: p.name || '' }, client: { name: c.name || '', contact: c.contact || '', email: c.email || '', addr: c.addr || '' }, estNo: e ? e.no : null, photos: f.doc.photos && e ? e.photos || [] : [], ...base };
}

export async function onRequest({ request: req, env, params }) {
  const path = [].concat(params.path || []).join('/'), m = req.method, url = new URL(req.url);
  const root = url.origin + url.pathname.replace(/api\/.*$/, '');
  try {
    await init(env);

    // ----- public: what a customer can reach with their private link -----
    if (path.startsWith('public/')) {
      const seg = path.split('/');
      if (seg[1] === 'photo' && m === 'GET') {
        const o = await env.PHOTOS.get('p/' + seg[2]);
        if (!o) return new Response('Not found', { status: 404 });
        return new Response(o.body, { headers: { 'content-type': o.httpMetadata?.contentType || 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable' } });
      }
      if (seg[1] === 'doc') {
        const tok = seg[2], act = seg[3];
        if (m === 'GET' && !act) {
          const { state } = await getState(env); const f = state && findDoc(state, tok);
          if (!f) return json({ error: 'not found' }, 404);
          if (!f.doc.viewedOn && f.doc.status === 'sent') {
            const r = await mutate(env, s => { const g = findDoc(s, tok); if (!g || g.doc.viewedOn) return false; g.doc.viewedOn = today(); });
            if (r && r.changed) { await log(env, req, 'viewed', f.doc.id); await tellOwner(env, `${f.kind === 'estimate' ? 'Estimate' : 'Invoice'} ${f.doc.no} was opened`, `Your client just opened ${f.kind} ${f.doc.no} for the first time.`, root); }
          }
          return json(publicView(state, f));
        }
        if (m === 'POST' && (act === 'accept' || act === 'decline')) {
          const b = await req.json().catch(() => ({}));
          const name = String(b.name || '').trim().slice(0, 120), sig = String(b.sig || ''), why = String(b.why || '').trim().slice(0, 1000);
          if (act === 'accept' && (!name || !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(sig) || sig.length > 300000)) return json({ error: 'A name and signature are required.' }, 400);
          let bad = null;
          const r = await mutate(env, s => {
            const g = findDoc(s, tok);
            if (!g || g.kind !== 'estimate') { bad = 404; return false; }
            if (!['sent', 'draft'].includes(g.doc.status)) { bad = 409; return false; }
            if (act === 'accept') { g.doc.status = 'accepted'; g.doc.sig = { name, data: sig, date: today() }; }
            else { g.doc.status = 'declined'; g.doc.why = why; }
          });
          if (bad || !r) return json({ error: bad === 409 ? 'This estimate has already been answered.' : 'not found' }, bad || 404);
          const f = findDoc(r.state, tok);
          await log(env, req, act === 'accept' ? 'accepted' : 'declined', f.doc.id, act === 'accept' ? { name } : { why });
          await tellOwner(env, `Estimate ${f.doc.no} was ${act === 'accept' ? 'accepted' : 'declined'}`, act === 'accept' ? `${name} signed estimate ${f.doc.no} for ${usd(etot(f.doc))}. It is ready to invoice.` : `${f.doc.client?.name || 'Your client'} declined estimate ${f.doc.no}.${why ? `\n\nThey wrote: ${why}` : ''}`, root);
          return json(publicView(r.state, f));
        }
      }
      return json({ error: 'not found' }, 404);
    }

    // ----- everything below needs the owner to be signed in -----
    const u = await user(req, env);
    if (!u) return json({ error: 'sign in required' }, 401);

    if (path === 'login') return Response.redirect(root, 302);

    if (path === 'state' && m === 'GET') { const s = await getState(env); return json({ ...s, user: u.email, email: !!(env.RESEND_API_KEY && env.FROM_EMAIL) }); }
    if (path === 'state' && m === 'PUT') {
      const b = await req.json();
      if (!b || typeof b.state !== 'object' || !Array.isArray(b.state.estimates)) return json({ error: 'bad state' }, 400);
      const nv = await putState(env, b.state, +b.ver || 0);
      if (!nv) return json({ error: 'conflict', ...(await getState(env)) }, 409);
      return json({ ver: nv });
    }
    if (path === 'photo' && m === 'POST') {
      const buf = await req.arrayBuffer();
      if (buf.byteLength < 100 || buf.byteLength > 4e6) return json({ error: 'Photo is too large.' }, 413);
      const key = rid(28);
      await env.PHOTOS.put('p/' + key, buf, { httpMetadata: { contentType: 'image/jpeg' } });
      return json({ url: 'api/public/photo/' + key });
    }
    if (path === 'send' && m === 'POST') {
      const b = await req.json();
      const to = String(b.to || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return json({ ok: false, reason: 'That email address does not look right.' }, 400);
      const { state } = await getState(env);
      const list = b.kind === 'invoice' ? state.invoices : state.estimates, d = (list || []).find(x => x.id === b.id);
      if (!d || !d.tok) return json({ ok: false, reason: 'Save it first, then send.' }, 404);
      const link = root + '?' + (b.kind === 'invoice' ? 'i=' : 'e=') + d.tok;
      const r = await mail(env, { to, subject: String(b.subject || '').slice(0, 200) || `Your ${b.kind} from ${state.biz?.name || 'BrunsonWorks'}`, text: String(b.message || '').slice(0, 5000), link, button: b.kind === 'invoice' ? 'View invoice' : 'View estimate', replyTo: state.biz?.email });
      if (r.ok) await log(env, req, 'sent', d.id, { to, kind: b.kind });
      return json(r, r.ok ? 200 : 502);
    }
    if (path === 'events' && m === 'GET') {
      const r = await env.DB.prepare('SELECT at, kind, ref, ip, detail FROM events WHERE ref=? ORDER BY id').bind(url.searchParams.get('ref') || '').all();
      return json({ events: r.results });
    }
    return json({ error: 'not found' }, 404);
  } catch (e) {
    return json({ error: 'server error' }, 500);
  }
}
