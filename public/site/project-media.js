(() => {
  const russian = document.documentElement.lang === 'ru';
  const labels = russian ? {
    play: 'Смотреть', pause: 'Пауза', loading: 'Загрузка 3D-модели…', retry: 'Попробуйте ещё раз',
    rotate: 'Вращайте модель', closer: 'Приблизить', farther: 'Отдалить'
  } : {
    play: 'Play', pause: 'Pause', loading: 'Loading 3D model…', retry: 'Unavailable. Try again.',
    rotate: 'Drag to rotate', closer: 'Zoom in', farther: 'Zoom out'
  };
  const loop = document.querySelector('[data-video-loop] video');
  const toggle = document.querySelector('[data-video-loop] button');
  if (loop && toggle) {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');

    // Only run the muted turntable while it is on screen. Respect a manual pause.
    let visible = false;
    let paused = motion.matches;
    function updateLoop() {
      if (visible && !paused && !document.hidden && !document.querySelector('dialog[open]')) {
        loop.play().catch(() => { toggle.textContent = labels.play; });
      } else {
        loop.pause();
      }
    }
    loop.controls = false;
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      paused = !loop.paused;
      updateLoop();
    });
    loop.addEventListener('play', () => { toggle.textContent = labels.pause; });
    loop.addEventListener('pause', () => { toggle.textContent = labels.play; });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateLoop();
    }).observe(loop);
    document.addEventListener('visibilitychange', updateLoop);
    motion.addEventListener('change', () => { paused = motion.matches; updateLoop(); });
    for (const dialog of document.querySelectorAll('dialog')) {
      dialog.addEventListener('toggle', updateLoop);
    }
  }

  // Only load the viewer on demand. The browser streams the original GLB directly.
  function script(src) {
    return new Promise((resolve, reject) => {
      const node = document.createElement('script');
      node.src = src;
      node.onload = () => {
        node.remove();
        resolve();
      };
      node.onerror = () => {
        node.remove();
        reject(new Error('Could not load ' + src));
      };
      document.head.append(node);
    });
  }
  let library;
  let active;
  function dispose() {
    if (!active) return;
    clearTimeout(active.timeout);
    active.model?.remove();
    if (active.url) {
      customElements.get('model-viewer')?.clearCache?.(active.url);
    }
    active.card.classList.remove('is-ready');
    active.button.hidden = false;
    active.reset.hidden = true;
    active.status.textContent = '';
    active = null;
  }

  async function showModel(card, keyboard) {
    dispose();
    const { item, name } = card.dataset;
    const stage = card.querySelector('.object-stage');
    const button = card.querySelector('.object-cover');
    const reset = card.querySelector('[data-reset]');
    const status = card.querySelector('[role="status"]');
    const task = { card, button, status, reset, orbit: card.dataset.orbit || 'auto auto auto' };
    active = task;
    button.hidden = true;
    status.textContent = labels.loading;

    function fallback() {
      if (active !== task) return;
      dispose();
      status.textContent = labels.retry;
    }
    task.timeout = setTimeout(fallback, 45000);
    try {
      if (!library) {
        library = script('/site/assets/model-viewer/model-viewer-umd.min.js')
          .catch(error => { library = null; throw error; });
      }
      await library;
      if (active !== task) return;
      task.url = new URL(card.dataset.model || '/models/' + item + '.glb', location.origin).href;

      const model = document.createElement('model-viewer');
      task.model = model;
      const attributes = {
        alt: name, 'camera-orbit': task.orbit, 'camera-controls': '', 'interaction-prompt': 'none',
        'touch-action': 'pan-y', 'disable-pan': '', exposure: card.dataset.exposure || '0.75', 'shadow-intensity': '0.5',
        'tone-mapping': 'neutral', 'max-camera-orbit': 'auto auto 125%',
        loading: 'eager', reveal: 'auto', src: task.url
      };
      if (card.hasAttribute('data-disable-pan')) model.setAttribute('disable-pan', '');
      for (const [key,value] of Object.entries(attributes)) model.setAttribute(key, value);
      if (russian) {
        model.a11y = {
          'interaction-prompt': 'Вращайте модель мышью, пальцем или клавишами со стрелками. Масштаб можно менять кнопками плюс и минус.',
          front: 'Вид спереди', back: 'Вид сзади', right: 'Вид справа', left: 'Вид слева',
          'upper-front': 'Вид спереди сверху', 'upper-back': 'Вид сзади сверху',
          'upper-right': 'Вид справа сверху', 'upper-left': 'Вид слева сверху',
          'lower-front': 'Вид спереди снизу', 'lower-back': 'Вид сзади снизу',
          'lower-right': 'Вид справа снизу', 'lower-left': 'Вид слева снизу'
        };
      }
      // A scroll over an unfocused viewer should keep moving the page.
      model.addEventListener('wheel', event => {
        if (!event.ctrlKey && !card.matches(':focus-within')) event.stopPropagation();
      }, { capture: true, passive: true });
      model.addEventListener('error', fallback);
      model.addEventListener('load', () => {
        if (active !== task) return;
        clearTimeout(task.timeout);
        card.classList.add('is-ready');
        status.textContent = labels.rotate;
        reset.hidden = false;
      }, { once: true });
      model.addEventListener('poster-dismissed', () => {
        if (active !== task || document.activeElement !== document.body) return;
        if (!keyboard && !card.matches(':hover')) return;
        const controls = model.shadowRoot?.querySelector('[tabindex="0"]');
        (controls || model).focus({ preventScroll: true });
      }, { once: true });
      stage.append(model);
    } catch {
      fallback();
    }
  }

  for (const card of document.querySelectorAll('.object-card')) {
    card.querySelector('.object-cover').addEventListener('click', event => showModel(card, event.detail === 0));
    const zoom = document.createElement('span');
    zoom.className = 'model-zoom';
    for (const [symbol, label, step] of [['−', labels.farther, -4], ['+', labels.closer, 4]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = symbol;
      button.title = label;
      button.setAttribute('aria-label', label);
      button.addEventListener('click', () => {
        if (active?.card === card) active.model.zoom(step);
      });
      zoom.append(button);
    }
    card.querySelector('[data-reset]').before(zoom);
    card.querySelector('[data-reset]').addEventListener('click', () => {
      if (active?.card !== card) return;
      active.model.cameraOrbit = active.orbit;
      active.model.fieldOfView = 'auto';
      active.model.cameraTarget = 'auto auto auto';
      active.model.jumpCameraToGoal();
    });
  }
})();
