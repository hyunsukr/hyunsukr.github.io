(() => {
  const filters = document.querySelectorAll('.filter');
  const cards = document.querySelectorAll('.journal-card');
  const search = document.querySelector('#journal-search');
  const empty = document.querySelector('#no-results');
  const status = document.querySelector('#results-status');
  let topic = 'all';
  function update() {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const matchesTopic = topic === 'all' || card.dataset.topics.split(' ').includes(topic);
      const matchesSearch = (card.textContent + ' ' + card.dataset.search).toLowerCase().includes(query);
      card.hidden = !(matchesTopic && matchesSearch);
      if (!card.hidden) visible++;
    });
    empty.hidden = visible !== 0;
    status.textContent = `${visible} ${visible === 1 ? 'article' : 'articles'}`;
  }
  filters.forEach(button => button.addEventListener('click', () => {
    topic = button.dataset.filter;
    filters.forEach(filter => {
      const selected = filter === button;
      filter.classList.toggle('active', selected);
      filter.setAttribute('aria-pressed', String(selected));
    });
    update();
  }));
  search.addEventListener('input', update);
})();
