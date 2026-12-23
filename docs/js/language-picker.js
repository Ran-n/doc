/*
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/12/23 15:05:01.382068
+ Revised: 	2026/12/23 15:31:57.557051
*/

// The language menu in the header: a button with the current language and the list it opens.

import { currentLang } from './i18n.js';
import { BY_CODE, LANGUAGES } from './languages.js';

function byId(id) { return document.getElementById(id); }

function setOpen(open) {
  byId('lang-menu').hidden = !open;
  byId('lang-trigger').setAttribute('aria-expanded', String(open));
}

// Moves through the open menu; the ends wrap around.
function moveFocus(key) {
  var options = Array.from(byId('lang-menu').querySelectorAll('.lang-option'));
  var at = options.indexOf(document.activeElement);
  var next = { ArrowDown: at + 1, ArrowUp: at < 0 ? -1 : at - 1, Home: 0, End: -1 }[key];
  if (next === undefined) return false;
  options.at(next % options.length).focus();
  return true;
}

function createOption(lang, onPick) {
  var li = document.createElement('li');
  li.setAttribute('role', 'presentation');
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'lang-option';
  btn.setAttribute('role', 'option');
  btn.innerHTML = '<span class="flag">' + lang.flag + '</span><span>' + lang.name + '</span>';
  btn.addEventListener('click', function () {
    onPick(lang.code);
    setOpen(false);
    byId('lang-trigger').focus();
  });
  li.appendChild(btn);
  return li;
}

export function updateLanguagePicker() {
  var lang = BY_CODE[currentLang];
  byId('lang-trigger-flag').innerHTML = lang.flag;
  byId('lang-trigger-name').textContent = lang.name;
  byId('lang-menu').querySelectorAll('.lang-option').forEach(function (btn, i) {
    btn.setAttribute('aria-selected', String(LANGUAGES[i].code === currentLang));
  });
}

export function setupLanguagePicker(onPick) {
  var trigger = byId('lang-trigger');
  var menu = byId('lang-menu');
  LANGUAGES.forEach(function (lang) { menu.appendChild(createOption(lang, onPick)); });
  updateLanguagePicker();
  trigger.addEventListener('click', function () {
    setOpen(menu.hidden);
    if (!menu.hidden) menu.querySelector('[aria-selected="true"]').focus();
  });
  document.addEventListener('click', function (e) {
    if (!menu.hidden && !e.target.closest('.lang-picker')) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (menu.hidden) return;
    if (e.key === 'Escape') { setOpen(false); trigger.focus(); }
    if (moveFocus(e.key)) e.preventDefault();
  });
}
