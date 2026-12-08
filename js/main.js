/* Dymatec Sàrl — interactions (v9) */
(() => {
  'use strict';
  // Adresse d'envoi du formulaire (Formspree, Web3Forms...). Vide = ouverture du logiciel de messagerie.
  const FORM_ENDPOINT = 'https://formsubmit.co/ajax/info@dymatec.ch';
  const EMAIL = 'info@dymatec.ch';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* En-tête : blanc dès qu'on quitte la photo */
  const hdr = $('#hdr');
  const mbar = $('#mbar');
  let inForm = false;
  const onScroll = () => {
    hdr.classList.toggle('is-solid', scrollY > 40);
    mbar.classList.toggle('is-off', scrollY < 300 || inForm);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Menu mobile */
  const burger = $('#burger'); const nav = $('#nav');
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open); hdr.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* Réalisations : voir plus + visionneuse */
  const worksEl = $('#works'); const more = $('#more');
  if (more) more.addEventListener('click', () => {
    const open = worksEl.classList.toggle('is-open');
    more.textContent = open ? 'Voir moins' : 'Voir plus de photos';
  });
  const lb = $('#lb'); const lbImg = $('#lb-img'); const lbCap = $('#lb-cap');
  const items = $$('.work'); let cur = 0;
  const vis = () => items.filter((w) => getComputedStyle(w).display !== 'none');
  const show = (i) => {
    const list = vis(); cur = (i + list.length) % list.length;
    const img = $('img', list[cur]); lbImg.src = img.src; lbImg.alt = img.alt;
    lbCap.textContent = `${img.dataset.cap} — ${img.alt}`;
  };
  items.forEach((w) => $('button', w).addEventListener('click', () => { show(vis().indexOf(w)); lb.showModal(); }));
  if (lb) {
  $('#lb-x').addEventListener('click', () => lb.close());
  $('#lb-prev').addEventListener('click', () => show(cur - 1));
  $('#lb-next').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  }

  /* Formulaire */
  const form = $('#devis'); const sel = $('#f-service'); const out = $('#f-out');
  if (form) {
  $$('[data-service]').forEach((a) => a.addEventListener('click', () => { sel.value = a.dataset.service; }));
  const say = (m, c) => { out.textContent = m; out.className = 'f-msg ' + (c || ''); };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if ($('#f-web').value) return;
    let bad = null;
    ['#f-nom', '#f-tel', '#f-service', '#f-msg'].map((s) => $(s)).forEach((el) => {
      const ko = !el.value.trim(); el.classList.toggle('is-bad', ko); if (ko && !bad) bad = el;
    });
    const em = $('#f-email');
    const emKo = em.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value);
    em.classList.toggle('is-bad', !!emKo); if (emKo && !bad) bad = em;
    if (bad) { say('Merci de compléter les champs marqués d’un astérisque.', 'ko'); bad.focus(); return; }
    const d = Object.fromEntries(new FormData(form));
    const service = sel.options[sel.selectedIndex].text;
    if (FORM_ENDPOINT) {
      try {
        const btn = form.querySelector('[type=submit]'); if (btn) btn.disabled = true;
        say('Envoi en cours…');
        const payload = { Nom: d.nom, 'Téléphone': d.tel, 'E-mail': d.email || '-', Service: service, Message: d.message,
          _subject: 'Demande de devis - ' + service + ' - ' + d.nom, _template: 'table', _captcha: 'false' };
        if (d.email) payload._replyto = d.email;
        const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
        if (btn) btn.disabled = false;
        const j = await r.json().catch(() => ({}));
        if (!r.ok || String(j.success) !== 'true') throw new Error();
        form.reset(); say('Merci, votre demande a bien été envoyée.', 'ok'); return;
      } catch (_) { const btn = form.querySelector('[type=submit]'); if (btn) btn.disabled = false; say(`L’envoi a échoué. Appelez-nous au +41 78 686 27 14 ou écrivez à ${EMAIL}.`, 'ko'); return; }
    }
    const body = `Nom : ${d.nom}\nTéléphone : ${d.tel}\nE-mail : ${d.email || '-'}\nService : ${service}\n\n${d.message}`;
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Demande de devis - ' + service)}&body=${encodeURIComponent(body)}`;
    say('Votre messagerie s’ouvre avec la demande préremplie.', 'ok');
  });
  $$('input,select,textarea', form).forEach((el) => el.addEventListener('input', () => el.classList.remove('is-bad')));
  new IntersectionObserver((en) => { inForm = en[0].isIntersecting; onScroll(); }, { threshold: 0.2 }).observe($('#devis-form'));
  }

  /* Compteur 125+ */
  const counter = $('[data-count]');
  const count = () => {
    const to = +counter.dataset.count; const t0 = performance.now();
    const tick = (t) => { const k = Math.min(1, (t - t0) / 1400); counter.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };

  /* Apparitions */
  const els = $$('.rv');
  if (calm || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    const sib = [...el.parentElement.children].filter((c) => c.classList.contains('rv'));
    el.style.transitionDelay = Math.min(sib.indexOf(el), 4) * 90 + 'ms';
    el.classList.add('in'); io.unobserve(el);
    if (el.classList.contains('duo')) count();
  }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
})();

