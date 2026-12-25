(() => {
  'use strict';

  const counterId = 99314887;
  const counterScript = 'https://mc.yandex.ru/metrika/tag.js';
  const consentKey = 'dubrava.analytics-consent';
  const disableFlag = 'disableYaCounter' + counterId;
  const publicSite = ['www.dubrava-samara.ru', 'dubrava-samara.ru'].includes(location.hostname);
  let counterStarted = false;

  function applyConsent(choice) {
    const allowed = publicSite && choice === 'allowed';
    window[disableFlag] = !allowed;
    if (!allowed && counterStarted) {
      window.ym(counterId, 'destruct');
      counterStarted = false;
    }
    if (!allowed || counterStarted) return;

    counterStarted = true;
    window.dataLayer = window.dataLayer || [];
    if (!window.ym) {
      window.ym = function () {
        (window.ym.a = window.ym.a || []).push(arguments);
      };
      window.ym.l = Date.now();
    }
    if (!document.querySelector('script[src="' + counterScript + '"]')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = counterScript;
      document.head.append(script);
    }
    window.ym(counterId, 'init', {
      ecommerce: 'dataLayer',
      accurateTrackBounce: true,
      trackLinks: true,
      webvisor: false
    });
  }

  let savedChoice = null;
  try {
    savedChoice = localStorage.getItem(consentKey);
  } catch {
    // The buttons still work for this page if browser storage is unavailable.
  }

  const notice = document.createElement('section');
  notice.className = 'analytics-consent';
  notice.id = 'analytics-consent';
  notice.setAttribute('aria-labelledby', 'analytics-consent-title');
  notice.hidden = true;
  notice.innerHTML = `
    <h2 id="analytics-consent-title">Аналитические cookie</h2>
    <p>Яндекс Метрика включится только с вашего согласия. Отказ не мешает бронированию. <a href="/docs/privacy_policy_ru.pdf">Политика cookie</a></p>
    <div class="analytics-consent-actions">
      <button type="button" data-analytics-choice="allowed">Разрешить аналитику</button>
      <button type="button" data-analytics-choice="declined">Отклонить</button>
    </div>
  `;

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'analytics-settings';
  settings.textContent = 'Настройки cookie';
  settings.setAttribute('aria-controls', notice.id);
  settings.setAttribute('aria-expanded', 'false');
  const footer = document.querySelector('footer');
  if (footer) {
    footer.append(settings);
  } else {
    const settingsRow = document.createElement('div');
    settingsRow.className = 'analytics-settings-row';
    settingsRow.append(settings);
    document.body.append(settingsRow);
  }
  document.body.append(notice);

  function showSettings(open) {
    notice.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  }

  settings.addEventListener('click', () => {
    const opening = notice.hidden;
    showSettings(opening);
    if (opening) notice.querySelector('button').focus({preventScroll: true});
  });
  notice.querySelectorAll('[data-analytics-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      const choice = button.dataset.analyticsChoice;
      try {
        localStorage.setItem(consentKey, choice);
      } catch {
        // The choice still applies to this page.
      }
      showSettings(false);
      if (document.activeElement === button) settings.focus({preventScroll: true});
      applyConsent(choice);
    });
  });
  window.addEventListener('storage', (event) => {
    if (event.key === consentKey) applyConsent(event.newValue);
  });
  applyConsent(savedChoice);
  if (!['allowed', 'declined'].includes(savedChoice)) showSettings(true);
})();
