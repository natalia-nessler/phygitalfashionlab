(() => {
  const filters = document.querySelector('#filters');
  const groups = filters.querySelectorAll('[data-filter]');
  const cards = [...document.querySelectorAll('.service-spread')];
  const empty = document.querySelector('#empty-work');
  const emptyMessage = empty.textContent;
  const languages = document.querySelectorAll('a[hreflang]');
  const intro = document.querySelector('.catalog-intro');
  const studioIntro = intro.textContent;
  const studioTitle = document.title;

  function render() {
    const params = new URLSearchParams(location.search);
    const selected = {};
    for (const group of groups) {
      const key = group.dataset.filter;
      const buttons = [...group.querySelectorAll('button')];
      const active = buttons.find(button => button.value === params.get(key)) || buttons[0];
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
    for (const link of languages) link.search = location.search;
    filters.hidden = false;
  }

  filters.addEventListener('click', event => {
    const button = event.target.closest('.options button');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    const key = button.closest('[data-filter]').dataset.filter;
    const url = new URL(location.href);
    url.hash = '';
    if (button.value) url.searchParams.set(key, button.value);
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
