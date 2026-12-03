import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { BLOG_POSTS } from './blog-data.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'website');
const B = JSON.parse(fs.readFileSync(path.join(ROOT, 'business.json'), 'utf-8'));

const DOMAIN = B.domain.replace(/\/$/, '');
const TODAY = '2026-12-02';
const SITEMAP_URLS = [];

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(str) {
  return String(str).replace(/<[^>]+>/g, '');
}

function jd(obj) {
  return `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;
}

const ORG_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: B.brand,
  url: `${DOMAIN}/`,
  logo: `${DOMAIN}/logo.png`,
  email: B.email,
  sameAs: ['https://github.com/wegoswami'],
  founder: { '@type': 'Person', name: B.owner },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Gaya',
    addressRegion: 'Bihar',
    addressCountry: 'IN'
  }
};

const SITE_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: B.brand,
  url: `${DOMAIN}/`,
  inLanguage: 'en',
  potentialAction: {
    '@type': 'SearchAction',
    target: `${DOMAIN}/blog/?q={search_term_string}`,
    'query-input': 'required name=search_term_string'
  }
};

const APP_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: B.brand,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Windows 10, Windows 11, Android 8.0+',
  description: 'A lightweight personal AI assistant with an animated companion for Windows and Android. Works offline for reminders, notes, expense tracking, and PC cleanup, with optional cloud AI chat and screen control.',
  softwareVersion: '2026',
  featureList: [
    'Offline voice and text reminders',
    'Local notes and daily expense tracking',
    'Custom user-taught voice routines',
    'Windows PC temporary file cleaner and health check',
    'Android media playback and hands-free reel scrolling',
    '35 animated companion characters',
    'Optional cloud AI chat, live news, AI tutor, and cross-app screen control'
  ],
  offers: [
    { '@type': 'Offer', price: '0', priceCurrency: 'USD', name: 'Free Offline Plan', availability: 'https://schema.org/InStock' },
    { '@type': 'Offer', price: B.price_premium_monthly_usd, priceCurrency: 'USD', name: 'Premium Monthly (Global)', availability: 'https://schema.org/InStock' },
    { '@type': 'Offer', price: B.price_premium_yearly_usd, priceCurrency: 'USD', name: 'Premium Yearly (Global)', availability: 'https://schema.org/InStock' },
    { '@type': 'Offer', price: String(B.price_premium_monthly_inr), priceCurrency: 'INR', name: 'Premium Monthly (INR)', availability: 'https://schema.org/InStock' },
    { '@type': 'Offer', price: String(B.price_premium_yearly_inr), priceCurrency: 'INR', name: 'Premium Yearly (INR)', availability: 'https://schema.org/InStock' }
  ],
  author: { '@type': 'Organization', name: B.brand },
  inLanguage: 'en'
};

const NAV_LINKS = [
  ['/features.html', 'Features'],
  ['/characters.html', 'Characters'],
  ['/pricing.html', 'Pricing'],
  ['/blog/', 'Blog'],
  ['/faq.html', 'FAQ']
];

function buildHead({ title, desc, canonical, ogType = 'website', ld = [], noindex = false, hasProgress = false }) {
  const robots = noindex
    ? 'noindex,follow'
    : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canonical)}">
<link rel="alternate" type="application/rss+xml" title="EarthVasi Blog RSS" href="/feed.xml">
<meta name="robots" content="${robots}">
<meta name="theme-color" content="#0f766e">
<link rel="icon" href="/logo.png" type="image/png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/logo.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:site_name" content="${esc(B.brand)}">
<meta property="og:image" content="${DOMAIN}/og.jpg">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="720">
<meta property="og:image:alt" content="EarthVasi personal AI assistant interface for Windows and Android">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${DOMAIN}/og.jpg">
<script>(function(){try{var t=localStorage.getItem('ev_theme');if(t==='dark'||t==='light')document.documentElement.classList.add(t);}catch(e){}})();</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/app.css">
${ld.map(jd).join('\n')}
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-54XXCND9');</script>
</head>
<body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-54XXCND9" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
${hasProgress ? '<div class="read-progress" aria-hidden="true"></div>' : ''}`;
}

function buildHeader(activePath) {
  const links = NAV_LINKS.map(([href, label]) => {
    const current = activePath === href || (href === '/blog/' && activePath.startsWith('/blog/'));
    return `<a href="${href}"${current ? ' aria-current="page"' : ''}>${label}</a>`;
  }).join('');
  const mobileLinks = NAV_LINKS.map(([href, label]) => `<a href="${href}">${label}</a>`).join('') +
    '<a href="/download.html">Download Free</a>';
  return `<header class="top">
  <div class="wrap">
    <a class="brand" href="/"><img class="brand-logo" src="/logo.png" alt="EarthVasi" width="32" height="32"><span>${esc(B.brand)}</span></a>
    <nav class="top-nav" aria-label="Main navigation">${links}</nav>
    <div class="top-cta">
      <a class="btn btn-primary btn-sm" href="/download.html">Download Free</a>
      <button type="button" class="nav-toggle" data-nav-toggle aria-expanded="false" aria-label="Open menu">☰</button>
    </div>
  </div>
  <div class="mobile-drawer" data-mobile-drawer>${mobileLinks}</div>
</header>`;
}

function buildFooter() {
  return `<footer class="f">
  <div class="wrap">
    <div class="cols">
      <div>
        <a class="footer-brand" href="/"><img class="brand-logo" src="/logo.png" alt="EarthVasi" width="32" height="32"><span>${esc(B.brand)}</span></a>
        <p>Offline-first personal AI assistant and animated desktop companion for Windows and Android.</p>
      </div>
      <div>
        <h4>Product</h4>
        <a href="/features.html">Features</a>
        <a href="/characters.html">Characters</a>
        <a href="/download.html">Download</a>
        <a href="/pricing.html">Pricing</a>
      </div>
      <div>
        <h4>Resources</h4>
        <a href="/blog/">Blog &amp; Guides</a>
        <a href="/blog/voice-commands-list/">Voice Commands</a>
        <a href="/faq.html">FAQ</a>
        <a href="/about.html">About</a>
      </div>
      <div>
        <h4>Legal &amp; Support</h4>
        <a href="/privacy.html">Privacy Policy</a>
        <a href="/terms.html">Terms of Service</a>
        <a href="/refund.html">Refund Policy</a>
        <a href="/shipping.html">Digital Delivery</a>
        <a href="/contact.html">Contact</a>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; 2026 ${esc(B.brand)} &middot; ${esc(B.owner)}</span>
      <div class="segmented" role="group" aria-label="Color theme">
        <button type="button" data-theme-set="system" aria-pressed="true">System</button>
        <button type="button" data-theme-set="light" aria-pressed="false">Light</button>
        <button type="button" data-theme-set="dark" aria-pressed="false">Dark</button>
      </div>
    </div>
  </div>
</footer>
<script src="/assets/app.js" defer></script>
</body>
</html>`;
}

function writePage(fname, { title, desc, body, ld = [], layout = 'prose', crumbs = null, prio = '0.7', noindex = false, ogType = 'website', hasProgress = false }) {
  const urlPath = '/' + fname.replace(/index\.html$/, '');
  const canonical = DOMAIN + urlPath;
  const allLd = [...ld];
  if (crumbs) {
    allLd.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
        ...crumbs.map(([name, href], idx) => ({
          '@type': 'ListItem',
          position: idx + 2,
          name,
          item: DOMAIN + href
        }))
      ]
    });
  }
  const inner = layout === 'full' ? `<main>${body}</main>` : `<main class="prose">${body}</main>`;
  const html = buildHead({ title, desc, canonical, ogType, ld: allLd, noindex, hasProgress }) +
    buildHeader(urlPath) +
    inner +
    buildFooter();
  const outPath = path.join(OUT, fname);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf-8');
  if (!noindex) {
    SITEMAP_URLS.push({ loc: canonical, prio });
  }
}

