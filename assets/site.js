// oddlittleart.com: loops play only while on screen, never start under Reduce Motion, and each has a pause
// button. No outside requests, cookies or storage.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const loops = [...document.querySelectorAll('video[data-loop]')];
  const paused = new WeakSet();

  const label = (button, playing) => {
    button.setAttribute('aria-pressed', playing ? 'false' : 'true');
    button.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    button.dataset.state = playing ? 'playing' : 'paused';
  };

  const visible = new Map();
  const update = (video) => {
    const button = video.parentElement.querySelector('.loop-toggle');
    const shouldPlay = visible.get(video) && !paused.has(video) && !reduce.matches;
    if (shouldPlay) {
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    } else {
      video.pause();
    }
    if (button) label(button, shouldPlay);
  };

  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        for (const e of entries) {
          visible.set(e.target, e.isIntersecting && e.intersectionRatio >= 0.35);
          update(e.target);
        }
      }, { threshold: [0, 0.35, 0.7] })
    : null;

  for (const video of loops) {
    video.muted = true;
    video.playsInline = true;
    video.removeAttribute('autoplay');
    const button = video.parentElement.querySelector('.loop-toggle');
    if (button) {
      button.hidden = false;
      button.addEventListener('click', () => {
        if (paused.has(video) || reduce.matches) {
          paused.delete(video);
          if (reduce.matches) {
            const p = video.play();
            if (p && p.catch) p.catch(() => {});
            label(button, true);
            return;
          }
        } else {
          paused.add(video);
        }
        update(video);
      });
    }
    if (observer) observer.observe(video);
    else { visible.set(video, true); update(video); }
  }
  reduce.addEventListener?.('change', () => loops.forEach(update));

  // Sections rise 16 px into place, only when motion is allowed; without this script everything simply shows.
  const reveals = [...document.querySelectorAll('.reveal')];
  if (!reduce.matches && 'IntersectionObserver' in window && reveals.length && !location.search.includes('measure')) {
    document.documentElement.classList.add('motion');
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  // Review captures (scripts/site/capture_site.sh) read the page height from here.
  if (location.search.includes('measure')) {
    addEventListener('load', () => { document.body.dataset.pageHeight = document.documentElement.scrollHeight; });
  }
})();
