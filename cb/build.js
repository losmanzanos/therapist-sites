/* Static site generator for Cool Bird Counseling.
   Run: node build.js   →   writes index.html, about.html, services.html,
   documents.html, resources.html, contact.html next to /assets. */

const fs = require('fs');
const path = require('path');
const OUT = __dirname;

const BIRD = "M38.58 62.8C38.79 61.92 38.96 61.22 39.14 60.52C40.16 56.44 39.85 51.59 43.81 48.76C45.15 49.29 46.2 49.41 46.2 49.41C46.2 49.41 48.3 46.06 48.46 39.85C48.52 37.37 47.81 35.23 46.93 33.56C45.34 30.06 42.05 27.2 42.8 22.9C43.34 19.77 44.22 16.74 47.31 15.02C49.23 13.96 51.14 12.86 53.11 11.74C52.87 10.87 52.08 10.83 51.38 10.85C48.01 10.9 44.62 11.28 41.26 11.04C37.47 10.77 35.54 12.82 34.46 15.87C33.39 18.87 33.28 22.31 31.8 25.04C29.54 29.2 25.92 32.48 23.23 36.46C20.18 40.97 18.08 45.98 15.44 50.67C13.08 54.85 11.52 59.57 8.81 64.21H0C0 64.48 0 64.75 0 65.03H8.71C6.93 66.01 6.98 66.97 6.8 67.97C7.15 68.11 7.5 68.25 7.95 68.44C8.02 68.84 8.1 69.29 8.22 70C8.64 69.73 9.09 69.61 9.23 69.33C10.48 66.83 12.77 65.43 15.24 65.17C20.72 64.6 26.27 64.43 31.8 64.36C40.55 64.26 37.66 64.24 41.11 64.29C45.96 64.36 50.81 64.71 55.66 64.93C48.73 62.97 46.88 62.66 38.58 62.8H38.58ZM20.69 63.5H16.58C17.69 62.8 18.49 62.3 19.26 61.81C20.06 62.19 20.81 62.43 20.69 63.5ZM35.9 62.73C31.9 62.94 27.63 63.16 23.34 63.38C22.5 57.87 26.96 57.75 30.09 56.7C35.57 54.85 37.1 57.59 35.9 62.73Z";

/* The real wordmark lockups pulled from the original build.
   cbc-logo.svg is the dark version; cbc-logo-rev.svg is the reversed (white) one. */
const mark = (variant) =>
  `<img src="assets/cbc-logo${variant === 'light' ? '-rev' : ''}.svg" width="166" height="70"
        alt="Cool Bird Counseling logo: a peaceful bird on a branch with a soft green circle behind it">`;

const SITE = 'https://www.coolbirdcounseling.com';

/* Set GA_ID in the Cloudflare Pages build environment to switch analytics on.
   Absent = no script, no cookie banner needed. */
const GA_ID = process.env.GA_ID || '';
const analytics = GA_ID ? `
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  /* GA4 discards IP addresses on its own, so anonymize_ip is a no-op here and
     is left out. These two are not defaults and matter for a health practice:
     no Google Signals cross-device/demographic data, no ad personalization. */
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied',
                               ad_personalization: 'denied' });
  gtag('config', '${GA_ID}', { allow_google_signals: false, allow_ad_personalization_signals: false });
</script>` : '';

// /assets/* is cached for a year (see _headers), so the stylesheet URL carries a
// hash of its contents. Any CSS change gets a new URL and reaches returning visitors.
const CSS_V = require('crypto').createHash('md5')
  .update(fs.readFileSync(path.join(__dirname, 'assets/styles.css')))
  .digest('hex').slice(0, 8);

const NAV = [
  ['index.html',     'Home'],
  ['about.html',     'About'],
  ['services.html',  'Services'],
  ['documents.html', 'Documents'],
  ['resources.html', 'Resources'],
  ['blog.html',      'Blog'],
  ['contact.html',   'Contact'],
];

const FOOTER_EXTRA = [
  ['service-addiction-counseling.html', 'Addiction Counseling'],
  ['service-grief-counseling.html',    'Grief Counseling'],
  ['service-pet-loss-grief.html',      'Pet Loss'],
  ['counseling-colorado-springs.html', 'Colorado Springs Office'],
  ['online-therapy-colorado.html',     'Online Therapy'],
  ['faq.html',           'FAQ'],
  ['safety-plan.html',   'Safety Plan'],
  ['privacy-policy.html','Privacy Policy'],
  ['terms.html',         'Terms'],
];

/* ---- JSON-LD ---------------------------------------------------------- */

const ORG = {
  '@type': 'MedicalBusiness',
  '@id': SITE + '/#practice',
  name: 'Cool Bird Counseling LLC',
  url: SITE,
  email: 'kelly@coolbirdcounseling.com',
  telephone: '+1-303-351-1068',
  priceRange: '$100-$150',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '815 S 25th St, Suite E',
    addressLocality: 'Colorado Springs',
    addressRegion: 'CO',
    postalCode: '80904',
    addressCountry: 'US'
  },
  areaServed: [
    { '@type': 'City', name: 'Colorado Springs' },
    { '@type': 'State', name: 'Colorado' }
  ],
  availableService: ['Addiction counseling', 'Mental health therapy', 'Grief counseling',
                     'Substance use assessment', 'Clinical supervision'],
  knowsAbout: ['Addiction counseling', 'Substance use', 'Grief and bereavement', 'Depression',
               'Anxiety', 'Trauma', 'Anger', 'Codependency', 'Clinical supervision'],
  image: SITE + '/assets/og-card.jpg',
  logo: SITE + '/assets/icon-512.png',
  founder: { '@id': SITE + '/#kelly' },
};
const LICENSE = (name) => ({
  '@type': 'EducationalOccupationalCredential', credentialCategory: 'license', name,
  recognizedBy: { '@type': 'GovernmentOrganization', name: 'Colorado Department of Regulatory Agencies' },
});
const PERSON = {
  '@type': 'Person',
  '@id': SITE + '/#kelly',
  name: 'Kelly R. Faus',
  honorificSuffix: 'MA, LPC, LAC',
  jobTitle: 'Licensed Professional Counselor, Licensed Addiction Counselor',
  email: 'kelly@coolbirdcounseling.com',
  telephone: '+1-303-351-1068',
  worksFor: { '@id': SITE + '/#practice' },
  url: SITE + '/about',
  image: SITE + '/assets/kelly-faus.webp',
  alumniOf: ['Adams State University', 'University of Northern Colorado'],
  hasCredential: [LICENSE('Licensed Professional Counselor (LPC), Colorado'),
                  LICENSE('Licensed Addiction Counselor (LAC), Colorado')],
  knowsAbout: ORG.knowsAbout,
};

/* Breadcrumbs follow the site's real structure: service and focus pages sit
   under Services, posts under Blog, everything else directly under Home. */
const SERVICES_CHILD = /^service-/;
const crumbsFor = (file, name) => {
  if (file === 'index.html' || file === '404.html') return null;
  const clean = (f) => SITE + '/' + f.replace(/\.html$/, '');
  const trail = [['Home', SITE + '/']];
  if (SERVICES_CHILD.test(file)) trail.push(['Services', clean('services.html')]);
  if (/^blog-/.test(file)) trail.push(['Blog', clean('blog.html')]);
  trail.push([name, clean(file)]);
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })),
  };
};
const ld = (extra, file, name) => JSON.stringify({ '@context': 'https://schema.org',
  '@graph': [ORG, PERSON].concat(extra || [], crumbsFor(file, name) || []) });




const logo = (variant) => `<a class="logo" href="index.html">${mark(variant)}</a>`;

// Service pages and posts sit under a menu item without being it, so the
// menu marks their parent as the current section.
const section = (file) =>
  file.startsWith('service-') || file === 'online-therapy-colorado.html' ? 'services.html'
  : file.startsWith('blog-') ? 'blog.html'
  : file;

const header = (current) => `<header class="site-header">
  <div class="wrap site-header__inner">
    ${logo('dark')}
    <input class="nav-toggle" type="checkbox" id="nav-toggle" aria-label="Toggle navigation">
    <label class="nav-toggle__btn" for="nav-toggle" aria-label="Toggle navigation">
      <svg width="26" height="18" viewBox="0 0 26 18" fill="none" aria-hidden="true">
        <path d="M0 1h26M0 9h26M0 17h26" stroke="currentColor" stroke-width="1.6"/>
      </svg>
    </label>
    <nav class="nav" aria-label="Main">
      <ul>
        ${NAV.map(([href, label]) =>
          `<li><a href="${href}"${href === current ? ' aria-current="page"' : href === section(current) ? ' aria-current="true"' : ''}>${label}</a></li>`
        ).join('\n        ')}
      </ul>
    </nav>
  </div>
</header>`;

const footer = `<div class="photostrip photostrip--valley" role="img" aria-label="A green alpine valley in the Colorado Rockies"></div>
<footer class="site-footer">
  <div class="wrap">
    ${logo('light')}
    <nav aria-label="Footer">
      <ul>
        ${NAV.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('\n        ')}
      </ul>
    </nav>
    <nav aria-label="More">
      <ul style="margin-bottom:1.5rem;font-size:.875rem;opacity:.85">
        ${FOOTER_EXTRA.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('\n        ')}
      </ul>
    </nav>
    <p class="site-footer__meta">&copy; ${new Date().getFullYear()} Cool Bird Counseling LLC &middot; In-person counseling in Colorado Springs or telehealth throughout Colorado &middot; Website by <a href="https://therapistweb.design/" rel="noopener">Therapist Web Design</a></p>
    <p class="site-footer__crisis">
      In crisis? Call or text <a href="tel:988">988</a> for the Suicide &amp; Crisis Lifeline, answered
      24/7 in Colorado. If you are in immediate danger, call <a href="tel:911">911</a>.
      This website is not a crisis service and messages are not monitored around the clock.
    </p>
  </div>
</footer>`;

const bannerHtml = (cls, alt) => cls
  ? `<div class="banner banner--${cls}" role="img" aria-label="${alt || ''}"></div>\n`
  : '';

const page = ({ file, title, description, body, schema, banner, bannerAlt, noindex, crumb }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:type" content="${/^blog-/.test(file) ? 'article' : 'website'}">
<meta property="og:url" content="${SITE}/${file === 'index.html' ? '' : file.replace(/\.html$/, '')}">
<meta property="og:site_name" content="Cool Bird Counseling">
<meta property="og:locale" content="en_US">
<meta property="og:image" content="${SITE}/assets/og-card.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="Cool Bird Counseling: addiction and mental health counseling in Colorado Springs, telehealth throughout Colorado">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${SITE}/assets/og-card.jpg">
<meta name="twitter:image:alt" content="Cool Bird Counseling: in-person counseling in Colorado Springs, telehealth counseling throughout Colorado">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}">
<meta name="geo.region" content="US-CO">
<meta name="geo.placename" content="Colorado Springs, Colorado">
<meta name="author" content="Kelly R. Faus, MA, LPC, LAC">
<meta name="theme-color" content="#2f4038">
<meta name="google-site-verification" content="e0PbEK3eZvhM5MflUVbOVHoLOXsXFi4VtLkGXnzVK2E">
${noindex ? '' : `<link rel="canonical" href="${SITE}/${file === 'index.html' ? '' : file.replace(/\.html$/, '')}">`}
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<script type="application/ld+json">${ld(schema, file, crumb || title.split('|')[0].trim())}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Brygada+1918:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600;1,700&family=Outfit:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/styles.css?v=${CSS_V}">${analytics}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${header(file)}
<main id="main">
${banner ? body.replace('</section>', '</section>\n\n  ' + bannerHtml(banner, bannerAlt)) : body}
</main>
${footer}
<script>
(function () {
  var f = document.getElementById('contactForm');
  if (!f) return;
  var btn = f.querySelector('button[type=submit]');
  var status = f.querySelector('.form__status');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'form__status';
    status.textContent = '';
    if (!f.name.value.trim() || !f.email.value.trim() || !f.message.value.trim()) {
      status.className = 'form__status is-error';
      status.textContent = 'Please add your name, email, and a short message.';
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Sending…';
    fetch(f.action, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(f)))
    })
      .then(function (r) { return r.json().catch(function () { return { ok: r.ok }; }); })
      .then(function (d) {
        if (d && d.ok) {
          f.querySelector('.form__row').style.display = 'none';
          f.phone.style.display = 'none';
          f.message.style.display = 'none';
          f.querySelector('.hp').style.display = 'none';
          btn.style.display = 'none';
          status.className = 'form__status is-ok';
          status.textContent = 'Thank you. Your message is on its way. I reply within one business day.';
        } else {
          throw new Error((d && d.error) || 'send failed');
        }
      })
      .catch(function (err) {
        btn.disabled = false;
        btn.textContent = btn.getAttribute('data-label') || 'Send';
        status.className = 'form__status is-error';
        status.textContent = (err && err.message && err.message !== 'send failed')
          ? err.message
          : 'Something went wrong. Please email kelly@coolbirdcounseling.com directly.';
      });
  });
})();
</script>
</body>
</html>
`;

/* ---------- reusable blocks -------------------------------------------- */

const contactForm = (heading, blurb) => `
  <section class="section" id="contact-form">
    <div class="wrap center">
      <h2>${heading}</h2>
      <p class="narrow">${blurb}</p>
      <form class="form" id="contactForm" style="margin-top:2.5rem" method="post" action="/api/contact" novalidate>
        <div class="form__row">
          <label class="sr-only" for="cf-name">Name</label>
          <input id="cf-name" type="text" name="name" placeholder="Name" autocomplete="name" required>
          <label class="sr-only" for="cf-email">Email address</label>
          <input id="cf-email" type="email" name="email" placeholder="Email Address" autocomplete="email" required>
        </div>
        <label class="sr-only" for="cf-phone">Phone number (optional)</label>
        <input id="cf-phone" type="tel" name="phone" placeholder="Phone (optional)" autocomplete="tel">
        <label class="sr-only" for="cf-message">Message</label>
        <textarea id="cf-message" name="message" placeholder="What brings you here? A sentence or two is plenty." required></textarea>
        <div class="hp" aria-hidden="true">
          <label>Company<input type="text" name="company" tabindex="-1" autocomplete="off"></label>
        </div>
        <button class="btn btn--terracotta" type="submit" data-label="Send">Send</button>
        <p class="form__status" role="status" aria-live="polite"></p>
        <p class="form__note">
          Your privacy and safety are my top concerns. Your information will never be shared or sold.
          Please don't include sensitive clinical details in this form; we'll cover those securely
          once we connect.
        </p>
      </form>
    </div>
  </section>`;

const FOCUS = [
  ['service-addiction-counseling.html', 'Addiction &amp; substance use', 'Harm reduction or abstinence, with a Licensed Addiction Counselor.'],
  ['service-alcohol-counseling.html', 'Alcohol', 'For drinking that has crept up, whether you want to cut back or quit.'],
  ['service-grief-counseling.html', 'Grief', 'After a death, including loss to overdose or suicide.'],
  ['service-pet-loss-grief.html', 'Pet loss', 'For the dog, cat, or horse who was part of every day.'],
  ['service-anxiety-counseling.html', 'Anxiety', 'Worry, panic, and a nervous system stuck in alarm.'],
  ['service-depression-counseling.html', 'Depression', 'Low mood, flatness, and burnout.'],
  ['service-trauma-counseling.html', 'Trauma', 'At your pace, including trauma tied to substance use.'],
  ['service-anger-counseling.html', 'Anger', 'A short fuse and what sits underneath it.'],
  ['service-codependency-family-counseling.html', 'Codependency &amp; families', 'Support for people who love someone who drinks or uses.'],
  ['service-teen-counseling.html', 'Older teens', 'Ages 15 and up, when they want to talk to someone.'],
];
const focusGrid = (heading, blurb) => `
  <section class="section section--tint">
    <div class="wrap">
      <div class="center">
        <p class="eyebrow">What people come in for</p>
        <h2>${heading}</h2>
        <p class="narrow">${blurb}</p>
      </div>
      <div class="focus-grid">
        ${FOCUS.map(([h, n, t]) => `<a class="focus-card" href="${h}"><strong>${n}</strong><span>${t}</span></a>`).join('\n        ')}
      </div>
    </div>
  </section>`;

/* ---------- pages -------------------------------------------------------- */

const pages = [];

/* ============================== HOME ==================================== */
pages.push({
  file: 'index.html',
  title: 'Addiction & Mental Health Counseling in Colorado | Cool Bird',
  description: 'Confidential addiction counseling, grief support, and mental health therapy for adults in Colorado Springs or telehealth across Colorado with Kelly Faus, MA, LPC, LAC.',
  body: `
  <section class="hero">
    <div class="wrap hero__inner">
      <h1>Let&rsquo;s talk about it.</h1>
      <p>
        Cool Bird Counseling is a quiet retreat to help you overcome adversity and find meaning.
        I offer counseling and assessment for addiction and mental health in person in Colorado Springs or across Colorado
        by secure video wherever you are. The first step is the hardest; luckily, help is
        always just a click away whenever you&rsquo;re ready.
      </p>
      <a class="btn btn--solid" href="contact.html">Get Started</a>
    </div>
  </section>


  <section class="section section--tint" style="padding-top:clamp(2rem,4vw,3rem)">
    <div class="wrap center">
      <p class="eyebrow">Same-week openings available</p>
      <div class="grid grid--3" style="margin-top:1.5rem">
        <div><h3>Licensed statewide</h3><p>LPC and LAC in Colorado, seeing clients from Denver to the Western Slope, or in-person in Colorado Springs.</p></div>
        <div><h3>Private and secure</h3><p>Virtual sessions run on Zoom for Healthcare. No commute, no waiting room.</p></div>
        <div><h3>Insurance or private pay</h3><p>Straightforward private pay, or reach out and I&rsquo;ll tell you where network participation stands.</p></div>
      </div>
    </div>
  </section>

  <section class="section section--shadow">
    <div class="wrap narrow">
      <div class="framed">
        <p class="eyebrow">Meet your counselor</p>
        <h2>Kelly Faus</h2>
        <p style="font-style:italic;margin-bottom:1.5rem">MA &middot; Licensed Professional Counselor &middot; Licensed Addiction Counselor</p>
        <p>
          I&rsquo;m an addiction and mental health counselor working mostly with adults
          across Colorado. Much of my work is with people dealing with
          <a href="service-addiction-counseling.html">substance use</a>, <a href="service-grief-counseling.html">grief</a>, depression,
          anxiety, trauma, anger, and codependency, often several of those at once, because
          that&rsquo;s how life tends to arrive.
        </p>
        <p>
          I trained at Adams State University and the University of Northern Colorado.
        </p>
        <p style="margin-top:1.5rem"><a href="about.html">More about my background and approach &rarr;</a></p>
      </div>
      <div class="portrait">
        <img src="assets/kelly-faus.webp" width="900" height="900" alt="Kelly Faus, MA, LPC, LAC">
      </div>
    </div>
  </section>

  <section class="section section--topo">
    <div class="wrap center">
      <h2>Services</h2>
      <p class="narrow">Sessions are conducted in-person in Colorado Springs or virtually via Zoom for Healthcare.</p>
      <div class="grid grid--3" style="margin-top:3rem;text-align:left">
        <article class="framed service">
          <h3>Individual Psychotherapy</h3>
          <div class="price">$100</div>
          <p class="meta">45&ndash;60 minute session</p>
          <p class="desc">One-to-one work on substance use, grief, depression, anxiety, trauma, anger, and the patterns underneath them.</p>
          <a class="btn btn--outline" href="service-individual-psychotherapy.html">Learn more</a>
        </article>
        <article class="framed service">
          <h3>Assessment</h3>
          <div class="price">$150</div>
          <p class="meta">60&ndash;90 minute session</p>
          <p class="desc">Substance use and mental health assessment, with written findings and clear recommendations for next steps.</p>
          <a class="btn btn--outline" href="service-assessment.html">Learn more</a>
        </article>
       
        <article class="framed service">
          <h3>Clinical Supervision</h3>
          <div class="price" style="font-size:clamp(1.5rem,2.6vw,1.875rem);font-style:italic">Rate on request</div>
          <p class="meta">Individual or group</p>
          <p class="desc">Supervision for graduate interns, pre-licensed professionals, and peer recovery coaches, including CAC Core Curriculum credit.</p>
          <a class="btn btn--outline" href="service-clinical-supervision.html">Learn more</a>
        </article>
      </div>
      <p style="margin-top:2.5rem"><a href="services.html">See full service details, rates, and insurance &rarr;</a></p>
    </div>
  </section>
