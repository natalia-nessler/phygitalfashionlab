(() => {
  const section = document.querySelector('.avatar-compare');
  const controls = section.querySelector('.compare-tools');
  const views = controls.querySelectorAll('[data-view]');
  const choices = controls.querySelectorAll('.type-options button');
  const types = section.querySelectorAll('.avatar-type');
  const narrow = matchMedia('(max-width: 760px)');
  let selected = types[0].id;

  function setView(mode) {
    section.dataset.mode = mode;
    for (const button of views) button.setAttribute('aria-pressed', button.dataset.view === mode);
    document.getElementById('mesh-note').hidden = mode !== 'mesh';
  }

  function showTypes() {
    for (const button of choices) {
      button.setAttribute('aria-pressed', button.getAttribute('aria-controls') === selected);
    }
    for (const type of types) type.hidden = narrow.matches && type.id !== selected;
  }

  for (const button of views) button.addEventListener('click', () => setView(button.dataset.view));
  for (const button of choices) {
    button.addEventListener('click', () => {
      selected = button.getAttribute('aria-controls');
      showTypes();
    });
  }
  narrow.addEventListener('change', () => {
    const active = section.querySelector('.is-ready');
    if (active && narrow.matches) selected = active.closest('.avatar-type').id;
    showTypes();
  });
  setView('model');
  showTypes();
  controls.hidden = false;
})();
