/* =========================================================================
   SYS // FOOTER QUOTE TICKER ROTATION ENGINE
   File: js/_quote.app.js
   Automated Citation Feed // Asynchronous JSON Ingestion
   Cross-Fade Transition Cycle // Resilient DOM Selection
   ========================================================================= */

(async function initFooterQuotes() {
  /* =========================================================================
     SECTION 1: TIMING & ENDPOINT CONFIGURATION
     ========================================================================= */
  const API_URL = 'js/quotes.json';

  // Rotation Interval in Milliseconds:
  // 9600 = 9.6 seconds per quote.
  // HIGHER number (e.g. 14000) = Quotes stay on screen LONGER.
  // LOWER number (e.g. 6000) = Quotes cycle FASTER.
  const INTERVAL_MS = 9600;

  /* =========================================================================
     SECTION 2: DOM ELEMENT SELECTION
     Supports both ID (#footer-ticker) and class (.footer-quote-ticker) targeting
     to eliminate mounting failures across layout variants.
     ========================================================================= */
  const tickerEl = document.getElementById('footer-ticker') || document.querySelector('.footer-quote-ticker');
  if (!tickerEl) return;

  /* =========================================================================
     SECTION 3: ASYNCHRONOUS DATA INGESTION & TEMPLATE POPULATION
     ========================================================================= */
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`HTTP fetch failure: ${res.status}`);
    const data = await res.json();

    if (!data.quotes || !Array.isArray(data.quotes) || data.quotes.length === 0) return;

    // Build quote items with active class on initial index 0
    tickerEl.innerHTML = data.quotes.map((q, index) => {
      const quoteText = q.quote ? q.quote.replace(/"/g, '&quot;') : '';
      const authorText = q.author || 'Anonymous';
      return `
        <div class="footer-quote-ticker__item${index === 0 ? ' active' : ''}">
          <span class="footer-quote-ticker__text">&ldquo;${quoteText}&rdquo;</span>
          <span class="footer-quote-ticker__author">&mdash; ${authorText}</span>
        </div>
      `;
    }).join('');

    const items = tickerEl.querySelectorAll('.footer-quote-ticker__item');
    if (items.length <= 1) return;

    let currentIndex = 0;

    /* =========================================================================
       SECTION 4: ACTIVE TICK CROSS-FADE ROTATION
       Toggles .active CSS class on intervals; opacity fade handled in CSS.
       ========================================================================= */
    setInterval(() => {
      items[currentIndex].classList.remove('active');
      currentIndex = (currentIndex + 1) % items.length;
      items[currentIndex].classList.add('active');
    }, INTERVAL_MS);

  } catch (err) {
    console.warn('Quote ticker fallback mode active:', err.message);
    tickerEl.innerHTML = `
      <div class="footer-quote-ticker__item active">
        <span class="footer-quote-ticker__text">Axiom // Spatial Synthetics</span>
      </div>
    `;
  }
})();