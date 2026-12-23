/*
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/12/23 15:05:01.382068
+ Revised: 	2026/12/23 15:05:01.382068
*/

// The language menu in the header: a button with the current language and the list it opens.

import { currentLang } from './i18n.js';
import { BY_CODE, LANGUAGES } from './languages.js';

function byId(id) { return document.getElementById(id); }

function setOpen(open) {
  byId('lang-menu').hidden = !open;
  byId('lang-trigger').setAttribute('aria-expanded', String(open));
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
  trigger.addEventListener('click', function () { setOpen(menu.hidden); });
  document.addEventListener('click', function (e) {
    if (!menu.hidden && !e.target.closest('.lang-picker')) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { setOpen(false); trigger.focus(); }
  });
}
