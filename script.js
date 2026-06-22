// Genesis Technologies — shared site behavior

document.addEventListener('DOMContentLoaded', () => {

  /* ---- Page fade-in on load ---- */
const mainEl = document.querySelector('main');
if (mainEl) mainEl.style.animation = 'pageFadeIn 0.5s ease forwards';
else document.body.style.animation = 'pageFadeIn 0.5s ease forwards';
  /* ---- Highlight current page in nav ---- */
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === page) link.classList.add('is-active');
  });

  /* ---- Sticky nav background on scroll ---- */
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const toggle = nav.querySelector('.nav__toggle');
    if (toggle) {
      toggle.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        document.body.style.overflow = isOpen ? 'hidden' : '';
      });
      nav.querySelectorAll('.nav__mobile a').forEach(link => {
        link.addEventListener('click', () => {
          nav.classList.remove('is-open');
          document.body.style.overflow = '';
        });
      });
    }
  }

  /* ---- Footer year ---- */
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  /* ---- Forms ---- */
  document.querySelectorAll('form[data-form]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = form.querySelector('.form-msg');
      const btn = form.querySelector('button[type="submit"]');
      if (btn) {
        const original = btn.textContent;
        btn.textContent = 'Sending…';
        btn.disabled = true;
        setTimeout(() => {
          btn.textContent = original;
          btn.disabled = false;
          form.reset();
          if (msg) msg.classList.add('is-visible');
        }, 700);
      } else if (msg) {
        msg.classList.add('is-visible');
      }
    });
  });

});

/* ==========================================================================
   THEME PANEL — Palette presets + custom colour pickers + light/dark mode
   ========================================================================== */
