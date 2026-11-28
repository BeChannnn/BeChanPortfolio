// Dựng website tĩnh: đọc content/ -> ghi ra dist/. Bạn không cần sửa file này để cập nhật nội dung.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import matter from 'gray-matter'; import { marked } from 'marked'; import { imageSize } from 'image-size';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...a) => path.join(ROOT, ...a), DIST = P('dist');
const HOME_SHOTS = 3; // số ảnh hiện trên trang chủ cho mỗi game (ảnh đại diện + ảnh trong images/)
const S = {
  en: { nav: ['About', 'Projects', 'Experience', 'Skills', 'Contact'], hire: 'Contact me', featured: 'Featured projects', school: 'Graduation project', scroll: 'Scroll down · Scroll down · ', prev: 'Previous', next: 'Next', view: 'View projects', cv: 'Download CV', more: 'More projects', details: 'View details', back: '← All projects', shots: 'Screenshots', email: 'Email', phone: 'Phone', linkedin: 'LinkedIn', nf: 'Page not found', home: 'Back to home' },
  vi: { nav: ['Giới thiệu', 'Dự án', 'Kinh nghiệm', 'Kỹ năng', 'Liên hệ'], hire: 'Liên hệ', featured: 'Dự án nổi bật', school: 'Đồ án tốt nghiệp', scroll: 'Cuộn xuống · Cuộn xuống · ', prev: 'Trước', next: 'Sau', view: 'Xem dự án', cv: 'Tải CV', more: 'Dự án khác', details: 'Xem chi tiết', back: '← Tất cả dự án', shots: 'Hình ảnh', email: 'Email', phone: 'Điện thoại', linkedin: 'LinkedIn', nf: 'Không tìm thấy trang', home: 'Về trang chủ' },
};
const IDS = ['about', 'projects', 'experience', 'skills', 'contact'];
let ORDER = IDS; // thứ tự mục, lấy từ content/site.yml
// Đọc content/site.yml (thứ tự mục + thứ tự dự án do trang /admin ghi ra).
function loadSite() {
  const f = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'content', 'site.yml'); if (!fs.existsSync(f)) return {};
  try { return matter('---\n' + fs.readFileSync(f, 'utf8') + '\n---\n').data || {}; } catch { console.warn('⚠ content/site.yml lỗi định dạng, dùng mặc định'); return {}; }
}
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Tách chữ thành từng ký tự (giữ dấu tiếng Việt) để làm hiệu ứng; trình đọc màn hình vẫn đọc nguyên câu qua aria-label.
const seg = new Intl.Segmenter('vi', { granularity: 'grapheme' });
const split = (s, start = 0) => { let i = start; return String(s ?? '').split(' ').map(w => `<span class="w">${[...seg.segment(w)].map(g => `<span class="ch" style="--i:${i++}">${esc(g.segment)}</span>`).join('')}</span>`).join(' '); };
const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true });
const isImg = f => /\.(webp|png|jpe?g|gif|avif)$/i.test(f);
let ctx = { slug: null, dir: null };
marked.use({ renderer: { image({ href, text }) {
  let src = href, w, h;
  if (ctx.slug && !/^(https?:|\/)/.test(href)) { src = `/projects/${ctx.slug}/${href}`; try { ({ width: w, height: h } = imageSize(fs.readFileSync(path.join(ctx.dir, href)))); } catch { console.warn(`⚠ Không thấy ảnh ${href} trong dự án ${ctx.slug}`); } }
  return `<img src="${esc(src)}" alt="${esc(text)}" loading="lazy" ${w ? `width="${w}" height="${h}"` : ''} class="${w / h > 1.2 ? 'wide' : ''}" data-zoom>`;
} } });
const md = (s, c = { slug: null }) => { ctx = c; return marked.parse(s, { async: false }).replace(/<a href="(https?:)/g, '<a target="_blank" rel="noopener" href="$1'); };
const cards = h => h.replace(/<h3[\s\S]*?(?=<h3|<h2|$)/g, m => `<div class="card">${m}</div>`);
const img = (f, cls = '') => { const d = imageSize(fs.readFileSync(f)); return { w: d.width, h: d.height, wide: d.width / d.height > 1.2 }; };
const tag = (url, f, alt, extra = '') => { const i = img(f); return `<img src="${url}" alt="${esc(alt)}" width="${i.w}" height="${i.h}" loading="lazy" class="${i.wide ? 'wide' : ''}" ${extra}>`; };

function loadProjects() {
  const root = P('content', 'projects'); if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory() && !/^[_.]/.test(d.name)).flatMap(d => {
    const dir = path.join(root, d.name), idx = path.join(dir, 'index.md');
    if (!fs.existsSync(idx)) { console.warn(`⚠ Bỏ qua ${d.name}: thiếu index.md`); return []; }
    const { data, content } = matter(fs.readFileSync(idx, 'utf8'));
    const imgDir = path.join(dir, 'images');
    // Ảnh chụp màn hình: theo danh sách "gallery" (trang /admin) nếu có, không thì lấy hết thư mục images/.
    const listed = (Array.isArray(data.gallery) ? data.gallery : []).map(x => String(x).replace(/^\.?\/?images\//, '')).filter(x => fs.existsSync(path.join(imgDir, x)));
    const images = listed.length ? listed : fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter(isImg).sort(natural) : [];
    const cover = data.cover && fs.existsSync(path.join(dir, data.cover)) ? data.cover : null;
    if (!cover) console.warn(`⚠ ${d.name}: chưa có ảnh đại diện (cover)`);
    return [{ slug: d.name, dir, title: data.title || d.name, summary: data.summary || '', role: data.role, tag: data.tag, order: Number(data.order ?? 999), featured: data.featured === true, company: data.company, group: data.group, links: data.links || [], video: data.video, cover, images, body: content }];
  }).sort((a, b) => a.order - b.order || natural(a.title, b.title));
}
const shotsOf = p => [...(p.cover ? [p.cover] : []), ...p.images.map(f => 'images/' + f)];
const urlOf = (p, f) => `/projects/${p.slug}/${f}`;
const btns = (p, t, detail = true) => `<div class="btns">${detail ? `<a class="btn" href="/projects/${p.slug}/">${t.details}</a>` : ''}${p.links.map(l => `<a class="btn ghost" target="_blank" rel="noopener" href="${esc(l.url)}">${esc(l.label)} ↗</a>`).join('')}</div>`;
const meta = p => `${p.tag ? `<p class="tag">${esc(p.tag)}</p>` : ''}`;

function video(v) {
  if (!v) return ''; const y = String(v).match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return y ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${y[1]}" title="Video" allowfullscreen loading="lazy"></iframe></div>` : `<video class="video" src="${esc(v)}" controls preload="metadata"></video>`;
}
function layout({ t, lang, name, title, desc, body, nav }) {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="theme-color" content="#FFF8EC"><link rel="stylesheet" href="/assets/style.css"></head><body><header class="nav"><div class="wrap"><a class="brand" href="/">${esc(name)}</a><nav>${ORDER.filter(id => id !== 'contact').map(id => `<a href="/#${id}" data-nav="${id}">${t.nav[IDS.indexOf(id)]}</a>`).join('')}</nav><a class="btn cta" href="/#contact" data-nav="contact">${t.hire}</a></div></header>${body}<footer class="foot wrap"><p>© ${new Date().getFullYear()} ${esc(name)}</p></footer><dialog id="lb"><img alt=""></dialog><script src="/assets/site.js" defer></script></body></html>`;
}
export function build() {
  fs.rmSync(DIST, { recursive: true, force: true }); fs.mkdirSync(P('dist', 'assets', 'fonts'), { recursive: true });
  const prof = matter(fs.readFileSync(P('content', 'profile.md'), 'utf8')), f = prof.data, lang = f.uiLanguage === 'vi' ? 'vi' : 'en', t = S[lang];
  const site = loadSite();
  ORDER = [...new Set([...(site.sections || []).filter(x => IDS.includes(x)), ...IDS])];
  const pos = new Map((site.projects || []).map((title, i) => [String(title).trim(), i]));
  const projects = loadProjects().sort((a, b) => (pos.get(a.title) ?? 1e3 + a.order) - (pos.get(b.title) ?? 1e3 + b.order));
  // Phông chữ tự lưu trong site (không cần Internet) + CSS
  const fdir = P('node_modules/@fontsource/be-vietnam-pro/files'), ur = { latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD', vietnamese: 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB' };
  let css = '';
  for (const s of Object.keys(ur)) for (const w of [400, 600, 700]) { const n = `be-vietnam-pro-${s}-${w}-normal.woff2`; fs.copyFileSync(path.join(fdir, n), P('dist/assets/fonts', n)); css += `@font-face{font-family:"Be Vietnam Pro";font-weight:${w};font-display:swap;src:url(/assets/fonts/${n}) format("woff2");unicode-range:${ur[s]}}\n`; }
  fs.writeFileSync(P('dist/assets/style.css'), css + fs.readFileSync(P('src/style.css'), 'utf8')); fs.copyFileSync(P('src/site.js'), P('dist/assets/site.js')); fs.cpSync(P('src/art'), P('dist/assets/art'), { recursive: true });
  if (fs.existsSync(P('public'))) fs.cpSync(P('public'), DIST, { recursive: true });
  const cvDir = P('public/cv'), cvFile = fs.existsSync(cvDir) && fs.readdirSync(cvDir).find(x => /\.pdf$/i.test(x)), cv = cvFile ? '/cv/' + encodeURIComponent(cvFile) : null;
  // Dự án: sao chép thư mục (trừ index.md) và dựng trang chi tiết
  for (const p of projects) {
    fs.cpSync(p.dir, P('dist/projects', p.slug), { recursive: true, filter: s => path.basename(s) !== 'index.md' });
    const used = s => p.body.includes(s), gal = shotsOf(p).filter(x => x === p.cover || !used(x));
    const html = `<main class="wrap detail"><a class="back" href="/#projects">${t.back}</a>${meta(p)}<h1>${esc(p.title)}</h1>${p.role ? `<p class="role">${esc(p.role)}</p>` : ''}${p.summary ? `<p class="lead">${esc(p.summary)}</p>` : ''}${p.links.length ? btns(p, t, false) : ''}${video(p.video)}${gal.length ? `<div class="gallery" aria-label="${t.shots}">${gal.map(x => tag(urlOf(p, x), path.join(p.dir, x), p.title, 'data-zoom')).join('')}</div>` : ''}<div class="prose">${md(p.body, { slug: p.slug, dir: p.dir })}</div></main>`;
    fs.writeFileSync(P('dist/projects', p.slug, 'index.html'), layout({ t, lang, name: f.name, title: `${p.title} — ${f.name}`, desc: p.summary, body: html }));
  }
  // Trang chủ
  const pad = i => String(i + 1).padStart(2, '0');
  const school = projects.filter(p => p.group === 'school');
  const feat = projects.filter(p => p.featured && !school.includes(p));
  const groups = [];
  for (const p of projects) {
    if (feat.includes(p) || school.includes(p)) continue;
    const k = p.company || t.more; let g = groups.find(x => x.name === k);
    if (!g) groups.push(g = { name: k, list: [] }); g.list.push(p);
  }
  const roleTag = p => p.role ? `<p class="role">${esc(p.role)}</p>` : '';
  const row = (p, i) => `<article class="proj"><span class="num" aria-hidden="true">${pad(i)}</span><a class="strip" href="/projects/${p.slug}/" tabindex="-1" aria-hidden="true">${shotsOf(p).slice(0, HOME_SHOTS).map(x => tag(urlOf(p, x), path.join(p.dir, x), p.title)).join('')}</a><div class="txt">${meta(p)}<h3><a href="/projects/${p.slug}/">${esc(p.title)}</a></h3>${roleTag(p)}<p>${esc(p.summary)}</p>${btns(p, t)}</div></article>`;
  const card = (p, i) => `<article class="pcard"><div class="frame">${p.cover ? tag(urlOf(p, p.cover), path.join(p.dir, p.cover), p.title) : ''}<span class="go" aria-hidden="true">↗</span></div><span class="num" aria-hidden="true">${pad(i)}</span>${meta(p)}<h3><a href="/projects/${p.slug}/">${esc(p.title)}</a></h3>${roleTag(p)}<p class="sum">${esc(p.summary)}</p></article>`;
  const carousel = g => `<div class="group"><div class="group-head"><h3 class="sub">${g.name === t.more ? '' : '<span class="lemon" aria-hidden="true"></span>'}${esc(g.name)}</h3><div class="car-nav"><button class="car-btn" type="button" data-dir="-1" aria-label="${t.prev}">←</button><button class="car-btn" type="button" data-dir="1" aria-label="${t.next}">→</button></div></div><div class="carousel" tabindex="0">${g.list.map(card).join('')}</div><div class="dots" aria-hidden="true"></div></div>`;
  const ex = n => fs.existsSync(P('content', n)) ? matter(fs.readFileSync(P('content', n), 'utf8')).content : '';
  const photo = f.photo && fs.existsSync(P('content', f.photo)) ? (fs.copyFileSync(P('content', f.photo), P('dist/assets/photo' + path.extname(f.photo))), tag('/assets/photo' + path.extname(f.photo), P('content', f.photo), f.name)) : '';
  // Kinh nghiệm thành dòng thời gian; mỗi "##" mở một nhóm mới (vd. Education).
  const timeline = h => ('<ol class="timeline">' + h.replace(/<h3[\s\S]*?(?=<h3|<h2|$)/g, m => `<li class="card">${m}</li>`).replace(/<h2[^>]*>(.*?)<\/h2>/g, '</ol><h3 class="sub">$1</h3><ol class="timeline">') + '</ol>').replace(/<ol class="timeline"><\/ol>/g, '');
  // Kỹ năng: danh sách đầu thành thẻ nhỏ, mỗi "###" thành một mục bấm để mở.
  const accordion = h => h.replace(/<h3[^>]*>(.*?)<\/h3>([\s\S]*?)(?=<h3|<h2|$)/g, (m, a, b) => `<details class="acc"><summary><span>${a}</span><i aria-hidden="true"></i></summary><div class="acc-body">${b}</div></details>`).replace(/<h2[^>]*>(.*?)<\/h2>/g, '<h3 class="sub">$1</h3>');
  const IC = { mail: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>', phone: '<path d="M6.6 3h3l1.5 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.5v3A2 2 0 0 1 19 19 16 16 0 0 1 5 5a2 2 0 0 1 1.6-2z"/>', in: '<path d="M5 9v10M5 5v.01M10 19v-6a3 3 0 0 1 6 0v6M10 9v10"/>', cv: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>' };
  const tile = (ic, k, v, h) => v ? `<li><a class="ctile" href="${h}"${/^https?|\/cv\//.test(h) ? ' target="_blank" rel="noopener"' : ''}><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24">${IC[ic]}</svg></span><span class="ct"><small>${k}</small><b>${esc(v)}</b></span><span class="arr" aria-hidden="true">↗</span></a></li>` : '';
  const roles = (f.roles && f.roles.length ? f.roles : [f.title]).map(String);
  const badge = `<a class="spin-badge" href="#about" aria-label="${t.nav[0]}"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><path id="circ" d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0"/></defs><text><textPath href="#circ">${esc(t.scroll)}</textPath></text></svg><span aria-hidden="true">↓</span></a>`;
  const stats = (f.stats || []).length ? `<ul class="stats">${f.stats.map(x => `<li><b>${esc(x.value)}</b><span>${esc(x.label)}</span></li>`).join('')}</ul>` : '';
  const hero = `<section class="wrap hero"><div class="hero-txt"><p class="hello">${esc(f.hello || f.title)}</p><h1 class="split" aria-label="${esc(f.name)}"><span aria-hidden="true">${split(f.name)}</span></h1><p class="roles" aria-label="${esc(roles.join(', '))}"><span class="role-word" aria-hidden="true" data-roles="${esc(JSON.stringify(roles))}">${esc(roles[0])}</span><span class="caret" aria-hidden="true"></span></p><p class="lead">${esc(f.intro)}</p><div class="btns"><a class="btn" href="#projects">${t.view}</a>${cv ? `<a class="btn ghost" href="${cv}" target="_blank" rel="noopener">${t.cv}</a>` : ''}</div></div><div class="hero-art"><div class="tilt-card"><img class="kitten" src="/assets/art/kitten.webp" alt="" aria-hidden="true"></div>${badge}</div></section>`;
  const about = `<section id="about" class="wrap sec" data-sec><h2>${t.nav[0]}</h2><div class="about">${photo ? `<div class="photo tilt-card">${photo}</div>` : ''}<div class="about-txt"><div class="prose">${md(prof.content)}</div>${stats}</div></div></section>`;
  const work = `<section id="projects" class="wrap sec" data-sec><h2>${t.nav[1]}</h2>${feat.length ? `<h3 class="sub">${t.featured}</h3><div class="rows">${feat.map(row).join('')}</div>` : ''}${groups.map(carousel).join('')}${school.length ? `<h3 class="sub">${t.school}</h3><div class="school">${school.map(card).join('')}</div>` : ''}</section>`;
  const exp = `<section id="experience" class="wrap sec" data-sec><h2>${t.nav[2]}</h2>${timeline(md(ex('experience.md')))}</section>`;
  const skills = `<section id="skills" class="wrap sec" data-sec><h2>${t.nav[3]}</h2><div class="skills">${accordion(md(ex('skills.md')))}</div></section>`;
  const contact = `<section id="contact" class="wrap sec" data-sec><h2>${t.nav[4]}</h2><ul class="contact">${tile('mail', t.email, f.email, 'mailto:' + f.email)}${tile('phone', t.phone, f.phone, 'tel:' + f.phone)}${tile('in', t.linkedin, f.linkedin && 'LinkedIn', f.linkedin)}${cv ? tile('cv', 'CV', t.cv, cv) : ''}</ul></section>`;
  const SEC = { about, projects: work, experience: exp, skills, contact };
  const home = `<main>${hero}\n${ORDER.map(id => SEC[id]).join('\n')}</main>`;
  fs.writeFileSync(P('dist/index.html'), layout({ t, lang, name: f.name, title: `${f.name} — ${f.title}`, desc: f.intro, body: home }));
  fs.writeFileSync(P('dist/404.html'), layout({ t, lang, name: f.name, title: t.nf, desc: t.nf, body: `<main class="wrap detail"><h1>${t.nf}</h1><p><a href="/">${t.home}</a></p></main>` }));
  console.log(`✓ Đã dựng ${projects.length} dự án -> dist/`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) build();
