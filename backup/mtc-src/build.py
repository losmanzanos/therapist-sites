#!/usr/bin/env python3
"""Builds the Montclair Therapy Collective site into OUT.

  python3 -I build.py            build, reusing the saved Luma snapshot
  python3 -I build.py --luma     build and refresh the Luma snapshot first

Pages link to each other with relative paths so the same build works at
therapistweb.design/work/preview/mtc/ and at the real domain.
"""
import html, json, os, re, shutil, sys, urllib.request, datetime

SRC = os.path.dirname(os.path.abspath(__file__))
LAUNCH = '--launch' in sys.argv     # python3 -I build.py --launch  -> the live repo
OUT = '/home/claude/mtc' if LAUNCH else '/home/claude/tws-combined/work/preview/mtc'
PREVIEW = not LAUNCH                 # preview: noindex and the photo switch
SITE = 'https://montclairtherapycollective.com'
JOURNAL = False                      # Jen (Nov 19): hold the blog until the directory launches
LUMA_CAL = 'cal-mo9ZiCFFgd3Eo5t'
LUMA_URL = 'https://luma.com/calendar/' + LUMA_CAL
OG = SITE + '/og.jpg' if LAUNCH else 'https://therapistweb.design/work/preview/mtc/og.jpg'

# ---------------------------------------------------------------- Luma
def luma_snapshot():
    url = f'https://api.lu.ma/calendar/get-items?calendar_api_id={LUMA_CAL}&period=future&pagination_limit=30'
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    d = json.load(urllib.request.urlopen(req, timeout=30))
    out = []
    for e in d['entries']:
        ev, t, g = e['event'], e.get('ticket_info') or {}, e['event'].get('geo_address_info') or {}
        p = t.get('price') or {}
        out.append({
            'name': ev['name'], 'start': ev['start_at'], 'end': ev['end_at'], 'tz': ev.get('timezone') or 'America/New_York',
            'url': 'https://luma.com/' + ev['url'], 'place': g.get('address') or '', 'city': g.get('city_state') or '',
            'cents': p.get('cents'), 'flexible': bool(p.get('is_flexible')), 'free': bool(t.get('is_free')),
            'spots': t.get('spots_remaining'), 'near': bool(t.get('is_near_capacity')), 'sold_out': bool(t.get('is_sold_out')),
        })
    out.sort(key=lambda x: x['start'])
    json.dump(out, open(os.path.join(SRC, 'events.json'), 'w'), indent=1)

ORG_LD = '<script type="application/ld+json">' + json.dumps({
  "@context": "https://schema.org", "@type": "Organization", "name": "Montclair Therapy Collective",
  "alternateName": "MTC", "url": "https://montclairtherapycollective.com/", "logo": "https://montclairtherapycollective.com/assets/img/logo.png",
  "founder": {"@type": "Person", "name": "Jennifer Joseph, PsyD, CGP"},
  "address": {"@type": "PostalAddress", "streetAddress": "96 Park St", "addressLocality": "Montclair", "addressRegion": "NJ", "postalCode": "07042", "addressCountry": "US"},
  "email": "montclairtherapycollective@gmail.com",
  "sameAs": ["https://www.instagram.com/montclairtherapycollective", "https://www.facebook.com/share/g/1JQx6xw1os/", "https://luma.com/calendar/cal-mo9ZiCFFgd3Eo5t"],
  "description": "A community of psychotherapists and allied professionals in Montclair, NJ: networking nights, workshops and small groups."
}) + '</script>'

