/*
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/12/23 14:48:32.723207
+ Revised: 	2026/12/23 14:48:32.723207
*/

// The languages of the picker: code, flag and own name, in menu order.

var FLAG_GALEGO = '<svg viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="20" fill="#ffffff"/><polygon points="0,20 0,14 24,0 30,0" fill="#0090d6"/></svg>';
var FLAG_GB = '<svg viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="20" fill="#00247d"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#ffffff" stroke-width="4"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#cf142b" stroke-width="1.5"/><path d="M15,0 V20 M0,10 H30" stroke="#ffffff" stroke-width="6.5"/><path d="M15,0 V20 M0,10 H30" stroke="#cf142b" stroke-width="4"/></svg>';
var FLAG_ES = '<svg viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="20" fill="#aa151b"/><rect width="30" height="10" y="5" fill="#f1bf00"/></svg>';
var FLAG_PT = '<svg viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="20" fill="#da291c"/><rect width="12" height="20" fill="#046a38"/><circle cx="12" cy="10" r="3.4" fill="#f2c500" stroke="#da291c" stroke-width="0.3"/></svg>';
var FLAG_FR = '<svg viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="10" height="20" fill="#0055a4"/><rect width="10" height="20" x="10" fill="#ffffff"/><rect width="10" height="20" x="20" fill="#ef4135"/></svg>';
var FLAG_DE = '<svg viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="6.67" fill="#000000"/><rect width="30" height="6.67" y="6.67" fill="#dd0000"/><rect width="30" height="6.66" y="13.34" fill="#ffce00"/></svg>';
var FLAG_CN = '<svg viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="20" fill="#de2910"/><g fill="#ffde00"><path d="M5,2 L6,5.2 L9,3.2 L7,6 L9,7 L5.8,6.6 L6,10 L4.6,6.9 L2,8.5 L3.8,5.7 L1,4.6 L4.4,4.6 Z"/><circle cx="10.5" cy="1.5" r="0.7"/><circle cx="12" cy="4" r="0.7"/><circle cx="12" cy="7" r="0.7"/><circle cx="10" cy="9" r="0.7"/></g></svg>';
var FLAG_JP = '<svg viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="20" fill="#ffffff"/><circle cx="15" cy="10" r="5.5" fill="#bc002d"/></svg>';

export var LANGUAGES = [
  { code: 'gl', flag: FLAG_GALEGO, name: 'Galego' },
  { code: 'en', flag: FLAG_GB, name: 'English' },
  { code: 'es', flag: FLAG_ES, name: 'Español' },
  { code: 'pt', flag: FLAG_PT, name: 'Português' },
  { code: 'fr', flag: FLAG_FR, name: 'Français' },
  { code: 'de', flag: FLAG_DE, name: 'Deutsch' },
  { code: 'zh', flag: FLAG_CN, name: '中文' },
  { code: 'ja', flag: FLAG_JP, name: '日本語' }
];

export var SUPPORTED = LANGUAGES.map(function (l) { return l.code; });
export var BY_CODE = {};
LANGUAGES.forEach(function (l) { BY_CODE[l.code] = l; });
