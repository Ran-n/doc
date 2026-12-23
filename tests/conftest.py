"""
Authors: Ran# <ran.hash@proton.me>
Created: 2026/12/23 14:48:51.603239
Revised: 2026/12/23 16:27:43.720560

Serves docs/ on a free local port and opens the page in a headless Chromium.
"""

import functools
import http.server
import threading
from pathlib import Path
from typing import ClassVar

import pytest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    # Windows' registry can map .js to text/plain, which browsers refuse for modules.
    extensions_map: ClassVar = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def log_message(self, *args):
        """Keep requests out of the test output."""


class PageServer(http.server.ThreadingHTTPServer):
    # The default queue of 5 refused some of the ~18 files the page asks for at once.
    request_queue_size = 128


@pytest.fixture(scope="session")
def site():
    handler = functools.partial(QuietHandler, directory=ROOT / "docs")
    server = PageServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}/"
    server.shutdown()
    server.server_close()


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as p:
        chromium = p.chromium.launch()
        yield chromium
        chromium.close()


@pytest.fixture
def open_page(browser, site):
    """Opens the page in a fresh profile; fails the test on any script error or failed local request."""
    contexts, problems = [], []

    def _open(scheme="light", width=1280, locale="en-US", block=None, script=None):
        context = browser.new_context(color_scheme=scheme, viewport={"width": width, "height": 900}, locale=locale)
        contexts.append(context)
        page = context.new_page()
        page.on("request", lambda r: r.url.startswith(site) or problems.append(f"outside request: {r.url}"))
        if script:
            page.add_init_script(script)
        if block:
            page.route(block, lambda route: route.abort())
            page.goto(site)
            return page
        page.on("pageerror", lambda e: problems.append(str(e)))
        page.on("response", lambda r: r.status >= 400 and problems.append(f"{r.status} {r.url}"))
        page.goto(site)
        page.wait_for_selector("#current-body .lic-clause")
        return page

    yield _open
    for context in contexts:
        context.close()
    assert not problems, problems