# ---------------------------------------------------------------- shared chrome
SPRITE = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="spark" viewBox="0 0 40 40"><path d="M20 2c1.6 9.6 8.4 16.4 18 18-9.6 1.6-16.4 8.4-18 18-1.6-9.6-8.4-16.4-18-18C11.6 18.4 18.4 11.6 20 2z" fill="currentColor"/><path d="M33 3c.6 3.4 2.6 5.4 6 6-3.4.6-5.4 2.6-6 6-.6-3.4-2.6-5.4-6-6 3.4-.6 5.4-2.6 6-6z" fill="currentColor" opacity=".7"/></symbol>
</svg>'''
FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='9' fill='%23D6F1E8'/%3E%3Cpath d='M20 21C16 11 7 9 7 16c0 5 6 6 13 5-6 2-10 5-9 9 2 3 7 1 9-9zm0 0c4-10 13-12 13-5 0 5-6 6-13 5 6 2 10 5 9 9-2 3-7 1-9-9z' fill='none' stroke='%23027F81' stroke-width='2.2'/%3E%3C/svg%3E"

NAV = [('events/', 'Events'), None, ('about/', 'About')] + ([('journal/', 'Journal')] if JOURNAL else []) + [('get-listed/', 'Get listed')]
WAYS = [('networking-nights/', 'Networking nights'), ('workshops/', 'Workshops'), ('small-groups/', 'Small groups')]

def chrome_top(R, cur):
    def a(href, label):
        c = ' aria-current="page"' if href == cur else ''
        return f'<a href="{R}{href}"{c}>{label}</a>'
    items = []
    for n in NAV:
        if n is None:
            sub = ''.join(a(h, l) for h, l in WAYS)
            on = ' class="on"' if cur in [h for h, _ in WAYS] else ''
            items.append(f'<div class="dd"><button type="button" aria-expanded="false"{on}>Ways to connect</button><div class="dd-m">{sub}</div></div>')
        else:
            items.append(a(*n))
    return f'''{SPRITE}
<a class="skip" href="#main">Skip to content</a>
<div class="announce">The MTC directory is coming. <a class="tlink" href="{R}get-listed/" style="color:#fff">Get listed early</a>.</div>
<header>
  <div class="wrap">
    <a class="logo" href="{R}" aria-label="Montclair Therapy Collective home"><img src="{R}assets/img/logo.png" alt="Montclair Therapy Collective" width="226" height="92"></a>
    <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main">
      {''.join(items)}
      <a class="btn solid" href="{R}#join">Join the list</a>
    </nav>
  </div>
</header>'''

def chrome_bottom(R):
    return f'''<footer>
  <div class="wrap">
    <div class="ft">
      <div><span class="lg"><img src="{R}assets/img/logo.png" alt="Montclair Therapy Collective" width="226" height="92" loading="lazy"></span><p>A community of psychotherapists and allied professionals in Montclair, NJ. Founded by Jennifer Joseph, PsyD.</p></div>
      <div><h4>GATHER</h4><a href="{R}events/">Events</a><a href="{R}networking-nights/">Networking nights</a><a href="{R}workshops/">Workshops</a><a href="{R}small-groups/">Small groups</a><a href="{LUMA_URL}" target="_blank" rel="noopener">Luma calendar</a></div>
      <div><h4>MTC</h4><a href="{R}about/">About</a>{f'<a href="{R}journal/">Journal</a>' if JOURNAL else ''}<a href="{R}get-listed/">Get listed</a><a href="{R}present/">Present a workshop</a><a href="{R}contact/">Contact</a></div>
      <div><h4>GET THE INVITES</h4>
        <form class="kit-form mini" action="https://app.kit.com/forms/10218157/subscriptions" method="post"><input type="email" name="email_address" placeholder="Your email" aria-label="Your email" required><button type="submit">Join</button></form>
        <div class="soc"><a href="https://www.instagram.com/montclairtherapycollective" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/share/g/1JQx6xw1os/" target="_blank" rel="noopener">Facebook</a></div>
      </div>
    </div>
    <div class="fbase"><span>&copy; Montclair Therapy Collective. Montclair, New Jersey. <a href="{R}privacy/">Privacy</a></span><span>If you&rsquo;re in crisis, call or text 988.</span></div>
  </div>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="{R}assets/site.js?v=__JSV__" defer></script>'''

PAGES = []
def page(path, title, desc, body, cls=''):
    """path: '' for home, 'events/' etc, or '404.html'."""
    depth = 0 if path.endswith('.html') else path.count('/')
    R = '/' if (LAUNCH and path.endswith('.html')) else '../' * depth
    doc = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{'<meta name="robots" content="noindex, nofollow">' if PREVIEW else ''}
<title>{title}</title>
<meta name="description" content="{desc}">
{f'<link rel="canonical" href="{SITE}/{path}">' if LAUNCH and not path.endswith('.html') else ''}
<link rel="icon" href="{FAVICON}">
{ORG_LD if LAUNCH and path == '' else ''}
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{OG}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0E4F52">
<link rel="preload" href="{R}assets/fonts/hedvig-serif.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="{R}assets/site.css?v=__CSSV__">
</head>
<body class="{cls}" data-root="{R}">
{chrome_top(R, path)}
<main id="main">
{body.replace('{R}', R)}
</main>
{chrome_bottom(R)}
</body>
</html>
'''
    dest = os.path.join(OUT, path if path.endswith('.html') else path + 'index.html')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    import hashlib
    _h = lambda *fs: hashlib.sha1(''.join(open(os.path.join(SRC, f)).read() for f in fs).encode()).hexdigest()[:8]
    doc = doc.replace('__CSSV__', _h('base.css', 'extra.css')).replace('__JSV__', _h('site.js'))
    open(dest, 'w').write(doc)
    PAGES.append(path)

