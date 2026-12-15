const get = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const freeGallery = matchMedia('(max-width: 1000px), (pointer: coarse), (prefers-reduced-motion: reduce), (max-height: 540px)');
const hero = get('.hero');
const title = get('h1');
const header = get('#site-header');
const statement = get('#statement');
const work = get('#work');
const track = get('.gallery-track');
const projects = all('.project');
const progress = get('.progress div');
const previous = get('#prev');
const next = get('#next');
const photos = get('#peek');
const words = statement.textContent.trim().split(/\s+/).map(word => {
  const part = document.createElement('span');
  part.textContent = word;
  return part;
});
statement.replaceChildren(...words.flatMap(word => [word, ' ']));

all('.service').forEach(button => {
  const thumb = button.querySelector('.thumb');
  if (!thumb) return;
  button.addEventListener('pointermove', event => {
    if (freeGallery.matches || event.pointerType === 'touch') return;
    const image = photos.querySelector('img');
    if (image.src !== thumb.src) {
      image.src = thumb.src;
      photos.style.aspectRatio = thumb.getAttribute('width') + ' / ' + thumb.getAttribute('height');
    }
    const right = event.clientX + 30;
    const left = event.clientX - photos.offsetWidth - 30;
    const x = clamp(right + photos.offsetWidth <= innerWidth - 24 ? right : left, 12, innerWidth - photos.offsetWidth - 24);
    const y = clamp(event.clientY - photos.offsetHeight - 20, 12, innerHeight - photos.offsetHeight - 12);
    photos.style.left = Math.round(x) + 'px';
    photos.style.top = Math.round(y) + 'px';
    photos.classList.add('visible');
  });
  button.addEventListener('pointerleave', () => photos.classList.remove('visible'));
});

let travel = 0;
let offsets = [];
let previousY = window.scrollY;
let shownWords = -1;
let pending = false;
let maxWidth = 119;
let distance = 0;

const freeReviews = matchMedia('(max-width: 760px), (pointer: coarse), (prefers-reduced-motion: reduce), (max-height: 619px)');
const reviews = get('#reviews');
const reviewStage = get('.review-stage');
const reviewMenu = get('.review-select');
const reviewButtons = all('.review-select button');
let selectedReview = -1;
let reviewStep = 0;
let reviewTravel = 0;

function selectReview(index) {
  if (index === selectedReview) return;
  selectedReview = index;
  reviewButtons.forEach((button, index) => {
    button.setAttribute('aria-pressed', index === selectedReview);
    const quote = document.getElementById(button.getAttribute('aria-controls'));
    quote.setAttribute('aria-hidden', index !== selectedReview);
  });
  if (reviewTravel) {
    const button = reviewButtons[index];
    const minVisible = button.offsetTop + button.offsetHeight - reviewMenu.clientHeight;
    const top = clamp(reviewMenu.scrollTop, Math.max(0, minVisible), button.offsetTop);
    reviewMenu.scrollTo({top, behavior:'smooth'});
  }
}

reviewButtons.forEach((button, index) => button.addEventListener('click', () => {
  selectReview(index);
  if (!reviewTravel) return;
  const top = scrollY + reviews.getBoundingClientRect().top + reviewStep * index;
  window.scrollTo({top:Math.ceil(top), behavior:'instant'});
}));
selectReview(0);

function layoutReviews() {
  const pinned = !freeReviews.matches && reviewButtons.length > 1;
  reviews.classList.toggle('is-pinned', pinned);
  // Keep long testimonials readable at short viewport heights.
  if (pinned && reviewStage.offsetHeight > innerHeight + 1) reviews.classList.remove('is-pinned');
  reviewStep = reviews.classList.contains('is-pinned') ? Math.max(290, Math.round(innerHeight * .56)) : 0;
  reviewTravel = reviewStep * (reviewButtons.length - 1);
  reviews.style.minHeight = reviewTravel ? (reviewStage.offsetHeight + reviewTravel) + 'px' : '';
}

