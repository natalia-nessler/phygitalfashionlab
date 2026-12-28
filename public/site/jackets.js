const russian = document.documentElement.lang === 'ru';
const jacketNames = russian
  ? { check: 'Жакет в клетку', linen: 'Льняной жакет' }
  : { check: 'Checked jacket', linen: 'Linen jacket' };
const viewNames = russian
  ? { front: 'вид спереди', side: 'вид сбоку', back: 'вид сзади' }
  : { front: 'front view', side: 'side view', back: 'back view' };
const avatarLabel = russian ? 'на индивидуальном аватаре' : 'on a custom avatar';

// Size the illustrations against the shorter translation at the current column width.
const methodCopy = document.querySelector('.method-copy');
const methodImages = document.querySelector('.method-detail');
const visibleMethodCopy = methodCopy.querySelector('.look-notes');
const otherMethodCopy = methodCopy.querySelector('template').content.firstElementChild;
methodCopy.append(otherMethodCopy);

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