def head(eyebrow, h1, lede, extra=''):
    return f'''<section class="ph">
  <div class="wrap">
    <p class="eyebrow">{eyebrow}</p>
    <h1>{h1}</h1>
    <p class="lede">{lede}</p>{extra}
  </div>
  <svg class="spark" aria-hidden="true"><use href="#spark"/></svg>
</section>'''

JOIN = '''<section class="join" id="join">
  <div class="wrap join-grid">
    <div>
      <h2>Join the MTC list</h2>
      <p class="sub">One or two emails a month from Jen. Unsubscribe whenever you like.</p>
      <ul class="perks">
        <li>Invites to networking nights and small groups</li>
        <li>Workshop announcements</li>
        <li>First word when the directory opens</li>
        <li>A spot on the MTC Listserv</li>
      </ul>
      <p class="also">On Facebook? <a class="tlink" href="https://www.facebook.com/share/g/1JQx6xw1os/" target="_blank" rel="noopener">Join the MTC Facebook group</a></p>
    </div>
    <form class="kit-form" id="bigForm" action="https://app.kit.com/forms/10218157/subscriptions" method="post">
      <div class="fg fields">
        <div class="field"><label for="fn">First name</label><input id="fn" name="fields[first_name]" autocomplete="given-name" required></div>
        <div class="field"><label for="em">Email</label><input id="em" type="email" name="email_address" autocomplete="email" required></div>
        <div class="field full"><label for="role">I&rsquo;m a</label>
          <select id="role" name="fields[role]">
            <option>Licensed therapist or counselor</option><option>Psychologist</option><option value="Allied professional">Allied professional (dietitian, coach, bodyworker)</option><option value="Graduate student or associate">Grad student or associate</option><option value="Curious">Just curious</option>
          </select>
        </div>
        <div class="field full"><span class="legend">I&rsquo;d like to hear about</span></div>
        <div class="checks">
          <label><input type="checkbox" data-tag="networking" checked>Networking nights</label>
          <label><input type="checkbox" data-tag="workshops-ce" checked>Workshops</label>
          <label><input type="checkbox" data-tag="directory" id="dirBox">Being listed in the directory</label>
        </div>
      </div>
      <div class="actions"><button class="btn solid" type="submit">Keep me posted</button><p class="fine">Your email goes to MTC&rsquo;s list and nowhere else.</p></div>
      <p class="form-err" role="alert">Something went wrong. Please try again in a minute.</p>
      <div class="done" role="status"><b>You&rsquo;re on the list.</b><span>Check your inbox to confirm, then watch for the next invite from Jen.</span></div>
    </form>
  </div>
</section>'''

def cta(h, p, links):
    btns = ''.join(f'<a class="btn {c}" href="{u}">{l}</a>' for l, u, c in links)
    return f'<section class="cta"><div class="wrap cta-in"><div><h2>{h}</h2><p>{p}</p></div><div class="cta-b">{btns}</div></div></section>'

def events_block(limit=0, kind=''):
    return (f'<div class="ev-list" data-events data-limit="{limit}" data-kind="{kind}" style="text-align:left">'
            f'<p class="ev-wait">Loading the calendar&hellip;</p></div>'
            f'<noscript><p class="center"><a class="tlink" href="{LUMA_URL}">See upcoming events on Luma</a></p></noscript>')

