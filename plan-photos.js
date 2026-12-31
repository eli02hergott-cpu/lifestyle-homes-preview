const photoAction = document.querySelector('[data-show-photos]');
const photoViewer = document.querySelector('[data-lb]');
const shots = [...document.querySelectorAll('#photos .plan-shot')];
if (photoViewer?.showModal && shots.length) {
  photoAction.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    shots[0].click();
  });
  const caption = photoViewer.querySelector('[data-lb-cap]');
  const image = photoViewer.querySelector('[data-lb-img]');
  const counter = document.createElement('span');
  counter.className = 'photo-position';
  counter.setAttribute('aria-live', 'polite');
  caption.before(counter);
  new MutationObserver(() => {
    const index = shots.findIndex(shot => shot.href === image.src);
    counter.textContent = index < 0 ? '' : `Finished home  ·  ${index + 1} / ${shots.length}`;
  }).observe(image, {attributes:true, attributeFilter:['src']});
}