function ctaBand(title = 'Try EarthVasi free today', text = 'Zero accounts, zero API keys to paste. Start with offline voice tools on Windows and Android.') {
  return `<div class="ctaband">
  <img class="cta-logo" src="/logo.png" alt="" width="48" height="48" loading="lazy">
  <h2>${title}</h2>
  <p class="lead" style="margin:0 auto">${text}</p>
  <div class="btn-row">
    <a class="btn btn-primary" href="/download.html">Download Free</a>
    <a class="btn btn-secondary" href="/pricing.html">Compare Plans</a>
  </div>
</div>`;
}

function pricingSectionHtml(showControls = true) {
  return `${showControls ? `<div class="search-bar" style="justify-content:space-between">
  <div class="segmented" role="group" aria-label="Billing interval">
    <button type="button" data-billing="monthly" aria-pressed="true">Monthly</button>
    <button type="button" data-billing="yearly" aria-pressed="false">Yearly (Save 35%+)</button>
  </div>
  <div class="segmented" role="group" aria-label="Display currency">
    <button type="button" data-currency="usd" aria-pressed="true">USD ($)</button>
    <button type="button" data-currency="inr" aria-pressed="false">INR (₹)</button>
  </div>
</div>` : ''}
<div class="grid">
  <div class="card">
    <span class="card-num">01. LOCAL EDITION</span>
    <h3>Free Forever</h3>
    <div class="price">$0 <small>/ forever</small></div>
    <p>Everything needed for daily desktop and mobile organization—runs offline on your device.</p>
    <ul class="check-list">
      <li>Offline reminders, notes, and expense tracking with local backup</li>
      <li>35 animated companion characters with adaptive reply tone</li>
      <li>Custom user-taught voice routines and morning briefings</li>
      <li>Windows PC temporary file cleaner and system health check</li>
      <li>Android media playback and hands-free reel scroll controls</li>
      <li>Zero account sign-up and zero external API keys</li>
    </ul>
    <div class="btn-row" style="margin-bottom:0">
      <a class="btn btn-secondary" href="/download.html">Download Free</a>
    </div>
  </div>
  <div class="card pop">
    <span class="card-num">02. CLOUD + AUTOMATION</span>
    <h3>Premium</h3>
    <div class="price"><span data-price-premium>$4.99</span> <small data-price-unit>/ month</small></div>
    <p data-price-note>Billed at international card checkout · Or $39 / year (save 35%)</p>
    <ul class="check-list">
      <li>Everything included in the Free offline edition</li>
      <li>Managed cloud AI chat—no external API keys or configuration</li>
      <li>Live global news summaries and interactive AI study tutor</li>
      <li>Cross-app screen control on Windows and Android</li>
      <li>Natural male/female neural voice and tone-matched message drafts</li>
      <li>Fair daily reset: ${B.quota_chat} AI chats, ${B.quota_agent} screen steps, ${B.quota_news} news, ${B.quota_tts} voice replies</li>
    </ul>
    <div class="btn-row" style="margin-bottom:0">
      <a class="btn btn-primary" data-buy-monthly href="https://api.earthvasi.com/buy?plan=premium_monthly" rel="nofollow">Get Monthly</a>
      <a class="btn btn-secondary" data-buy-yearly href="https://api.earthvasi.com/buy?plan=premium_yearly" rel="nofollow">Get Yearly</a>
    </div>
  </div>
</div>`;
}

const FAQS = [
  {
    q: 'Is EarthVasi really free to use?',
    a: `Yes. The Free plan costs $0 and runs offline on your hardware: reminders, notes, daily expense tracking, custom routines, Windows PC cleanup, and all 35 animated characters. Premium ($${B.price_premium_monthly_usd}/month or $${B.price_premium_yearly_usd}/year; ₹${B.price_premium_monthly_inr}/month or ₹${B.price_premium_yearly_inr}/year) adds cloud AI chat, live news, AI tutor, screen control, and natural voice.`
  },
  {
    q: 'Does it work without an internet connection?',
    a: 'Yes. Everyday utilities—reminders, notes, expenses, routines, media controls, and PC cleanup—execute locally without internet. Cloud AI chat, live news, and natural neural voices are part of Premium and require connectivity.'
  },
  {
    q: 'Do I need to create an account or paste OpenAI/Gemini API keys?',
    a: 'No. The Free edition requires zero sign-up. Premium provides managed AI access with zero third-party API keys to configure.'
  },
  {
    q: 'How is my personal data kept private?',
    a: 'Your memory, notes, reminders, expenses, and settings stay stored locally on your device. When you use Premium cloud features, only the prompt (or active screen context you request) is sent over HTTPS to generate a reply, without storing your chat logs. Read the full Privacy Policy for details.'
  },
  {
    q: 'How do I install EarthVasi on Android?',
    a: 'Download the APK from the Download page, open it on Android 8.0 or newer, and approve "Install from this source" when prompted. Optional Accessibility access is only needed if you want hands-free scrolling or cross-app screen actions.'
  },
  {
    q: 'Windows Defender SmartScreen shows "unknown publisher." Is it safe?',
    a: 'Newly released desktop installers without a paid EV code-signing certificate trigger SmartScreen warnings. Always download exclusively from earthvasi.com, then select "More info" followed by "Run anyway."'
  },
  {
    q: 'Is EarthVasi available on Google Play or Microsoft Store?',
    a: 'Direct downloads are hosted right here on earthvasi.com for fast updates. Future store listings will be announced on the Download page.'
  },
  {
    q: 'How many devices does one Premium license cover?',
    a: 'One Premium license key activates across up to 3 of your personal Windows or Android devices.'
  },
  {
    q: 'How does optional call recording work?',
    a: 'Call recording is an optional Premium feature that stays completely off unless you manually turn it on. Recordings stay on your device, and you are responsible for following local consent laws.'
  },
  {
    q: 'What is your refund policy?',
    a: 'Because the Free tier lets you test the app before purchasing and Premium keys deliver instantly, purchases are final. Duplicate charges, failed-debit payments, or undelivered keys are promptly resolved—see the Refund Policy.'
  }
];

function faqAccordions(items = FAQS) {
  return items.map((item) => `<details data-faq-item><summary>${item.q}</summary><p>${item.a}</p></details>`).join('\n');
}

// Clean existing generated blog folders before writing fresh global English structure
const blogDir = path.join(OUT, 'blog');
if (fs.existsSync(blogDir)) {
  fs.rmSync(blogDir, { recursive: true, force: true });
}
const hiPath = path.join(OUT, 'hi.html');
if (fs.existsSync(hiPath)) {
  fs.unlinkSync(hiPath);
}

