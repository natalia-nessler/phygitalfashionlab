(() => {
  const steps = document.querySelectorAll('.steps li');
  const counter = document.getElementById('current');
  let lastStep = -1;
  let pending = false;

  function refresh() {
    pending = false;
    let active = 0;
    steps.forEach((step, index) => {
      if (step.getBoundingClientRect().top < innerHeight * .5) active = index;
    });
    if (active === lastStep) return;
    lastStep = active;
    steps.forEach((step, index) => step.classList.toggle('active', index === active));
    counter.textContent = String(active + 1).padStart(2, '0');
  }

  window.addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(refresh);
  }, {passive:true});
  window.addEventListener('resize', refresh);
  window.addEventListener('pageshow', refresh);
  document.fonts.ready.then(refresh);
  refresh();
})();
