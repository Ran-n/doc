#!/usr/bin/env python3
"""
Authors: Ran# <ran.hash@proton.me>
Created: 2026/12/23 14:48:53.472475
Revised: 2026/12/23 15:09:01.232605

The license texts: the copies agree, and the page lists exactly the files that exist.
"""

import json
import re
import subprocess

import pytest
from conftest import ROOT

TEXTS = ROOT / "docs" / "license-text"


def read(path):
    return path.read_text(encoding="utf-8")


def current_version():
    return re.search(r"^Version (\d+\.\d+)$", read(ROOT / "LICENSE"), re.MULTILINE)[1]


def js(module, name):
    """An exported value of one of the page's scripts, read through Node."""
    url = (ROOT / "docs" / "js" / module).as_uri()
    code = f"import(process.argv[1]).then(m => console.log(JSON.stringify(m.{name})))"
    result = subprocess.run(["node", "-e", code, url], capture_output=True, text=True, encoding="utf-8", check=False)
    assert result.returncode == 0, result.stderr
    return json.loads(result.stdout)


def test_license_archive_and_site_text_are_the_same():
    version = current_version()
    assert read(ROOT / "LICENSE") == read(ROOT / "licenses" / f"pbl_v{version}.md")
    assert read(ROOT / "LICENSE") == read(TEXTS / f"pbl-v{version}.en.txt")


def test_page_lists_exactly_the_translations_that_exist():
    listed = js("editions.js", "TRANSLATIONS")
    assert {f"{base}.{lang}.txt" for base in listed for lang in listed[base]} == {p.name for p in TEXTS.glob("*.txt")}


def test_every_language_has_every_page_text():
    strings = js("strings.js", "STRINGS")
    assert sorted(strings) == sorted(js("languages.js", "SUPPORTED"))
    for lang, texts in strings.items():
        assert texts.keys() == strings["en"].keys(), lang


@pytest.mark.parametrize("path", sorted(TEXTS.glob("*.txt")), ids=lambda p: p.stem)
def test_clauses_are_numbered_without_gaps(path):
    numbers = [int(n) for n in re.findall(r"^(\d+)\. ", read(path), re.MULTILINE)]
    assert numbers == list(range(1, len(numbers) + 1))


@pytest.mark.parametrize("doc", ["README.md", "CONTRIBUTING.md"])
def test_docs_name_the_license_version(doc):
    links = re.findall(r"\[PayBack License \(PBL\)([^\]]*)\]", read(ROOT / doc))
    assert set(links) == {f" v{current_version()}"}