// 1. HOME PAGE
writePage('index.html', {
  title: 'EarthVasi – Offline Personal AI Assistant for PC & Android',
  desc: 'Meet EarthVasi: an animated AI companion for Windows and Android. Manage reminders, expenses, routines, and PC cleanup offline—plus cloud AI and screen control.',
  layout: 'full',
  prio: '1.0',
  ld: [
    ORG_LD,
    SITE_LD,
    APP_LD,
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.slice(0, 6).map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: stripTags(f.a) }
      }))
    }
  ],
  body: `
<div class="wrap">
  <section class="hero">
    <div class="hero-copy">
      <span class="kicker">Windows 10/11 &middot; Android 8.0+ &middot; Offline-First</span>
      <h1>The personal AI assistant that works offline and acts on your apps</h1>
      <p class="lead">EarthVasi is a lightweight animated companion for your Windows PC and Android phone. Capture reminders, expenses, and routines offline for free—or unlock cloud AI chat, live news, and cross-app screen control.</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="/download.html">Download Free</a>
        <a class="btn btn-secondary" href="/features.html">Explore Features</a>
      </div>
      <div class="meta-line">
        <span>Zero account required</span>
        <span aria-hidden="true">&middot;</span>
        <span>35 characters</span>
        <span aria-hidden="true">&middot;</span>
        <span>On-device privacy</span>
      </div>
    </div>
    <div class="hero-stage" aria-label="Interactive companion preview">
      <div class="stage-top">
        <span style="font-weight:600;font-size:0.9rem">Live Companion Stage</span>
        <div class="segmented" role="group" aria-label="Character mood">
          <button type="button" data-mood-toggle="happy" aria-pressed="true">Happy</button>
          <button type="button" data-mood-toggle="neutral" aria-pressed="false">Focused</button>
        </div>
      </div>
      <div class="stage-characters">
        <img data-stage-char="aarav" src="/img/aarav-happy.svg" alt="Aarav desktop companion" width="160" height="200">
        <img data-stage-char="sakura" src="/img/sakura-happy.svg" alt="Sakura desktop companion" class="is-center" width="180" height="220">
        <img data-stage-char="mochi" src="/img/mochi-happy.svg" alt="Mochi desktop companion" width="140" height="140">
      </div>
      <div class="stage-bubble">
        <strong data-stage-cmd>"Remind me tomorrow at 7 AM to take vitamins"</strong>
        <span data-stage-reply>Saved locally to your device schedule. Works offline with zero account setup.</span>
      </div>
    </div>
  </section>

  <div class="kpi-strip">
    <div class="kpi-item">
      <div class="kpi-val">0</div>
      <div class="kpi-label">Accounts or API keys needed</div>
    </div>
    <div class="kpi-item">
      <div class="kpi-val">35</div>
      <div class="kpi-label">Animated companion characters</div>
    </div>
    <div class="kpi-item">
      <div class="kpi-val">3</div>
      <div class="kpi-label">Devices per Premium license</div>
    </div>
    <div class="kpi-item">
      <div class="kpi-val">100%</div>
      <div class="kpi-label">Local storage for notes &amp; memory</div>
    </div>
  </div>
</div>

<section class="s alt">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Interactive Command Explorer</span>
        <h2>Say what you need in plain English</h2>
      </div>
      <div class="segmented" role="group" aria-label="Filter voice commands">
        <button type="button" data-cmd-tab="all" aria-pressed="true">All</button>
        <button type="button" data-cmd-tab="productivity" aria-pressed="false">Productivity</button>
        <button type="button" data-cmd-tab="system" aria-pressed="false">PC &amp; Media</button>
        <button type="button" data-cmd-tab="ai" aria-pressed="false">Routines &amp; AI</button>
      </div>
    </div>
    <div class="grid">
      <div class="card interactive" data-cmd-cat="productivity" data-preview-cmd="Remind me tomorrow at 7 AM to take vitamins" data-preview-reply="Reminder stored locally for 7:00 AM tomorrow. Triggers offline.">
        <span class="card-num">OFFLINE REMINDERS</span>
        <h3>Hands-free scheduling</h3>
        <p>Create one-time or recurring alerts in one natural sentence without opening a calendar app.</p>
        <div class="cmd-phrase"><span>"Remind me tomorrow at 7 AM..."</span><button type="button" class="copy-btn" data-copy="Remind me tomorrow at 7 AM to take vitamins">Copy</button></div>
      </div>
      <div class="card interactive" data-cmd-cat="productivity" data-preview-cmd="Log $6 for coffee" data-preview-reply="Added $6.00 (Coffee) to today's local expense ledger.">
        <span class="card-num">EXPENSE TRACKER</span>
        <h3>Three-second spending logs</h3>
        <p>Track coffee, transit, and grocery spending by voice and ask for daily or monthly totals anytime.</p>
        <div class="cmd-phrase"><span>"Log $6 for coffee"</span><button type="button" class="copy-btn" data-copy="Log $6 for coffee">Copy</button></div>
      </div>
      <div class="card interactive" data-cmd-cat="system" data-preview-cmd="Clean my PC" data-preview-reply="Removed safe temporary Windows caches and verified system health.">
        <span class="card-num">WINDOWS UTILITIES</span>
        <h3>One-command PC cleanup</h3>
        <p>Clear safe Windows temporary files, check system health, and launch apps without hunting menus.</p>
        <div class="cmd-phrase"><span>"Clean my PC"</span><button type="button" class="copy-btn" data-copy="Clean my PC">Copy</button></div>
      </div>
      <div class="card interactive" data-cmd-cat="system" data-preview-cmd="Scroll next reel" data-preview-reply="Swiped to next short video using optional Android Accessibility gesture.">
        <span class="card-num">ANDROID GESTURES</span>
        <h3>Media &amp; hands-free reels</h3>
        <p>Skip music tracks, pause audio, or auto-scroll short videos while cooking or resting your hands.</p>
        <div class="cmd-phrase"><span>"Scroll next reel"</span><button type="button" class="copy-btn" data-copy="Scroll next reel">Copy</button></div>
      </div>
      <div class="card interactive" data-cmd-cat="ai" data-preview-cmd="When I say good morning, read my reminders" data-preview-reply="Custom routine saved. Saying 'Good morning' now triggers your briefing.">
        <span class="card-num">CUSTOM ROUTINES</span>
        <h3>Teachable workflows &amp; tone</h3>
        <p>Customize reply length, switch between concise or conversational tone, and chain daily routines.</p>
        <div class="cmd-phrase"><span>"Keep replies short and formal"</span><button type="button" class="copy-btn" data-copy="Keep replies short and formal">Copy</button></div>
      </div>
      <div class="card interactive" data-cmd-cat="ai" data-preview-cmd="Quiz me on cellular biology" data-preview-reply="Starting active recall session: Question 1 of 5 ready in Tutor Mode.">
        <span class="card-num">PREMIUM AI &amp; AGENT</span>
        <h3>Cloud chat, news &amp; screen agent</h3>
        <p>Get live news briefings, practice with an AI tutor, draft messages, and automate screen tasks.</p>
        <div class="cmd-phrase"><span>"Read today's top tech news"</span><button type="button" class="copy-btn" data-copy="Read today's top tech news">Copy</button></div>
      </div>
    </div>
  </div>
</section>

<section class="s">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Architecture &amp; Design</span>
        <h2>Built for speed, clarity, and user control</h2>
      </div>
      <a href="/features.html">See all capabilities &rarr;</a>
    </div>
    <div class="bento">
      <div class="card span-2">
        <span class="card-num">01. OFFLINE-FIRST ENGINE</span>
        <h3>Core productivity runs locally on your hardware</h3>
        <p>Reminders, notes, spending logs, routines, and Windows cleanup execute directly on your CPU without waiting for remote cloud round-trips or burning mobile data.</p>
      </div>
      <div class="card">
        <span class="card-num">02. PRIVATE MEMORY</span>
        <h3>Your data stays on your device</h3>
        <p>Notes, personal preferences, and backups remain stored locally. Cloud Premium requests pass through HTTPS solely to generate an answer without retaining chat logs.</p>
      </div>
      <div class="card">
        <span class="card-num">03. VISUAL TRANSPARENCY</span>
        <h3>35 expressive companions</h3>
        <p>Characters visually show when the assistant is listening, thinking, searching, or done—making automated actions easy to follow and interrupt anytime.</p>
      </div>
      <div class="card span-2">
        <span class="card-num">04. CROSS-DEVICE WORKSPACE</span>
        <h3>Seamless desktop and mobile companion experience</h3>
        <div class="media-frame" style="margin-top:16px">
          <img src="/og.jpg" alt="EarthVasi desktop and mobile companion interface overview" width="1280" height="720" loading="lazy">
        </div>
      </div>
    </div>
  </div>
</section>

<section class="s alt">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Transparent Pricing</span>
        <h2>Start free offline. Upgrade only when you want cloud AI.</h2>
      </div>
      <a href="/pricing.html">Full plan comparison &rarr;</a>
    </div>
    ${pricingSectionHtml(true)}
  </div>
</section>

<section class="s">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Common Questions</span>
        <h2>Straight answers before you install</h2>
      </div>
      <a href="/faq.html">Browse all FAQs &rarr;</a>
    </div>
    ${faqAccordions(FAQS.slice(0, 6))}
    ${ctaBand()}
  </div>
</section>`
});

