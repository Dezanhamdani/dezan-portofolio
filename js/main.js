const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Tahun di footer
const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

// Notifikasi singkat
const toast = $('.toast');
const notify = msg => {
  if (!toast) return;
  toast.textContent = msg; toast.classList.add('show');
  clearTimeout(notify.t); notify.t = setTimeout(() => toast.classList.remove('show'), 2200);
};

// Tema terang/gelap (disimpan di browser)
const root = document.documentElement;
try { const s = localStorage.getItem('tema'); if (s) root.dataset.theme = s; } catch (e) {}
$$('.theme-toggle').forEach(b => b.addEventListener('click', () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('tema', root.dataset.theme); } catch (e) {}
}));

// Bilah progres scroll
const bar = $('.progress');
if (bar) {
  const upd = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
  };
  addEventListener('scroll', upd, { passive: true }); upd();
}

// Angka statistik naik
if (!reduce) $$('[data-count]').forEach(el => {
  const target = +el.dataset.count, suffix = el.textContent.replace(/[0-9]/g, ''), t0 = performance.now();
  const step = now => {
    const t = Math.min((now - t0) / 900, 1);
    el.textContent = Math.round(target * t) + suffix;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

// Teks peran bergantian (efek mengetik)
const roleEl = $('#role');
if (roleEl && !reduce) {
  const roles = ['mengembangkan solusi digital.', 'membangun sistem informasi.', 'mendorong transformasi digital.', 'menciptakan inovasi teknologi.'];
  let i = 0, c = roles[0].length, del = true;
  (function tick() {
    const w = roles[i];
    roleEl.textContent = w.slice(0, c);
    if (del) { c--; if (c < 0) { del = false; i = (i + 1) % roles.length; c = 0; } }
    else { c++; if (c > roles[i].length) { del = true; c = roles[i].length; return setTimeout(tick, 1600); } }
    setTimeout(tick, del ? 35 : 70);
  })();
}

// Filter proyek
$$('.chip').forEach(ch => ch.addEventListener('click', () => {
  $$('.chip').forEach(x => x.classList.toggle('active', x === ch));
  const f = ch.dataset.filter;
  $$('.card').forEach(c => c.classList.toggle('hide', f !== 'semua' && c.dataset.cat !== f));
}));

// Salin email
const copy = $('#copy');
if (copy) copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(copy.dataset.email); notify('Alamat email disalin'); }
  catch (e) { notify(copy.dataset.email); }
});

// Menu HP
const toggle = $('.menu-toggle'), menu = $('#menu');
if (toggle && menu) {
  const setMenu = open => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
}

// Menu aktif sesuai bagian yang dilihat
const links = $$('#menu a[href^="#"]:not(.btn)');
if (links.length) {
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) io.observe(s); });
}

// Transisi halus saat pindah ke halaman proyek lain
document.addEventListener('click', e => {
  const a = e.target.closest('a[href$=".html"], a[href*=".html#"]');
  if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || reduce) return;
  e.preventDefault();
  document.body.classList.add('leaving');
  setTimeout(() => { location.href = a.href; }, 220);
});
addEventListener('pageshow', () => document.body.classList.remove('leaving'));