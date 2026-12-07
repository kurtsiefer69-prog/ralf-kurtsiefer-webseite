/* Optional, cookie-free Cloudflare Web Analytics. Consent is stored locally. */
(() => {
  'use strict';
  const key = 'rk-creative-tools-analytics-v1';
  let consent = null;
  try { consent = localStorage.getItem(key); } catch (_) {}
  function loadAnalytics() {
    if (document.getElementById('rk-analytics-beacon')) return;
    const script = document.createElement('script');
    script.id = 'rk-analytics-beacon';
    script.type = 'module';
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon', '{"token": "74c445df19c644dd9ed335edfcb9a304"}');
    document.body.appendChild(script);
  }
  const ui = document.createElement('div');
  ui.id = 'rk-analytics-preference';
  const shadow = ui.attachShadow({mode: 'open'});
  shadow.innerHTML = `<style>
    :host{position:fixed;bottom:10px;left:10px;z-index:9999;font:14px/1.5 system-ui,sans-serif;color:#f1e5d0}
    button,a{font:inherit} button{background:#272927;color:#f1e5d0;border:1px solid #b5a16f;border-radius:5px;padding:7px 11px;cursor:pointer}
    button:focus-visible,a:focus-visible{outline:2px solid #ffd87a;outline-offset:2px}
    .panel{background:#191b1b;border:1px solid #b5a16f;border-radius:8px;padding:14px;max-width:min(340px,calc(100vw - 50px));box-shadow:0 4px 18px #0006}
    p{margin:6px 0 10px} a{color:#f0d591} .actions{display:flex;gap:8px;flex-wrap:wrap}
    [hidden]{display:none!important}
  </style>
  <button id="settings" type="button" aria-label="Datenschutz: Statistik einstellen">Datenschutz</button>
  <section class="panel" id="panel" aria-label="Optionale Besucherstatistik" hidden>
    <strong>Optionale Besucherstatistik</strong>
    <p>Mit deiner Zustimmung nutzt Ralf Kurtsiefer Cloudflare Web Analytics, um Seitenaufrufe, Herkunft und Ladezeiten statistisch auszuwerten. Cloudflare verarbeitet technische Verbindungsdaten, verwendet laut Anbieter hierfür keine Tracking-Cookies und speichert die IP-Adresse nicht dauerhaft. Eine Verarbeitung außerhalb der EU ist möglich. Die Nutzung der Webseite bleibt auch ohne Zustimmung uneingeschränkt möglich.</p>
    <p>Deine Auswahl wird lokal gespeichert und kann jederzeit unter „Datenschutz“ geändert werden. <a href="https://www.cloudflare.com/de-de/privacypolicy/" target="_blank" rel="noopener noreferrer">Datenschutz bei Cloudflare</a>.</p>
    <div class="actions"><button type="button" id="allow">Statistik erlauben</button><button type="button" id="deny">Ablehnen</button></div>
  </section>`;
  document.body.appendChild(ui);
  const panel = shadow.getElementById('panel');
  const settings = shadow.getElementById('settings');
  const show = () => { panel.hidden = false; settings.hidden = true; };
  function choose(value) {
    const previous = consent;
    consent = value;
    try { localStorage.setItem(key, value); } catch (_) {}
    panel.hidden = true;
    settings.hidden = false;
    if (value === 'yes') loadAnalytics();
    if (previous === 'yes' && value === 'no') location.reload();
  }
  settings.addEventListener('click', show);
  shadow.getElementById('allow').addEventListener('click', () => choose('yes'));
  shadow.getElementById('deny').addEventListener('click', () => choose('no'));
  if (consent === 'yes') loadAnalytics();
  else if (consent !== 'no') show();
})();