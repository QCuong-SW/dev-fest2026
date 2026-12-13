(() => {
  const filterBar = document.getElementById('filter-bar');
  const snackGrid = document.getElementById('snack-grid');
  const surpriseBtn = document.getElementById('surprise-btn');
  const statusAnnouncement = document.getElementById('status-announcement');
  const spotlight = document.getElementById('spotlight');
  const spotlightName = document.getElementById('spotlight-name');
  const spotlightCategory = document.getElementById('spotlight-category');
  const spotlightTagline = document.getElementById('spotlight-tagline');
  const spotlightReroll = document.getElementById('spotlight-reroll');
  const errorBanner = document.getElementById('error-banner');
  const errorMessage = document.getElementById('error-message');
  const retryBtn = document.getElementById('retry-btn');

  const state = {
    categories: ['All', 'Savory', 'Sweet', 'Drinks'],
    counts: { All: 0, Savory: 0, Sweet: 0, Drinks: 0 },
    items: [],
    activeCategory: 'All',
    highlightedId: null
  };

  function getCategoryFromUrl(validCategories) {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('category');
    return fromUrl && validCategories.includes(fromUrl) ? fromUrl : 'All';
  }

  function syncCategoryToUrl(category) {
    const url = new URL(window.location.href);
    if (category === 'All') {
      url.searchParams.delete('category');
    } else {
      url.searchParams.set('category', category);
    }
    window.history.replaceState({}, '', url);
  }

  function getVisibleItems() {
    if (state.activeCategory === 'All') {
      return state.items;
    }
    return state.items.filter((item) => item.category === state.activeCategory);
  }

  function updateStatus(message) {
    if (statusAnnouncement) {
      statusAnnouncement.textContent = message;
    }
  }

  function showError(message) {
    errorMessage.textContent = message;
    errorBanner.classList.remove('hidden');
    surpriseBtn.disabled = true;
    updateStatus('Unable to load snacks.');
  }

  function hideError() {
    errorBanner.classList.add('hidden');
  }

  function renderFilters() {
    filterBar.innerHTML = '';
    for (const category of state.categories) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn' + (state.activeCategory === category ? ' is-active' : '');
      btn.dataset.category = category;
      btn.setAttribute('aria-pressed', String(state.activeCategory === category));

      const label = document.createElement('span');
      label.textContent = category;

      const count = document.createElement('span');
      count.className = 'filter-count';
      count.textContent = String(state.counts[category] ?? 0);

      btn.append(label, count);
      btn.addEventListener('click', () => setActiveCategory(category));
      filterBar.appendChild(btn);
    }
  }

  function renderSpotlight() {
    const picked = state.items.find((item) => item.id === state.highlightedId);
    const visible = getVisibleItems();
    const isVisible = picked && visible.some((item) => item.id === picked.id);

    if (!isVisible) {
      spotlight.classList.add('hidden');
      return;
    }

    spotlightName.textContent = picked.name;
    spotlightCategory.textContent = picked.category;
    spotlightTagline.textContent = picked.tagline;
    spotlight.classList.remove('hidden');
  }

  function createPickedPill() {
    const pill = document.createElement('span');
    pill.className = 'picked-pill';
    pill.innerHTML =
      '<svg class="icon-xs" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M12 2l2.4 6.2L21 10.5l-5.2 4.1 1.7 6.4L12 17.4 6.5 21l1.7-6.4L3 10.5l6.6-2.3L12 2z" fill="currentColor"/>' +
      '</svg><span>Picked for you</span>';
    return pill;
  }

  function renderCards({ animateHighlight = false } = {}) {
    const visible = getVisibleItems();
    snackGrid.innerHTML = '';

    visible.forEach((item, index) => {
      const isHighlighted = item.id === state.highlightedId;
      const card = document.createElement('article');
      card.className = 'snack-card'
        + (isHighlighted ? ' is-highlighted' : '')
        + (isHighlighted && animateHighlight ? ' is-rolling' : '');
      card.style.setProperty('--card-index', String(index));
      card.dataset.snackId = item.id;
      card.dataset.category = item.category;
      card.tabIndex = 0;

      const media = document.createElement('div');
      media.className = 'card-media';

      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.alt || item.name;
      img.loading = index < 3 ? 'eager' : 'lazy';
      img.addEventListener('error', () => {
        media.classList.add('is-broken');
        media.textContent = `Photo unavailable: ${item.name}`;
      });
      media.appendChild(img);

      if (isHighlighted) {
        media.appendChild(createPickedPill());
      }

      const body = document.createElement('div');
      body.className = 'card-body';

      const header = document.createElement('div');
      header.className = 'card-header';

      const title = document.createElement('h2');
      title.className = 'card-title';
      title.textContent = item.name;

      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = item.category;

      header.append(title, badge);

      const tagline = document.createElement('p');
      tagline.className = 'card-tagline';
      tagline.textContent = item.tagline;

      const vibe = document.createElement('p');
      vibe.className = 'card-vibe';
      vibe.textContent = item.vibe;

      body.append(header, tagline, vibe);
      card.append(media, body);

      card.addEventListener('click', () => highlightItem(item.id, false));
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          highlightItem(item.id, false);
        }
      });

      snackGrid.appendChild(card);
    });

    surpriseBtn.disabled = visible.length === 0;
  }

  function highlightItem(id, shouldScroll = true) {
    const picked = state.items.find((item) => item.id === id);
    if (!picked) return;

    state.highlightedId = id;
    renderCards({ animateHighlight: true });
    renderSpotlight();
    updateStatus(`Picked ${picked.name} (${picked.category}).`);

    if (shouldScroll) {
      const target = snackGrid.querySelector(`[data-snack-id="${CSS.escape(id)}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }

  function setActiveCategory(category) {
    if (!state.categories.includes(category)) return;
    state.activeCategory = category;
    syncCategoryToUrl(category);

    const visible = getVisibleItems();
    if (!visible.some((item) => item.id === state.highlightedId)) {
      state.highlightedId = null;
    }

    renderFilters();
    renderCards();
    renderSpotlight();
    updateStatus(
      category === 'All'
        ? `Showing all ${visible.length} snacks.`
        : `Showing ${visible.length} ${category} snacks.`
    );
  }

  function surpriseMe() {
    const visible = getVisibleItems();
    if (visible.length === 0) return;

    const pool = visible.length > 1
      ? visible.filter((item) => item.id !== state.highlightedId)
      : visible;
    const choice = pool[Math.floor(Math.random() * pool.length)];
    highlightItem(choice.id, true);
  }

  async function loadSnacks() {
    hideError();
    try {
      const response = await fetch('/get', { headers: { Accept: 'application/json' } });
      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }
      const data = await response.json();
      if (!Array.isArray(data.items) || data.items.length === 0) {
        throw new Error('No snack items returned from /get.');
      }

      state.categories = Array.isArray(data.categories) ? data.categories : state.categories;
      state.counts = data.counts || state.counts;
      state.items = data.items;
      state.activeCategory = getCategoryFromUrl(state.categories);

      renderFilters();
      renderCards();
      renderSpotlight();

      const visible = getVisibleItems();
      updateStatus(
        state.activeCategory === 'All'
          ? `Showing all ${visible.length} snacks.`
          : `Showing ${visible.length} ${state.activeCategory} snacks.`
      );
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Unable to reach /get.');
    }
  }

  surpriseBtn.addEventListener('click', surpriseMe);
  spotlightReroll.addEventListener('click', surpriseMe);
  retryBtn.addEventListener('click', loadSnacks);

  loadSnacks();
})();
