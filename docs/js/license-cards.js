/*
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/12/23 14:48:33.107673
+ Revised: 	2026/12/23 16:24:43.876692
*/

// The license cards: loads each text, renders it, and runs the card buttons.

import { TRANSLATIONS } from './editions.js';
import { currentLang, t } from './i18n.js';
import { parseLicenseText } from './license-parser.js';
import { readSetting, writeSetting } from './settings.js';

// showOriginal: when true, that card shows the English original even though the
// page's UI language is a translation. Each card's own button toggles it, and
// the choice is kept.
var CARDS = [
  { edition: 'pbl-v2.1', body: 'current-body', notice: 'lic-notice', toggle: 'current-original-toggle' },
  { edition: 'pbl-v2.0', body: 'v2-body', notice: 'v2-notice', toggle: 'v2-original-toggle' },
  { edition: 'pbl-v1.0', body: 'v1-body', notice: 'v1-notice', toggle: 'v1-original-toggle' }
];
CARDS.forEach(function (card) { card.showOriginal = readSetting('rn-original-' + card.edition) === 'yes'; });
var texts = {};
var renderToken = 0;

function fetchLicenseText(key) {
  if (!texts[key]) {
    texts[key] = fetch('license-text/' + key + '.txt').then(function (res) {
      if (!res.ok) throw new Error('missing license text: ' + key);
      return res.text();
    });
  }
  return texts[key];
}

export function renderLicenses() {
  var token = ++renderToken;
  CARDS.forEach(function (card) { renderCard(card, token); });
}

function renderCard(card, token) {
  var body = document.getElementById(card.body);
  // Whether a translation exists for the UI language, whatever the card shows
  // now — decides whether the toggle button shows at all.
  var hasTranslation = currentLang !== 'en' && TRANSLATIONS[card.edition].indexOf(currentLang) !== -1;
  var translated = hasTranslation && !card.showOriginal;
  var key = card.edition + '.' + (translated ? currentLang : 'en');

  // Hide any notice left over from a previous language immediately —
  // otherwise it stays on screen (showing the wrong language) until this
  // fetch resolves, instead of disappearing the moment the switch happens.
  document.getElementById(card.notice).hidden = true;

  fetchLicenseText(key)
    .then(function (text) {
      if (token !== renderToken) return; // superseded by a later language switch
      body.replaceChildren(parseLicenseText(text));
      body.lang = translated ? currentLang : 'en';
      showCardControls(card, hasTranslation, translated);
    })
    .catch(function (err) {
      console.error('License text ' + key + ' failed to load:', err);
      delete texts[key]; // let a later render try again
      if (token !== renderToken) return;
      body.lang = currentLang;
      body.textContent = t('load_error');
    });
}

function showCardControls(card, hasTranslation, translated) {
  var notice = document.getElementById(card.notice);
  notice.hidden = !translated;
  notice.textContent = translated ? t('translation_notice') : '';
  var toggle = document.getElementById(card.toggle);
  toggle.hidden = !hasTranslation;
  toggle.textContent = translated ? t('view_original') : t('view_translation');
}

export function setupOriginalToggles() {
  CARDS.forEach(function (card) {
    document.getElementById(card.toggle).addEventListener('click', function () {
      card.showOriginal = !card.showOriginal;
      writeSetting('rn-original-' + card.edition, card.showOriginal ? 'yes' : 'no');
      renderLicenses();
    });
  });
}

// Lets the current PBL text be condensed away without framing it as one
// entry in a version list — a plain toggle on the card itself, not a
// <details> accordion like the archive entries use.
var currentCondensed = readSetting('rn-pbl-condensed') === 'yes';

export function updateCondenseLabel() {
  var btn = document.getElementById('current-condense-toggle');
  if (!btn) return;
  var label = currentCondensed ? t('expand_label') : t('condense_label');
  btn.setAttribute('aria-label', label);
  btn.title = label;
}

export function setupCondenseToggle() {
  var btn = document.getElementById('current-condense-toggle');
  if (!btn) return;
  showCondensed(btn);
  btn.addEventListener('click', function () {
    currentCondensed = !currentCondensed;
    writeSetting('rn-pbl-condensed', currentCondensed ? 'yes' : 'no');
    showCondensed(btn);
    updateCondenseLabel();
  });
}

function showCondensed(btn) {
  btn.closest('.license-card').classList.toggle('lic-condensed', currentCondensed);
  btn.setAttribute('aria-expanded', String(!currentCondensed));
}
