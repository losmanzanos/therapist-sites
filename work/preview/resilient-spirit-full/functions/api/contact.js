/**
 * Contact form handler (Cloudflare Pages Function), POST /api/contact
 *
 * Environment variables (Cloudflare Pages > Settings > Variables and Secrets):
 *   RESEND_API_KEY   secret, Resend API key
 *   TO_EMAIL         where inquiries go (info@resilientspiritsc.org)
 *   FROM_EMAIL       verified Resend sender, e.g. website@notify.resilientspiritsc.org
 *   HEALTH_TOKEN     secret, lets a health check run without emailing the practice
 *   HEALTH_TO        where health checks go
 *   SITE_URL         optional, base URL for email images (defaults to https://www.resilientspiritsc.org)
 */

const PRACTICE = {
  name: 'Resilient Spirit Counseling',
  replyTo: 'info@resilientspiritsc.org',
  phone: '(843) 212-6965',
  tel: '+18432126965',
  site: 'resilientspiritsc.org',
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim());

// Brand palette, pulled from the site
const C = { marsh: '#22403A', ink: '#1D1D1B', mute: '#5F5A54', gold: '#B58A3C', oyster: '#F6F2EC', peach: '#F2D9C9', rule: '#E4DCD2' };
const SERIF = "'Libre Caslon Text',Georgia,'Times New Roman',serif";
const SANS = "'Albert Sans','Helvetica Neue',Helvetica,Arial,sans-serif";

// Images load from the live site. Set SITE_URL in Cloudflare while testing on pages.dev.
const asset = (env, p) => `${String((env && env.SITE_URL) || 'https://www.resilientspiritsc.org').replace(/\/$/, '')}/img/email/${p}`;

const btn = (href, label, solid) =>
  `<a href="${href}" style="display:inline-block;margin:0 8px 10px 0;padding:13px 22px;border-radius:999px;white-space:nowrap;font:600 15px/1 ${SANS};text-decoration:none;${solid ? `background:${C.marsh};color:#FFFFFF;border:1px solid ${C.marsh}` : `background:#FFFFFF;color:${C.marsh};border:1px solid ${C.marsh}`}">${label}</a>`;