// 2. FEATURES PAGE
writePage('features.html', {
  title: 'Features – Offline Voice Assistant & Screen Agent | EarthVasi',
  desc: 'Explore EarthVasi features for Windows and Android: offline reminders, expense logs, PC cleaner, custom routines, 35 characters, and cloud AI screen control.',
  crumbs: [['Features', '/features.html']],
  prio: '0.9',
  ld: [APP_LD],
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Features</div>
<h1>Everything EarthVasi does for you</h1>
<p class="lead">Local utilities execute offline on Windows and Android for free. Managed cloud intelligence and cross-app screen control activate when you upgrade to Premium.</p>

<h2>01. Free Offline Features</h2>
<div class="grid">
  <div class="card"><h3>Natural English voice &amp; text</h3><p>Speak or type everyday requests without rigid command syntax.</p></div>
  <div class="card"><h3>Reminders, notes &amp; expenses</h3><p>Capture scheduled alerts, quick notes, and spending totals locally with full backup and restore.</p></div>
  <div class="card"><h3>Custom routines &amp; tone</h3><p>Set concise or detailed reply preferences and teach multi-step routines triggered by one phrase.</p></div>
  <div class="card"><h3>Expressive status gestures</h3><p>35 animated characters visually indicate listening, searching, thinking, and task completion.</p></div>
  <div class="card"><h3>Android media &amp; reels</h3><p>Skip songs, pause playback, like videos, or enable timed auto-scroll with break reminders via Accessibility.</p></div>
  <div class="card"><h3>Windows PC cleaner &amp; health</h3><p>Clear safe temporary system files, inspect health metrics, and fix common slowdowns in one command.</p></div>
</div>

<h2>02. Premium Cloud &amp; Automation Features</h2>
<div class="grid">
  <div class="card"><h3>Managed cloud AI chat</h3><p>Ask complex questions and brainstorm freely without configuring external API keys.</p></div>
  <div class="card"><h3>Live news &amp; study tutor</h3><p>Get real-time global headlines or quiz yourself interactively in Tutor Mode.</p></div>
  <div class="card"><h3>Cross-app screen control</h3><p>Open applications, type, scroll, and search across Windows and Android workflows on request.</p></div>
  <div class="card"><h3>Natural neural voices</h3><p>Switch to lifelike male or female voice responses instead of basic device speech synthesis.</p></div>
  <div class="card"><h3>Message drafts in your style</h3><p>Draft email, SMS, or chat replies that match your tone—you always review and press send.</p></div>
  <div class="card"><h3>Optional call recording</h3><p>Off by default and stored locally when enabled by you. Always follow local consent laws.</p></div>
</div>

<div class="callout">
  <strong>Permission control:</strong> System features depend on your OS version and explicit permissions you grant. You can disable any permission anytime in Windows or Android Settings.
</div>
${ctaBand()}`
});

// 3. CHARACTERS PAGE
const CHARACTERS = [
  { id: 'sakura', name: 'Sakura', role: 'Energetic Organizer', bio: 'Bright, attentive companion ideal for rapid task capture, study sessions, and morning briefings.' },
  { id: 'aarav', name: 'Aarav', role: 'Focused Tech Lead', bio: 'Calm, structured companion suited for Windows maintenance, developer shortcuts, and concise replies.' },
  { id: 'mochi', name: 'Mochi', role: 'Minimalist Mascot', bio: 'Compact floating companion that stays tucked neatly near your taskbar or screen edge.' },
  { id: 'luna', name: 'Luna', role: 'Evening Study Partner', bio: 'Composed companion built for deep reading, language tutoring, and distraction-free focus.' },
  { id: 'ember', name: 'Ember', role: 'High-Tempo Helper', bio: 'Expressive companion designed for quick hands-free media controls, timers, and workouts.' },
  { id: 'meera', name: 'Meera', role: 'Everyday Planner', bio: 'Balanced companion tailored for daily schedules, expense logging, and routine reminders.' }
];

writePage('characters.html', {
  title: 'Characters – 35 Animated AI Companions | EarthVasi',
  desc: 'Preview EarthVasi animated desktop and mobile companions. Toggle expressions, switch companions anytime, and customize response tone.',
  crumbs: [['Characters', '/characters.html']],
  prio: '0.8',
  ld: [{
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'EarthVasi Character Roster',
    description: 'Featured animated companions from EarthVasi’s 35-character desktop and Android collection.'
  }],
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Characters</div>
<h1>Meet your screen companions</h1>
<p class="lead">EarthVasi includes 35 animated characters across desktop and Android. Preview six featured companions below and toggle between their Happy and Focused expressions.</p>

<div class="search-bar">
  <span style="font-weight:600">Preview expression:</span>
  <div class="segmented" role="group" aria-label="Expression toggle">
    <button type="button" data-mood-toggle="happy" aria-pressed="true">Happy</button>
    <button type="button" data-mood-toggle="neutral" aria-pressed="false">Focused</button>
  </div>
</div>

<div class="grid">
  ${CHARACTERS.map((c) => `
  <div class="char-card">
    <img data-stage-char="${c.id}" src="/img/${c.id}-happy.svg" alt="${c.name} animated assistant character" width="170" height="170" loading="lazy">
    <h3>${c.name}</h3>
    <span class="kicker" style="margin-bottom:6px">${c.role}</span>
    <p style="font-size:0.9375rem;color:var(--muted);margin:0">${c.bio}</p>
  </div>`).join('')}
</div>

<div class="callout">
  <strong>Full 35-character library inside the app:</strong> All 35 characters are unlocked on the Free tier—switch companions or hide the overlay anytime from Settings.
</div>
${ctaBand()}`
});