${focusGrid('Help with what you&rsquo;re facing', 'Every one of these is individual counseling at the same rate, <a href="counseling-colorado-springs.html">in person in Colorado Springs</a> or <a href="online-therapy-colorado.html">online anywhere in Colorado</a>.')}


  <section class="section section--photo">
    <div class="wrap center">
      <p class="statement">
        &ldquo;Our emotional states are temporary, and they will pass.&rdquo;
      </p>
      <p style="margin-top:1.75rem;font-family:var(--sans);font-size:.8125rem;letter-spacing:.14em;text-transform:uppercase;opacity:.7">
        Serving Colorado Springs, and all of Colorado by telehealth
      </p>
    </div>
  </section>


  <section class="section section--alpine">
    <div class="wrap narrow">
      <div class="center">
        <p class="eyebrow">Common questions</p>
        <h2>Before you reach out</h2>
      </div>
      <div style="margin-top:2.5rem">
        <details class="qa"><summary>Do you take insurance?</summary>
          <p>Network participation changes from time to time, so the honest answer is: ask me. Many people choose private pay because it allows for flexibility and confidentiality, free from restrictions, diagnoses, or other information on record with an insurance company.</p></details>
        <details class="qa"><summary>Do I have to want to quit to work with you?</summary>
          <p>No. Abstinence is one good goal among several. If harm reduction is where you are, that is where we start. I am not going to hand you a verdict on your use before we have even talked about it.</p></details>
        <details class="qa"><summary>Are sessions in person or online?</summary>
          <p>Sessions are conducted in-person in Colorado Springs or virtually via Zoom for Healthcare. Virtual sessions have no commute and no waiting room, anywhere in Colorado from Denver to the Western Slope. <a href="online-therapy-colorado.html">How online sessions work</a>.</p></details>
        <details class="qa"><summary>What happens in a first session?</summary>
          <p>Mostly history and orientation: what brought you here, what you have already tried, what you want to be different, and how we will know it is working. You do not need to prepare anything.</p></details>
        <details class="qa"><summary>How much does it cost?</summary>
          <p>Individual psychotherapy is $100 for a 45&ndash;60 minute session. A substance use and mental health assessment is $150 for a 60&ndash;90 minute session. Clinical supervision is quoted on request.</p></details>
      </div>
      <p class="center" style="margin-top:2.5rem"><a href="faq.html">Read all the questions &rarr;</a></p>
    </div>
  </section>

${contactForm('Start with a conversation', 'Tell me a little about what you&rsquo;re looking for and I&rsquo;ll reply within one business day.')}
`,
});

/* ============================== ABOUT =================================== */
pages.push({
  file: 'about.html', crumb: 'About',
  title: 'About Kelly Faus, MA, LPC, LAC | Cool Bird Counseling',
  description: 'Kelly Faus is a Licensed Professional Counselor and Licensed Addiction Counselor in Colorado, trained at Adams State and the University of Northern Colorado.',
  body: `
  <section class="page-head wrap">
    <p class="eyebrow">About</p>
    <h1>A quiet retreat to help overcome adversity and find meaning.</h1>
    <p class="lede">Counseling that starts where you actually are, not where a treatment manual says you should be.</p>
  </section>

  <div class="photostrip photostrip--basin" role="img" aria-label="A broad Colorado valley opening between ranges"></div>

  <section class="wrap narrow" style="padding-bottom:clamp(1rem,3vw,2rem)">
    <div class="portrait" style="margin-top:clamp(3rem,6vw,5rem)">
      <img src="assets/kelly-faus.webp" width="900" height="900" alt="Kelly Faus, MA, LPC, LAC">
    </div>
  </section>

  <section class="section">
    <div class="wrap narrow stack">
      <h2>Kelly Faus, MA, LPC, LAC</h2>
      <p class="lede">
        I&rsquo;m an addiction and mental health counselor licensed in Colorado as both a
        Licensed Professional Counselor (LPC) and a Licensed Addiction Counselor (LAC). I work mostly with adults, and with some older teens, on substance use, grief, depression,
        anxiety, trauma, anger, and codependency.
      </p>
      <p>
        People usually find me at a hard moment like a relapse, a loss, a relationship coming apart,
        or the slow realization that the way they&rsquo;ve been coping has stopped working. My job
        isn&rsquo;t to hand you a verdict on that. It&rsquo;s to help you look at it clearly, with
        someone in the room who isn&rsquo;t going to flinch.
      </p>
      <p>
        I hold a master&rsquo;s degree in Clinical Mental Health Counseling and studied at Adams State
        University and the University of Northern Colorado.
      </p>

      <h3 style="margin-top:2.5rem">How I work</h3>
      <ul class="ticks">
        <li><strong>Non-judgmental about substance use.</strong> Abstinence is one good goal among several. If harm reduction is where you are, we start there.</li>
        <li><strong>Practical, not just insight-driven.</strong> You should leave sessions with something you can actually use before the next one.</li>
        <li><strong>Whole-picture.</strong> Addiction, grief, and mental health rarely show up separately, so I don&rsquo;t treat them separately.</li>
        <li><strong>Collaborative.</strong> You set the goals. I bring the training, the structure, and the honest feedback.</li>
      </ul>

      <h3 style="margin-top:2.5rem">Who I work with</h3>
      <ul class="ticks">
        <li>Adults, and older teens (15 and up), dealing with <a href="service-addiction-counseling.html">alcohol or drug use</a></li>
        <li>People in early recovery, and people who aren&rsquo;t sure recovery is the word yet</li>
        <li><a href="service-grief-counseling.html">Grief and bereavement</a>, including loss to overdose or suicide, and the <a href="service-pet-loss-grief.html">loss of a pet</a></li>
        <li>Depression, anxiety, trauma, anger, and codependency</li>
        <li>Graduate interns and pre-licensed clinicians seeking supervision</li>
      </ul>

      <h3 style="margin-top:2.5rem">Credentials</h3>
      <ul class="ticks">
        <li>MA, Clinical Mental Health Counseling</li>
        <li>Licensed Professional Counselor (LPC), Colorado</li>
        <li>Licensed Addiction Counselor (LAC), Colorado</li>
        <li>Gottman Method training</li>
        <li>Financial Therapy training</li>
        <li>Crisis Intervention training</li>
      </ul>
      <p class="callout" style="margin-top:2rem">
        <strong>Verify a license.</strong> Colorado license numbers can be looked up through the
        Department of Regulatory Agencies at
        <a href="https://apps.colorado.gov/dora/licensing/Lookup/LicenseLookup.aspx">DORA License Lookup</a>.
      </p>
    </div>
  </section>


  <section class="section" id="contact-form">
    <div class="wrap center">
      <h2>Ready when you are</h2>
      <p class="narrow">Reach out for a confidential consultation. There&rsquo;s no cost and no obligation to book.</p>
      <form class="form" id="contactForm" style="margin-top:2.5rem" method="post" action="/api/contact" novalidate>
        <div class="form__row">
          <label class="sr-only" for="cf-name">Name</label>
          <input id="cf-name" type="text" name="name" placeholder="Name" autocomplete="name" required>
          <label class="sr-only" for="cf-email">Email address</label>
          <input id="cf-email" type="email" name="email" placeholder="Email Address" autocomplete="email" required>
        </div>
        <label class="sr-only" for="cf-phone">Phone number (optional)</label>
        <input id="cf-phone" type="tel" name="phone" placeholder="Phone (optional)" autocomplete="tel">
        <label class="sr-only" for="cf-message">Message</label>
        <textarea id="cf-message" name="message" placeholder="What brings you here? A sentence or two is plenty." required></textarea>
        <div class="hp" aria-hidden="true">
          <label>Company<input type="text" name="company" tabindex="-1" autocomplete="off"></label>
        </div>
        <button class="btn btn--terracotta" type="submit" data-label="Send">Send</button>
        <p class="form__status" role="status" aria-live="polite"></p>
        <p class="form__note">
          Your privacy and safety are my top concerns. Your information will never be shared or sold.
          Please don't include sensitive clinical details in this form; we'll cover those securely
          once we connect.
        </p>
      </form>
    </div>
  </section>


`,
});

/* ============================= SERVICES ================================= */
pages.push({
  file: 'services.html', crumb: 'Services',
  title: 'Services & Rates | Cool Bird Counseling, Colorado',
  description: 'Individual psychotherapy, substance use and mental health assessment, and clinical supervision. In-person in Colorado Springs or telehealth across Colorado. Insurance and private pay options.',
  body: `
  <section class="page-head wrap">
    <p class="eyebrow">Services</p>
    <h1>Care that fits the shape of your week.</h1>
    <p class="lede">Sessions are conducted in-person in Colorado Springs or virtually via Zoom for Healthcare, so you can meet from home, from the office, or from a parked car between obligations.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap">
      <div class="grid grid--3">

        <article class="framed service">
          <h3>Individual Psychotherapy</h3>
          <div class="price">$100</div>
          <p class="meta">45&ndash;60 minute session</p>
          <p class="desc">
            Ongoing one-to-one counseling for substance use, grief, depression, anxiety, trauma,
            anger, and codependency. Most people start weekly and taper as things steady out.
            Sessions are conversational, structured enough to make progress, and paced to what
            you can carry.
          </p>
          <a class="btn btn--outline" href="service-individual-psychotherapy.html">Learn more</a>
        </article>

        <article class="framed service">
          <h3>Substance Use &amp; Mental Health Assessment</h3>
          <div class="price">$150</div>
          <p class="meta">60&ndash;90 minute session</p>
          <p class="desc">
            A thorough evaluation of substance use and mental health, resulting in written findings
            and clear level-of-care recommendations. Commonly requested by courts, employers,
            probation, treatment programs, and licensing boards, and just as often by people
            who simply want a straight answer about where they stand.
          </p>
          <a class="btn btn--outline" href="service-assessment.html">Learn more</a>
        </article>
       

        <article class="framed service">
          <h3>Clinical Supervision</h3>
          <div class="price" style="font-size:clamp(1.5rem,2.6vw,1.875rem);font-style:italic">Rate on request</div>
          <p class="meta">Individual or group</p>
          <p class="desc">
            Supervision for graduate interns, pre-licensed professionals, and peer recovery coaches.
            If you&rsquo;re pursuing addiction counselor certification in Colorado, ask about
            CAC Core Curriculum credit. I can often cover required hours as part of supervision.
          </p>
          <a class="btn btn--outline" href="service-clinical-supervision.html">Learn more</a>
        </article>

      </div>
    </div>
  </section>
${focusGrid('Areas I work in', 'Individual sessions are $100, <a href="counseling-colorado-springs.html">in person in Colorado Springs</a> or <a href="online-therapy-colorado.html">online anywhere in Colorado</a>.')}

  <section class="section section--tint">
    <div class="wrap narrow stack">
      <h2>Insurance &amp; payment</h2>
      <p>
        <strong>Private pay.</strong> Paying directly allows for flexibility and confidentiality, free
        from restrictions, diagnoses, or other information on record with an insurance company. Nothing
        about your care is reported to a third party.
      </p>
      <p>
        <strong>Commercial insurance.</strong> Network participation changes from time to time, so
        reach out and I&rsquo;ll tell you exactly where things stand and what your cost would be before
        we book anything.
      </p>
      <p class="callout">
        <strong>Good Faith Estimate.</strong> Under the No Surprises Act, clients who are uninsured or
        not using insurance have the right to a written estimate of expected costs before care begins.
        Ask and one will be provided.
      </p>
    </div>
  </section>

  <section class="section">
    <div class="wrap narrow stack">
      <h2>What to expect</h2>
      <ul class="ticks">
        <li><strong>Reach out.</strong> Use the contact form, email, or call. I reply within one business day.</li>
        <li><strong>Free consultation.</strong> A short call to hear what&rsquo;s going on and decide together whether I&rsquo;m the right fit. If I&rsquo;m not, I&rsquo;ll point you somewhere better.</li>
        <li><strong>Paperwork.</strong> Intake forms and consents arrive by secure link before session one.</li>
        <li><strong>First session.</strong> Mostly history and orientation: what brought you here, what you want to be different, and how we&rsquo;ll know it&rsquo;s working.</li>
        <li><strong>Ongoing.</strong> Weekly to start for most people, adjusted as you go.</li>
      </ul>
      <p style="margin-top:2rem">
        <strong>Cancellations.</strong> Please give 24 hours&rsquo; notice for changes; late cancellations
        and no-shows may be billed at the full session rate.
      </p>
    </div>
  </section>

${contactForm('Book a consultation', 'Same-week openings are available. Tell me what you&rsquo;re looking for and we&rsquo;ll find a time.')}
`,
});

/* ============================ DOCUMENTS ================================= */
pages.push({
  file: 'documents.html',
  title: 'Client Documents & Forms | Cool Bird Counseling',
  description: 'HIPAA Notice of Privacy Practices, release of information form, and Good Faith Estimate information for Cool Bird Counseling clients in Colorado.',
  body: `
  <section class="page-head wrap">
    <p class="eyebrow">Documents</p>
    <h1>Paperwork, handled before we meet.</h1>
    <p class="lede">A few documents you can read on your own time. The rest of your paperwork comes to you directly, so nothing sensitive sits on a public page.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap narrow">
      <div class="framed">
        <h2 style="font-size:1.375rem">Client documents</h2>        <p style="font-size:.9375rem;margin-bottom:2rem">
          These are the documents available to download directly. Everything else in your client
          paperwork is delivered to you privately rather than posted publicly.
        </p>

        <div class="doc-row">
          <div class="doc-row__text">
            <strong>Notice of Privacy Practices (HIPAA)</strong>
            <span>How your protected health information is used, stored, and safeguarded, and your rights regarding it.</span>
          </div>
          <a class="tag" href="assets/cool-bird-hipaa-notice.pdf" target="_blank" rel="noopener">Download PDF</a>
        </div>

        <div class="doc-row">
          <div class="doc-row__text">
            <strong>Authorization to Release Information</strong>
            <span>Use this to authorize communication with a physician, attorney, treatment program, or family member.</span>
          </div>
          <a class="tag" href="assets/cool-bird-roi.pdf" target="_blank" rel="noopener">Download PDF</a>
        </div>

        <div class="doc-row" style="border-bottom:0">
          <div class="doc-row__text">
            <strong>Safety Plan</strong>
            <span>An interactive tool for building a personal safety plan you can print or save.</span>
          </div>
          <a class="tag" href="safety-plan.html">Open generator</a>
        </div>

      </div>

      <p class="callout" style="margin-top:2.5rem">
        <strong>Good Faith Estimate.</strong> Under the No Surprises Act, clients who are uninsured or
        not using insurance have the right to a written estimate of expected costs before care begins.
        A Good Faith Estimate is provided to qualifying clients, and to anyone else on request.
        Just ask.
      </p>
      <p class="callout" style="margin-top:1.25rem">
        <strong>Intake paperwork.</strong> Your intake forms, informed consent, telehealth consent, and
        practice policies are sent to you directly before the first session rather than hosted here.
      </p>
    </div>
  </section>

${contactForm('Questions about the paperwork?', 'Ask before you sign. That&rsquo;s what it&rsquo;s there for.')}
`,
});

/* ============================ RESOURCES ================================= */
pages.push({
  file: 'resources.html',
  title: 'Colorado Crisis & Recovery Resources | Cool Bird',
  description: 'Crisis lines, recovery meetings, a license lookup, and grief and family support for Coloradans dealing with addiction, loss, and mental health.',
  body: `
  <section class="page-head wrap">
    <p class="eyebrow">Resources</p>
    <h1>Help that doesn&rsquo;t wait for an appointment.</h1>
    <p class="lede">A short, vetted list: crisis support, recovery meetings, and the practical things people ask me about most.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap narrow">
      <div class="callout" style="margin-bottom:3rem">
        <strong>If you are in danger right now, call 911.</strong> For urgent emotional support any hour
        of the day, call or text <a href="tel:988">988</a> for the Suicide &amp; Crisis Lifeline,
        answered in Colorado, in English and Spanish.
      </div>

      <h2>Crisis support</h2>
      <ul class="resource-list">
        <li>
          <strong>988 Suicide &amp; Crisis Lifeline: call or text 988</strong>
          <span>24/7 support for suicidal thoughts, substance use crises, and emotional distress. Chat at <a href="https://988lifeline.org/chat/">988lifeline.org/chat</a>.</span>
        </li>
        <li>
          <strong>Colorado walk-in crisis centers</strong>
          <span>In-person crisis care across the state, no appointment needed. Locations at <a href="https://www.988colorado.com/walk-in-centers">988colorado.com/walk-in-centers</a>.</span>
        </li>
        <li>
          <strong>SAMHSA National Helpline: 1-800-662-4357</strong>
          <span>Free, confidential, 24/7 treatment referral and information for substance use and mental health.</span>
        </li>
        <li>
          <strong>Colorado Crisis Text Line: text TALK to 38255</strong>
          <span>Text-based support with a trained crisis counselor.</span>
        </li>
      </ul>

      <h2 style="margin-top:3.5rem">Recovery &amp; peer support</h2>
      <ul class="resource-list">
        <li>
          <strong>Alcoholics Anonymous (Colorado)</strong>
          <span>Meeting finder and local intergroups at <a href="https://www.aa.org/find-aa">aa.org/find-aa</a>.</span>
        </li>
        <li>
          <strong>Narcotics Anonymous (Colorado Region)</strong>
          <span>Meeting schedules statewide at <a href="https://www.na.org/meetingsearch/">na.org</a>.</span>
        </li>
        <li>
          <strong>SMART Recovery</strong>
          <span>Secular, science-based mutual aid meetings, in person and online, at <a href="https://smartrecovery.org/">smartrecovery.org</a>.</span>
        </li>
        <li>
          <strong>Al-Anon &amp; Nar-Anon</strong>
          <span>Support for family members and friends of people with substance use disorders.</span>
        </li>
      </ul>

      <h2 style="margin-top:3.5rem">Coverage &amp; access</h2>
      <ul class="resource-list">
        <li>
          <strong>DORA License Lookup</strong>
          <span>Verify any Colorado counselor&rsquo;s license at <a href="https://apps.colorado.gov/dora/licensing/Lookup/LicenseLookup.aspx">apps.colorado.gov</a>.</span>
        </li>
      </ul>

      <h2 style="margin-top:3.5rem">Learning more</h2>
      <ul class="resource-list">
        <li>
          <strong>NAMI Colorado</strong>
          <span>Free education, support groups, and advocacy for individuals and families at <a href="https://namicolorado.org/">namicolorado.org</a>.</span>
        </li>
        <li>
          <strong>Judi&rsquo;s House</strong>
          <span>Grief support for Colorado children and families, particularly after sudden loss.</span>
        </li>
      </ul>

      <p class="form__note" style="margin-top:3rem">
        These organizations are independent of Cool Bird Counseling. Listing them isn&rsquo;t an
        endorsement of any particular course of treatment. It&rsquo;s a starting point.
      </p>
    </div>
  </section>

