(function () {
  // 1. Toast helper
  let toastEl = null;
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  // 2. Mobile navigation drawer
  const navToggle = document.querySelector('[data-nav-toggle]');
  const mobileDrawer = document.querySelector('[data-mobile-drawer]');
  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // 3. Theme switcher (in footer / toolbar)
  const themeButtons = document.querySelectorAll('[data-theme-set]');
  function applyTheme(mode) {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    if (mode === 'light' || mode === 'dark') {
      root.classList.add(mode);
      localStorage.setItem('ev_theme', mode);
    } else {
      localStorage.removeItem('ev_theme');
    }
    themeButtons.forEach((btn) => {
      const active = btn.getAttribute('data-theme-set') === (mode || 'system');
      btn.setAttribute('aria-pressed', String(active));
    });
  }
  const savedTheme = localStorage.getItem('ev_theme') || 'system';
  themeButtons.forEach((btn) => {
    const active = btn.getAttribute('data-theme-set') === savedTheme;
    btn.setAttribute('aria-pressed', String(active));
    btn.addEventListener('click', () => applyTheme(btn.getAttribute('data-theme-set')));
  });

  // 4. Copy-to-clipboard buttons for voice commands & links
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const text = btn.getAttribute('data-copy');
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied: ' + (text.length > 42 ? text.slice(0, 42) + '…' : text));
    } catch {
      showToast('Press Ctrl+C to copy');
    }
  });

  // 5. Interactive Hero Companion Stage & Command Explorer
  const stageCmd = document.querySelector('[data-stage-cmd]');
  const stageReply = document.querySelector('[data-stage-reply]');
  const stageImgs = document.querySelectorAll('[data-stage-char]');
  const moodButtons = document.querySelectorAll('[data-mood-toggle]');

  moodButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mood = btn.getAttribute('data-mood-toggle');
      moodButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      stageImgs.forEach((img) => {
        const charId = img.getAttribute('data-stage-char');
        img.src = `/img/${charId}-${mood}.svg`;
      });
    });
  });

  // Command category tabs
  const cmdTabs = document.querySelectorAll('[data-cmd-tab]');
  const cmdCards = document.querySelectorAll('[data-cmd-cat]');
  if (cmdTabs.length && cmdCards.length) {
    cmdTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const cat = tab.getAttribute('data-cmd-tab');
        cmdTabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
        cmdCards.forEach((card) => {
          const match = cat === 'all' || card.getAttribute('data-cmd-cat') === cat;
          card.classList.toggle('hidden', !match);
        });
      });
    });
  }

  // Clicking a command card previews it on the companion stage
  document.querySelectorAll('[data-preview-cmd]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-copy]')) return;
      const phrase = card.getAttribute('data-preview-cmd');
      const reply = card.getAttribute('data-preview-reply');
      if (stageCmd && stageReply && phrase && reply) {
        stageCmd.textContent = `"${phrase}"`;
        stageReply.textContent = reply;
        showToast('Preview updated on stage');
      }
    });
  });

  // 6. Pricing currency & billing switcher (USD global + INR)
  const billingBtns = document.querySelectorAll('[data-billing]');
  const currencyBtns = document.querySelectorAll('[data-currency]');
  const priceDisplay = document.querySelector('[data-price-premium]');
  const priceUnit = document.querySelector('[data-price-unit]');
  const priceNote = document.querySelector('[data-price-note]');
  const buyMonthly = document.querySelector('[data-buy-monthly]');
  const buyYearly = document.querySelector('[data-buy-yearly]');

  let curBilling = 'monthly';
  let curCurrency = 'usd';

  const PRICING = {
    usd: {
      monthly: { val: '$2.99', unit: '/ month', note: 'Activated via EV-XXXX Pro Key · Or $19.99 / year (save 44%)' },
      yearly: { val: '$19.99', unit: '/ year', note: 'Save 44% vs monthly · Multi-Cloud AI across up to 3 devices' }
    },
    inr: {
      monthly: { val: '₹149', unit: '/ month', note: 'UPI, cards & net banking · Or ₹999 / year (save 44%)' },
      yearly: { val: '₹999', unit: '/ year', note: 'Save 44% vs monthly · Multi-Cloud AI across up to 3 devices' }
    }
  };

  function updatePricing() {
    if (!priceDisplay) return;
    const data = PRICING[curCurrency][curBilling];
    priceDisplay.textContent = data.val;
    if (priceUnit) priceUnit.textContent = data.unit;
    if (priceNote) priceNote.textContent = data.note;
    if (buyMonthly && buyYearly) {
      buyMonthly.classList.toggle('btn-primary', curBilling === 'monthly');
      buyMonthly.classList.toggle('btn-secondary', curBilling !== 'monthly');
      buyYearly.classList.toggle('btn-primary', curBilling === 'yearly');
      buyYearly.classList.toggle('btn-secondary', curBilling !== 'yearly');
    }
  }

  billingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      curBilling = btn.getAttribute('data-billing');
      billingBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updatePricing();
    });
  });

  currencyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      curCurrency = btn.getAttribute('data-currency');
      currencyBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updatePricing();
    });
  });

  // 7. Download platform tab switcher (Web/PWA, Windows, Android)
  const osTabs = document.querySelectorAll('[data-os-tab]');
  const osPanels = document.querySelectorAll('[data-os-panel]');
  if (osTabs.length && osPanels.length) {
    function selectOs(os) {
      const hasTab = Array.from(osTabs).some((t) => t.getAttribute('data-os-tab') === os);
      if (!hasTab) return;
      osTabs.forEach((t) => t.setAttribute('aria-pressed', String(t.getAttribute('data-os-tab') === os)));
      osPanels.forEach((p) => p.classList.toggle('hidden', p.getAttribute('data-os-panel') !== os));
    }
    osTabs.forEach((tab) => {
      tab.addEventListener('click', () => selectOs(tab.getAttribute('data-os-tab')));
    });
    const hash = window.location.hash.replace('#', '');
    if (hash === 'web' || hash === 'windows' || hash === 'android') {
      selectOs(hash);
    } else if (/Android/i.test(navigator.userAgent)) {
      selectOs('android');
    }
  }

  // 8. Blog instant search + category filter
  const blogSearch = document.querySelector('[data-blog-search]');
  const blogCatBtns = document.querySelectorAll('[data-blog-cat]');
  const blogCards = document.querySelectorAll('[data-post-card]');
  const blogEmpty = document.querySelector('[data-blog-empty]');

  if (blogCards.length) {
    let activeCat = 'all';
    function filterPosts() {
      const q = (blogSearch ? blogSearch.value : '').trim().toLowerCase();
      let shown = 0;
      blogCards.forEach((card) => {
        const cat = card.getAttribute('data-post-cat') || '';
        const text = card.textContent.toLowerCase();
        const catMatch = activeCat === 'all' || cat === activeCat;
        const textMatch = !q || text.includes(q);
        const visible = catMatch && textMatch;
        card.classList.toggle('hidden', !visible);
        if (visible) shown++;
      });
      if (blogEmpty) blogEmpty.classList.toggle('hidden', shown > 0);
    }
    if (blogSearch) blogSearch.addEventListener('input', filterPosts);
    blogCatBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.getAttribute('data-blog-cat');
        blogCatBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        filterPosts();
      });
    });
  }

  // 9. FAQ instant search & expand/collapse all
  const faqSearch = document.querySelector('[data-faq-search]');
  const faqItems = document.querySelectorAll('[data-faq-item]');
  const faqToggleAll = document.querySelector('[data-faq-toggle-all]');
  if (faqItems.length) {
    if (faqSearch) {
      faqSearch.addEventListener('input', () => {
        const q = faqSearch.value.trim().toLowerCase();
        faqItems.forEach((item) => {
          const match = !q || item.textContent.toLowerCase().includes(q);
          item.classList.toggle('hidden', !match);
          if (q && match) item.open = true;
        });
      });
    }
    if (faqToggleAll) {
      let expanded = false;
      faqToggleAll.addEventListener('click', () => {
        expanded = !expanded;
        faqItems.forEach((item) => {
          if (!item.classList.contains('hidden')) item.open = expanded;
        });
        faqToggleAll.textContent = expanded ? 'Collapse all' : 'Expand all';
      });
    }
  }

  // 10. Reading progress bar on articles
  const progressBar = document.querySelector('.read-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + '%';
    }, { passive: true });
  }

  // 11. Contact form mailto builder with validation
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = contactForm.querySelector('[name="email"]').value.trim();
      const topic = contactForm.querySelector('[name="topic"]').value;
      const message = contactForm.querySelector('[name="message"]').value.trim();
      const status = contactForm.querySelector('[data-form-status]');
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
        status.textContent = 'Please enter a valid email address.';
        status.style.color = 'var(--accent-2)';
        return;
      }
      if (message.length < 10) {
        status.textContent = 'Please include a brief description (at least 10 characters).';
        status.style.color = 'var(--accent-2)';
        return;
      }
      const subject = encodeURIComponent(`[EarthVasi Support] ${topic}`);
      const body = encodeURIComponent(`From: ${email}\nTopic: ${topic}\n\n${message}`);
      status.textContent = 'Opening your email app with a pre-filled support message.';
      status.style.color = 'var(--accent)';
      window.location.href = `mailto:support@earthvasi.com?subject=${subject}&body=${body}`;
    });
  }
})();
