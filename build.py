"""Builds the static website from business.json.   Usage:  python3 build.py   ->  writes ./website/**
Edit business.json (name, email, domain, prices, download links) and run again."""
import json, pathlib, re, shutil, datetime, html

ROOT = pathlib.Path(__file__).resolve().parent
B = json.loads((ROOT / "business.json").read_text(encoding="utf-8"))
B.setdefault("google_site_verification", "")
B.setdefault("cf_beacon_token", "")
B["n_chars"] = len(json.loads((ROOT / ".." / "hybrid_anime_ai" / "mobile" / "characters.json").read_text(encoding="utf-8"))) if (ROOT / ".." / "hybrid_anime_ai" / "mobile" / "characters.json").exists() else 35
TODAY = datetime.date.today().isoformat()
OUT = ROOT / "website"
if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir()
(OUT / "img").mkdir()
CH = ROOT / ".." / "hybrid_anime_ai" / "mobile" / "chars"
for cid in ("sakura", "aarav", "mochi", "luna", "ember", "meera"):
    for st in ("neutral", "happy"):
        src = CH / cid / f"{st}.svg"
        if src.exists():
            shutil.copy(src, OUT / "img" / f"{cid}-{st}.svg")

CSS = """:root{--bg:#fbfaf6;--c:#fff;--t:#17201c;--m:#56625c;--a:#1d6b57;--a2:#e8912d;--b:#e2e6de;--soft:#eef4ef;--on:#fff}
@media(prefers-color-scheme:dark){:root{--bg:#0f1512;--c:#17201b;--t:#eaf0ec;--m:#9aa8a0;--a:#52c7a5;--a2:#f2a94e;--b:#26332c;--soft:#141d18;--on:#0b1511}}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--t);font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Devanagari",sans-serif}
a{color:var(--a)}img,svg{max-width:100%;height:auto}.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
header.top{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--b)}
header.top .wrap{display:flex;align-items:center;gap:18px;min-height:60px;flex-wrap:wrap}
.logo{font-weight:800;font-size:20px;letter-spacing:-.02em;color:var(--t);text-decoration:none;margin-right:auto;display:flex;align-items:center;gap:8px}
.logo i{width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,var(--a),var(--a2));display:inline-block}
nav.m{display:flex;gap:16px;flex-wrap:wrap;align-items:center}nav.m a{color:var(--m);text-decoration:none;font-size:15px}nav.m a:hover{color:var(--t)}nav.m a.btn{color:var(--on)}
.btn{display:inline-block;background:var(--a);color:var(--on);padding:12px 22px;border-radius:12px;text-decoration:none;font-weight:700;margin:4px 8px 4px 0;border:2px solid var(--a)}
.btn.alt{background:transparent;color:var(--a)}.btn.sm{padding:8px 14px;font-size:14px;margin:0}.btn.off{opacity:.55;pointer-events:none}
main.prose{max-width:820px;margin:0 auto;padding:30px 20px 60px}
h1{font-size:clamp(30px,5.2vw,48px);line-height:1.1;letter-spacing:-.025em;margin:.2em 0 .3em}h2{font-size:clamp(23px,3.4vw,32px);line-height:1.2;letter-spacing:-.015em;margin:1.4em 0 .4em}h3{font-size:18px;margin:1.1em 0 .2em}
.lead{font-size:clamp(18px,2.2vw,21px);color:var(--m)}.eyebrow{color:var(--a);font-weight:700;font-size:13px;letter-spacing:.08em;text-transform:uppercase}
.hero{padding:44px 0 28px;display:grid;grid-template-columns:1.1fr .9fr;gap:30px;align-items:center}
.cast{position:relative;height:340px}.cast img{position:absolute;height:auto;filter:drop-shadow(0 14px 22px rgba(0,0,0,.18))}
.cast img:nth-child(1){width:46%;left:0;bottom:0;z-index:2}.cast img:nth-child(2){width:42%;right:0;bottom:14px;z-index:1}.cast img:nth-child(3){width:30%;left:34%;top:0;z-index:3}
section.s{padding:34px 0}section.alt{background:var(--soft);border-block:1px solid var(--b)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin:18px 0}
.card{background:var(--c);border:1px solid var(--b);border-radius:16px;padding:20px;min-width:0}.card h3{margin-top:0}.card p{margin:.3em 0 0;color:var(--m)}
.price{font-size:34px;font-weight:800}.price small{font-size:15px;font-weight:400;color:var(--m)}.pop{border:2px solid var(--a)}
.steps{counter-reset:s;display:grid;gap:12px;padding:0;list-style:none}.steps li{counter-increment:s;background:var(--c);border:1px solid var(--b);border-radius:14px;padding:14px 16px 14px 54px;position:relative}
.steps li:before{content:counter(s);position:absolute;left:14px;top:12px;width:28px;height:28px;border-radius:50%;background:var(--a);color:var(--on);display:grid;place-items:center;font-weight:800;font-size:14px}
.note{background:var(--soft);border-left:4px solid var(--a2);padding:12px 16px;border-radius:8px}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid var(--b);padding:9px 8px;text-align:left}th{font-size:14px;color:var(--m)}.tw{overflow-x:auto}
details{background:var(--c);border:1px solid var(--b);border-radius:12px;padding:12px 16px;margin:10px 0}summary{cursor:pointer;font-weight:700}details p{margin:.6em 0 0;color:var(--m)}
.crumbs{font-size:14px;color:var(--m);padding-top:18px}.crumbs a{color:var(--m)}
.meta{font-size:14px;color:var(--m)}.tldr{border-left:4px solid var(--a,#6c5ce7);margin:18px 0}.card .tag{margin:0 0 6px}
.ctaband{background:linear-gradient(135deg,var(--a),color-mix(in srgb,var(--a) 60%,var(--a2)));color:var(--on);border-radius:20px;padding:34px 26px;text-align:center;margin:30px 0}.ctaband h2{margin-top:0}.ctaband .btn{background:var(--on);color:var(--a);border-color:var(--on)}.ctaband .btn.alt{background:transparent;color:var(--on)}
footer.f{border-top:1px solid var(--b);color:var(--m);font-size:14px;padding:30px 0;margin-top:30px}footer.f .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:22px}footer.f a{color:var(--m);display:block;padding:2px 0;text-decoration:none}footer.f a:hover{color:var(--t)}footer.f h4{color:var(--t);margin:0 0 6px;font-size:14px}
.tag{display:inline-block;background:var(--soft);border:1px solid var(--b);border-radius:99px;padding:2px 10px;font-size:13px;color:var(--m);margin:2px 4px 2px 0}
@media(max-width:820px){.hero{grid-template-columns:1fr;padding-top:26px}.cast{height:260px}nav.m{gap:12px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}"""