const shell = (env, { preheader, inner, foot }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Resilient Spirit Counseling</title><style>@media (max-width:480px){.card{padding:26px 20px 24px!important}}</style></head>
<body style="margin:0;padding:0;background:${C.oyster}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.oyster}"><tr><td align="center" style="padding:28px 12px 40px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
    <tr><td style="padding:0 0 14px"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
      <td style="padding-right:10px"><img src="${asset(env, 'logo-mark.png')}" width="36" height="36" alt="" style="display:block;border:0"></td>
      <td style="font:400 17px/1.2 ${SERIF};color:${C.marsh}">Resilient Spirit Counseling</td>
    </tr></table></td></tr>
    <tr><td style="border-bottom:4px solid ${C.gold}"><img src="${asset(env, 'marsh-header.jpg')}" width="600" alt="Salt marsh at sunset near Charleston" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:14px 14px 0 0"></td></tr>
    <tr><td class="card" style="background:#FFFFFF;padding:34px 34px 30px;border-radius:0 0 14px 14px;font:400 16px/1.55 ${SANS};color:${C.ink}">${inner}</td></tr>
    <tr><td style="padding:20px 10px 0;font:400 13px/1.55 ${SANS};color:${C.mute}">${foot}</td></tr>
  </table>
</td></tr></table>
</body></html>`;

function notifyHtml(d, env) {
  const row = (label, value) => `<tr><td valign="top" style="padding:11px 14px 11px 0;border-top:1px solid ${C.rule};width:36%;font:400 14px/1.4 ${SANS};color:${C.mute}">${label}</td><td style="padding:11px 0;border-top:1px solid ${C.rule};font:400 16px/1.4 ${SANS};color:${C.ink}">${value}</td></tr>`;
  const first = esc(d.first || d.name);
  const digits = d.phone.replace(/[^\d+]/g, '');
  const tel = /^\d{10}$/.test(digits) ? `+1${digits}` : digits;
  const inner = `
    <p style="margin:0 0 10px;font:600 12px/1 ${SANS};letter-spacing:.14em;text-transform:uppercase;color:${C.gold}">New inquiry</p>
    <h1 style="margin:0 0 8px;font:400 30px/1.15 ${SERIF};color:${C.marsh}">${esc(d.name)} would like to talk.</h1>
    <p style="margin:0 0 24px;font:400 15px/1.5 ${SANS};color:${C.mute}">${esc(d.about) || 'General question'}${d.state ? ` &middot; lives in ${esc(d.state)}` : ''}</p>
    <div style="margin:0 0 16px">
      ${btn(`mailto:${esc(d.email)}?subject=Re:%20Your%20message%20to%20Resilient%20Spirit%20Counseling`, `Reply to ${first}`, true)}
      ${d.phone ? btn(`tel:${esc(tel)}`, `Call ${esc(d.phone)}`, false) : ''}
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:1px solid ${C.rule}">
      ${row('Reaching out about', esc(d.about) || 'Not given')}
      ${row('Lives in', esc(d.state) || 'Not given')}
      ${row('Email', `<a href="mailto:${esc(d.email)}" style="color:${C.marsh}">${esc(d.email)}</a>`)}
      ${row('Phone', d.phone ? `<a href="tel:${esc(tel)}" style="color:${C.marsh}">${esc(d.phone)}</a>` : 'Not given')}
    </table>
    <p style="margin:26px 0 8px;font:600 12px/1 ${SANS};letter-spacing:.14em;text-transform:uppercase;color:${C.mute}">Their message</p>
    <div style="background:${C.oyster};border-left:3px solid ${C.gold};border-radius:0 10px 10px 0;padding:16px 18px;font:400 16px/1.55 ${SANS};color:${C.ink};white-space:pre-line">${esc(d.message) || '(No message)'}</div>`;
  return shell(env, {
    preheader: `${esc(d.name)}${d.about ? ` · ${esc(d.about)}` : ''}${d.state ? ` · ${esc(d.state)}` : ''}. Hit reply to answer them.`,
    inner,
    foot: `Sent from the contact form on resilientspiritsc.org, ${esc(d.when)}. Hitting reply goes straight back to them.`,
  });
}

function autoReplyHtml(d, env) {
  const step = (when, what, last) => `<tr><td valign="top" style="padding:12px 14px 12px 0;${last ? '' : `border-bottom:1px solid ${C.rule};`}width:34%;font:600 14px/1.4 ${SANS};color:${C.marsh}">${when}</td><td style="padding:12px 0;${last ? '' : `border-bottom:1px solid ${C.rule};`}font:400 15px/1.5 ${SANS};color:${C.ink}">${what}</td></tr>`;
  const inner = `
    <h1 style="margin:0 0 16px;font:400 30px/1.15 ${SERIF};color:${C.marsh}">Thanks for reaching out, ${esc(d.first || d.name)}.</h1>
    <p style="margin:0 0 16px">I got your message, and I'm glad you wrote. Reaching out is often the hardest part.</p>
    <p style="margin:0 0 24px">If it's easier to talk, you can call or text me at <a href="tel:${PRACTICE.tel}" style="color:${C.marsh};font-weight:600">${PRACTICE.phone}</a>.</p>
    <p style="margin:0 0 6px;font:600 12px/1 ${SANS};letter-spacing:.14em;text-transform:uppercase;color:${C.gold}">What happens next</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 26px">
      ${step('Within a business day or two', "I'll write back to set up a free 15 minute call. Check your spam folder too, just in case.")}
      ${step('On the call', "We'll talk about what's going on and whether working together makes sense. No pressure and no commitment.")}
      ${step('If it feels right', 'Sessions happen by secure video, from wherever you are in South Carolina or North Carolina.', true)}
    </table>
    <p style="margin:0 0 4px">Talk soon,</p>
    <p style="margin:0 0 18px;font:400 22px/1.2 ${SERIF};color:${C.marsh}">Samantha</p>
    <p style="margin:0;font:400 13px/1.55 ${SANS};color:${C.mute}">Samantha McKenzie, LISW-CP, LCSW<br>${PRACTICE.name}<br><a href="https://www.resilientspiritsc.org/" style="color:${C.mute}">resilientspiritsc.org</a></p>`;
  return shell(env, {
    preheader: "I got your message. Here's what happens next.",
    inner,
    foot: 'If this is an emergency, call 911. If you&rsquo;re in crisis, call or text 988, or go to your nearest emergency room. Please don&rsquo;t send private health details by email.',
  });
}

async function send(env, msg) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify(msg),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text().catch(() => '')).slice(0, 300)}`);
  return res.json().catch(() => ({}));
}

