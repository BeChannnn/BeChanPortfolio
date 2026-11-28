// Đánh dấu mục đang đọc + phóng to ảnh khi bấm.
const links = [...document.querySelectorAll('[data-nav]')], secs = [...document.querySelectorAll('[data-sec]')];
if (secs.length) {
  const set = id => links.forEach(a => a.classList.toggle('on', a.dataset.nav === id));
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && set(e.target.id)), { rootMargin: '-30% 0px -60% 0px' });
  secs.forEach(s => io.observe(s));
} else links.filter(a => a.dataset.nav === 'projects').forEach(a => a.classList.add('on'));
const lb = document.getElementById('lb');
document.addEventListener('click', e => {
  const i = e.target.closest('img[data-zoom]');
  if (i && lb.showModal) { lb.firstElementChild.src = i.src; lb.firstElementChild.alt = i.alt; lb.showModal(); }
  else if (e.target === lb || e.target.parentNode === lb) lb.close();
});

// Menu: thêm bóng đổ khi đã cuộn xuống.
const nav = document.querySelector('.nav');
const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Băng trượt dự án: nút trước/sau + chấm chỉ vị trí.
document.querySelectorAll('.group').forEach(g => {
  const track = g.querySelector('.carousel'), dots = g.querySelector('.dots'), btns = g.querySelectorAll('.car-btn');
  if (!track) return;
  const cards = [...track.children];
  const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth);
  const pages = () => Math.max(1, Math.round((track.scrollWidth - track.clientWidth) / step()) + 1);
  const draw = () => {
    const n = pages(), cur = Math.min(n - 1, Math.round(track.scrollLeft / step()));
    if (dots.children.length !== n) dots.innerHTML = n > 1 ? Array.from({ length: n }, (_, i) => `<button type="button" tabindex="-1" aria-label="${i + 1}"></button>`).join('') : '';
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === cur));
    btns[0].disabled = track.scrollLeft < 4; btns[1].disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4;
    g.querySelector('.car-nav').style.visibility = n > 1 ? '' : 'hidden';
  };
  btns.forEach(b => b.addEventListener('click', () => track.scrollBy({ left: step() * +b.dataset.dir })));
  dots.addEventListener('click', e => { const i = [...dots.children].indexOf(e.target); if (i >= 0) track.scrollTo({ left: i * step() }); });
  track.addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
  addEventListener('resize', draw); draw();
});

// Dòng nghề nghiệp tự gõ rồi xoá, lần lượt từng vai trò.
const motion = matchMedia('(prefers-reduced-motion: no-preference)').matches;
const word = document.querySelector('.role-word');
if (word && motion) {
  let roles = []; try { roles = JSON.parse(word.dataset.roles); } catch {}
  if (roles.length > 1) {
    let r = 0, n = roles[0].length, del = false;
    const tick = () => {
      const full = roles[r];
      if (!del && n === full.length) { del = true; return setTimeout(tick, 1800); }
      if (del && n === 0) { del = false; r = (r + 1) % roles.length; return setTimeout(tick, 250); }
      n += del ? -1 : 1; word.textContent = roles[r].slice(0, n);
      setTimeout(tick, del ? 40 : 80);
    };
    setTimeout(tick, 2600);
  }
}

// Phản hồi khi chạm: gợn sóng trên nút/thẻ, pháo màu nhỏ tại chỗ chạm, thẻ nảy nhẹ.
const COLORS = ['#FFD43B', '#FF8A3D', '#22B8A7', '#FF6FA5'];
document.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  const host = e.target.closest('.btn, .car-btn, .ctile, .acc summary, .skills>ul li, .nav nav a');
  if (host) {
    const r = host.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2.2, s = document.createElement('span');
    s.className = 'ripple'; s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.style.overflow = 'hidden'; host.appendChild(s); setTimeout(() => s.remove(), 650);
  }
  if (!motion) return;
  const card = e.target.closest('.proj, .pcard, .card, .stats li, .tilt-card');
  if (card) { card.classList.remove('tap'); void card.offsetWidth; card.classList.add('tap'); setTimeout(() => card.classList.remove('tap'), 400); }
  if (host || card || e.target.closest('a, button, summary, img[data-zoom]')) {
    const b = document.createElement('div'); b.className = 'burst'; b.style.left = e.clientX + 'px'; b.style.top = e.clientY + 'px';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + Math.random() * .4, d = 26 + Math.random() * 22, p = document.createElement('i');
      p.style.cssText = `background:${COLORS[i % 4]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px`; b.appendChild(p);
    }
    document.body.appendChild(b); setTimeout(() => b.remove(), 650);
  }
}, { passive: true });

if (motion) {
  // Hiện dần khi cuộn tới. Phần tử đang nằm trong màn hình thì hiện ngay, không nháy.
  const items = [...document.querySelectorAll('.sec>h2, .sub, .proj, .group .carousel, .school .pcard, .about>*, .stats li, .timeline .card, .skills>ul li, .acc, .contact li, .detail .gallery img, .detail .prose>*')];
  const show = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); show.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  items.forEach(el => {
    const sib = [...el.parentNode.children].filter(c => c.tagName === el.tagName).indexOf(el);
    el.style.setProperty('--d', `${Math.min(sib, 6) * 70}ms`);
    el.classList.add('reveal');
    if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); else show.observe(el);
  });
  // Khi nhảy thẳng tới một mục (bấm menu), hiện luôn những phần đã bị lướt qua.
  let tick = 0;
  addEventListener('scroll', () => tick || (tick = requestAnimationFrame(() => {
    tick = 0;
    for (const el of items) if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) { el.classList.add('in'); show.unobserve(el); }
  })), { passive: true });

  // Thẻ con mèo nghiêng theo chuột.
  const hero = document.querySelector('.hero'), tc = document.querySelector('.hero-art .tilt-card');
  if (hero && tc && matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', e => {
      const r = tc.getBoundingClientRect(), x = (e.clientX - (r.left + r.width / 2)) / innerWidth, y = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      tc.style.transform = `perspective(900px) rotateY(${(x * 18).toFixed(2)}deg) rotateX(${(-y * 14).toFixed(2)}deg)`;
    });
    hero.addEventListener('pointerleave', () => { tc.style.transform = ''; });
  }
}
