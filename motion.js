/* Kshana motion: Lenis smooth scroll + GSAP ScrollTrigger, breathing-paced.
   Everything is visible without this file; it only adds motion. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);

  const SLOW = 'power3.out';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => gsap.utils.toArray(s, c);

  // smooth scroll
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : document.querySelector(id);
      if (el === null) return;
      e.preventDefault();
      if (nm && nm.open) nm.open = false;
      lenis.start();
      lenis.scrollTo(el, { offset: id === '#top' ? 0 : -76, duration: 1.8, force: true });
    }));
    // native sideways shelf keeps its own wheel and touch
    $$('.shelf').forEach((s) => s.setAttribute('data-lenis-prevent', ''));
    // rest while the breathing dialog or the menu sheet is open
    const dlg = $('#pause');
    const nm = $('.nav__menu');
    const sync = () => { (dlg.open || (nm && nm.open && getComputedStyle(nm).display !== 'none')) ? lenis.stop() : lenis.start(); };
    new MutationObserver(sync).observe(dlg, { attributes: true, attributeFilter: ['open'] });
    dlg.addEventListener('close', sync);
    if (nm) nm.addEventListener('toggle', sync);
  }

  // helpers
  const words = (el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
    const sp = $$('.w > span', el);
    gsap.set(sp, { y: 0, yPercent: 115 });
    return sp;
  };
  const done = function () {
    this.targets().forEach((t) => { t.classList.remove('rv'); gsap.set(t, { clearProps: 'opacity,transform' }); });
  };
  const rise = (targets, trigger, extra = {}) => gsap.to(targets, {
    opacity: 1, y: 0, duration: 1.4, ease: SLOW, stagger: 0.14, onComplete: done,
    scrollTrigger: { trigger, start: 'top 82%', once: true }, ...extra,
  });
  const headline = (h, trigger) => gsap.to(words(h), {
    yPercent: 0, duration: 1.5, ease: 'power4.out', stagger: 0.09,
    scrollTrigger: { trigger: trigger || h, start: 'top 85%', once: true },
  });
  const tag = (sel) => $$(sel).forEach((e) => e.classList.add('rv'));

  // 1. hero: the headline rises word by word, the rest settles in, the window drifts
  const h1 = $('.hero h1');
  words(h1);
  const heroKids = $$('.hero > .container > div:first-child > :not(h1)');
  heroKids.forEach((e) => e.classList.add('rv'));
  gsap.timeline({ defaults: { ease: SLOW }, delay: 0.15 })
    .fromTo('.hero h1 .w > span', { yPercent: 115 }, { yPercent: 0, duration: 1.8, ease: 'power4.out', stagger: 0.14 }, 0.1)
    .to(heroKids, { opacity: 1, y: 0, duration: 1.6, stagger: 0.18, onComplete: done }, 0.5);
  const heroScrub = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 };
  gsap.to('.hero .window', { y: -56, ease: 'none', scrollTrigger: heroScrub });
  gsap.to('.hero > .container > div:first-child', { y: 36, ease: 'none', scrollTrigger: heroScrub });
  gsap.to('.beams', { y: 120, ease: 'none', scrollTrigger: heroScrub });

  // 2. the bow draws itself, the water wakes
  const wood = $('.bow .wood');
  const len = wood.getTotalLength();
  gsap.set(wood, { strokeDasharray: len, strokeDashoffset: len });
  gsap.to(wood, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.bow', start: 'top 80%', end: 'center 50%', scrub: 1, onLeave: () => gsap.set(wood, { clearProps: 'strokeDasharray,strokeDashoffset' }) } });
  gsap.fromTo('.bow .flow', { opacity: 0 }, { opacity: (i) => (i ? 0.6 : 1), duration: 2, stagger: 0.4, ease: 'power2.out', scrollTrigger: { trigger: '.bow', start: 'top 55%', once: true } });
  $('.bow p').classList.add('rv');
  rise('.bow p', '.bow p', { scrollTrigger: { trigger: '.bow p', start: 'top 88%', once: true } });

  // 3. the house: arches open like dawn, photographs drift inside them
  const houseT = $('#house-title');
  headline(houseT);
  tag('.house__head p');
  rise('.house__head p', '.house__head');
  $$('.moment').forEach((m, i) => {
    const frame = $('.frame', m);
    const img = $('img', frame);
    const st = { trigger: m, start: 'top 82%', once: true };
    gsap.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 2, ease: 'expo.out', delay: i % 3 * 0.1, scrollTrigger: st, onComplete: () => gsap.set(frame, { clearProps: 'clipPath' }) });
    if (img) {
      gsap.fromTo(img, { scale: 1.3 }, { scale: 1.12, duration: 2.4, ease: 'power2.out', scrollTrigger: st });
      gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: 1 } });
    }
    const bits = $$('time, p', m);
    bits.forEach((b) => b.classList.add('rv'));
    gsap.to(bits, { opacity: 1, y: 0, duration: 1.4, ease: SLOW, stagger: 0.12, delay: 0.5, onComplete: done, scrollTrigger: st });
  });

  // 4. menu: the cards settle one by one (drink only, eat stays untouched)
  headline($('#menu-title'));
  tag('.menu__head p, .switch');
  rise('.menu__head p, .switch', '.menu__head', { stagger: 0.18 });
  tag('#drink .card');
  rise('#drink .card', '#drink', { stagger: 0.12, scrollTrigger: { trigger: '#drink', start: 'top 88%', once: true } });

  // 5. praised: the real 4.4 counts up, picks rise
  const score = $('.score');
  const num = score.firstChild;
  const target = parseFloat(num.nodeValue);
  if (num.nodeType === 3 && !isNaN(target)) {
    const o = { v: 0 };
    num.nodeValue = (0).toFixed(1);
    ScrollTrigger.create({ trigger: score, start: 'top 80%', once: true, onEnter: () => gsap.to(o, { v: target, duration: 2.6, ease: 'power2.out', onUpdate: () => { num.nodeValue = o.v.toFixed(1); }, onComplete: () => { num.nodeValue = String(target); } }) });
  }
  tag('.praised small, .pick, .praised__note');
  rise('.praised small', score);
  headline($('#praised-title'));
  rise('.pick', '.picks', { stagger: 0.2, scrollTrigger: { trigger: '.picks', start: 'top 88%', once: true } });
  rise('.praised__note', '.praised__note', { scrollTrigger: { trigger: '.praised__note', start: 'top 92%', once: true } });

  // 6. welcome, visit, footer: quiet reveals
  headline($('#welcome-title'));
  tag('.group');
  rise('.group', '.groups', { stagger: 0.16, scrollTrigger: { trigger: '.groups', start: 'top 85%', once: true } });
  headline($('#visit-title'));
  tag('.visit address, .visit .actions, .facts > div');
  rise('.visit address, .visit .actions', '.visit', { stagger: 0.18 });
  rise('.facts > div', '.facts', { stagger: 0.14, scrollTrigger: { trigger: '.facts', start: 'top 88%', once: true } });
  tag('.footer__mark, .footer ul');
  rise('.footer__mark, .footer ul', '.footer', { scrollTrigger: { trigger: '.footer', start: 'top 92%', once: true } });

  // signature: the lake at dusk. The arch of the night photograph opens as you scroll
  const nightWords = words($('#night-title'));
  const open = 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)';
  const shut = 'inset(16% 22% 24% 22% round 400px 400px 0px 0px)';
  const mm = gsap.matchMedia();
  mm.add('(min-width: 60.01rem) and (min-height: 600px)', () => {
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.night', start: 'top 72px', end: '+=120%', pin: true, scrub: 1.2, anticipatePin: 1 },
    });
    tl.fromTo('.night > .frame', { clipPath: shut }, { clipPath: open, duration: 3 })
      .fromTo('.night > .frame img', { scale: 1.35 }, { scale: 1, duration: 3 }, 0)
      .fromTo(nightWords, { yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: 0.25, ease: 'power3.out' }, 1.8)
      .to('.night p', { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }, 2.8)
      .to({}, { duration: 0.8 });
  });
  mm.add('(max-width: 60rem), (max-height: 599px)', () => {
    gsap.fromTo('.night > .frame', { clipPath: shut }, { clipPath: open, ease: 'none', scrollTrigger: { trigger: '.night', start: 'top 85%', end: 'top 10%', scrub: 1 } });
    gsap.fromTo('.night > .frame img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.night', start: 'top 85%', end: 'bottom 60%', scrub: 1 } });
    gsap.fromTo(nightWords, { yPercent: 115 }, { yPercent: 0, duration: 1.4, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.night', start: 'top 40%', once: true } });
    gsap.to('.night p', { opacity: 1, y: 0, duration: 1.4, ease: SLOW, delay: 0.5, scrollTrigger: { trigger: '.night', start: 'top 40%', once: true } });
  });

  // images shift the layout: refresh when they land
  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh);
  document.querySelectorAll('img').forEach((i) => { if (!i.complete) i.addEventListener('load', refresh, { once: true }); });
})();
