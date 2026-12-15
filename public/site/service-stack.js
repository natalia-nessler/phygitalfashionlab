(() => {
  const stack = document.querySelector('.spreads');
  if (!window.ResizeObserver) return;

  const sizes = new ResizeObserver(entries => {
    for (const entry of entries) {
      const card = entry.target;
      const height = entry.borderBoxSize?.[0]?.blockSize ?? card.offsetHeight;
      card.style.setProperty('--card-height', height + 'px');
    }
    stack.classList.add('stack-ready');
  });
  stack.querySelectorAll('.service-spread').forEach(card => sizes.observe(card));

  // Keyboard users can tab back to a card underneath the current one.
  stack.addEventListener('focusin', event => {
    const control = event.target;
    if (!control.matches(':is(button,a):focus-visible')) return;
    const card = control.closest('.service-spread');
    if (getComputedStyle(card).position !== 'sticky') return;
    const bounds = control.getBoundingClientRect();
    const visible = document.elementFromPoint(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2);
    if (control.contains(visible)) return;

    card.previousElementSibling.scrollIntoView({block:'start', behavior:'instant'});
    const extra = control.getBoundingClientRect().bottom + 12 - innerHeight;
    if (extra > 0) window.scrollBy({top:extra, behavior:'instant'});
  });
})();
