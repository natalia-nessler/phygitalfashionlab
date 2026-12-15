(() => {
  const viewer = document.querySelector('#project-viewer');
  const canvas = viewer.querySelector('.viewer-canvas');
  const picture = canvas.querySelector('img');
  const zoomButton = viewer.querySelector('[data-zoom]');
  const zoomLabel = zoomButton.textContent;
  const russian = document.documentElement.lang === 'ru';
  const fitLabel = russian ? 'Уместить на экране' : 'Fit to screen';
  const playLabel = russian ? 'Воспроизвести видео' : 'Play video';
  const films = document.querySelectorAll('.case-film video');
  let isBoard = false;
  let frame = picture;

  function pauseFilms(except) {
    for (const film of films) {
      if (film !== except && !film.paused) film.pause();
    }
  }

  function setZoom(enlarged, x = .5, y = .5) {
    if (enlarged) {
      // Keep board text readable without excessive panning on a phone.
      const limit = !isBoard ? Infinity : Math.max(canvas.clientWidth * 2, 1200);
      const sourceWidth = frame === picture ? picture.naturalWidth : frame.offsetWidth * 2;
      const width = Math.max(Math.min(sourceWidth, limit), frame.offsetWidth * 1.6);
      frame.style.setProperty('--zoom-width', width + 'px');
    }
    canvas.classList.toggle('magnified', enlarged);
    zoomButton.textContent = enlarged ? fitLabel : zoomLabel;
    canvas.scrollLeft = frame.offsetWidth * x - canvas.clientWidth / 2;
    canvas.scrollTop = frame.offsetHeight * y - canvas.clientHeight / 2;
  }

  function showImage(link) {
    pauseFilms();
    isBoard = link.classList.contains('fit-board');
    // Keep an individual drawing framed as it was on the original sheet.
    const region = link.querySelector('[data-zoom-region]');
    if (region) {
      frame = region.cloneNode(false);
      frame.append(picture);
      canvas.replaceChildren(frame);
    } else if (frame !== picture) {
      frame = picture;
      canvas.replaceChildren(picture);
    }
    picture.src = link.href;
    picture.alt = link.querySelector('img').alt;
    if (!viewer.open) viewer.showModal();
    setZoom(false);
  }

  for (const link of document.querySelectorAll('.case-image')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showImage(link);
    });
    link.addEventListener('keydown', event => {
      if (event.key === ' ') {
        event.preventDefault();
        link.click();
      }
    });
  }

  zoomButton.addEventListener('click', () => setZoom(!canvas.classList.contains('magnified')));
  function zoomAt(event) {
    const bounds = frame.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    setZoom(!canvas.classList.contains('magnified'), x, y);
  }
  picture.addEventListener('click', zoomAt);
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  canvas.addEventListener('click', event => {
    if (event.target === canvas) viewer.close();
  });

  // Keep native playback controls available after the first click.
  for (const video of films) {
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'case-play';
    play.setAttribute('aria-label', playLabel + ' — ' + video.getAttribute('aria-label'));
    video.controls = false;
    video.after(play);
    play.addEventListener('click', async () => {
      const focusPlayer = play.matches(':focus-visible');
      play.hidden = true;
      video.controls = true;
      if (focusPlayer) video.focus({ preventScroll: true });
      const frame = video.getBoundingClientRect();
      const header = document.querySelector('#site-header').offsetHeight;
      if (frame.top < header || frame.bottom > window.innerHeight) {
        video.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
      try {
        await video.play();
      } catch {
        // Keep the native player available if playback was interrupted.
        if (video.error) {
          const fallback = document.createElement('a');
          fallback.href = video.src;
          fallback.className = 'film-fallback mono';
          fallback.textContent = russian ? 'Открыть видео' : 'Open video file';
          video.after(fallback);
        }
      }
    });
    video.addEventListener('play', () => pauseFilms(video));
    video.addEventListener('ended', () => {
      video.controls = false;
      play.hidden = false;
    });
  }

  for (const dialog of document.querySelectorAll('#menu, #service-info')) {
    dialog.addEventListener('beforetoggle', event => {
      if (event.newState === 'open') pauseFilms();
    });
  }
})();