def field(name, label, typ='text', req=True, full=False, ac='', hint=''):
    r = ' required' if req else ''
    opt = '' if req else ' <small>(optional)</small>'
    a = f' autocomplete="{ac}"' if ac else ''
    h = f'<small class="hint">{hint}</small>' if hint else ''
    if typ == 'textarea':
        ctl = f'<textarea id="f-{name}" name="{name}" rows="4"{r}></textarea>'
    else:
        ctl = f'<input id="f-{name}" name="{name}" type="{typ}"{a}{r}>'
    return f'<div class="field{" full" if full else ""}"><label for="f-{name}">{label}{opt}</label>{ctl}{h}</div>'

def select(name, label, opts, full=False):
    o = ''.join(f'<option>{x}</option>' for x in opts)
    return f'<div class="field{" full" if full else ""}"><label for="f-{name}">{label}</label><select id="f-{name}" name="{name}">{o}</select></div>'

def form(kind, fields, button, done_h, done_p):
    return f'''<form class="send-form" data-form="{kind}" novalidate>
      <div class="fg fields">{fields}
        <div class="hp" aria-hidden="true"><label>Leave this empty<input name="company_site" tabindex="-1" autocomplete="off"></label></div>
      </div>
      <div class="actions"><button class="btn solid" type="submit">{button}</button><p class="fine">This goes to Jen at MTC and nowhere else.</p></div>
      <p class="form-err" role="alert">That didn&rsquo;t send. Please try again in a minute.</p>
      <div class="done" role="status"><b>{done_h}</b><span>{done_p}</span></div>
    </form>'''

# ---------------------------------------------------------------- journal posts
def load_posts():
    posts = []
    for f in sorted(os.listdir(os.path.join(SRC, 'posts'))):
        raw = open(os.path.join(SRC, 'posts', f)).read()
        meta, body = raw.split('\n---\n', 1)
        m = dict(l.split(': ', 1) for l in meta.strip().split('\n'))
        lines = [l for l in body.split('\n') if l.strip()]
        out, i = [], 0
        def clean(t):
            t = t.replace('Montclair Therapist Collective', 'Montclair Therapy Collective').replace(' :', ':')
            t = t.replace('—', ', ')
            return html.escape(t, quote=False)
        def is_item(l):
            return not l.startswith('#') and len(l) < 150 and not l.rstrip().endswith(('.', ':', '!', '”', '"')) or (len(l) < 90 and l.endswith('?') and not l.startswith('#'))
        while i < len(lines):
            l = lines[i]
            if l.startswith('#'):
                n = len(l) - len(l.lstrip('#'))
                t = re.sub(r'^#+\s+', '', l)
                mnum = re.match(r'^#(\d+)\s+', t)
                pre = f'<span class="n">{mnum.group(1)}</span>' if mnum else ''
                t = re.sub(r'^#\d+\s+', '', t)
                out.append(f'<h{n}>{pre}{clean(t)}</h{n}>'); i += 1; continue
            j = i
            while j < len(lines) and is_item(lines[j]): j += 1
            if j - i >= 3 or (j - i >= 1 and i > 0 and lines[i-1].rstrip().endswith(':') and j - i >= 2):
                out.append('<ul>' + ''.join(f'<li>{clean(x)}</li>' for x in lines[i:j]) + '</ul>'); i = j; continue
            out.append(f'<p>{clean(l)}</p>'); i += 1
        words = len(body.split())
        first = next(l for l in lines if not l.startswith('#') and len(l) > 80)
        d = datetime.date.fromisoformat(m['date'])
        posts.append({'slug': f[:-4], 'title': html.escape(m['title'], quote=False), 'date': d.strftime('%B %-d, %Y'),
                      'iso': m['date'], 'mins': max(2, round(words / 220)), 'html': '\n'.join(out),
                      'excerpt': html.escape(first[:170].rsplit(' ', 1)[0], quote=False) + '&hellip;'})
    return posts

POST_ART = {  # card treatment per post: (background, word shown on the card)
    '9-signs-its-time-to-see-a-therapist': ('var(--butter)', 'Nine signs'),
    'how-to-find-the-best-therapist-in-montclair-nj-for-you': ('var(--lilac)', 'A checklist'),
    'why-local-support-matters-when-youre-struggling': ('var(--mint)', 'Close to home'),
}
def post_card(p, R='{R}'):
    bg, word = POST_ART.get(p['slug'], ('var(--peach)', 'Journal'))
    return (f'<a class="post" href="{R}journal/{p["slug"]}/"><div class="cb" style="background:{bg}"><span>{word}</span></div>'
            f'<div class="pb"><span class="meta">{p["date"]} &middot; {p["mins"]} min read</span><h3>{p["title"]}</h3><span class="by">Montclair Therapy Collective</span></div></a>')

