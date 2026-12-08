import './toast.css';

/**
 * Small floating notice that hovers for a moment and fades away.
 * With an anchor element (desktop only) it appears at the anchor's top-right,
 * otherwise it floats top-center.
 */
export function showToast(message: string, anchor?: HTMLElement): void {
  const el = document.createElement('div');
  el.className = 'ff-toast';
  el.setAttribute('role', 'status');
  el.textContent = message;
  document.body.appendChild(el);
  if (anchor && window.matchMedia('(min-width: 768px)').matches) {
    const r = anchor.getBoundingClientRect();
    el.style.top = `${Math.max(8, r.top - el.offsetHeight - 8)}px`;
    el.style.left = `${r.right}px`;
    el.classList.add('is-anchored');
  }
  requestAnimationFrame(() => el.classList.add('is-visible'));
  window.setTimeout(() => {
    el.classList.remove('is-visible');
    window.setTimeout(() => el.remove(), 400);
  }, 2600);
}