(function () {

  const THEMES = [
    { id: 'midnight', label: 'Midnight', c1: '#E2A33B', c2: '#4FC8B8' },
    { id: 'crimson',  label: 'Crimson',  c1: '#E23B3B', c2: '#F2856A' },
    { id: 'arctic',   label: 'Arctic',   c1: '#2980D9', c2: '#00B4A0' },
    { id: 'forest',   label: 'Forest',   c1: '#5CBF7A', c2: '#A8D96C' },
    { id: 'violet',   label: 'Violet',   c1: '#9B59E8', c2: '#E870C0' },
  ];

  const STORAGE_KEY = 'genesis-theme';
  const MODE_KEY    = 'genesis-mode';
  const CUSTOM1_KEY = 'genesis-custom1';
  const CUSTOM2_KEY = 'genesis-custom2';

  let activeTheme = localStorage.getItem(STORAGE_KEY) || 'midnight';
  let activeMode  = localStorage.getItem(MODE_KEY)    || 'dark';
  let picker1, picker2, swatch1, swatch2;

  function hexToRgb(hex) {
    const n = parseInt(hex.replace('#',''), 16);
    return `${(n>>16)&255},${(n>>8)&255},${n&255}`;
  }
  function lighten(hex, amt) {
    const n = parseInt(hex.replace('#',''), 16);
    const r = Math.min(255, ((n>>16)&255) + Math.round(255*amt));
    const g = Math.min(255, ((n>>8)&255)  + Math.round(255*amt));
    const b = Math.min(255, ((n)&255)     + Math.round(255*amt));
    return '#' + [r,g,b].map(x=>x.toString(16).padStart(2,'0')).join('');
  }

  function applyTheme(id) {
    activeTheme = id;
    document.documentElement.setAttribute('data-theme', id);
    localStorage.setItem(STORAGE_KEY, id);
    const t = THEMES.find(x => x.id === id);
    if (t) {
      document.documentElement.style.removeProperty('--amber');
      document.documentElement.style.removeProperty('--amber-bright');
      document.documentElement.style.removeProperty('--amber-dim');
      document.documentElement.style.removeProperty('--teal');
      document.documentElement.style.removeProperty('--teal-bright');
      document.documentElement.style.removeProperty('--teal-dim');
      if (picker1) { picker1.value = t.c1; swatch1.style.background = t.c1; }
      if (picker2) { picker2.value = t.c2; swatch2.style.background = t.c2; }
      localStorage.removeItem(CUSTOM1_KEY);
      localStorage.removeItem(CUSTOM2_KEY);
    }
    panel.querySelectorAll('.theme-swatch').forEach(sw =>
      sw.classList.toggle('is-active', sw.dataset.theme === id)
    );
  }

  function applyMode(mode) {
    activeMode = mode;
    document.documentElement.setAttribute('data-mode', mode);
    localStorage.setItem(MODE_KEY, mode);
    panel.querySelectorAll('.mode-toggle__btn').forEach(btn =>
      btn.classList.toggle('is-active', btn.dataset.mode === mode)
    );
  }

  function applyCustomColor(hex, role) {
    document.documentElement.style.setProperty(`--${role}`, hex);
    document.documentElement.style.setProperty(`--${role}-bright`, lighten(hex, 0.18));
    document.documentElement.style.setProperty(`--${role}-dim`, `rgba(${hexToRgb(hex)},0.14)`);
  }

  /* Build widget */
  const container = document.createElement('div');
  container.className = 'theme-palette';
  container.setAttribute('aria-label', 'Theme switcher');

  const panel = document.createElement('div');
  panel.className = 'theme-panel';

  /* Mode toggle */
  const modeLabel = document.createElement('span');
  modeLabel.className = 'theme-panel__label';
  modeLabel.textContent = 'Set The Mood';

  const modeRow = document.createElement('div');
  modeRow.className = 'mode-toggle';
  modeRow.innerHTML = `
    <span class="mode-toggle__label">Display Mode</span>
    <div class="mode-toggle__switch">
      <button class="mode-toggle__btn" data-mode="light" title="Light">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
          <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
      </button>
      <button class="mode-toggle__btn" data-mode="dark" title="Dark">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
          <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
        </svg>
      </button>
    </div>`;
  modeRow.querySelectorAll('.mode-toggle__btn').forEach(btn =>
    btn.addEventListener('click', () => applyMode(btn.dataset.mode))
  );

  /* Palette swatches */
  const paletteLabel = document.createElement('span');
  paletteLabel.className = 'theme-panel__label';
  paletteLabel.textContent = 'Colour Palette';

  const swatchList = document.createElement('div');
  swatchList.className = 'theme-swatches';
  THEMES.forEach(t => {
    const btn = document.createElement('button');
    btn.className = 'theme-swatch';
    btn.dataset.theme = t.id;
    btn.setAttribute('aria-label', `${t.label} theme`);
    btn.innerHTML = `
      <span class="theme-swatch__dots">
        <span class="theme-swatch__dot" style="background:${t.c1}"></span>
        <span class="theme-swatch__dot" style="background:${t.c2}"></span>
      </span>
      <span class="theme-swatch__label">${t.label}</span>`;
    btn.addEventListener('click', () => applyTheme(t.id));
    swatchList.appendChild(btn);
  });

  /* Custom colour pickers */
  const pickerLabel = document.createElement('span');
  pickerLabel.className = 'theme-panel__label';
  pickerLabel.textContent = 'Custom Colors';

  const colorPickers = document.createElement('div');
  colorPickers.className = 'color-pickers';

  function buildPickerRow(name, role, savedKey, defaultColor) {
    const row = document.createElement('div');
    row.className = 'color-picker-row';
    const label = document.createElement('span');
    label.className = 'color-picker-row__name';
    label.textContent = name;
    const swatchEl = document.createElement('label');
    swatchEl.className = 'color-picker-swatch';
    swatchEl.title = `Pick ${name}`;
    swatchEl.style.background = localStorage.getItem(savedKey) || defaultColor;
    const input = document.createElement('input');
    input.type = 'color';
    input.value = localStorage.getItem(savedKey) || defaultColor;
    input.addEventListener('input', () => {
      swatchEl.style.background = input.value;
      applyCustomColor(input.value, role);
      localStorage.setItem(savedKey, input.value);
    });
    swatchEl.appendChild(input);
    row.appendChild(label);
    row.appendChild(swatchEl);
    return { row, input, swatch: swatchEl };
  }

  const currentTheme = THEMES.find(x => x.id === activeTheme) || THEMES[0];
  const r1 = buildPickerRow('Accent Color',   'amber', CUSTOM1_KEY, currentTheme.c1);
  const r2 = buildPickerRow('Secondary Color','teal',  CUSTOM2_KEY, currentTheme.c2);
  picker1 = r1.input; swatch1 = r1.swatch;
  picker2 = r2.input; swatch2 = r2.swatch;
  colorPickers.appendChild(r1.row);
  colorPickers.appendChild(r2.row);

  /* Reset button */
  const resetBtn = document.createElement('button');
  resetBtn.className = 'theme-reset';
  resetBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.1"/></svg> Reset To Defaults`;
  resetBtn.addEventListener('click', () => applyTheme(activeTheme));

  panel.appendChild(modeLabel);
  panel.appendChild(modeRow);
  panel.appendChild(paletteLabel);
  panel.appendChild(swatchList);
  panel.appendChild(pickerLabel);
  panel.appendChild(colorPickers);
  panel.appendChild(resetBtn);

  /* Toggle button */
  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'theme-palette__toggle';
  toggleBtn.setAttribute('aria-label', 'Toggle theme panel');
  toggleBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`;
  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = panel.classList.toggle('is-open');
    toggleBtn.classList.toggle('is-open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
  });

  document.addEventListener('click', (e) => {
    if (!container.contains(e.target)) {
      panel.classList.remove('is-open');
      toggleBtn.classList.remove('is-open');
    }
  });

  container.appendChild(panel);
  container.appendChild(toggleBtn);
  document.body.appendChild(container);

  applyTheme(activeTheme);
  applyMode(activeMode);
  const savedC1 = localStorage.getItem(CUSTOM1_KEY);
  const savedC2 = localStorage.getItem(CUSTOM2_KEY);
  if (savedC1) { applyCustomColor(savedC1, 'amber'); picker1.value = savedC1; swatch1.style.background = savedC1; }
  if (savedC2) { applyCustomColor(savedC2, 'teal');  picker2.value = savedC2; swatch2.style.background = savedC2; }

})();

/* ==========================================================================
   ANIMATIONS — All entrance, scroll, parallax, hover & transition effects
   ========================================================================== */
(function () {

  /* ---- Page transition overlay ---- */
  const overlay = document.createElement('div');
  overlay.id = 'page-transition';
  document.body.appendChild(overlay);

  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel')) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      overlay.classList.add('is-leaving');
      setTimeout(() => { window.location.href = href; }, 350);
    });
  });

  /* ---- Button ripple ---- */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const ripple = document.createElement('span');
      ripple.className = 'btn-ripple';
      const rect = this.getBoundingClientRect();
      ripple.style.left = (e.clientX - rect.left) + 'px';
      ripple.style.top  = (e.clientY - rect.top)  + 'px';
      this.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

  /* ---- Hero h1 word-by-word split ---- */
  const heroH1 = document.querySelector('.hero__content h1');
  if (heroH1) {
    const words = heroH1.textContent.trim().split(' ');
    heroH1.innerHTML = words.map((w, i) =>
      `<span style="display:inline-block;opacity:0;animation:wordPop 0.6s cubic-bezier(0.22,1,0.36,1) ${0.25 + i * 0.07}s forwards">${w}</span>`
    ).join(' ');
  }

  /* ---- Auto-add reveal classes to key elements ---- */
  const autoReveal = [
    { sel: '.card',            dir: 'up'    },
    { sel: '.stat',            dir: 'up'    },
    { sel: '.team-card',       dir: 'scale' },
    { sel: '.blog-card',       dir: 'up'    },
    { sel: '.pricing-card',    dir: 'scale' },
    { sel: '.testimonial',     dir: 'up'    },
    { sel: '.process-step',    dir: 'up'    },
    { sel: '.roadmap-list li', dir: 'left'  },
    { sel: '.section-head',    dir: 'up'    },
    { sel: '.cta-band',        dir: 'scale' },
    { sel: '.info-item',       dir: 'left'  },
    { sel: '.faq-item',        dir: 'up'    },
    { sel: '.store-badge',     dir: 'up'    },
  ];

  autoReveal.forEach(({ sel, dir }) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      if (!el.classList.contains('reveal')) {
        el.classList.add('reveal');
        el.setAttribute('data-reveal', dir);
        el.style.animationDelay = (i * 0.09) + 's';
      }
    });
  });

  /* ---- Scroll reveal observer ---- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  /* ---- Animated stat counters ---- */
  document.querySelectorAll('[data-count]').forEach(el => {
    const cntObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const target   = parseFloat(el.dataset.count);
        const decimals = el.dataset.count.includes('.') ? el.dataset.count.split('.')[1].length : 0;
        const duration = 1600;
        const start    = performance.now();
        const step = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const v = target * (1 - Math.pow(1 - p, 4));
          el.textContent = decimals ? v.toFixed(decimals) : Math.floor(v).toLocaleString();
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = decimals ? target.toFixed(decimals) : target.toLocaleString();
        };
        requestAnimationFrame(step);
        cntObs.unobserve(el);
      });
    }, { threshold: 0.5 });
    cntObs.observe(el);
  });

  /* ---- Mouse parallax on hero visual ---- */
  const heroVisual = document.querySelector('.hero__visual');
  const bgGrid     = document.querySelector('.bg-grid');
  const bgRings    = document.querySelector('.bg-rings');

  if (heroVisual || bgGrid) {
    document.addEventListener('mousemove', (e) => {
      const cx = window.innerWidth  / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;
      if (heroVisual) heroVisual.style.transform = `translate(${dx * 10}px, ${dy * 8}px)`;
      if (bgGrid)     bgGrid.style.transform     = `translate(${dx * 4}px,  ${dy * 3}px)`;
    });
  }

  /* ---- Scroll parallax on bg-rings ---- */
  if (bgRings) {
    window.addEventListener('scroll', () => {
      bgRings.style.transform = `translateY(${window.scrollY * 0.25}px)`;
    }, { passive: true });
  }

  /* ---- 3D tilt on cards ---- */
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform   = `translateY(-8px) scale(1.012) rotateX(${-y*5}deg) rotateY(${x*5}deg)`;
      card.style.transition  = 'transform 0.08s ease, box-shadow 0.3s ease, border-color 0.3s ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform .35s cubic-bezier(0.22,1,0.36,1), box-shadow .35s ease, border-color .3s ease';
    });
  });

})();
