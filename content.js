(() => {
  const STYLE_ID = 'xianyu-columns-ext';

  function buildCSS(columns) {
    const maxWidth = columns === 1 ? '600px' : `min(${columns * 320}px, 100%)`;
    return `
      /* Hide sidebar */
      [class*="sidebar-container"] { display: none !important; }

      /* Hide login modal, dark overlay, and all login-related UI */
      .ant-modal-mask,
      .ant-modal-wrap,
      [class*="login-modal"],
      [class*="login-iframe"],
      #xy-login-iframe,
      [class*="bottomLead"],
      [class*="closeIconBg"],
      [class*="surveyWrap"],
      .J_MIDDLEWARE_FRAME_WIDGET {
        display: none !important;
      }

      /* Unlock scroll */
      html, body {
        overflow: auto !important;
        overflow-y: auto !important;
        position: static !important;
        height: auto !important;
        touch-action: auto !important;
      }

      /* Full-width parent containers */
      #ice-container,
      [class*="content-container"],
      [class*="search-container"] {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 auto !important;
      }

      /* Column grid */
      [class*="feeds-list-container"] {
        display: grid !important;
        grid-template-columns: repeat(${columns}, 1fr) !important;
        gap: 12px !important;
        width: 100% !important;
        max-width: ${maxWidth} !important;
        margin: 0 auto !important;
      }
      [class*="feeds-item-wrap"] {
        width: 100% !important;
      }

      /* Hide original pagination */
      [class*="pagination"], [class*="Pagination"] {
        display: none !important;
      }

      /* Loading indicator */
      #xianyu-ext-loader {
        text-align: center;
        padding: 20px;
        color: #999;
        font-size: 14px;
        grid-column: 1 / -1;
      }
    `;
  }

  function applyStyle(columns) {
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      document.head.appendChild(el);
    }
    el.textContent = buildCSS(columns);
  }

  // --- Infinite scroll ---
  let currentPage = 1;
  let loading = false;
  let noMore = false;

  function getSearchQuery() {
    const params = new URLSearchParams(window.location.search);
    return params.get('q') || '';
  }

  function getPageUrl(page) {
    const url = new URL(window.location.href);
    url.searchParams.set('pageNumber', page);
    return url.toString();
  }

  async function loadNextPage() {
    if (loading || noMore) return;
    loading = true;

    const feedContainer = document.querySelector('[class*="feeds-list-container"]');
    if (!feedContainer) { loading = false; return; }

    // Show loader
    let loader = document.getElementById('xianyu-ext-loader');
    if (!loader) {
      loader = document.createElement('div');
      loader.id = 'xianyu-ext-loader';
      feedContainer.appendChild(loader);
    }
    loader.textContent = 'Loading more...';

    currentPage++;

    try {
      const resp = await fetch(getPageUrl(currentPage));
      const html = await resp.text();

      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const newItems = doc.querySelectorAll('[class*="feeds-item-wrap"]');

      if (newItems.length === 0) {
        noMore = true;
        loader.textContent = 'No more results';
        return;
      }

      // Insert new items before the loader
      newItems.forEach(item => {
        feedContainer.insertBefore(item, loader);
      });

      loader.textContent = '';
    } catch (e) {
      loader.textContent = 'Failed to load more';
      currentPage--;
    } finally {
      loading = false;
    }
  }

  // Detect current page number from URL
  function initPageNumber() {
    const params = new URLSearchParams(window.location.search);
    currentPage = parseInt(params.get('pageNumber')) || 1;
  }

  function setupInfiniteScroll() {
    initPageNumber();

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !loading && !noMore) {
          loadNextPage();
        }
      });
    }, { rootMargin: '600px' });

    // Watch for the feed container to appear, then observe the footer/end
    const waitForFeed = setInterval(() => {
      const feedContainer = document.querySelector('[class*="feeds-list-container"]');
      if (feedContainer && feedContainer.children.length > 0) {
        clearInterval(waitForFeed);

        // Create a sentinel element at the end of the feed
        const sentinel = document.createElement('div');
        sentinel.id = 'xianyu-ext-sentinel';
        sentinel.style.height = '1px';
        sentinel.style.gridColumn = '1 / -1';
        feedContainer.appendChild(sentinel);
        observer.observe(sentinel);
      }
    }, 500);
  }

  // Only run infinite scroll on search pages
  if (window.location.pathname.includes('/search')) {
    setupInfiniteScroll();
  }

  // Load saved column count and apply
  chrome.storage.sync.get({ columns: 1 }, (data) => {
    applyStyle(data.columns);
  });

  // Live update when popup changes the value
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.columns) {
      applyStyle(changes.columns.newValue);
    }
  });
})();