function updateReviewScroll() {
  if (!reviewTravel) return;
  const bounds = reviews.getBoundingClientRect();
  if (bounds.top > 0 || bounds.bottom < 0) return;
  const index = Math.round(clamp(-bounds.top, 0, reviewTravel) / reviewStep);
  selectReview(index);
}

function layout() {
  // Accommodate the actual variable font and the width available beside the buttons.
  maxWidth = 121;
  title.style.setProperty('--width', maxWidth);
  const lines = [...title.children];
  while (maxWidth > 65 && lines.some(line => line.offsetWidth > title.clientWidth)) {
    maxWidth -= 2;
    title.style.setProperty('--width', maxWidth);
  }
  const gallery = get('.gallery');
  travel = Math.max(0, track.scrollWidth - track.clientWidth);
  work.style.height = freeGallery.matches ? '' : (gallery.offsetHeight + travel) + 'px';
  const first = get('.gallery-intro').offsetLeft;
  offsets = [0, ...projects.map(project => Math.min(travel, project.offsetLeft - first))];
  layoutReviews();
  refresh();
}

function updateGallery() {
  if (!freeGallery.matches) {
    const requested = Math.round(clamp(-work.getBoundingClientRect().top, 0, travel));
    if (track.scrollLeft !== requested) track.scrollLeft = requested;
  }
  distance = track.scrollLeft;
  const ratio = (track.clientWidth + distance) / track.scrollWidth;
  progress.style.transform = 'translateY(-1px) scaleX(' + ratio + ')';
  previous.disabled = distance <= 2;
  next.disabled = distance >= travel - 2;
}
function goToProject(offset) {
  if (freeGallery.matches) {
    track.scrollTo({ left:offset, behavior:reduced.matches ? 'instant' : 'smooth' });
  } else {
    window.scrollTo({ top:scrollY + work.getBoundingClientRect().top + offset, behavior:'smooth' });
  }
}
next.addEventListener('click', () => goToProject(offsets.find(offset => offset > distance + 2) ?? travel));
previous.addEventListener('click', () => goToProject(offsets.slice().reverse().find(offset => offset < distance - 2) ?? 0));
projects.forEach((project, index) => project.addEventListener('focus', () => {
  if (!project.matches(':focus-visible') || freeGallery.matches) return;
  goToProject(offsets[index + 1]);
}));
track.addEventListener('scroll', () => { if (freeGallery.matches) updateGallery() }, {passive:true});

function refresh() {
  pending = false;
  const y = window.scrollY;
  const height = innerHeight;
  const moving = y - previousY;
  if (Math.abs(moving) > 2 || y < 90) {
    header.classList.toggle('away', moving > 0 && y > 90);
    previousY = y;
  }
  header.classList.toggle('solid', y > 30);
  if (!reduced.matches && y < hero.offsetHeight + 100) {
    const fraction = clamp(y / hero.offsetHeight);
    title.style.setProperty('--width', maxWidth - (maxWidth - 72) * fraction);
  }
  const bounds = statement.getBoundingClientRect();
  const fraction = clamp((height * .89 - bounds.top) / (height * .44 + bounds.height * .45));
  const total = reduced.matches ? words.length : Math.round(words.length * fraction);
  if (total !== shownWords) {
    shownWords = total;
    words.forEach((word, i) => word.classList.toggle('faded', i >= total));
  }
  updateGallery();
  updateReviewScroll();
}
window.addEventListener('scroll', () => {
  photos.classList.remove('visible');
  if (pending) return;
  pending = true;
  requestAnimationFrame(refresh);
}, { passive:true });
window.addEventListener('resize', layout);
freeGallery.addEventListener('change', layout);
freeReviews.addEventListener('change', layout);
window.addEventListener('pageshow', layout);
document.fonts.ready.then(layout);
layout();
