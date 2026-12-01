import re
h=open('/tmp/claude-0/xfer/kr-contact.html').read()
se=h.index('</style>'); head=h[:se]; body=h[se+8:]
# --- CSS: drop the contact-page #page rules, keep everything for #jk/#jk2
lines=head.split('\n'); keep=[]
for l in lines:
    if l.startswith('#page ') or l.startswith('@media (max-width:900px){#page '): continue
    keep.append(l)
css='\n'.join(keep)
css=css.replace('<style>','<style id="jkcss" media="not all">',1)
blogcss='''
/* blog list and posts */
#page .page-section{min-height:0!important;padding-top:0!important;background:#EDEFEA!important}
#page .page-section .section-background,#page .sqs-section-background{display:none!important}
#page .page-section .content-wrapper{padding:10px 4vw 90px!important;max-width:1400px!important;margin:0 auto!important}
#page,#page p,#page li,#page a,#page span,#page time,#page div{font-family:"Hanken Grotesk","Helvetica Neue",Arial,sans-serif}
#page .blog-masonry{max-width:none!important;padding:0!important}
#BlogMasonryContainer{height:auto!important;display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:56px 40px;opacity:1!important}
#BlogMasonryContainer .hentry{position:static!important;transform:none!important;width:auto!important;left:auto!important;top:auto!important;opacity:1!important;margin:0!important;display:flex;flex-direction:column}
#BlogMasonryContainer .blog-image-wrapper{margin:0 0 18px!important}
#BlogMasonryContainer .blog-image-wrapper:empty{display:none}
#BlogMasonryContainer .blog-image-wrapper .image-wrapper,#BlogMasonryContainer .blog-image-wrapper a{display:block;aspect-ratio:4/3;overflow:hidden;padding:0!important;height:auto!important;background:#fff}
#BlogMasonryContainer .blog-image-wrapper img{position:static!important;width:100%!important;height:100%!important;object-fit:cover;opacity:1!important;filter:saturate(.82) contrast(1.03)}
#BlogMasonryContainer .blog-item-summary{text-align:left!important;border-top:1px solid #B06A4F;padding-top:16px}
#BlogMasonryContainer .blog-meta-section{margin:0 0 10px!important;text-align:left!important;justify-content:flex-start!important}
#BlogMasonryContainer .blog-meta-section,#BlogMasonryContainer .blog-meta-section *{font-size:12px!important;letter-spacing:.14em!important;text-transform:uppercase!important;color:#97553E!important;font-weight:500!important}
#BlogMasonryContainer .blog-author,#BlogMasonryContainer .blog-meta-delimiter,#BlogMasonryContainer .blog-meta-secondary{display:none!important}
#BlogMasonryContainer .blog-meta-primary .blog-date,#BlogMasonryContainer .blog-meta-secondary .blog-date{display:inline!important}
#BlogMasonryContainer .blog-title{margin:0 0 10px!important;text-align:left!important}
#BlogMasonryContainer .blog-title,#BlogMasonryContainer .blog-title a{font-family:"Gilda Display",Georgia,serif!important;font-weight:400!important;font-size:clamp(22px,1.9vw,28px)!important;line-height:1.2!important;letter-spacing:-.01em!important;color:#1E2725!important;text-decoration:none!important;text-transform:none!important}
#BlogMasonryContainer .blog-title a:hover{color:#97553E!important}
#BlogMasonryContainer .blog-excerpt,#BlogMasonryContainer .blog-excerpt p{font-size:15.5px!important;line-height:1.6!important;color:#5B6764!important;text-align:left!important;margin:0!important}
#BlogMasonryContainer .blog-more-link{display:none!important}
@media (max-width:980px){#BlogMasonryContainer{grid-template-columns:repeat(2,minmax(0,1fr));gap:44px 28px}}
@media (max-width:620px){#BlogMasonryContainer{grid-template-columns:minmax(0,1fr);gap:40px}#page .page-section .content-wrapper{padding:6px 6vw 70px!important}}
#jk .bloghead{padding:clamp(96px,10vw,150px) 0 clamp(28px,3.4vw,48px)!important;background:#EDEFEA!important}
#jk .bloghead .wrap{display:block!important;max-width:1400px!important;width:auto!important;margin:0 auto!important;padding:0 4vw!important}
#jk .bloghead h1{font-family:"Gilda Display",Georgia,serif!important;font-weight:400!important;font-size:clamp(38px,5.2vw,72px)!important;line-height:1.05!important;letter-spacing:-.01em!important;color:#1E2725!important;max-width:17ch;margin:14px 0 0!important;text-transform:none!important}
html.jk-new body #siteWrapper #page #BlogMasonryContainer .hentry,html.jk-new body #siteWrapper #page #BlogMasonryContainer .hentry *{text-align:left!important}
@media (max-width:620px){#jk .bloghead .wrap{padding:0 6vw!important}}
body.view-item #jk .bloghead{display:none!important}
html.jk-new body.view-item #siteWrapper #page .blog-item-wrapper,html.jk-new body.view-item #siteWrapper #page .blog-item-wrapper :is(h1,h2,h3,h4,p,li,div,span,time){text-align:left!important}
#jktop #jk{padding-bottom:0!important;min-height:0!important}
#jk .bloghead{margin-bottom:0!important}
body.view-item #jktop #jk{min-height:84px!important}
body.view-item #page .page-section .content-wrapper{padding-top:clamp(36px,6vw,80px)!important;max-width:820px!important}
body.view-item .blog-item-wrapper{padding:0!important;width:100%!important;max-width:none!important}
body.view-item .blog-item-inner-wrapper{width:100%!important;max-width:none!important;margin:0!important}
body.view-item .blog-item-top-wrapper{margin:0 0 34px!important;padding:0 0 26px!important;border-bottom:1px solid #C8CFC7;display:flex;flex-direction:column-reverse;gap:16px}
body.view-item .blog-item-title h1.entry-title{font-family:"Gilda Display",Georgia,serif!important;font-weight:400!important;font-size:clamp(34px,4.6vw,58px)!important;line-height:1.08!important;letter-spacing:-.01em!important;color:#1E2725!important;margin:0!important;text-transform:none!important;text-wrap:balance}
body.view-item .blog-item-meta-wrapper,body.view-item .blog-item-meta-wrapper *{font-size:12.5px!important;letter-spacing:.14em!important;text-transform:uppercase!important;color:#97553E!important;font-weight:500!important;margin:0!important}
body.view-item .blog-meta-item--author{display:none!important}
body.view-item .blog-item-content p,body.view-item .blog-item-content li{font-size:18px!important;line-height:1.72!important;color:#2A3432!important}
body.view-item .blog-item-content h2,body.view-item .blog-item-content h3,body.view-item .blog-item-content h4{font-family:"Gilda Display",Georgia,serif!important;font-weight:400!important;color:#1E2725!important;letter-spacing:-.005em!important;line-height:1.2!important;text-transform:none!important;margin-top:1.6em!important}
body.view-item .blog-item-content h2{font-size:clamp(26px,2.8vw,34px)!important}
body.view-item .blog-item-content h3{font-size:clamp(21px,2.1vw,26px)!important}
body.view-item .blog-item-content a{color:#97553E!important;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}
body.view-item .blog-item-content strong{font-weight:600;color:#1E2725}
body.view-item .blog-item-content .sqs-block{padding-left:0!important;padding-right:0!important}
body.view-item .blog-item-content .sqs-row{margin-left:0!important;margin-right:0!important}
body.view-item .blog-item-content .sqs-layout{padding-left:0!important;padding-right:0!important}
body.view-item .blog-item-content img{filter:saturate(.85)}
body.view-item .blog-item-comments,body.view-item .blog-item-author-profile-wrapper{display:none!important}
.item-pagination{background:#DEE3DD!important;border:0!important;padding:38px 4vw!important;margin:0!important}
.item-pagination .item-pagination-link{color:#1E2725!important;text-decoration:none!important}
.item-pagination .item-pagination-title{font-family:"Gilda Display",Georgia,serif!important;font-weight:400!important;font-size:clamp(18px,1.8vw,24px)!important;line-height:1.25!important;color:#1E2725!important;text-transform:none!important;letter-spacing:0!important}
.item-pagination .item-pagination-prev-next{font-family:"Hanken Grotesk",Arial,sans-serif!important;font-size:12px!important;letter-spacing:.14em!important;text-transform:uppercase!important;color:#97553E!important}
.item-pagination .item-pagination-icon svg{stroke:#97553E!important}
'''
css=css+blogcss
# --- markup
jt=body.index('<div id="jktop"'); jb=body.index('<div id="jkbot"')
top=body[jt:jb]
mm_end=top.index('</div>',top.index('class="mm-foot"'))  # not reliable; find the ph-hero start instead
ph=top.index('<section class="ph-hero')
top=top[:ph]+'<section class="sec bloghead"><div class="wrap"><p class="eyebrow">Blog</p><h1>Notes on overgiving, betrayal and burnout.</h1></div></section></div></div>'
top=top.replace('aria-current="page"','')
top=top.replace('<a href="/blog">Blog</a>','<a href="/blog" aria-current="page">Blog</a>',1)
rest=body[jb:]
# bottom: drop the contact-only note section
ns=rest.index('<section class="sec"'); ne=rest.index('</section>',ns)+10
bot=rest[:ns]+rest[ne:]
# split scripts off bottom
si=bot.index('<script>'); botdiv=bot[:si]; scripts=bot[si:]
assert scripts.count('<script>')==2, scripts.count('<script>')
mover_end=scripts.index('</script>')+9
init=scripts[mover_end:]
gate='''<script>(function(){var ok=false;try{var q=location.search,r=document.referrer||'';if(/[?&]new=1/.test(q)||/\\/new-[a-z-]+/.test(r)||sessionStorage.getItem('jkNew')==='1'){ok=true;sessionStorage.setItem('jkNew','1')}if(/[?&]new=0/.test(q)){ok=false;sessionStorage.removeItem('jkNew')}}catch(e){}window.__jkNew=ok;if(ok){var s=document.getElementById('jkcss');if(s)s.media='all';document.documentElement.classList.add('jk-new')}
function go(){var t=document.getElementById('jktop'),b=document.getElementById('jkbot');if(!ok){if(t)t.remove();if(b)b.remove();return}var w=document.getElementById('siteWrapper');if(!w){return setTimeout(go,50)}w.parentNode.insertBefore(t,w);w.parentNode.insertBefore(b,w.nextSibling);t.style.display='';b.style.display=''}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();</script>'''
init=init.replace('document.addEventListener("DOMContentLoaded",function(){','document.addEventListener("DOMContentLoaded",function(){if(!window.__jkNew)return;',1)
assert 'if(!window.__jkNew)return;' in init
out=css+'</style>'+top+botdiv+gate+init
assert 'ld+json' not in out
open('blog-inject.html','w').write(out); print(len(out), out.count('<div'), out.count('</div>'))