${contactForm('Want help sorting through the options?', 'Sometimes the hardest part is knowing which door to knock on. Ask and I&rsquo;ll point you in a direction.')}
`,
});

/* ============================= CONTACT ================================== */
pages.push({
  file: 'contact.html',
  title: 'Contact | Cool Bird Counseling, Colorado',
  description: 'Request a confidential consultation with Kelly Faus, MA, LPC, LAC. In-person counseling in Colorado Springs or telehealth counseling across Colorado. Same-week openings available.',
  body: `
  <section class="page-head wrap">
    <p class="eyebrow">Contact</p>
    <h1>The first step is the hardest.</h1>
    <p class="lede">Send a note and I&rsquo;ll reply within one business day. Consultations are free, confidential, and carry no obligation to book.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap">
      <div class="grid grid--3">
        <div class="framed stack">
          <h3>Reach me directly</h3>
          <p>
            <strong>Email</strong><br>
            <a href="mailto:kelly@coolbirdcounseling.com">kelly@coolbirdcounseling.com</a>
          </p>
          <p>
            <strong>Phone</strong><br>
            <a href="tel:+13033511068">(303) 351-1068</a>
          </p>
          <p>
            <strong>Sessions</strong><br>
            In-person in Colorado Springs or virtual, statewide in Colorado via Zoom for Healthcare
          </p>
                    <p>
            <strong>Office Location</strong><br>
            815 S 25th St, Suite E<br>
            Colorado Springs, CO 80904<br>
            By appointment only
          </p>
          <p>
            <strong>Response time</strong><br>
            Within one business day, Monday through Friday
          </p>
        </div>

        <div class="framed stack">
          <h3>Before you write</h3>
          <ul class="ticks">
            <li>A sentence or two about what&rsquo;s going on is plenty. No need to explain everything up front.</li>
            <li>Let me know whether you&rsquo;re planning to use insurance or private pay.</li>
            <li>Mention a few windows that work for you and I&rsquo;ll send times that match.</li>
            <li>Please leave detailed clinical or legal information out of email; we&rsquo;ll move to a secure channel once we connect.</li>
          </ul>
        </div>
      </div>
    </div>
  </section>

${contactForm('Start with a conversation', 'Your privacy and safety are my top concerns. Your information will never be shared or sold.')}

  <section class="section section--tint">
    <div class="wrap narrow">
      <div class="callout">
        <strong>This form is not monitored around the clock.</strong> If you are in crisis, call or text
        <a href="tel:988">988</a> to reach the Suicide &amp; Crisis Lifeline, or call
        <a href="tel:911">911</a> if you are in immediate danger.
      </div>
    </div>
  </section>