NAV = [("/features.html", "Features"), ("/pricing.html", "Pricing"), ("/blog/", "Blog"), ("/faq.html", "FAQ"), ("/hi.html", "हिंदी")]
LEGAL = [("/privacy.html", "Privacy Policy"), ("/terms.html", "Terms of Service"), ("/refund.html", "Refund Policy"), ("/shipping.html", "Digital Delivery"), ("/contact.html", "Contact")]
PAGES = []          # (path, priority)

def sub(s):
    return re.sub(r"\{\{(\w+)\}\}", lambda m: str(B[m.group(1)]), s)

def jd(obj):
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "</script>"

def page(fname, title, desc, body, ld=None, lang="en", layout="prose", crumbs=None, alt=None, prio="0.6", noindex=False):
    url = "{{domain}}/" + re.sub(r"index\.html$", "", fname)
    ld = list(ld or [])
    if crumbs:
        ld.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": "{{domain}}" + h} for i, (n, h) in enumerate([("Home", "/")] + crumbs)]})
    nav = "".join(f'<a href="{h}">{t}</a>' for h, t in NAV)
    head = (f'<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{title}</title><meta name="description" content="{desc}"><link rel="canonical" href="{url}"><link rel="alternate" type="application/rss+xml" title="Blog" href="/feed.xml">'
            + ('<meta name="robots" content="noindex">' if noindex else '<meta name="robots" content="index,follow,max-image-preview:large">')
            + '<meta name="theme-color" content="#1d6b57"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="manifest" href="/manifest.webmanifest">'
            f'<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><meta property="og:url" content="{url}">'
            '<meta property="og:site_name" content="{{brand}}"><meta property="og:image" content="{{domain}}/og.png"><meta property="og:locale" content="' + ("hi_IN" if lang == "hi" else "en_IN") + '">'
            '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + title + '"><meta name="twitter:description" content="' + desc + '"><meta name="twitter:image" content="{{domain}}/og.png">'
            + (alt or "") + ('<meta name="google-site-verification" content="{{google_site_verification}}">' if B["google_site_verification"] else "")
            + "<style>" + CSS + "</style>" + "".join(jd(o) for o in ld) + "</head><body>")
    header = ('<header class="top"><div class="wrap"><a class="logo" href="/"><i></i>{{brand}}</a><nav class="m">' + nav + '<a class="btn sm" href="/download.html">Download</a></nav></div></header>')
    inner = body if layout == "full" else '<main class="prose">' + body + "</main>"
    cols = ('<div class="cols"><div><h4>{{brand}}</h4><p>A personal AI assistant for PC and Android. Made in {{city}}, India.</p></div>'
            '<div><h4>Product</h4><a href="/features.html">Features</a><a href="/download.html">Download</a><a href="/pricing.html">Pricing</a><a href="/faq.html">FAQ</a></div>'
            '<div><h4>Learn</h4><a href="/about.html">About</a><a href="/blog/">Blog</a><a href="/hi.html">हिंदी में जानकारी</a></div>'
            '<div><h4>Legal</h4>' + "".join(f'<a href="{h}">{t}</a>' for h, t in LEGAL) + "</div></div>")
    beacon = '<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token": "{{cf_beacon_token}}"}\'></script>' if B["cf_beacon_token"] else ""
    foot = '<footer class="f"><div class="wrap">' + cols + '<p style="margin-top:20px">© 2026 {{owner}} · {{brand}}</p></div></footer>' + beacon + "</body></html>"
    p = OUT / fname
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(sub(head + header + inner + foot), encoding="utf-8")
    if not noindex:
        PAGES.append((fname, prio))

def plan_cards():
    return """<div class="grid">
<div class="card"><h3>Free</h3><div class="price">₹0</div><ul><li>Everyday features, fully offline on your phone / PC</li><li>{{n_chars}} characters, Hindi / English / Hinglish</li><li>Reminders, notes, expenses, backup</li><li>Adapts to you: set its tone and reply length, teach it your own routines and daily jobs</li><li>PC cleaner &amp; health check</li><li>No account, no setup</li></ul></div>
<div class="card pop"><h3>Premium</h3><div class="price">₹{{price_premium_monthly_inr}} <small>/ month</small></div><p style="margin:0;color:var(--m)">or ₹{{price_premium_yearly_inr}} / year</p><ul><li>Everything in Free</li><li>Smart AI chat &ndash; nothing to set up, no keys or accounts to paste</li><li>Live news, language tutor, screen control, natural voice, call recording</li><li>Writes message drafts in your style (you press send)</li><li>Fair daily use: {{quota_chat}} chats, {{quota_agent}} screen-agent steps, {{quota_news}} news, {{quota_tts}} voice replies; resets every day</li></ul></div></div>"""

def dl_buttons():
    w, a = B["windows_url"], B["android_url"]
    wb = f'<a class="btn" href="{w}">Download for Windows</a>' if w.startswith("http") else '<span class="btn off">Windows: link coming soon</span>'
    ab = f'<a class="btn" href="{a}">Download for Android</a>' if a.startswith("http") else '<span class="btn off">Android: link coming soon</span>'
    return wb + ab

def cta(title="Try {{brand}} free", text="No account, no setup. Say hello in Hindi, English or Hinglish."):
    return f'<div class="ctaband"><h2>{title}</h2><p>{text}</p><a class="btn" href="/download.html">Download free</a><a class="btn alt" href="/pricing.html">See plans</a></div>'

ORG = {"@context": "https://schema.org", "@type": "Organization", "name": "{{brand}}", "url": "{{domain}}/", "logo": "{{domain}}/favicon.svg", "email": "{{email}}", "sameAs": ["https://github.com/wegoswami"],
       "founder": {"@type": "Person", "name": "{{owner}}"}, "address": {"@type": "PostalAddress", "addressLocality": "Gaya", "addressRegion": "Bihar", "addressCountry": "IN"}}