/* Services en slider : onglets, flèches, glisser */
(() => {
  const list = document.getElementById('svc-list'); if (!list) return;
  const slides = [...list.children];
  const tabs = [...document.querySelectorAll('.svc-tabs button')];
  let cur = 0;
  const go = (i) => { cur = (i + slides.length) % slides.length; list.scrollTo({ left: slides[cur].offsetLeft - slides[0].offsetLeft, behavior: 'smooth' }); };
  const mark = (i) => { cur = i; tabs.forEach((t, k) => t.setAttribute('aria-selected', String(k === i))); const bx = tabs[i].parentElement; bx.scrollTo({ left: bx.scrollLeft + tabs[i].getBoundingClientRect().left - bx.getBoundingClientRect().left - 20, behavior: 'smooth' }); };
  tabs.forEach((t, k) => t.addEventListener('click', () => go(k)));
  document.getElementById('svc-prev').addEventListener('click', () => go(cur - 1));
  document.getElementById('svc-next').addEventListener('click', () => go(cur + 1));
  let raf;
  list.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const i = Math.round(list.scrollLeft / (list.clientWidth + 40)); if (i !== cur) mark(i); }); }, { passive: true });
  list.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
})();

/* v13 : animations au défilement, ligne du hero, parallaxe, slider */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const $$ = (s) => [...document.querySelectorAll(s)];
  document.documentElement.classList.add('anim');
  const tag = (sel, type, step = 4) => $$(sel).forEach((el, i) => { el.dataset.an = type; el.style.setProperty('--i', i % step); });
  tag('.duo img', 'up', 2); tag('.work', 'wipe'); tag('.val-list li', 'left', 3); tag('.ring', 'pop', 3);
  const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('[data-an]').forEach((el) => io.observe(el));
  const hero = document.querySelector('.hero');
  requestAnimationFrame(() => requestAnimationFrame(() => hero && hero.classList.add('ready')));
  const bg = document.querySelector('.hero-bg'); let busy = false;
  if (bg) addEventListener('scroll', () => { if (busy) return; busy = true; requestAnimationFrame(() => { const y = Math.min(scrollY, 1000); bg.style.translate = `0 ${y * 0.28}px`; busy = false; }); }, { passive: true });
  const list = document.getElementById('svc-list');
  if (list) {
    const slides = [...list.children]; let seen = false;
    const mark = () => { if (!seen) return; const i = Math.round(list.scrollLeft / (list.clientWidth + 40)); slides.forEach((s, j) => s.classList.toggle('is-active', j === i)); };
    new IntersectionObserver((en) => { if (en[0].isIntersecting && !seen) { seen = true; mark(); } }, { threshold: 0.3 }).observe(list);
    list.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
  }
})();

/* v15 : encore plus de mouvement */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const $ = (s) => document.querySelector(s); const $$ = (s) => [...document.querySelectorAll(s)];
  /* Titres : mots qui montent depuis un masque */
  const split = (el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w, k) => `<span class="w" aria-hidden="true"><span style="--k:${k}">${w}</span></span>`).join(' ');
    el.classList.add('words');
  };
  $$('.hero h1, .phero h1, main h2').forEach(split);
  const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.words, .svc-tabs button, .f-row, .devis form > *, .ftr-in > *, .teaser .pill').forEach((el, i) => { if (!el.classList.contains('words')) { el.classList.add('pp'); } io.observe(el); });
  $$('.svc-tabs button').forEach((b, i) => b.style.setProperty('--i', i));
  document.documentElement.classList.add('loaded');
  /* Barre de progression de lecture */
  const bar = document.createElement('div'); bar.className = 'prog'; document.body.appendChild(bar);
  /* Parallaxe : photos du duo et bandeau réalisations */
  const duoA = $('.duo-a'), duoB = $('.duo-b'), teaser = $('.teaser'), stat = $('.duo-stat');
  let busy = false;
  const tick = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    const rel = (el) => { const r = el.getBoundingClientRect(); return (r.top + r.height / 2 - innerHeight / 2) / innerHeight; };
    if (duoA) { const k = rel(duoA); duoA.style.translate = `0 ${k * -40}px`; duoB.style.translate = `0 ${k * 40}px`; if (stat) stat.style.translate = `0 ${k * -70}px`; }
    if (teaser) teaser.style.backgroundPositionY = `${50 + rel(teaser) * 30}%`;
    busy = false;
  };
  addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(tick); } }, { passive: true }); tick();
  /* Slider : défilement automatique toutes les 6 s, stoppé dès que le visiteur interagit */
  const list = $('#svc-list'), next = $('#svc-next'), svc = $('#services');
  if (list && next) {
    let stop = false, vis = false;
    ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach((ev) => svc.addEventListener(ev, () => { stop = true; }, { passive: true }));
    let hover = false; list.addEventListener('mouseenter', () => { hover = true; }); list.addEventListener('mouseleave', () => { hover = false; });
    new IntersectionObserver((en) => { vis = en[0].isIntersecting; }, { threshold: 0.6 }).observe(list);
    setInterval(() => { if (!stop && vis && !hover && !document.hidden) next.click(); }, 6000);
  }
})();
