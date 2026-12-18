// Lightweight hover and focus tooltips for elements with a data-tooltip attribute.
function installTooltips(root, signal) {
  const tip = document.createElement('div');
  tip.className = 'pc-tooltip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  root.appendChild(tip);
  let current = null;
  function show(target) {
    const text = target?.getAttribute('data-tooltip');
    if (!text) { hide(); return; }
    current = target;
    tip.textContent = text;
    tip.hidden = false;
    const box = target.getBoundingClientRect(), own = tip.getBoundingClientRect(), gap = 8;
    let top = box.top - own.height - gap;
    if (top < gap) top = Math.min(window.innerHeight - own.height - gap, box.bottom + gap);
    const left = Math.max(gap, Math.min(window.innerWidth - own.width - gap, box.left + box.width / 2 - own.width / 2));
    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(Math.max(gap, top)) + 'px';
  }
  function hide() { current = null; tip.hidden = true; }
  const owner = event => event.target instanceof Element ? event.target.closest('[data-tooltip]') : null;
  const options = { signal };
  root.addEventListener('pointerover', event => { const target = owner(event); if (target !== current) show(target); }, options);
  root.addEventListener('pointerleave', hide, options);
  root.addEventListener('focusin', event => show(owner(event)), options);
  root.addEventListener('focusout', hide, options);
  window.addEventListener('scroll', hide, { signal, passive: true, capture: true });
  window.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); }, options);
  signal.addEventListener('abort', () => tip.remove());
}
module.exports={installTooltips};
