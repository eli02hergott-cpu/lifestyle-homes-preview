const showcase = document.querySelector('.showcase');
if (showcase) {
  const slides = [...showcase.querySelectorAll('[data-slide]')];
  const views = [...showcase.querySelectorAll('[data-view]')];
  const label = showcase.querySelector('[aria-live]');
  let current = 0;
  function show(index) {
    current = (index + views.length) % views.length;
    views.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === current));
      slides[i].hidden = i !== current;
    });
    label.lastChild.textContent = ' ' + views[current].getAttribute('aria-label');
  }
  views.forEach((button, i) => button.addEventListener('click', () => show(i)));
  showcase.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => show(current + Number(button.dataset.step)));
  });
  showcase.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === 'ArrowLeft') show(current - 1);
  });
  let start;
  showcase.addEventListener('touchstart', e => { start = e.touches[0]; }, { passive: true });
  showcase.addEventListener('touchend', e => {
    if (!start) return;
    const end = e.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(55, Math.abs(end.clientY - start.clientY))) show(current + (dx < 0 ? 1 : -1));
    start = null;
  });
}

const filters = [...document.querySelectorAll('.room-filters button')];
if (filters.length) {
  const items = document.querySelectorAll('.portfolio-grid .item');
  const hash = button => button.dataset.cat.toLowerCase().replace(/[^a-z]+/g, '-');
  function filter() {
    const active = filters.find(button => hash(button) === location.hash.slice(1)) || filters[0];
    filters.forEach(button => button.setAttribute('aria-pressed', String(active === button)));
    items.forEach(item => {
      item.hidden = !!active.dataset.cat && item.dataset.category !== active.dataset.cat;
    });
  }
  filters.forEach(button => button.addEventListener('click', () => {
    history.replaceState(null, '', location.pathname + location.search + (hash(button) ? '#' + hash(button) : ''));
    filter();
    const section = button.closest('section');
    if (section.getBoundingClientRect().top < 0) {
      section.scrollIntoView({ behavior: 'instant' });
    }
  }));
  window.addEventListener('hashchange', filter);
  filter();
}
