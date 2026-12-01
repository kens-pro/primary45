(() => {
  'use strict';

  if (location.protocol === 'file:' || document.querySelector('#application-form[data-preview]')) return;

  const storageKey = 'primary45InternalMeasurementExpires';
  const testLength = 30 * 60 * 1000;
  const events = {
    form: 'lp_primary45_2027_reserve_click',
    phone: 'lp_primary45_2027_phone_click',
    line: 'lp_primary45_2027_line_click',
    map: 'lp_primary45_2027_map_click'
  };
  const pageSectionNames = {
    'top': 'header',
    'hero-title': 'hero',
    'trial': 'intro',
    'music-play-title': 'music_play',
    'application': 'form',
    'stickyCta': 'sticky',
    'access': 'access'
  };
  const testBanner = document.querySelector('#measurement-test-banner');
  let expires = 0;
  let testTimer;

  const isInternalTest = () => expires > Date.now();

  function setTestMode(until) {
    expires = until;
    window.clearTimeout(testTimer);
    const active = isInternalTest();
    if (testBanner) testBanner.hidden = !active;
    try {
      if (active) window.sessionStorage.setItem(storageKey, String(until));
      else window.sessionStorage.removeItem(storageKey);
    } catch {
      // Test mode is still usable for this page when storage is unavailable.
    }

    if (active) testTimer = window.setTimeout(() => setTestMode(0), until - Date.now());
  }

  try {
    const until = Number(window.sessionStorage.getItem(storageKey));
    if (until > Date.now() && until <= Date.now() + testLength) setTestMode(until);
  } catch {
    // A storage restriction does not affect the reservation form.
  }

  document.addEventListener('keydown', event => {
    if (event.repeat || !event.ctrlKey || !event.altKey || !event.shiftKey || event.code !== 'KeyT') return;
    event.preventDefault();
    if (window.confirm('内部テストモードを有効にしますか？ テスト予約は実績集計から除外します。実送信にはテスト用の入力を使ってください。')) {
      setTestMode(Date.now() + testLength);
    }
  });

  function track(name, test, position) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: name,
      lp_id: 'primary45',
      opening_year: 2027,
      cta_position: position,
      measurement_test: test
    });
  }

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[data-cta]');
    if (!link || !Object.hasOwn(events, link.dataset.cta)) return;
    const area = link.closest('header, section, #stickyCta');
    const position = area && (pageSectionNames[area.id] || pageSectionNames[area.getAttribute('aria-labelledby')]);
    track(events[link.dataset.cta], isInternalTest(), position || 'body');
  });

  window.primary45Measurement = {
    isInternalTest,
    trackAcceptance(test) {
      track(test ? 'lp_internal_test_complete' : 'lp_primary45_2027_reserve_complete', test, 'form');
      if (test) setTestMode(0);
    }
  };
})();