// 4. DOWNLOAD PAGE
writePage('download.html', {
  title: 'Download EarthVasi for Windows & Android (Free)',
  desc: 'Download EarthVasi free for Windows 10/11 PCs and Android 8.0+ smartphones. Step-by-step installation guide and system requirements.',
  crumbs: [['Download', '/download.html']],
  prio: '0.9',
  ld: [
    APP_LD,
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: 'How to install EarthVasi on Windows and Android',
      step: [
        { '@type': 'HowToStep', name: 'Download the installer', text: 'Select Windows or Android on earthvasi.com/download.html to download the official package.' },
        { '@type': 'HowToStep', name: 'Approve OS install prompt', text: 'On Android allow installation from your browser; on Windows SmartScreen click More info then Run anyway.' },
        { '@type': 'HowToStep', name: 'Pick your companion', text: 'Launch EarthVasi, choose one of 35 characters, and start using offline voice and text tools immediately.' }
      ]
    }
  ],
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Download</div>
<h1>Download EarthVasi</h1>
<p class="lead">Free to start on Windows and Android. No sign-up wall and no API keys required.</p>

<div class="btn-row">
  <a class="btn btn-primary" href="${esc(B.windows_url)}">Download for Windows</a>
  <a class="btn btn-secondary" href="${esc(B.android_url)}">Download for Android (APK)</a>
</div>

<div class="search-bar">
  <span style="font-weight:600">Setup guide for:</span>
  <div class="segmented" role="group" aria-label="Operating system guide">
    <button type="button" data-os-tab="windows" aria-pressed="true">Windows PC</button>
    <button type="button" data-os-tab="android" aria-pressed="false">Android Phone</button>
  </div>
</div>

<div data-os-panel="windows">
  <h2>Install on Windows 10 &amp; Windows 11</h2>
  <ol class="steps">
    <li><strong>Download the Windows package</strong> using the primary download button above.</li>
    <li><strong>Approve Windows SmartScreen</strong> if shown: click <b>More info &rarr; Run anyway</b>. New independent desktop software displays this prompt until signed with an enterprise EV certificate.</li>
    <li><strong>Launch EarthVasi</strong> to place your chosen companion on the desktop and verify your microphone input.</li>
  </ol>
</div>

<div data-os-panel="android" class="hidden">
  <h2>Install on Android 8.0+</h2>
  <ol class="steps">
    <li><strong>Download the official APK</strong> directly onto your Android phone.</li>
    <li><strong>Open the APK file</strong> and approve "Install from this source" for your browser or file manager.</li>
    <li><strong>Launch EarthVasi</strong>, pick a character, and use offline reminders, notes, and expenses immediately.</li>
    <li><strong>Optional Accessibility setup:</strong> Only enable Settings &rarr; Accessibility if you want hands-free reel scrolling or cross-app screen control.</li>
  </ol>
  <div class="callout">
    <strong>Upgrading from an older test build?</strong> If Android reports a package signature conflict, uninstall the earlier build first, then install this release.
  </div>
</div>

<h2>System notes</h2>
<div class="tw">
  <table>
    <tr><th>Platform</th><th>Minimum Requirement</th><th>Offline Core</th></tr>
    <tr><td>Windows PC</td><td>Windows 10 or Windows 11 (64-bit)</td><td>Included free</td></tr>
    <tr><td>Android</td><td>Android 8.0 (Oreo) or newer</td><td>Included free</td></tr>
    <tr><td>Verification</td><td>Download exclusively from earthvasi.com</td><td>Local data stays on device</td></tr>
  </table>
</div>
${ctaBand('Need help setting up?', 'Browse answers to common installation questions or reach our support team.')}`
});

// 5. PRICING PAGE
writePage('pricing.html', {
  title: 'Pricing – Free Offline & Premium Plans | EarthVasi',
  desc: 'Compare EarthVasi Free ($0 offline forever) and Premium ($4.99/mo or $39/yr; ₹399/mo or ₹2,999/yr). Global card and UPI checkout.',
  crumbs: [['Pricing', '/pricing.html']],
  prio: '0.85',
  ld: [APP_LD],
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Pricing</div>
<h1>Simple, honest pricing</h1>
<p class="lead">Keep everyday offline utilities free forever. Upgrade to Premium only when you want managed cloud AI, live news, AI tutor, and screen automation.</p>

${pricingSectionHtml(true)}

<h2>Full feature comparison</h2>
<div class="tw">
  <table>
    <thead>
      <tr><th>Capability</th><th>Free ($0)</th><th>Premium</th></tr>
    </thead>
    <tbody>
      <tr><td>Reminders, notes &amp; expense tracking</td><td>Unlimited, offline</td><td>Unlimited, offline</td></tr>
      <tr><td>35 animated companion characters</td><td>Included</td><td>Included</td></tr>
      <tr><td>Custom routines &amp; adaptive reply tone</td><td>Included</td><td>Included</td></tr>
      <tr><td>Windows PC cleaner &amp; health check</td><td>Included</td><td>Included</td></tr>
      <tr><td>Android media &amp; reel scroll controls</td><td>Included</td><td>Included</td></tr>
      <tr><td>Cloud AI chat (zero API keys needed)</td><td>—</td><td>40 chats / day</td></tr>
      <tr><td>Cross-app screen agent steps</td><td>—</td><td>10 steps / day</td></tr>
      <tr><td>Live global news briefings</td><td>—</td><td>5 briefings / day</td></tr>
      <tr><td>Natural neural voice replies</td><td>—</td><td>20 replies / day</td></tr>
      <tr><td>Interactive AI Tutor &amp; message drafts</td><td>—</td><td>Included</td></tr>
      <tr><td>Active devices per license key</td><td>Unlimited local</td><td>Up to 3 devices</td></tr>
    </tbody>
  </table>
</div>

<h2>How checkout &amp; activation work</h2>
<ol class="steps">
  <li>Choose <strong>Get Monthly</strong> or <strong>Get Yearly</strong> above (or say <code>Buy Premium</code> inside the app).</li>
  <li>Complete checkout securely via Razorpay—supporting international cards as well as UPI, domestic cards, and net banking.</li>
  <li>Paste the instant license key into <b>Settings &rarr; Premium key</b> inside EarthVasi on up to 3 devices.</li>
</ol>

<div class="callout">
  <strong>No surprise auto-renewals:</strong> Monthly and yearly passes are one-time period payments unless explicitly noted at checkout. Review our <a href="/refund.html">Refund Policy</a> before purchasing.
</div>`
});

// 6. FAQ PAGE
writePage('faq.html', {
  title: 'FAQ – Offline AI, Privacy, Setup & Pricing | EarthVasi',
  desc: 'Answers to frequent questions about EarthVasi: offline capabilities, privacy guarantees, Windows SmartScreen, Android APK setup, and Premium licenses.',
  crumbs: [['FAQ', '/faq.html']],
  prio: '0.75',
  ld: [{
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: stripTags(f.a) }
    }))
  }],
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; FAQ</div>
<h1>Frequently asked questions</h1>
<p class="lead">Everything you need to know about running EarthVasi offline, installing on Windows and Android, and managing your data.</p>

<div class="search-bar">
  <input type="search" class="input" data-faq-search placeholder="Search questions (e.g., offline, SmartScreen, refund)..." aria-label="Search FAQs">
  <button type="button" class="btn btn-secondary btn-sm" data-faq-toggle-all>Expand all</button>
</div>

${faqAccordions(FAQS)}

<p style="margin-top:24px">Still have a question? Email <a href="mailto:${esc(B.email)}">${esc(B.email)}</a> or visit our <a href="/contact.html">Contact page</a>.</p>`
});

// 7. ABOUT PAGE
writePage('about.html', {
  title: 'About EarthVasi – Mission, Architecture & Maker Facts',
  desc: 'Plain facts about EarthVasi: platforms, offline-first architecture, transparent pricing, privacy practices, and founder details.',
  crumbs: [['About', '/about.html']],
  prio: '0.8',
  ld: [ORG_LD, APP_LD],
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; About</div>
<h1>About EarthVasi</h1>
<div class="card about-brand">
  <img src="/logo.png" alt="Official EarthVasi logo" width="80" height="80">
  <div>
    <h2 style="margin:0 0 6px;font-size:1.35rem">${esc(B.brand)}</h2>
    <p style="margin:0">Offline-first personal AI assistant and animated screen companion for Windows and Android, built by ${esc(B.owner)} in India for users worldwide.</p>
  </div>
</div>

<h2>Key facts at a glance</h2>
<div class="tw">
  <table>
    <tr><th>Product</th><td>Desktop and Android personal assistant with 35 animated characters, offline productivity tools, and optional cloud AI automation.</td></tr>
    <tr><th>Supported OS</th><td>Windows 10 / 11 (64-bit) and Android 8.0+.</td></tr>
    <tr><th>Offline support</th><td>Reminders, notes, expense logs, routines, media controls, and Windows PC cleanup run 100% locally.</td></tr>
    <tr><th>Pricing</th><td>Free offline tier ($0). Premium cloud tier ($${B.price_premium_monthly_usd}/mo or $${B.price_premium_yearly_usd}/yr; ₹${B.price_premium_monthly_inr}/mo or ₹${B.price_premium_yearly_inr}/yr).</td></tr>
    <tr><th>Account requirement</th><td>Zero accounts or API keys required to start.</td></tr>
    <tr><th>Data storage</th><td>Notes, memory, expenses, and preferences remain on your device.</td></tr>
    <tr><th>Creator</th><td>${esc(B.owner)} (${esc(B.city)}, ${esc(B.country)})</td></tr>
    <tr><th>Support contact</th><td><a href="mailto:${esc(B.email)}">${esc(B.email)}</a></td></tr>
    <tr><th>Updated</th><td>${esc(B.updated)}</td></tr>
  </table>
</div>

<h2>Clear boundaries</h2>
<ul>
  <li>EarthVasi is a productivity aid, not a substitute for professional medical, legal, or financial advice.</li>
  <li>Message drafts are always reviewed and sent manually by you—never dispatched silently.</li>
  <li>Automated screen actions depend on OS permissions you explicitly approve and can be stopped anytime.</li>
</ul>
${ctaBand()}`
});

