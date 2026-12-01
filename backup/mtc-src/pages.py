"""Page content for the Montclair Therapy Collective site."""

def make(b, posts):
    page, head, cta, events_block, field, select, form = b.page, b.head, b.cta, b.events_block, b.field, b.select, b.form
    LUMA = b.LUMA_URL
    def img(f, alt, extra=''):
        return f'<img src="{{R}}assets/img/{f}" alt="{alt}" {extra or 'loading="lazy"'}>'

    # ------------------------------------------------------------ home
    picker = ('<div class="photo-pick" role="group" aria-label="Preview only: choose the homepage photo"><span>Homepage photo</span>'
              '<button type="button" data-p="1">1</button><button type="button" data-p="2">2</button><button type="button" data-p="3">3</button><button type="button" data-p="4">4</button></div>') if b.PREVIEW else ''
    JOURNAL_HOME = ('''<section class="journal" id="journal" style="padding-top:100px">
  <div class="wrap">
    <div class="dir-head">
      <div><h2>From the MTC journal</h2><p class="sub">Plain answers about finding and starting therapy in Montclair.</p></div>
      <a class="tlink" href="{{R}}journal/">All posts</a>
    </div>
    <div class="j-list">{''.join(b.post_card(p) for p in posts[:3])}</div>
  </div>
</section>''' if b.JOURNAL else '')
    home = f'''<section class="hero" data-photo="3">
  <img class="hero-bg" src="{{R}}assets/img/hero-3.jpg" alt="MTC members gathered in an office after a workshop" fetchpriority="high">
  <div class="wrap hero-in">
    <h1><span>Montclair Therapy Collective</span><span>Your Professional Home.</span></h1>
    <p class="lede">A community for psychotherapists and allied professionals in and around Montclair, NJ. Networking nights, workshops (CE credits coming soon), and small groups where the people you refer to become people you know.</p>
    <div class="acts">
      <a class="btn solid" href="{{R}}events/">See upcoming events</a>
      <a class="tlink" href="#join">Get the invites by email</a>
    </div>
  </div>
</section>

<div class="marquee" aria-hidden="true"><div class="track">
  <span>Networking nights</span><i>✦</i><span>Workshops</span><i>✦</i><span>Small groups</span><i>✦</i><span>Referrals you trust</span><i>✦</i><span>Montclair, NJ</span><i>✦</i>
  <span>Networking nights</span><i>✦</i><span>Workshops</span><i>✦</i><span>Small groups</span><i>✦</i><span>Referrals you trust</span><i>✦</i><span>Montclair, NJ</span><i>✦</i>
</div></div>

<section class="welcome">
  <div class="wrap wel-grid">
    <div>
      <h2>Private practice can be a lonely job.</h2>
      <p style="margin-top:22px">Most of the week it&rsquo;s you, a client and a closed door. MTC gets local clinicians into the same room a few times a season, so you have colleagues to call when a case gets hard, and names you trust when a client needs a referral.</p>
      <p>Therapists, psychologists, social workers, counselors, grad students and associates are all welcome, along with the dietitians, coaches and bodyworkers our clients see too.</p>
      <p class="solo">Come on your own. Most people do.</p>
    </div>
    <figure class="pol wel-pol tape-butter">{img('living-room.jpg', 'A group of MTC members together in a living room')}<figcaption>MTC get-together</figcaption></figure>
  </div>
  <svg class="spark" aria-hidden="true"><use href="#spark"/></svg>
</section>

<section class="ways" id="ways">
  <div class="wrap">
    <div class="ways-head center"><h2>Ways to connect</h2><p class="sub">Every gathering is built for conversation first. Pick the one that fits your week.</p></div>
    <div class="cards">
      <article class="card">
        {img('networking.jpg', 'MTC members at a networking night')}
        <div class="body"><h3>Networking nights</h3><p>Drinks and introductions, with nobody giving a pitch. The next one is December 3 on the rooftop bar at the MC Hotel.</p><a class="btn" href="{{R}}networking-nights/">About networking nights</a></div>
      </article>
      <article class="card">
        {img('workshop.jpg', 'Clinicians gathered for an MTC workshop')}
        <div class="body"><h3>Workshops</h3><p>Clinical learning from people you&rsquo;ll see around town. Recent topics include OCD, Somatic Experiencing and adult ADHD.</p><a class="btn" href="{{R}}workshops/">About workshops</a></div>
      </article>
      <article class="card">
        {img('office-group.jpg', 'Jen&rsquo;s office on Park Street, set up for a small group')}
        <div class="body"><h3>Small groups</h3><p>Book nights, consultation and peer groups. Jen is a Certified Group Psychotherapist, so the group part tends to go well.</p><a class="btn" href="{{R}}small-groups/">About small groups</a></div>
      </article>
    </div>
  </div>
</section>

<section class="events" id="events">
  <div class="wrap center">
    <h2>Upcoming MTC events</h2>
    <p class="sub">Events are open to any clinician in the area. Register on Luma and you&rsquo;ll get a reminder before each one.</p>
    {events_block(3)}
    <p class="ev-more"><a class="btn solid" href="{{R}}events/">All events</a></p>
  </div>
</section>

<section class="listed" id="directory">
  <div class="wrap"><div class="listed-in">
    <div>
      <span class="pill">Coming next</span>
      <h2>The MTC directory</h2>
      <p>A directory of local clinicians, so people in Montclair can find a therapist the group knows. It opens once enough members are ready to be listed. Raise your hand now and you&rsquo;ll be first in.</p>
      <a class="btn" href="{{R}}get-listed/">Get listed early</a>
    </div>
    <div class="listed-card" aria-hidden="true"><b>Your name, LCSW</b><small>Therapist, Montclair</small><div class="ln t"></div><div class="ln"></div><div class="ln s"></div><span class="tag">Accepting clients</span></div>
  </div></div>
</section>

<section class="newhere" id="new">
  <svg class="wave" viewBox="0 0 1440 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h1440v18c-160 22-330 28-520 12S520 4 330 14 90 40 0 30z" fill="var(--paper)"/></svg>
  <div class="inner"><div class="wrap nh-grid">
    <div>
      <h2>New to MTC?<span>You belong here.</span></h2>
      <ul class="nh-list">
        <li><b>Low pressure, on purpose</b><p>No elevator pitches and no icebreaker games. Just colleagues talking.</p></li>
        <li><b>Every stage of practice</b><p>Grad students, new associates and clinicians twenty years in, in the same room.</p></li>
        <li><b>Close to home</b><p>Gatherings happen in and around Montclair, usually on a weeknight.</p></li>
        <li><b>Easy to try</b><p>Pick one event on the calendar and come see what it&rsquo;s like.</p></li>
      </ul>
    </div>
    <div class="mosaic">
      {img('two-members.jpg', 'Two MTC members at a networking night')}
      {img('rooftop-table.jpg', 'MTC members talking at a rooftop table')}
      {img('name-tags.jpg', 'MTC members with name tags at a networking night')}
      {img('welcome-card.jpg', 'Jen holding an Every Body Welcome card')}
      <svg class="spark" aria-hidden="true"><use href="#spark"/></svg>
    </div>
  </div></div>
</section>

<section class="founder" id="about">
  <div class="wrap f-grid">
    <figure class="pol f-pol">{img('jen.jpg', 'Dr. Jennifer Joseph')}<figcaption>Dr. Jen Joseph</figcaption></figure>
    <div class="f-txt">
      <h2>Meet Doctor Jen Joseph<span>Founder, Montclair Therapy Collective</span></h2>
      <div class="creds">Jennifer Joseph, PsyD, CGP, PMH-C. Licensed psychologist in New York and New Jersey.</div>
      <p>Dr. Jen Joseph is a Licensed Psychologist, Certified Group Psychotherapist, Perinatal Mental Health Certified Psychologist, and the Founder of Montclair Therapy Collective. Dr. Jen has more than 20 years of experience providing individual, couples, and group therapy to adults and families with a wide range of problems and challenges.</p>
      <p>Since founding MTC in 2022, Dr. Jen has helped create opportunities for therapists and allied professionals throughout the Montclair area to meet one another, build professional relationships, exchange referrals, and continue learning together.</p>
      <blockquote class="f-quote">When providers are better connected and community members are more easily able to find the resources available to them, everyone has a better chance of finding health care that truly fits.</blockquote>
      <a class="tlink" href="{{R}}about/">Read the full story</a>
    </div>
  </div>
</section>

<div class="strip four" aria-label="Photos from MTC gatherings">
  {img('cafe-table.jpg', 'Six MTC members around a cafe table')}
  {img('hero-1.jpg', 'MTC members together on the rooftop at a networking night')}
  {img('hero-4.jpg', 'A group of MTC members with name tags after a workshop')}
  {img('hero-2.jpg', 'MTC members talking on the rooftop at sunset')}
</div>

{JOURNAL_HOME}

<section class="faq" id="faq">
  <div class="wrap">
    <div class="center"><h2>Frequently asked questions</h2></div>
    <div class="faq-list">
      <details open><summary>Who can come to MTC events?</summary><p>Psychotherapists and allied professionals in and around Montclair. That includes licensed therapists, psychologists, social workers and counselors, grad students and associates, and professionals like dietitians, coaches and bodyworkers who work alongside therapists.</p></details>
      <details><summary>Do I need to be a member?</summary><p>No. Events are open to any clinician in the area, and you register for each one on Luma. A paid membership is planned alongside the directory.</p></details>
      <details><summary>What does it cost?</summary><p>It depends on the event. Networking nights have a $10 suggested donation and workshops usually a $15 suggested donation. Each event&rsquo;s Luma page has the details.</p></details>
      <details><summary>Do the workshops offer CE credit?</summary><p>Continuing Education credits are on the way. When a workshop carries CE, its event listing will say so.</p></details>
      <details><summary>I don&rsquo;t know anyone. Should I still come?</summary><p>Yes. Most people come on their own, and the events are set up for meeting new people.</p></details>
      <details><summary>When will the directory open?</summary><p>Once enough members are ready to be listed. <a class="tlink" href="{{R}}get-listed/">Tell us about your practice</a> and you&rsquo;ll hear first.</p></details>
      <details><summary>Can I lead a workshop or host a gathering?</summary><p>Jen would love to hear your idea. <a class="tlink" href="{{R}}present/">Send a short proposal</a>.</p></details>
    </div>
  </div>
</section>

{b.JOIN}
{picker}'''
    page('', 'Montclair Therapy Collective | Your Professional Home',
         'Montclair Therapy Collective is a community of psychotherapists and allied professionals in Montclair, NJ, with networking nights, workshops and small groups.', home, 'home')

    # ------------------------------------------------------------ events
    past = [
        ('flyer-ocd.jpg', 'October 21, 2026', 'When OCD Is Hard to See: An Introduction to Taboo and &ldquo;Pure O&rdquo; OCD',
         'How to recognize intrusive thoughts, mental compulsions, avoidance and reassurance seeking, with an overview of Exposure and Response Prevention.', 'Dr. Anna Urbaniak, licensed psychologist'),
        ('flyer-se.jpg', 'September 23, 2026', 'Somatic Experiencing&reg; for Complex Trauma',
         'What SE is, how it differs from other trauma treatments, and what it looks like in a psychotherapy practice, shown through a case example.', 'Erin Hertrich, LCSW, PMH-C, SEP'),
        ('flyer-adhd.jpg', 'July 22, 2026', 'Unmasking Adult ADHD: Clinical Realities for Adults and Women',
         'Myths and realities of ADHD diagnosis, and how symptoms show up differently in women and girls.', 'Terry Griner, LPC, ACS'),
    ]
    past_html = ''.join(f'<article class="pe">{img(f, "Flyer for " + t)}<div class="b"><div class="d">{d} &middot; 96 Park St</div><h3>{t}</h3><p>{p}</p><div class="who">{w}</div></div></article>' for f, d, t, p, w in past)
    events = head('Events', 'What&rsquo;s coming up', 'Networking nights and workshops for clinicians in and around Montclair. Open to any clinician in the area, whether or not you&rsquo;ve been before.') + f'''
<section class="sec white" style="border-top:0">
  <div class="wrap center">
    {events_block(0)}
    <p class="live-note">This list comes straight from MTC&rsquo;s calendar on Luma, so it&rsquo;s always current. <a class="tlink" href="{LUMA}" target="_blank" rel="noopener">Open the calendar on Luma</a></p>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head center"><h2>How it works</h2></div>
    <ol class="steps">
      <li><b>Save a seat on Luma</b><p>Each event has its own page. Register there and Luma sends you a reminder before it starts.</p></li>
      <li><b>Give what you can</b><p>Networking nights have a $10 suggested donation. Workshops are usually $15. Rooms are small, so seats do run out.</p></li>
      <li><b>Show up as you are</b><p>Most people come alone. Jen makes introductions, and you&rsquo;ll leave knowing a few more colleagues.</p></li>
    </ol>
  </div>
</section>

<section class="sec white">
  <div class="wrap">
    <div class="sec-head"><h2>Past workshops</h2><p class="sub">A look at what members have taught each other so far.</p></div>
    <div class="past-grid">{past_html}</div>
  </div>
</section>
''' + cta('Have something to teach?', 'MTC workshops are led by local clinicians. If you have a topic your colleagues should know more about, send Jen a short proposal.',
          [('Present a workshop', '{R}present/', ''), ('Get the invites', '{R}#join', 'ghost')])
    page('events/', 'Events for Therapists in Montclair, NJ | Montclair Therapy Collective',
         'Upcoming networking nights and clinical workshops for therapists and allied professionals in Montclair, NJ. Register on Luma.', events)

    # ------------------------------------------------------------ networking nights
    net = f'''<section class="ph split"><div class="wrap">
  <div><p class="eyebrow">Ways to connect</p><h1>Networking nights</h1>
  <p class="lede">Two hours, a drink if you want one, and a room full of people who do what you do. Nobody gives a pitch.</p>
  <div class="acts"><a class="btn solid" href="#next">See the next one</a><a class="tlink" href="{{R}}#join">Get the invites by email</a></div></div>
  <figure class="pol tape-mint">{img('night-sign.jpg', 'Two MTC members at a networking night with the MTC sign', 'loading="eager"')}<figcaption>Networking night</figcaption></figure>
</div></section>

<section class="sec tight"><div class="wrap">
  <div class="facts">
    <div><small>When</small><b>Weeknight evenings, about two hours</b></div>
    <div><small>Where</small><b>Around Montclair. Next up: the rooftop bar at the MC Hotel</b></div>
    <div><small>Cost</small><b>$10 suggested donation</b></div>
    <div><small>Who</small><b>Any clinician or allied professional in the area</b></div>
  </div>
</div></section>

<section class="sec" style="padding-top:20px"><div class="wrap two">
  <div>
    <h2>What a night is like</h2>
    <p>You walk in, you get a name tag, and Jen points you toward someone you should meet. That&rsquo;s most of the structure.</p>
    <p>People talk about caseloads, office space, who&rsquo;s taking new clients, which insurance panels are worth it, and what they&rsquo;re reading. Somewhere in there you find the couples therapist you&rsquo;ve needed to refer to for a year.</p>
    <p>Come for twenty minutes or stay the whole two hours.</p>
    <ul class="ticks">
      <li>Solo practitioners and group practice clinicians</li>
      <li>Psychologists, social workers, counselors and MFTs</li>
      <li>Grad students and associates building a first referral list</li>
      <li>Dietitians, coaches and bodyworkers who share clients with therapists</li>
    </ul>
  </div>
  <div class="mosaic">
    {img('mc-bar.jpg', 'MTC members at the MC Hotel bar')}
    {img('rooftop-table.jpg', 'MTC members talking at a rooftop table')}
    {img('name-tags.jpg', 'MTC members with name tags at a networking night')}
    {img('two-members.jpg', 'Two MTC members at a networking night')}
  </div>
</div></section>

<section class="sec white" id="next"><div class="wrap center">
  <h2>The next networking night</h2>
  <p class="sub" style="margin:14px auto 0">Register on Luma so Jen knows how many to expect.</p>
  {events_block(2, 'networking')}
  <p class="ev-more"><a class="tlink" href="{{R}}events/">See everything on the calendar</a></p>
</div></section>
''' + cta('Nervous about walking in alone?', 'Almost everyone does. Tell Jen it&rsquo;s your first time and she&rsquo;ll introduce you around.',
          [('Ask a question', '{R}contact/?about=events', ''), ('Join the list', '{R}#join', 'ghost')])
    page('networking-nights/', 'Therapist Networking Nights in Montclair, NJ | Montclair Therapy Collective',
         'Low-pressure networking nights for therapists and allied professionals in Montclair, NJ. Meet local colleagues and build a referral list you trust.', net)

    # ------------------------------------------------------------ workshops
    ws = f'''<section class="ph split"><div class="wrap">
  <div><p class="eyebrow">Ways to connect</p><h1>Workshops</h1>
  <p class="lede">Ninety minutes of clinical learning, taught by a clinician who practices down the street from you.</p>
  <div class="acts"><a class="btn solid" href="#next">See the next one</a><a class="tlink" href="{{R}}present/">Propose a workshop</a></div></div>
  <figure class="pol tape-butter">{img('workshop.jpg', 'Clinicians gathered for an MTC workshop', 'loading="eager"')}<figcaption>Workshop night</figcaption></figure>
</div></section>

<section class="sec tight"><div class="wrap">
  <div class="facts">
    <div><small>When</small><b>Weeknights, 6:00 to 7:30 pm</b></div>
    <div><small>Where</small><b>96 Park St, Montclair</b></div>
    <div><small>Cost</small><b>$15 suggested donation</b></div>
    <div><small>Seats</small><b>Limited. Register ahead on Luma</b></div>
  </div>
</div></section>

<section class="sec" style="padding-top:20px"><div class="wrap two top">
  <div>
    <h2>Small room, specific topics</h2>
    <p>These aren&rsquo;t conference lectures. A presenter covers one subject they know well, with learning objectives and a case example, and there&rsquo;s time to ask the question you actually have.</p>
    <p>Because the presenter is local, the conversation keeps going. You can refer to them, consult with them, or see them at the next networking night.</p>
    <p><strong style="font-weight:400;color:var(--pine)">Continuing Education credits are on the way.</strong> When a workshop carries CE, its event listing will say so.</p>
  </div>
  <div>
    <h3 style="margin-bottom:8px">Topics so far</h3>
    <ul class="ticks">
      <li>Recognizing mind-body and neuroplastic symptoms in clinical practice</li>
      <li>Taboo and &ldquo;Pure O&rdquo; OCD, and an introduction to ERP</li>
      <li>Somatic Experiencing&reg; for complex trauma</li>
      <li>Adult ADHD, with a focus on women</li>
    </ul>
    <p style="margin-top:22px"><a class="tlink" href="{{R}}events/">See past workshops</a></p>
  </div>
</div></section>

<section class="sec white" id="next"><div class="wrap center">
  <h2>Upcoming workshops</h2>
  <p class="sub" style="margin:14px auto 0">Seats are limited, so register early.</p>
  {events_block(3, 'workshop')}
  <p class="ev-more"><a class="tlink" href="{{R}}events/">See everything on the calendar</a></p>
</div></section>
''' + cta('Teach the next one', 'If there&rsquo;s a subject you know well and wish more local clinicians understood, MTC is the room for it.',
          [('Present a workshop', '{R}present/', ''), ('Get workshop announcements', '{R}#join', 'ghost')])
    page('workshops/', 'Clinical Workshops for Therapists in Montclair, NJ | Montclair Therapy Collective',
         'Evening clinical workshops taught by local clinicians at 96 Park St in Montclair, NJ. Recent topics: OCD, Somatic Experiencing, adult ADHD.', ws)

    # ------------------------------------------------------------ small groups
    sg = f'''<section class="ph split"><div class="wrap">
  <div><p class="eyebrow">Ways to connect</p><h1>Small groups</h1>
  <p class="lede">The same few faces, meeting more than once. Book nights, consultation groups and peer groups for clinicians who want more than a name tag.</p>
  <div class="acts"><a class="btn solid" href="{{R}}contact/?about=small">Tell Jen what you&rsquo;re looking for</a></div></div>
  <figure class="pol">{img('book-night.jpg', 'MTC members holding copies of a book at a gathering', 'loading="eager"')}<figcaption>Book night</figcaption></figure>
</div></section>

<section class="sec"><div class="wrap">
  <ul class="steps nonum">
    <li><b>Book nights</b><p>A handful of clinicians read the same book and talk it over in someone&rsquo;s living room. It&rsquo;s the easiest way into a small group.</p></li>
    <li><b>Consultation groups</b><p>Bring the case that&rsquo;s keeping you up. A steady group of colleagues helps you think it through, and you do the same for them.</p></li>
    <li><b>Peer groups</b><p>Clinicians at the same stage or with the same specialty, meeting regularly to compare notes on the work and the business of it.</p></li>
  </ul>
</div></section>

<section class="sec white"><div class="wrap two">
  <figure class="pol rot-l tape-mint">{img('jen-session.jpg', 'Dr. Jen talking with a colleague in her office')}<figcaption>Dr. Jen</figcaption></figure>
  <div>
    <h2>Led by someone who does this for a living</h2>
    <p>Dr. Jen is a Certified Group Psychotherapist with more than 20 years of experience providing individual, couples and group therapy. Groups are the heart of how she works, and the reason MTC exists in the first place.</p>
    <p>She saw a need, for herself and for other mental health providers, to have a consistent group where they can genuinely connect in Montclair and the surrounding area.</p>
    <p>If you want in on a small group, or want to start one, tell her what you have in mind.</p>
    <a class="btn solid" href="{{R}}contact/?about=small" style="margin-top:10px">Ask about small groups</a>
  </div>
</div></section>
''' + cta('Not ready for a regular group?', 'Start with one event. Networking nights and workshops are open to everyone, with no commitment past the evening.',
          [('See upcoming events', '{R}events/', ''), ('Join the list', '{R}#join', 'ghost')])
    page('small-groups/', 'Consultation and Peer Groups for Therapists in Montclair, NJ | Montclair Therapy Collective',
         'Book nights, consultation groups and peer groups for therapists in Montclair, NJ, led by a Certified Group Psychotherapist.', sg)

    # ------------------------------------------------------------ about
    about = head('About', 'How MTC started', 'A psychologist who believes in groups wanted one for herself and her colleagues. So she built it.') + f'''
<section class="sec"><div class="wrap about-body">
  <div class="stick">
    <figure class="pol f-pol">{img('jen.jpg', 'Dr. Jennifer Joseph', 'loading="eager"')}<figcaption>Dr. Jen Joseph</figcaption></figure>
    <p class="creds">Jennifer Joseph, PsyD, CGP, PMH-C<br>Licensed psychologist in New York and New Jersey<br><a class="tlink" href="https://www.drjenjoseph.com" target="_blank" rel="noopener">drjenjoseph.com</a></p>
  </div>
  <div>
    <h2 style="margin-bottom:22px">Meet Doctor Jen Joseph</h2>
    <p>Dr. Jen Joseph is a Licensed Psychologist, Certified Group Psychotherapist, Perinatal Mental Health Certified Psychologist, and the Founder of Montclair Therapy Collective. Dr. Jen has more than 20 years of experience providing individual, couples, and group therapy to adults and families with a wide range of problems and challenges.</p>
    <p>Dr. Jen&rsquo;s belief in the power of authentic connection extends beyond her work with her patients. Since founding MTC in 2022, Dr. Jen has helped create opportunities for therapists and allied professionals throughout the Montclair area to meet one another, build professional relationships, exchange referrals, and continue learning together. As an experienced group facilitator, Dr. Jen identified a need for herself and other mental health providers to have a consistent group where they can genuinely connect in Montclair and the surrounding area.</p>
    <p>Dr. Jen&rsquo;s commitment to group therapy has helped shape an important part of the vision for Montclair Therapy Collective: making specialized groups and additional sources of support easier for both clients and therapists to find.</p>
    <p>For Dr. Jen, Montclair Therapy Collective is an extension of something she has already seen firsthand:</p>
    <blockquote class="f-quote">When providers are better connected and community members are more easily able to find the resources available to them, everyone has a better chance of finding health care that truly fits.</blockquote>
  </div>
</div></section>

<div class="strip" aria-label="Photos of Jen and her office">
  {img('jen-session.jpg', 'Jen in session')}
  {img('jen-desk.jpg', 'Jen at her desk')}
  {img('park-street.jpg', 'Jen&rsquo;s office on Park Street')}
  {img('jen-office.jpg', 'Jen in her office')}
  {img('welcome-card.jpg', 'Jen holding an Every Body Welcome card')}
  {img('living-room.jpg', 'A group of MTC members together in a living room')}
</div>

<section class="sec white" style="border-top:0"><div class="wrap">
  <div class="sec-head"><span class="pill">Exciting news</span><h2>Where MTC is headed</h2></div>
  <div class="timeline">
    <div class="tl"><small>Since 2022</small><b>A regular gathering</b><p>What began as a regular in-person gathering of mental health professionals has now grown into a large and well connected community, both online and in person, where local clinicians can find one another, learn from one another, make meaningful referrals, and share resources that strengthen mental health care in the greater Montclair community.</p></div>
    <div class="tl"><small>Soon</small><b>A local directory</b><p>Montclair Therapy Collective is expanding its vision to include a localized directory of providers that aims to bring together community members, therapists, and all local mental health professionals in one place, making it easier to find the people, services, information, and resources they are looking for.</p></div>
    <div class="tl"><small>Soon</small><b>Continuing Education</b><p>Continuing Education credits will be available, provided by local community members, making our learning experience more meaningful and worthwhile.</p></div>
  </div>
</div></section>
''' + cta('Come meet everyone', 'The fastest way to understand MTC is to spend an evening with it.',
          [('See upcoming events', '{R}events/', ''), ('Get listed early', '{R}get-listed/', 'ghost')])
    page('about/', 'About Dr. Jennifer Joseph and MTC | Montclair Therapy Collective',
         'Montclair Therapy Collective was founded in 2022 by Dr. Jennifer Joseph, a licensed psychologist and Certified Group Psychotherapist in Montclair, NJ.', about)

    # ------------------------------------------------------------ journal
    if b.JOURNAL:
        cards = ''.join(b.post_card(p).replace('</h3>', f'</h3><p class="ex">{p["excerpt"]}</p>') for p in posts)
        journal = head('Journal', 'The MTC journal', 'Plain answers about finding and starting therapy in Montclair, written for the people our members serve.') + f'''
    <section class="sec"><div class="wrap"><div class="j-list">{cards}</div></div></section>
    ''' + cta('Want to write for the journal?', 'Posting to the journal will be open to directory members. Get on the early list and you&rsquo;ll hear when it opens.',
              [('Get listed early', '{R}get-listed/', '')])
        page('journal/', 'Journal | Montclair Therapy Collective',
             'Articles from Montclair Therapy Collective on finding a therapist in Montclair, NJ, and knowing when it is time to start.', journal)

        for p in posts:
            others = ''.join(b.post_card(o) for o in posts if o is not p)
            art = f'''<article class="article"><div class="wrap">
      <a class="tlink back" href="{{R}}journal/">&larr; All posts</a>
      <h1>{p['title']}</h1>
      <div class="meta"><time datetime="{p['iso']}">{p['date']}</time> &middot; {p['mins']} min read &middot; Montclair Therapy Collective</div>
      <div class="prose">
    {p['html']}
      </div>
      <div class="note-box"><b>About the Find a Therapist directory</b>The MTC directory is being rebuilt and will reopen soon. If you&rsquo;re a clinician who wants to be listed, <a class="tlink" href="{{R}}get-listed/">tell us about your practice</a>. If you&rsquo;re in crisis, call or text 988.</div>
    </div></article>
    <section class="more-posts"><div class="wrap"><h2>Keep reading</h2><div class="j-list">{others}</div></div></section>'''
            page(f'journal/{p["slug"]}/', f'{p["title"]} | Montclair Therapy Collective', p['excerpt'].replace('&hellip;', '...').replace('"', '&quot;'), art)

    # ------------------------------------------------------------ get listed
    gl_fields = (field('name', 'Your name', ac='name') + field('credentials', 'Credentials', hint='For example LCSW, PsyD, LPC, RD') +
                 field('email', 'Email', 'email', ac='email') + field('practice', 'Practice name', req=False) +
                 field('town', 'Town or neighborhood', hint='Where you see clients') + field('website', 'Website', req=False) +
                 field('specialties', 'What you work with', 'textarea', full=True, hint='Specialties, ages, and anything a referring colleague should know') +
                 select('taking', 'Taking new clients?', ['Yes', 'Waitlist', 'Not right now']) +
                 select('format', 'Sessions', ['In person and online', 'In person only', 'Online only']) +
                 field('notes', 'Anything else', 'textarea', req=False, full=True))
    gl = head('The MTC directory', 'Get listed early', 'A local directory where people in Montclair can find a therapist the group knows. It opens once enough clinicians are ready to be listed. This is how you raise your hand.') + f'''
<section class="sec"><div class="wrap form-wrap">
  <div class="side">
    <h2>What you&rsquo;re signing up for</h2>
    <p>Right now, nothing more than a spot in line. Jen is gathering the first group of clinicians so the directory opens full, with real people in it.</p>
    <ul class="ticks">
      <li>You&rsquo;ll hear first when listings open</li>
      <li>What you send here becomes the start of your profile, so you won&rsquo;t type it twice</li>
      <li>Membership pricing isn&rsquo;t set yet. Sending this costs nothing and commits you to nothing</li>
    </ul>
    <div class="aside-card"><b>Not a therapist?</b><p>Dietitians, coaches, bodyworkers, psychiatrists and other professionals who work alongside therapists are welcome in the directory too.</p></div>
  </div>
  {form('get-listed', gl_fields, 'Put me on the early list', 'You&rsquo;re on the early list.', 'Jen will be in touch when listings open. In the meantime, come to an event and say hello.')}
</div></section>'''
    page('get-listed/', 'Get Listed in the MTC Therapist Directory | Montclair Therapy Collective',
         'Clinicians in and around Montclair, NJ: join the early list for the Montclair Therapy Collective directory.', gl)

    # ------------------------------------------------------------ present
    pr_fields = (field('name', 'Your name', ac='name') + field('credentials', 'Credentials') +
                 field('email', 'Email', 'email', ac='email') + field('town', 'Where you practice', req=False) +
                 field('title', 'Working title', full=True) +
                 field('summary', 'What it covers', 'textarea', full=True, hint='A few sentences is plenty') +
                 field('objectives', 'Learning objectives', 'textarea', req=False, full=True, hint='Two to four things a clinician will be able to do afterward') +
                 field('timing', 'Months that work for you', req=False, full=True))
    pr = head('Workshops', 'Present a workshop', 'MTC workshops are taught by local clinicians. If you know a subject well and your colleagues would be better at their jobs for hearing it, Jen wants to know.') + f'''
<section class="sec"><div class="wrap form-wrap">
  <div class="side">
    <h2>The format</h2>
    <p>Ninety minutes on a weeknight, 6:00 to 7:30 pm, at 96 Park St in Montclair. The room is small, so expect questions and conversation.</p>
    <ul class="ticks">
      <li>One focused topic beats a survey of everything</li>
      <li>Learning objectives and a case example help</li>
      <li>MTC handles the flyer, registration and the room</li>
    </ul>
    <div class="aside-card"><b>Recent workshops</b><p>Taboo and &ldquo;Pure O&rdquo; OCD. Somatic Experiencing for complex trauma. Adult ADHD in women. <a class="tlink" href="{{R}}events/">See them all</a></p></div>
  </div>
  {form('present', pr_fields, 'Send my proposal', 'Proposal sent.', 'Thank you. Jen reads every one and will reply by email.')}
</div></section>'''
    page('present/', 'Present a Workshop | Montclair Therapy Collective',
         'Propose a clinical workshop for Montclair Therapy Collective. Ninety-minute evening sessions taught by local clinicians in Montclair, NJ.', pr)

    # ------------------------------------------------------------ contact
    ct_fields = (field('name', 'Your name', ac='name') + field('email', 'Email', 'email', ac='email') +
                 select('topic', 'What&rsquo;s this about?', ['General question', 'Events', 'Small groups', 'The directory', 'Something else'], full=True) +
                 field('message', 'Message', 'textarea', full=True))
    ct = head('Contact', 'Get in touch', 'Questions about an event, a small group or the directory go straight to Jen.') + f'''
<section class="sec"><div class="wrap form-wrap">
  <div class="side">
    <h2>Before you write</h2>
    <p>MTC is a professional community for clinicians. It isn&rsquo;t a therapy practice and can&rsquo;t respond to clinical emergencies.</p>
    <p><strong style="font-weight:400;color:var(--pine)">If you&rsquo;re in crisis, call or text 988.</strong></p>
    <div class="aside-card"><b>Faster routes</b><p>To register for an event, use <a class="tlink" href="{{R}}events/">the events page</a>. To be listed in the directory, use <a class="tlink" href="{{R}}get-listed/">the early list</a>. To teach, <a class="tlink" href="{{R}}present/">send a proposal</a>.</p></div>
  </div>
  {form('contact', ct_fields, 'Send message', 'Message sent.', 'Thank you for writing. Jen will reply by email.')}
</div></section>'''
    page('contact/', 'Contact | Montclair Therapy Collective', 'Contact Montclair Therapy Collective with questions about events, small groups or the therapist directory in Montclair, NJ.', ct)

    # ------------------------------------------------------------ privacy
    pv = head('Privacy', 'Privacy', 'What this site collects and what happens to it. Last updated November 2026.') + f'''
<section class="legal"><div class="wrap">
  <h2 style="margin-top:0">What we collect</h2>
  <p>Only what you type into a form. That means your name and email when you join the list, and whatever you choose to share when you contact us, ask to be listed, or propose a workshop.</p>
  <h2>What we do with it</h2>
  <p>Email signups go to MTC&rsquo;s mailing list, which is run on Kit. You can unsubscribe from any email. Contact, directory and workshop forms are delivered to Jen by email so she can reply. We don&rsquo;t sell or share your information.</p>
  <h2>Events</h2>
  <p>Event registration and payment happen on Luma, not on this site. Luma&rsquo;s own privacy policy covers what you enter there.</p>
  <h2>Tracking</h2>
  <p>This site doesn&rsquo;t use advertising trackers.</p>
  <h2>Please don&rsquo;t send clinical information</h2>
  <p>These forms aren&rsquo;t meant for protected health information. Leave client details out of anything you send.</p>
  <h2>Questions</h2>
  <p>Use the <a class="tlink" href="{{R}}contact/">contact page</a> to ask what we have on file or to have it removed.</p>
</div></section>'''
    page('privacy/', 'Privacy | Montclair Therapy Collective', 'How Montclair Therapy Collective handles the information you share on this site.', pv)

    # ------------------------------------------------------------ 404
    nf = '''<section class="nf"><div class="wrap">
  <h1>That page isn&rsquo;t here.</h1>
  <p>It may have moved when the site was rebuilt. The events calendar and the home page are good places to start again.</p>
  <a class="btn solid" href="/">Back to the home page</a>
</div></section>'''
    page('404.html', 'Page not found | Montclair Therapy Collective', 'Page not found.', nf)
