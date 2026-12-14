/* Kshana: tabs and the breathing pause always work; everything below the reduced-motion check is the scroll show. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  let lenis = null;

  /* ---------- menu tabs (always) ---------- */
  const menu = $('.menu');
  const panels = $$('.mp');
  const tabs = $('.tabs');
  let showTab = () => {};
  if (menu && tabs && panels.length) {
    menu.classList.add('has-tabs');
    const btns = panels.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tab'; b.role = 'tab'; b.textContent = p.dataset.name;
      b.id = `tab-${i}`; b.setAttribute('aria-controls', `mp-${i}`); b.setAttribute('aria-selected', 'false'); b.tabIndex = -1;
      p.id = `mp-${i}`; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id);
      tabs.appendChild(b); return b;
    });
    showTab = (n, animate) => {
      btns.forEach((b, i) => { b.setAttribute('aria-selected', String(i === n)); b.tabIndex = i === n ? 0 : -1; });
      panels.forEach((p, i) => { p.hidden = i !== n; });
      if (animate && window.gsap && !reduce) gsap.fromTo($$('li', panels[n]), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.03, ease: 'power3.out', clearProps: 'transform' });
      if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 50);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => showTab(i, true));
      b.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
        showTab(n, true); btns[n].focus();
      });
    });
    showTab(0, false);
  }

  /* ---------- take a kshana: three slow breaths (always) ---------- */
  const overlay = $('#breath'), orb = $('.breath__orb'), tt = $('#breathT'), ss = $('#breathS');
  let timers = [], lastFocus = null;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const closeBreath = () => {
    timers.forEach(clearTimeout); timers = [];
    overlay.classList.remove('is-on'); orb.classList.remove('is-in');
    setTimeout(() => { overlay.hidden = true; }, 700);
    if (lenis) lenis.start();
    document.documentElement.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };
  const openBreath = () => {
    lastFocus = document.activeElement;
    overlay.hidden = false; void overlay.offsetWidth; overlay.classList.add('is-on');
    if (lenis) lenis.stop(); else document.documentElement.style.overflow = 'hidden';
    $('#breathX').focus();
    const IN = 3000, OUT = 3600; let t = 600;
    for (let k = 1; k <= 3; k++) {
      later(() => { tt.textContent = 'Breathe in'; ss.textContent = `${k} of 3`; orb.style.setProperty('--dur', `${IN}ms`); orb.classList.add('is-in'); }, t); t += IN;
      later(() => { tt.textContent = 'Breathe out'; orb.style.setProperty('--dur', `${OUT}ms`); orb.classList.remove('is-in'); }, t); t += OUT;
    }
    later(() => { tt.textContent = 'Now, the coffee.'; ss.textContent = ''; }, t);
    later(closeBreath, t + 2200);
  };
  $('#pauseBtn')?.addEventListener('click', openBreath);
  $('#breathX')?.addEventListener('click', closeBreath);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay && !overlay.hidden) closeBreath(); });

  /* ---------- scroll show ---------- */
  if (reduce || !hasGsap) return;
  const root = document.documentElement;
  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);

  const mnav = $('#mnav');
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : $(id);
      if (el === null) return;
      e.preventDefault();
      if (mnav) mnav.open = false;
      lenis.start();
      lenis.scrollTo(el, { offset: id === '#top' ? 0 : -70, duration: 1.6, force: true });
    }));
    if (mnav) {
      mnav.addEventListener('toggle', () => (mnav.open ? lenis.stop() : lenis.start()));
      document.addEventListener('click', (e) => { if (mnav.open && !mnav.contains(e.target)) mnav.open = false; });
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && mnav.open) mnav.open = false; });
    }
  }

  // split headings into words (mask reveal) and the manifesto into dim words
  $$('.split').forEach((h) => {
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  });
  const mani = $('#mani');
  if (mani) mani.innerHTML = mani.textContent.trim().split(/\s+/).map((w) => `<span class="mw">${w}</span>`).join(' ');
  gsap.set('.split .w > span, .hero__word i, .foot__word i', { y: 0, yPercent: 115 });

  // progress bar
  gsap.to('.bar', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // heading reveals
  $$('.split').forEach((h) => {
    gsap.to($$('.w > span', h), { yPercent: 0, duration: 1.2, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  /* ----- preloader then hero intro ----- */
  const small = () => innerWidth < 992;
  const n = { v: 0 };
  const numEl = $('#preN');
  const heroIntro = () => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero__word i', { yPercent: 0, duration: 1.2, stagger: 0.07 }, 0)
      .fromTo('.arch', { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 28px 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 28px 28px)', duration: 1.5, ease: 'expo.out' }, 0.1)
      .fromTo('.arch img', { scale: 1.5 }, { scale: 1.05, duration: 2, ease: 'power3.out' }, 0.1)
      .fromTo('.hero__deva', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.4 }, 0.2)
      .fromTo('.orb', { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 1.2, stagger: 0.15, ease: 'back.out(1.6)' }, 0.5)
      .fromTo('.badge', { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 1.2, ease: 'back.out(1.4)' }, 0.8)
      .fromTo(['.hero__sub', '.hero__hint'], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.9);
    tl.call(() => { $('.arch').style.clipPath = 'none'; });
  };
  const done = () => {
    if (lenis) lenis.start();
    $('.pre').style.display = 'none';
    ScrollTrigger.refresh();
  };
  const pre = gsap.timeline({ onComplete: done });
  pre.to(n, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: () => { numEl.textContent = Math.round(n.v); } })
    .to('.pre__core', { opacity: 0, scale: 0.9, duration: 0.45, ease: 'power2.in' })
    .to('.pre__half--t', { yPercent: -101, duration: 1, ease: 'expo.inOut' }, '>-0.05')
    .to('.pre__half--b', { yPercent: 101, duration: 1, ease: 'expo.inOut' }, '<')
    .call(heroIntro, null, '<0.25');

  /* ----- hero: the arch opens until the terrace fills the screen ----- */
  const arch = $('.arch');
  const stage = $('.hero__stage');
  const cover = () => { const r = arch.getBoundingClientRect(); const w = arch.offsetWidth, h = arch.offsetHeight; return Math.max(innerWidth / w, innerHeight / h) * 1.04; };
  const dy = () => { return stage.offsetHeight / 2 - arch.offsetTop; };
  const hero = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hero', start: 'top top', end: () => '+=' + Math.round(innerHeight * (small() ? 1 : 1.25)), pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true },
  });
  hero.to('.hero__word i', { yPercent: -125, stagger: 0.05, duration: 0.5 }, 0)
    .to('.hero__deva', { opacity: 0, scale: 1.25, duration: 0.5 }, 0)
    .to('.orb--a', { x: () => -innerWidth * 0.55, y: -90, scale: 0.5, duration: 0.7 }, 0)
    .to('.orb--b', { x: () => innerWidth * 0.55, y: -60, scale: 0.5, duration: 0.7 }, 0)
    .to(['.badge', '.hero__sub', '.hero__hint'], { opacity: 0, duration: 0.3 }, 0)
    .to(arch, { scale: cover, y: dy, borderRadius: 0, duration: 1 }, 0.05)
    .to('.arch__veil', { opacity: 1, duration: 0.4 }, 0.6)
    .fromTo('.arch__line', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.4 }, 0.7)
    .to({}, { duration: 0.35 });

  // pointer parallax on the orbs (desktop)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const qa = gsap.quickTo('.orb--a', 'xPercent', { duration: 0.8 }), qb = gsap.quickTo('.orb--b', 'xPercent', { duration: 0.8 });
    addEventListener('pointermove', (e) => { const k = e.clientX / innerWidth - 0.5; qa(k * -22); qb(k * 26); });
    // cursor dot
    const cur = $('.cursor');
    const mx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' }), my = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
    addEventListener('pointermove', (e) => { mx(e.clientX); my(e.clientY); });
    $$('a, button, summary').forEach((el) => { el.addEventListener('pointerenter', () => cur.classList.add('is-big')); el.addEventListener('pointerleave', () => cur.classList.remove('is-big')); });
    // magnetic buttons
    $$('.btn--big, .nav__cta').forEach((b) => {
      const bx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), by = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); bx((e.clientX - r.left - r.width / 2) * 0.3); by((e.clientY - r.top - r.height / 2) * 0.4); });
      b.addEventListener('pointerleave', () => { bx(0); by(0); });
    });
  }

  /* ----- ticker: drifts, speeds up with scroll ----- */
  const track = $('.ticker__track');
  let tx = 0, boost = 0;
  ScrollTrigger.create({ onUpdate: (s) => { boost = gsap.utils.clamp(-16, 16, s.getVelocity() / 130); } });
  gsap.ticker.add(() => {
    boost *= 0.92; tx -= 0.8 + Math.abs(boost);
    const half = track.scrollWidth / 2;
    if (tx <= -half) tx += half;
    gsap.set(track, { x: tx });
  });

  /* ----- manifesto: the words light up ----- */
  gsap.fromTo('.mw', { opacity: 0.13 }, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: '.mani__text', start: 'top 82%', end: 'bottom 52%', scrub: true } });
  gsap.fromTo('.mani__tiger', { opacity: 0, rotation: -14, scale: 0.7 }, { opacity: 1, rotation: 0, scale: 1, duration: 1.4, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.mani__tiger', start: 'top 90%' } });

  /* ----- the house: horizontal reel ----- */
  const reel = $('.reel'), rtrack = $('.reel__track');
  reel.classList.add('is-pinned');
  const dist = () => Math.max(0, rtrack.scrollWidth - innerWidth + 24);
  const panelsEls = $$('.panel');
  const rn = $('#reelN');
  const slide = gsap.to(rtrack, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: reel, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (s) => { rn.textContent = String(Math.min(panelsEls.length, Math.round(s.progress * (panelsEls.length - 1)) + 1)).padStart(2, '0'); } },
  });
  panelsEls.forEach((p) => {
    gsap.fromTo($('img', p), { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
    gsap.fromTo(p, { rotation: 2.5, y: 30 }, { rotation: 0, y: 0, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left 105%', end: 'left 60%', scrub: true } });
  });

  /* ----- the pour ----- */
  $$('.card').forEach((c, i) => {
    gsap.from(c, { y: 90, opacity: 0, rotation: i % 2 ? 4 : -4, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%' } });
    gsap.fromTo($('.card__img img', c), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ----- menu ----- */
  gsap.from('.menu__lead, .tabs', { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.menu__lead', start: 'top 90%' } });
  gsap.from($$('.mp:not([hidden]) li'), { y: 24, opacity: 0, duration: 0.8, stagger: 0.04, ease: 'power3.out', scrollTrigger: { trigger: '.panels', start: 'top 85%' } });

  /* ----- pause ----- */
  gsap.fromTo('.pause__sun', { yPercent: 12, rotation: -4, scale: 0.9 }, { yPercent: -6, rotation: 2, scale: 1, ease: 'none', scrollTrigger: { trigger: '.pause', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.pause__copy > :not(h2)', { y: 30, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.pause__copy', start: 'top 80%' } });

  /* ----- visit + footer ----- */
  gsap.from('.visit__col > *, .facts > div', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.visit__grid', start: 'top 85%' } });
  gsap.to('.foot__word i', { yPercent: 0, duration: 1.3, stagger: 0.07, ease: 'power4.out', scrollTrigger: { trigger: '.foot__word', start: 'top 92%' } });
  gsap.from('.foot__tiger', { rotation: -20, scale: 0.6, opacity: 0, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });

  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh);
  $$('img').forEach((i) => { if (!i.complete) i.addEventListener('load', refresh, { once: true }); });
})();