SITE = {"@context": "https://schema.org", "@type": "WebSite", "name": "{{brand}}", "url": "{{domain}}/", "inLanguage": ["en", "hi"]}
APP = {"@context": "https://schema.org", "@type": "SoftwareApplication", "name": "{{brand}}", "applicationCategory": "UtilitiesApplication", "operatingSystem": "Windows, Android",
       "description": "A personal AI assistant with an animated character for PC and Android. Works offline and online, speaks Hindi, English and Hinglish, and can operate your apps.",
       "offers": [{"@type": "Offer", "price": "0", "priceCurrency": "INR", "name": "Free"}, {"@type": "Offer", "price": "{{price_premium_monthly_inr}}", "priceCurrency": "INR", "name": "Premium Monthly"}, {"@type": "Offer", "price": "{{price_premium_yearly_inr}}", "priceCurrency": "INR", "name": "Premium Yearly"}],
       "author": {"@type": "Organization", "name": "{{brand}}"}, "inLanguage": ["en", "hi"]}
# ---------------------------------------------------------------- landing pages
FAQ = [
 ("Is {{brand}} free?", "Yes. The Free plan costs nothing and works offline: reminders, notes, expenses, the PC cleaner, routines and all {{n_chars}} characters. Premium (₹{{price_premium_monthly_inr}}/month or ₹{{price_premium_yearly_inr}}/year) adds our smart AI chat, live news, language tutor, screen control, natural voice and call recording."),
 ("Does it work without internet?", "Everyday features run on your device without internet. Smart AI chat, live news and natural voice need internet and are part of Premium. Voice input uses your phone's or PC's own speech recognition, which on some devices may use the network."),
 ("Which languages does it speak?", "Hindi, English and Hinglish (Hindi written in English letters). You can switch the language of replies any time."),
 ("Is my data private?", "Your memory, notes, reminders and settings stay on your device. Premium AI requests go through our server to the AI provider only to get a reply; we do not keep your chats. Read the full <a href=\"/privacy.html\">Privacy Policy</a>."),
 ("How do I install the Android app?", "Download the APK from the <a href=\"/download.html\">download page</a>, open it, and allow “install from this source” when Android asks. If you already have an older version signed differently, uninstall it first. Full steps are on the download page."),
 ("Windows says “unknown publisher”. Is it safe?", "New apps without a paid code-signing certificate show a SmartScreen warning. Only download from this website. Choose “More info” then “Run anyway” if you trust the source."),
 ("Is it on the Google Play Store?", "Not yet. For now you download it directly from this website. We will announce other stores on this site."),
 ("Can I use one Premium key on many devices?", "One key works on up to 3 of your devices."),
 ("Does it record calls?", "Call recording is an optional Premium feature that you switch on yourself. Laws on recording calls differ by place, so tell the other person and follow the rules where you live."),
 ("What is your refund policy?", "Purchases are final because the Free plan lets you try the app first. If you were charged twice, charged without getting a key, or have a similar payment error, we fix it. See the <a href=\"/refund.html\">Refund &amp; Cancellation Policy</a>."),
 ("Who makes {{brand}}?", "{{brand}} is made by {{owner}} in {{city}}, India. Write to <a href=\"mailto:{{email}}\">{{email}}</a>."),
]
def faq_html():
    return "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in FAQ)
def faq_ld():
    strip = lambda s: re.sub(r"<[^>]+>", "", s).replace("&amp;", "&")
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": strip(q), "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in FAQ]}

page("index.html", "{{brand}} – Personal AI assistant for PC & Android in Hindi, English & Hinglish",
     "Made in India. A friendly animated AI assistant that talks in Hindi, English and Hinglish, works offline, and can operate your phone and PC apps. Free to start.",
     """<div class="wrap"><div class="hero"><div><span class="eyebrow">Made in India · Hindi · English · Hinglish</span>
<h1>The AI assistant that actually does things for you</h1>
<p class="lead">{{brand}} is a friendly animated character on your PC and phone. Talk to it like a person: it sets reminders, keeps your notes and expenses, cleans your PC, and with Premium it chats, reads the news and can open apps, scroll and search for you.</p>
<p><a class="btn" href="/download.html">Download free</a><a class="btn alt" href="/features.html">See what it can do</a></p>
<p><span class="tag">Works offline</span><span class="tag">No account needed</span><span class="tag">Windows &amp; Android</span><span class="tag">{{n_chars}} characters</span></p></div>
<div class="cast" aria-hidden="true"><img src="/img/sakura-happy.svg" alt="" width="260" height="300" loading="eager"><img src="/img/aarav-neutral.svg" alt="" width="240" height="290"><img src="/img/mochi-happy.svg" alt="" width="190" height="190"></div></div></div>
<section class="s alt"><div class="wrap"><h2 style="margin-top:0">What you can say to it</h2><div class="grid">
<div class="card"><h3>“Kal subah 7 baje yaad dilana”</h3><p>Reminders, notes and expenses in Hindi, English or Hinglish. Works offline.</p></div>
<div class="card"><h3>“Agla gaana”</h3><p>Change songs, pause, scroll reels or like a video on Android, and control media on PC.</p></div>
<div class="card"><h3>“Be short and formal”</h3><p>Tell it how to talk. It adapts its tone and reply length to you.</p></div>
<div class="card"><h3>“Jab main good morning bolu…”</h3><p>Teach it your own routines and daily jobs, and it follows them.</p></div>
<div class="card"><h3>“Clean my PC”</h3><p>One-word cleaner, health check and self-repair on Windows.</p></div>
<div class="card"><h3>“Latest news” (Premium)</h3><p>Smart AI chat, live news, a language tutor and message drafts in your style.</p></div></div></div></section>
<section class="s"><div class="wrap"><h2 style="margin-top:0">Built to be private and light</h2><div class="grid">
<div class="card"><h3>📴 Offline first</h3><p>Everyday features run on your device. You do not need to sign up or paste any AI key.</p></div>
<div class="card"><h3>🔒 Your data stays with you</h3><p>Memory, notes and settings live on your device. See the <a href="/privacy.html">Privacy Policy</a>.</p></div>
<div class="card"><h3>🎭 Characters with life</h3><p>{{n_chars}} characters that show what they are doing: searching, thinking, listening, celebrating.</p></div>
<div class="card"><h3>🇮🇳 Made in {{city}}</h3><p>Built by one developer in India, for people who talk in Hindi and Hinglish.</p></div></div></div></section>
<section class="s alt"><div class="wrap"><h2 style="margin-top:0">Plans</h2>""" + plan_cards() + """<p><a href="/pricing.html">Full pricing details →</a></p></div></section>
<section class="s"><div class="wrap"><h2 style="margin-top:0">Questions people ask</h2>""" + faq_html() + """<p><a href="/faq.html">More answers →</a></p>""" + cta() + "</div></section>",
     ld=[ORG, SITE, APP], layout="full", alt='<link rel="alternate" hreflang="hi" href="{{domain}}/hi.html"><link rel="alternate" hreflang="en" href="{{domain}}/">', prio="1.0")

