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
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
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

  // 3. Theme switcher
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

  // 4. Copy-to-clipboard buttons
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
  let globalMood = 'happy';

  moodButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mood = btn.getAttribute('data-mood-toggle') || 'happy';
      globalMood = mood;
      moodButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-mood-toggle') === mood)));
      stageImgs.forEach((img) => {
        const charId = img.getAttribute('data-stage-char');
        img.src = `/img/${charId}-${mood}.svg`;
      });
      if (spotImg && currentSpotChar) {
        spotImg.src = `/img/${currentSpotChar.id}-${mood}.svg`;
      }
    });
  });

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

  // 6. Self-Introducing Character Spotlight & Carousel Slider
  const CHARACTER_INTROS = [
    {
      id: 'sakura',
      name: 'Sakura',
      role: 'Energetic Organizer',
      platforms: 'Web/PWA · Android · Windows PC',
      pitch: 1.15,
      quote: "Hi! I'm Sakura — I keep your Focus HUD sprints sharp, play offline rain soundscapes, celebrate your habit streaks, and brief you on today's tasks in seconds."
    },
    {
      id: 'aarav',
      name: 'Aarav',
      role: 'Focused Tech Lead',
      platforms: 'Windows Taskbar · Local Ollama · Whisper STT',
      pitch: 0.94,
      quote: "Hey, I'm Aarav. I walk across your Windows taskbar, remember what you were working on in your activity journal, and run local Ollama + Whisper without touching the cloud."
    },
    {
      id: 'mochi',
      name: 'Mochi',
      role: 'Floating Pocket Mascot',
      platforms: 'Android Overlay · Always On Top · Cache Booster',
      pitch: 1.24,
      quote: "I'm Mochi! I float lightly above your Android apps, auto-scroll short videos hands-free, alert you on important reminders, and boost your device memory in one tap."
    },
    {
      id: 'luna',
      name: 'Luna',
      role: 'Study & Language Coach',
      platforms: '12 UI Languages · Vision PDF Q&A · Tutor',
      pitch: 1.05,
      quote: "Hello, I'm Luna. Drag a PDF or screenshot onto my stage, practice English, Spanish, Arabic, or Hinglish dialogue with me, or unwind with my 4-4-6 breathing orb."
    },
    {
      id: 'ember',
      name: 'Ember',
      role: 'Voice & Speed Assistant',
      platforms: '16 STT Locales · Quick Kharcha · Hands-Free',
      pitch: 1.08,
      quote: "I'm Ember! Tell me 'kharcha 200 chai' or launch any PC app by voice—zero typing needed, instant undo, and 100% offline local storage on your device."
    },
    {
      id: 'meera',
      name: 'Meera',
      role: 'Wellness & Habit Partner',
      platforms: 'Hydration · Mood Diary · 5 Sky Themes',
      pitch: 1.02,
      quote: "Hi there, I'm Meera. I track your 8 glasses of water, reward daily streaks with Coins for custom room decor and sky themes, and keep every journal note private."
    }
  ];

  const spotRoot = document.querySelector('[data-char-spotlight]');
  const spotImg = document.querySelector('[data-spot-img]');
  const spotVisual = document.querySelector('[data-spot-visual]');
  const spotName = document.querySelector('[data-spot-name]');
  const spotMeta = document.querySelector('[data-spot-meta]');
  const spotQuote = document.querySelector('[data-spot-quote]');
  const spotCounter = document.querySelector('[data-spot-counter]');
  const spotSpeakBtn = document.querySelector('[data-char-speak]');
  const spotPrevBtn = document.querySelector('[data-char-prev]');
  const spotNextBtn = document.querySelector('[data-char-next]');
  const spotThumbs = document.querySelectorAll('[data-char-thumb]');

  let currentSpotIdx = 0;
  let currentSpotChar = CHARACTER_INTROS[0];

  function renderSpotCharacter(idx) {
    if (!spotRoot) return;
    currentSpotIdx = (idx + CHARACTER_INTROS.length) % CHARACTER_INTROS.length;
    currentSpotChar = CHARACTER_INTROS[currentSpotIdx];
    if (spotImg) {
      spotImg.src = `/img/${currentSpotChar.id}-${globalMood}.svg`;
      spotImg.alt = `${currentSpotChar.name} AI companion portrait`;
    }
    if (spotName) spotName.textContent = currentSpotChar.name;
    if (spotMeta) spotMeta.textContent = `${currentSpotChar.role} · ${currentSpotChar.platforms}`;
    if (spotQuote) spotQuote.textContent = `"${currentSpotChar.quote}"`;
    if (spotCounter) spotCounter.textContent = `${currentSpotIdx + 1} / ${CHARACTER_INTROS.length}`;
    spotThumbs.forEach((t, i) => {
      t.setAttribute('aria-pressed', String(i === currentSpotIdx));
    });
  }

  function speakCurrentCharacter() {
    if (!currentSpotChar) return;
    if (!('speechSynthesis' in window)) {
      showToast(`${currentSpotChar.name}: "${currentSpotChar.quote.slice(0, 64)}…"`);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(currentSpotChar.quote);
      utter.pitch = currentSpotChar.pitch;
      utter.rate = 1.02;
      if (spotVisual) spotVisual.classList.add('is-speaking');
      if (spotSpeakBtn) spotSpeakBtn.textContent = 'Speaking…';
      utter.onend = () => {
        if (spotVisual) spotVisual.classList.remove('is-speaking');
        if (spotSpeakBtn) spotSpeakBtn.textContent = 'Hear Voice Intro';
      };
      utter.onerror = () => {
        if (spotVisual) spotVisual.classList.remove('is-speaking');
        if (spotSpeakBtn) spotSpeakBtn.textContent = 'Hear Voice Intro';
      };
      window.speechSynthesis.speak(utter);
    } catch {
      showToast(`Audio unavailable — read ${currentSpotChar.name}'s intro above`);
    }
  }

  if (spotRoot) {
    renderSpotCharacter(0);
    if (spotPrevBtn) spotPrevBtn.addEventListener('click', () => renderSpotCharacter(currentSpotIdx - 1));
    if (spotNextBtn) spotNextBtn.addEventListener('click', () => renderSpotCharacter(currentSpotIdx + 1));
    if (spotSpeakBtn) spotSpeakBtn.addEventListener('click', speakCurrentCharacter);
    spotThumbs.forEach((btn, i) => {
      btn.addEventListener('click', () => renderSpotCharacter(i));
    });
  }

  // Also support per-card "Hear Intro" buttons on Characters page
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-speak-char]');
    if (!btn) return;
    const id = btn.getAttribute('data-speak-char');
    const c = CHARACTER_INTROS.find((item) => item.id === id);
    if (!c) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(c.quote);
      utter.pitch = c.pitch;
      window.speechSynthesis.speak(utter);
    }
    showToast(`${c.name}: "${c.quote.slice(0, 56)}…"`);
  });

  // 7. Interactive Ecosystem Feature Slider
  const ecoTrack = document.querySelector('[data-eco-track]');
  const ecoDots = document.querySelectorAll('[data-eco-dot]');
  const ecoPrev = document.querySelector('[data-eco-prev]');
  const ecoNext = document.querySelector('[data-eco-next]');
  let ecoIndex = 0;

  function setEcoSlide(idx) {
    if (!ecoTrack || !ecoDots.length) return;
    const total = ecoDots.length;
    ecoIndex = (idx + total) % total;
    ecoTrack.style.transform = `translateX(-${ecoIndex * 100}%)`;
    ecoDots.forEach((d, i) => d.setAttribute('aria-pressed', String(i === ecoIndex)));
  }

  if (ecoTrack) {
    ecoDots.forEach((dot, i) => dot.addEventListener('click', () => setEcoSlide(i)));
    if (ecoPrev) ecoPrev.addEventListener('click', () => setEcoSlide(ecoIndex - 1));
    if (ecoNext) ecoNext.addEventListener('click', () => setEcoSlide(ecoIndex + 1));
  }

  // 8. Live Offline Web Audio Soundscape Preview Slider (Rain / Hum)
  const soundBtn = document.querySelector('[data-sound-toggle]');
  const soundVol = document.querySelector('[data-sound-vol]');
  const soundVolLabel = document.querySelector('[data-sound-vol-label]');
  let audioCtx = null;
  let noiseNode = null;
  let gainNode = null;
  let soundPlaying = false;

  function stopAmbient() {
    if (noiseNode) {
      try { noiseNode.stop(); } catch {}
      noiseNode.disconnect();
      noiseNode = null;
    }
    soundPlaying = false;
    if (soundBtn) {
      soundBtn.textContent = 'Play Rain Preview';
      soundBtn.setAttribute('aria-pressed', 'false');
    }
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      if (soundPlaying) {
        stopAmbient();
        return;
      }
      try {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) {
          showToast('Web Audio not supported in this browser');
          return;
        }
        if (!audioCtx) audioCtx = new AudioCtor();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const bufferSize = audioCtx.sampleRate * 2;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.04 * white) / 1.04;
          lastOut = data[i];
          data[i] *= 2.2;
        }

        noiseNode = audioCtx.createBufferSource();
        noiseNode.buffer = buffer;
        noiseNode.loop = true;

        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 820;

        gainNode = audioCtx.createGain();
        const vol = soundVol ? Number(soundVol.value) / 100 : 0.35;
        gainNode.gain.value = vol * 0.45;

        noiseNode.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        noiseNode.start();

        soundPlaying = true;
        soundBtn.textContent = 'Stop Rain Preview';
        soundBtn.setAttribute('aria-pressed', 'true');
        showToast('Offline Web Audio Rain Synthesizer active');
      } catch {
        showToast('Click again to enable audio preview');
      }
    });
  }

  if (soundVol) {
    soundVol.addEventListener('input', () => {
      const pct = Number(soundVol.value);
      if (soundVolLabel) soundVolLabel.textContent = `${pct}%`;
      if (gainNode && audioCtx) {
        gainNode.gain.setTargetAtTime((pct / 100) * 0.45, audioCtx.currentTime, 0.05);
      }
    });
  }

  // 9. Pricing Currency/Billing Switcher + Savings Calculator Slider + Purchase Window Modal
  const billingBtns = document.querySelectorAll('[data-billing]');
  const currencyBtns = document.querySelectorAll('[data-currency]');
  const priceDisplay = document.querySelector('[data-price-premium]');
  const priceUnit = document.querySelector('[data-price-unit]');
  const priceNote = document.querySelector('[data-price-note]');
  const buyMonthly = document.querySelector('[data-buy-monthly]');
  const buyYearly = document.querySelector('[data-buy-yearly]');

  const calcChatsSlider = document.querySelector('[data-calc-chats]');
  const calcChatsVal = document.querySelector('[data-calc-chats-val]');
  const calcDailyEl = document.querySelector('[data-calc-daily]');
  const calcTotalEl = document.querySelector('[data-calc-total]');

  let curBilling = 'monthly';
  let curCurrency = 'usd';

  const PRICING = {
    usd: {
      monthly: { val: '$2.99', unit: '/ month', note: 'Activated via EV-XXXX Pro Key · Or $19.99 / year (save 44%)', perDay: '$0.10 / day', num: 2.99 },
      yearly: { val: '$19.99', unit: '/ year', note: 'Save 44% vs monthly · Multi-Cloud AI across up to 3 devices', perDay: '$0.05 / day', num: 19.99 }
    },
    inr: {
      monthly: { val: '₹149', unit: '/ month', note: 'UPI, cards & net banking · Or ₹999 / year (save 44%)', perDay: '₹4.96 / day', num: 149 },
      yearly: { val: '₹999', unit: '/ year', note: 'Save 44% vs monthly · Multi-Cloud AI across up to 3 devices', perDay: '₹2.74 / day', num: 999 }
    }
  };

  function updatePricingUI() {
    const data = PRICING[curCurrency][curBilling];
    if (priceDisplay) priceDisplay.textContent = data.val;
    if (priceUnit) priceUnit.textContent = data.unit;
    if (priceNote) priceNote.textContent = data.note;

    if (buyMonthly && buyYearly) {
      buyMonthly.classList.toggle('btn-primary', curBilling === 'monthly');
      buyMonthly.classList.toggle('btn-secondary', curBilling !== 'monthly');
      buyYearly.classList.toggle('btn-primary', curBilling === 'yearly');
      buyYearly.classList.toggle('btn-secondary', curBilling !== 'yearly');
    }

    if (calcDailyEl) calcDailyEl.textContent = data.perDay;
    if (calcTotalEl) calcTotalEl.textContent = `${data.val} ${data.unit}`;

    billingBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-billing') === curBilling)));
    currencyBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-currency') === curCurrency)));

    // Sync Purchase Modal if present
    const modalPrice = document.querySelector('[data-modal-price]');
    const modalPlanLabel = document.querySelector('[data-modal-plan-label]');
    const modalCheckoutBtn = document.querySelector('[data-modal-checkout]');
    if (modalPrice) modalPrice.textContent = `${data.val} ${data.unit}`;
    if (modalPlanLabel) {
      modalPlanLabel.textContent = curBilling === 'yearly'
        ? 'EV Pro Key · Annual Pass (Save 44% · Up to 3 Devices)'
        : 'EV Pro Key · Monthly Pass (Up to 3 Devices)';
    }
    if (modalCheckoutBtn) {
      modalCheckoutBtn.textContent = `Continue to Checkout (${data.val})`;
    }
  }

  billingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      curBilling = btn.getAttribute('data-billing') || 'monthly';
      updatePricingUI();
    });
  });

  currencyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      curCurrency = btn.getAttribute('data-currency') || 'usd';
      updatePricingUI();
    });
  });

  if (calcChatsSlider) {
    calcChatsSlider.addEventListener('input', () => {
      const val = Number(calcChatsSlider.value);
      if (calcChatsVal) calcChatsVal.textContent = `${val} cloud chats / day`;
    });
  }

  // Purchase Window Modal
  const purchaseModal = document.querySelector('[data-purchase-modal]');
  const purchaseCloseBtns = document.querySelectorAll('[data-close-purchase]');
  const purchaseForm = document.querySelector('[data-purchase-form]');
  const purchaseStatus = document.querySelector('[data-purchase-status]');

  function openPurchaseModal(preferredBilling) {
    if (!purchaseModal) return;
    if (preferredBilling === 'monthly' || preferredBilling === 'yearly') {
      curBilling = preferredBilling;
    }
    updatePricingUI();
    purchaseModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closePurchaseModal() {
    if (!purchaseModal) return;
    purchaseModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-purchase]');
    if (!trigger) return;
    e.preventDefault();
    const pref = trigger.getAttribute('data-open-purchase');
    openPurchaseModal(pref);
  });

  purchaseCloseBtns.forEach((btn) => btn.addEventListener('click', closePurchaseModal));
  if (purchaseModal) {
    purchaseModal.addEventListener('click', (e) => {
      if (e.target === purchaseModal) closePurchaseModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && purchaseModal && !purchaseModal.classList.contains('hidden')) {
      closePurchaseModal();
    }
  });

  if (purchaseForm) {
    purchaseForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = purchaseForm.querySelector('[name="buy_email"]');
      const email = emailInput ? emailInput.value.trim() : '';
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (purchaseStatus) {
          purchaseStatus.textContent = 'Please enter a valid email address for your EV Pro Key receipt.';
          purchaseStatus.style.color = 'var(--accent-2)';
        }
        return;
      }
      const data = PRICING[curCurrency][curBilling];
      const planName = curBilling === 'yearly' ? 'Yearly EV Pro Pass' : 'Monthly EV Pro Pass';
      const subject = encodeURIComponent(`EarthVasi ${planName} (${data.val}) Key Request`);
      const body = encodeURIComponent(
        `Plan: ${planName} (${data.val} ${data.unit})\nReceipt Email: ${email || 'Not provided'}\nDevices: Up to 3 (Web/PWA, Android, Windows PC)\n\nPlease send the Razorpay checkout link / EV-XXXX Pro Key.`
      );
      if (purchaseStatus) {
        purchaseStatus.textContent = 'Launching secure checkout request — opening EarthVasi Web App & order email.';
        purchaseStatus.style.color = 'var(--accent)';
      }
      showToast(`Selected ${planName} (${data.val})`);
      window.location.href = `mailto:support@earthvasi.com?subject=${subject}&body=${body}`;
    });
  }

  updatePricingUI();

  // Floating Bottom Action Bar (scroll-triggered after hero, dismissible)
  const floatingBar = document.querySelector('[data-floating-cta]');
  const floatingDismiss = document.querySelector('[data-floating-dismiss]');
  if (floatingBar) {
    let dismissed = sessionStorage.getItem('ev_float_dismissed') === '1';
    const toggleFloat = () => {
      if (dismissed) {
        floatingBar.classList.remove('is-visible');
        return;
      }
      floatingBar.classList.toggle('is-visible', window.scrollY > 360);
    };
    window.addEventListener('scroll', toggleFloat, { passive: true });
    toggleFloat();
    if (floatingDismiss) {
      floatingDismiss.addEventListener('click', () => {
        dismissed = true;
        sessionStorage.setItem('ev_float_dismissed', '1');
        floatingBar.classList.remove('is-visible');
      });
    }
  }

  // 10. Download platform tab switcher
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

  // 11. Blog search + category filter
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

  // 12. FAQ instant search & expand/collapse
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

  // 13. Reading progress bar
  const progressBar = document.querySelector('.read-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + '%';
    }, { passive: true });
  }

  // 14. Contact form
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = contactForm.querySelector('[name="email"]').value.trim();
      const topic = contactForm.querySelector('[name="topic"]').value;
      const message = contactForm.querySelector('[name="message"]').value.trim();
      const status = contactForm.querySelector('[data-form-status]');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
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
