// Variable-font name: each letter of "Sara Gold" gets heavier and softer
// as the pointer gets close to it. Fraunces has weight, SOFT and WONK axes.
(function () {
  const name = document.querySelector('.name');
  if (!name) return;

  // Split every text node into one span per letter, keeping the <em>.
  const letters = [];
  const split = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        [...child.textContent].forEach((ch) => {
          const span = document.createElement('span');
          span.className = 'ch';
          span.textContent = ch;
          span.setAttribute('aria-hidden', 'true');
          if (ch.trim()) letters.push(span);
          frag.appendChild(span);
        });
        child.replaceWith(frag);
      } else {
        split(child);
      }
    });
  };
  split(name);

  // Staggered entrance.
  letters.forEach((el, i) => { el.style.animationDelay = `${i * 55}ms`; });
  name.classList.add('is-split');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (reduced || !finePointer) return;

  const hero = document.querySelector('.hero');
  const RADIUS = 260;
  let frame = 0;

  hero.addEventListener('pointermove', (e) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      letters.forEach((el) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const t = Math.max(0, 1 - Math.hypot(dx, dy) / RADIUS); // 0 far, 1 near
        el.style.setProperty('--w', String(Math.round(340 + 420 * t)));
        el.style.setProperty('--soft', String(Math.round(30 + 70 * t)));
      });
    });
  });

  hero.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    letters.forEach((el) => {
      el.style.removeProperty('--w');
      el.style.removeProperty('--soft');
    });
  });
})();

// Work wheel: the folders sit on a vertical drum that turns as you scroll
// through the section. Falls back to a plain grid with reduced motion.
(function () {
  const car = document.querySelector('[data-carousel]');
  if (!car) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const drum = car.querySelector('.drum');
  const items = [...drum.querySelectorAll('.specimen')];
  const counter = car.querySelector('.wheel-count b');
  const N = items.length;
  const STEP = 24; // degrees between cards: small enough that 2–3 show at once
  let radius = 0;
  let frame = 0;

  car.classList.add('is-3d');
  car.style.setProperty('--n', String(N));

  const scrollable = () => car.offsetHeight - window.innerHeight;
  const progress = () => {
    const top = car.getBoundingClientRect().top;
    return Math.min(1, Math.max(0, -top / scrollable()));
  };

  function update() {
    const cur = progress() * (N - 1);
    drum.style.transform = `translateZ(${-radius}px) rotateX(${cur * STEP}deg)`;
    const active = Math.round(cur);
    items.forEach((el, i) => {
      const d = Math.abs(i - cur);
      el.style.opacity = String(Math.max(0, 1 - d * 0.34));
      const on = i === active;
      el.classList.toggle('is-active', on);
      el.inert = d > 1.6; // far cards are hidden; neighbours stay clickable
      el.querySelector('a').tabIndex = on ? 0 : -1;
    });
    if (counter) counter.textContent = String(active + 1).padStart(2, '0');
  }

  function layout() {
    items.forEach((el) => { el.style.transform = 'none'; });
    const h = Math.max(...items.map((el) => el.offsetHeight));
    drum.style.height = `${h}px`;
    car.style.setProperty('--card-h', `${h}px`);
    radius = Math.round((h / 2 + 28) / Math.tan((STEP / 2) * Math.PI / 180));
    items.forEach((el, i) => {
      el.style.transform = `rotateX(${-i * STEP}deg) translateZ(${radius}px)`;
    });
    update();
  }

  function goTo(index) {
    const i = Math.min(N - 1, Math.max(0, index));
    const carTop = car.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: carTop + (i / (N - 1)) * scrollable(), behavior: 'smooth' });
  }

  // Clicking a card that isn't in front turns the wheel to it instead of opening it.
  items.forEach((el, i) => {
    el.addEventListener('click', (e) => {
      if (!el.classList.contains('is-active')) { e.preventDefault(); goTo(i); }
    });
  });

  car.querySelectorAll('.wheel-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cur = Math.round(progress() * (N - 1));
      goTo(cur + Number(btn.dataset.dir));
    });
  });

  // When scrolling stops inside the wheel, settle onto the nearest folder.
  let settle = 0;
  function settleToNearest() {
    const r = car.getBoundingClientRect();
    if (r.top > 0 || r.bottom < window.innerHeight) return; // wheel not pinned
    const cur = progress() * (N - 1);
    const target = car.getBoundingClientRect().top + window.scrollY + (Math.round(cur) / (N - 1)) * scrollable();
    if (Math.abs(window.scrollY - target) > 4) window.scrollTo({ top: target, behavior: 'smooth' });
  }

  window.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
    clearTimeout(settle);
    settle = setTimeout(settleToNearest, 160);
  }, { passive: true });
  window.addEventListener('resize', layout);
  document.fonts?.ready.then(layout);
  layout();
})();