// 8. BLOG POSTS & BLOG INDEX
const CATEGORIES = ['All', ...Array.from(new Set(BLOG_POSTS.map((p) => p.category)))];

function relatedPosts(post, count = 3) {
  const score = (other) =>
    (other.category === post.category ? 2 : 0) +
    other.keywords.filter((k) => post.keywords.includes(k)).length;
  return BLOG_POSTS
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, count);
}

for (const post of BLOG_POSTS) {
  const words = stripTags(post.body).split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  const url = `${DOMAIN}/blog/${post.slug}/`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.date,
      articleSection: post.category,
      wordCount: words,
      timeRequired: `PT${mins}M`,
      keywords: post.keywords.join(', '),
      image: `${DOMAIN}/og.jpg`,
      author: { '@type': 'Person', name: B.owner },
      publisher: { '@type': 'Organization', name: B.brand, logo: { '@type': 'ImageObject', url: `${DOMAIN}/logo.png` } },
      mainEntityOfPage: url,
      inLanguage: 'en'
    }
  ];
  if (post.faq && post.faq.length) {
    ld.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: post.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: stripTags(f.a) }
      }))
    });
  }
  const relHtml = relatedPosts(post).map((r) => `
    <div class="card">
      <div class="meta-line" style="margin-bottom:6px"><span>${esc(r.category)}</span></div>
      <h3><a href="/blog/${r.slug}/">${esc(r.title)}</a></h3>
      <p>${esc(r.description)}</p>
    </div>`).join('');

  const faqHtml = post.faq && post.faq.length
    ? `<h2>Frequently asked questions</h2>${post.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${f.a}</p></details>`).join('')}`
    : '';

  const body = `
<div class="crumbs"><a href="/">Home</a> &rsaquo; <a href="/blog/">Blog</a> &rsaquo; ${esc(post.category)}</div>
<h1>${esc(post.title)}</h1>
<div class="meta-line" style="margin-bottom:20px">
  <span>${esc(post.category)}</span>
  <span aria-hidden="true">&middot;</span>
  <time datetime="${post.date}">${post.date}</time>
  <span aria-hidden="true">&middot;</span>
  <span>${mins} min read</span>
  <span aria-hidden="true">&middot;</span>
  <span>By ${esc(B.owner)}</span>
  <button type="button" class="copy-btn" data-copy="${url}" style="margin-left:auto">Share link</button>
</div>
<div class="callout">
  <strong>Quick summary:</strong> ${post.tldr}
</div>
${post.body}
${faqHtml}
${ctaBand()}
<h2>Related guides</h2>
<div class="grid">${relHtml}</div>
<p class="meta-line" style="margin-top:24px">Topics: ${esc(post.keywords.join(' · '))}</p>`;

  writePage(`blog/${post.slug}/index.html`, {
    title: `${post.title} | ${B.brand}`,
    desc: post.description,
    body,
    ld,
    crumbs: [['Blog', '/blog/'], [post.title, `/blog/${post.slug}/`]],
    prio: '0.75',
    ogType: 'article',
    hasProgress: true
  });
}

// Blog Index
writePage('blog/index.html', {
  title: 'Blog – Voice Assistants, Offline AI & Windows Tips | EarthVasi',
  desc: 'Practical guides on offline AI assistants, Windows PC maintenance, voice command workflows, Android Accessibility safety, and personal productivity.',
  crumbs: [['Blog', '/blog/']],
  prio: '0.85',
  ld: [{
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${B.brand} Blog`,
    url: `${DOMAIN}/blog/`,
    inLanguage: 'en',
    blogPost: BLOG_POSTS.map((p) => ({
      '@type': 'BlogPosting',
      headline: p.title,
      description: p.description,
      datePublished: p.date,
      url: `${DOMAIN}/blog/${p.slug}/`
    }))
  }],
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Blog</div>
<h1>Guides &amp; insights</h1>
<p class="lead">Practical guides on offline-first AI assistants, hands-free voice workflows, Windows optimization, and mobile privacy.</p>

<div class="search-bar">
  <input type="search" class="input" data-blog-search placeholder="Search guides (e.g., offline, Windows, voice, privacy)..." aria-label="Search blog guides">
</div>
<div class="segmented" role="group" aria-label="Filter articles by category" style="margin-bottom:20px">
  ${CATEGORIES.map((c, idx) => `<button type="button" data-blog-cat="${c === 'All' ? 'all' : esc(c)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${esc(c)}</button>`).join('')}
</div>

<div class="grid">
  ${BLOG_POSTS.map((p) => `
  <article class="card" data-post-card data-post-cat="${esc(p.category)}">
    <div class="meta-line" style="margin-bottom:8px">
      <span>${esc(p.category)}</span>
      <span aria-hidden="true">&middot;</span>
      <time datetime="${p.date}">${p.date}</time>
    </div>
    <h3><a href="/blog/${p.slug}/">${esc(p.title)}</a></h3>
    <p>${esc(p.description)}</p>
  </article>`).join('')}
</div>
<div class="callout hidden" data-blog-empty>No matching guides found. Try clearing your search filter.</div>`
});

// 9. LEGAL & CONTACT PAGES (Pure English)
writePage('contact.html', {
  title: 'Contact & Support | EarthVasi',
  desc: 'Reach EarthVasi support for license help, billing issues, bug reports, or privacy requests.',
  crumbs: [['Contact', '/contact.html']],
  prio: '0.6',
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Contact</div>
<h1>Contact support</h1>
<p class="lead">Direct support for license delivery, payment questions, bug reports, and privacy requests.</p>

<div class="grid">
  <div class="card">
    <h3>Support Details</h3>
    <p><b>${esc(B.owner)}</b><br>Product: <b>${esc(B.brand)}</b><br>${esc(B.city)}, ${esc(B.country)}<br>Email: <a href="mailto:${esc(B.email)}">${esc(B.email)}</a></p>
    <p style="margin-top:12px">Support hours: Monday–Saturday, 10:00–18:00 IST. Replies within 2 business days.</p>
  </div>
  <div class="card">
    <h3>Grievance Officer (India)</h3>
    <p>Name: ${esc(B.grievance_name)}<br>Email: <a href="mailto:${esc(B.email)}">${esc(B.email)}</a></p>
    <p style="margin-top:12px">Formal grievances are acknowledged within 48 hours and resolved within 30 days.</p>
  </div>
</div>

<h2>Prepare a support message</h2>
<form class="card" data-contact-form novalidate>
  <div style="display:grid;gap:14px">
    <div>
      <label for="c-email" style="display:block;font-weight:600;margin-bottom:6px">Your email address</label>
      <input id="c-email" name="email" type="email" class="input" placeholder="you@example.com" required>
    </div>
    <div>
      <label for="c-topic" style="display:block;font-weight:600;margin-bottom:6px">Topic</label>
      <select id="c-topic" name="topic" class="input">
        <option value="License & Billing">License &amp; Billing</option>
        <option value="Windows Support">Windows Support</option>
        <option value="Android Support">Android Support</option>
        <option value="Privacy & Data Request">Privacy &amp; Data Request</option>
        <option value="General Feedback">General Feedback</option>
      </select>
    </div>
    <div>
      <label for="c-msg" style="display:block;font-weight:600;margin-bottom:6px">Message (include payment ID for billing issues)</label>
      <textarea id="c-msg" name="message" rows="4" class="input" style="max-width:100%" placeholder="How can we help?" required></textarea>
    </div>
    <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
      <button type="submit" class="btn btn-primary">Compose Email</button>
      <span data-form-status style="font-size:0.875rem;color:var(--muted)"></span>
    </div>
  </div>
</form>`
});

