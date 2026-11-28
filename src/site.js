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
