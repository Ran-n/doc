/*
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/12/23 14:48:46.672001
+ Revised: 	2026/12/23 15:09:01.541050
*/

// The visitor's saved choices (language, theme).

// localStorage throws when the browser blocks storage for an embedded
// page; the choices then last for this visit only.
var sessionSettings = {};
export function readSetting(key) {
  try { return localStorage.getItem(key); } catch { return sessionSettings[key] || null; }
}
export function writeSetting(key, value) {
  sessionSettings[key] = value;
  try { localStorage.setItem(key, value); } catch (e) {
    console.warn('Cannot save the ' + key + ' setting:', e);
  }
}
