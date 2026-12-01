# Earthvasi – Setup Guide (Hinglish)

## A. Domain + Website (earthvasi.com)
1. Domain ke DNS ko Cloudflare par le aao (free): dash.cloudflare.com → Add a site → `earthvasi.com` → Free plan. Wo 2 nameserver dega; jahan se domain kharida wahan (registrar) ke settings me nameserver wahi daal do. 10 min se 24 ghante lag sakte hain.
2. `Earthvasi-website.zip` kholo → **website/** folder.
3. Cloudflare → Workers & Pages → Create → **Pages** → *Upload assets* → project naam `earthvasi-site` → website/ ke andar ki saari files drag karo → Deploy.
4. Pages project → Custom domains → add `www.earthvasi.com` (aur `earthvasi.com`; Cloudflare apne aap DNS record bana dega).
5. 1–2 minute me `https://www.earthvasi.com` par site. Admin page website par nahi hota; wo sirf `https://api.earthvasi.com/admin` par hota hai.
6. Details badalni ho to `business.json` edit karke `python3 build.py` chalao (ya mujhe bolo), phir folder dobara upload karo.

## B. Server (Cloudflare, free)
1. dash.cloudflare.com → account banao.
2. Workers & Pages → **D1** → Create database `earthvasi`. Console me `schema.sql` ka text paste karke Run karo (naye tables ke liye purane database me bhi dobara Run karna safe hai).
3. Workers & Pages → Create → Worker → naam `earthvasi-api` → Deploy → Edit code → `worker.js` ka poora text paste → Deploy.
4. Worker → Settings → Bindings → D1 → variable name **DB** → apna database chuno.
5. Settings → Variables and Secrets:
   - Text: `PUBLIC_URL` = `https://api.earthvasi.com`, `INTL_ENABLED` = `0`, `MAX_DEVICES` = `3`, saare `PRICE_*` aur `QUOTA_*` aur `COST_*` `USD_INR` (`wrangler.toml` jaise).
   - Secrets: `ADMIN_TOKEN` (lamba random password), `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, aur **`GEMINI_API_KEY`** (Premium AI ke liye aapki key; sirf yahin, app me kabhi nahi). Google AI Studio me is key par monthly budget/limit zaroor lagao.
   - **Razorpay secret kisi ko mat bhejo (mujhe bhi nahi).** Pehle **Test mode** keys.
6. Worker → Settings → Domains & Routes → Add → **Custom domain** → `api.earthvasi.com` (domain Cloudflare par ho tabhi chalega).
7. Browser me `https://api.earthvasi.com` kholo → `{"ok":true,...}` dikhna chahiye.

## C. Razorpay
1. Dashboard → Settings → API Keys → *Test* keys banao → B5 me daalo.
2. Settings → Webhooks → Add: URL `https://api.earthvasi.com/v1/razorpay-webhook`, event **payment_link.paid**, secret = `RAZORPAY_WEBHOOK_SECRET` jo aapne daala.
3. Live jaane ke liye: KYC complete, website pages live, International Payments request, phir Live keys se 3 secrets badlo.

## D. Apps ko server se jodo
1. PC aur Mobile me `LICENSE_API = "https://api.earthvasi.com"` pehle se bhara hua hai (kuch karna nahi).
3. Dono zip GitHub par upload → Actions build → naya release.
4. Launch ke din dono jagah `PRO_ENFORCED = true`.

## E. Admin page se kya hota hai
- **Dashboard:** kitne user, paid/free, active, revenue, country, version, kaun si feature use hui.
- **Plans + Premium AI:** kaun sa plan kitne active, 30 din ki AI calls aur andaaza kharcha (COST_* se).
- **Licences:** kisi ko bhi free/koi bhi plan do (days aap tay karo, user id doge to app khud activate kar legi), revoke/restore, +30 days.
- **Security:** `SECURITY-HINDI.md` zaroor padho (Cloudflare Access, 2FA, secrets).
- **Users:** kisi bhi user ko dhundo, block/unblock, note, seedha message.
- **Queries:** users app me 'feedback: ...' ya 'bug: ...' likhte hain, aap yahan status + jawab dete ho, user ko app me dikhta hai.
- **Announce / Settings:** sab ko ya sirf Free/Premium ko message; `managed_ai_enabled=0` se Premium AI turant band; `min_version` se update ki yaad.
- **Audit:** aapne jo bhi kiya uska record.
- **CSV download:** installs, licences, payments, usage — sab data ek click me.
- **Licences:** key/email se dhundo, free key do (dost/tester), key revoke/restore.
- **Setup:** 11-step checklist (tick ho jata hai).
- **Links:** releases, build status, Razorpay, Cloudflare.
Pehli baar server URL (`https://api.earthvasi.com`) + ADMIN_TOKEN daalo → Connect.

## F. Test
App me bolo "plans" phir "buy premium monthly"  → Razorpay test card se pay → key aaye → Admin → Licences me dikhe.
