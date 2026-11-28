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

// Hiệu ứng chuyển động: tắt hẳn nếu người xem bật "giảm chuyển động".
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  // Hiện dần khi cuộn tới. Phần tử đang nằm trong màn hình thì hiện ngay, không nháy.
  const items = [...document.querySelectorAll('.sec>h2, .proj, .pcard, .about, .grid>.card, .grid>h2, .skills>ul li, .contact li, .detail .gallery img, .detail .prose>*')];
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

  // Con mèo nghiêng nhẹ theo chuột.
  const hero = document.querySelector('.hero'), cat = document.querySelector('.kitten');
  if (hero && cat && matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', e => {
      const r = cat.getBoundingClientRect(), x = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      cat.style.setProperty('--tilt', `${(x * 14).toFixed(2)}deg`);
    });
    hero.addEventListener('pointerleave', () => cat.style.setProperty('--tilt', '0deg'));
  }
}