`,
});


/* ============================ SAFETY PLAN =============================== */
pages.push({
  file: 'safety-plan.html',
  title: 'Safety Plan Generator | Cool Bird Counseling',
  description: 'Learn what a safety plan is and build your own printable crisis safety plan: warning signs, coping strategies, social supports, and crisis contacts.',
  body: `
  <section class="page-head wrap">
    <p class="eyebrow">Safety Plan</p>
    <h1>A plan made calm, for a moment that isn&rsquo;t.</h1>
    <p class="lede">Read through the guide below, then build your own printable safety plan at the bottom of the page.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap narrow stack">
      <h2>What is a safety plan?</h2>
      <p>
        A safety plan is a list of warning signs, coping strategies, trusted people, and other
        resources that can be helpful to you when you are in a state of crisis. Experiencing a state
        of crisis (suicidal ideation, homicidal ideation, desire to self-harm, or other
        stressful situations) can distort your ability to think clearly. Creating a safety plan
        during a time when you are calm and collected gives you a quick reference for times when you
        are feeling distressed. Feel free to create a safety plan yourself, or find a mental health
        professional for help.
      </p>

      <h3 style="margin-top:2.5rem">Warning signs</h3>
      <p>
        Warning signs are thoughts, feelings, or behaviors that indicate you may be in or heading
        toward a crisis. It is important to know your warning signs, so you can recognize when it is
        time to use coping skills or other resources from your safety plan.
      </p>
      <p>
        Some common warning signs might include: isolation or social withdrawal, suicidal thoughts,
        homicidal thoughts, rage, using or desiring to use substances, self-harm or desiring to
        self-harm, sadness, betrayal, dissociation, anxiety or panic, thinking &ldquo;I am a
        burden,&rdquo; feelings of hopelessness, thinking &ldquo;I am better off dead,&rdquo; feelings
        of hate, pacing, lack of sleep, too much sleep, changes in appetite, talking more or less,
        shouting or swearing, feeling suspicious or paranoid, and more.
      </p>
      <p><em>Which of these might pertain to you in particular? Can you think of any others that weren&rsquo;t listed?</em></p>

      <h3 style="margin-top:2.5rem">Coping strategies</h3>
      <p>
        Coping skills are techniques you can use all by yourself to regulate your emotions or distract
        yourself from whatever is distressing you.
      </p>
      <p>
        Some examples include: grounding strategies, taking a walk, exercising, watching TV or a
        movie, listening to music, meditating, yoga, petting an animal, taking a nap, taking a bath or
        shower, lighting candles or incense or using scented oils, making a meal, reading, or engaging
        in a hobby.
      </p>
      <p><em>What is a coping skill that is useful to you that isn&rsquo;t listed?</em></p>

      <h3 style="margin-top:2.5rem">Social support</h3>
      <p>
        Trusted people whom you can call for support are important to list on a safety plan. Asking
        for help can feel uncomfortable for some, but it is a helpful way to get through a challenging
        time. Trusted social supports could be friends, family members, members of a religious
        community, coaches, or other close relationships.
      </p>
      <p><em>Who are some people in your life in whom you would be willing to confide if you needed support?</em> Include their names and contact information on your plan.</p>

      <h3 style="margin-top:2.5rem">Future focus</h3>
      <p>
        It can be helpful to list something you are looking forward to, or something that makes life
        worth living. These reminders can be reassuring during a crisis state.
      </p>
      <p>
        It is also helpful to brainstorm ways you can keep yourself safe until the crisis passes. Do
        you have any weapons at home that could be stored elsewhere temporarily? What about
        medications or chemicals? Planning for how to keep your environment safe during a crisis is
        essential.
      </p>
      <p><strong>Remember, our emotional states are temporary, and they will pass.</strong></p>

      <h3 style="margin-top:2.5rem">Crisis services</h3>
      <p>
        There are many professional resources available to help you through a crisis. Make sure you have
        information for contacting your mental health professional on your safety plan. In Colorado,
        you can call or text <a href="tel:988">988</a> to reach the Colorado Mental Health Line, and
        there are several in-person, walk-in crisis centers across the state, as well as your local
        emergency room. Names, addresses, and phone numbers for each of these resources, including
        in-person resources nearest you, are important to include on your safety plan.
      </p>
    </div>
  </section>

  <section class="section section--topo" id="generator">
    <div class="wrap narrow">
      <div class="framed">
        <p class="eyebrow">Safety Plan Generator</p>
        <h2 style="margin-bottom:.4em">Build your plan</h2>
        <p style="font-size:.9375rem">
          Fill in whatever fits. When you&rsquo;re done, print it. Choose &ldquo;Save as
          PDF&rdquo; in the print dialog to keep a copy, or print it on paper and put it somewhere you
          will actually see it.
        </p>
        <p class="callout" style="margin:1.5rem 0 2rem">
          <strong>Nothing you type here is saved or sent anywhere.</strong> It stays in your browser
          for as long as this page is open, and disappears when you close it. Print your plan before
          you leave the page.
        </p>

        <form id="sp" class="sp">
          <label>Warning signs: thoughts, feelings, or behaviors that tell me a crisis may be coming
            <textarea name="warning" rows="4" placeholder="e.g. pulling away from friends, not sleeping, thinking I'm a burden"></textarea></label>

          <label>Coping strategies I can use on my own
            <textarea name="coping" rows="4" placeholder="e.g. walk the dog, call my sister, shower, 5-4-3-2-1 grounding"></textarea></label>

          <label>People I can reach out to: names and phone numbers
            <textarea name="support" rows="4" placeholder="e.g. Sam, (303) 555-0143"></textarea></label>

          <label>Reasons for living, and things I&rsquo;m looking forward to
            <textarea name="future" rows="3" placeholder="e.g. my daughter's graduation in May"></textarea></label>

          <label>Making my environment safer: what I&rsquo;ll move, store, or ask someone to hold
            <textarea name="environment" rows="3" placeholder="e.g. ask Dad to hold the firearm; give medications to my roommate"></textarea></label>

          <label>My mental health professional
            <input type="text" name="clinician" placeholder="Name and phone number"></label>

          <label>Other crisis contacts near me
            <textarea name="crisis" rows="3" placeholder="Local walk-in center, nearest emergency room, anyone else"></textarea></label>

          <div class="sp__actions">
            <button type="button" class="btn btn--solid" onclick="buildPlan(true)">Create my plan</button>
            <button type="button" class="btn btn--outline" id="printBtn" disabled
                    onclick="window.print();">Print / Save as PDF</button>
          </div>
        </form>
      </div>

      <div id="plan" class="framed plan" hidden>
        <h2 class="plan__title">My Safety Plan</h2>
        <div id="planBody"></div>
        <p class="plan__crisis">
          <strong>In Colorado, call or text 988</strong> to reach the Suicide &amp; Crisis Lifeline,
          any hour of the day. If you are in immediate danger, call 911.
        </p>
        <p class="plan__foot">Cool Bird Counseling LLC &middot; kelly@coolbirdcounseling.com &middot; (303) 351-1068</p>
      </div>
    </div>
  </section>

  <style>
    .sp label { display:block; font-family:var(--sans); font-size:.875rem; font-weight:500;
                color:var(--ink); margin-bottom:1.5rem; }
    .sp textarea, .sp input { display:block; width:100%; margin-top:.5rem; background:var(--cream);
                border:1px solid var(--rule); border-radius:0; padding:.75rem .9rem;
                font-family:var(--serif); font-size:1rem; color:var(--ink); resize:vertical; }
    .sp textarea:focus, .sp input:focus { outline:none; border-color:var(--sage); background:#fff; }
    .plan { margin-top:2rem; }
    .plan__title { font-style:italic; text-align:center; }
    .plan h3 { font-family:var(--sans); font-size:.75rem; letter-spacing:.16em; text-transform:uppercase;
               color:var(--sage); margin:1.75rem 0 .4rem; }
    .plan p.v { white-space:pre-wrap; margin:0; }
    .plan__crisis { margin-top:2rem; padding-top:1.25rem; border-top:1px solid var(--rule); font-size:.9375rem; }
    .plan__foot { font-size:.8125rem; color:#6d726d; text-align:center; margin-top:1rem; }
    @media print {
      @page { margin: 0.75in; }
      /* #plan is relocated to a direct child of <body> before printing, so
         everything else can be display:none and the flow collapses to one page. */
      body > *:not(#plan) { display: none !important; }
      html, body { height: auto !important; background: #fff !important; }
      #plan { display: block !important; margin: 0 !important; padding: 0 !important;
              border: 0 !important; background: #fff !important; }
      #plan::before { display: none !important; }
      #plan h3 { break-after: avoid; }
      #plan p.v { break-inside: avoid; }
    }
  </style>

  <script>
    function buildPlan(scroll) {
      var f = document.getElementById('sp');
      var map = [
        ['warning', 'Warning signs'],
        ['coping', 'Coping strategies'],
        ['support', 'People I can reach out to'],
        ['future', 'Reasons for living'],
        ['environment', 'Making my environment safer'],
        ['clinician', 'My mental health professional'],
        ['crisis', 'Other crisis contacts']
      ];
      var html = '';
      map.forEach(function (pair) {
        var v = (f.elements[pair[0]].value || '').trim();
        if (!v) return;
        var esc = v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        html += '<h3>' + pair[1] + '</h3><p class="v">' + esc + '</p>';
      });
      var hasContent = !!html;
      if (!hasContent) { html = '<p class="v">Fill in a section above, then select &ldquo;Create my plan&rdquo; again.</p>'; }
      document.getElementById('planBody').innerHTML = html;
      var plan = document.getElementById('plan');
      plan.hidden = false;
      // Nothing to print until at least one section has been filled in.
      document.getElementById('printBtn').disabled = !hasContent;
      // Only the explicit button press scrolls; live rebuilds while typing
      // must not yank the page around under the cursor.
      if (scroll) { plan.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      return hasContent;
    }

    // Editing a field after building invalidates what is on screen, so rebuild
    // quietly; this also re-gates the print button if everything is cleared.
    document.addEventListener('DOMContentLoaded', function () {
      var f = document.getElementById('sp');
      f.addEventListener('input', function () {
        if (!document.getElementById('plan').hidden) { buildPlan(); }
      });
    });
    var planHome = null;
    window.addEventListener('beforeprint', function () {
      var plan = document.getElementById('plan');
      if (plan.hidden) { buildPlan(); }
      if (!planHome) { planHome = plan.parentNode; document.body.appendChild(plan); }
    });
    window.addEventListener('afterprint', function () {
      var plan = document.getElementById('plan');
      if (planHome) { planHome.appendChild(plan); planHome = null; }
    });
  </script>
`,
});

/* Service and focus page FAQs: copy lives in one array so the visible answers
   and the FAQPage schema can never drift apart. */
const faqSchema = (qa) => ({
  '@type': 'FAQPage',
  mainEntity: qa.map(([q, a]) => ({
    '@type': 'Question', name: q.replace(/&rsquo;/g, '’'),
    acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '').replace(/&rsquo;/g, '’')
      .replace(/&ndash;/g, '–').replace(/&amp;/g, '&') },
  })),
});
const faqBlock = (eyebrow, heading, qa) => `
  <section class="section section--alpine">
    <div class="wrap narrow">
      <div class="center">
        <p class="eyebrow">${eyebrow}</p>
        <h2>${heading}</h2>
      </div>
      <div style="margin-top:2.5rem">
        ${qa.map(([q, a]) => `<details class="qa"><summary>${q}</summary>
          <p>${a}</p></details>`).join('\n        ')}
      </div>
    </div>
  </section>`;

const ASSESSMENT_FAQ = [
  ['Who sees the written findings?',
   'Only the people you authorize in writing. If a court, probation officer, or employer needs a copy, you sign a release for that recipient. The <a href="documents.html">Authorization to Release Information</a> form is on the documents page.'],
  ['How quickly will I get the results?',
   'Turnaround is discussed up front, before the assessment, so you can meet whatever deadline you&rsquo;re working against.'],
  ['Does an assessment commit me to treatment?',
   'No. The report gives level-of-care recommendations based on what the evaluation found. If ongoing counseling makes sense, <a href="service-addiction-counseling.html">addiction counseling</a> sessions are $100.'],
  ['How much does an assessment cost?',
   '$150 for one 60&ndash;90 minute telehealth session. A Good Faith Estimate is available on request.'],
];

/* ===================== INDIVIDUAL SERVICE PAGES ===================== */

pages.push({
  file: 'service-individual-psychotherapy.html', crumb: 'Individual Psychotherapy',
  banner: 'pines', bannerAlt: 'A quiet stand of Colorado pines',
  title: 'Individual Psychotherapy in Colorado | Cool Bird',
  description: 'Individual therapy for substance use, grief, depression, anxiety, trauma, anger, and codependency. $100 per 45-60 minute session, in-person in Colorado Springs or telehealth statewide in Colorado.',
  schema: [{
    '@type': 'Service', name: 'Individual Psychotherapy',
    provider: { '@id': SITE + '/#practice' },
    areaServed: [
  { '@type': 'City', name: 'Colorado Springs' },
  { '@type': 'State', name: 'Colorado' }
],
    serviceType: 'Individual Psychotherapy',
    url: SITE + '/service-individual-psychotherapy',
    offers: { '@type': 'Offer', price: '100', priceCurrency: 'USD',
              description: '45 to 60 minute telehealth session' }
  }],
  body: `
  <section class="page-head wrap">
    <p class="eyebrow"><a href="services.html" style="color:inherit;text-decoration:none">Services</a></p>
    <h1>Individual Psychotherapy</h1>
    <p class="lede">Ongoing one-to-one counseling for adults and older teens in Colorado Springs or across Colorado via secure video.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap narrow">
      <div class="framed service" style="text-align:center;margin-bottom:3rem">
        <div class="price">$100</div>
        <p class="meta">45&ndash;60 minute session</p>
        <a class="btn btn--solid" href="contact.html">Book a consultation</a>
      </div>
      <p>Most people arrive at therapy at a specific moment: a relapse, a loss, a relationship coming apart, or the slow recognition that the way they have been coping has stopped working. Individual psychotherapy is the space to look at that clearly, with someone in the room who is not going to flinch.</p>
      <p>I work with substance use, grief, depression, anxiety, trauma, anger, and codependency. In practice these rarely show up one at a time, so I do not treat them one at a time. We work with the whole picture: what happened, what it cost, what you are doing to manage it now, and what you would like to be different.</p>
      <p>Sessions are conversational but structured enough to make progress. You should leave with something you can actually use before the next one, not just a feeling of having talked.</p>

      <h2 style="margin-top:2.5rem">Who this is for</h2>
      <ul class="ticks">
        <li>Adults, and older teens (15 and up), dealing with alcohol or drug use</li>
        <li>People in early recovery, and people not sure recovery is the right word yet</li>
        <li>Grief and bereavement, including loss to overdose or suicide</li>
        <li>Depression, anxiety, trauma, anger, and codependency</li>
        <li>Anyone who has tried therapy before and found it did not go anywhere</li>
      </ul>

      <h2 style="margin-top:2.5rem">What to expect</h2>
      <ul class="ticks">
        <li>A free consultation call before you commit to anything</li>
        <li>Weekly sessions to start for most people, tapering as things steady out</li>
        <li>In-person in Colorado Springs or secure video through Zoom for Healthcare</li>
        <li>Direct feedback, and goals you set rather than goals I assign</li>
      </ul>

      <p style="margin-top:2.5rem">If substance use or a loss is the main reason you&rsquo;re here, the
        <a href="service-addiction-counseling.html">addiction counseling</a> and
        <a href="service-grief-counseling.html">grief counseling</a> pages go deeper. Nervous about the
        first appointment? Read <a href="blog-first-counseling-session.html">what happens in a first
        session</a>, or try the <a href="blog-how-to-regulate-my-nervous-system.html">grounding
        strategies</a> post for the hard days in between.</p>

      <p class="callout" style="margin-top:2.5rem">
        Sessions are conducted in-person in Colorado Springs or virtually via Zoom for Healthcare, anywhere in Colorado.
        <a href="services.html">See all services and payment options &rarr;</a>
      </p>
    </div>
  </section>

${contactForm('Book a consultation', 'Free, confidential, and no obligation to schedule.')}
`,
});

pages.push({
  file: 'service-assessment.html', crumb: 'Substance Use & Mental Health Assessment',
  banner: 'peaks', bannerAlt: 'Snow on the Colorado Front Range',
  title: 'Substance Use Assessment in Colorado | Cool Bird',
  description: 'Court, employer, probation, and self-referred substance use and mental health assessments in Colorado. $150 for a 60-90 minute session with written findings.',
  schema: [{
    '@type': 'Service', name: 'Substance Use and Mental Health Assessment',
    provider: { '@id': SITE + '/#practice' },
    areaServed: [
  { '@type': 'City', name: 'Colorado Springs' },
  { '@type': 'State', name: 'Colorado' }
],
    serviceType: 'Substance Use and Mental Health Assessment',
    url: SITE + '/service-assessment',
    offers: { '@type': 'Offer', price: '150', priceCurrency: 'USD',
              description: '60 to 90 minute telehealth session with written findings' }
  }, faqSchema(ASSESSMENT_FAQ)],
  body: `
  <section class="page-head wrap">
    <p class="eyebrow"><a href="services.html" style="color:inherit;text-decoration:none">Services</a></p>
    <h1>Substance Use &amp; Mental Health Assessment</h1>
    <p class="lede">A thorough evaluation with written findings and clear level-of-care recommendations.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap narrow">
      <div class="framed service" style="text-align:center;margin-bottom:3rem">
        <div class="price">$150</div>
        <p class="meta">60&ndash;90 minute session</p>
        <a class="btn btn--solid" href="contact.html">Book a consultation</a>
      </div>
      <p>An assessment is a structured conversation about your substance use and mental health history, current functioning, and risk factors, resulting in a written report with recommendations for level of care.</p>
      <p>These are commonly requested by courts, employers, probation officers, treatment programs, and licensing boards. Just as often, people request one for themselves because they want a straight answer about where they actually stand rather than continuing to guess.</p>
      <p>I conduct assessments the same way I conduct therapy: without judgment, and without a predetermined conclusion. The report reflects what the evaluation actually found.</p>

      <h2 style="margin-top:2.5rem">Who this is for</h2>
      <ul class="ticks">
        <li>Court-ordered or probation-referred evaluations</li>
        <li>Employer, licensing board, or professional health program referrals</li>
        <li>Treatment programs needing a level-of-care recommendation</li>
        <li>Individuals who want an honest, professional read on their own use</li>
      </ul>

      <h2 style="margin-top:2.5rem">What to expect</h2>
      <ul class="ticks">
        <li>One 60&ndash;90 minute session</li>
        <li>Written findings and level-of-care recommendations</li>
        <li>Turnaround discussed up front so you can meet any deadline</li>
        <li>A copy released only where you authorize it in writing</li>
      </ul>

      <p style="margin-top:2.5rem">If the findings point toward ongoing work, it can continue here in
        <a href="service-addiction-counseling.html">addiction and substance use counseling</a>, over
        the same secure video.</p>

      <p class="callout" style="margin-top:2.5rem">
        Sessions are conducted in-person in Colorado Springs or virtually via Zoom for Healthcare, anywhere in Colorado.
        <a href="services.html">See all services and payment options &rarr;</a>
      </p>
    </div>
  </section>
${faqBlock('Common questions', 'About assessments', ASSESSMENT_FAQ)}

${contactForm('Book a consultation', 'Free, confidential, and no obligation to schedule.')}
`,
});

pages.push({
  file: 'service-clinical-supervision.html', crumb: 'Clinical Supervision',
  banner: 'trail', bannerAlt: 'A trail winding through the Colorado high country',
  title: 'Clinical Supervision & CAC Credit in Colorado | Cool Bird',
  description: 'Clinical supervision for graduate interns, pre-licensed professionals, and peer recovery coaches in Colorado. CAC Core Curriculum credit available.',
  schema: [{
    '@type': 'Service', name: 'Clinical Supervision',
    provider: { '@id': SITE + '/#practice' },
    areaServed: [
  { '@type': 'City', name: 'Colorado Springs' },
  { '@type': 'State', name: 'Colorado' }
],
    serviceType: 'Clinical Supervision',
    url: SITE + '/service-clinical-supervision'
  }],
  body: `
  <section class="page-head wrap">
    <p class="eyebrow"><a href="services.html" style="color:inherit;text-decoration:none">Services</a></p>
    <h1>Clinical Supervision</h1>
    <p class="lede">Supervision for graduate interns, pre-licensed clinicians, and peer recovery coaches.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap narrow">
      <div class="framed service" style="text-align:center;margin-bottom:3rem">
        <div class="price">Rate on request</div>
        <p class="meta">Individual or group</p>
        <a class="btn btn--solid" href="contact.html">Book a consultation</a>
      </div>
      <p>Supervision should do more than sign off on hours. Good supervision gives you somewhere to bring the case that is keeping you up, the client you are quietly dreading, and the question you are embarrassed to ask.</p>
      <p>I supervise graduate interns, pre-licensed professionals working toward LPC or LAC, and peer recovery coaches. If you are pursuing addiction counselor certification in Colorado, ask about CAC Core Curriculum credit. Required coursework hours can often be covered as part of supervision.</p>
      <p>With experience in supervisory and clinical director positions, I spent a lot of time on the development side of this field.</p>

      <h2 style="margin-top:2.5rem">Who this is for</h2>
      <ul class="ticks">
        <li>Graduate interns completing practicum or internship hours</li>
        <li>Pre-licensed clinicians working toward LPC or LAC</li>
        <li>Peer recovery coaches seeking structured supervision</li>
        <li>Candidates pursuing CAC certification in Colorado</li>
      </ul>

      <h2 style="margin-top:2.5rem">What to expect</h2>
      <ul class="ticks">
        <li>Individual or group formats</li>
        <li>CAC Core Curriculum credit where applicable</li>
        <li>Documentation of hours in the form your board requires</li>
        <li>Case consultation, ethics, and honest developmental feedback</li>
      </ul>

      <p class="callout" style="margin-top:2.5rem">
        Sessions are conducted in-person in Colorado Springs or virtually via Zoom for Healthcare, anywhere in Colorado.
        <a href="services.html">See all services and payment options &rarr;</a>
      </p>
    </div>
  </section>

${contactForm('Book a consultation', 'Free, confidential, and no obligation to schedule.')}
`,
});


const ADDICTION_FAQ = [
  ['What is the difference between an LAC and an LPC?',
   'An LPC is Colorado&rsquo;s license for professional counselors who treat mental health concerns. An LAC is the state&rsquo;s license specifically for addiction counseling. I hold both. Any Colorado license can be checked through the <a href="https://apps.colorado.gov/dora/licensing/Lookup/LicenseLookup.aspx">DORA License Lookup</a>.'],
  ['Will anyone else find out I&rsquo;m in counseling?',
   'Information is released only where you authorize it in writing, and the <a href="documents.html">Notice of Privacy Practices</a> spells out the exceptions the law requires. Some people choose private pay so that no diagnosis or treatment information goes on record with an insurance company.'],
  ['Do you work with teenagers who are using?',
   'Sometimes. Most of my clients are adults. I see older teens, about 15 and up, when they want to come in themselves. Teen clients are seen with the consents Colorado law requires.'],
  ['What if I relapse while we&rsquo;re working together?',
   'Then that&rsquo;s what we talk about next. A relapse tells us something about what the plan was missing, and it&rsquo;s one of the moments people most often reach out in the first place.'],
];

pages.push({
  file: 'service-addiction-counseling.html', crumb: 'Addiction Counseling',
  banner: 'ridge', bannerAlt: 'A snow-dusted ridge above pine forest in the Colorado Rockies',
  title: 'Addiction Counseling, Colorado Springs & Online | Cool Bird',
  description: 'Addiction and substance use counseling with Kelly Faus, LPC, LAC. In person in Colorado Springs or online anywhere in Colorado. Harm reduction or abstinence.',
  schema: [{
    '@type': 'Service', name: 'Addiction and Substance Use Counseling',
    provider: { '@id': SITE + '/#practice' },
    areaServed: { '@type': 'State', name: 'Colorado' },
    serviceType: 'Addiction counseling',
    url: SITE + '/service-addiction-counseling',
    offers: { '@type': 'Offer', price: '100', priceCurrency: 'USD',
              description: '45 to 60 minute telehealth session' }
  }, faqSchema(ADDICTION_FAQ)],
  body: `
  <section class="page-head wrap">
    <p class="eyebrow"><a href="services.html" style="color:inherit;text-decoration:none">Services</a></p>
    <h1>Addiction &amp; Substance Use Counseling</h1>
    <p class="lede">Counseling for alcohol and drug use with a Licensed Addiction Counselor. In person in Colorado Springs, or by secure video anywhere in Colorado.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap narrow">
      <p class="center" style="margin-bottom:3rem"><a class="btn btn--solid" href="contact.html">Book a consultation</a></p>
      <p>You don&rsquo;t have to call it addiction to talk to me about it. A lot of people start with a smaller question, like whether the drinking has crept up, or why the plan to cut back keeps falling apart by Thursday.</p>
      <p>I&rsquo;m licensed in Colorado as both a Licensed Addiction Counselor (LAC) and a Licensed Professional Counselor (LPC). In plain terms, one person can work on the substance use and on whatever sits underneath it: grief, depression, anxiety, trauma, anger, codependency. Those almost never arrive one at a time, and I don&rsquo;t treat them one at a time.</p>
      <p>I&rsquo;ve worked in supervisory and clinical director positions in addiction treatment, so level-of-care questions are familiar ground. If weekly counseling isn&rsquo;t enough for where you are, I&rsquo;ll tell you plainly and point you toward what would be.</p>

      <h2 style="margin-top:2.5rem">You don&rsquo;t have to want to quit first</h2>
      <p>Abstinence is one good goal among several. If harm reduction is where you are, that&rsquo;s where we start. Some people come in certain they want to stop entirely. Others want to use less, or use more safely, or understand why they use the way they do before deciding anything at all.</p>
      <p>I&rsquo;m not going to hand you a verdict on your use before we&rsquo;ve even talked about it. <a href="blog-harm-reduction-or-abstinence.html">More on harm reduction and abstinence &rarr;</a></p>

      <h2 style="margin-top:2.5rem">Who I see for this</h2>
      <ul class="ticks">
        <li>Adults, and older teens (15 and up), concerned about their alcohol or drug use</li>
        <li>People in early recovery, or starting again after a relapse</li>
        <li>People who aren&rsquo;t sure recovery is the right word yet</li>
        <li>Anyone whose use is tangled up with grief, a loss to overdose, depression, or anxiety</li>
        <li>People who have been asked for a formal evaluation, which starts with an <a href="service-assessment.html">assessment</a></li>
      </ul>

      <h2 style="margin-top:2.5rem">What the sessions are like</h2>
      <p>Sessions run 45 to 60 minutes, <a href="counseling-colorado-springs.html">in person in Colorado Springs</a> or <a href="online-therapy-colorado.html">over Zoom for Healthcare</a>. Most people start weekly and taper as things steady out. The early ones cover what you use, how much, when, and what it does for you. That last part matters, because substances usually work at first, and pretending otherwise makes the conversation useless.</p>
      <p>From there you set the goals. You should leave each session with something concrete to try before the next one.</p>

      <h2 style="margin-top:2.5rem">What we might work on</h2>
      <ul class="ticks">
        <li>Cutting back or stopping, and a plan for the hours when that is hardest</li>
        <li>Cravings and urges, and what to do in the ten minutes after one hits</li>
        <li>The situations, people, and moods that tend to come right before using</li>
        <li>What a slip means and what it doesn&rsquo;t, so one bad night doesn&rsquo;t turn into a bad month</li>
        <li>Sleep, stress, and the anxiety or low mood that the substance had been covering</li>
        <li>Repairing trust at home or at work, at a pace the other people can believe</li>
      </ul>

      <h2 style="margin-top:2.5rem">If you&rsquo;re here about someone else</h2>
      <p>Loving someone who drinks or uses is its own kind of exhausting. You can come in for yourself, whether or not they ever do. We can work on what you say and stop saying, where your limits are, and how to look after yourself while they figure out their part.</p>

      <p class="callout" style="margin-top:2.5rem">
        <strong>Need a formal evaluation?</strong> If a court, probation officer, employer, or licensing
        board asked for one, start with a <a href="service-assessment.html">substance use and mental
        health assessment</a>: one 60&ndash;90 minute session with written findings. Counseling can follow if it fits.
      </p>

      <p style="margin-top:2.5rem">Some people pair counseling with AA, NA, SMART Recovery, or Al-Anon. Some don&rsquo;t. The <a href="resources.html">resources page</a> has meeting finders for each, plus 988 and the SAMHSA helpline for the nights that can&rsquo;t wait for a session.</p>
    </div>
  </section>
${faqBlock('Common questions', 'About addiction counseling', ADDICTION_FAQ)}

${contactForm('Talk it through first', 'The consultation is free, confidential, and doesn&rsquo;t commit you to anything.')}
`,
});

const GRIEF_FAQ = [
  ['Is it too soon, or too late, to start grief counseling?',
   'Neither. People start in the first weeks after a death, and people start years later when a loss finally catches up with them. If it&rsquo;s on your mind enough that you&rsquo;re reading this, it&rsquo;s a reasonable time to call.'],
  ['How long does grief counseling last?',
   'Most people start weekly and taper as things steady out. Some come for a few months around the loss itself; others stay longer. You set the goals, and we check together whether it&rsquo;s still helping.'],
  ['Do I have to talk about how they died?',
   'No. You decide what we cover and when. It&rsquo;s fine to spend the first sessions on everything around the loss before getting anywhere near the loss itself.'],
  ['Do you offer grief counseling after the loss of a pet?',
   'Yes. Losing a companion animal is a real loss and I treat it as one. There is a <a href="service-pet-loss-grief.html">page about pet loss counseling</a> with more detail.'],
];

pages.push({
  file: 'service-grief-counseling.html', crumb: 'Grief Counseling',
  banner: 'grove', bannerAlt: 'Aspens turning gold at Kebler Pass, Colorado',
  title: 'Grief Counseling, Colorado Springs & Online | Cool Bird',
  description: 'Grief counseling in Colorado Springs or online anywhere in Colorado, including loss to overdose or suicide and the loss of a pet. With Kelly Faus, MA, LPC, LAC.',
  schema: [{
    '@type': 'Service', name: 'Grief Counseling',
    provider: { '@id': SITE + '/#practice' },
    areaServed: { '@type': 'State', name: 'Colorado' },
    serviceType: 'Grief counseling',
    url: SITE + '/service-grief-counseling',
    offers: { '@type': 'Offer', price: '100', priceCurrency: 'USD',
              description: '45 to 60 minute telehealth session' }
  }, faqSchema(GRIEF_FAQ)],
  body: `
  <section class="page-head wrap">
    <p class="eyebrow"><a href="services.html" style="color:inherit;text-decoration:none">Services</a></p>
    <h1>Grief Counseling</h1>
    <p class="lede">For adults and older teens after a death, including loss to overdose or suicide. In person in Colorado Springs, or by secure video anywhere in Colorado.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap narrow">
      <p class="center" style="margin-bottom:3rem"><a class="btn btn--solid" href="contact.html">Book a consultation</a></p>
      <p>Grief doesn&rsquo;t keep office hours. It catches you in the cereal aisle, or at 3 a.m. with the phone in your hand.</p>
      <p>Some people want to talk about the person they lost from the first minute. Others need a few sessions on anything else before they can get near it. Both are fine. We go at the pace you can carry, and nobody is grading how well you&rsquo;re grieving.</p>

      <h2 style="margin-top:2.5rem">When the loss was an overdose or a suicide</h2>
      <p>These deaths bring questions that ordinary grief usually doesn&rsquo;t. Whether you missed something. Whether you&rsquo;re allowed to be angry at them. What to say when a coworker asks how they died. Whether the relief you feel on some days makes you a bad person.</p>
      <p>People often carry those alone, because the subject makes a room go quiet. I&rsquo;m also a Licensed Addiction Counselor, and much of my week is spent around substance use and recovery. Talking about their use, or the years of worry before the overdose, won&rsquo;t make me flinch.</p>
      <p>Grief and substance use tend to show up together. For some people the drinking starts after the funeral. For others, a loss knocks loose a recovery that had been holding for years. Addiction, grief, and mental health rarely show up separately, so I don&rsquo;t treat them separately. If that&rsquo;s part of your picture, <a href="service-addiction-counseling.html">addiction counseling</a> happens in the same sessions.</p>

      <h2 style="margin-top:2.5rem">When the loss was a pet</h2>
      <p>A dog who met you at the door for fourteen years. A cat who slept on your chest through the worst winter of your life. Losing them is a real loss, and the house is quieter in a way other people don&rsquo;t always understand.</p>
      <p>You don&rsquo;t have to justify that grief here, and you don&rsquo;t have to keep it short. <a href="service-pet-loss-grief.html">More on pet loss counseling &rarr;</a></p>

      <h2 style="margin-top:2.5rem">Grief that isn&rsquo;t about a death</h2>
      <p>A divorce, a diagnosis, a career that ended before you were ready, a parent who is still here but no longer knows your name. These are losses too, and they often come without a funeral or a week off work. They belong in this room as much as any other.</p>

      <h2 style="margin-top:2.5rem">What the sessions are like</h2>
      <p>Sessions run 45 to 60 minutes, <a href="counseling-colorado-springs.html">in person in Colorado Springs</a> or <a href="online-therapy-colorado.html">by secure video</a>. Early on I mostly listen. I&rsquo;ll ask about the person, or the animal, and about what the days look like now: sleep, work, eating, who you&rsquo;re talking to and who you&rsquo;re avoiding.</p>
      <p>From there it depends on what you need. For some people that&rsquo;s a place to say the things they can&rsquo;t say at home. For others it&rsquo;s practical: getting through the first holidays, deciding what to do with their belongings, going back to work, handling the anniversary.</p>

      <h2 style="margin-top:2.5rem">Who this is for</h2>
      <ul class="ticks">
        <li>Adults grieving a death, recent or long past</li>
        <li>Older teens (15 and up) after the death of someone close to them</li>
        <li>Anyone who lost someone to overdose or suicide</li>
        <li>People grieving a <a href="service-pet-loss-grief.html">dog, cat, horse, or other companion animal</a></li>
        <li>People whose grief has gotten mixed up with drinking, drug use, depression, or anxiety</li>
      </ul>

      <p class="callout" style="margin-top:2.5rem">
        <strong>If grief has turned into thoughts of not wanting to be here,</strong> call or text
        <a href="tel:988">988</a> any hour of the day. A <a href="safety-plan.html">safety plan</a>
        written on a calmer day can help on the harder ones.
      </p>

      <p style="margin-top:2.5rem">For younger children, Judi&rsquo;s House offers grief support for Colorado kids and families, especially after a sudden loss. It&rsquo;s listed on the <a href="resources.html">resources page</a> with the other places I point people.</p>
    </div>
  </section>
${faqBlock('Common questions', 'About grief counseling', GRIEF_FAQ)}

${contactForm('When you&rsquo;re ready', 'A line or two is enough. I reply within one business day, and the consultation is free.')}
`,
});

const rateStrip = `
  <section class="rate">
    <div class="wrap rate__in">
      <p>Sessions are <a href="counseling-colorado-springs.html">in person in Colorado Springs</a> or <a href="online-therapy-colorado.html">online anywhere in Colorado</a>. The first conversation is free.</p>
      <a class="btn btn--solid" href="contact.html">Book a consultation</a>
    </div>
    <p class="wrap rate__crisis">In crisis? Call or text <a href="tel:988">988</a> any hour of the day.</p>
  </section>`;

const PET_FAQ = [
  ['Is it normal to grieve this hard for a pet?',
   'Yes. For many people a pet is the most constant relationship in the house: every morning, every evening, every bad day. Grief tends to match the size of the bond, and that bond was daily.'],
  ['How long does grief after losing a pet last?',
   'There isn&rsquo;t a schedule. The sharpest part often eases over weeks to months, and it can come back around anniversaries or when you find a toy under the couch. If it&rsquo;s still running your days months later, or it never eased at all, that&rsquo;s a good reason to talk to someone.'],
  ['I had to make the decision to euthanize. Why do I feel so guilty?',
   'Because you were the one who had to choose, and no timing ever feels right. Too early feels like giving up, and too late feels like you let them suffer. Guilt after euthanasia is one of the most common parts of pet loss, and it&rsquo;s something we can work through directly.'],
  ['Should I get another pet?',
   'That&rsquo;s your call, and there is no correct timeline. Some people are ready in weeks and some never are. A new animal doesn&rsquo;t replace the one you lost, and it isn&rsquo;t disloyal either. We can talk it through if you&rsquo;re torn.'],
  ['How do I help my kids through it?',
   'Plain words help most. &ldquo;Died&rdquo; is clearer than &ldquo;went to sleep,&rdquo; and letting them see that you&rsquo;re sad gives them permission to be sad too. I&rsquo;m glad to talk with parents about what to say to children.'],
];

pages.push({
  file: 'service-pet-loss-grief.html', crumb: 'Pet Loss Grief Counseling',
  banner: 'path', bannerAlt: 'A golden retriever on a narrow trail across a grassy mountainside',
  title: 'Pet Loss Grief Counseling in Colorado | Cool Bird',
  description: 'Grief counseling after the loss of a dog, cat, or other pet. In person in Colorado Springs or online anywhere in Colorado, with Kelly Faus, MA, LPC, LAC.',
  schema: [{
    '@type': 'Service', name: 'Pet Loss Grief Counseling',
    provider: { '@id': SITE + '/#practice' },
    areaServed: [{ '@type': 'City', name: 'Colorado Springs' }, { '@type': 'State', name: 'Colorado' }],
    serviceType: 'Pet loss grief counseling',
    url: SITE + '/service-pet-loss-grief',
    offers: { '@type': 'Offer', price: '100', priceCurrency: 'USD',
              description: '45 to 60 minute session, in person or by telehealth' }
  }, faqSchema(PET_FAQ)],
  body: `
  <section class="page-head wrap">
    <p class="eyebrow"><a href="service-grief-counseling.html" style="color:inherit;text-decoration:none">Grief Counseling</a></p>
    <h1>Pet Loss Grief Counseling</h1>
    <p class="lede">For the loss of a dog, a cat, a horse, or any animal who was part of your every day. In person in Colorado Springs, or by secure video anywhere in Colorado.</p>
  </section>

  <section class="section flow" style="padding-top:0">
    <div class="wrap narrow">
      <p>The leash is still on the hook by the door. You still step over the spot where the bed used to be, and you still listen for nails on the floor when you come home.</p>
      <p>Losing a pet takes the shape out of a day. The morning walk, the feeding times, the weight at the end of the bed: all of it stops at once. That is a real loss, and it deserves the same care as any other.</p>

      <h2>Grief other people don&rsquo;t always see</h2>
      <p>Most workplaces don&rsquo;t give time off for this. Friends mean well and say &ldquo;it was just a dog,&rdquo; or ask when you&rsquo;re getting another one. So a lot of people grieve a pet quietly, and start to wonder if something is wrong with them for taking it this hard.</p>
      <p>Nothing is wrong with you. You don&rsquo;t have to justify that grief here, and you don&rsquo;t have to keep it short.</p>

    </div>
  </section>

  <section class="pull">
    <p class="wrap">You lost someone you took care of every day, who was glad to see you every time you walked in.</p>
  </section>

  <section class="section section--tint">
    <div class="wrap">
      <h2 class="center">The parts that tend to be hardest</h2>
      <div class="hard">
        <div><h3>The decision</h3><p>If you chose euthanasia, you may be replaying the timing. Too soon, too late, whether they knew you were there.</p></div>
        <div><h3>A sudden loss</h3><p>An accident, a gate left open, an illness nobody caught. The &ldquo;if only&rdquo; can run on a loop.</p></div>
        <div><h3>The quiet house</h3><p>For people who live alone, a pet may have been the main company in the day.</p></div>
        <div><h3>Old grief coming back</h3><p>A pet&rsquo;s death often stirs up earlier losses, especially if that animal got you through one of them.</p></div>
        <div><h3>The decision still ahead</h3><p>If your pet is aging or sick, the grief often starts before the goodbye. You can come in before, not only after.</p></div>
      </div>
    </div>
  </section>

  <section class="section flow">
    <div class="wrap narrow">
      <h2>What we do in sessions</h2>
      <p>Mostly, you get to talk about them. Who they were, how they came into your life, and what the last stretch was like. Telling the whole story to someone who isn&rsquo;t in a hurry does more than people expect.</p>
      <p>From there we work on what&rsquo;s getting in the way: the guilt, the sleep, the empty routines, what to do with their things, how to mark the loss in a way that fits. If the loss has you drinking more, or has knocked loose something older, we work on that in the same room. I&rsquo;m also a Licensed Addiction Counselor, and <a href="service-addiction-counseling.html">that work</a> and grief work overlap more often than not.</p>

      <h2>Who this is for</h2>
      <ul class="ticks">
        <li>Adults and older teens grieving a pet, whether it was last week or years ago</li>
        <li>People facing an end-of-life decision for an animal who is sick or very old</li>
        <li>Anyone whose pet was a service or emotional support animal, or simply the one steady thing through a hard time</li>
        <li>Parents who want help talking with their kids about it</li>
      </ul>

      <p class="callout" style="margin-top:2.5rem">
        <strong>If the loss has turned into thoughts of not wanting to be here,</strong> call or text
        <a href="tel:988">988</a> any hour of the day. A <a href="safety-plan.html">safety plan</a>
        written on a calmer day can help on the harder ones.
      </p>

      <p style="margin-top:2.5rem">Grieving a person too? The <a href="service-grief-counseling.html">grief counseling page</a> covers how I work with loss more broadly, including loss to overdose or suicide.</p>
    </div>
  </section>
${rateStrip}
${faqBlock('Common questions', 'About pet loss', PET_FAQ)}

${contactForm('When you&rsquo;re ready', 'A line or two is enough. Tell me their name if you&rsquo;d like. I reply within one business day, and the consultation is free.')}
`,
});

const SPRINGS_FAQ = [
  ['Where is the office?',
   'At 815 S 25th St, Suite E, Colorado Springs, CO 80904, on the west side of town. Sessions are by appointment only, so please reach out before coming by.'],
  ['When do in-person sessions start?',
   'In-person appointments begin in January. You can reach out now to hold a time, or start by video and move to the office once it opens.'],
  ['Can I switch between in-person and online sessions?',
   'Yes. Plenty of people come in when they can and meet by video when weather, work, or childcare gets in the way. The rate and the counselor are the same either way.'],
  ['Do you see teens at the Colorado Springs office?',
   'Most of my clients are adults. I see older teens, about 15 and up, when they want to come in, in person or online.'],
];

pages.push({
  file: 'counseling-colorado-springs.html', crumb: 'Counseling in Colorado Springs',
  banner: 'redrock', bannerAlt: 'Red sandstone formations at Garden of the Gods in Colorado Springs',
  title: 'Counseling in Colorado Springs, In Person | Cool Bird',
  description: 'In-person counseling in Colorado Springs for addiction, grief, anxiety, and depression with Kelly Faus, MA, LPC, LAC. West side office, by appointment.',
  schema: [{
    '@type': 'Service', name: 'In-Person Counseling in Colorado Springs',
    provider: { '@id': SITE + '/#practice' },
    areaServed: { '@type': 'City', name: 'Colorado Springs' },
    serviceType: 'Counseling',
    url: SITE + '/counseling-colorado-springs',
    offers: { '@type': 'Offer', price: '100', priceCurrency: 'USD',
              description: '45 to 60 minute in-person session' }
  }, faqSchema(SPRINGS_FAQ)],
  body: `
  <section class="page-head wrap">
    <p class="eyebrow">In person</p>
    <h1>Counseling in Colorado Springs.</h1>
    <p class="lede">Some conversations are easier in the same room. Starting in January, I&rsquo;m seeing clients in person on the west side of Colorado Springs.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap narrow stack">
      <p>I&rsquo;m Kelly Faus, a Licensed Professional Counselor and Licensed Addiction Counselor. Until now Cool Bird Counseling has been a video-only practice. The Colorado Springs office is for people who would rather sit down across from someone, without a screen in between.</p>
      <p>The work is the same in the room as it is online: direct, practical, and paced by you. You set the goals, and I tell you honestly what I see.</p>

      <h2 style="margin-top:2.5rem">What people come in for</h2>
      <ul class="ticks">
        <li><a href="service-addiction-counseling.html">Alcohol and drug use</a>, whether the goal is cutting back, quitting, or figuring out which</li>
        <li><a href="service-grief-counseling.html">Grief</a>, including loss to overdose or suicide and the <a href="service-pet-loss-grief.html">loss of a pet</a></li>
        <li>Depression, anxiety, trauma, anger, and codependency</li>
        <li>A <a href="service-assessment.html">substance use and mental health assessment</a>, when a court, employer, or licensing board has asked for one</li>
      </ul>
    </div>
  </section>

  <section class="section section--tint">
    <div class="wrap narrow">
      <h2 class="center">The office</h2>
      <div class="framed" style="margin-top:2rem">
        <div class="doc-row">
          <div class="doc-row__text">
            <strong>Address</strong>
            <span>815 S 25th St, Suite E, Colorado Springs, CO 80904</span>
          </div>
          <a class="tag" href="https://www.google.com/maps/search/?api=1&amp;query=815+S+25th+St+Suite+E+Colorado+Springs+CO+80904" rel="noopener">Map</a>
        </div>
        <div class="doc-row">
          <div class="doc-row__text">
            <strong>Hours</strong>
            <span>By appointment only. In-person sessions begin in January.</span>
          </div>
          <a class="tag" href="contact.html">Ask</a>
        </div>
        <div class="doc-row" style="border-bottom:0">
          <div class="doc-row__text">
            <strong>Rates and insurance</strong>
            <span>The same as online sessions. Details are on the Services page.</span>
          </div>
          <a class="tag" href="services.html">Details</a>
        </div>
      </div>
      <p class="center" style="margin-top:2rem">The office is on the west side, a short drive from Old Colorado City, Manitou Springs, downtown, and the Broadmoor area.</p>
    </div>
  </section>

  <section class="section">
    <div class="wrap narrow stack">
      <h2>In person or online, your choice</h2>
      <p>You don&rsquo;t have to pick one and stay there. Come to the office when that works, and meet by <a href="online-therapy-colorado.html">secure video</a> when the roads are bad or the week is packed. If you live up Ute Pass, out in Falcon, or down in Fountain and the drive is the obstacle, video sessions are the same price and the same counselor.</p>
      <p class="callout">
        Not sure what a first session looks like? <a href="blog-first-counseling-session.html">Here&rsquo;s the actual shape of it &rarr;</a>
      </p>
    </div>
  </section>
${faqBlock('Common questions', 'About the Colorado Springs office', SPRINGS_FAQ)}

${contactForm('Hold a time for January', 'Tell me whether you&rsquo;d like to meet in person or online, and a few windows that suit you.')}
`,
});

/* ========================= more focus pages ============================= */
const WHERE = 'in person in Colorado Springs or over Zoom for Healthcare anywhere in Colorado';


const proseOrList = content => Array.isArray(content)
  ? `<ul class="ticks">\n        ${content.map(li => `<li>${li}</li>`).join('\n        ')}\n      </ul>`
  : content.split('\n\n').map(p => `<p>${p}</p>`).join('\n      ');

/* A section is [heading, content] for the plain reading column, or carries a
   third item naming a wider treatment: 'band', 'steps', 'duo', 'quote'. */
const special = ([h, content, type, lead]) => ({
  band: () => `
  <section class="section section--tint">
    <div class="wrap band2">
      <div><h2>${h}</h2>${lead ? `<p>${lead}</p>` : ''}</div>
      <div class="framed">${proseOrList(content)}</div>
    </div>
  </section>`,
  steps: () => `
  <section class="section section--spruce">
    <div class="wrap">
      <h2 class="center">${h}</h2>
      <ol class="steps">
        ${content.map(([t, d], i) => `<li><span class="steps__n">${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join('\n        ')}
      </ol>
    </div>
  </section>`,
  duo: () => `
  <section class="section section--tint">
    <div class="wrap duo">
      ${content.map(([t, d]) => `<div class="framed"><h2>${t}</h2>${proseOrList(d)}</div>`).join('\n      ')}
    </div>
  </section>`,
  quote: () => `
  <section class="pull">
    <p class="wrap">${content}</p>
  </section>`,
}[type]());

const flowSections = (intro, sections) => {
  const out = []; let buf = intro.map(p => `<p>${p}</p>`); let first = true;
  const flush = () => {
    if (!buf.length) return;
    out.push(`
  <section class="section flow"${first ? ' style="padding-top:0"' : ''}>
    <div class="wrap narrow">
      ${buf.join('\n      ')}
    </div>
  </section>`);
    buf = []; first = false;
  };
  for (const sec of sections) {
    if (sec[2]) { flush(); out.push(special(sec)); }
    else buf.push(`<h2>${sec[0]}</h2>\n      ${proseOrList(sec[1])}`);
  }
  flush();
  return out.join('\n');
};

const focusPage = ({ file, crumb, banner, bannerAlt, title, description, name, serviceType, h1, lede, intro, sections, faq, formHead, formBlurb, head }) => pages.push({
  file, crumb, banner, bannerAlt, title, description,
  schema: [{
    '@type': 'Service', name,
    provider: { '@id': SITE + '/#practice' },
    areaServed: [{ '@type': 'City', name: 'Colorado Springs' }, { '@type': 'State', name: 'Colorado' }],
    serviceType,
    url: SITE + '/' + file.replace(/\.html$/, ''),
    offers: { '@type': 'Offer', price: '100', priceCurrency: 'USD',
              description: '45 to 60 minute session, in person or by telehealth' }
  }, faqSchema(faq)],
  body: (head === 'split' ? `
  <section class="page-head page-head--split wrap">
    <div>
      <p class="eyebrow"><a href="services.html" style="color:inherit;text-decoration:none">Services</a></p>
      <h1>${h1}</h1>
    </div>
    <p class="lede">${lede}</p>
  </section>` : `
  <section class="page-head wrap">
    <p class="eyebrow"><a href="services.html" style="color:inherit;text-decoration:none">Services</a></p>
    <h1>${h1}</h1>
    <p class="lede">${lede}</p>
  </section>`) + `
${flowSections(intro, sections)}
${rateStrip}
${faqBlock('Common questions', faq.heading, faq)}

${contactForm(formHead, formBlurb)}
`,
});
const withHeading = (heading, qa) => Object.assign(qa, { heading });

focusPage({
  file: 'service-alcohol-counseling.html', crumb: 'Alcohol Counseling',
  banner: 'dusk', bannerAlt: 'Dusk over a mountain lake below the Maroon Bells, Colorado',
  title: 'Alcohol Counseling, Colorado Springs & Online | Cool Bird',
  description: 'Counseling for drinking that has crept up. Cut back or quit with Kelly Faus, LPC, LAC. In person in Colorado Springs or online anywhere in Colorado.',
  name: 'Alcohol Counseling', serviceType: 'Alcohol use counseling',
  h1: 'Alcohol Counseling',
  lede: 'For when the drinking has crept up and you&rsquo;d like to look at it honestly, with a Licensed Addiction Counselor and without a lecture.',
  intro: [
    'It rarely starts as a problem. It starts as two drinks to come down from the day, and at some point two turned into four, and the mornings got harder. Most people who contact me are still going to work and paying the bills. They&rsquo;ve just started doing math about their drinking that they didn&rsquo;t used to do.',
    'You don&rsquo;t need a label to come in. &ldquo;Alcoholic&rdquo; is a word some people find useful and others never use. What matters is whether drinking is costing you more than it gives you, and what you&rsquo;d like to do about that.',
  ],
  sections: [
    ['Signs it might be worth a conversation', [
      'You set limits for the night and regularly blow past them',
      'You think about the next drink more than you&rsquo;d like',
      'You&rsquo;ve started hiding how much, or getting defensive when someone asks',
      'Sleep, mood, or patience has gotten worse, and you suspect the drinking is part of it',
      'You&rsquo;ve tried a dry month and it was harder than you expected',
    ], 'band', 'None of these is a diagnosis. Two or three of them together is usually what gets someone to pick up the phone.'],
    ['Cutting back or quitting: you choose',
     'Some people want to stop completely. Others want to get back to drinking the way they did ten years ago. Both are reasonable places to start, and I work with both. We set a specific goal, try it in real life, and look at what happened without judgment. If moderation keeps not working, we talk about that plainly. <a href="blog-harm-reduction-or-abstinence.html">More on harm reduction and abstinence &rarr;</a>'],
    ['A word about stopping suddenly',
     'If you drink heavily every day, stopping all at once can be medically risky. Shakes, sweats, a racing heart, or seizures are reasons to involve a doctor, and I&rsquo;ll help you figure out whether you need medical support before you change anything.'],
    ['What we work on', [
      'What alcohol has been doing for you: sleep, stress, loneliness, social nerves',
      'The hours and situations where it&rsquo;s hardest to say no',
      'Other ways to end a workday that don&rsquo;t come in a glass',
      'What to tell friends, family, or a partner, if anything',
      'Whatever sits underneath, such as <a href="service-anxiety-counseling.html">anxiety</a>, <a href="service-depression-counseling.html">depression</a>, or <a href="service-grief-counseling.html">grief</a>',
    ]],
  ],
  faq: withHeading('About alcohol counseling', [
    ['Do I have to quit drinking to work with you?',
     'No. Abstinence is one good goal among several. If cutting back is where you are, that&rsquo;s where we start.'],
    ['Is this the same as rehab or AA?',
     'No. This is one-to-one outpatient counseling, usually once a week. Some people pair it with AA, SMART Recovery, or a medical provider, and some don&rsquo;t. If you need more support than weekly sessions, I&rsquo;ll say so and help you find it.'],
    ['Will anyone find out?',
     'Counseling is confidential, with a few legal exceptions I&rsquo;ll walk you through at the start. If you pay privately, nothing goes on record with an insurance company.'],
    ['I need an evaluation for court or work. Is that this?',
     'That starts with a <a href="service-assessment.html">substance use and mental health assessment</a>: one 60&ndash;90 minute session with written findings. Check with whoever referred you about their specific requirements.'],
  ]),
  formHead: 'Start with a conversation',
  formBlurb: 'The consultation is free and confidential, and it doesn&rsquo;t commit you to anything.',
});

focusPage({
  file: 'service-anxiety-counseling.html', crumb: 'Anxiety Counseling',
  banner: 'meadow', bannerAlt: 'A trail through a wildflower meadow near Crested Butte, Colorado',
  title: 'Anxiety Counseling, Colorado Springs & Online | Cool Bird',
  description: 'Counseling for anxiety, worry, and panic with Kelly Faus, MA, LPC, LAC. Practical tools you can use the same week. Colorado Springs or online in Colorado.',
  name: 'Anxiety Counseling', serviceType: 'Anxiety counseling',
  h1: 'Anxiety Counseling',
  lede: 'For the worry that won&rsquo;t shut off, the tight chest before an ordinary day, and the nights your mind runs laps.',
  intro: [
    'Anxiety is your body&rsquo;s alarm system doing its job too well. It was built for real danger, and it can&rsquo;t always tell a bear from an inbox. So you get the racing heart, the shallow breathing, and the dread, over things you know aren&rsquo;t emergencies.',
    'Knowing that doesn&rsquo;t make it stop. What helps is learning how your particular alarm works, what sets it off, and what brings it back down. That part is learnable.',
  ],
  sections: [
    ['How it tends to show up', [
      'Worry that jumps from one subject to the next and never finishes',
      'Panic: pounding heart, short breath, a sudden certainty that something is very wrong',
      'Avoiding calls, crowds, driving, or conversations you used to manage fine',
      'Irritability, a clenched jaw, a stomach that&rsquo;s always a little off',
      'A drink or two, or more, to take the edge off at night',
    ], 'band', 'Anxiety rarely announces itself. More often it looks like being tired, short-tempered, or busy all the time.'],
    ['When drinking or using is how you manage it',
     'A lot of people treat anxiety with alcohol or cannabis, because in the short run it works. The trouble is the rebound. The next day&rsquo;s anxiety is usually worse, which calls for more of the same. I&rsquo;m a Licensed Addiction Counselor as well as a Licensed Professional Counselor, so we can work on both sides of that loop in the same sessions. More on <a href="service-alcohol-counseling.html">alcohol counseling</a> and <a href="service-addiction-counseling.html">substance use counseling</a>.'],
    ['What we do about it', [
      ['Start with the body', 'You can&rsquo;t think your way out of a nervous system that is already in alarm. First you learn a few ways to slow it down that work in a meeting or a grocery line.'],
      ['Find the pattern', 'What you avoid, what you tell yourself, and what the worry is trying to protect you from. Once you can see it, it gets less convincing.'],
      ['Practice between sessions', 'You leave each session with one thing to try before the next. The <a href="blog-how-to-regulate-my-nervous-system.html">grounding strategies post</a> is a preview.'],
    ], 'steps'],
  ],
  faq: withHeading('About anxiety counseling', [
    ['How do I know if it&rsquo;s anxiety or just stress?',
     'Stress usually has a cause you can name and eases when the cause does. Anxiety tends to stick around after the deadline passes, or attach itself to whatever is next. If it&rsquo;s getting in the way of sleep, work, or the people you care about, it&rsquo;s worth talking to someone either way.'],
    ['Do you prescribe medication?',
     'No. I&rsquo;m a counselor, not a prescriber. If medication seems worth exploring, I&rsquo;ll say so, and I&rsquo;m glad to coordinate with your doctor or psychiatric provider.'],
    ['How long until I feel better?',
     'Many people notice some relief within the first few sessions, once they have a couple of tools that work. Changing the longer patterns takes more time. We check regularly on whether it&rsquo;s helping.'],
  ]),
  formHead: 'Take the first step',
  formBlurb: 'A line or two is enough. I reply within one business day, and the consultation is free.',
});

focusPage({
  file: 'service-depression-counseling.html', crumb: 'Depression Counseling',
  head: 'split',
  title: 'Depression Counseling, Colorado Springs & Online | Cool Bird',
  description: 'Counseling for depression, low mood, and burnout with Kelly Faus, MA, LPC, LAC. In person in Colorado Springs or online anywhere in Colorado.',
  name: 'Depression Counseling', serviceType: 'Depression counseling',
  h1: 'Depression Counseling',
  lede: 'For when everything takes more effort than it should, and the things that used to help have stopped helping.',
  intro: [
    'Depression isn&rsquo;t always sadness. For a lot of people it&rsquo;s flatness. The dishes pile up, texts go unanswered, and the things you used to enjoy feel like chores. You may be getting through the day fine from the outside and feel like you&rsquo;re wading through wet cement on the inside.',
  ],
  sections: [
    ['', 'Depression lies. It says this is just who you are now, that nothing will help, and that you&rsquo;d be a burden if you asked.', 'quote'],
    ['What it can look like', [
      'Tired no matter how much you sleep, or not sleeping at all',
      'Short-tempered and impatient, more than sad',
      'Pulling back from friends, family, and things you used to care about',
      'Trouble concentrating, deciding, or getting started',
      'Drinking or using more to feel something, or to feel nothing',
    ], 'band', 'It doesn&rsquo;t have to look like crying. For a lot of people, especially men, it looks like this.'],
    ['How counseling helps',
     'We start small and concrete. Depression shrinks a life, so the early work is often about getting a few things back on the calendar: sleep at regular hours, a walk, one person you answer. That isn&rsquo;t a cure. It gives you enough footing to do the rest.\n\nFrom there we look at what&rsquo;s feeding it. Sometimes that is a loss that was never grieved, or a job or relationship that&rsquo;s wearing you down. Sometimes it&rsquo;s years of being hard on yourself. And sometimes alcohol, which is a depressant, is doing more of the damage than it seems.'],
    ['If substances are part of the picture',
     'Depression and substance use feed each other, and it&rsquo;s often impossible to say which came first. You don&rsquo;t have to sort that out before you call. I&rsquo;m licensed for both, and we work on them together. See <a href="service-addiction-counseling.html">addiction and substance use counseling</a>.'],
  ],
  faq: withHeading('About depression counseling', [
    ['How do I know if I&rsquo;m depressed or just in a rough patch?',
     'If the low mood or loss of interest has lasted more than a couple of weeks and is affecting work, sleep, or relationships, it&rsquo;s worth a conversation. You don&rsquo;t need to be sure before you reach out.'],
    ['Do I need medication?',
     'Some people do well with counseling alone, and some do better with both. I don&rsquo;t prescribe, but I&rsquo;ll tell you honestly if I think a medication evaluation is worth your time, and I can coordinate with your prescriber.'],
    ['What if I&rsquo;m having thoughts of suicide?',
     'Tell me. It&rsquo;s more common than people think, and saying it out loud is usually a relief. If you&rsquo;re in danger right now, call or text <a href="tel:988">988</a>. The <a href="safety-plan.html">safety plan tool</a> on this site is something you can fill out on a steadier day.'],
  ]),
  formHead: 'Reach out when you can',
  formBlurb: 'It doesn&rsquo;t have to be well written. A sentence is plenty, and I reply within one business day.',
});

focusPage({
  file: 'service-trauma-counseling.html', crumb: 'Trauma Counseling',
  banner: 'haze', bannerAlt: 'Evening haze over a forested valley in the San Juan Mountains, Colorado',
  title: 'Trauma Counseling, Colorado Springs & Online | Cool Bird',
  description: 'Trauma counseling at your pace with Kelly Faus, MA, LPC, LAC, including trauma tied to substance use. In person in Colorado Springs or online in Colorado.',
  name: 'Trauma Counseling', serviceType: 'Trauma counseling',
  h1: 'Trauma Counseling',
  lede: 'For what happened, and for what it&rsquo;s still doing to your sleep, your temper, and your sense of being safe.',
  intro: [
    'Trauma isn&rsquo;t defined by the event. It&rsquo;s what stays in the body afterward: the startle at a slammed door, the scanning of every room, the nightmares, the numbness. It can come from one terrible day or from years of living on guard.',
    'Many people who come to me for substance use are also carrying something like this. Using often started as a way to get some quiet. That makes sense, and it&rsquo;s part of why I treat the two together.',
  ],
  sections: [
    ['You set the pace', [
      ['Steadier ground first', 'Sleeping better, getting through a trigger, feeling more in charge of your own reactions. That comes before anything else.'],
      ['Then the patterns', 'What sets you off, what you do to manage it, and what that costs you. Substance use belongs here if it&rsquo;s part of how you cope.'],
      ['The story, only if it helps', 'You won&rsquo;t be asked to tell all of it in the first session, or ever. Going back over what happened comes when you&rsquo;re ready, and only if it&rsquo;s useful.'],
    ], 'steps'],
    ['What it can look like', [
      'Being jumpy, watchful, or unable to relax even when things are fine',
      'Nightmares, or memories that arrive without warning',
      'Going numb or checking out, especially under stress',
      'Anger that comes on fast and feels bigger than the moment',
      'Steering around places, people, or subjects that bring it back',
      'Drinking or using to sleep, to calm down, or to not feel',
    ], 'band', 'You don&rsquo;t need all of these, and you don&rsquo;t need the word trauma, for this to be worth a call.'],
    ['What we work on', [
      'Skills to bring your body down when it goes into alarm',
      'Understanding your triggers so they stop ambushing you',
      'The guilt and shame that tend to attach themselves to trauma',
      'Substance use, if it&rsquo;s been part of how you cope: <a href="service-addiction-counseling.html">in the same sessions</a>',
      'Rebuilding trust in other people and in your own judgment',
    ]],
  ],
  faq: withHeading('About trauma counseling', [
    ['Do I have to talk about what happened?',
     'Not until you want to, and not in more detail than is useful. Plenty of good trauma work happens without retelling everything.'],
    ['What if I&rsquo;m not sure it counts as trauma?',
     'You don&rsquo;t have to decide that beforehand. If something from the past is still affecting how you sleep, react, or relate to people, it&rsquo;s worth looking at, whatever it gets called.'],
    ['Can I work on trauma while I&rsquo;m still drinking or using?',
     'Yes. Waiting until you&rsquo;re sober to deal with the reason you use doesn&rsquo;t work for most people. We work on both, in an order that keeps you steady.'],
  ]),
  formHead: 'When you&rsquo;re ready',
  formBlurb: 'You don&rsquo;t need to explain anything here. Just say you&rsquo;d like to talk, and I&rsquo;ll reply within one business day.',
});

focusPage({
  file: 'service-anger-counseling.html', crumb: 'Anger Counseling',
  head: 'split',
  title: 'Anger Counseling, Colorado Springs & Online | Cool Bird',
  description: 'One-to-one counseling for anger and a short fuse with Kelly Faus, MA, LPC, LAC. In person in Colorado Springs or online anywhere in Colorado.',
  name: 'Anger Counseling', serviceType: 'Anger counseling',
  h1: 'Anger Counseling',
  lede: 'For the short fuse, the things you said and can&rsquo;t take back, and the feeling that it&rsquo;s getting harder to keep a lid on.',
  intro: [
    'Anger isn&rsquo;t the problem. It&rsquo;s information: something feels unfair, threatening, or out of your control. The problem is what happens in the next ten seconds, and what it costs you at home and at work.',
    'Most people who come in for anger aren&rsquo;t angry people. They&rsquo;re tired, stretched thin, and often hurting about something else entirely. Anger is just the feeling that makes it to the surface.',
  ],
  sections: [
    ['Signs it&rsquo;s worth working on', [
      'People close to you have started choosing their words carefully around you',
      'You go from fine to furious faster than you can track',
      'You&rsquo;ve broken something, punched a wall, or driven in a way that scared you',
      'It&rsquo;s worse when you&rsquo;ve been drinking',
      'The anger is followed by shame, and then it happens again',
    ]],
    ['Anger feels instant. It has four steps.', [
      ['Trigger', 'Something happens. A tone of voice, a car cutting in, a kid not listening for the fifth time.'],
      ['Story', 'You tell yourself what it means: they don&rsquo;t respect me, nobody listens, here we go again.'],
      ['Surge', 'Heat, tight jaw, heart rate up. Your body is ready for a fight before you&rsquo;ve decided anything.'],
      ['Reaction', 'What you say or do in the next ten seconds, and what it costs you afterward.'],
    ], 'steps'],
    ['Where we step in',
     'Once you can see the steps, you have places to interrupt them. You&rsquo;ll learn to catch the surge early and take a real pause, the kind that works in the middle of an argument.\n\nThen we look underneath. Anger often sits on top of grief, fear, shame, or old hurt, and it loses a lot of its force once those get some attention.'],
    ['Anger and drinking',
     'Alcohol lowers the threshold for almost everyone. If most of your worst moments happened after a few drinks, that&rsquo;s worth looking at directly, and it&rsquo;s work I do every week. See <a href="service-alcohol-counseling.html">alcohol counseling</a>.'],
  ],
  faq: withHeading('About anger counseling', [
    ['Is this an anger management class?',
     'No. This is private, one-to-one counseling. If a court or employer requires a specific certified class or a set number of hours, check their requirements first, and ask me whether what I offer will meet them.'],
    ['My partner says I need this. I&rsquo;m not sure I agree.',
     'That&rsquo;s a fine place to start. Come in and we&rsquo;ll look at it together. You may find the anger is about something that deserves attention in its own right.'],
    ['Do you see teens for anger?',
     'Older teens, yes, about 15 and up, when they want to work on it themselves. More on <a href="service-teen-counseling.html">counseling for older teens</a>.'],
  ]),
  formHead: 'Talk it through',
  formBlurb: 'The consultation is free and confidential. I reply within one business day.',
});

focusPage({
  file: 'service-codependency-family-counseling.html', crumb: 'Codependency & Families',
  banner: 'town', bannerAlt: 'A small mountain town in a valley of turning aspens, Colorado',
  title: 'Codependency & Family Addiction Counseling | Cool Bird',
  description: 'Counseling for people who love someone with an addiction. Boundaries, enabling, and your own wellbeing. Colorado Springs or online anywhere in Colorado.',
  name: 'Codependency and Family Counseling', serviceType: 'Codependency counseling',
  h1: 'Codependency &amp; Loving Someone Who Uses',
  lede: 'For partners, parents, and adult children of people who drink or use. You get to have support too, whether or not they ever get help.',
  intro: [
    'You check their location. You count the bottles. You&rsquo;ve covered for them with their boss, lent money you knew you wouldn&rsquo;t see again, and lain awake rehearsing the conversation that will finally get through.',
    'When someone you love is in trouble with alcohol or drugs, your whole life can end up organized around theirs. That&rsquo;s what people usually mean by codependency.',
  ],
  sections: [
    ['', 'It isn&rsquo;t a character flaw. It&rsquo;s what caring about someone looks like after years of crisis.', 'quote'],
    ['What this work is',
     'These are individual sessions for you. I don&rsquo;t need the person you&rsquo;re worried about to come in, agree they have a problem, or even know you&rsquo;re here. I&rsquo;ve spent my career on the treatment side of addiction, so I can tell you plainly what tends to help, what tends to backfire, and what is outside your control.'],
    ['What we work on', [
      'The difference between helping and enabling, in your actual situation',
      'Boundaries you can hold, and what to do when they&rsquo;re tested',
      'How to talk to them about their use in a way that has a chance of landing',
      'The guilt, anger, and grief of watching someone you love change',
      'Getting your own sleep, health, money, and friendships back',
      'Deciding whether to stay, leave, or wait, on your own timeline',
    ], 'band', 'You set the agenda. Most people start with whatever happened last weekend.'],
    ['If you grew up with it',
     'Adults who were raised around addiction often carry the same habits into every relationship: reading the room, keeping the peace, taking care of everyone first. If that sounds familiar, this is a good place to work on it, even if the person who drank is long gone.'],
  ],
  faq: withHeading('About codependency and family support', [
    ['Can you make them get help?',
     'No, and neither can you. That&rsquo;s the hard part. What you can do is change how you respond, which sometimes changes the whole pattern, and always changes how you feel.'],
    ['Do you see couples or families together?',
     'Usually not. This is one-to-one work. Once in a while I&rsquo;ll bring a partner or family member in for a single session, when a client asks for it and it makes clinical sense.'],
    ['Should I also go to Al-Anon?',
     'Many people find it helpful alongside counseling, and some don&rsquo;t. The <a href="resources.html">resources page</a> has meeting finders for Al-Anon and other groups.'],
    ['What if they&rsquo;re in danger right now?',
     'For a medical emergency or overdose, call 911. For a mental health crisis, call or text <a href="tel:988">988</a>, which also takes calls from worried family members.'],
  ]),
  formHead: 'This one is for you',
  formBlurb: 'Tell me a little about what&rsquo;s going on. I reply within one business day, and the consultation is free.',
});

focusPage({
  file: 'service-teen-counseling.html', crumb: 'Counseling for Older Teens',
  banner: 'bloom', bannerAlt: 'Yellow wildflowers on a mountainside in the Colorado high country',
  title: 'Counseling for Older Teens (15+) in Colorado | Cool Bird',
  description: 'Counseling for older teens, 15 and up, who want to talk to someone about substance use, anxiety, low mood, grief, or anger. Colorado Springs or online.',
  name: 'Counseling for Older Teens', serviceType: 'Counseling for older adolescents',
  h1: 'Counseling for Older Teens',
  lede: 'Most of my clients are adults. I also work with older teens, about 15 and up, when they want to talk to someone themselves.',
  intro: [
    'That last part matters. Counseling goes somewhere when the person in the chair chose to be there. So I take on teen clients when the teen is interested, not only the parent.',
  ],
  sections: [
    ['', [
      ['If you&rsquo;re the teenager', 'If you&rsquo;re reading this because you want to talk to someone, good. You don&rsquo;t need to have it figured out first.\n\nI&rsquo;m not going to lecture you, and I&rsquo;m not going to pretend I already know what&rsquo;s going on with you. What you tell me mostly stays with me. The exceptions are about safety, and I&rsquo;ll explain them before you say anything.'],
      ['If you&rsquo;re the parent', 'You may have found a vape pen, smelled something on a jacket, or watched a kid who used to talk to you close the door and stay behind it.\n\nThe best first step is to ask whether they&rsquo;d be willing to talk to someone, and to show them this page. If they say yes, reach out. If they say no, you can still contact me and we&rsquo;ll talk through your options.'],
    ], 'duo'],
    ['What older teens come in for', [
      'Vaping, cannabis, alcohol, or pills, from experimenting to &ldquo;it&rsquo;s gotten away from me&rdquo;',
      'Anxiety, panic, and school pressure',
      'Low mood, pulling away, or losing interest in things',
      'Grief after the death of a parent, friend, grandparent, or pet',
      'Anger, fights at home, and trouble at school',
    ]],
    ['How I work',
     'The same way I work with adults: straight talk, no panic about substance use, and goals the client sets. I&rsquo;m a Licensed Addiction Counselor as well as a Licensed Professional Counselor, so I can tell the difference between experimenting and a problem that&rsquo;s forming, and I&rsquo;ll say which one I think I&rsquo;m seeing.'],
    ['For parents: what stays private',
     'Counseling only works if a teen can speak freely, so most of what&rsquo;s said in session stays there. Safety is the exception. If I&rsquo;m worried about your child&rsquo;s safety, you will hear from me. We go over exactly how this works together, with your teen in the room, before we start.'],
  ],
  faq: withHeading('About counseling for older teens', [
    ['What ages do you see?',
     'About 15 and up. Reach out with your teen&rsquo;s age and what&rsquo;s going on, and I&rsquo;ll tell you honestly whether I&rsquo;m a good fit. If I&rsquo;m not, I&rsquo;ll try to point you to someone who is.'],
    ['My teen doesn&rsquo;t want to come. Now what?',
     'Then I&rsquo;m probably not the right place to start, because I work with teens who want to be here. You&rsquo;re welcome to reach out anyway. I can suggest other options, including counselors who work mainly with adolescents and families.'],
    ['Is it in person or online?',
     'Either. Some teens open up more easily in the room, and some do better on a screen from their own bedroom. Both are available.'],
    ['The school or a court asked for an evaluation.',
     'That starts with a <a href="service-assessment.html">substance use and mental health assessment</a>, with written findings afterward. Check whether the school or court has specific requirements.'],
  ]),
  formHead: 'Start with a conversation',
  formBlurb: 'Teens or parents can reach out. Please keep details brief here; we&rsquo;ll talk through the rest once we connect.',
});

const ONLINE_FAQ = [
  ['Do you offer in-person sessions?',
   'Yes. In-person sessions are available by appointment at my <a href="counseling-colorado-springs.html">office in Colorado Springs</a>. Everything else on this page is about meeting by video.'],
  ['Can an assessment be done online?',
   'Yes. The <a href="service-assessment.html">substance use and mental health assessment</a> is one 60&ndash;90 minute telehealth session, with written findings afterward. If a court or employer referred you, check whether they have any requirements about how the evaluation is done.'],
  ['How private is a video session?',
   'The platform is Zoom for Healthcare, and your side of the privacy is the room you pick. A closed door and headphones go a long way. So does a parked car.'],
  ['How soon can I start?',
   'Same-week openings are available. Send a note with a few windows that work for you and I&rsquo;ll reply within one business day with times that match.'],
];

const onlineRow = (href, name, meta, text, last) => `
        <div class="doc-row"${last ? ' style="border-bottom:0"' : ''}>
          <div class="doc-row__text">
            <strong>${name}</strong>
            <span>${meta}. ${text}</span>
          </div>
          <a class="tag" href="${href}">Details</a>
        </div>`;

pages.push({
  file: 'online-therapy-colorado.html', crumb: 'Online Therapy in Colorado',
  banner: 'canyon', bannerAlt: 'The Black Canyon of the Gunnison on Colorado&rsquo;s Western Slope',
  title: 'Online Therapy Anywhere in Colorado | Cool Bird Counseling',
  description: 'Online therapy and addiction counseling on Zoom for Healthcare for adults and older teens anywhere in Colorado, from Denver to the Western Slope. Same-week openings.',
  schema: [{
    '@type': 'Service', name: 'Online Therapy in Colorado',
    provider: { '@id': SITE + '/#practice' },
    areaServed: { '@type': 'State', name: 'Colorado' },
    serviceType: 'Telehealth counseling',
    url: SITE + '/online-therapy-colorado',
    availableChannel: { '@type': 'ServiceChannel', name: 'Zoom for Healthcare',
                        serviceUrl: SITE + '/contact' },
  }, faqSchema(ONLINE_FAQ)],
  body: `
  <section class="page-head wrap">
    <p class="eyebrow">Telehealth</p>
    <h1>Online therapy from anywhere in Colorado.</h1>
    <p class="lede">Online sessions happen over Zoom for Healthcare, so the commute from Durango is the same as the commute from Capitol Hill: none.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap narrow stack">
      <p>I&rsquo;m a Licensed Professional Counselor and Licensed Addiction Counselor in Colorado, and most of my sessions happen by video. If you&rsquo;re physically in Colorado at the time of the session, I can see you. If you&rsquo;d rather sit in the same room, I also have an <a href="counseling-colorado-springs.html">office in Colorado Springs</a>.</p>
      <p>That covers a lot of ground. The Front Range, from Fort Collins down to Pueblo. Mountain towns where the closest counselor might be over a pass. The Western Slope, from Grand Junction to Durango. The Eastern Plains, where an hour each way to an office isn&rsquo;t unusual.</p>
      <p>Same rates and the same counselor, wherever you log in from.</p>

      <h2 style="margin-top:2.5rem">Why people choose video</h2>
      <ul class="ticks">
        <li>No drive, no waiting room, and nobody you know in the parking lot</li>
        <li>A lunch-hour session fits in an actual lunch hour</li>
        <li>Snow on the pass, a sick kid, or a car in the shop doesn&rsquo;t cancel the week</li>
        <li>For a lot of people, hard things are easier to say from their own living room</li>
      </ul>

      <h2 style="margin-top:2.5rem">What you need on your end</h2>
      <ul class="ticks">
        <li>A private spot where you can talk freely. A home office works. So does a bedroom with the door shut, or a parked car between obligations.</li>
        <li>A working internet connection and a phone or computer with a camera</li>
        <li>To be in Colorado for the session itself. If you&rsquo;ll be traveling out of state on a session day, tell me ahead of time.</li>
      </ul>
    </div>
  </section>

  <section class="section section--tint">
    <div class="wrap narrow">
      <h2 class="center">Everything I offer is available online</h2>
      <div class="framed" style="margin-top:2rem">${[
        onlineRow('service-individual-psychotherapy.html', 'Individual Psychotherapy', '45&ndash;60 minutes',
          'Ongoing counseling for substance use, grief, depression, anxiety, trauma, anger, and codependency.'),
        onlineRow('service-addiction-counseling.html', 'Addiction &amp; Substance Use Counseling', '45&ndash;60 minutes',
          'Harm reduction or abstinence, with a Licensed Addiction Counselor.'),
        onlineRow('service-grief-counseling.html', 'Grief Counseling', '45&ndash;60 minutes',
          'Including loss to overdose or suicide.'),
        onlineRow('service-pet-loss-grief.html', 'Pet Loss Grief Counseling', '45&ndash;60 minutes',
          'After the death of a dog, cat, horse, or other companion animal.'),
        onlineRow('service-assessment.html', 'Substance Use &amp; Mental Health Assessment', '60&ndash;90 minutes',
          'Written findings and level-of-care recommendations.'),
        onlineRow('service-clinical-supervision.html', 'Clinical Supervision', 'Rate on request',
          'For graduate interns, pre-licensed clinicians, and peer recovery coaches.', true),
      ].join('')}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap narrow stack">
      <h2>Privacy on a video call</h2>
      <p>Sessions run on Zoom for Healthcare, not the everyday version of Zoom. Intake forms and consents arrive by secure link before the first session, including a telehealth consent that covers what we do if a connection drops mid-sentence.</p>
      <p>Please keep clinical details out of email and the contact form. Once we connect, we move to a secure channel.</p>
      <p class="callout">
        Not sure what a first session looks like on screen? <a href="blog-first-counseling-session.html">Here&rsquo;s the actual shape of it &rarr;</a>
      </p>
    </div>
  </section>
${faqBlock('Common questions', 'About online sessions', ONLINE_FAQ)}

${contactForm('Pick a time that works', 'Mention a few windows that suit you and I&rsquo;ll send times that match.')}
`,
});

/* ================================ FAQ ================================== */
pages.push({
  file: 'faq.html', crumb: 'FAQ',
  title: 'Counseling FAQ | Cool Bird Counseling, Colorado',
  description: 'Costs, insurance, telehealth, first sessions, assessments, supervision, and crisis resources: straight answers about counseling with Kelly Faus, MA, LPC, LAC.',
  schema: [{"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "Do you take insurance?", "acceptedAnswer": {"@type": "Answer", "text": "Network participation changes from time to time, so the honest answer is: ask me. Many people choose private pay because it allows for flexibility and confidentiality, free from restrictions, diagnoses, or other information on record with an insurance company."}}, {"@type": "Question", "name": "How much does a session cost?", "acceptedAnswer": {"@type": "Answer", "text": "Individual psychotherapy is $100 for a 45 to 60 minute session. A substance use and mental health assessment is $150 for a 60 to 90 minute session. Clinical supervision is quoted on request."}}, {"@type": "Question", "name": "Are sessions in person or online?", "acceptedAnswer": {"@type": "Answer", "text": "All sessions are conducted virtually via Zoom for Healthcare. That means no commute and no waiting room, and it means I can see clients anywhere in Colorado, from Denver to the Western Slope."}}, {"@type": "Question", "name": "Do I have to want to quit drinking or using to work with you?", "acceptedAnswer": {"@type": "Answer", "text": "No. Abstinence is one good goal among several. If harm reduction is where you are, that is where we start. I am not going to hand you a verdict on your use before we have even talked about it."}}, {"@type": "Question", "name": "What happens in a first session?", "acceptedAnswer": {"@type": "Answer", "text": "Mostly history and orientation: what brought you here, what you have already tried, what you want to be different, and how we will know it is working. You do not need to prepare anything or explain everything up front."}}, {"@type": "Question", "name": "How long will I be in therapy?", "acceptedAnswer": {"@type": "Answer", "text": "Most people start weekly and taper as things steady out. Some people come for a few months around a specific crisis; others stay longer. You set the goals, and we revisit whether it is still working."}}, {"@type": "Question", "name": "Do you work with teenagers?", "acceptedAnswer": {"@type": "Answer", "text": "Most of my clients are adults. I also see older teens, about 15 and up, when they want to come in themselves."}}, {"@type": "Question", "name": "Can you provide a court-ordered assessment?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Substance use and mental health assessments are frequently requested by courts, probation, employers, and licensing boards. You receive written findings with level-of-care recommendations, released only where you authorize it in writing."}}, {"@type": "Question", "name": "Do you offer supervision for CAC certification?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. I supervise graduate interns, pre-licensed professionals, and peer recovery coaches, and CAC Core Curriculum credit is available where applicable."}}, {"@type": "Question", "name": "What if I am in crisis right now?", "acceptedAnswer": {"@type": "Answer", "text": "Call or text 988 to reach the Suicide & Crisis Lifeline, answered in Colorado 24 hours a day. If you are in immediate danger, call 911. This website is not a crisis service and messages here are not monitored around the clock."}}, {"@type": "Question", "name": "What is a Good Faith Estimate?", "acceptedAnswer": {"@type": "Answer", "text": "Under the No Surprises Act, clients who are uninsured or not using insurance have the right to a written estimate of expected costs before care begins. One is provided to qualifying clients and to anyone else on request."}}, {"@type": "Question", "name": "How do I get started?", "acceptedAnswer": {"@type": "Answer", "text": "Send a note through the contact page, email kelly@coolbirdcounseling.com, or call (303) 351-1068. I reply within one business day, and the consultation is free with no obligation to book."}}]}],
  body: `
  <section class="page-head wrap">
    <p class="eyebrow">FAQ</p>
    <h1>Questions people actually ask.</h1>
    <p class="lede">If yours isn&rsquo;t here, just ask. I reply within one business day.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap narrow">
      <div class="framed">
        <div class="doc-row" style="display:block">
          <h3 style="font-size:1.125rem;margin-bottom:.35em">Do you take insurance?</h3>
          <p style="font-size:.9375rem;margin:0">Network participation changes from time to time, so the honest answer is: ask me. Many people choose private pay because it allows for flexibility and confidentiality, free from restrictions, diagnoses, or other information on record with an insurance company.</p>
        </div>
        <div class="doc-row" style="display:block">
          <h3 style="font-size:1.125rem;margin-bottom:.35em">How much does a session cost?</h3>
          <p style="font-size:.9375rem;margin:0">Individual psychotherapy is $100 for a 45&ndash;60 minute session. A substance use and mental health assessment is $150 for a 60&ndash;90 minute session. Clinical supervision is quoted on request.</p>
        </div>
        <div class="doc-row" style="display:block">
          <h3 style="font-size:1.125rem;margin-bottom:.35em">Are sessions in person or online?</h3>
          <p style="font-size:.9375rem;margin:0">Sessions are conducted in-person in Colorado Springs or virtually via Zoom for Healthcare. Telehealth means no commute and no waiting room, and it means I can see clients anywhere in Colorado, from Denver to the Western Slope. <a href="online-therapy-colorado.html">More on online sessions</a>.</p>
        </div>
        <div class="doc-row" style="display:block">
          <h3 style="font-size:1.125rem;margin-bottom:.35em">Do I have to want to quit drinking or using to work with you?</h3>
          <p style="font-size:.9375rem;margin:0">No. Abstinence is one good goal among several. If harm reduction is where you are, that is where we start. I am not going to hand you a verdict on your use before we have even talked about it.</p>
        </div>
        <div class="doc-row" style="display:block">
          <h3 style="font-size:1.125rem;margin-bottom:.35em">What happens in a first session?</h3>
          <p style="font-size:.9375rem;margin:0">Mostly history and orientation: what brought you here, what you have already tried, what you want to be different, and how we will know it is working. You do not need to prepare anything or explain everything up front.</p>
        </div>
        <div class="doc-row" style="display:block">
          <h3 style="font-size:1.125rem;margin-bottom:.35em">How long will I be in therapy?</h3>
          <p style="font-size:.9375rem;margin:0">Most people start weekly and taper as things steady out. Some people come for a few months around a specific crisis; others stay longer. You set the goals, and we revisit whether it is still working.</p>
        </div>
        <div class="doc-row" style="display:block">
          <h3 style="font-size:1.125rem;margin-bottom:.35em">Do you work with teenagers?</h3>
          <p style="font-size:.9375rem;margin:0">Most of my clients are adults. I also see older teens, about 15 and up, when they want to come in themselves.</p>
        </div>
        <div class="doc-row" style="display:block">
          <h3 style="font-size:1.125rem;margin-bottom:.35em">Can you provide a court-ordered assessment?</h3>
          <p style="font-size:.9375rem;margin:0">Yes. Substance use and mental health assessments are frequently requested by courts, probation, employers, and licensing boards. You receive written findings with level-of-care recommendations, released only where you authorize it in writing.</p>
        </div>
        <div class="doc-row" style="display:block">
          <h3 style="font-size:1.125rem;margin-bottom:.35em">Do you offer supervision for CAC certification?</h3>
          <p style="font-size:.9375rem;margin:0">Yes. I supervise graduate interns, pre-licensed professionals, and peer recovery coaches, and CAC Core Curriculum credit is available where applicable.</p>
        </div>
        <div class="doc-row" style="display:block">
          <h3 style="font-size:1.125rem;margin-bottom:.35em">What if I am in crisis right now?</h3>
          <p style="font-size:.9375rem;margin:0">Call or text 988 to reach the Suicide &amp; Crisis Lifeline, answered in Colorado 24 hours a day. If you are in immediate danger, call 911. This website is not a crisis service and messages here are not monitored around the clock.</p>
        </div>
        <div class="doc-row" style="display:block">
          <h3 style="font-size:1.125rem;margin-bottom:.35em">What is a Good Faith Estimate?</h3>
          <p style="font-size:.9375rem;margin:0">Under the No Surprises Act, clients who are uninsured or not using insurance have the right to a written estimate of expected costs before care begins. One is provided to qualifying clients and to anyone else on request.</p>
        </div>
        <div class="doc-row" style="display:block">
          <h3 style="font-size:1.125rem;margin-bottom:.35em">How do I get started?</h3>
          <p style="font-size:.9375rem;margin:0">Send a note through the contact page, email kelly@coolbirdcounseling.com, or call (303) 351-1068. I reply within one business day, and the consultation is free with no obligation to book.</p>
        </div>
      </div>
    </div>
  </section>

${contactForm('Still have a question?', 'Ask directly. No obligation, no sales pitch.')}
`,
});


/* ================================ BLOG ================================= */
/* Posts live as markdown in content/posts/ so TinaCMS can edit them.
   Re-run `node build.js` (Tina does this automatically) to regenerate. */
function parsePosts() {
  const dir = path.join(OUT, 'content', 'posts');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(f => {
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    const fm = {}, meta = m ? m[1] : '', body = m ? m[2] : raw;
    /* Frontmatter is written by two different hands: by us, and by TinaCMS
       when Kelly saves. Tina emits YAML block lists and full ISO datetimes,
       so both shapes have to parse or her edits silently drop fields. */
    /* YAML scalars: a single-quoted string escapes an apostrophe by doubling
       it, so Tina writes  'You don''t need...'  and a naive strip of the outer
       quotes leaves don''t in the meta description. */
    const unquote = (t) => {
      const v = t.trim();
      if (/^'.*'$/s.test(v)) return v.slice(1, -1).replace(/''/g, "'");
      if (/^".*"$/s.test(v)) return v.slice(1, -1).replace(/\\"/g, '"');
      return v;
    };
    const lines = meta.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const kv = lines[i].match(/^(\w+):\s*(.*)$/);
      if (!kv) continue;
      const key = kv[1];
      let v = kv[2].trim();
      if (v === '') {
        // YAML block list:  tags:\n  - recovery\n  - grief
        const items = [];
        while (i + 1 < lines.length && /^\s*-\s+/.test(lines[i + 1])) {
          items.push(unquote(lines[++i].replace(/^\s*-\s+/, '')));
        }
        fm[key] = items.length ? items : '';
      } else if (v.startsWith('[')) {
        fm[key] = v.slice(1, -1).split(',').map(unquote).filter(Boolean);
      } else {
        fm[key] = unquote(v);
      }
    }
    fm.slug = fm.slug || f.replace(/\.md$/, '');
    fm.file = 'blog-' + fm.slug + '.html';
    fm.md = body.trim();
    // Tina's datetime field stores a full ISO string; our date helpers and the
    // BlogPosting schema both want a plain YYYY-MM-DD.
    fm.date = String(fm.date || '').slice(0, 10);
    // Tina writes `published: true|false`. Anything without the field is
    // treated as published so existing posts keep working.
    fm.published = String(fm.published === undefined ? 'true' : fm.published) === 'true';
    return fm;
  })
  .filter(pg => {
    if (!pg.published) console.log('skipping unpublished post: ' + pg.slug);
    return pg.published;
  })
  .sort((a, b) => (a.date < b.date ? 1 : -1));
}

/* minimal markdown → HTML: headings, bold, italic, links, paragraphs */
function mdToHtml(md) {
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inline = t => esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+?)\*/g, '$1<em>$2</em>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
    .replace(/ — /g, ' &mdash; ');
  return md.split(/\n{2,}/).map(block => {
    const b = block.trim();
    if (!b) return '';
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(b)) return '<hr>';
    if (b.startsWith('### ')) return `<h3 style="margin-top:2rem">${inline(b.slice(4))}</h3>`;
    if (b.startsWith('## ')) return `<h2 style="margin-top:2.5rem">${inline(b.slice(3))}</h2>`;
    if (b.startsWith('# ')) return `<h2>${inline(b.slice(2))}</h2>`;
    if (/^>\s?/.test(b)) {
      return `<blockquote>${inline(b.split('\n').map(l => l.replace(/^>\s?/, '')).join(' '))}</blockquote>`;
    }
    /* Tina's rich-text editor produces real markdown lists. Without these two
       branches a bulleted list renders as one paragraph full of hyphens. */
    if (/^[-*+]\s+/.test(b)) {
      const items = b.split('\n').filter(l => /^\s*[-*+]\s+/.test(l))
        .map(l => `<li>${inline(l.replace(/^\s*[-*+]\s+/, ''))}</li>`).join('');
      return `<ul>${items}</ul>`;
    }
    if (/^\d+[.)]\s+/.test(b)) {
      const items = b.split('\n').filter(l => /^\s*\d+[.)]\s+/.test(l))
        .map(l => `<li>${inline(l.replace(/^\s*\d+[.)]\s+/, ''))}</li>`).join('');
      return `<ol>${items}</ol>`;
    }
    return `<p>${inline(b).replace(/\n/g, ' ')}</p>`;
  }).filter(Boolean).join('\n      ');
}

const POSTS = parsePosts();

/* Each post points back to the service it belongs with. Posts Kelly adds
   later fall back on their tags, then on the services overview. */
const POST_SERVICE = {
  'harm-reduction-or-abstinence':     ['service-addiction-counseling.html', 'addiction and substance use counseling'],
  'first-counseling-session':         ['service-individual-psychotherapy.html', 'individual psychotherapy'],
  'how-to-regulate-my-nervous-system':['service-individual-psychotherapy.html', 'individual psychotherapy'],
};
const serviceFor = (post) => {
  if (POST_SERVICE[post.slug]) return POST_SERVICE[post.slug];
  const tags = [].concat(post.tags || []).join(' ').toLowerCase();
  if (/addiction|recovery|substance|harm reduction|alcohol|drug/.test(tags))
    return ['service-addiction-counseling.html', 'addiction and substance use counseling'];
  if (/grief|loss|bereave/.test(tags)) return ['service-grief-counseling.html', 'grief counseling'];
  return ['services.html', 'services and rates'];
};
const prettyDate = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US',
  { year: 'numeric', month: 'long', day: 'numeric' });

POSTS.forEach(post => {
  pages.push({
    file: post.file,
    banner: post.hero, bannerAlt: post.heroAlt,
    title: post.title,
    description: post.description,
    schema: [{
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      author: { '@id': SITE + '/#kelly' },
      publisher: { '@id': SITE + '/#practice' },
      // Google needs an image for article rich results; use the post's banner photo.
      image: SITE + '/assets/' + (post.hero && fs.existsSync(path.join(__dirname, 'assets', 'co-' + post.hero + '.webp'))
        ? 'co-' + post.hero + '.webp' : 'og-card.jpg'),
      mainEntityOfPage: SITE + '/' + post.file.replace(/\.html$/, ''),
      keywords: [].concat(post.tags || []).join(', '),
    }],
    body: `
  <section class="page-head wrap">
    <p class="eyebrow"><a href="blog.html" style="color:inherit;text-decoration:none">Blog</a></p>
    <h1>${post.title}</h1>
    <p class="lede">${prettyDate(post.date)}${(post.tags || []).length ? ' &middot; ' + [].concat(post.tags).join(', ') : ''}</p>
  </section>

  <article class="section" style="padding-top:0">
    <div class="wrap narrow">
      ${mdToHtml(post.md)}
      <p class="callout" style="margin-top:3rem">
        Kelly Faus, MA, LPC, LAC is an addiction and mental health counselor serving clients in-person in Colorado Springs or
        throughout Colorado by telehealth. More on <a href="${serviceFor(post)[0]}">${serviceFor(post)[1]}</a>,
        or <a href="contact.html">book a free consultation &rarr;</a>
      </p>
    </div>
  </article>

${contactForm('Start with a conversation', 'A short conversation costs nothing and commits you to nothing.')}
`,
  });
});

pages.push({
  file: 'blog.html',
  title: 'Blog | Cool Bird Counseling, Colorado',
  description: 'Plain-language writing on addiction, recovery, grief, and mental health from Kelly Faus, MA, LPC, LAC, a counselor serving clients in Colorado Springs and throughout Colorado.',
  schema: [{ '@type': 'Blog', name: 'Cool Bird Counseling Blog', url: SITE + '/blog',
             author: { '@id': SITE + '/#kelly' } }],
  body: `
  <section class="page-head wrap">
    <p class="eyebrow">Blog</p>
    <h1>Notes from the practice.</h1>
    <p class="lede">Plain writing on addiction, recovery, grief, and getting started: the things people ask about before they ever pick up the phone.</p>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap narrow">
      ${POSTS.map(post => `
      <article class="framed" style="margin-bottom:1.5rem">
        <p class="eyebrow" style="margin-bottom:.5rem">${prettyDate(post.date)}</p>
        <h2 style="font-size:clamp(1.375rem,2.6vw,1.75rem)"><a href="${post.file}" style="color:var(--ink);text-decoration:none">${post.title}</a></h2>
        <p style="font-size:.9375rem">${post.description}</p>
        <p style="margin-top:1.25rem"><a href="${post.file}">Read it &rarr;</a></p>
      </article>`).join('\n')}
    </div>
  </section>

${contactForm('Rather just talk?', 'Reading only gets you so far. The consultation is free.')}
`,
});


/* ============================ LEGAL PAGES ============================== */
const legalWrap = (eyebrow, h1, lede, body) => `
  <section class="page-head wrap">
    <p class="eyebrow">${eyebrow}</p>
    <h1>${h1}</h1>
    <p class="lede">${lede}</p>
  </section>
  <section class="section" style="padding-top:0">
    <div class="wrap narrow stack">${body}</div>
  </section>`;

pages.push({
  file: 'privacy-policy.html',
  title: 'Privacy Policy | Cool Bird Counseling',
  description: 'How Cool Bird Counseling LLC handles information collected through this website, and how that differs from protected health information covered by HIPAA.',
  body: legalWrap('Privacy Policy', 'Privacy Policy',
    `Last updated ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}.`, `
      <p class="callout">
        <strong>This policy covers the website only.</strong> Protected health information created
        in the course of treatment is governed separately by the
        <a href="assets/cool-bird-hipaa-notice.pdf">Notice of Privacy Practices</a>, which you
        receive before your first session.
      </p>

      <h2>What this site collects</h2>
      <p>
        If you use the contact form, I receive the name, email address, phone number, and message
        you submit. That information is used to respond to you and to schedule care. It is not sold,
        rented, or shared for marketing, ever.
      </p>
      <p>
        The site uses Google Analytics to understand which pages people find useful. It records
        aggregate information such as page views, approximate region, and referring site, and it
        sets a cookie in your browser to recognize repeat visits. Google Analytics does not store
        IP addresses, and this site runs it without advertising, remarketing, or demographic
        features enabled. Nothing it records identifies you personally or is tied to any clinical
        record. Browsers set to &ldquo;Do Not Track,&rdquo; and most ad or privacy blockers, will
        stop it collecting anything at all.
      </p>

      <h2>What this site does not collect</h2>
      <ul class="ticks">
        <li>No advertising trackers, retargeting pixels, or third-party ad networks</li>
        <li>No sale or sharing of any information with data brokers</li>
        <li>Nothing entered into the Safety Plan generator; that stays in your browser and is never transmitted</li>
      </ul>

      <h2>Email and the contact form</h2>
      <p>
        Standard email and web forms are not secure channels for health information. Please keep
        clinical detail out of them; we will move to a secure channel once we connect. A message
        sent through this site does not establish a therapeutic relationship.
      </p>

      <h2>Retention</h2>
      <p>
        Contact-form messages are kept only as long as needed to respond and, where care begins, to
        meet the record-keeping requirements that apply to licensed counselors in Colorado.
        Analytics data is aggregate and retained on a rolling basis.
      </p>

      <h2>Your choices</h2>
      <p>
        You can ask what information is held about you, ask for it to be corrected, or ask for it to
        be deleted where no legal or clinical retention requirement applies. Write to
        <a href="mailto:kelly@coolbirdcounseling.com">kelly@coolbirdcounseling.com</a>.
      </p>

      <h2>Children</h2>
      <p>
        This site is not directed at children under 13 and does not knowingly collect their
        information. Adolescent clients are seen with the consents Colorado law requires.
      </p>

      <h2>Changes</h2>
      <p>Material changes will be posted here with a revised date.</p>

      <h2>Contact</h2>
      <p>
        Cool Bird Counseling LLC &middot;
        <a href="mailto:kelly@coolbirdcounseling.com">kelly@coolbirdcounseling.com</a> &middot;
        <a href="tel:+13033511068">(303) 351-1068</a>
      </p>`),
});

pages.push({
  file: 'terms.html',
  title: 'Terms & Conditions | Cool Bird Counseling',
  description: 'Terms of use for the Cool Bird Counseling website, including the limits of information provided here and what does not constitute clinical advice.',
  body: legalWrap('Terms', 'Terms &amp; Conditions',
    `Last updated ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}.`, `
      <p class="callout">
        <strong>This website is not a crisis service.</strong> If you are in crisis, call or text
        <a href="tel:988">988</a>. If you are in immediate danger, call <a href="tel:911">911</a>.
        Messages sent through this site are not monitored around the clock.
      </p>

      <h2>Informational only</h2>
      <p>
        Everything on this site is general information about counseling and mental health. It is not
        clinical advice, diagnosis, or treatment, and reading it does not create a counselor&ndash;client
        relationship. That relationship begins only when you and I have agreed to work together and
        the required consents are signed.
      </p>

      <h2>Licensure and scope</h2>
      <p>
        Kelly R. Faus is a Licensed Professional Counselor and Licensed Addiction Counselor in the
        State of Colorado. Services are available only to people physically located in Colorado at
        the time of a session. Colorado licenses can be verified through the Department of
        Regulatory Agencies.
      </p>

      <h2>Appointments, fees, and cancellations</h2>
      <ul class="ticks">
        <li>Current rates are listed on the <a href="services.html">Services</a> page and may change with notice</li>
        <li>Please give 24 hours&rsquo; notice to change or cancel; late cancellations and no-shows may be billed at the full rate</li>
        <li>Payment is due at the time of service unless other arrangements are made in writing</li>
        <li>A Good Faith Estimate is available to qualifying clients and on request</li>
      </ul>

      <h2>Telehealth</h2>
      <p>
        Sessions are conducted in-person in Colorado Springs or over Zoom for Healthcare. For virtual sessions, you are responsible for a private location
        and a working connection. Telehealth carries limitations, including the possibility of
        technical interruption; these are covered in the telehealth consent you sign before starting.
      </p>

      <h2>Third-party links and documents</h2>
      <p>
        Resources listed on this site belong to independent organizations. Listing them is a starting
        point, not an endorsement of any particular course of treatment, and I am not responsible for
        their content or practices.
      </p>

      <h2>The Safety Plan generator</h2>
      <p>
        The <a href="safety-plan.html">Safety Plan generator</a> is an educational tool. It does not
        store or transmit what you enter, and it is not a substitute for a safety plan developed with
        a clinician. Print or save your plan before leaving the page.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        This site is provided as is. To the fullest extent permitted by Colorado law, Cool Bird
        Counseling LLC is not liable for damages arising from use of, or reliance on, information
        presented here. These terms are governed by the laws of the State of Colorado.
      </p>

      <h2>Contact</h2>
      <p>
        Cool Bird Counseling LLC &middot;
        <a href="mailto:kelly@coolbirdcounseling.com">kelly@coolbirdcounseling.com</a> &middot;
        <a href="tel:+13033511068">(303) 351-1068</a>
      </p>`),
});

/* ---------- write -------------------------------------------------------- */

/* Cloudflare Pages serves clean URLs natively (/about, not /about.html) and
   308-redirects the .html form. Emitting clean hrefs avoids a redirect hop on
   every click and keeps canonicals matching the real URL. */
const cleanLinks = (html) => html
  .replace(/href="index\.html"/g, 'href="/"')
  .replace(/href="([a-z0-9-]+)\.html(#[^"]*)?"/g, (m, n, hash) => `href="/${n}${hash || ''}"`);

for (const p of pages) {
  fs.writeFileSync(path.join(OUT, p.file), cleanLinks(page(p)));
  console.log('wrote', p.file);
}

/* ================= sitemap / robots / llms / redirects ================== */
const today = new Date().toISOString().slice(0, 10);
const clean = f => (f === 'index.html' ? '' : f.replace(/\.html$/, ''));
const urlOf = f => SITE + '/' + clean(f);
const priority = f => f === 'index.html' ? '1.0'
  : /^(services|contact|about)\.html$/.test(f) ? '0.9'
  : /^(service-|online-therapy-colorado|counseling-colorado-springs)/.test(f) ? '0.8'
  : /^(blog|faq|resources|documents|safety-plan)\.html$/.test(f) ? '0.7'
  : /^blog-/.test(f) ? '0.6' : '0.3';

fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(pg => `  <url>
    <loc>${urlOf(pg.file)}</loc>
    <lastmod>${today}</lastmod>
    <priority>${priority(pg.file)}</priority>
  </url>`).join('\n')}