page("features.html", "Features – Reminders, voice, screen control & more | {{brand}}",
     "Everything {{brand}} can do: Hindi, English and Hinglish voice, offline reminders and notes, PC cleaner, routines, media and reels control, and Premium AI chat and screen agent.",
     """<div class="crumbs"><a href="/">Home</a> › Features</div><h1>What {{brand}} can do</h1><p class="lead">A personal assistant that works on Windows and Android, offline for everyday tasks and online for the smart stuff.</p>
<h2>Free, offline</h2><div class="grid">
<div class="card"><h3>Talk in your language</h3><p>Hindi, English and Hinglish, by voice or by typing.</p></div>
<div class="card"><h3>Reminders &amp; notes</h3><p>Set a reminder in one sentence. Keep notes and track expenses. Backup and restore.</p></div>
<div class="card"><h3>Learns your style</h3><p>Ask for short or detailed replies, a formal or friendly tone. Teach it your own commands and daily jobs.</p></div>
<div class="card"><h3>Gestures that show activity</h3><p>The character searches, reads, thinks, listens and celebrates so you know what it is doing.</p></div>
<div class="card"><h3>Media &amp; reels (Android)</h3><p>Next or previous song, pause and play, next reel, like, and timed auto-scroll with a break reminder. Needs the Accessibility permission.</p></div>
<div class="card"><h3>PC cleaner &amp; health</h3><p>Clean junk, check health and repair common slowdowns on Windows with one word.</p></div></div>
<h2>Premium</h2><div class="grid">
<div class="card"><h3>Smart AI chat</h3><p>Natural conversation with nothing to set up. No keys, no accounts.</p></div>
<div class="card"><h3>Live news &amp; tutor</h3><p>Ask for today's headlines or practise a language with a patient tutor.</p></div>
<div class="card"><h3>Screen control</h3><p>Open apps, type, scroll and search for you on Windows and Android.</p></div>
<div class="card"><h3>Natural voice</h3><p>A human-sounding male or female voice instead of a robotic one.</p></div>
<div class="card"><h3>Drafts in your style</h3><p>It writes WhatsApp, SMS or email drafts. You review them and press send yourself.</p></div>
<div class="card"><h3>Call recording</h3><p>Optional and switched on by you. Follow the recording laws where you live.</p></div></div>
<div class="note">Some features depend on your phone or PC and on the permissions you allow. You can turn each one off.</div>""" + cta(),
     ld=[APP], layout="prose", crumbs=[("Features", "/features.html")], prio="0.9")

page("download.html", "Download {{brand}} for Windows and Android",
     "Download {{brand}}, the free personal AI assistant, for Windows and Android. Install steps and system notes.",
     """<div class="crumbs"><a href="/">Home</a> › Download</div><h1>Download {{brand}}</h1><p class="lead">Free to start. No account.</p>
<p>""" + dl_buttons() + """</p>
<h2>Install on Android</h2><ol class="steps"><li>Download the APK on your phone.</li><li>Open it. When Android asks, allow installing from this source (your browser or file manager).</li><li>Open {{brand}}, pick a character and start talking.</li><li>Optional: for screen control, Android will take you to Settings → Accessibility to switch it on. We explain what it does before you agree.</li></ol>
<div class="note">If Android says <b>“App not installed as package conflicts with an existing package”</b>, an older copy signed with a different key is installed. Uninstall it, then install this one.</div>
<h2>Install on Windows</h2><ol class="steps"><li>Download the installer or zip.</li><li>If Windows SmartScreen shows “unknown publisher”, choose <b>More info → Run anyway</b>. This happens with apps that are new.</li><li>Start {{brand}}. Your character appears on the desktop.</li></ol>
<h2>Good to know</h2><ul><li>Android 8.0 or newer.</li><li>Only download from this website.</li><li>Updates arrive from the same page. Your notes and settings stay on your device.</li></ul>""" + cta("Questions?", "Read the FAQ or write to us."),
     ld=[APP], crumbs=[("Download", "/download.html")], prio="0.9")

page("pricing.html", "Pricing – Free and Premium plans | {{brand}}", "Free (offline) and Premium plans for {{brand}}. Prices in INR; customers outside India may pay in USD.",
     """<div class="crumbs"><a href="/">Home</a> › Pricing</div><h1>Pricing</h1><p class="lead">Start free. Upgrade when you want the smart AI, screen control and natural voice.</p>""" + plan_cards() + """
<h2>Good to know</h2><ul>
<li><b>Premium</b> includes our AI service within daily fair-use limits shown on the plan; the limit resets every day. You never enter an AI key anywhere.</li>
<li><b>Prices</b> are in Indian Rupees (INR). Customers outside India may be shown a US-dollar price at checkout where available.</li>
<li><b>Payments</b> are processed securely by Razorpay. We never see or store your card, UPI or bank details.</li>
<li><b>Delivery:</b> instant. After payment you get a licence key on the confirmation page. Enter it in the app (Settings → Premium key).</li>
<li><b>One key works on up to 3 of your devices.</b></li>
<li><b>Refunds:</b> purchases are final, so please try the Free plan first. Exceptions are listed in the <a href="/refund.html">Refund &amp; Cancellation Policy</a>.</li></ul>
<h2>How to buy</h2><ol class="steps"><li>In the app say <b>“plans”</b>, then <b>“buy premium monthly”</b> or <b>“buy premium yearly”</b>.</li><li>Pay on the secure Razorpay page.</li><li>Copy the licence key into the app.</li></ol>
<p>Questions? <a href="/contact.html">Contact us</a>.</p>""",
     ld=[APP], crumbs=[("Pricing", "/pricing.html")], prio="0.8")

