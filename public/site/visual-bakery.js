(() => {
  const reelLink = document.querySelector('.reel-cover');
  const reel = document.getElementById('reel-player');
  const film = reel.querySelector('video');
  const processVideo = document.querySelector('.case-film video');
  reel.querySelector('.close').addEventListener('click', () => reel.close());
  for (const link of document.querySelectorAll('a[aria-controls="reel-player"]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      processVideo.pause();
      if (!film.hasAttribute('src')) film.src = reelLink.href;
      film.currentTime = Number(link.hash.slice(3)) || 0;
      reel.showModal();
      film.play().catch(() => { /* Native controls stay available. */ });
    });
  }
  reel.addEventListener('close', () => film.pause());
})();
