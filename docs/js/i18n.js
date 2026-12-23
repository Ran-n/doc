/*
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/12/23 14:48:32.399595
+ Revised: 	2026/12/23 14:48:32.399595
*/

// The current language and its texts.

import { SUPPORTED } from './languages.js';
import { readSetting } from './settings.js';
import { STRINGS } from './strings.js';

export var currentLang = detectLang();

function detectLang() {
  var stored = readSetting('rn-lang');
  if (stored && SUPPORTED.indexOf(stored) !== -1) return stored;
  var candidates = navigator.languages || [navigator.language || 'en'];
  for (var i = 0; i < candidates.length; i++) {
    var code = (candidates[i] || '').slice(0, 2).toLowerCase();
    if (SUPPORTED.indexOf(code) !== -1) return code;
  }
  return 'en';
}

export function t(key) {
  var dict = STRINGS[currentLang] || STRINGS.en;
  return dict[key] || STRINGS.en[key] || key;
}

export function setCurrentLang(code) { currentLang = code; }
