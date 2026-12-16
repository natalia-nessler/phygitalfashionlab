(() => {
  const filters = document.querySelector('#filters');
  const groups = filters.querySelectorAll('[data-filter]');
  const cards = [...document.querySelectorAll('.service-spread')];
  const empty = document.querySelector('#empty-work');
  const emptyMessage = empty.dataset.noResults || empty.textContent;
  const languages = document.querySelectorAll('a[hreflang]');
  const intro = document.querySelector('.catalog-intro');
  const studioIntro = intro.dataset.studioIntro || intro.textContent;
  const studioTitle = filters.dataset.studioTitle || document.title;
  const russian = document.documentElement.lang === 'ru';
  const authors = [...filters.querySelectorAll('[data-filter="specialist"] button')];
  // The previous gallery HTML can still be in the browser's cache after rollout.
  if (!authors[0].hasAttribute('data-slug')) {
    for (const button of authors) {
      button.dataset.slug = { natalia: 'natalia-nessler', polina: 'polina-kosareva' }[button.value] || '';
    }
  }
  const pathFor = (button, ru) => {
    const slug = button.dataset.slug;
    return (ru ? '/ru' : '') + '/portfolio/' + (slug ? slug + '/' : '');
  };

  function currentAuthor() {
    const url = new URL(location.href);
    const path = url.pathname.replace(/\/?$/, '/');
    let author = authors.find(button => pathFor(button, russian) === path) || authors[0];
    // Rewrite old shared URLs in place, keeping service, tracking parameters and anchors.
    if (url.searchParams.has('specialist')) {
      const old = authors.find(button => button.value === url.searchParams.get('specialist'));
      if (!author.value && old) author = old;
      url.pathname = pathFor(author, russian);
      url.searchParams.delete('specialist');
      history.replaceState(history.state, '', url);
    }
    return author;
  }

  function render() {
    const author = currentAuthor();
    const params = new URLSearchParams(location.search);
    const selected = {};
    for (const group of groups) {
      const key = group.dataset.filter;
      const buttons = [...group.querySelectorAll('button')];
      const active = key === 'specialist' ? author
        : buttons.find(button => button.value === params.get(key)) || buttons[0];
      selected[key] = active;
      for (const button of buttons) button.setAttribute('aria-pressed', button === active);
    }
    const specialist = selected.specialist.value;
    const service = selected.service.value;
    const name = selected.specialist.textContent;
    document.title = specialist ? `${name} — ${studioTitle}` : studioTitle;
    intro.textContent = selected.specialist.dataset.intro || studioIntro;
    const byAuthor = cards.filter(card => !specialist || card.dataset.specialist.split(' ').includes(specialist));
    const results = byAuthor.filter(card => !service || card.dataset.category.split(' ').includes(service));
    const number = value => String(value).padStart(2, '0');
    for (const card of cards) {
      const index = results.indexOf(card);
      card.hidden = index === -1;
      card.previousElementSibling.hidden = card.hidden;
      card.querySelector('.position').textContent = `${number(index + 1)} / ${number(results.length)}`;
    }
    empty.hidden = results.length > 0;
    empty.textContent = byAuthor.length ? emptyMessage : selected.specialist.dataset.empty || emptyMessage;
    for (const link of languages) link.href = pathFor(author, !russian) + location.search;
    filters.hidden = false;
  }

  filters.addEventListener('click', event => {
    const button = event.target.closest('.options button');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    const key = button.closest('[data-filter]').dataset.filter;
    const url = new URL(location.href);
    url.hash = '';
    if (key === 'specialist') url.pathname = pathFor(button, russian);
    else if (button.value) url.searchParams.set(key, button.value);
    else url.searchParams.delete(key);
    try {
      history.pushState(null, '', url);
    } catch {
      location.assign(url);
      return;
    }
    render();
  });

  window.addEventListener('popstate', render);
  render();
})();
