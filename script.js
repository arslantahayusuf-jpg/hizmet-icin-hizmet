const CONTACT_EMAIL = 'arslantahayusuf@gmail.com';
const WHATSAPP_NUMBER = '905456594668';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobil Menü
  const menuTrigger = document.getElementById('menuTrigger');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (menuTrigger && mobileDrawer) {
    menuTrigger.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      menuTrigger.setAttribute('aria-expanded', String(isOpen));
      menuTrigger.textContent = isOpen ? 'Kapat' : 'Menü';
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        menuTrigger.setAttribute('aria-expanded', 'false');
        menuTrigger.textContent = 'Menü';
      });
    });
  }

  // 2. Yumuşak Scroll Reveal
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el, idx) => {
      if (el.closest('.hero-showcase')) {
        el.style.transitionDelay = `${Math.min(idx * 75, 240)}ms`;
      }
      observer.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  // 2.5. Örnek Web Sitesi Kategori Filtreleme
  const gFilters = document.querySelectorAll('.g-filter');
  const showcaseCards = document.querySelectorAll('.showcase-card');

  gFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      gFilters.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filter = btn.dataset.gfilter;
      showcaseCards.forEach((card) => {
        const cats = (card.dataset.cat || '').split(' ');
        const show = filter === 'all' || cats.includes(filter);
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // 2.6. Asistan & Otomasyon canlı demo (döngülü sohbet + akış)
  const demoChat = document.getElementById('demoChat');
  const demoNodes = document.querySelectorAll('#demoFlow .flow-node');

  if (demoChat && demoNodes.length) {
    const script = [
      { type: 'in', text: 'Merhaba, yarın için randevu alabilir miyim?', step: 0, wait: 1400 },
      { type: 'typing', wait: 1100 },
      { type: 'out', text: 'Tabii! Yarın 14:30 veya 16:00 uygun. Hangisini ayıralım?', step: 1, wait: 1500 },
      { type: 'in', text: '14:30 olsun.', wait: 1100 },
      { type: 'ok', text: '✓ Randevu takvime eklendi · size bildirim gitti', step: 2, wait: 1300 },
      { type: 'ok', text: '✓ Müşteri CRM’e kaydedildi', step: 3, wait: 2800 }
    ];

    const setStep = (n) => demoNodes.forEach((node, i) => node.classList.toggle('active', i <= n));
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    let running = false;

    async function playDemo() {
      if (running) return;
      running = true;
      while (document.body.contains(demoChat)) {
        demoChat.innerHTML = '';
        setStep(-1);
        await sleep(500);
        for (const item of script) {
          if (item.type === 'typing') {
            const t = document.createElement('div');
            t.className = 'demo-typing';
            t.innerHTML = '<i></i><i></i><i></i>';
            demoChat.appendChild(t);
            await sleep(item.wait);
            t.remove();
            continue;
          }
          const m = document.createElement('div');
          m.className = `demo-msg ${item.type}`;
          m.textContent = item.text;
          demoChat.appendChild(m);
          if (typeof item.step === 'number') setStep(item.step);
          await sleep(item.wait);
        }
      }
    }

    if ('IntersectionObserver' in window) {
      const demoObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          playDemo();
          demoObserver.disconnect();
        }
      }, { threshold: 0.3 });
      demoObserver.observe(demoChat);
    } else {
      playDemo();
    }
  }

  // 2.7. Video düzenleyici tarzı iş akışı
  const editor = document.getElementById('editor');
  if (editor) {
    const steps = [
      { start: 0, title: 'Tanışma & Brief', text: '20 dakikalık görüşmede işletmenizi, hedefinizi ve beğendiğiniz tarzı netleştiriyoruz.' },
      { start: 12, title: 'Senaryo & Hook', text: 'Sektörünüze özel reklam fikirleri ve ilk 3 saniyeyi yakalayan senaryolar yazılır.' },
      { start: 34, title: 'Çekim & Kurgu', text: 'Doğal içerik üreticiyle çekim yapılır, dikey video reklamlar kurgulanıp teslim edilir.' },
      { start: 50, title: 'Web Sitesi', text: 'Markanıza özel site tasarlanır; mobil uyumlu, hızlı ve ilk bakışta güven veren yapıda.' },
      { start: 66, title: 'Asistan & Otomasyon', text: '7/24 asistan, randevu, e-posta ve CRM akışları sisteminize bağlanır.' },
      { start: 82, title: 'Yayın & Ölçüm', text: 'Her şey yayına alınır; sonuçlar ölçülür, iyileştirme ve destek devam eder.' }
    ];

    const playhead = document.getElementById('tlPlayhead');
    const tracks = document.getElementById('tlTracks');
    const timeEl = document.getElementById('editorTime');
    const playBtn = document.getElementById('editorPlay');
    const screen = document.getElementById('previewScreen');
    const stepEl = document.getElementById('previewStep');
    const titleEl = document.getElementById('previewTitle');
    const textEl = document.getElementById('previewText');
    const clips = editor.querySelectorAll('.tl-clip');

    const DURATION = 16000;
    let pos = 0;
    let playing = false;
    let last = 0;
    let current = -1;

    function stepFor(p) {
      let idx = 0;
      steps.forEach((s, i) => { if (p >= s.start) idx = i; });
      return idx;
    }

    function render() {
      const labelW = window.innerWidth <= 900 ? 68 : 86;
      const laneW = tracks.clientWidth - labelW;
      playhead.style.left = `${labelW + (laneW * pos) / 100}px`;
      const day = Math.min(7, (pos / 100) * 7);
      timeEl.textContent = `GÜN ${day.toFixed(1)}`;

      const idx = stepFor(pos);
      if (idx !== current) {
        current = idx;
        screen.classList.add('swap');
        setTimeout(() => {
          stepEl.textContent = `ADIM 0${idx + 1}`;
          titleEl.textContent = steps[idx].title;
          textEl.textContent = steps[idx].text;
          screen.classList.remove('swap');
        }, 180);
        clips.forEach((c) => c.classList.toggle('active', Number(c.dataset.step) === idx));
      }
    }

    function tick(ts) {
      if (playing) {
        if (!last) last = ts;
        pos += ((ts - last) / DURATION) * 100;
        last = ts;
        if (pos >= 100) pos = 0;
      }
      render();
      requestAnimationFrame(tick);
    }

    function setPlaying(v) {
      playing = v;
      last = 0;
      playBtn.textContent = v ? '❚❚' : '▶';
    }

    clips.forEach((clip) => {
      clip.addEventListener('click', () => {
        pos = steps[Number(clip.dataset.step)].start + 0.5;
        setPlaying(false);
        render();
      });
    });
    playBtn.addEventListener('click', () => setPlaying(!playing));

    const editorObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setPlaying(true);
        editorObserver.disconnect();
      }
    }, { threshold: 0.3 });
    editorObserver.observe(editor);
    requestAnimationFrame(tick);
  }

  // 3. Stil / Hizmet Seçimi ve İletişim Formuna Yönlendirme
  const serviceSelect = document.getElementById('service');
  const contactSection = document.getElementById('iletisim');
  const nameInput = document.getElementById('name');

  function selectAndScroll(value) {
    if (serviceSelect && value) {
      const exists = Array.from(serviceSelect.options).some((opt) => opt.value === value);
      if (exists) {
        serviceSelect.value = value;
      }
    }
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
    if (nameInput) {
      setTimeout(() => nameInput.focus({ preventScroll: true }), 500);
    }
  }

  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectAndScroll(btn.dataset.selectService);
    });
  });

  // 4. Örnek Web Sitesi Büyütme (Lightbox)
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPickBtn = document.getElementById('lightboxPickBtn');
  let activeLightboxService = 'Web Sitesi Tasarımı';

  function openLightbox(src, title, styleValue) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = title || 'Örnek web sitesi önizlemesi';
    if (lightboxTitle) lightboxTitle.textContent = title || 'Örnek Tasarım';
    activeLightboxService = styleValue || 'Web Sitesi Tasarımı';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const card = trigger.closest('.showcase-card');
      const pickBtn = card ? card.querySelector('[data-select-service]') : null;
      const styleVal = pickBtn ? pickBtn.dataset.selectService : 'Web Sitesi Tasarımı';
      openLightbox(trigger.dataset.lightbox, trigger.dataset.title, styleVal);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });
  if (lightboxPickBtn) {
    lightboxPickBtn.addEventListener('click', () => {
      closeLightbox();
      selectAndScroll(activeLightboxService);
    });
  }

  // 5. İletişim Formu -> WhatsApp & E-posta
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('name').value.trim();
      const company = document.getElementById('company').value.trim();
      const service = document.getElementById('service').value;
      const message = document.getElementById('message').value.trim();

      const lines = [
        'Merhaba, Hizmet İçin Hizmet web sitesinden yazıyorum:',
        `• Ad: ${name}`,
        company ? `• İşletme / Sektör: ${company}` : null,
        `• Konu: ${service}`,
        message ? `• Not: ${message}` : null
      ].filter(Boolean);

      const fullText = lines.join('\n');
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(fullText)}`;
      const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Hizmet İçin Hizmet — ' + service)}&body=${encodeURIComponent(fullText)}`;

      formStatus.innerHTML = '';
      const info = document.createElement('div');
      info.textContent = `Teşekkürler ${name}, mesajınız hazır:`;

      const links = document.createElement('div');
      links.className = 'feedback-links';

      const waLink = document.createElement('a');
      waLink.href = whatsappUrl;
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      waLink.textContent = 'WhatsApp’tan Gönder ↗';

      const mailLink = document.createElement('a');
      mailLink.href = mailtoUrl;
      mailLink.className = 'alt';
      mailLink.textContent = 'E-posta ile Gönder ↗';

      links.appendChild(waLink);
      links.appendChild(mailLink);
      formStatus.appendChild(info);
      formStatus.appendChild(links);

      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      contactForm.reset();
    });
  }
});