page("faq.html", "FAQ – Free plan, offline use, privacy, install | {{brand}}", "Answers about {{brand}}: pricing, offline use, languages, privacy, installing on Android and Windows, call recording and refunds.",
     """<div class="crumbs"><a href="/">Home</a> › FAQ</div><h1>Frequently asked questions</h1>""" + faq_html() + """<p>Still stuck? Write to <a href="mailto:{{email}}">{{email}}</a>.</p>""",
     ld=[faq_ld()], crumbs=[("FAQ", "/faq.html")], prio="0.7")

page("hi.html", "{{brand}} – हिंदी, अंग्रेज़ी और हिंग्लिश में आपका निजी AI असिस्टेंट", "{{brand}}: PC और Android के लिए AI असिस्टेंट जो हिंदी, अंग्रेज़ी और हिंग्लिश में बात करता है, ऑफ़लाइन चलता है और आपके ऐप चला सकता है।",
     """<h1>आपका अपना AI असिस्टेंट — PC और फ़ोन पर</h1><p class="lead">{{brand}} एक दोस्ताना एनिमेटेड किरदार है जो आपसे इंसान की तरह बात करता है। रिमाइंडर, नोट्स और खर्च का हिसाब रखता है, PC साफ़ करता है, और Premium में चैट, ख़बरें और ऐप चलाने का काम भी करता है।</p>
<p><a class="btn" href="/download.html">मुफ़्त डाउनलोड करें</a><a class="btn alt" href="/pricing.html">प्लान देखें</a></p>
<div class="grid"><div class="card"><h3>हिंदी, अंग्रेज़ी, हिंग्लिश</h3><p>जैसे बोलते हैं वैसे बात करें। बोलकर या लिखकर।</p></div>
<div class="card"><h3>बिना इंटरनेट के</h3><p>रोज़ के काम आपके फ़ोन या PC पर ही चलते हैं। अकाउंट बनाना ज़रूरी नहीं।</p></div>
<div class="card"><h3>आपके हिसाब से</h3><p>छोटा या लंबा जवाब, औपचारिक या दोस्ताना अंदाज़ — आप तय करें। अपने कमांड और रूटीन भी सिखा सकते हैं।</p></div>
<div class="card"><h3>गाना और रील्स (Android)</h3><p>“अगला गाना”, “अगली रील”, “लाइक करो” जैसे कमांड। Accessibility अनुमति चाहिए।</p></div>
<div class="card"><h3>आपकी जानकारी आपके पास</h3><p>नोट्स, रिमाइंडर और सेटिंग्स आपके डिवाइस पर रहती हैं। <a href="/privacy.html">गोपनीयता नीति</a> पढ़ें।</p></div>
<div class="card"><h3>भारत में बना</h3><p>{{city}} में बना, हिंदी बोलने वालों के लिए।</p></div></div>
<h2>कीमत</h2><p><b>Free:</b> ₹0 — ऑफ़लाइन रोज़मर्रा के फ़ीचर।<br><b>Premium:</b> ₹{{price_premium_monthly_inr}}/महीना या ₹{{price_premium_yearly_inr}}/साल — स्मार्ट AI चैट, लाइव ख़बरें, ट्यूटर, स्क्रीन कंट्रोल, प्राकृतिक आवाज़।</p>
<p>सवाल? <a href="mailto:{{email}}">{{email}}</a> पर लिखें।</p>""",
     ld=[APP], lang="hi", crumbs=[("हिंदी", "/hi.html")], alt='<link rel="alternate" hreflang="en" href="{{domain}}/"><link rel="alternate" hreflang="hi" href="{{domain}}/hi.html">', prio="0.8")

# ---------------------------------------------------------------- blog (posts/*.md, one file per post, URL /blog/<slug>/)
import markdown as _md, yaml as _yaml, math as _math
def load_posts():
    out = []
    for fp in sorted((ROOT / "posts").glob("*.md")):
        raw = fp.read_text(encoding="utf-8")
        m = re.match(r"---\n(.*?)\n---\n(.*)", raw, re.S)
        meta, md = _yaml.safe_load(m.group(1)), m.group(2)
        meta["slug"] = meta.get("slug") or fp.stem
        meta["kw"] = [k.strip() for k in str(meta.get("keywords", "")).split(",") if k.strip()]
        meta["date"] = str(meta.get("date", TODAY))
        meta["html"] = _md.markdown(md, extensions=["extra", "toc"])
        words = len(re.sub(r"<[^>]+>", " ", meta["html"]).split())
        meta["mins"] = max(1, _math.ceil(words / 200))
        out.append(meta)
    return sorted(out, key=lambda x: (x["date"], x["slug"]), reverse=True)
ROOT = pathlib.Path(__file__).parent
POSTS = load_posts()
_strip = lambda s: re.sub(r"<[^>]+>", "", str(s))
def related(p, n=3):
    sc = lambda q: (q["category"] == p.get("category")) * 2 + len(set(q["kw"]) & set(p["kw"]))
    return sorted([q for q in POSTS if q["slug"] != p["slug"]], key=lambda q: -sc(q))[:n]
def post_card(p):
    return f'<div class="card"><span class="tag">{p.get("category","")}</span><h3><a href="/blog/{p["slug"]}/">{p["title"]}</a></h3><p>{p["description"]}</p></div>'
for p in POSTS:
    url = "{{domain}}/blog/" + p["slug"] + "/"
    faq = p.get("faq") or []
    ld = [{"@context": "https://schema.org", "@type": "Article", "headline": p["title"], "description": p["description"], "datePublished": p["date"], "dateModified": p["date"],
           "keywords": ", ".join(p["kw"]), "author": {"@type": "Person", "name": "{{owner}}"}, "publisher": {"@type": "Organization", "name": "{{brand}}"},
           "mainEntityOfPage": url, "inLanguage": "en"}]
    if faq:
        ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": _strip(f["a"])}} for f in faq]})
    faqh = ("<h2>People also ask</h2>" + "".join(f"<details><summary>{f['q']}</summary><p>{f['a']}</p></details>" for f in faq)) if faq else ""
    rel = '<h2>Related articles</h2><div class="grid">' + "".join(post_card(q) for q in related(p)) + "</div>"
    body = ('<div class="crumbs"><a href="/">Home</a> › <a href="/blog/">Blog</a> › ' + p["category"] + '</div><h1>' + p["title"] + '</h1>'
            f'<p class="meta"><time datetime="{p["date"]}">{p["date"]}</time> · {p["mins"]} min read · By {{{{owner}}}}</p>'
            '<div class="card tldr"><b>Quick answer:</b> ' + p["tldr"] + "</div>" + p["html"] + faqh + cta() + rel +
            '<p class="meta">Topics: ' + ", ".join(p["kw"]) + "</p>")
    page(f"blog/{p['slug']}/index.html", p["title"] + " | {{brand}}", p["description"], body, ld=ld, crumbs=[("Blog", "/blog/"), (p["title"], "/blog/" + p["slug"] + "/")], prio="0.7")
