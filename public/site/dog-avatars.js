(() => {
  const ru = document.documentElement.lang === 'ru';
  const gallery = document.querySelector('.collection-stage');
  const status = document.getElementById('current-size');
  const collectionButtons = document.querySelectorAll('[data-collection]');
  const collectionAlt = {
    collection: gallery.querySelector('img').alt,
    points: ru ? 'Вид сверху на семь аватаров в CLO3D с линиями мерок и точками для размещения деталей одежды'
      : 'The seven avatars seen from above with their arrangement points in CLO3D'
  };

  const preview = document.querySelector('.object-card');
  preview.querySelector('.object-cover').addEventListener('click', () => {
    const bounds = preview.getBoundingClientRect();
    if (bounds.top < document.getElementById('site-header').offsetHeight || bounds.bottom > innerHeight) {
      preview.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  });

  function showImage(link, name, alt) {
    const image = link.querySelector('img');
    const file = '/site/assets/dog-avatars/' + name + (name === 'collection' ? '.png' : '.webp');
    link.href = file;
    image.src = file;
    image.alt = alt;
    // Keep the new view below the fixed header when controls are low on the page.
    if (link.getBoundingClientRect().top < document.getElementById('site-header').offsetHeight) {
      link.scrollIntoView({ block: 'start' });
    }
  }

  const sizeButtons = [];
  for (const cell of document.querySelectorAll('.size-guide tbody th')) {
    const size = cell.textContent;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = size;
    button.dataset.size = size;
    button.setAttribute('aria-label', (ru ? 'Показать размер ' : 'View size ') + size);
    button.setAttribute('aria-pressed', 'false');
    cell.replaceChildren(button);
    sizeButtons.push(button);
  }

  const views = [...collectionButtons, ...sizeButtons];
  for (const button of views) {
    button.addEventListener('click', () => {
      const { size, collection } = button.dataset;
      for (const view of views) view.setAttribute('aria-pressed', view === button);
      gallery.classList.toggle('single', Boolean(size));
      status.textContent = size ? (ru ? 'Размер ' : 'Size ') + size : '';
      showImage(gallery, size || collection,
        size ? (ru ? 'Аватар собаки, размер ' : 'Dog avatar in size ') + size : collectionAlt[collection]);
    });
  }
})();