writePage('privacy.html', {
  title: 'Privacy Policy – On-Device Storage & Data Practices | EarthVasi',
  desc: 'How EarthVasi protects your data: local on-device storage for notes and memory, optional cloud AI processing, permissions, and your rights.',
  crumbs: [['Privacy Policy', '/privacy.html']],
  prio: '0.6',
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Privacy Policy</div>
<h1>Privacy Policy</h1>
<p class="meta-line">Last updated: ${esc(B.updated)}</p>
<p>${esc(B.owner)} ("we", "EarthVasi") develops the EarthVasi application ("the app"). This policy explains how the app and website handle data in accordance with India's Digital Personal Data Protection Act, 2023 and international privacy principles.</p>
<h2>1. What stays on your device</h2>
<p>Your conversations, memory, notes, expense logs, reminders, routines, personal profile preferences, indexed files, and settings are stored <b>exclusively on your phone or PC</b>. The app does not ask for or store external AI API keys. You can erase all local data anytime by clearing app data or uninstalling.</p>
<h2>2. Premium cloud AI</h2>
<p>The Free plan runs locally on your device and sends no chat content to external servers. With Premium, your prompt—and, when you invoke screen features, a screenshot or visible screen text—is transmitted over HTTPS to our server and forwarded to Google Gemini to generate the response. Our server enforces daily fair-use quotas without retaining your message or screen content. Google's terms apply to API processing. Natural neural voices may use text-to-speech providers such as Microsoft Edge TTS on PC.</p>
<h2>3. Permissions and why we ask</h2>
<ul>
  <li><b>Microphone:</b> Used to capture voice commands when triggered.</li>
  <li><b>Accessibility service (Android):</b> Used strictly to read screen context and perform taps, typing, or scrolls when you ask the assistant to act in another app. It is never used for silent background collection.</li>
  <li><b>Display over other apps:</b> Required to render your floating companion on Android.</li>
  <li><b>Notifications, contacts, phone/call permissions, storage:</b> Requested only for features you enable (reminder alerts, calling/messaging a contact you specify, call handling, or safe file cleanup).</li>
  <li><b>Windows screen control:</b> Captures screenshots or drives mouse/keyboard actions only when explicitly instructed.</li>
</ul>
<p>Optional call and screen recording is off by default, starts only when you trigger it, and saves solely on your device. You are responsible for obtaining any consent required by local law.</p>
<h2>4. Website analytics &amp; optional app counters</h2>
<p>This website uses Google Tag Manager to measure aggregate traffic (page views, country, device category). Separately, unless turned off in app Settings, the app sends a random install ID, app version, OS platform, language, country, and anonymous feature counts—with zero chats, files, or personal content.</p>
<h2>5. Purchases &amp; sharing</h2>
<p>Payments are processed by Razorpay; we never see or store card, UPI, or bank credentials. We retain your purchase email, plan, date, amount, and payment ID to issue and support license keys and comply with accounting rules. We never sell personal data or show advertisements.</p>
<h2>6. Retention, security &amp; contact</h2>
<p>Billing records are retained as legally required (up to 8 years for tax compliance). To request access, correction, or deletion of purchase records, write to <a href="mailto:${esc(B.email)}">${esc(B.email)}</a> (responses within 30 days). Grievance Officer: ${esc(B.grievance_name)}, ${esc(B.city)}, ${esc(B.country)}.</p>`
});

writePage('terms.html', {
  title: 'Terms of Service | EarthVasi',
  desc: 'Terms of Service governing the use of EarthVasi desktop and Android applications and Premium licenses.',
  crumbs: [['Terms of Service', '/terms.html']],
  prio: '0.6',
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Terms of Service</div>
<h1>Terms of Service</h1>
<p class="meta-line">Last updated: ${esc(B.updated)}</p>
<p>By downloading, installing, or using ${esc(B.brand)} ("the app") from ${esc(B.owner)}, you agree to these Terms of Service.</p>
<h2>1. License</h2>
<p>We grant you a personal, non-exclusive, non-transferable license to run the app on your own devices. Premium keys activate on up to 3 personal devices. You may not resell, publicly distribute keys, reverse-engineer license checks, or repackage our characters and assets into competing products.</p>
<h2>2. Free &amp; Premium plans</h2>
<p>The Free edition is provided as-is. Premium unlocks cloud AI features for the purchased period subject to daily fair-use limits shown on the Pricing page.</p>
<h2>3. AI output &amp; screen automation responsibility</h2>
<ul>
  <li>AI responses may be inaccurate or incomplete. Do not rely on them for medical, legal, financial, or safety-critical decisions.</li>
  <li>The <b>screen agent</b> can tap, type, and navigate apps when instructed. Supervise automated tasks closely, say <code>Stop</code> to halt anytime, and never use automation for unlawful activity, spam, or violating third-party terms.</li>
  <li>Risky actions prompt for confirmation; you remain responsible for actions you approve.</li>
</ul>
<h2>4. Updates, payments &amp; liability</h2>
<p>Payments are handled via Razorpay under our <a href="/refund.html">Refund Policy</a>. To the maximum extent permitted by law, total liability is capped at fees paid in the prior 12 months, and the app is provided "as is" without implied warranties.</p>
<h2>5. Governing law &amp; contact</h2>
<p>These terms are governed by the laws of India, with courts at ${esc(B.city)}, ${esc(B.country)} having jurisdiction subject to mandatory consumer protections. Contact: <a href="mailto:${esc(B.email)}">${esc(B.email)}</a>.</p>`
});

writePage('refund.html', {
  title: 'Refund & Cancellation Policy | EarthVasi',
  desc: 'Refund and cancellation terms for EarthVasi Free and Premium digital license purchases.',
  crumbs: [['Refund Policy', '/refund.html']],
  prio: '0.6',
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Refund Policy</div>
<h1>Refund &amp; Cancellation Policy</h1>
<p class="meta-line">Last updated: ${esc(B.updated)}</p>
<h2>Free plan</h2>
<p>The Free plan costs nothing and can be uninstalled anytime.</p>
<h2>Change-of-mind policy &amp; payment issue resolution</h2>
<ul>
  <li>Because the Free tier lets you verify compatibility first and Premium licenses deliver instantaneously, we do not offer change-of-mind refunds once a key is issued.</li>
  <li><strong>We promptly fix or refund payment errors:</strong> if your payment was debited without key delivery, charged twice for the same plan, failed after debit, or we cannot deliver the paid service, email <a href="mailto:${esc(B.email)}">${esc(B.email)}</a> with your payment ID.</li>
  <li>Approved refunds return to your original payment method via Razorpay within 5–10 business days depending on your bank.</li>
</ul>
<h2>Cancellation</h2>
<p>Monthly and yearly passes are one-time period payments and do not auto-renew unless clearly stated at checkout. Simply avoid renewing when your period expires; the app reverts smoothly to the Free offline tier.</p>`
});

writePage('shipping.html', {
  title: 'Digital Delivery Policy | EarthVasi',
  desc: 'EarthVasi software and Premium license keys are delivered digitally worldwide with zero physical shipping.',
  crumbs: [['Digital Delivery', '/shipping.html']],
  prio: '0.6',
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Digital Delivery</div>
<h1>Digital Delivery Policy</h1>
<p class="meta-line">Last updated: ${esc(B.updated)}</p>
<p>${esc(B.brand)} is a 100% digital software product. Nothing is shipped physically and no shipping charges apply.</p>
<ul>
  <li><strong>Free edition:</strong> Available for immediate download on the <a href="/download.html">Download page</a>.</li>
  <li><strong>Premium license key:</strong> Delivered immediately after checkout on the confirmation screen and emailed via Razorpay. Enter it under Settings &rarr; Premium key.</li>
  <li><strong>Delayed delivery:</strong> Wait 5 minutes, refresh the confirmation page, or email <a href="mailto:${esc(B.email)}">${esc(B.email)}</a> with your payment ID for resolution within 2 business days.</li>
  <li><strong>Availability:</strong> Worldwide (subject to payment processor availability).</li>
</ul>`
});

