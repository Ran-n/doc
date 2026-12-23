/*
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/12/23 14:48:45.944470
+ Revised: 	2026/12/23 15:05:02.177110
*/

// Starts the page: texts, language picker, theme, and the hand-off with breren.com.

import { currentLang, setCurrentLang, t } from './i18n.js';
import { setupLanguagePicker, updateLanguagePicker } from './language-picker.js';
import { SUPPORTED } from './languages.js';
import { renderLicenses, setupCondenseToggle, setupOriginalToggles, updateCondenseLabel } from './license-cards.js';
import { readSetting, writeSetting } from './settings.js';

// Trusted origins for the language/theme hand-off: any of my own
// properties may broadcast a preset, not just breren.com. Message
// shape: { type: 'rn-preset', lang: 'en', theme: 'dark' }.
var TRUSTED_ORIGINS = [
  'https://breren.com',
  'https://ran-n.github.io',
  'https://ran-n.gitlab.io',
  'https://ran-n.codeberg.page'
];

window.addEventListener('message', function (e) {
  if (TRUSTED_ORIGINS.indexOf(e.origin) === -1 || !e.data || e.data.type !== 'rn-preset') return;
  var lang = String(e.data.lang || '').toLowerCase();
  if (lang && SUPPORTED.indexOf(lang) !== -1) selectLang(lang);
  var theme = String(e.data.theme || '').toLowerCase();
  if (theme === 'light' || theme === 'dark') {
    writeSetting('rn-theme', theme);
    applyTheme(theme);
  }
});

function applyTexts() {
  document.getElementById('eyebrow').textContent = t('eyebrow');
  document.getElementById('hero-title').textContent = t('hero_title');
  document.getElementById('hero-lede').textContent = t('hero_lede');
  document.getElementById('effective-note').textContent = t('effective_note');
  document.getElementById('archive-toggle-label').textContent = t('archive_toggle_label');
  document.getElementById('archive-intro').textContent = t('archive_intro');
  document.getElementById('archive-tag-v1').textContent = t('archive_tag');
  document.getElementById('v1-title').textContent = t('v1_title');
  document.getElementById('v1-date').textContent = t('v1_date');
  document.getElementById('footer-note').firstChild.textContent = t('footer_note');
  updateRawTitles();
  updateCondenseLabel();
  updateThemeButtonLabel();
  renderLicenses();
  updateBrerenLinks();
}

function updateRawTitles() {
  ['current-link-raw-github', 'current-link-raw-gitlab', 'current-link-raw-codeberg',
   'v1-link-raw-github', 'v1-link-raw-gitlab', 'v1-link-raw-codeberg'].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    var platform = el.title.split('—').pop().trim();
    el.title = t('link_raw') + ' — ' + platform;
    el.setAttribute('aria-label', el.title);
  });
}

// A plain top-level navigation (target="_top" link click) can't carry a
// postMessage — the page unloads before any message would matter. So the
// hand-off back to breren.com rides along as query params instead;
// breren.com reads them on load and applies+strips them.
function updateBrerenLinks() {
  var theme = document.documentElement.getAttribute('data-theme') || effectiveTheme();
  var qs = '?lang=' + encodeURIComponent(currentLang) + '&theme=' + encodeURIComponent(theme);
  var href = 'https://breren.com/' + qs;
  var nav = document.getElementById('nav-breren');
  if (nav) nav.href = href;
}

function selectLang(code) {
  setCurrentLang(code);
  writeSetting('rn-lang', code);
  document.documentElement.lang = code;
  updateLanguagePicker();
  applyTexts();
}

// ---- theme --------------------------------------------------------

function effectiveTheme() {
  var stored = readSetting('rn-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.getElementById('theme-toggle').textContent = theme === 'dark' ? '☀️' : '🌙';
  updateThemeButtonLabel();
  updateBrerenLinks();
}
function updateThemeButtonLabel() {
  var theme = document.documentElement.getAttribute('data-theme');
  var btn = document.getElementById('theme-toggle');
  var label = theme === 'dark' ? t('theme_light') : t('theme_dark');
  btn.setAttribute('aria-label', label);
  btn.title = label;
}
function setupThemeToggle() {
  document.getElementById('theme-toggle').addEventListener('click', function () {
    var next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    writeSetting('rn-theme', next);
    applyTheme(next);
  });
}

setupLanguagePicker(selectLang);
setupThemeToggle();
setupOriginalToggles();
setupCondenseToggle();
applyTheme(effectiveTheme());
document.documentElement.lang = currentLang;
applyTexts();