page("blog/index.html", "Blog – Hindi voice assistant, offline AI and PC tips | {{brand}}", "Practical guides on Hindi voice assistants, offline AI on Android, reminders, PC cleaning and privacy.",
     '<div class="crumbs"><a href="/">Home</a> › Blog</div><h1>Blog</h1><p class="lead">Short, practical articles on voice assistants, offline AI, productivity and privacy.</p><div class="grid">' + "".join(post_card(p) for p in POSTS) + "</div>",
     ld=[{"@context": "https://schema.org", "@type": "Blog", "name": "{{brand}} Blog", "url": "{{domain}}/blog/", "blogPost": [{"@type": "BlogPosting", "headline": p["title"], "url": "{{domain}}/blog/" + p["slug"] + "/"} for p in POSTS]}],
     crumbs=[("Blog", "/blog/")], prio="0.8")
# RSS feed
_items = "".join(f"<item><title>{html.escape(p['title'])}</title><link>{{{{domain}}}}/blog/{p['slug']}/</link><guid>{{{{domain}}}}/blog/{p['slug']}/</guid><pubDate>{datetime.datetime.strptime(p['date'], '%Y-%m-%d').strftime('%a, %d %b %Y 00:00:00 +0000')}</pubDate><description>{html.escape(p['description'])}</description></item>" for p in POSTS)
(OUT / "feed.xml").write_text(sub('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>{{brand}} Blog</title><link>{{domain}}/blog/</link><description>Voice assistant and offline AI guides</description>' + _items + "</channel></rss>"), encoding="utf-8")
page("refund.html", "Refund & Cancellation Policy – EarthVasi", "Refund and cancellation policy for Earthvasi Pro.",
     """<h1>Refund &amp; Cancellation Policy</h1><p>Last updated: {{updated}}</p>
<h2>Free plan</h2><p>The free plan costs nothing and can be uninstalled at any time.</p>
<h2>No refunds for change of mind</h2><ul><li>Premium is a digital service that is delivered instantly, and the Free plan lets you try the app before you pay. Because of this, <b>we do not offer refunds</b> once a purchase is complete.</li>
<li><b>What we will still fix or refund:</b> (a) money was deducted but you did not receive a key, (b) you were charged twice for the same plan, (c) a payment failed but the amount was debited, or (d) we are unable to provide the Premium service you paid for. Email <a href="mailto:{{email}}">{{email}}</a> with the payment ID and we will issue the key or return the money.</li>
<li>Where a refund is due, it goes back to the original payment method through Razorpay. Banks usually take 5–10 working days to show the money.</li>
<li>Nothing in this policy limits any right you have under Indian consumer law.</li></ul>
<h2>Cancellation</h2><ul><li><b>Monthly / Yearly</b> plans are one-time payments for that period; they do <b>not</b> renew automatically unless we clearly tell you otherwise at checkout. To stop, simply do not buy again. Premium features end when the period ends and the app continues as the Free plan.</li></ul>
<h2>Failed or duplicate payments</h2><p>If money was deducted but you did not get a key, or you paid twice, write to us with the payment ID. We will issue the key or refund the extra payment promptly.</p>
<h2>Payment problems</h2><p>Email <a href="mailto:{{email}}">{{email}}</a> from the address you used to pay, with the payment ID. We reply within 2 working days.</p>""")

page("shipping.html", "Digital Delivery Policy – EarthVasi", "Earthvasi is delivered digitally. No physical shipping.",
     """<h1>Digital Delivery (Shipping) Policy</h1><p>Last updated: {{updated}}</p>
<p>EarthVasi is a <b>digital product</b>. Nothing is shipped physically and there are no shipping charges.</p>
<ul><li><b>Free app:</b> download from this website; available immediately.</li>
<li><b>Pro:</b> delivered instantly after payment. A licence key is shown on the confirmation page and sent by Razorpay to your email. Enter it in the app to unlock Pro.</li>
<li><b>If the key does not arrive:</b> wait 5 minutes, refresh the confirmation page, then email <a href="mailto:{{email}}">{{email}}</a> with your payment ID. We resolve delivery problems within 2 working days.</li>
<li><b>Delivery area:</b> worldwide (subject to payment-provider availability).</li></ul>""")

page("contact.html", "Contact – EarthVasi", "Contact and grievance details for EarthVasi.",
     """<h1>Contact us</h1><div class="card"><p><b>{{owner}}</b><br>Trading as <b>{{brand}}</b> (Earthvasi)<br>{{city}}, India<br>Email: <a href="mailto:{{email}}">{{email}}</a></p><p>Support hours: Mon–Sat, 10:00–18:00 IST. We reply within 2 working days.</p></div>
<h2>Grievance Officer (India)</h2><p>Name: {{grievance_name}}<br>Email: <a href="mailto:{{email}}">{{email}}</a><br>We acknowledge complaints within 48 hours and resolve them within 30 days.</p>""")