writePage('404.html', {
  title: 'Page Not Found | EarthVasi',
  desc: 'The requested page could not be found on EarthVasi.',
  noindex: true,
  body: `
<h1>Page not found</h1>
<p class="lead">The link you followed may have moved or been retired during our global English upgrade.</p>
<div class="btn-row">
  <a class="btn btn-primary" href="/">Back to Home</a>
  <a class="btn btn-secondary" href="/blog/">Browse Guides</a>
</div>`
});

// 10. SEO & AI CRAWLER ARTIFACTS
// sitemap.xml
const sitemapXml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  SITEMAP_URLS.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${TODAY}</lastmod><priority>${u.prio}</priority></url>`).join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sitemapXml, 'utf-8');

// feed.xml
const rssItems = BLOG_POSTS.map((p) => {
  const pubDate = new Date(`${p.date}T00:00:00Z`).toUTCString();
  return `  <item>
    <title>${esc(p.title)}</title>
    <link>${DOMAIN}/blog/${p.slug}/</link>
    <guid>${DOMAIN}/blog/${p.slug}/</guid>
    <pubDate>${pubDate}</pubDate>
    <description>${esc(p.description)}</description>
  </item>`;
}).join('\n');
const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(B.brand)} Blog</title>
  <link>${DOMAIN}/blog/</link>
  <atom:link href="${DOMAIN}/feed.xml" rel="self" type="application/rss+xml" />
  <description>Practical guides on offline-first AI assistants, voice commands, Windows optimization, and Android privacy.</description>
  <language>en-us</language>
${rssItems}
</channel>
</rss>
`;
fs.writeFileSync(path.join(OUT, 'feed.xml'), feedXml, 'utf-8');

// robots.txt
const robotsTxt = `User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Bingbot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: CCBot
Allow: /

Sitemap: ${DOMAIN}/sitemap.xml
`;
fs.writeFileSync(path.join(OUT, 'robots.txt'), robotsTxt, 'utf-8');

// llms.txt & llms-full.txt
const llmsTxt = `# ${B.brand}

> ${B.brand} is an offline-first personal AI assistant with 35 animated characters for Windows 10/11 PCs and Android 8.0+ smartphones. Built by ${B.owner} for global users. Everyday utilities (reminders, notes, expense logs, custom routines, Windows temporary file cleaner, and Android media/scroll controls) run locally offline for $0 with zero account required. Optional Premium ($${B.price_premium_monthly_usd}/month or $${B.price_premium_yearly_usd}/year; ₹${B.price_premium_monthly_inr}/month or ₹${B.price_premium_yearly_inr}/year) adds managed cloud AI chat, live news, an AI study tutor, natural neural voice, message drafting, and cross-app screen control across up to 3 devices.

## Core Pages
- [Home](${DOMAIN}/): Overview, interactive voice command explorer, live companion stage, and architecture
- [Features](${DOMAIN}/features.html): Complete breakdown of Free offline utilities and Premium cloud automation
- [Characters](${DOMAIN}/characters.html): Preview featured animated desktop and mobile companions
- [Pricing](${DOMAIN}/pricing.html): USD and INR pricing, daily quotas, and multi-device licensing
- [Download](${DOMAIN}/download.html): Installers and step-by-step setup for Windows and Android
- [FAQ](${DOMAIN}/faq.html): Answers on offline mode, privacy, SmartScreen, and Android Accessibility
- [About](${DOMAIN}/about.html): Verified product facts and creator details
- [Privacy Policy](${DOMAIN}/privacy.html), [Terms of Service](${DOMAIN}/terms.html), [Refund Policy](${DOMAIN}/refund.html)

## Guides (${DOMAIN}/blog/)
${BLOG_POSTS.map((p) => `- [${p.title}](${DOMAIN}/blog/${p.slug}/): ${p.description}`).join('\n')}

## Contact
${B.email}
`;
fs.writeFileSync(path.join(OUT, 'llms.txt'), llmsTxt, 'utf-8');

const llmsFullTxt = `# ${B.brand} — Complete Product Reference

${llmsTxt}

## Frequently Asked Questions
${FAQS.map((f) => `### ${f.q}\n${stripTags(f.a)}`).join('\n\n')}
`;
fs.writeFileSync(path.join(OUT, 'llms-full.txt'), llmsFullTxt, 'utf-8');

// manifest.webmanifest
fs.writeFileSync(
  path.join(OUT, 'manifest.webmanifest'),
  JSON.stringify({
    name: B.brand,
    short_name: B.brand,
    description: 'Offline-first personal AI assistant and animated companion for Windows and Android.',
    start_url: '/',
    display: 'browser',
    background_color: '#f8fafc',
    theme_color: '#0f766e',
    icons: [
      { src: '/logo.png', sizes: '200x200', type: 'image/png', purpose: 'any' },
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' }
    ]
  }, null, 2),
  'utf-8'
);

// _redirects (Cloudflare / static hosting compatibility)
const redirectsTxt = `/hi.html / 301
/hi / 301
/blog/ai-tutor-for-students-hindi/ /blog/ai-tutor-for-students/ 301
/blog/hindi-voice-assistant-for-pc/ /blog/voice-assistant-for-windows-pc/ 301
/blog/hinglish-voice-commands-list/ /blog/voice-commands-list/ 301
/blog/set-reminders-by-voice-in-hindi/ /blog/set-reminders-by-voice-offline/ 301
/guides/what-is-an-ai-desktop-pet.html /blog/what-is-an-ai-desktop-pet/ 301
/guides/track-daily-expenses-by-voice.html /blog/track-daily-expenses-by-voice/ 301
/guides/set-reminders-by-voice-in-hindi.html /blog/set-reminders-by-voice-offline/ 301
/guides/offline-ai-assistant-for-android.html /blog/offline-ai-assistant-for-android/ 301
/guides/how-to-clean-a-slow-windows-pc.html /blog/how-to-clean-a-slow-windows-pc/ 301
/guides/hinglish-voice-commands-list.html /blog/voice-commands-list/ 301
/guides/hindi-voice-assistant-for-pc.html /blog/voice-assistant-for-windows-pc/ 301
/guides/free-vs-premium-ai-assistant.html /blog/free-vs-premium-ai-assistant/ 301
/guides/control-your-pc-with-your-voice.html /blog/control-your-pc-with-your-voice/ 301
/guides/auto-scroll-reels-on-android-by-voice.html /blog/auto-scroll-reels-on-android-by-voice/ 301
/guides/android-accessibility-permission-explained.html /blog/android-accessibility-permission-explained/ 301
/guides/ai-tutor-for-students-hindi.html /blog/ai-tutor-for-students/ 301
/guides/ai-assistant-privacy-checklist.html /blog/ai-assistant-privacy-checklist/ 301
/guides/ /blog/ 301
/guides /blog/ 301
/og.png /og.jpg 301
`;
fs.writeFileSync(path.join(OUT, '_redirects'), redirectsTxt, 'utf-8');

console.log(`Built ${SITEMAP_URLS.length} indexable pages + 404 + SEO artifacts into ./website`);