</urlset>
`);

fs.writeFileSync(path.join(OUT, 'robots.txt'),
`User-agent: *
Allow: /
Disallow: /admin/

# Answer-engine crawlers are welcome. See /llms.txt for a structured summary.
User-agent: GPTBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);

fs.writeFileSync(path.join(OUT, 'llms.txt'),
`# Cool Bird Counseling LLC

> Addiction, grief, and mental health counseling for adults and older teens in-person in Colorado Springs or throughout
> Colorado by telehealth. Solo practice of Kelly R. Faus, MA, LPC, LAC.

## Practitioner
Kelly R. Faus, MA, LPC, LAC: Licensed Professional Counselor and Licensed Addiction
Counselor in Colorado. Trained at Adams State University and the University of Northern
Colorado. Gottman Method training, Levels 1 & 2. Previously served as Clinical Director at Denver
Recovery Solutions and as a supervisor with Lost and Found Behavioral Wellness.

## Services and rates
- Individual Psychotherapy: $100, 45–60 minutes: ${SITE}/service-individual-psychotherapy
- Substance Use & Mental Health Assessment: $150, 60–90 minutes: ${SITE}/service-assessment
- Clinical Supervision (CAC Core Curriculum credit available), rate on request: ${SITE}/service-clinical-supervision

## Focus areas (individual sessions, $100)
- Addiction and substance use counseling, harm reduction or abstinence, with a Licensed Addiction Counselor: ${SITE}/service-addiction-counseling
- Grief counseling, including loss to overdose or suicide: ${SITE}/service-grief-counseling
- Pet loss grief counseling, after the death of a companion animal: ${SITE}/service-pet-loss-grief
- Alcohol counseling, cutting back or quitting: ${SITE}/service-alcohol-counseling
- Anxiety counseling: ${SITE}/service-anxiety-counseling
- Depression counseling: ${SITE}/service-depression-counseling
- Trauma counseling, including trauma tied to substance use: ${SITE}/service-trauma-counseling
- Anger counseling: ${SITE}/service-anger-counseling
- Codependency and support for families of people with addiction: ${SITE}/service-codependency-family-counseling
- Counseling for older teens (15 and up): ${SITE}/service-teen-counseling
- In-person counseling in Colorado Springs (815 S 25th St, Suite E, 80904), by appointment: ${SITE}/counseling-colorado-springs

## Key facts
- Sessions are in-person in Colorado Springs or virtual via Zoom for Healthcare anywhere in Colorado (Denver to the Western Slope): ${SITE}/online-therapy-colorado
- Clients must be physically in Colorado at the time of a session
- Same-week openings available; free consultation; reply within one business day
- Private pay available; ask about current network participation
- Works with substance use, grief, depression, anxiety, trauma, anger, and codependency
- Adults, and older teens (15 and up)
- Good Faith Estimate provided to qualifying clients and on request

## Pages
${pages.map(pg => `- ${pg.title.split('|')[0].trim()}: ${urlOf(pg.file)}`).join('\n')}

## Contact
Email: kelly@coolbirdcounseling.com
Phone: (303) 351-1068
Crisis: call or text 988 (Suicide & Crisis Lifeline). Emergencies: 911.
This site is not a crisis service.
`);