page("privacy.html", "Privacy Policy – EarthVasi", "How EarthVasi handles your data: on-device memory, optional cloud AI, anonymous usage counts.",
     """<h1>Privacy Policy</h1><p>Last updated: {{updated}}</p>
<p>{{owner}} (“we”, “Earthvasi”) makes {{brand}} (“the app”). This policy explains what the app and our website do with data. We follow India’s Digital Personal Data Protection Act, 2023 and aim to respect similar laws elsewhere.</p>
<h2>1. What stays on your device</h2><p>Your conversations, memory, notes, expenses, reminders, routines, personal “soul profile”, indexed files and settings are stored <b>only on your phone or PC</b>. The app does not ask for or store any AI keys. You can delete everything by clearing the app’s data or uninstalling.</p>
<h2>2. Premium AI</h2><p>The Free plan runs on your device and sends no chat content anywhere. With Premium, the text of your message — and, when you use screen features, a <b>screenshot or the on-screen text</b> — is sent over HTTPS to our server, which forwards it to Google’s Gemini service to produce the answer. Our server counts usage (for the daily fair-use limits) but is built not to save the content of your messages or screens. Google’s own privacy terms apply to what it receives. Message drafts, news and voice replies work the same way. Natural voice may also use a text-to-speech service (for example Microsoft Edge TTS on PC).</p>
<h2>3. Permissions and why we ask</h2><ul>
<li><b>Microphone:</b> to hear voice commands.</li>
<li><b>Accessibility service (Android):</b> only to read the screen and tap, type and scroll <b>when you ask the assistant to do a task in other apps</b>. We do not use it to collect data in the background, and on the Free plan the screen content stays on your device; with Premium screen control, the screen text or screenshot needed for the task goes through our server to Google as described in section 2.</li>
<li><b>Display over other apps:</b> to show the floating character.</li>
<li><b>Notifications, contacts, phone/call permissions, storage:</b> only for the features you use (reminders, calling or messaging a contact you name, answering or ending a call you ask for, cleaning).</li>
<li><b>Windows screen control:</b> the app can take screenshots and move the mouse/keyboard only when you ask it to perform a task.</li></ul>
<p>We do not read your messages, passwords or banking screens. Call and screen recording (a Premium feature) happens <b>only when you start it</b> and is saved <b>only on your device</b>. Recording a call can need the other person’s consent under the law where you live, and that is your responsibility.</p>
<h2>4. Anonymous usage counts (can be turned off)</h2><p>Unless you switch it off in Settings, the app sends our server a random install ID, app version, platform (PC/Android), language, your country (derived from your IP address by our server provider) and simple counts of which features were used. This contains no chats, files, contacts, keys or other personal content, and helps us count users and fix problems.</p>
<h2>5. Purchases</h2><p>Payments are handled by <b>Razorpay</b>; we never see or store your card, UPI or bank details. We receive and store your email address, plan, amount, date and payment ID to issue and support your licence key, and to meet tax and accounting rules. Our licence server also stores the random install IDs of the devices where you used your key.</p>
<h2>6. Sharing</h2><p>We do not sell your data and do not show ads. We share data only with service providers that help us run the service (Razorpay for payments; Cloudflare for hosting our licence and statistics server) or when the law requires.</p>
<h2>7. Retention and your rights</h2><p>Licence and payment records are kept as long as needed for support and legal obligations (for example, up to 8 years for tax records). Anonymous statistics are kept in aggregate. You may ask us to access, correct or delete the personal data we hold about you (mainly your purchase email), or to withdraw consent for usage counts, by writing to <a href="mailto:{{email}}">{{email}}</a>. We reply within 30 days.</p>
<h2>8. Children</h2><p>The app is not directed to children under 18. If you are under 18, use it only with a parent or guardian’s consent.</p>
<h2>9. Security</h2><p>Data on your device stays under your control; connections to our server use HTTPS. No system is perfectly secure, so keep your device updated and your licence key private.</p>
<h2>10. Changes and contact</h2><p>We will post changes here with a new date. Grievance Officer: {{grievance_name}}, <a href="mailto:{{email}}">{{email}}</a>, {{city}}, India.</p>""")

page("terms.html", "Terms of Service – EarthVasi", "Terms of service for EarthVasi.",
     """<h1>Terms of Service</h1><p>Last updated: {{updated}}</p>
<p>By installing or using {{brand}} (“the app”) from {{owner}} you agree to these terms.</p>
<h2>1. Licence</h2><p>We grant you a personal, non-exclusive, non-transferable licence to use the app on your own devices. Premium licence keys work on up to 3 of your devices. You may not resell, share publicly, reverse-engineer to remove licence checks, or use the app to build a competing service from our characters or assets.</p>
<h2>2. Free and Premium</h2><p>The free plan is provided as-is. Premium unlocks extra features for the period you paid for, within the fair daily-use limits shown on the pricing page. Prices and features may change for future purchases; what you already bought stays as described at purchase time.</p>
<h2>3. AI output and automation — your responsibility</h2><ul>
<li>AI answers can be wrong or incomplete. Do not rely on them for medical, legal, financial or safety decisions.</li>
<li>The <b>screen agent</b> can tap, type and open things in other apps on your device when you ask. You are responsible for the tasks you give it and for supervising it. It may make mistakes. Say “ruko / stop” to halt it. Do not use it for illegal activity, to bypass security, to spam or harass, or on accounts and services whose terms forbid automation.</li>
<li>The app asks for your confirmation before risky actions (such as deleting files), but you remain responsible for what you approve.</li></ul>
<h2>4. Third-party services</h2><p>The app can connect to AI and speech services you choose (Google, OpenAI, Anthropic, Microsoft). Your use of them — including their costs and terms — is between you and them.</p>
<h2>5. Acceptable use</h2><p>No unlawful use, no attempts to harm the service or others, no use of the app to infringe others’ rights.</p>
<h2>6. Updates</h2><p>The app updates itself from our servers or GitHub releases when you allow it. We may change or discontinue features with reasonable notice.</p>
<h2>7. Payments and refunds</h2><p>Payments are processed by Razorpay. See the <a href="refund.html">Refund &amp; Cancellation Policy</a> and <a href="pricing.html">Pricing</a>.</p>
<h2>8. Disclaimer and liability</h2><p>The app is provided “as is” without warranties of any kind, to the extent permitted by law. To the extent permitted by law, our total liability for any claim is limited to the amount you paid us in the 12 months before the claim, and we are not liable for indirect or consequential loss, lost data, or actions taken by the screen agent at your request. Nothing here limits liability that cannot be limited by law.</p>
<h2>9. Governing law</h2><p>These terms are governed by the laws of India. Courts at {{city}}, India have exclusive jurisdiction, without affecting any consumer rights you have under mandatory law.</p>
<h2>10. Contact</h2><p>{{owner}}, {{city}}, India · <a href="mailto:{{email}}">{{email}}</a></p>""")


