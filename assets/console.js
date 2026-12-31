/* ─────────────────────────────────────────────
   The back of the set: what shows up when someone opens dev tools.
   Loaded on every page. Pages report finds with
   (window.twdEggs=window.twdEggs||[]).push('id'), even before this file runs.
   ───────────────────────────────────────────── */
(function(){
  "use strict";
  if(!window.console||window.twdConsoleOn)return;
  window.twdConsoleOn=true;

  var path=location.pathname,
      home=/^\/(index\.html)?$/.test(path),
      KEY='twd-found',found={};
  try{found=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){found={};}

  var S={
    lcd:'background:#16181d;color:#a6ff9f;font:600 11px/1.7 Menlo,Consolas,monospace;letter-spacing:.18em;padding:2px 8px;border-radius:2px',
    head:'font:italic 22px Georgia,serif;color:#5f8f6a;padding:6px 0',
    sub:'font:italic 15px Georgia,serif;color:#5f8f6a',
    ok:'color:#5f8f6a;font-weight:600',
    dim:'color:#8a8d99',
    time:'font:12px Menlo,Consolas,monospace;color:#8a8d99',
    none:''
  };
  var KONAMI='↑ ↑ ↓ ↓ ← → ← → B A';

  /* tonight's listings: one slot per secret on the site */
  var LIST=[
    {id:'console',t:'7:00', hint:'',
      got:'The console. You’re watching it.'},
    {id:'surf',   t:'7:30', hint:KONAMI+', on any page.',
      got:'Channel surf. In Contra that code was worth 30 lives.'},
    {id:'scan',   t:'8:00', hint:'There’s a receipt on the homepage. Pay with the barcode.',
      got:'The receipt rang up. Still $0 a month.'},
    {id:'calc',   t:'9:00', hint:'The colophon has a desk calculator. Turn it over.',
      got:'The calculator spelled something. That stays between us.'},
    {id:'zero',   t:'10:00',hint:'The dial goes lower than the guide lets on.',
      got:'Channel 00. Off the air, on purpose.'},
    {id:'late',   t:'12:00',hint:'The station keeps Denver hours. Come back after midnight.',
      got:'Caught the midnight sign-off.'}
  ];
  function byId(id){for(var i=0;i<LIST.length;i++)if(LIST[i].id===id)return LIST[i];return null;}
  function count(){var n=0;LIST.forEach(function(l){if(found[l.id])n++;});return n;}
  function pad(s){while(s.length<7)s+=' ';return s;}

  function mark(id,quiet){
    var l=byId(id);
    if(!l||found[id])return;
    found[id]=Date.now();
    try{localStorage.setItem(KEY,JSON.stringify(found));}catch(e){}
    if(window.gtag){try{gtag('event','egg_found',{egg:id,count:count()});}catch(x){}}
    if(quiet)return;
    var n=count();
    console.log('%c✓ %c'+l.got+' %c'+n+' of '+LIST.length+(n===LIST.length?'. That’s all of them. Type guide.':'. Type guide for the rest.'),S.ok,S.none,S.dim);
  }

  function guide(){
    var n=count(),all=LIST.length;
    console.log('%c TONIGHT ON CHANNEL 01 ',S.lcd);
    LIST.forEach(function(l){
      var got=!!found[l.id];
      console.log('%c'+pad(l.t)+'%c'+(got?'✓  ':'?  ')+'%c'+(got?l.got:l.hint),S.time,got?S.ok:S.dim,got?S.none:S.dim);
    });
    if(n===all)console.log('%cEvery slot filled. That’s the whole broadcast. If you made it this far, we should probably talk: type hello.',S.sub);
    else console.log('%c'+n+' of '+all+' found. This browser keeps score. Nobody else does.',S.dim);
    console.log('%cAlso on: hello  ·  surf  ·  tune(5)',S.dim);
    return n+' of '+all+' found';
  }

  function hello(){
    console.log('%cChad Moravec',S.head);
    console.log('Hand-coded websites for therapists, out of Denver.\n\nhello@therapistweb.design\n(720) 466-1013\nhttps://calendly.com/chad-m-moravec/intro-call\nhttps://therapistweb.design\n\nWeb apps and experiments: https://studionull.io\n\nTell me you came in through the console. I’ll want to hear about it.');
    return 'Talk soon.';
  }

  function surf(){
    if(window.twdSurf){window.twdSurf();return 'Surfing. Only the real code ('+KONAMI+') goes in the guide, though.';}
    location.href='/#surf';
    return 'Heading to the TV.';
  }

  /* bare words work as commands: type guide, not guide(). Own-property check, because the homepage
     has an element with id="guide" and the window already answers to that name. */
  [['guide',guide],['hello',hello],['surf',surf]].forEach(function(c){
    try{if(!Object.prototype.hasOwnProperty.call(window,c[0]))Object.defineProperty(window,c[0],{get:c[1],configurable:true});}catch(e){}
  });
  try{
    if(!Object.prototype.hasOwnProperty.call(window,'tune'))window.tune=function(n){
      if(parseInt(n,10)===1)return 'There’s no channel 1 on a TV. The FCC took it back in 1948. You’re on it right now.';
      if(window.twdTune)return window.twdTune(n);
      return 'The set is on the homepage: '+location.origin+'/';
    };
  }catch(e){}

  /* the sign-on */
  try{
    var back=!!found.console,n0=count();
    console.log('%c CH 01 %c  You found the back of the set.',S.lcd,S.head);
    console.log('%cTherapist Web Design%c\nWebsites for therapists and other small businesses. Designed, written and coded by Chad Moravec in Denver.\n\nSite     https://therapistweb.design\nEmail    hello@therapistweb.design\nPhone    (720) 466-1013\nCall     https://calendly.com/chad-m-moravec/intro-call\n\nWeb apps, client portals and stranger experiments live at Studio Null: https://studionull.io\n',S.sub,S.none);
    console.log((back?'Welcome back. '+n0+' of '+LIST.length+' found so far.\n\n':'')+
      'Hand-written, start to finish. No framework, no page builder, no build step. View source all you like, it reads the way it was typed.\n\n'+
      'If you’re a therapist and you opened the console, you’re already more technical than most of my clients. Type hello and say hi.\n\n'+
      'TVs skip channel 1. The FCC took it back in 1948 and nobody ever got it back, so the console lives there now.');
    var hr=+new Intl.DateTimeFormat('en-US',{hour:'numeric',hour12:false,timeZone:'America/Denver'}).format(new Date());
    if(hr>=0&&hr<6){
      var clock=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Denver'}).format(new Date()).replace(/\s?AM$/,' a.m.');
      console.log('%cIt’s '+clock+' in Denver. The TV signed off at midnight. The console never does.',S.dim);
    }
    console.log('%cType guide for tonight’s listings. Or click the page and try '+KONAMI+'.',S.ok);
    if(/^\/contact/.test(path))console.log('%cAnything below this from calendly.com or recaptcha.net is Calendly talking to itself inside the booking frame. Their frame, their logs.','color:#6b6d78;font-style:italic');
    mark('console',true);
  }catch(e){}

  /* finds reported by the pages, including any from before this file loaded */
  var q=window.twdEggs||[];
  window.twdEggs={push:function(id){mark(id);}};
  q.forEach(function(id){mark(id);});
  if(/^\/channel-0/.test(path))mark('zero');

  /* the code works on every page; off the homepage it takes you to the TV */
  var seq=['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'],pos=0;
  document.addEventListener('keydown',function(e){
    if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
    var k=(e.key||'').toLowerCase();
    pos=(k===seq[pos])?pos+1:(k===seq[0]?1:0);
    if(pos<seq.length)return;pos=0;
    console.log('%c KONAMI %c  Code accepted. In Contra that was 30 lives. Here it’s every channel at once.',S.lcd,S.sub);
    mark('surf');
    if(!home)setTimeout(function(){location.href='/#surf';},700);
  });
})();