export async function onRequestPost({ request, env }) {
  let data;
  try {
    const ct = request.headers.get('content-type') || '';
    data = ct.includes('application/json') ? await request.json() : Object.fromEntries(await request.formData());
  } catch {
    return json({ ok: false, error: 'Could not read that submission.' }, 400);
  }

  if (data.company) return json({ ok: true }); // honeypot

  const d = {
    about: String(data.about || '').slice(0, 80),
    state: String(data.state || '').slice(0, 40),
    first: String(data.first || '').trim().slice(0, 60),
    name: [data.first, data.last].map((x) => String(x || '').trim()).filter(Boolean).join(' ').slice(0, 120),
    email: String(data.email || '').trim().slice(0, 200),
    phone: String(data.phone || '').trim().slice(0, 60),
    message: String(data.message || '').trim().slice(0, 5000),
    when: new Date().toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'full', timeStyle: 'short' }) + ' ET',
  };

  if (!d.name || !validEmail(d.email)) {
    return json({ ok: false, error: 'Please add your name and a valid email.' }, 400);
  }

  if (!env.RESEND_API_KEY || !env.TO_EMAIL || !env.FROM_EMAIL) {
    return json({ ok: false, error: 'not_configured' }, 503);
  }

  const health = env.HEALTH_TOKEN && request.headers.get('x-health-token') === env.HEALTH_TOKEN;
  if (request.headers.get('x-health-token') && !health) return json({ ok: false, error: 'bad_token' }, 403);

  const from = /</.test(env.FROM_EMAIL) ? env.FROM_EMAIL : `${PRACTICE.name} <${env.FROM_EMAIL}>`;
  const to = health ? (env.HEALTH_TO || env.TO_EMAIL) : env.TO_EMAIL;
  const tag = health ? '[Health check] ' : '';

  try {
    await send(env, {
      from, to: [to], reply_to: d.email,
      subject: `${tag}New inquiry from ${d.name} via resilientspiritsc.org`,
      html: notifyHtml(d, env),
      text: `New inquiry from ${d.name}\n\nReaching out about: ${d.about}\nLives in: ${d.state}\nEmail: ${d.email}\nPhone: ${d.phone || 'Not given'}\n\n${d.message || '(No message)'}\n\nSent ${d.when}`,
    });
  } catch (err) {
    console.error('notify failed', err.message);
    return json({ ok: false, error: 'send_failed' }, 502);
  }

  // Auto-reply to the visitor. A failure here never blocks the inquiry.
  try {
    await send(env, {
      from: `"Samantha McKenzie, ${PRACTICE.name}" <${env.FROM_EMAIL.replace(/^.*</, '').replace(/>$/, '')}>`,
      to: [health ? to : d.email], reply_to: PRACTICE.replyTo,
      subject: `${tag}Thanks for reaching out, ${d.first || d.name}`,
      html: autoReplyHtml(d, env),
      text: `Thanks for reaching out, ${d.first || d.name}.\n\nI got your message, and I'm glad you wrote. I'll write back within a business day or two to set up a free 15 minute call. If it's easier to talk, call or text ${PRACTICE.phone}.\n\nTalk soon,\nSamantha\n\nSamantha McKenzie, LISW-CP, LCSW\n${PRACTICE.name}`,
    });
  } catch (err) {
    console.error('auto-reply failed', err.message);
  }

  return json({ ok: true, health: !!health });
}

export const onRequest = () => json({ ok: false, error: 'Method not allowed.' }, 405);
