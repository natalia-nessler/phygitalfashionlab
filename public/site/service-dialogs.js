(() => {
  const menu = document.getElementById('menu');
  const serviceDialog = document.getElementById('service-info');
  const preview = document.getElementById('peek');
  const russian = document.documentElement.lang === 'ru';
  const examplePaths = {
    pattern: russian ? '/ru/portfolio/3d-patterns-phoenix-jacket/' : '/portfolio/3d-patterns-phoenix-jacket/',
    fitting: russian ? '/ru/portfolio/3d-fitting-gazprom-media-dress/' : '/portfolio/3d-fitting-gazprom-media-dress/',
    visual: russian ? '/ru/portfolio/3d-visualization-cgi-showreel/' : '/portfolio/3d-visualization-cgi-showreel/',
    avatars: russian ? '/ru/custom-avatars/' : '/custom-avatars/',
    brief: russian ? '/ru/sketch-to-technical-design/' : '/sketch-to-technical-design/'
  };

  document.getElementById('menu-button').addEventListener('click', () => menu.showModal());
  for (const dialog of document.querySelectorAll('#menu, #service-info')) {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      const clickedBackdrop = event.target === dialog && event.clientX < dialog.getBoundingClientRect().left;
      if (clickedBackdrop || event.target.closest('a')) dialog.close();
    });
  }

  for (const link of document.querySelectorAll('a.email[href^="mailto:"]')) addEmailCopy(link);

  if (!serviceDialog) return;
  const content = serviceDialog.querySelector('#detail-content');

  function element(tag, text = '', className = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function addEmailCopy(link) {
    const address = link.textContent.trim();
    const label = russian ? 'Скопировать адрес' : 'Copy email address';
    const row = element('div', '', 'email-row');
    const button = element('button', '', 'email-copy');
    button.type = 'button';
    button.title = label;
    button.setAttribute('aria-label', label + ' ' + address);
    button.innerHTML = `
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
           stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <g class="copy-icon">
          <rect x="8" y="8" width="12" height="13" rx="2"/>
          <path d="M15.5 5V4.5A1.5 1.5 0 0 0 14 3H5.5A1.5 1.5 0 0 0 4 4.5V14a1.5 1.5 0 0 0 1.5 1.5"/>
        </g>
        <path class="check-icon" d="m4 12 5 5L20 6"/>
      </svg>`;
    const status = element('span', '', 'email-status');
    status.setAttribute('role', 'status');
    link.replaceWith(row);
    row.append(link, button, status);

    let reset;
    button.addEventListener('click', async () => {
      let copied = false;
      try {
        await navigator.clipboard.writeText(address);
        copied = true;
      } catch {
        // Local previews and some browsers only support copying a selection.
        const selection = window.getSelection();
        selection.selectAllChildren(link);
        try { copied = document.execCommand('copy'); } catch { /* Leave the address selected. */ }
        if (copied) selection.removeAllRanges();
      }
      clearTimeout(reset);
      button.classList.toggle('copied', copied);
      status.textContent = copied
        ? (russian ? 'Скопировано' : 'Copied')
        : (russian ? 'Скопируйте вручную' : 'Copy manually');
      reset = setTimeout(() => {
        button.classList.remove('copied');
        status.textContent = '';
      }, copied ? 2000 : 4000);
    });
  }

  function showService(key) {
    const service = serviceDetails[key];
    const person = document.getElementById(service.provider);
    const name = person.querySelector('h3').textContent;
    const heading = element('h2', service.title);
    heading.id = 'service-heading';
    content.replaceChildren(heading, element('p', name, 'byline mono'), element('p', service.intro));

    for (const section of service.sections) {
      if (section.title) content.append(element('h3', section.title));
      for (const paragraph of section.paragraphs) content.append(element('p', paragraph));
      if (section.items.length) {
        const list = element('ul');
        list.append(...section.items.map(item => element('li', item)));
        content.append(list);
      }
    }

    const pricing = service.pricing;
    content.append(element('h3', russian ? 'Стоимость услуги' : 'Service pricing'));
    if (pricing.intro) content.append(element('p', pricing.intro));
    if (pricing.from) content.append(element('p', pricing.from, 'mono'));
    if (pricing.items.length) {
      const prices = element('dl');
      for (const entry of pricing.items) {
        const row = element('div');
        row.append(element('dt', entry.name), element('dd', entry.price));
        prices.append(row);
      }
      content.append(prices);
    }
    for (const note of pricing.notes) content.append(element('p', note));

    if (examplePaths[key] && key !== document.body.dataset.projectService) {
      const example = element('a', russian ? 'Смотреть пример' : 'View example', 'text-link mono detail-example');
      example.href = examplePaths[key];
      content.append(example);
    }

    const contactTitle = russian
      ? (service.provider === 'polina' ? 'Связаться с Полиной' : 'Связаться с Натальей')
      : 'Contact ' + name.split(' ')[0];
    const contactHeading = element('h3', contactTitle);
    contactHeading.id = 'service-contact-heading';
    const contacts = element('section', '', 'detail-contact');
    contacts.setAttribute('aria-labelledby', contactHeading.id);
    contacts.append(
      contactHeading,
      person.querySelector('.email').cloneNode(true),
      person.querySelector('.socials').cloneNode(true)
    );
    addEmailCopy(contacts.querySelector('.email'));
    content.append(contacts);

    preview?.classList.remove('visible');
    serviceDialog.showModal();
    serviceDialog.scrollTop = 0;
  }

  for (const button of document.querySelectorAll('button.service[data-key], button[data-service]')) {
    button.addEventListener('click', () => showService(button.dataset.service ?? button.dataset.key));
  }

  // Keep old homepage bookmarks to service details and sections working.
  if (document.getElementById('home')) {
    function openBookmark() {
      const hash = location.hash.slice(1).replace(/^pfl-/, '');
      const key = hash.match(/^(?:services\/|service-)?m-([a-z]+)$/)?.[1];
      if (key && Object.hasOwn(serviceDetails, key)) {
        showService(key);
        return;
      }
      const sections = {
        'm-team': 'about/#team', 'm-about': 'about/', 'm-how': 'about/#process',
        'm-reviews': 'about/#reviews', 'm-faq': 'services/#faq',
        'pfl-services': 'services/', 'pfl-about': 'about/', 'pfl-contact': 'contact/'
      };
      const section = sections[hash] || sections[location.hash.slice(1)];
      if (typeof section === 'string') location.replace((russian ? '/ru/' : '/') + section);
    }
    window.addEventListener('hashchange', openBookmark);
    openBookmark();
    serviceDialog.addEventListener('close', () => {
      if (/^#(?:pfl-)?(?:services\/|service-)?m-/.test(location.hash)) {
        history.replaceState(history.state, '', location.pathname + location.search);
      }
    });
  }
})();