page("about.html", "About {{brand}} – facts, plans and who makes it", "Plain facts about {{brand}}: what it is, platforms, languages, prices, privacy and who makes it. Updated {{updated}}.",
     """<div class="crumbs"><a href="/">Home</a> › About</div><h1>About {{brand}}</h1>
<p class="lead"><b>{{brand}} is a personal AI assistant with an animated character for Windows PCs and Android phones, made by {{owner}} in {{city}}, India.</b></p>
<h2>Quick facts</h2><div class="tw"><table>
<tr><th>What it is</th><td>A personal assistant app with an animated character. It talks, sets reminders, keeps notes and expenses, and on Premium can chat with AI, read live news, and operate apps.</td></tr>
<tr><th>Platforms</th><td>Windows (PC) and Android 8.0 or newer.</td></tr>
<tr><th>Languages</th><td>Hindi, English and Hinglish.</td></tr>
<tr><th>Works offline?</th><td>Yes for everyday features. AI chat, live news and natural voice need internet.</td></tr>
<tr><th>Price</th><td>Free plan: ₹0. Premium: ₹{{price_premium_monthly_inr}} per month or ₹{{price_premium_yearly_inr}} per year (INR).</td></tr>
<tr><th>Account needed?</th><td>No account is needed for the Free plan.</td></tr>
<tr><th>Characters</th><td>{{n_chars}} characters.</td></tr>
<tr><th>Data</th><td>Notes, memory and settings stay on the device. Premium AI requests are sent through our server to an AI provider to get a reply.</td></tr>
<tr><th>Payments</th><td>Razorpay. We do not see or store card, UPI or bank details.</td></tr>
<tr><th>Refunds</th><td>Purchases are final; payment errors such as double charges are fixed. See the refund policy.</td></tr>
<tr><th>Maker</th><td>{{owner}}, {{city}}, India.</td></tr>
<tr><th>Contact</th><td><a href="mailto:{{email}}">{{email}}</a></td></tr>
<tr><th>Last updated</th><td>{{updated}}</td></tr></table></div>
<h2>What {{brand}} is not</h2><ul><li>It is not a replacement for professional advice (medical, legal, financial).</li><li>It does not send messages on its own: drafts are reviewed and sent by you.</li><li>It does not work with every app on every phone; some features depend on your device and permissions.</li></ul>
<p>Read the <a href="/features.html">features</a>, <a href="/faq.html">FAQ</a> or <a href="/pricing.html">pricing</a>.</p>""" + cta(),
     ld=[ORG, APP], crumbs=[("About", "/about.html")], prio="0.8")

# ---------------------------------------------------------------- 404, files for search engines and hosting
page("404.html", "Page not found | {{brand}}", "This page does not exist.", '<h1>Page not found</h1><p>The page you wanted is not here. <a href="/">Go to the home page</a> or see the <a href="/features.html">features</a>.</p>', noindex=True)
(OUT / "favicon.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d6b57"/><stop offset="1" stop-color="#e8912d"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><circle cx="32" cy="32" r="14" fill="none" stroke="#fff" stroke-width="4"/><path d="M18 32h28M32 18c8 8 8 20 0 28M32 18c-8 8-8 20 0 28" fill="none" stroke="#fff" stroke-width="2.5"/></svg>', encoding="utf-8")
(OUT / "manifest.webmanifest").write_text(sub(json.dumps({"name": "{{brand}}", "short_name": "{{brand}}", "start_url": "/", "display": "browser", "background_color": "#fbfaf6", "theme_color": "#1d6b57", "icons": [{"src": "/favicon.svg", "sizes": "any", "type": "image/svg+xml"}]})), encoding="utf-8")
AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot", "Bingbot"]
(OUT / "robots.txt").write_text(sub("User-agent: *\nAllow: /\n\n" + "".join(f"User-agent: {b}\nAllow: /\n\n" for b in AI_BOTS) + "Sitemap: {{domain}}/sitemap.xml\n"), encoding="utf-8")
(OUT / "llms.txt").write_text(sub("""# {{brand}}

> {{brand}} is a personal AI assistant with an animated character for Windows PCs and Android phones, made by {{owner}} in {{city}}, India. It speaks Hindi, English and Hinglish, works offline for everyday tasks, and has a Premium plan with AI chat, live news and screen control. Free plan: Rs 0. Premium: Rs {{price_premium_monthly_inr}} per month or Rs {{price_premium_yearly_inr}} per year.

## Key pages
- [About and quick facts]({{domain}}/about.html): what it is, platforms, languages, prices, privacy
- [Features]({{domain}}/features.html): everything it can do, free and premium
- [Pricing]({{domain}}/pricing.html): plans and how to buy
- [FAQ]({{domain}}/faq.html): common questions
- [Download]({{domain}}/download.html): install steps for Android and Windows
- [Privacy Policy]({{domain}}/privacy.html), [Terms]({{domain}}/terms.html), [Refund Policy]({{domain}}/refund.html)

## Blog ({{domain}}/blog/)
""" + "".join(f"- [{p['title']}]({{{{domain}}}}/blog/{p['slug']}/): {p['description']}\n" for p in POSTS) + "\n## Contact\n{{email}}\n"), encoding="utf-8")
urls = "".join("<url><loc>{{domain}}/" + re.sub(r"index\.html$", "", f) + f"</loc><lastmod>{TODAY}</lastmod><priority>{p}</priority></url>" for f, p in PAGES)
(OUT / "sitemap.xml").write_text(sub('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls + "</urlset>"), encoding="utf-8")
# Cloudflare Pages: caching + security headers, and apex -> www redirect
(OUT / "_headers").write_text("""/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/img/*
  Cache-Control: public, max-age=31536000, immutable
/favicon.svg
  Cache-Control: public, max-age=604800
/og.png
  Cache-Control: public, max-age=604800
""", encoding="utf-8")
(OUT / "_redirects").write_text(sub("".join(f"/guides/{p['slug']}.html /blog/{p['slug']}/ 301\n" for p in POSTS) + "/guides/ /blog/ 301\n/guides /blog/ 301\n{{domain_bare}}/* {{domain}}/:splat 301\n"), encoding="utf-8")
left = sorted({m for f in OUT.rglob("*.html") for m in re.findall(r"\[[^\]<]{3,60}\]", f.read_text(encoding="utf-8")) if m not in ("[tap]", "[input]") and not m.startswith("[\"")})
print("Built", len(list(OUT.rglob("*.html"))), "pages in", OUT)
print("STILL TO FILL in business.json:" if left else "All details filled.", *left, sep="\n  ")
