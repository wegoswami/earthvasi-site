# EarthVasi website: users laane ka plan (SEO)

Sach: koi bhi website ko "pakka rank 1" nahi karwa sakta. Google naye sites ko 2 se 6 mahine mein bharosa deta hai. Ye website technical SEO ke liye taiyaar hai; baaki kaam aapko niyamit karna hai.

## Website mein jo ho chuka hai
- Har page ka alag title, description, canonical, Open Graph aur Twitter card.
- Structured data (JSON-LD): Organization, WebSite, SoftwareApplication, FAQPage, Article, BreadcrumbList.
- sitemap.xml, robots.txt, hreflang (English + Hindi), 404 page, favicon, manifest.
- Hindi page (hi.html) aur 4 guides (hindi voice assistant, offline AI, PC voice control, desktop pet).
- Tez loading: bina bahari font/script ke, chhota CSS, images cache.
- Mobile par theek chalta hai, dark mode bhi.

## Launch ke din (zaroori)
1. **Google Search Console** (search.google.com/search-console): `www.earthvasi.com` add karo. Verification ka meta code `business.json` mein `google_site_verification` mein daalo, `python3 build.py` chalao, dobara upload karo, phir Verify dabao.
2. Search Console mein **Sitemaps** mein `https://www.earthvasi.com/sitemap.xml` submit karo.
3. **Bing Webmaster Tools** par bhi yahi karo (sitemap import ho jata hai).
4. Cloudflare → Web Analytics se free, cookie-rahit analytics lo. Token `cf_beacon_token` mein daalo.
5. Download page par asli APK/EXE ke link lagao: `business.json` mein `android_url` aur `windows_url` (https:// se shuru).
6. Apni service ka naam ek baar Google par search karke dekho (site:earthvasi.com) 1 se 2 hafte baad.

## Roz/haftawar (ye asli kaam hai)
- Har hafte 1 naya guide likho. Sawal wahi jo log search karte hain: "hindi voice assistant pc", "offline assistant android", "reels auto scroll", vagairah. Har guide mein sach likho, copy mat karo.
- YouTube par 1 se 2 minute ka demo daalo, description mein website ka link do. Video Google mein bhi dikhte hain.
- Apna GitHub README aur profile mein website link lagao.
- Product Hunt, Indian tech communities, Reddit (r/IndiaTech, r/androidapps), LinkedIn, X par honestly share karo (spam nahi).
- Alag app stores (PhonePe Appstore, Play Store) par listing jab ho jaye, website ka link wahan dena.
- Users se reviews/feedback maango aur asli testimonials hi daalo.

## Kya na karo
- Nakli reviews, backlinks kharidna, keyword stuffing: Google isse site gira deta hai.
- Ghalat daave (jaise "number 1" ya "100% accurate").

---

# AI (ChatGPT, Gemini, Perplexity, Claude) mein dikhne ke liye (GEO)

Sach: AI assistants apne jawab mein jin sites ka naam lete hain, unhe koi seedha "rank" nahi karwa sakta. Ye usually web search se aur AI companies ke apne data se aata hai. Aap sirf apni site ko samajhne layak, bharose layak aur doosri jagah mention hone layak bana sakte ho.

## Website mein ho chuka
- `about.html`: sab zaroori facts ek table mein (kya hai, platform, bhasha, price, privacy, maker). AI ko seedha quote karne layak.
- `llms.txt`: site ka chhota summary aur key links. Sab AI companies ise use karti hain ye pakka nahi, par rakhne mein nuksan nahi.
- `robots.txt`: GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended vagairah ko allow kiya hai.
- FAQ, guides aur structured data: seedhe sawal-jawab format mein.
- Organization schema mein GitHub ka `sameAs` link.

## Ek zaroori jaanch (Cloudflare)
Cloudflare par kai naye domains par AI crawlers ko block karne ka option default mein on rehta hai. Dashboard mein jao: `earthvasi.com` → **Security → Bots** (ya "AI Crawl Control") aur dekho ki AI bots allowed hain. Block hone par AI aapki site padh hi nahi payega.

## Aapko ye karna hai
1. **Doosri sites par mention:** AI jawab banate waqt jis cheez ka naam bahut jagah milta hai, usi par bharosa karta hai. Isliye GitHub README, YouTube demo, LinkedIn post, Product Hunt, Reddit, Medium/Dev.to par apne app ke bare mein sach likho aur website ka link do.
2. **Ek hi naam, ek hi tareeka:** har jagah "EarthVasi" aur wahi ek line ka description use karo.
3. **Asli sawal-jawab likho:** log AI se jo poochte hain ("best Hindi voice assistant for PC?") unka seedha, sachcha jawab guides mein do.
4. **Taaza rakho:** `business.json` mein `updated` date badlo aur `python3 build.py` chalao jab bhi price ya feature badle.
5. **Check karo:** 1 se 2 mahine baad ChatGPT, Gemini aur Perplexity mein "EarthVasi kya hai" aur "Hindi voice assistant for PC" poochkar dekho. Jo galat likha mile, uske hisaab se about page sudharo.

## Blog (naya)
- Har post ek alag file: `posts/<slug>.md` (front matter: title, description, slug, keywords, date, category, tldr, faq).
- URL apne aap banta hai: `/blog/<slug>/`. Naya post = nayi .md file + `python3 build.py && python3 og.py`.
- Har post me: Quick answer box, People-also-ask FAQ (FAQPage schema), Article + Breadcrumb schema, related posts, sitemap, llms.txt, RSS (`/feed.xml`).
- Purane `/guides/*` links 301 se `/blog/*` par jate hain (`_redirects`).
- Keywords title, H1, headings aur body me natural tareeke se rakho; keyword stuffing mat karo. Ranking ki guarantee koi nahi deta.
- Naye post ka idea: jo log Google/AI se puchte hain (kaise, kya, kitna), har hafte 1-2 post, sirf sachi baatein.
