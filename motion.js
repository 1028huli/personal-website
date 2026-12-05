(() => {
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const film = hero.querySelector('.hero-film');
  const journey = hero.parentElement;
  const toggle = document.querySelector('.motion-switch');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let choice;
  try { choice = localStorage.getItem('portfolio-motion'); } catch {}
  let enabled = false;
  let onScreen = true;

  function syncPlayback() {
    if (enabled && onScreen && !document.hidden) {
      // The poster remains available when the browser declines autoplay.
      film.play().catch(() => {});
    } else {
      film.pause();
    }
  }
  const sections = [...document.querySelectorAll('.section')];
  const targets = [...sections, ...document.querySelectorAll('.project, .skill-map, .result-list')];
  const clamp = value => Math.max(0, Math.min(1, value));
  let frame = 0;

  // Measure the layout containers, then move only their children. This keeps
  // each pose repeatable when the visitor scrolls back to the same position.
  function drawScroll() {
    frame = 0;
    if (!enabled || document.hidden) return;
    const viewport = document.documentElement.clientHeight;
    const heroHeight = hero.offsetHeight;
    const stickyTop = Math.min(0, viewport - heroHeight);
    const travel = Math.max(1, journey.offsetHeight - heroHeight);
    const progress = clamp((stickyTop - journey.getBoundingClientRect().top) / travel);
    const entry = targets.map(element => {
      const top = element.getBoundingClientRect().top;
      return clamp((viewport - top) / Math.min(viewport * .5, 380));
    });
    hero.style.setProperty('--sticky-top', stickyTop + 'px');
    hero.style.setProperty('--journey', progress.toFixed(4));
    targets.forEach((element, i) => {
      element.style.setProperty('--arrival', entry[i].toFixed(4));
    });
  }

  function scheduleScroll() {
    if (enabled && !frame && !document.hidden) frame = requestAnimationFrame(drawScroll);
  }

  window.addEventListener('scroll', scheduleScroll, {passive: true});
  window.addEventListener('resize', scheduleScroll);
  window.addEventListener('pageshow', scheduleScroll);
  // A case expansion, font change or device rotation can change the anchors.
  const layoutObserver = new ResizeObserver(scheduleScroll);
  [journey, hero, ...sections].forEach(element => layoutObserver.observe(element));

  function applyPreference() {
    enabled = choice === 'on' || (choice !== 'off' && !preference.matches);
    root.dataset.motion = enabled ? 'on' : 'off';
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.title = enabled ? '暂停动效' : '开启动效';
    toggle.textContent = enabled ? '动效已开' : '动效已关';
    if (enabled) drawScroll();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    syncPlayback();
  }
  toggle.addEventListener('click', () => {
    choice = enabled ? 'off' : 'on';
    try { localStorage.setItem('portfolio-motion', choice); } catch {}
    applyPreference();
  });
  preference.addEventListener('change', applyPreference);
  document.addEventListener('visibilitychange', () => {
    syncPlayback();
    scheduleScroll();
  });
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    syncPlayback();
  }).observe(hero);

  toggle.hidden = false;
  applyPreference();
})();
