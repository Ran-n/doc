"""
Authors: Ran# <ran.hash@proton.me>
Created: 2026/12/23 14:48:52.322538
Revised: 2026/12/23 16:24:44.124968

The license page in a real browser: both themes, wide and narrow, every language.
"""

import pytest

LANGUAGES = ["gl", "en", "es", "pt", "fr", "de", "zh", "ja"]

# Every visible element with text of its own whose contrast with what is behind it is under 4.5:1.
LOW_CONTRAST = """() => {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = c => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1);
    return [...canvas.getImageData(0, 0, 1, 1).data]; };
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const root = rgba(getComputedStyle(document.documentElement).getPropertyValue('--bg'));
  const behind = el => { const layers = [];
    for (let e = el; e; e = e.parentElement) layers.push(rgba(getComputedStyle(e).backgroundColor));
    return layers.reduceRight((under, l) => under.map((v, i) => i < 3 ? v + (l[i] - v) * l[3] / 255 : v), root); };
  const bad = {};
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg, [aria-hidden=true]') || !el.checkVisibility()) continue;
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const a = lum(rgba(getComputedStyle(el).color).slice(0, 3)), b = lum(behind(el).slice(0, 3));
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < 4.5) bad[el.className || el.id || el.tagName] = ratio.toFixed(2);
  }
  return bad;
}"""


@pytest.mark.parametrize("scheme", ["light", "dark"])
@pytest.mark.parametrize("width", [1280, 390])
def test_all_text_is_readable_and_nothing_overflows(open_page, scheme, width):
    page = open_page(scheme=scheme, width=width)
    page.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")
    page.wait_for_selector("#v1-body .lic-clause")
    page.click("#lang-trigger")
    assert page.evaluate("document.documentElement.dataset.theme") == scheme
    assert page.evaluate(LOW_CONTRAST) == {}
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_whole_license_is_rendered(open_page):
    page = open_page()
    numbers = page.locator("#current-body .lic-num").all_text_contents()
    assert numbers[0] == "1." and numbers[-1] == "51."
    assert {"7a.", "13a.", "20a.", "21a.", "21b.", "26b.", "31a."} <= set(numbers)
    panels = page.locator("#current-body pre.lic-tmpl").all_text_contents()
    assert any("CONTRIBUTORS" in p for p in panels) and any("OWNERSHIP SNAPSHOT" in p for p in panels)
    assert "BOX0" not in page.locator("#current-body").inner_text()


@pytest.mark.parametrize("lang", LANGUAGES)
def test_language_choice_applies_and_is_kept(open_page, lang):
    page = open_page(width=390)
    page.click("#lang-trigger")
    page.locator(".lang-option").nth(LANGUAGES.index(lang)).click()
    assert page.evaluate("document.documentElement.lang") == lang
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.reload()
    page.wait_for_selector("#current-body .lic-clause")
    assert page.evaluate("document.documentElement.lang") == lang
    assert f"lang={lang}" in page.get_attribute("#nav-breren", "href")


def test_translated_edition_can_show_the_original(open_page):
    page = open_page(locale="gl-ES")
    page.click("details.archive > summary")
    page.click("#v1-entry > summary")
    page.wait_for_selector("#v1-notice", state="visible")
    assert page.get_attribute("#v1-body", "lang") == "gl"
    assert page.get_attribute("#current-body", "lang") == "en"
    page.click("#v1-original-toggle")
    page.wait_for_selector("#v1-notice", state="hidden")
    page.reload()
    page.wait_for_selector("#v1-body .lic-clause", state="attached")
    assert page.get_attribute("#v1-body", "lang") == "en"


def test_previous_edition_stays_readable(open_page):
    page = open_page(locale="gl-ES")
    page.click("details.archive > summary")
    page.click("#v2-entry > summary")
    page.wait_for_selector("#v2-body .lic-clause", state="visible")
    assert page.inner_text("#v2-title") == "Versión 2.0"
    assert page.locator("#v2-body .lic-num").all_text_contents()[-1] == "46."
    assert not page.is_visible("#v2-original-toggle")


def test_theme_button_switches_and_is_kept(open_page):
    page = open_page(scheme="light")
    page.click("#theme-toggle")
    page.reload()
    assert page.evaluate("document.documentElement.dataset.theme") == "dark"


def test_card_folds_and_unfolds(open_page):
    page = open_page()
    page.click("#current-condense-toggle")
    assert not page.is_visible("#current-body")
    page.reload()
    page.wait_for_selector("#current-body .lic-clause", state="attached")
    assert not page.is_visible("#current-body")
    assert page.get_attribute("#current-condense-toggle", "aria-expanded") == "false"
    page.click("#current-condense-toggle")
    assert page.is_visible("#current-body")


def test_failed_load_says_so(open_page):
    page = open_page(block="**/license-text/**")
    page.wait_for_function("document.getElementById('current-body').textContent.includes('Unable to load')")


def test_language_menu_works_with_the_keyboard(open_page):
    page = open_page()
    focused = "document.activeElement.textContent.trim()"
    page.focus("#lang-trigger")
    page.keyboard.press("Enter")
    assert page.evaluate(focused) == "English"
    page.keyboard.press("ArrowUp")
    assert page.evaluate(focused) == "Galego"
    page.keyboard.press("ArrowUp")
    assert page.evaluate(focused) == "日本語"
    page.keyboard.press("ArrowDown")
    assert page.evaluate(focused) == "Galego"
    page.keyboard.press("Escape")
    assert not page.is_visible("#lang-menu")
    assert page.evaluate("document.activeElement.id") == "lang-trigger"


@pytest.mark.parametrize(("origin", "lang"), [("https://breren.com", "gl"), ("https://example.com", "en")])
def test_only_trusted_sites_can_set_language_and_theme(open_page, origin, lang):
    page = open_page(scheme="light")
    page.evaluate(
        "origin => dispatchEvent(new MessageEvent('message',"
        " { origin, data: { type: 'rn-preset', lang: 'gl', theme: 'dark' } }))",
        origin,
    )
    assert page.evaluate("document.documentElement.lang") == lang
    assert page.evaluate("document.documentElement.dataset.theme") == ("dark" if lang == "gl" else "light")


def test_works_when_the_browser_blocks_storage(open_page):
    blocked = "Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked'); } })"
    page = open_page(scheme="light", script=blocked)
    page.click("#theme-toggle")
    assert page.evaluate("document.documentElement.dataset.theme") == "dark"
    page.click("#theme-toggle")
    assert page.evaluate("document.documentElement.dataset.theme") == "light"
