const filters = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('[data-category]');
const statusMessage = document.querySelector('.gallery__status');

for (const filter of filters) {
  filter.addEventListener('click', () => {
    const category = filter.dataset.filter;
    let visibleCount = 0;

    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button === filter));
    }

    for (const card of cards) {
      const isVisible = category === 'all' || card.dataset.category === category;
      card.hidden = !isVisible;

      if (isVisible) {
        visibleCount += 1;
      }
    }

    const label = visibleCount === 1 ? 'imagem' : 'imagens';
    statusMessage.textContent = `${visibleCount} ${label}`;
  });
}
