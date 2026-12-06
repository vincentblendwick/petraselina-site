(()=>{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  if (toggle) toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? 'Schließen' : 'Menü';
    document.body.style.overflow = open ? 'hidden' : '';
  });
  document.querySelectorAll('.nav__links a').forEach(a => a.addEventListener('click', () => {
    if (nav.classList.contains('is-open')) toggle.click();
  }));

  // Hinweisband schließen: nur auf dieser Seite. Vermerk im localStorage nur, wenn der Build data-key setzt (HINWEIS_MERKEN in build.py)
  const hinweis = document.querySelector('.hinweis');
  const hinweisX = hinweis && hinweis.querySelector('.hinweis__x');
  if (hinweisX) hinweisX.addEventListener('click', () => {
    document.documentElement.classList.add('hinweis-zu');
    if (hinweis.dataset.key) { try { localStorage.setItem(hinweis.dataset.key, '1'); } catch (e) {} }
    const brand = document.querySelector('.brand'); if (brand) brand.focus();
  });

  // Einblenden beim Erreichen – ohne Verzögerung
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  // Feld auf der Startseite: Ringe weichen zur Maus hin aus, je näher am Kern, desto mehr
  const field = [...document.querySelectorAll('[data-field]')];
  const hero = document.querySelector('.hero--home');
  if (hero && field.length && !reduce && matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      for (const f of field) { const k = parseFloat(f.dataset.field); f.style.translate = `${x * k * 2}px ${y * k * 2}px`; }
    });
    hero.addEventListener('pointerleave', () => field.forEach(f => f.style.translate = ''));
  }
  // während eines Zyklus (data-tag) zeigt das Raster den echten Stand und füllt sich nicht beim Scrollen
  const cycles = [...document.querySelectorAll('.days:not([data-tag])')].map(d => [d, [...d.querySelectorAll('.day')]]);

  // Scroll-gebundene Bewegung: sofort, ohne Nachlauf
  const marquees = [...document.querySelectorAll('.marquee')];
  const lights = [...document.querySelectorAll('[data-parallax]')];
  let ticking = false;
  const update = () => {
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle('is-scrolled', y > 12);
    // 21 Tage: füllen sich beim Scrollen, Tag für Tag
    for (const [d, days] of cycles) {
      const r = d.getBoundingClientRect();
      const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * .9 - r.top) / (vh * .55)));
      const n = Math.round(p * days.length);
      days.forEach((x, i) => x.classList.toggle('on', i < n));
    }
    if (!reduce) {
      for (const m of marquees) {
        const r = m.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        const p = (vh - r.top) / (vh + r.height);           // 0 → 1 beim Durchlaufen
        const dir = m.dataset.dir === 'right' ? 1 : -1;
        const track = m.firstElementChild;
        track.style.transform = `translate3d(${dir * (p * 0.45 * track.scrollWidth / 3) - (dir < 0 ? 0 : track.scrollWidth / 3)}px,0,0)`;
      }
      for (const l of lights) l.style.translate = `0 ${y * parseFloat(l.dataset.parallax)}px`;
    }
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();
