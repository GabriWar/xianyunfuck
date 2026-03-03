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
        align-items: start !important;
        gap: 12px !important;
        width: 100% !important;
        max-width: ${maxWidth} !important;
        margin: 0 auto !important;
      }
      [class*="feeds-item-wrap"] {
        width: 100% !important;
        height: auto !important;
        display: flex !important;
        flex-direction: column !important;
      }
      [class*="feeds-content"] {
        flex: 0 0 auto !important;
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