# ---------------------------------------------------------------- build
def build():
    if '--luma' in sys.argv or not os.path.exists(os.path.join(SRC, 'events.json')):
        luma_snapshot()
    keep = {'directory', 'og.jpg', '.git', 'functions', 'README.md'} if LAUNCH else {'directory', 'og.jpg'}
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f in keep: continue
        p = os.path.join(OUT, f)
        shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    shutil.copytree(os.path.join(SRC, 'site', 'assets'), os.path.join(OUT, 'assets'))
    css = open(os.path.join(SRC, 'base.css')).read() + '\n' + open(os.path.join(SRC, 'extra.css')).read()
    open(os.path.join(OUT, 'assets', 'site.css'), 'w').write(css)
    js = open(os.path.join(SRC, 'site.js')).read().replace('__PREVIEW__', 'true' if PREVIEW else 'false')
    open(os.path.join(OUT, 'assets', 'site.js'), 'w').write(js)
    shutil.copy(os.path.join(SRC, 'events.json'), os.path.join(OUT, 'assets', 'events.json'))
    posts = load_posts()
    import pages
    pages.make(sys.modules[__name__], posts)
    if LAUNCH:
        shutil.copy(os.path.join(SRC, 'site', 'og.jpg'), os.path.join(OUT, 'og.jpg'))
        if os.path.isdir(os.path.join(OUT, 'functions')): shutil.rmtree(os.path.join(OUT, 'functions'))
        shutil.copytree(os.path.join(SRC, 'launch', 'functions'), os.path.join(OUT, 'functions'))
        today = datetime.date.today().isoformat()
        urls = [p for p in PAGES if not p.endswith('.html')]
        sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
            f'  <url><loc>{SITE}/{u}</loc><lastmod>{today}</lastmod></url>\n' for u in urls) + '</urlset>\n'
        open(os.path.join(OUT, 'sitemap.xml'), 'w').write(sm)
        open(os.path.join(OUT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\nDisallow: /directory/\n\nSitemap: {SITE}/sitemap.xml\n')
        open(os.path.join(OUT, 'llms.txt'), 'w').write(LLMS)
        open(os.path.join(OUT, '_headers'), 'w').write('/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/assets/*\n  Cache-Control: public, max-age=604800\n')
    print('built', len(PAGES), 'pages:', ' '.join(p or '(home)' for p in PAGES))

LLMS = '''# Montclair Therapy Collective

> A community of psychotherapists and allied professionals in and around Montclair, New Jersey, founded in 2022 by Dr. Jennifer Joseph, PsyD, CGP. Networking nights, workshops (continuing education credits coming soon) and small groups, so the people clinicians refer to become people they know. A clinician directory is in the works.

Site: https://montclairtherapycollective.com
Contact: montclairtherapycollective@gmail.com
Location: 96 Park St, Montclair, NJ 07042

## Pages
- Home: https://montclairtherapycollective.com/
- Events (pulled from the MTC Luma calendar): https://montclairtherapycollective.com/events/
- Networking nights: https://montclairtherapycollective.com/networking-nights/
- Workshops: https://montclairtherapycollective.com/workshops/
- Small groups: https://montclairtherapycollective.com/small-groups/
- About Dr. Jennifer Joseph and MTC: https://montclairtherapycollective.com/about/
- Get listed in the coming directory: https://montclairtherapycollective.com/get-listed/
- Present a workshop: https://montclairtherapycollective.com/present/
- Contact: https://montclairtherapycollective.com/contact/

## Facts
- Who it is for: psychotherapists, psychologists, social workers, counselors and allied professionals practicing in or near Montclair, NJ.
- Events are listed and ticketed on Luma: https://luma.com/calendar/cal-mo9ZiCFFgd3Eo5t
- MTC does not provide therapy itself. People looking for a therapist can use the directory once it opens.
'''

if __name__ == '__main__':
    sys.path.insert(0, SRC)
    build()
