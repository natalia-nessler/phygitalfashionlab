const russian = document.documentElement.lang === 'ru';
const jacketNames = russian
  ? { check: 'Жакет в клетку', linen: 'Льняной жакет' }
  : { check: 'Checked jacket', linen: 'Linen jacket' };
const viewNames = russian
  ? { front: 'вид спереди', side: 'вид сбоку', back: 'вид сзади' }
  : { front: 'front view', side: 'side view', back: 'back view' };
const avatarLabel = russian ? 'на индивидуальном аватаре' : 'on a custom avatar';

// Size the illustrations against the shorter translation at the current column width.
const methodText = {
  en: [
    'During the course I learned to draft with CLO’s 3D Pen alongside my usual 2D methods. I worked with custom avatars made from body scans.',
    'Starting in 3D made it easier to take each person’s proportions and posture into account when setting the jacket’s shoulder line and volume.',
    'Flattening those shapes in CLO produced the basic 2D pattern pieces. From there I used standard flat patternmaking techniques to refine the cut and work out the details.'
  ],
  ru: [
    'На курсе я освоила каркасное построение в CLO 3D с помощью инструмента 3D Pen. Для жакетов я использовала индивидуальные аватары, созданные по 3D-сканам.',
    '3D-каркас позволяет уже на начальном этапе точнее учитывать модельные особенности изделия, осанку и пропорции фигуры.',
    'Из 3D-каркаса с помощью развёртки получаются базовые лекала, которые затем моделируются стандартными приёмами.'
  ]
};

const methodCopy = document.querySelector('.method-copy');
const methodImages = document.querySelector('.method-detail');

function createMethodCopy(language) {
  const copy = document.createElement('div');
  copy.className = 'look-notes';
  copy.lang = language;
  for (const text of methodText[language]) {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    copy.append(paragraph);
  }
  return copy;
}

const visibleMethodCopy = createMethodCopy(russian ? 'ru' : 'en');
const otherMethodCopy = createMethodCopy(russian ? 'en' : 'ru');
otherMethodCopy.classList.add('method-copy-measure');
otherMethodCopy.setAttribute('aria-hidden', 'true');
methodCopy.append(visibleMethodCopy, otherMethodCopy);

function matchMethodIllustrations() {
  const height = Math.min(visibleMethodCopy.offsetHeight, otherMethodCopy.offsetHeight);
  methodImages.style.setProperty('--method-height', `${height}px`);
}

const methodResize = new ResizeObserver(matchMethodIllustrations);
methodResize.observe(visibleMethodCopy);
methodResize.observe(otherMethodCopy);
matchMethodIllustrations();

for (const picker of document.querySelectorAll('.jackets .angles')) {
  const looks = picker.closest('figure').querySelectorAll('[data-look]');

  function showAngle() {
    const view = picker.querySelector(':checked').value;
    for (const link of looks) {
      const look = link.dataset.look;
      const image = link.querySelector('img');
      link.href = `/site/assets/jackets/${look}-${view}.webp`;
      image.src = link.href;
      image.alt = `${jacketNames[look]} ${avatarLabel}, ${viewNames[view]}`;
    }
  }

  picker.addEventListener('change', showAngle);
  window.addEventListener('pageshow', showAngle);
}
