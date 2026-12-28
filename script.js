document.getElementById('year').textContent = new Date().getFullYear();

const buttons = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.project-grid .card');

buttons.forEach((btn) => {
  btn.addEventListener('click', () => {
    buttons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    cards.forEach((card) => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !show);
    });
  });
});
