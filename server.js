import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const WEBSITE_DIR = path.join(__dirname, 'website');

app.disable('x-powered-by');

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Redirect legacy Hindi & Hinglish URLs cleanly (301)
const LEGACY_REDIRECTS = {
  '/hi.html': '/',
  '/hi': '/',
  '/blog/ai-tutor-for-students-hindi': '/blog/ai-tutor-for-students/',
  '/blog/ai-tutor-for-students-hindi/': '/blog/ai-tutor-for-students/',
  '/blog/hindi-voice-assistant-for-pc': '/blog/voice-assistant-for-windows-pc/',
  '/blog/hindi-voice-assistant-for-pc/': '/blog/voice-assistant-for-windows-pc/',
  '/blog/hinglish-voice-commands-list': '/blog/voice-commands-list/',
  '/blog/hinglish-voice-commands-list/': '/blog/voice-commands-list/',
  '/blog/set-reminders-by-voice-in-hindi': '/blog/set-reminders-by-voice-offline/',
  '/blog/set-reminders-by-voice-in-hindi/': '/blog/set-reminders-by-voice-offline/',
  '/guides': '/blog/',
  '/guides/': '/blog/',
  '/guides/set-reminders-by-voice-in-hindi.html': '/blog/set-reminders-by-voice-offline/',
  '/guides/hinglish-voice-commands-list.html': '/blog/voice-commands-list/',
  '/guides/hindi-voice-assistant-for-pc.html': '/blog/voice-assistant-for-windows-pc/',
  '/guides/ai-tutor-for-students-hindi.html': '/blog/ai-tutor-for-students/',
  '/og.png': '/og.jpg',
  '/favicon.ico': '/logo.png',
  '/favicon.svg': '/logo.png'
};

app.use((req, res, next) => {
  const target = LEGACY_REDIRECTS[req.path];
  if (target) {
    return res.redirect(301, target);
  }
  next();
});

app.get('/guides/:slug.html', (req, res) => {
  res.redirect(301, `/blog/${req.params.slug}/`);
});

app.get(['/llms.txt', '/llms-full.txt'], (req, res) => {
  const fname = req.path.slice(1);
  res.type('text/plain; charset=utf-8');
  res.sendFile(path.join(WEBSITE_DIR, fname));
});

// Serve character SVGs directly from website/img at /img/*
app.use('/img', express.static(path.join(WEBSITE_DIR, 'img'), {
  maxAge: '1y',
  immutable: true
}));

app.use('/assets', express.static(path.join(WEBSITE_DIR, 'assets'), {
  maxAge: '7d'
}));

app.use(express.static(WEBSITE_DIR));

app.use((_req, res) => {
  res.status(404).sendFile(path.join(WEBSITE_DIR, '404.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
