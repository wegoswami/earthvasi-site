import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { BLOG_POSTS } from './blog-data.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'website');
const B = JSON.parse(fs.readFileSync(path.join(ROOT, 'business.json'), 'utf-8'));

// Bundle self-hosted Three.js ESM vendor modules into ./website/assets/vendor/three
const VENDOR_THREE_DIR = path.join(OUT, 'assets', 'vendor', 'three');
fs.mkdirSync(VENDOR_THREE_DIR, { recursive: true });
const threeBuildDir = path.join(ROOT, 'node_modules', 'three', 'build');
const threeJsmDir = path.join(ROOT, 'node_modules', 'three', 'examples', 'jsm');
if (fs.existsSync(threeBuildDir)) {
  fs.copyFileSync(path.join(threeBuildDir, 'three.module.js'), path.join(VENDOR_THREE_DIR, 'three.module.js'));
  fs.copyFileSync(path.join(threeBuildDir, 'three.core.js'), path.join(VENDOR_THREE_DIR, 'three.core.js'));
  const addons = [
    ['controls/OrbitControls.js', 'OrbitControls.js'],
    ['environments/RoomEnvironment.js', 'RoomEnvironment.js'],
    ['lights/RectAreaLightUniformsLib.js', 'RectAreaLightUniformsLib.js']
  ];
  for (const [srcRel, dstName] of addons) {
    const srcPath = path.join(threeJsmDir, srcRel);
    if (fs.existsSync(srcPath)) {
      const code = fs.readFileSync(srcPath, 'utf-8').replace(/from\s+['"]three['"]/g, "from './three.module.js'");
      fs.writeFileSync(path.join(VENDOR_THREE_DIR, dstName), code, 'utf-8');
    }
  }
}

const DOMAIN = B.domain.replace(/\/$/, '');
const TODAY = '2026-12-04';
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
  sameAs: ['https://github.com/wegoswami', 'https://www.instagram.com/earthvasee/'],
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
  operatingSystem: 'Web, PWA, Windows 10, Windows 11, Android 8.0+',
  description: 'An interactive animated anime AI companion for Web/PWA, Android, and Windows PC. Runs 100% offline productivity & Companion Studio tools free with 0 Cloud APIs, plus optional Multi-Cloud AI Pro across Gemini, OpenAI, and Claude.',
  softwareVersion: B.version || '4.24.0',
  image: `${DOMAIN}/logo.png`,
  featureList: [
    '34 built-in Web/Android companions + 27 Windows desktop pets',
    'Custom Character Importer (photo & multi-expression pack in IndexedDB)',
    'Companion Studio: Web Audio Soundscapes, 4-4-6 Breathing, Habits & Hydration, Quick Expense (Kharcha) Tracker, 5 Sky Themes, 8 Room Decor items, Tic-Tac-Toe',
    'Optional on-device local AI (Qwen2.5-0.5B WebGPU/WASM and Windows Whisper + Ollama gemma2:2b)',
    '12 UI languages (including Arabic RTL & Hinglish) and 16 Speech-to-Text locales',
    'Windows PC activity journal, cleaner, app launcher, and auto OTA updates',
    'Premium Multi-Cloud AI routing (Gemini, OpenAI GPT, Anthropic Claude), Vision/PDF Q&A, Live Web Search citations, Language Tutor, and Neural Voice'
  ],
  offers: [
    { '@type': 'Offer', price: '0', priceCurrency: 'USD', name: 'Free Offline Edition', availability: 'https://schema.org/InStock' },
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
<link rel="icon" href="/logo.png" type="image/png" sizes="200x200">
<link rel="shortcut icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" sizes="200x200" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta property="og:logo" content="${DOMAIN}/logo.png">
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

function buildFooter(has3d = false) {
  return `<footer class="f">
  <div class="wrap">
    <div class="cols">
      <div>
        <a class="footer-brand" href="/"><img class="brand-logo" src="/logo.png" alt="EarthVasi" width="32" height="32"><span>${esc(B.brand)}</span></a>
        <p>Interactive anime AI companion for Web/PWA, Android, and Windows PC. 100% offline free core + Multi-Cloud AI Pro.</p>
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
        <a href="https://www.instagram.com/earthvasee/" target="_blank" rel="noopener">Instagram (@earthvasee)</a>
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

<aside class="floating-cta" data-floating-cta aria-label="Quick download and Pro access">
  <img src="/logo.png" alt="EarthVasi" width="34" height="34">
  <div class="floating-cta-copy">
    <strong>EarthVasi v4.24.0</strong>
    <span>Free Offline Core &middot; Pro from $2.99/mo</span>
  </div>
  <a class="btn btn-secondary btn-sm" href="/download.html">Download Free</a>
  <button type="button" class="btn btn-primary btn-sm" data-open-purchase="monthly">Buy Pro Key</button>
  <button type="button" class="floating-close" data-floating-dismiss aria-label="Dismiss bar">&times;</button>
</aside>

<div class="purchase-backdrop hidden" data-purchase-modal role="dialog" aria-modal="true" aria-labelledby="purchase-modal-title">
  <div class="purchase-window">
    <div class="purchase-head">
      <div class="purchase-brand">
        <img src="/logo.png" alt="EarthVasi" width="40" height="40">
        <div>
          <h2 id="purchase-modal-title" style="margin:0;font-size:1.2rem">Unlock EarthVasi Pro</h2>
          <p style="margin:2px 0 0;font-size:0.8125rem;color:var(--muted)" data-modal-plan-label>EV Pro Key &middot; Monthly Pass (Up to 3 Devices)</p>
        </div>
      </div>
      <button type="button" class="purchase-close" data-close-purchase aria-label="Close purchase window">&times;</button>
    </div>

    <div class="search-bar" style="justify-content:space-between;margin:16px 0 12px">
      <div class="segmented" role="group" aria-label="Modal billing cycle">
        <button type="button" data-billing="monthly" aria-pressed="true">Monthly</button>
        <button type="button" data-billing="yearly" aria-pressed="false">Yearly (-44%)</button>
      </div>
      <div class="segmented" role="group" aria-label="Modal currency">
        <button type="button" data-currency="usd" aria-pressed="true">USD ($)</button>
        <button type="button" data-currency="inr" aria-pressed="false">INR (₹)</button>
      </div>
    </div>

    <div class="purchase-summary">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px">
        <span style="font-weight:600">Total due today</span>
        <strong style="font-size:1.4rem;font-family:var(--font-display)" data-modal-price>$2.99 / month</strong>
      </div>
      <ul class="check-list" style="margin:4px 0 0">
        <li>Multi-Cloud Routing: Google Gemini, OpenAI GPT &amp; Anthropic Claude</li>
        <li>${B.quota_chat} chats, ${B.quota_agent} vision/PDF calls, ${B.quota_news} live searches &amp; ${B.quota_tts} neural voices/day</li>
        <li>Instant <code>EV-XXXX-XXXX-XXXX-XXXX</code> key delivery for up to 3 devices</li>
      </ul>
    </div>

    <form data-purchase-form style="display:grid;gap:12px">
      <div>
        <label for="buy-email" style="display:block;font-size:0.875rem;font-weight:600;margin-bottom:6px">Email for EV Pro Key delivery (optional)</label>
        <input id="buy-email" name="buy_email" type="email" class="input" style="max-width:100%" placeholder="you@example.com">
      </div>
      <div class="btn-row" style="margin:4px 0 0">
        <button type="submit" class="btn btn-primary" style="flex:1" data-modal-checkout>Continue to Checkout ($2.99)</button>
        <a class="btn btn-secondary" href="/download.html">Start Free ($0)</a>
      </div>
      <p data-purchase-status style="margin:0;font-size:0.8125rem;color:var(--muted)">Processed via Razorpay (UPI, international cards, net banking) with zero hidden auto-renewals.</p>
    </form>
  </div>
</div>

<script src="/assets/app.js" defer></script>
${has3d ? '<script type="module" src="/assets/earthvasi-3d.js"></script>' : ''}
</body>
</html>`;
}

function writePage(fname, { title, desc, body, ld = [], layout = 'prose', crumbs = null, prio = '0.7', noindex = false, ogType = 'website', hasProgress = false, has3d = false }) {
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
    buildFooter(has3d);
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
    <button type="button" data-billing="yearly" aria-pressed="false">Yearly (Save 44%)</button>
  </div>
  <div class="segmented" role="group" aria-label="Display currency">
    <button type="button" data-currency="usd" aria-pressed="true">USD ($)</button>
    <button type="button" data-currency="inr" aria-pressed="false">INR (₹)</button>
  </div>
</div>
<div class="calc-card">
  <div>
    <span class="kicker">Interactive Quota &amp; Value Estimator</span>
    <h3 style="margin-bottom:8px">Slide your daily AI usage</h3>
    <p style="margin:0 0 12px;color:var(--muted);font-size:0.9375rem">Local Companion Studio &amp; Qwen2.5 run free forever. Adjust how many Multi-Cloud Pro chats you want daily—one flat EV Pro Key covers up to 3 devices.</p>
    <div style="display:flex;justify-content:space-between;font-size:0.875rem;font-weight:600;margin-bottom:6px">
      <span>Daily Multi-Cloud AI volume</span>
      <span data-calc-chats-val>120 cloud chats / day</span>
    </div>
    <input type="range" class="ev-range" min="10" max="120" step="10" value="120" data-calc-chats aria-label="Daily cloud chats estimator">
  </div>
  <div class="calc-metrics">
    <div class="calc-metric-box">
      <span style="font-size:0.75rem;color:var(--muted);display:block">Effective daily rate</span>
      <strong style="font-size:1.35rem" data-calc-daily>$0.10 / day</strong>
    </div>
    <div class="calc-metric-box">
      <span style="font-size:0.75rem;color:var(--muted);display:block">Selected Pro pass</span>
      <strong style="font-size:1.35rem" data-calc-total>$2.99 / month</strong>
    </div>
  </div>
</div>` : ''}
<div class="grid">
  <div class="card">
    <span class="card-num">01. 100% OFFLINE CORE · 0 CLOUD API</span>
    <h3>Free Forever</h3>
    <div class="price">$0 / ₹0 <small>/ forever</small></div>
    <p>Zero Cloud APIs, zero accounts, and full privacy—everything runs locally on your browser, phone, or PC.</p>
    <ul class="check-list">
      <li>34 Web/Android companions + 27 Windows desktop pets &amp; Custom Photo Importer</li>
      <li>Companion Studio: Web Audio Soundscapes, 4-4-6 Breathing, Habits &amp; Hydration, Quick Kharcha Tracker, 5 Sky Themes, 8 Room Decor items &amp; 3&times;3 Tic-Tac-Toe</li>
      <li>Focus HUD timer, alarms, recurring reminders, Tasks &amp; Notes, offline My Files search &amp; JSON Backup/Restore</li>
      <li>12 UI languages (including Arabic RTL), 16 STT locales &amp; natural Hinglish understanding</li>
      <li>Windows PC cleaner, activity journal, and optional local AI (<code>Qwen2.5-0.5B</code> WebGPU / <code>Ollama gemma2:2b</code> + Whisper)</li>
      <li>Offline mini-games, quizzes, mood diary, jokes, shayari &amp; keyless Open-Meteo weather</li>
    </ul>
    <div class="btn-row" style="margin-bottom:0">
      <a class="btn btn-secondary" href="/download.html">Get Free Edition</a>
    </div>
  </div>
  <div class="card pop">
    <span class="card-num">02. SERVER-SIDE MULTI-CLOUD PRO</span>
    <h3>Premium</h3>
    <div class="price"><span data-price-premium>$2.99</span> <small data-price-unit>/ month</small></div>
    <p data-price-note>Activated via EV-XXXX Pro Key · Or $19.99 / year (save 44%)</p>
    <ul class="check-list">
      <li>Everything included in the 100% Offline Free Core</li>
      <li>Multi-Cloud AI Routing across Google Gemini, OpenAI GPT &amp; Anthropic Claude (Auto mode + live provider status)</li>
      <li>Multimodal Vision &amp; Document Q&amp;A: attach, drag-and-drop, or <code>Ctrl+V</code> paste images, PDFs, code, CSV &amp; text</li>
      <li>Live Web Search &amp; URL Reader with clickable source citation links and personalized daily news</li>
      <li>Interactive Language Tutor (Beginner to Advanced) + Neural Voice (<code>gemini-3.8-flash-lite-tts</code>)</li>
      <li>Daily server-managed quotas: ${B.quota_chat} chats, ${B.quota_agent} agent/vision calls, ${B.quota_news} live news searches, ${B.quota_tts} neural TTS clips</li>
    </ul>
    <div class="btn-row" style="margin-bottom:0">
      <button type="button" class="btn btn-primary" data-buy-monthly data-open-purchase="monthly">Get Monthly</button>
      <button type="button" class="btn btn-secondary" data-buy-yearly data-open-purchase="yearly">Get Yearly</button>
    </div>
  </div>
</div>`;
}

const FAQS = [
  {
    q: 'Is EarthVasi Free really 100% offline with zero Cloud APIs?',
    a: `Yes. The Free plan ($0 / ₹0 forever) requires zero cloud APIs and zero accounts. All 34 Web/Android companions (27 on Windows PC), Custom Character Importer, Companion Studio (Soundscapes, 4-4-6 Breathing, Habits, Quick Kharcha, Sky Themes, Room Decor, Tic-Tac-Toe), Focus HUD, My Files search, and optional local AI (Qwen2.5-0.5B WebGPU / Windows Ollama + Whisper) run locally on your device. Premium ($${B.price_premium_monthly_usd}/month or $${B.price_premium_yearly_usd}/year; ₹${B.price_premium_monthly_inr}/month or ₹${B.price_premium_yearly_inr}/year) adds server-side Multi-Cloud AI routing across Gemini, OpenAI GPT, and Anthropic Claude.`
  },
  {
    q: 'Which platforms does EarthVasi v4.24.0 support?',
    a: 'EarthVasi runs across three unified platforms: (1) Web App / Installable PWA in Chrome, Edge, and Safari with Service Worker v4.24.0 offline caching and optional WebGPU/WASM Qwen2.5-0.5B AI; (2) Android App with a floating overlay pet, boot auto-start, call/screen awareness, and cache booster; and (3) Windows PC Desktop Pet (anime-ai-pc) that walks across your taskbar, sits on active windows, tracks an activity journal, and supports Whisper + Ollama.'
  },
  {
    q: 'How does Multi-Cloud AI routing work in Premium?',
    a: 'Instead of locking you to a single AI provider or asking you to expose API keys, EarthVasi Pro routes requests server-side across Google Gemini, OpenAI GPT, and Anthropic Claude with automatic fallback and live provider status badges in Settings → AI & App.'
  },
  {
    q: 'Can I upload my own character photo or custom pack?',
    a: 'Yes, for free. The Custom Character Importer lets you upload any JPG, PNG, WEBP, GIF, or HEIC photo—or a multi-expression photo pack—with automatic background removal or rounded sticker framing, saved locally in IndexedDB.'
  },
  {
    q: 'What languages and voice modes are supported?',
    a: 'EarthVasi supports 12 UI languages (English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Spanish, Arabic RTL, French, Portuguese, and Indonesian), 16 Speech-to-Text locales, natural Hinglish voice & text commands, hands-free Conversation Mode, and optional offline Whisper/browser TTS or Premium Neural Voice.'
  },
  {
    q: 'How does on-device local AI work without internet?',
    a: 'In the Web/PWA edition, you can optionally cache Qwen2.5-0.5B-Instruct (4-bit via WebGPU/WASM in a browser Web Worker, ~400 MB one-time download). On Windows PC, anime-ai-pc integrates directly with local Whisper STT and Ollama (gemma2:2b).'
  },
  {
    q: 'How do I activate Premium with an EV Pro Key?',
    a: 'After checkout, you receive an EV-XXXX-XXXX-XXXX-XXXX Pro Key. Paste it in Settings → AI & App to unlock Multi-Cloud AI, Multimodal Vision/PDF Q&A, Live Web Search citations, Language Tutor, and Neural Voice across up to 3 personal devices—zero API keys needed.'
  },
  {
    q: 'How is my personal data kept private?',
    a: 'Zero-Owner-API Local Core means notes, memory, habits, Quick Kharcha logs, custom characters, and My Files indexes stay locally on your device (IndexedDB / local storage). Only explicit Premium cloud prompts or attached files pass over HTTPS through our proxy without retaining chat logs. Read the full Privacy Policy.'
  },
  {
    q: 'How do I install on Android, Windows, or Web PWA?',
    a: 'Launch the Web App directly in Chrome, Edge, or Safari and click Install App for PWA mode. On Android 8.0+, install the APK from the Download page. On Windows 10/11, run the anime-ai-pc package (click More info → Run anyway if SmartScreen prompts for new independent software).'
  },
  {
    q: 'What is your refund policy?',
    a: 'Because the Free edition lets you test everything offline first and EV Pro Keys deliver instantaneously, purchases are final. Duplicate charges or undelivered keys are promptly fixed—see our Refund Policy.'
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

// 1. HOME PAGE (EarthVasi v4.24.0)
writePage('index.html', {
  title: 'EarthVasi v4.24.0 – Living Anime AI Companion for Web, Android & PC',
  desc: 'Your living anime AI companion across Web/PWA, Android, and Windows PC. 100% offline free core (Companion Studio, 34 characters, Hinglish & 12 languages) + Multi-Cloud AI Pro.',
  layout: 'full',
  prio: '1.0',
  has3d: true,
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
      <div class="hero-brand-row">
        <img class="hero-emblem" src="/logo.png" alt="EarthVasi official logo" width="44" height="44">
        <span class="kicker" style="margin:0">EarthVasi v4.24.0 &middot; Web/PWA &middot; Android &middot; Windows PC</span>
      </div>
      <h1>Your living anime AI companion — 100% offline free tier + Multi-Cloud AI Pro</h1>
      <p class="lead">An expressive animated companion that walks across your screen, sits on active windows, talks in Hinglish and 12+ languages, runs 100% offline wellness &amp; productivity tools free, and routes Gemini, OpenAI, and Claude on Pro.</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="${esc(B.web_app_url || '/download.html#web')}">Launch Web App</a>
        <a class="btn btn-secondary" href="/download.html#windows">Download Windows PC</a>
        <button type="button" class="btn btn-secondary" data-open-purchase="monthly">Buy Pro Key ($2.99)</button>
      </div>
      <div class="meta-line">
        <span>Zero user-exposed API keys</span>
        <span aria-hidden="true">&middot;</span>
        <span>Local-first storage</span>
        <span aria-hidden="true">&middot;</span>
        <span>0 Cloud API on Free</span>
      </div>
    </div>
    <div class="hero-stage" aria-label="Interactive companion preview">
      <div class="stage-top">
        <span class="stage-brand"><img class="brand-logo" src="/logo.png" alt="" width="28" height="28">Live Companion Stage</span>
        <div class="segmented" role="group" aria-label="Character mood">
          <button type="button" data-mood-toggle="happy" aria-pressed="true">Happy</button>
          <button type="button" data-mood-toggle="neutral" aria-pressed="false">Focused</button>
        </div>
      </div>
      <div class="stage-characters">
        <img data-stage-char="aarav" src="/img/aarav-happy.svg" alt="Aarav companion character" width="160" height="200">
        <img data-stage-char="sakura" src="/img/sakura-happy.svg" alt="Sakura companion character" class="is-center" width="180" height="220">
        <img data-stage-char="mochi" src="/img/mochi-happy.svg" alt="Mochi companion character" width="140" height="140">
      </div>
      <div class="stage-bubble">
        <strong data-stage-cmd>"Start 4-4-6 breathing &amp; rain soundscape"</strong>
        <span data-stage-reply>Ambient synthesizer active (Web Audio API). Completing 4 cycles awards +8 Coins &amp; +3 Bond XP offline.</span>
      </div>
    </div>
  </section>

  <div class="kpi-strip">
    <div class="kpi-item">
      <div class="kpi-val">3</div>
      <div class="kpi-label">Platforms: Web/PWA, Android &amp; Windows PC</div>
    </div>
    <div class="kpi-item">
      <div class="kpi-val">34 / 27</div>
      <div class="kpi-label">Built-in Web/Android &amp; PC companions + Custom Importer</div>
    </div>
    <div class="kpi-item">
      <div class="kpi-val">12 / 16</div>
      <div class="kpi-label">UI languages (incl. Arabic RTL) &amp; STT locales</div>
    </div>
    <div class="kpi-item">
      <div class="kpi-val">0</div>
      <div class="kpi-label">Cloud APIs or keys required on Free</div>
    </div>
  </div>
</div>

<section class="s alt" id="scroll-3d-section" data-3d-scroll-section>
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Interactive 3D Architecture &middot; Scroll to Explore</span>
        <h2>Scroll to inspect the EarthVasi Orbital Companion Core</h2>
      </div>
      <a href="/features.html">Full technical architecture &rarr;</a>
    </div>
    <div class="three-showcase">
      <div class="three-sticky-col">
        <div class="three-viewport">
          <div class="three-badge-top">
            <img src="/logo.png" alt="EarthVasi" width="22" height="22">
            <span>EarthVasi 3D Core &middot; Drag to Orbit</span>
          </div>
          <div class="three-canvas-host" data-three-mount></div>
          <div class="three-fallback hidden" data-three-fallback>
            <img src="/logo.png" alt="EarthVasi Core Emblem" width="96" height="96">
            <strong>Interactive 3D Core Preview</strong>
            <p style="margin:0;font-size:0.875rem;color:#94a3b8;max-width:34ch">WebGL is currently paused in this browser. Explore the 4 architectural layers beside this frame.</p>
          </div>
          <div class="three-dock" data-3d-dock>
            <button type="button" class="three-dock-toggle" data-3d-dock-toggle aria-expanded="true">▾ Hide Controls</button>
            <div class="three-dock-body">
              <div class="three-dock-row">
                <label class="three-slider-wrap">
                  <span>Explode</span>
                  <input type="range" class="ev-range" min="0" max="100" value="0" data-3d-explode aria-label="Exploded layer separation">
                  <span data-3d-explode-val>0%</span>
                </label>
                <div class="three-chip-group" role="group" aria-label="Material finish">
                  <button type="button" class="three-chip" data-3d-finish="pearl" aria-pressed="true">Pearl</button>
                  <button type="button" class="three-chip" data-3d-finish="obsidian" aria-pressed="false">Obsidian</button>
                  <button type="button" class="three-chip" data-3d-finish="emerald" aria-pressed="false">Emerald</button>
                </div>
              </div>
              <div class="three-dock-row">
                <div class="three-chip-group" role="group" aria-label="Camera angle presets">
                  <button type="button" class="three-chip" data-3d-preset="hero" aria-pressed="true">Hero</button>
                  <button type="button" class="three-chip" data-3d-preset="orbit" aria-pressed="false">Orbit</button>
                  <button type="button" class="three-chip" data-3d-preset="core" aria-pressed="false">Core</button>
                  <button type="button" class="three-chip" data-3d-preset="exploded" aria-pressed="false">Exploded</button>
                </div>
                <button type="button" class="three-chip" data-3d-spin aria-pressed="true">Auto-Spin On</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="three-chapters">
        <div class="three-chapter is-active" data-3d-chapter="0">
          <span class="card-num">01. LIVING COMPANION SHELL</span>
          <h3>Sculpted visor, audio pods &amp; orbital halo</h3>
          <p>Inspired by the official EarthVasi emblem, the outer shell adapts to your chosen mood, theme, or custom uploaded photo pack—floating gracefully above any screen.</p>
        </div>
        <div class="three-chapter" data-3d-chapter="1">
          <span class="card-num">02. ZERO-API LOCAL CORE</span>
          <h3>On-device Earth Core &amp; Companion Studio</h3>
          <p>Inside the gimbal sits the local brain: IndexedDB storage, Quick Kharcha ledger, Focus HUD, Web Audio soundscapes, and optional Qwen2.5 WebGPU or Windows Ollama.</p>
        </div>
        <div class="three-chapter" data-3d-chapter="2">
          <span class="card-num">03. THREE-PLATFORM SATELLITES</span>
          <h3>Web/PWA, Android Overlay &amp; Windows PC</h3>
          <p>Three synchronized platform nodes orbit together—giving you instant browser PWA, an Android floating overlay pet, and the Windows taskbar companion under one EV Pro Key.</p>
        </div>
        <div class="three-chapter" data-3d-chapter="3">
          <span class="card-num">04. MULTI-CLOUD AI ROUTING</span>
          <h3>Server-side Gemini, OpenAI &amp; Claude switch</h3>
          <p>Drag the Explode slider or scroll down to separate the layers: Pro passes switch seamlessly between top cloud models with Vision, PDF Q&amp;A, and live Search citations.</p>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="s" id="companions">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Meet Your Companions &middot; First-Person Interactive Intro</span>
        <h2>Every companion introduces itself right on stage</h2>
      </div>
      <a href="/characters.html">Explore all 34+ companions &rarr;</a>
    </div>

    <div class="char-spotlight" data-char-spotlight>
      <div class="char-spot-visual" data-spot-visual>
        <img data-spot-img src="/img/sakura-happy.svg" alt="Sakura AI companion portrait" width="210" height="230">
        <div class="segmented" role="group" aria-label="Spotlight character expression" style="margin-top:12px">
          <button type="button" data-mood-toggle="happy" aria-pressed="true">Happy</button>
          <button type="button" data-mood-toggle="neutral" aria-pressed="false">Focused</button>
        </div>
      </div>
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div>
            <h3 data-spot-name style="font-size:1.65rem;margin:0">Sakura</h3>
            <p data-spot-meta style="margin:4px 0 0;font-size:0.875rem;color:var(--muted)">Energetic Organizer &middot; Web/PWA &middot; Android &middot; Windows PC</p>
          </div>
          <span data-spot-counter style="font-size:0.8125rem;font-weight:600;color:var(--muted)">1 / 6</span>
        </div>

        <div class="char-speech-bubble">
          <blockquote data-spot-quote>"Hi! I'm Sakura — I keep your Focus HUD sprints sharp, play offline rain soundscapes, celebrate your habit streaks, and brief you on today's tasks in seconds."</blockquote>
        </div>

        <div class="char-slider-controls">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-primary btn-sm" data-char-speak>Hear Voice Intro</button>
            <a class="btn btn-secondary btn-sm" href="/download.html">Adopt &amp; Download Free</a>
            <button type="button" class="btn btn-secondary btn-sm" data-open-purchase="monthly">Pro Neural Voice</button>
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-secondary btn-sm" data-char-prev aria-label="Previous companion">&larr; Prev</button>
            <button type="button" class="btn btn-secondary btn-sm" data-char-next aria-label="Next companion">Next &rarr;</button>
          </div>
        </div>
      </div>
    </div>

    <div class="char-strip" role="group" aria-label="Select a companion to meet">
      <button type="button" class="char-thumb" data-char-thumb="0" aria-pressed="true">
        <img src="/img/sakura-happy.svg" alt="Sakura" width="70" height="76">
        <strong>Sakura</strong>
        <span>Organizer</span>
      </button>
      <button type="button" class="char-thumb" data-char-thumb="1" aria-pressed="false">
        <img src="/img/aarav-happy.svg" alt="Aarav" width="70" height="76">
        <strong>Aarav</strong>
        <span>Tech Lead</span>
      </button>
      <button type="button" class="char-thumb" data-char-thumb="2" aria-pressed="false">
        <img src="/img/mochi-happy.svg" alt="Mochi" width="70" height="76">
        <strong>Mochi</strong>
        <span>Android Pet</span>
      </button>
      <button type="button" class="char-thumb" data-char-thumb="3" aria-pressed="false">
        <img src="/img/luna-happy.svg" alt="Luna" width="70" height="76">
        <strong>Luna</strong>
        <span>Study Coach</span>
      </button>
      <button type="button" class="char-thumb" data-char-thumb="4" aria-pressed="false">
        <img src="/img/ember-happy.svg" alt="Ember" width="70" height="76">
        <strong>Ember</strong>
        <span>Voice Pro</span>
      </button>
      <button type="button" class="char-thumb" data-char-thumb="5" aria-pressed="false">
        <img src="/img/meera-happy.svg" alt="Meera" width="70" height="76">
        <strong>Meera</strong>
        <span>Wellness</span>
      </button>
    </div>
  </div>
</section>

<section class="s alt">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Unified v4.24.0 Ecosystem Slider</span>
        <h2>Swipe across Web, Android, Windows PC &amp; Multi-Cloud AI</h2>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <button type="button" class="btn btn-secondary btn-sm" data-eco-prev aria-label="Previous slide">&larr;</button>
        <button type="button" class="btn btn-secondary btn-sm" data-eco-next aria-label="Next slide">&rarr;</button>
      </div>
    </div>

    <div class="eco-slider-shell">
      <div class="eco-slider-viewport">
        <div class="eco-slider-track" data-eco-track>
          <div class="eco-slide">
            <div>
              <span class="card-num">01. WEB APP / INSTALLABLE PWA</span>
              <h3 style="font-size:1.5rem">Instant browser launch + optional WebGPU AI</h3>
              <p>Launch instantly in Chrome, Edge, or Safari with Service Worker <code>v4.24.0</code> offline caching and optional on-device <code>Qwen2.5-0.5B-Instruct</code> (4-bit via WebGPU/WASM in a Web Worker, ~400 MB one-time cache).</p>
              <div class="btn-row" style="margin-bottom:0">
                <a class="btn btn-primary btn-sm" href="${esc(B.web_app_url || '/download.html#web')}">Launch Web App</a>
                <a class="btn btn-secondary btn-sm" href="/download.html#web">PWA Setup</a>
              </div>
            </div>
            <div class="media-frame">
              <img src="/og.jpg" alt="EarthVasi Web PWA dashboard view" width="1280" height="720" loading="lazy">
            </div>
          </div>

          <div class="eco-slide">
            <div>
              <span class="card-num">02. ANDROID FLOATING OVERLAY PET</span>
              <h3 style="font-size:1.5rem">Floats over every app with system awareness</h3>
              <p>Your companion wanders across your Android screen above every app, auto-starts on boot, monitors calls/screen context on request, boosts app cache, and scrolls reels hands-free.</p>
              <div class="btn-row" style="margin-bottom:0">
                <a class="btn btn-primary btn-sm" href="${esc(B.android_url)}">Download Android APK</a>
                <a class="btn btn-secondary btn-sm" href="/download.html#android">Android Guide</a>
              </div>
            </div>
            <div class="char-spot-visual" style="min-height:220px">
              <img src="/img/mochi-happy.svg" alt="Mochi Android floating overlay pet" width="160" height="170" loading="lazy">
            </div>
          </div>

          <div class="eco-slide">
            <div>
              <span class="card-num">03. WINDOWS PC DESKTOP PET (ANIME-AI-PC)</span>
              <h3 style="font-size:1.5rem">Taskbar walker, Whisper STT &amp; local Ollama</h3>
              <p>Walks across your Windows taskbar, perches on active windows, logs your activity journal ("what was I doing?"), cleans slow PC caches, runs local Whisper + <code>Ollama gemma2:2b</code>, and updates via OTA.</p>
              <div class="btn-row" style="margin-bottom:0">
                <a class="btn btn-primary btn-sm" href="${esc(B.windows_url)}">Download Windows PC</a>
                <a class="btn btn-secondary btn-sm" href="/download.html#windows">PC Guide</a>
              </div>
            </div>
            <div class="char-spot-visual" style="min-height:220px">
              <img src="/img/aarav-happy.svg" alt="Aarav Windows PC desktop pet" width="160" height="190" loading="lazy">
            </div>
          </div>

          <div class="eco-slide">
            <div>
              <span class="card-num">04. MULTI-CLOUD AI PRO ROUTER</span>
              <h3 style="font-size:1.5rem">Gemini, OpenAI GPT &amp; Claude in one Pro Key</h3>
              <p>Switch seamlessly with <code>Auto</code> fallback, attach PDFs, images, code, or CSV via drag-and-drop or <code>Ctrl+V</code>, browse live Search citations, and practice languages with Neural Voice.</p>
              <div class="btn-row" style="margin-bottom:0">
                <button type="button" class="btn btn-primary btn-sm" data-open-purchase="monthly">Get EV Pro Key ($2.99)</button>
                <a class="btn btn-secondary btn-sm" href="/pricing.html">Compare Plans</a>
              </div>
            </div>
            <div class="char-spot-visual" style="min-height:220px">
              <img src="/logo.png" alt="EarthVasi Pro Multi-Cloud emblem" style="height:150px;border-radius:20px" width="150" height="150" loading="lazy">
            </div>
          </div>
        </div>
      </div>

      <div class="segmented" role="group" aria-label="Ecosystem slides" style="margin-top:16px">
        <button type="button" data-eco-dot="0" aria-pressed="true">01. Web / PWA</button>
        <button type="button" data-eco-dot="1" aria-pressed="false">02. Android Pet</button>
        <button type="button" data-eco-dot="2" aria-pressed="false">03. Windows PC</button>
        <button type="button" data-eco-dot="3" aria-pressed="false">04. Multi-Cloud Pro</button>
      </div>
    </div>
  </div>
</section>

<section class="s">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Companion Studio (100% Offline Free Suite)</span>
        <h2>Wellness, habits, expenses, and live Web Audio—all local</h2>
      </div>
      <a href="/features.html#studio">Explore full offline core &rarr;</a>
    </div>
    <div class="bento">
      <div class="card">
        <span class="card-num">LIVE WEB AUDIO SYNTH DEMO</span>
        <h3>Ambient Focus Soundscapes</h3>
        <p>Procedural Web Audio API synthesizer generating Rain, Ocean Waves, Forest Wind, and Focus Hum with zero external files. Try the offline rain generator live:</p>
        <div style="display:grid;gap:10px;margin-top:12px">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <button type="button" class="btn btn-primary btn-sm" data-sound-toggle aria-pressed="false">Play Rain Preview</button>
            <span style="font-size:0.8125rem;color:var(--muted)" data-sound-vol-label>35%</span>
          </div>
          <input type="range" class="ev-range" min="0" max="100" value="35" data-sound-vol aria-label="Ambient rain volume">
        </div>
      </div>
      <div class="card">
        <span class="card-num">GUIDED WELLNESS</span>
        <h3>4-4-6 Breathing Trainer</h3>
        <p>Animated visual orb guiding 4s Inhale &rarr; 4s Hold &rarr; 6s Exhale across 4 cycles, awarding +8 Coins and +3 Bond XP on completion.</p>
      </div>
      <div class="card">
        <span class="card-num">DAILY STREAKS</span>
        <h3>Habit &amp; Hydration Tracker</h3>
        <p>Track Water (0/8 glasses), 15m Walk, 20m Study, and custom daily habits with a live progress bar, auto daily reset, and +3 Coins rewards.</p>
      </div>
      <div class="card">
        <span class="card-num">VOICE-SYNCED LEDGER</span>
        <h3>Quick Kharcha (Expense) Tracker</h3>
        <p>Speak <code>kharcha 200 chai</code> or tap 1-tap presets (₹20 Chai, ₹100 Food, ₹50 Travel) for Today &amp; Month totals with instant Undo.</p>
      </div>
      <div class="card span-2">
        <span class="card-num">ECONOMY, DECOR &amp; GAMES</span>
        <h3>Coins, 5 Sky Themes, 8 Room Items &amp; Mini-Games</h3>
        <p>Earn coins through chats, streaks, and missions to unlock 5 Sky Themes (Space, Sunset, Garden, Sakura, Ocean) and 8 Room Decor items. Play visual 3&times;3 Tic-Tac-Toe, Quiz, Riddles, Word Chain, Rock-Paper-Scissors, Guess Number, or log your Mood Diary &amp; Weekly Report—all offline.</p>
      </div>
    </div>
  </div>
</section>

<section class="s alt">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Interactive Command &amp; Brain Explorer</span>
        <h2>Click any card to preview on the companion stage</h2>
      </div>
      <div class="segmented" role="group" aria-label="Filter commands">
        <button type="button" data-cmd-tab="all" aria-pressed="true">All</button>
        <button type="button" data-cmd-tab="studio" aria-pressed="false">Studio &amp; Brain</button>
        <button type="button" data-cmd-tab="system" aria-pressed="false">PC &amp; Android</button>
        <button type="button" data-cmd-tab="ai" aria-pressed="false">Multi-Cloud Pro</button>
      </div>
    </div>
    <div class="grid">
      <div class="card interactive" data-cmd-cat="studio" data-preview-cmd="kharcha 200 chai" data-preview-reply="Logged ₹200 (Chai) to Quick Kharcha Tracker. Today & Month totals updated locally.">
        <span class="card-num">QUICK KHARCHA</span>
        <h3>Voice-synced expense logs</h3>
        <p>Capture Hinglish or English expenses in seconds with 1-tap presets and instant Undo.</p>
        <div class="cmd-phrase"><span>"kharcha 200 chai"</span><button type="button" class="copy-btn" data-copy="kharcha 200 chai">Copy</button></div>
      </div>
      <div class="card interactive" data-cmd-cat="studio" data-preview-cmd="aaj ka plan" data-preview-reply="Focus HUD timer ready. Today's tasks, hydration (0/8), and recurring reminders loaded offline.">
        <span class="card-num">LOCAL BRAIN &amp; MY FILES</span>
        <h3>Briefings, Focus HUD &amp; local files</h3>
        <p>Clickable Focus timer, alarms, Tasks &amp; Notes, Open-Meteo weather, and offline search across <code>.txt/.md/.csv/.json/.html</code>.</p>
        <div class="cmd-phrase"><span>"aaj ka plan"</span><button type="button" class="copy-btn" data-copy="aaj ka plan">Copy</button></div>
      </div>
      <div class="card interactive" data-cmd-cat="system" data-preview-cmd="What was I doing? &middot; Clean my PC" data-preview-reply="Checked Windows activity journal, cleared temporary caches, and inspected system health.">
        <span class="card-num">WINDOWS DESKTOP PET</span>
        <h3>Activity journal &amp; PC cleaner</h3>
        <p>Track context, launch apps, take screenshots, and run self-diagnostics on Windows 10/11.</p>
        <div class="cmd-phrase"><span>"Clean my PC"</span><button type="button" class="copy-btn" data-copy="Clean my PC">Copy</button></div>
      </div>
      <div class="card interactive" data-cmd-cat="system" data-preview-cmd="Scroll next reel &middot; Boost cache" data-preview-reply="Floating pet performed swipe gesture via Android Accessibility and cleared safe app cache.">
        <span class="card-num">ANDROID OVERLAY</span>
        <h3>Floating pet &amp; media controls</h3>
        <p>Auto-start on boot, call awareness, hands-free reel scrolling, and quick cache booster.</p>
        <div class="cmd-phrase"><span>"Scroll next reel"</span><button type="button" class="copy-btn" data-copy="Scroll next reel">Copy</button></div>
      </div>
      <div class="card interactive" data-cmd-cat="ai" data-preview-cmd="Summarize this PDF &amp; cite sources" data-preview-reply="Routed via Multi-Cloud Auto (Gemini / OpenAI / Claude). Extracted key findings with clickable links.">
        <span class="card-num">MULTIMODAL PRO</span>
        <h3>Vision, PDF Q&amp;A &amp; Web Search</h3>
        <p>Drag-and-drop or <code>Ctrl+V</code> paste images, PDFs, code &amp; CSV, or get live search answers with clickable citations.</p>
        <div class="cmd-phrase"><span>"Summarize attached PDF"</span><button type="button" class="copy-btn" data-copy="Summarize attached PDF">Copy</button></div>
      </div>
      <div class="card interactive" data-cmd-cat="ai" data-preview-cmd="Practice Spanish conversation (Beginner)" data-preview-reply="Tutor Mode active: bilingual Hinglish/English explanations, roleplay dialogue, and word-of-the-day ready.">
        <span class="card-num">LANGUAGE TUTOR &amp; TTS</span>
        <h3>Bilingual tutor &amp; Neural Voice</h3>
        <p>Roleplay from Beginner to Advanced with character-matched neural voice (<code>gemini-3.8-flash-lite-tts</code>).</p>
        <div class="cmd-phrase"><span>"Start Beginner roleplay"</span><button type="button" class="copy-btn" data-copy="Start Beginner roleplay">Copy</button></div>
      </div>
    </div>
  </div>
</section>

<section class="s">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Pro Multi-Cloud Proxy &amp; Global Speech</span>
        <h2>Server-side Gemini, OpenAI &amp; Claude routing—zero exposed API keys</h2>
      </div>
      <a href="/features.html#pro">See all Pro capabilities &rarr;</a>
    </div>
    <div class="bento">
      <div class="card span-2">
        <span class="card-num">MULTI-CLOUD AI ROUTING (PRO)</span>
        <h3>Smart fallback across Google Gemini, OpenAI GPT &amp; Anthropic Claude</h3>
        <p>Use the <code>Auto</code> selector with live provider status badges inside <code>Settings &rarr; AI &amp; App</code>. Attach files via the paperclip button, drag-and-drop onto the stage, or <code>Ctrl+V</code> clipboard paste for Images, PDFs, Code, CSV, and Text—plus Google Search grounding with clickable source citations and URL Reader.</p>
      </div>
      <div class="card">
        <span class="card-num">12 LANGUAGES &amp; HINGLISH</span>
        <h3>Built for global &amp; Indian voices</h3>
        <p>Switch across 12 UI languages (English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Spanish, Arabic RTL, French, Portuguese, Indonesian) and 16 Speech-to-Text locales with natural Hinglish understanding and hands-free Conversation Mode.</p>
      </div>
      <div class="card">
        <span class="card-num">COMPANION ROSTER &amp; IMPORTER</span>
        <h3>34 Web/Android + 27 PC characters</h3>
        <p>Pick Sakura, Akane, Haru, Kai, Luna, Aarav, Diya, Kabir, Meera, Veer, or import any JPG/PNG/WEBP/GIF/HEIC photo or multi-expression pack with background removal saved locally in IndexedDB. <a href="/characters.html">Preview roster &rarr;</a></p>
      </div>
      <div class="card span-2">
        <span class="card-num">ARCHITECTURE &amp; PRIVACY GUARANTEE</span>
        <h3>Zero-Owner-API Local Core + Server-Side Pro Proxy</h3>
        <div class="media-frame" style="margin-top:16px">
          <img src="/og.jpg" alt="EarthVasi v4.24.0 companion interface across desktop, mobile, and web" width="1280" height="720" loading="lazy">
        </div>
      </div>
    </div>
  </div>
</section>

<section class="s alt">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Pricing &amp; EV Pro Key Activation</span>
        <h2>Zero user-exposed API keys &middot; Local-first storage</h2>
      </div>
      <a href="/pricing.html">Full feature comparison &rarr;</a>
    </div>
    ${pricingSectionHtml(true)}
  </div>
</section>

<section class="s" id="community">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Community &amp; Live Reels</span>
        <h2>Follow @earthvasee on Instagram</h2>
      </div>
      <a href="https://www.instagram.com/earthvasee/" target="_blank" rel="noopener">Open @earthvasee &rarr;</a>
    </div>
    <div class="social-grid">
      <div class="card ig-card">
        <span class="card-num">OFFICIAL PROFILE</span>
        <h3>@earthvasee</h3>
        <div class="ig-frame-wrap is-profile">
          <iframe src="https://www.instagram.com/earthvasee/embed/" title="EarthVasi (@earthvasee) Instagram profile" loading="lazy" allowfullscreen></iframe>
        </div>
        <a class="ig-link" href="https://www.instagram.com/earthvasee/" target="_blank" rel="noopener">View full Instagram profile &rarr;</a>
      </div>
      <div class="card ig-card">
        <span class="card-num">TODAY&apos;S REEL &middot; DEC 4, 2026</span>
        <h3>AI assistant that works with no internet</h3>
        <div class="ig-frame-wrap">
          <iframe src="https://www.instagram.com/reel/DghsQpws0AD/embed/" title="EarthVasi Reel: AI assistant that works with no internet" loading="lazy" allowfullscreen></iframe>
        </div>
        <a class="ig-link" href="https://www.instagram.com/reel/DghsQpws0AD/" target="_blank" rel="noopener">Watch reel on Instagram &rarr;</a>
      </div>
      <div class="card ig-card">
        <span class="card-num">YESTERDAY&apos;S REEL &middot; DEC 3, 2026</span>
        <h3>POV: your AI assistant actually does things</h3>
        <div class="ig-frame-wrap">
          <iframe src="https://www.instagram.com/reel/DgeyruuBY0x/embed/" title="EarthVasi Reel: POV your AI assistant actually does things" loading="lazy" allowfullscreen></iframe>
        </div>
        <a class="ig-link" href="https://www.instagram.com/reel/DgeyruuBY0x/" target="_blank" rel="noopener">Watch reel on Instagram &rarr;</a>
      </div>
    </div>
  </div>
</section>

<section class="s alt">
  <div class="wrap">
    <div class="section-head">
      <div>
        <span class="kicker">Common Questions</span>
        <h2>Straight answers before you start</h2>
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
  title: 'Features – Companion Studio, 3 Platforms & Multi-Cloud AI Pro | EarthVasi v4.24.0',
  desc: 'Complete EarthVasi v4.24.0 feature guide: 100% offline Companion Studio, WebGPU Qwen2.5 & Windows Ollama, 12 languages, Custom Character Importer, and Multi-Cloud AI Pro.',
  crumbs: [['Features', '/features.html']],
  prio: '0.9',
  ld: [APP_LD],
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Features</div>
<h1>Everything inside EarthVasi v4.24.0</h1>
<p class="lead">Built on a <strong>Zero-Owner-API Local Core + Server-Side Multi-Cloud AI Proxy</strong> architecture: 100% offline tools stay free forever with 0 Cloud APIs, while Pro unlocks Gemini, OpenAI GPT, and Claude routing.</p>

<h2 id="platforms">01. Three-Platform Ecosystem</h2>
<div class="grid">
  <div class="card"><h3>Web App / Installable PWA</h3><p>Launch instantly in Chrome, Edge, or Safari with Service Worker <code>v4.24.0</code> offline caching and optional on-device <code>Qwen2.5-0.5B-Instruct</code> (4-bit WebGPU/WASM in a Web Worker, ~400 MB one-time cache).</p></div>
  <div class="card"><h3>Android App</h3><p>Floating overlay pet that wanders across all apps, auto-starts on boot, provides call and screen awareness, includes a cache booster, and triggers native voice &amp; notifications.</p></div>
  <div class="card"><h3>Windows PC Desktop Pet</h3><p><code>anime-ai-pc</code> walks across your taskbar, sits on active windows, tracks cursor and activity journal ("what was I doing?"), runs Whisper STT + <code>Ollama gemma2:2b</code> + Windows TTS, and auto-updates via OTA.</p></div>
</div>

<h2 id="studio">02. Companion Studio &amp; Local Brain (Free Forever · 0 Cloud APIs)</h2>
<div class="grid">
  <div class="card"><h3>Ambient Focus Soundscapes</h3><p>Procedural Web Audio API synthesizer for Rain, Ocean Waves, Forest Wind, and Focus Hum with a live volume slider—no external audio files.</p></div>
  <div class="card"><h3>Guided 4-4-6 Breathing Trainer</h3><p>Animated orb guiding 4s Inhale &rarr; 4s Hold &rarr; 6s Exhale (4 cycles), awarding +8 Coins and +3 Bond XP.</p></div>
  <div class="card"><h3>Habit &amp; Hydration Tracker</h3><p>Water (0/8 glasses), 15m Walk, 20m Study, and custom habits with progress bar, auto daily reset, and +3 Coins rewards.</p></div>
  <div class="card"><h3>Quick Kharcha (Expense) Tracker</h3><p>Voice-synced expense logging (<code>kharcha 200 chai</code>), Today &amp; Month totals, 1-tap presets (₹20 Chai, ₹100 Food, ₹50 Travel), and Undo.</p></div>
  <div class="card"><h3>Coins, Room Decor &amp; Mini-Games</h3><p>Earn coins from chats, streaks &amp; missions to unlock 5 Sky Themes (Space, Sunset, Garden, Sakura, Ocean) &amp; 8 Room Decor items, plus visual 3&times;3 Tic-Tac-Toe, Quiz, Riddles, Word Chain, RPS, Jokes, Shayari &amp; Mood Diary.</p></div>
  <div class="card"><h3>Productivity, My Files &amp; Backup</h3><p>Live clickable Focus HUD (<code>Focus MM:SS</code>), alarms, recurring reminders, <code>aaj ka plan</code> briefing, Tasks &amp; Notes, offline <code>My Files</code> search (<code>.txt/.md/.csv/.json/.html</code>), Open-Meteo weather, self-diagnostics &amp; JSON Backup/Restore.</p></div>
</div>

<h2 id="languages">03. Speech, 12 UI Languages &amp; Custom Characters</h2>
<div class="grid">
  <div class="card"><h3>12 UI Languages (Incl. Arabic RTL)</h3><p>English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Spanish, Arabic (RTL), French, Portuguese, and Indonesian—plus Hinglish natural speech understanding.</p></div>
  <div class="card"><h3>16 STT Locales &amp; Hands-Free Mode</h3><p>Continuous hands-free Conversation Mode, system/browser TTS, offline Windows Whisper STT, and optional local LLMs (<code>Qwen2.5-0.5B</code> / <code>Ollama gemma2:2b</code>).</p></div>
  <div class="card"><h3>Custom Character Importer</h3><p>Upload any JPG, PNG, WEBP, GIF, or HEIC photo or multi-expression photo pack with auto background removal or rounded sticker framing saved locally in IndexedDB.</p></div>
</div>

<h2 id="pro">04. Premium Multi-Cloud AI &amp; Multimodal Suite</h2>
<div class="grid">
  <div class="card"><h3>Multi-Cloud AI Routing</h3><p>Smart switching &amp; fallback across Google Gemini, OpenAI GPT, and Anthropic Claude with <code>Auto</code> selector and live provider status badges in <code>Settings &rarr; AI &amp; App</code>.</p></div>
  <div class="card"><h3>Multimodal Vision &amp; Document Q&amp;A</h3><p>Attach via paperclip button, drag-and-drop onto the stage, or <code>Ctrl+V</code> paste images, PDFs, Code, CSV, and Text files.</p></div>
  <div class="card"><h3>Live Web Search &amp; URL Reader</h3><p>Real-time Google Search grounding with clickable source citation links inside the speech bubble &amp; chat log, plus daily news topics.</p></div>
  <div class="card"><h3>Interactive Language Tutor</h3><p>Bilingual coaching from Beginner to Advanced with Hinglish explanations, roleplay dialogues, quizzes, and word-of-the-day.</p></div>
  <div class="card"><h3>Natural Neural Voice</h3><p>High-quality neural TTS (<code>gemini-3.8-flash-lite-tts</code>) with character-matched gender and speed controls.</p></div>
  <div class="card"><h3>Generous Daily Cloud Quotas</h3><p>120 chats, 60 agent/vision calls, 30 live news searches, and 60 neural TTS clips daily—activated via an <code>EV-XXXX-XXXX-XXXX-XXXX</code> Pro Key.</p></div>
</div>

<div class="callout">
  <strong>Zero user-exposed API keys &middot; Local-first storage:</strong> Personal files, habits, expenses, and custom characters stay on your device; cloud features never ask you to paste API keys.
</div>
${ctaBand()}`
});

// 3. CHARACTERS PAGE
const CHARACTERS = [
  { id: 'sakura', name: 'Sakura', role: 'Energetic Organizer', bio: 'Bright anime companion ideal for Focus HUD sprints, habit streaks, and morning briefings.' },
  { id: 'aarav', name: 'Aarav', role: 'Focused Tech Lead', bio: 'Calm companion built for Windows taskbar monitoring, local code Q&A, and concise replies.' },
  { id: 'mochi', name: 'Mochi', role: 'Minimalist Mascot', bio: 'Compact floating companion that walks smoothly across screen edges and sits on open windows.' },
  { id: 'luna', name: 'Luna', role: 'Evening Study Partner', bio: 'Composed companion tailored for 4-4-6 breathing, ambient soundscapes, and Language Tutor roleplay.' },
  { id: 'ember', name: 'Ember', role: 'High-Tempo Helper', bio: 'Expressive companion for hands-free Hinglish voice commands, Android reels, and quick timers.' },
  { id: 'meera', name: 'Meera', role: 'Everyday Planner', bio: 'Balanced companion suited for Quick Kharcha expense logs, Mood Diary reflections, and reminders.' }
];

const EXTRA_ROSTER = ['Akane', 'Haru', 'Kai', 'Diya', 'Kabir', 'Veer'];

writePage('characters.html', {
  title: 'Characters – 34 Web/Android + 27 PC Companions & Custom Importer | EarthVasi',
  desc: 'Explore 34 built-in Web/Android companions and 27 Windows desktop pets in EarthVasi v4.24.0—plus the Custom Character Photo & Multi-Expression Importer.',
  crumbs: [['Characters', '/characters.html']],
  prio: '0.8',
  ld: [{
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'EarthVasi v4.24.0 Character Roster',
    description: '34 built-in Web/Android anime & Indian companions, 27 Windows desktop companions, plus local Custom Character Importer.'
  }],
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Characters</div>
<h1>34+ living companions—or upload your own</h1>
<p class="lead">EarthVasi v4.24.0 ships with <strong>34 built-in companions on Web &amp; Android</strong> and <strong>27 desktop companions on Windows PC</strong>—including Sakura, Akane, Haru, Kai, Luna, Aarav, Diya, Kabir, Meera, Veer, and more.</p>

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
    <p style="font-size:0.9375rem;color:var(--muted);margin:0 0 12px">${c.bio}</p>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
      <button type="button" class="btn btn-secondary btn-sm" data-speak-char="${c.id}">Hear Intro</button>
      <a class="btn btn-primary btn-sm" href="/download.html">Download</a>
    </div>
  </div>`).join('')}
</div>

<div class="callout">
  <strong>Also in the 34-character library:</strong> ${EXTRA_ROSTER.join(', ')}, and 22 additional anime &amp; Indian companions—all unlocked free with zero cloud APIs.
</div>

<h2>Custom Character Importer (Free &amp; Local)</h2>
<div class="card">
  <span class="card-num">INDEXEDDB LOCAL STORAGE</span>
  <h3>Upload Your Own Photo or Multi-Expression Pack</h3>
  <p>Drop in any <code>JPG</code>, <code>PNG</code>, <code>WEBP</code>, <code>GIF</code>, or <code>HEIC</code> photo—or a multi-expression pack for idle, talking, happy, and thinking states. EarthVasi applies automatic background removal or rounded sticker framing and saves everything privately inside local IndexedDB storage.</p>
</div>
${ctaBand()}`
});

// 4. DOWNLOAD PAGE
writePage('download.html', {
  title: 'Download EarthVasi v4.24.0 – Web/PWA, Windows PC & Android',
  desc: 'Launch the EarthVasi v4.24.0 Web/PWA app or download free installers for Windows 10/11 (anime-ai-pc) and Android 8.0+ (floating overlay pet).',
  crumbs: [['Download', '/download.html']],
  prio: '0.9',
  ld: [
    APP_LD,
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: 'How to launch or install EarthVasi v4.24.0 on Web, Windows, and Android',
      step: [
        { '@type': 'HowToStep', name: 'Choose your platform', text: 'Launch the Web/PWA directly in your browser or download the Windows PC (anime-ai-pc) or Android APK package.' },
        { '@type': 'HowToStep', name: 'Approve OS or browser install prompt', text: 'Click Install App for PWA, allow APK install on Android, or click More info then Run anyway on Windows SmartScreen.' },
        { '@type': 'HowToStep', name: 'Start offline or enter EV Pro Key', text: 'Use all Companion Studio & offline tools immediately for $0, or paste an EV-XXXX Pro Key in Settings → AI & App.' }
      ]
    }
  ],
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Download</div>
<div class="hero-brand-row">
  <img class="hero-emblem" src="/logo.png" alt="EarthVasi logo" width="44" height="44">
  <span class="kicker" style="margin:0">Official EarthVasi Releases &middot; v4.24.0</span>
</div>
<h1>Launch or download EarthVasi v4.24.0</h1>
<p class="lead">One living companion across Web/PWA, Windows PC, and Android. Zero accounts and zero Cloud APIs required to start.</p>

<div class="btn-row">
  <a class="btn btn-primary" href="${esc(B.web_app_url || '/download.html#web')}">Launch Web App (PWA)</a>
  <a class="btn btn-secondary" href="${esc(B.windows_url)}">Download Windows PC</a>
  <a class="btn btn-secondary" href="${esc(B.android_url)}">Download Android APK</a>
</div>

<div class="search-bar">
  <span style="font-weight:600">Setup guide for:</span>
  <div class="segmented" role="group" aria-label="Platform setup guide">
    <button type="button" data-os-tab="windows" aria-pressed="true">Windows PC</button>
    <button type="button" data-os-tab="android" aria-pressed="false">Android APK</button>
    <button type="button" data-os-tab="web" aria-pressed="false">Web App / PWA</button>
  </div>
</div>

<div data-os-panel="windows">
  <h2>Install Windows Desktop Pet (<code>anime-ai-pc</code>)</h2>
  <ol class="steps">
    <li><strong>Download the Windows package</strong> using the Download Windows PC button above.</li>
    <li><strong>Approve Windows SmartScreen</strong> if prompted: select <b>More info &rarr; Run anyway</b>.</li>
    <li><strong>Meet your taskbar companion:</strong> Your pet walks across the taskbar, sits on active windows, tracks your cursor &amp; activity journal, and updates automatically via OTA.</li>
    <li><strong>Optional local AI:</strong> Pair with offline Whisper STT and local <code>Ollama (gemma2:2b)</code> plus Windows TTS for 100% private PC intelligence.</li>
  </ol>
</div>

<div data-os-panel="android" class="hidden">
  <h2>Install Android App (Floating Overlay Pet)</h2>
  <ol class="steps">
    <li><strong>Download the official APK</strong> onto your Android 8.0+ phone.</li>
    <li><strong>Open the APK file</strong> and allow "Install from this source" for your browser or file manager.</li>
    <li><strong>Enable Floating Overlay &amp; Boot Auto-Start:</strong> Let your companion wander over active apps, monitor calls/screen awareness on request, and trigger native voice &amp; cache booster tools.</li>
    <li><strong>Optional Accessibility setup:</strong> Enable Settings &rarr; Accessibility only when you want hands-free scrolling or cross-app screen actions.</li>
  </ol>
  <div class="callout">
    <strong>Upgrading from an older build?</strong> Uninstall any earlier differently-signed test build first if Android reports a package signature conflict.
  </div>
</div>

<div data-os-panel="web" class="hidden">
  <h2>Launch Web App &amp; Install PWA (<code>v4.24.0</code>)</h2>
  <ol class="steps">
    <li><strong>Open <a href="${esc(B.web_app_url || '/')}">${esc(B.web_app_url || 'EarthVasi Web')}</a></strong> in Chrome, Edge, or Safari on desktop or mobile.</li>
    <li><strong>Install as an app (PWA):</strong> Click the browser's Install icon (or Share &rarr; Add to Home Screen on iOS/Safari) to enable Service Worker <code>v4.24.0</code> offline caching.</li>
    <li><strong>Optional WebGPU / WASM Offline AI:</strong> Enable on-device <code>Qwen2.5-0.5B-Instruct</code> (4-bit Web Worker, ~400 MB one-time cache) inside Settings for local LLM chat with zero internet.</li>
  </ol>
</div>

<h2>Platform matrix</h2>
<div class="tw">
  <table>
    <thead>
      <tr><th>Platform</th><th>Companions</th><th>Offline AI Engine</th><th>Offline Core</th></tr>
    </thead>
    <tbody>
      <tr><td>Web App / Installable PWA</td><td>34 built-in + Custom Photo Pack</td><td>Optional <code>Qwen2.5-0.5B</code> (WebGPU/WASM)</td><td>Included free</td></tr>
      <tr><td>Android 8.0+ (Floating Pet)</td><td>34 built-in + Custom Photo Pack</td><td>Native speech + local brain</td><td>Included free</td></tr>
      <tr><td>Windows 10/11 (<code>anime-ai-pc</code>)</td><td>27 desktop pets + Custom Pack</td><td>Whisper STT + <code>Ollama gemma2:2b</code></td><td>Included free</td></tr>
    </tbody>
  </table>
</div>
${ctaBand('Questions about setup or EV Pro Keys?', 'Browse answers to common installation questions or reach our support team.')}`
});

// 5. PRICING PAGE
writePage('pricing.html', {
  title: 'Pricing – ₹0 Offline Free vs Premium (₹149/mo · $2.99) | EarthVasi v4.24.0',
  desc: 'Compare EarthVasi Free (₹0 / $0 — 0 Cloud APIs, 100% offline core) and Premium (₹149/mo or ₹999/yr; $2.99/mo or $19.99/yr) with Multi-Cloud AI routing.',
  crumbs: [['Pricing', '/pricing.html']],
  prio: '0.85',
  ld: [APP_LD],
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; Pricing</div>
<h1>Simple, transparent pricing</h1>
<p class="lead"><strong>Zero user-exposed API keys &middot; Local-first storage.</strong> The Free Core runs 100% offline with 0 Cloud APIs. Upgrade via an <code>EV-XXXX-XXXX-XXXX-XXXX</code> Pro Key whenever you want server-side Multi-Cloud AI.</p>

${pricingSectionHtml(true)}

<h2>Free vs. Premium comparison</h2>
<div class="tw">
  <table>
    <thead>
      <tr><th>Feature / Capability</th><th>Free (₹0 / $0 · 0 Cloud API)</th><th>Premium (₹149/mo · $2.99)</th></tr>
    </thead>
    <tbody>
      <tr><td>Built-in Companions</td><td>34 Web/Android + 27 PC</td><td>34 Web/Android + 27 PC</td></tr>
      <tr><td>Custom Character Importer (IndexedDB)</td><td>Included (photo &amp; multi-pack)</td><td>Included (photo &amp; multi-pack)</td></tr>
      <tr><td>Companion Studio (Soundscapes, 4-4-6 Breathing, Habits, Quick Kharcha, Sky Themes, Decor, Tic-Tac-Toe)</td><td>100% Offline Included</td><td>100% Offline Included</td></tr>
      <tr><td>Focus HUD, Reminders, Notes, My Files Search &amp; Backup</td><td>100% Offline Included</td><td>100% Offline Included</td></tr>
      <tr><td>12 UI Languages (incl. Arabic RTL), 16 STT Locales &amp; Hinglish</td><td>Included</td><td>Included</td></tr>
      <tr><td>On-Device Local AI (<code>Qwen2.5-0.5B</code> WebGPU / Windows Ollama + Whisper)</td><td>Included</td><td>Included</td></tr>
      <tr><td>Multi-Cloud AI Routing (Gemini, OpenAI GPT, Anthropic Claude)</td><td>—</td><td>${B.quota_chat} chats / day</td></tr>
      <tr><td>Multimodal Vision &amp; Document Q&amp;A (Images, PDF, Code, CSV, <code>Ctrl+V</code>)</td><td>—</td><td>${B.quota_agent} agent/vision calls / day</td></tr>
      <tr><td>Live Web Search Grounding, Citations &amp; Daily News</td><td>—</td><td>${B.quota_news} searches / day</td></tr>
      <tr><td>Natural Neural Voice (<code>gemini-3.8-flash-lite-tts</code>)</td><td>—</td><td>${B.quota_tts} voice clips / day</td></tr>
      <tr><td>Interactive Language Tutor (Beginner to Advanced)</td><td>—</td><td>Included</td></tr>
      <tr><td>Activation &amp; Device Coverage</td><td>Zero account needed</td><td><code>EV-XXXX-XXXX-XXXX-XXXX</code> Key (3 devices)</td></tr>
    </tbody>
  </table>
</div>

<h2>How EV Pro Key activation works</h2>
<ol class="steps">
  <li>Choose <strong>Get Monthly</strong> (₹149 / $2.99) or <strong>Get Yearly</strong> (₹999 / $19.99) above.</li>
  <li>Complete checkout via Razorpay (international cards, UPI, domestic cards, and net banking supported).</li>
  <li>Copy your <code>EV-XXXX-XXXX-XXXX-XXXX</code> Pro Key into <b>Settings &rarr; AI &amp; App</b> on up to 3 Web, Android, or Windows devices.</li>
</ol>

<div class="callout">
  <strong>Zero user-exposed API keys &middot; Local-first storage:</strong> Pro requests route through our encrypted server-side Multi-Cloud proxy. Monthly and yearly passes do not surprise-renew unless explicitly stated at checkout. See our <a href="/refund.html">Refund Policy</a>.
</div>`
});

// 6. FAQ PAGE
writePage('faq.html', {
  title: 'FAQ – Offline Core, Multi-Cloud AI, Platforms & EV Pro Keys | EarthVasi',
  desc: 'Frequently asked questions about EarthVasi v4.24.0: 100% offline Free tier, WebGPU Qwen2.5, Windows Ollama, Multi-Cloud routing, Custom Characters, and EV Pro Keys.',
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
<p class="lead">Everything you need to know about EarthVasi v4.24.0 across Web/PWA, Android, and Windows PC.</p>

<div class="search-bar">
  <input type="search" class="input" data-faq-search placeholder="Search questions (e.g., offline, Qwen, Pro Key, Android, Ollama)..." aria-label="Search FAQs">
  <button type="button" class="btn btn-secondary btn-sm" data-faq-toggle-all>Expand all</button>
</div>

${faqAccordions(FAQS)}

<p style="margin-top:24px">Still have a question? Email <a href="mailto:${esc(B.email)}">${esc(B.email)}</a> or visit our <a href="/contact.html">Contact page</a>.</p>`
});

// 7. ABOUT PAGE
writePage('about.html', {
  title: 'About EarthVasi v4.24.0 – Architecture, Platforms & Maker Facts',
  desc: 'Verified product facts for EarthVasi v4.24.0: Zero-Owner-API Local Core + Multi-Cloud AI Proxy across Web/PWA, Android, and Windows PC.',
  crumbs: [['About', '/about.html']],
  prio: '0.8',
  ld: [ORG_LD, APP_LD],
  body: `
<div class="crumbs"><a href="/">Home</a> &rsaquo; About</div>
<h1>About EarthVasi</h1>
<div class="card about-brand">
  <img src="/logo.png" alt="Official EarthVasi logo" width="80" height="80">
  <div>
    <h2 style="margin:0 0 6px;font-size:1.35rem">${esc(B.brand)} v${esc(B.version || '4.24.0')}</h2>
    <p style="margin:0">Interactive animated AI companion for Web/PWA, Android, and Windows PC—built on a Zero-Owner-API Local Core + Server-Side Multi-Cloud AI Proxy by ${esc(B.owner)} in India.</p>
  </div>
</div>

<h2>Key facts at a glance</h2>
<div class="tw">
  <table>
    <tr><th>Product</th><td>Living anime AI companion across Web/PWA, Android floating overlay, and Windows PC desktop pet (<code>anime-ai-pc</code>).</td></tr>
    <tr><th>Companions</th><td>34 built-in characters (Web/Android), 27 desktop pets (Windows PC), plus Custom Character Importer saved in IndexedDB.</td></tr>
    <tr><th>Offline Free Core</th><td>100% offline with 0 Cloud APIs: Companion Studio (Soundscapes, Breathing, Habits, Quick Kharcha, Sky Themes, Decor, Tic-Tac-Toe), Focus HUD, My Files search, plus optional Qwen2.5-0.5B WebGPU / Windows Ollama + Whisper.</td></tr>
    <tr><th>Multi-Cloud Pro</th><td>Server-side routing across Google Gemini, OpenAI GPT, and Anthropic Claude, Vision/PDF Q&amp;A, Live Web Search citations, Language Tutor, and Neural Voice.</td></tr>
    <tr><th>Pricing</th><td>Free: ₹0 / $0 forever. Premium: ₹${B.price_premium_monthly_inr}/mo ($${B.price_premium_monthly_usd}) or ₹${B.price_premium_yearly_inr}/yr ($${B.price_premium_yearly_usd}) via <code>EV-XXXX</code> Pro Key (up to 3 devices).</td></tr>
    <tr><th>Languages</th><td>12 UI languages (including Arabic RTL), 16 Speech-to-Text locales, and Hinglish understanding.</td></tr>
    <tr><th>Creator &amp; Support</th><td>${esc(B.owner)} (${esc(B.city)}, ${esc(B.country)}) &middot; <a href="mailto:${esc(B.email)}">${esc(B.email)}</a></td></tr>
    <tr><th>Updated</th><td>${esc(B.updated)}</td></tr>
  </table>
</div>

<h2>Clear boundaries</h2>
<ul>
  <li>EarthVasi is a personal productivity and wellness aid, not a substitute for professional medical, legal, or financial advice.</li>
  <li>Message drafts are always reviewed and sent manually by you—never dispatched silently.</li>
  <li>Zero user-exposed API keys: notes, habits, expenses, and files remain stored locally on your device.</li>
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
<h2>1. What stays on your device (Zero-Owner-API Local Core)</h2>
<p>Your conversations, memory, notes, Quick Kharcha expense logs, habits, room decor, reminders, routines, custom uploaded characters (IndexedDB), indexed files (My Files), and settings are stored <b>exclusively on your browser, phone, or PC</b>. The app does not ask for or store user API keys. You can erase all local data anytime by clearing app/browser data or uninstalling.</p>
<h2>2. Premium Multi-Cloud AI Proxy</h2>
<p>The Free plan runs locally on your device with 0 Cloud APIs and sends no chat content anywhere. With Premium (activated via an <code>EV-XXXX</code> Pro Key), your prompt—and, when you attach images/PDFs or invoke screen features, the attached content or active screen context—is transmitted over HTTPS to our server proxy and routed to supported providers (Google Gemini, OpenAI GPT, or Anthropic Claude) to produce your response. Our server enforces daily fair-use quotas without retaining your message, files, or screen content. Natural neural voices use <code>gemini-3.8-flash-lite-tts</code> or system TTS providers.</p>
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
<img class="cta-logo" src="/logo.png" alt="EarthVasi logo" width="64" height="64" style="margin:0 0 12px">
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
const llmsTxt = `# ${B.brand} v${B.version || '4.24.0'}

> ${B.brand} is an interactive animated anime AI companion across Web/PWA, Android, and Windows PC (anime-ai-pc), built by ${B.owner}. Free ($0 / ₹0 forever) requires 0 Cloud APIs and runs 100% locally: 34 Web/Android + 27 PC companions, Custom Character Importer (IndexedDB), Companion Studio (Web Audio Soundscapes, 4-4-6 Breathing, Habits & Hydration, Quick Kharcha Expense Tracker, 5 Sky Themes, 8 Room Decor items, Tic-Tac-Toe), Focus HUD, My Files search, 12 UI languages (including Arabic RTL & Hinglish), 16 STT locales, plus optional Qwen2.5-0.5B WebGPU/WASM and Windows Whisper + Ollama (gemma2:2b). Optional Premium (₹${B.price_premium_monthly_inr}/month or ₹${B.price_premium_yearly_inr}/year; $${B.price_premium_monthly_usd}/month or $${B.price_premium_yearly_usd}/year via EV-XXXX Pro Key) unlocks server-side Multi-Cloud AI routing (Google Gemini, OpenAI GPT, Anthropic Claude), Vision/PDF Q&A, Live Web Search citations, Language Tutor, and Neural Voice across up to 3 devices (${B.quota_chat} chats, ${B.quota_agent} agent/vision calls, ${B.quota_news} live news searches, ${B.quota_tts} neural TTS clips daily).

## Core Pages
- [Home](${DOMAIN}/): Unified v4.24.0 ecosystem, Companion Studio, Multi-Cloud AI showcase, and interactive stage
- [Features](${DOMAIN}/features.html): Full breakdown of Web/PWA, Android, Windows PC, Companion Studio, 12 languages, and Pro AI
- [Characters](${DOMAIN}/characters.html): 34 Web/Android + 27 PC companions and Custom Character Photo Pack Importer
- [Pricing](${DOMAIN}/pricing.html): ₹0 Offline Free vs ₹149/mo ($2.99) or ₹999/yr ($19.99) EV Pro Key comparison
- [Download](${DOMAIN}/download.html): Web App / PWA launch, Windows PC (anime-ai-pc), and Android APK setup
- [FAQ](${DOMAIN}/faq.html): Answers on 0-API Free core, WebGPU Qwen2.5, Ollama, Multi-Cloud routing, and privacy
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
    description: 'Interactive anime AI companion for Web/PWA, Android, and Windows PC — 100% offline free core + Multi-Cloud AI Pro.',
    start_url: '/',
    display: 'browser',
    background_color: '#f8fafc',
    theme_color: '#0f766e',
    icons: [
      { src: '/logo.png', sizes: '200x200', type: 'image/png', purpose: 'any' },
      { src: '/apple-touch-icon.png', sizes: '200x200', type: 'image/png', purpose: 'maskable' }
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
/favicon.ico /logo.png 301
/favicon.svg /logo.png 301
`;
fs.writeFileSync(path.join(OUT, '_redirects'), redirectsTxt, 'utf-8');

console.log(`Built ${SITEMAP_URLS.length} indexable pages + 404 + SEO artifacts into ./website`);
