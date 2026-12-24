const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Reveal on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Sticky nav border on scroll
const nav = document.querySelector('.nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 10), { passive: true });

// Count-up (Indonesian decimal comma)
document.querySelectorAll('.count').forEach((el) => {
  const to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0;
  if (reducedMotion) return;
  const t0 = performance.now(), dur = 1400;
  const tick = (t) => {
    const p = Math.min((t - t0) / dur, 1), v = to * (1 - Math.pow(1 - p, 3));
    el.textContent = v.toFixed(dec).replace('.', ',');
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});

// Project category filter tabs
const filterBtns = [...document.querySelectorAll('.filters .chip')];
const projectCards = [...document.querySelectorAll('.p-card')];
filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    filterBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    projectCards.forEach((card) => {
      const cats = (card.dataset.cat || '').split(/\s+/);
      const show = f === 'all' || cats.includes(f);
      card.hidden = !show;
      if (show) card.classList.add('in');
    });
  });
});

// Hover video preview on project card (desktop pointer)
document.querySelectorAll('.p-card').forEach((card) => {
  const vid = card.querySelector('.card-preview-vid');
  if (!vid || reducedMotion) return;
  card.addEventListener('mouseenter', () => vid.play().catch(() => {}));
  card.addEventListener('mouseleave', () => { vid.pause(); });
});

// Lightbox helper
const lb = document.getElementById('lightbox');
function bindZoomButtons(root) {
  root.querySelectorAll('.zoom').forEach((b) => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const img = b.querySelector('img');
      const cap = b.parentElement.querySelector('figcaption');
      lb.querySelector('img').src = b.dataset.full;
      lb.querySelector('img').alt = img ? img.alt : '';
      lb.querySelector('p').textContent = cap ? cap.textContent : '';
      lb.showModal();
    });
  });
}
bindZoomButtons(document);
lb.addEventListener('click', (e) => {
  if (e.target === lb || e.target.closest('.lb-close')) lb.close();
});

// Interactive Detail Modal for Project & Experience Cards
const modal = document.getElementById('detail-modal');
const modalContent = document.getElementById('modal-content');
const modalCounter = document.getElementById('modal-counter');
const btnPrev = document.getElementById('modal-prev');
const btnNext = document.getElementById('modal-next');
const btnClose = document.getElementById('modal-close');

let activeGroupCards = [];
let activeIndex = 0;
let fsmTimer = null;

function stopModalEffects() {
  if (fsmTimer) {
    clearInterval(fsmTimer);
    fsmTimer = null;
  }
  modalContent.querySelectorAll('video').forEach((v) => v.pause());
}

function renderModalItem(index) {
  if (!activeGroupCards.length) return;
  stopModalEffects();
  activeIndex = (index + activeGroupCards.length) % activeGroupCards.length;
  const card = activeGroupCards[activeIndex];
  const tpl = card.querySelector('template.detail-tpl');
  if (!tpl) return;

  modalContent.innerHTML = '';
  modalContent.appendChild(tpl.content.cloneNode(true));
  modalContent.scrollTop = 0;
  modalCounter.textContent = `${activeIndex + 1} / ${activeGroupCards.length}`;

  // Animate ML accuracy bars inside modal
  const bars = modalContent.querySelector('.bars');
  if (bars) {
    requestAnimationFrame(() => requestAnimationFrame(() => bars.classList.add('in')));
  }

  // Cycle FSM states inside modal
  const states = [...modalContent.querySelectorAll('.st')];
  if (states.length) {
    const seq = [0, 1, 2, 3];
    let step = 0;
    states[0].classList.add('active');
    if (!reducedMotion) {
      fsmTimer = setInterval(() => {
        states.forEach((s) => s.classList.remove('active'));
        step = (step + 1) % seq.length;
        states[seq[step]].classList.add('active');
      }, 1050);
    }
  }

  // Start demo video inside modal if present
  const vid = modalContent.querySelector('.modal-video');
  if (vid && !reducedMotion) {
    vid.play().catch(() => {});
  }

  // Bind photo lightbox buttons inside modal
  bindZoomButtons(modalContent);
}

function openCardModal(card) {
  const group = card.dataset.group;
  activeGroupCards = [...document.querySelectorAll(`[data-group="${group}"]`)].filter((c) => !c.hidden);
  const idx = activeGroupCards.indexOf(card);
  renderModalItem(idx >= 0 ? idx : 0);
  if (!modal.open) {
    document.body.classList.add('modal-open');
    modal.showModal();
  }
}

document.querySelectorAll('.p-card, .e-card').forEach((card) => {
  const trigger = card.querySelector('.card-trigger');
  if (trigger) {
    trigger.addEventListener('click', () => openCardModal(card));
  }
});

btnPrev.addEventListener('click', () => renderModalItem(activeIndex - 1));
btnNext.addEventListener('click', () => renderModalItem(activeIndex + 1));
btnClose.addEventListener('click', () => modal.close());

modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.close();
});
modal.addEventListener('close', () => {
  stopModalEffects();
  document.body.classList.remove('modal-open');
});

addEventListener('keydown', (e) => {
  if (!modal.open || lb.open) return;
  if (e.key === 'ArrowLeft') renderModalItem(activeIndex - 1);
  if (e.key === 'ArrowRight') renderModalItem(activeIndex + 1);
});

document.getElementById('yr').textContent = new Date().getFullYear();
