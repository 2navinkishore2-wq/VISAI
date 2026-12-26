/* VISAI v0.7.0 Copper Fox Edition — lightweight progressive interactions */
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const html = document.documentElement;

  /* Theme toggle with localStorage persistence */
  const themeBtn = document.querySelector('#themeToggle');
  const themeMeta = document.querySelector('#themeColorMeta');
  const applyTheme = (theme) => {
    html.dataset.theme = theme;
    if (themeMeta) themeMeta.content = theme === 'light' ? '#F6EFE6' : '#16100C';
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    }
    try { localStorage.setItem('visai-theme', theme); } catch { /* ignore */ }
  };
  try {
    const saved = localStorage.getItem('visai-theme');
    if (saved === 'light' || saved === 'dark') applyTheme(saved);
  } catch { /* ignore */ }
  themeBtn?.addEventListener('click', () => {
    applyTheme(html.dataset.theme === 'light' ? 'dark' : 'light');
  });

  /* Mobile menu toggle */
  const menuBtn = document.querySelector('#menuToggle');
  const nav = document.querySelector('#primaryNav');
  menuBtn?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  nav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      menuBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  /* Scroll-triggered reveals (once per section) */
  const reveals = document.querySelectorAll('.reveal');
  if (prefersReduced.matches || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const revIo = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          obs.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0.08 });
    reveals.forEach((el) => revIo.observe(el));
  }

  /* Pause offscreen fox animations + periodic natural blinking */
  const foxActors = Array.from(document.querySelectorAll('.fox-actor'));
  const foxVisibility = new Map();
  foxActors.forEach((el) => foxVisibility.set(el, true));

  if ('IntersectionObserver' in window) {
    const foxIo = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        foxVisibility.set(e.target, e.isIntersecting);
        e.target.dataset.paused = e.isIntersecting && !document.hidden ? 'false' : 'true';
      });
    }, { threshold: 0.05 });
    foxActors.forEach((el) => foxIo.observe(el));
  }

  document.addEventListener('visibilitychange', () => {
    foxActors.forEach((el) => {
      el.dataset.paused = !document.hidden && foxVisibility.get(el) ? 'false' : 'true';
    });
  });

  let blinkTimer = null;
  const scheduleBlink = () => {
    if (prefersReduced.matches) return;
    const delay = 3400 + Math.random() * 2500;
    blinkTimer = window.setTimeout(() => {
      if (!document.hidden) {
        foxActors.forEach((el) => {
          if (foxVisibility.get(el) && el.querySelector('.fox-layer-blink') && !el.classList.contains('is-perk')) {
            el.classList.add('is-blinking');
            window.setTimeout(() => el.classList.remove('is-blinking'), 145);
          }
        });
      }
      scheduleBlink();
    }, delay);
  };
  scheduleBlink();
  prefersReduced.addEventListener?.('change', (ev) => {
    if (ev.matches && blinkTimer) clearTimeout(blinkTimer);
    else if (!ev.matches) scheduleBlink();
  });

  /* Prominent Interactive Hero Fox: damped pointer tracking + hover/click ear perk */
  const heroZone = document.querySelector('#top');
  const heroFoxBtn = document.querySelector('#heroFoxBtn');
  const heroFoxHint = document.querySelector('#heroFoxHint');
  let perkLocked = false;
  let perkTimeout = 0;

  const setPerk = (on, text) => {
    if (!heroFoxBtn) return;
    heroFoxBtn.classList.toggle('is-perk', on);
    if (heroFoxHint && text) heroFoxHint.textContent = text;
  };

  heroFoxBtn?.addEventListener('pointerenter', () => {
    if (!perkLocked) setPerk(true, 'Listening closely…');
  });
  heroFoxBtn?.addEventListener('pointerleave', () => {
    if (!perkLocked) setPerk(false, 'Interactive companion');
  });
  heroFoxBtn?.addEventListener('click', () => {
    clearTimeout(perkTimeout);
    perkLocked = !perkLocked;
    if (perkLocked) {
      setPerk(true, 'Ready for Tamil voice');
      if (!prefersReduced.matches) {
        heroFoxBtn.animate?.(
          [{ transform: 'translate3d(var(--px,0px), var(--py,0px), 0) scale(1)' },
           { transform: 'translate3d(var(--px,0px), calc(var(--py,0px) - 8px), 0) scale(1.03)' },
           { transform: 'translate3d(var(--px,0px), var(--py,0px), 0) scale(1)' }],
          { duration: 340, easing: 'cubic-bezier(.23, 1, .32, 1)' }
        );
      }
      perkTimeout = window.setTimeout(() => {
        perkLocked = false;
        setPerk(false, 'Interactive companion');
      }, 3200);
    } else {
      setPerk(false, 'Interactive companion');
    }
  });

  if (heroZone && heroFoxBtn && !prefersReduced.matches && window.matchMedia('(pointer: fine)').matches) {
    let curX = 0, curY = 0, curR = 0;
    let tgtX = 0, tgtY = 0, tgtR = 0;
    let rafId = 0;

    const tick = () => {
      curX += (tgtX - curX) * 0.1;
      curY += (tgtY - curY) * 0.1;
      curR += (tgtR - curR) * 0.08;
      heroFoxBtn.style.setProperty('--px', `${curX.toFixed(2)}px`);
      heroFoxBtn.style.setProperty('--py', `${curY.toFixed(2)}px`);
      heroFoxBtn.style.setProperty('--pr', `${curR.toFixed(2)}deg`);
      if (Math.abs(tgtX - curX) > 0.05 || Math.abs(tgtY - curY) > 0.05 || Math.abs(tgtR - curR) > 0.02) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };
    const startLoop = () => { if (!rafId) rafId = requestAnimationFrame(tick); };

    heroZone.addEventListener('pointermove', (e) => {
      const r = heroZone.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      tgtX = nx * 24;
      tgtY = ny * 12;
      tgtR = nx * 2.4;
      startLoop();
    });
    heroZone.addEventListener('pointerleave', () => {
      tgtX = 0; tgtY = 0; tgtR = 0;
      startLoop();
    });
  }

  /* Subtle GPU scroll-linked parallax for decorative copper ribbons */
  const parallaxLayers = Array.from(document.querySelectorAll('.parallax-layer'));
  if (parallaxLayers.length && !prefersReduced.matches) {
    let scrollRaf = 0;
    const updateParallax = () => {
      scrollRaf = 0;
      const vh = window.innerHeight || 900;
      parallaxLayers.forEach((layer) => {
        const parent = layer.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        const speed = parseFloat(layer.dataset.parallax || '0.06');
        const offset = (rect.top - vh * 0.35) * speed;
        layer.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    };
    window.addEventListener('scroll', () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(updateParallax);
    }, { passive: true });
    updateParallax();
  }

  /* Interactive Features Tab Switcher */
  const tabs = Array.from(document.querySelectorAll('.feature-tab'));
  const shot = document.querySelector('#featureShot');
  const caption = document.querySelector('#featureCaption');
  const toneGroup = document.querySelector('#studioToneToggle');
  let studioVariant = 'dark';
  let swapTimer = 0;

  const updateShot = (tab) => {
    if (!shot || !tab) return;
    const hasTheme = tab.dataset.hasTheme === 'true';
    if (toneGroup) toneGroup.hidden = !hasTheme;
    const useLight = hasTheme && studioVariant === 'light';
    const nextSrc = useLight ? tab.dataset.imgLight : tab.dataset.img;
    const nextCap = useLight ? tab.dataset.captionLight : tab.dataset.caption;
    const nextAlt = tab.dataset.alt || '';
    if (shot.getAttribute('src') === nextSrc) return;
    clearTimeout(swapTimer);
    if (prefersReduced.matches) {
      shot.src = nextSrc;
      shot.alt = nextAlt;
      if (caption) caption.textContent = nextCap;
      return;
    }
    shot.classList.add('is-swapping');
    swapTimer = window.setTimeout(() => {
      shot.src = nextSrc;
      shot.alt = nextAlt;
      if (caption) caption.textContent = nextCap;
      shot.classList.remove('is-swapping');
    }, 145);
  };

  const selectTab = (target) => {
    tabs.forEach((t) => {
      const active = t === target;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    updateShot(target);
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const next = tabs[(idx + 1) % tabs.length];
        selectTab(next);
        next.focus();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
        selectTab(prev);
        prev.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        selectTab(tabs[0]);
        tabs[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        selectTab(tabs[tabs.length - 1]);
        tabs[tabs.length - 1].focus();
      }
    });
  });

  toneGroup?.querySelectorAll('.mini-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      studioVariant = btn.dataset.variant === 'light' ? 'light' : 'dark';
      toneGroup.querySelectorAll('.mini-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
      const activeTab = tabs.find((t) => t.classList.contains('is-active'));
      if (activeTab) updateShot(activeTab);
    });
  });

  /* Preserved Smart Assist Interactive Key Demo */
  const glyph = document.querySelector('#glyph');
  const combo = document.querySelector('#combo');
  const optButtons = document.querySelectorAll('.options button');
  optButtons.forEach((b) => b.addEventListener('click', () => {
    optButtons.forEach((t) => t.setAttribute('aria-pressed', String(t === b)));
    if (glyph) glyph.textContent = b.textContent;
    if (!combo) return;
    combo.replaceChildren();
    b.dataset.keys.split(' ').forEach((key, i) => {
      if (i) {
        combo.append((key === 'P' && i === 2) || (i === 1 && b.dataset.keys.startsWith('Shift')) ? ' + ' : ' → ');
      }
      const k = document.createElement('kbd');
      k.textContent = key;
      combo.append(k);
    });
  }));

  /* Simulated Kural Voice × Photoshop Workflow */
  const sim = document.querySelector('#workflowSim');
  const simPlayBtn = document.querySelector('#simPlayBtn');
  const simStateLabel = document.querySelector('#simStateLabel');
  const simStatusPill = document.querySelector('#simStatusPill');
  const simTimer = document.querySelector('#simTimer');
  const wfFoxImg = document.querySelector('#workflowFoxImg');
  const stepBtns = Array.from(document.querySelectorAll('.step-btn'));

  const simSteps = [
    { label: '1 · Speak in Tamil (Ctrl+Shift+M)', pill: 'Listening', timer: '0:04', fox: 'assets/fox_listening.png' },
    { label: '2 · Review Tamil transcript preview', pill: 'Preview ready', timer: '0:06', fox: 'assets/fox_processing.png' },
    { label: '3 · Sent to Adobe Photoshop layer', pill: 'Sent', timer: '0:07', fox: 'assets/fox_success.png' }
  ];
  let currentStep = 0;
  let simInterval = 0;

  const setSimStep = (index) => {
    currentStep = index % simSteps.length;
    const s = simSteps[currentStep];
    if (sim) sim.dataset.step = String(currentStep);
    if (simStateLabel) simStateLabel.textContent = s.label;
    if (simStatusPill) simStatusPill.textContent = s.pill;
    if (simTimer) simTimer.textContent = s.timer;
    if (wfFoxImg && wfFoxImg.getAttribute('src') !== s.fox) wfFoxImg.src = s.fox;
    stepBtns.forEach((b, i) => {
      b.classList.toggle('is-active', i === currentStep);
      b.setAttribute('aria-pressed', String(i === currentStep));
    });
  };

  const stopSim = () => {
    if (simInterval) clearInterval(simInterval);
    simInterval = 0;
    if (sim) sim.dataset.playing = 'false';
    if (simPlayBtn) {
      simPlayBtn.textContent = 'Play demo';
      simPlayBtn.setAttribute('aria-pressed', 'false');
    }
  };
  const startSim = () => {
    stopSim();
    if (sim) sim.dataset.playing = 'true';
    if (simPlayBtn) {
      simPlayBtn.textContent = 'Pause';
      simPlayBtn.setAttribute('aria-pressed', 'true');
    }
    simInterval = window.setInterval(() => {
      if (!document.hidden) setSimStep((currentStep + 1) % simSteps.length);
    }, 2600);
  };

  stepBtns.forEach((btn, i) => btn.addEventListener('click', () => {
    stopSim();
    setSimStep(i);
  }));
  simPlayBtn?.addEventListener('click', () => {
    if (simInterval) stopSim();
    else startSim();
  });

  if (sim && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (!e.isIntersecting && simInterval) stopSim(); });
    }, { threshold: 0.05 }).observe(sim);
  }

  /* Font conversion direction toggle */
  const swapBtn = document.querySelector('#convSwapBtn');
  const srcLabel = document.querySelector('#convSrcLabel');
  const dstLabel = document.querySelector('#convDstLabel');
  let legacyToUnicode = true;
  swapBtn?.addEventListener('click', () => {
    legacyToUnicode = !legacyToUnicode;
    if (srcLabel) srcLabel.textContent = legacyToUnicode ? 'Input (Legacy Font)' : 'Input (Unicode Tamil)';
    if (dstLabel) dstLabel.textContent = legacyToUnicode ? 'Converted (Unicode)' : 'Converted (VISAI ST / SR-Tamil)';
  });

  /* Hydrate release links & status from releases.json */
  fetch('releases.json', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data || !data.stable) return;
      const s = data.stable;
      const setHref = (id, url) => {
        const el = document.querySelector(id);
        if (el && url) el.href = url;
      };
      const meta = document.querySelector('#stableMeta');
      const note = document.querySelector('#releaseStatusNote');
      if (meta) {
        meta.textContent = `${s.tag} ${s.published ? 'Stable' : 'Prepared locally'} (${s.size_mb} MB installer) · Windows x64 · Free · No Keyman required`;
      }
      if (s.published) {
        setHref('#stableCta', s.setup_url);
        setHref('#portableCta', s.exe_url);
        setHref('#cardStableBtn', s.setup_url);
        setHref('#cardExeBtn', s.exe_url);
        setHref('#cardChecksumBtn', s.checksum_url);
        setHref('#cardNotesBtn', s.release_url);
        if (note) note.hidden = true;
      } else {
        if (note) note.hidden = false;
      }
    })
    .catch(() => { /* fallback to static HTML */ });
})();
