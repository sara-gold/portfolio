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
