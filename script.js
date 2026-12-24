// Reveal on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal, .bars').forEach((el) => io.observe(el));

// Nav border on scroll
const nav = document.querySelector('.nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 10), { passive: true });

// Count-up (Indonesian decimal comma)
document.querySelectorAll('.count').forEach((el) => {
  const to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const t0 = performance.now(), dur = 1600;
  const tick = (t) => {
    const p = Math.min((t - t0) / dur, 1), v = to * (1 - Math.pow(1 - p, 3));
    el.textContent = v.toFixed(dec).replace('.', ',');
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});

// FSM highlight cycle (normal flow: IDLE → DETECT → SORT → COUNT → IDLE)
const states = [...document.querySelectorAll('.st')];
const seq = [0, 1, 2, 3];
let i = 0;
if (states.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  setInterval(() => {
    states.forEach((s) => s.classList.remove('active'));
    states[seq[i++ % seq.length]].classList.add('active');
  }, 1100);
} else if (states.length) {
  states[0].classList.add('active');
}

document.getElementById('yr').textContent = new Date().getFullYear();

// Lightbox
const lb = document.getElementById('lightbox');
document.querySelectorAll('.zoom').forEach((b) => b.addEventListener('click', () => {
  lb.querySelector('img').src = b.dataset.full;
  lb.querySelector('img').alt = b.querySelector('img').alt;
  lb.querySelector('p').textContent = b.parentElement.querySelector('figcaption').textContent;
  lb.showModal();
}));
lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb-close')) lb.close(); });

// Autoplay the demo video only while visible (muted, saves bandwidth)
const fv = document.getElementById('fire-video');
if (fv) new IntersectionObserver(([e]) => { e.isIntersecting ? fv.play().catch(() => {}) : fv.pause(); }, { threshold: 0.5 }).observe(fv);