/* Cloudflare Pages redirects: every URL from the old Google Sites build.
   Switch on at cutover; no existing link 404s. */
fs.writeFileSync(path.join(OUT, '_redirects'),
`# Old Google Sites URL -> new home. Everything else is already a clean URL on
# Cloudflare Pages (/about serves about.html automatically), and 404.html at the
# root is picked up natively; declaring either here causes a redirect loop.
/home    /    301
# Retired page. The URL had been serving a copy of the 404 page with a 200.
/service-on-demand-therapy    /services    301
`);

fs.writeFileSync(path.join(OUT, '404.html'), cleanLinks(page({
  file: '404.html',
  noindex: true,
  title: 'Page not found | Cool Bird Counseling',
  description: 'That page has moved or no longer exists. Here is where to find what you were looking for.',
  body: `
  <section class="page-head wrap">
    <p class="eyebrow">404</p>
    <h1>That page flew off somewhere.</h1>
    <p class="lede">The link may be old, or the page may have moved. Everything is one click away below.</p>
  </section>
  <section class="section" style="padding-top:0">
    <div class="wrap narrow">
      <div class="framed">
        <ul class="ticks">
          <li><a href="index.html">Home</a> (start here)</li>
          <li><a href="services.html">Services and rates</a></li>
          <li><a href="service-addiction-counseling.html">Addiction counseling</a>, <a href="service-grief-counseling.html">grief counseling</a>, and <a href="online-therapy-colorado.html">online therapy across Colorado</a></li>
          <li><a href="about.html">About Kelly Faus</a></li>
          <li><a href="documents.html">Documents</a> and the <a href="safety-plan.html">Safety Plan generator</a></li>
          <li><a href="resources.html">Crisis and recovery resources</a></li>
          <li><a href="contact.html">Contact</a></li>
        </ul>
        <p class="callout" style="margin-top:2rem">
          In crisis? Call or text <a href="tel:988">988</a>, any hour of the day.
        </p>
      </div>
    </div>
  </section>`,
})));
fs.writeFileSync(path.join(OUT, '_headers'),
`# Pages serves clean URLs (/about, not /about.html), so a /*.html rule
# matches almost nothing. Every page here was being edge-cached under Pages'
# defaults, which is why an unpublished post kept serving a stale 200 for
# hours after the deploy that removed it. Revalidate all HTML; the immutable
# rule below wins for /assets/* because later matches override earlier ones.
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Content-Security-Policy: frame-ancestors 'self' https://therapistweb.design https://www.therapistweb.design http://localhost:*
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=(), camera=(), interest-cohort=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Cache-Control: public, max-age=0, must-revalidate

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/sitemap.xml
  Cache-Control: public, max-age=3600
/robots.txt
  Cache-Control: public, max-age=3600
/llms.txt
  Cache-Control: public, max-age=3600

/favicon.ico
  Cache-Control: public, max-age=604800
/site.webmanifest
  Cache-Control: public, max-age=604800
  Content-Type: application/manifest+json

# The CMS is Kelly's, not the public's, so keep it out of search results.
/admin/*
  X-Robots-Tag: noindex, nofollow
`);

/* Unpublishing must actually remove the page. Without this the previous
   build's blog-<slug>.html stays on disk, gets deployed, and remains a live
   orphan URL that search engines keep serving. */
const livePostFiles = new Set(POSTS.map(pg => pg.file));
fs.readdirSync(OUT)
  .filter(f => /^blog-.+\.html$/.test(f) && !livePostFiles.has(f))
  .forEach(f => { fs.unlinkSync(path.join(OUT, f)); console.log('removed unpublished page: ' + f); });

fs.writeFileSync(path.join(OUT, 'site.webmanifest'), JSON.stringify({
  name: 'Cool Bird Counseling',
  short_name: 'Cool Bird',
  description: 'Addiction, grief, and mental health counseling in Colorado Springs or by telehealth throughout Colorado.',
  start_url: '/',
  scope: '/',
  display: 'browser',
  background_color: '#f8f7f6',
  theme_color: '#2f4038',
  icons: [
    { src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
    { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    { src: '/assets/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
  ],
}, null, 2) + '\n');

console.log('wrote sitemap.xml, robots.txt, llms.txt, site.webmanifest, _redirects, _headers, 404.html');
