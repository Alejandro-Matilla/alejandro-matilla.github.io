"""Check production HTML for crawlers and confirm React still takes over navigation."""

import argparse
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree

from playwright.sync_api import expect, sync_playwright


NAME = "Alejandro Matilla Calvo"
CANONICAL = "https://alejandro-matilla.github.io/"
LINKEDIN = "https://www.linkedin.com/in/alejandro-matilla-calvo-0438b7351/"
ROOT = Path(__file__).resolve().parents[1]


class PageHead(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.canonicals = []
        self.schema = []
        self.title = []
        self.headings = []
        self._title = False
        self._h1 = False
        self._schema = None

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "meta":
            key = attributes.get("name") or attributes.get("property")
            if key:
                self.meta[key] = attributes.get("content", "")
        elif tag == "link" and "canonical" in attributes.get("rel", "").split():
            self.canonicals.append(attributes.get("href"))
        elif tag == "title":
            self._title = True
        elif tag == "h1":
            self._h1 = True
        elif tag == "br" and self._h1:
            self.headings.append(" ")
        elif tag == "script" and attributes.get("type") == "application/ld+json":
            self._schema = []

    def handle_endtag(self, tag):
        if tag == "title":
            self._title = False
        elif tag == "h1":
            self._h1 = False
        elif tag == "script" and self._schema is not None:
            self.schema.append(json.loads("".join(self._schema)))
            self._schema = None

    def handle_data(self, data):
        if self._title:
            self.title.append(data)
        if self._h1:
            self.headings.append(data)
        if self._schema is not None:
            self._schema.append(data)


def schema_nodes(value):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from schema_nodes(child)
    elif isinstance(value, list):
        for child in value:
            yield from schema_nodes(child)


def schema_type(node, name):
    types = node.get("@type", [])
    return name in (types if isinstance(types, list) else [types])


def inspect_build(dist):
    html = (dist / "index.html").read_text()
    head = PageHead()
    head.feed(html)
    assert "".join(head.title).startswith(NAME), "Put the full name first in the title"
    assert head.canonicals == [CANONICAL], "Use one canonical public homepage URL"
    assert head.meta.get("og:url") == CANONICAL
    assert NAME in head.meta.get("description", "")
    assert "noindex" not in head.meta.get("robots", "").lower()
    assert re.fullmatch(r"Alejandro\s+Matilla\s+Calvo\.?", " ".join(head.headings).strip()), (
        "The delivered HTML must contain the real homepage H1 before JavaScript runs"
    )

    nodes = list(schema_nodes(head.schema))
    people = [node for node in nodes if schema_type(node, "Person")]
    assert len(people) == 1, "Describe one primary person"
    assert people[0].get("name") == NAME
    assert people[0].get("url") == CANONICAL
    same_as = people[0].get("sameAs", [])
    assert LINKEDIN in (same_as if isinstance(same_as, list) else [same_as])
    websites = [node for node in nodes if schema_type(node, "WebSite")]
    assert len(websites) == 1 and websites[0].get("url") == CANONICAL

    image = urlsplit(head.meta.get("og:image", ""))
    assert image.scheme == "https" and image.netloc == urlsplit(CANONICAL).netloc
    assert (dist / image.path.lstrip("/")).is_file(), "The sharing image must exist"

    robots = (dist / "robots.txt").read_text()
    lines = [line.split("#", 1)[0].strip().lower() for line in robots.splitlines()]
    assert "user-agent: *" in lines
    assert "disallow: /" not in lines, "Do not block the public homepage"
    assert f"sitemap: {CANONICAL}sitemap.xml" in lines
    sitemap = ElementTree.parse(dist / "sitemap.xml")
    locations = [element.text for element in sitemap.iter() if element.tag.rsplit("}", 1)[-1] == "loc"]
    assert locations == [CANONICAL], "Hash views are not separate sitemap URLs"
    verification_files = list((ROOT / "public").glob("google*.html"))
    assert verification_files, "Preserve the supplied Search Console verification file"
    for verification in verification_files:
        assert (dist / verification.name).read_bytes() == verification.read_bytes(), (
            "The deployed verification file must match the supplied file"
        )
    print("PASS: name metadata, canonical, identity data, sharing image, robots, sitemap, and Google verification")


def inspect_browser(base_url):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path="/usr/bin/chromium", args=["--no-sandbox"]
        )
        static_context = browser.new_context(java_script_enabled=False)
        static_page = static_context.new_page()
        response = static_page.goto(base_url, wait_until="networkidle")
        assert response and response.status == 200
        assert "noindex" not in response.headers.get("x-robots-tag", "").lower()
        expect(static_page.locator("h1")).to_have_count(1)
        expect(static_page.locator("h1")).to_have_text(
            re.compile(r"^Alejandro\s*Matilla\s*Calvo\.?$")
        )
        expect(static_page.locator("h1")).to_be_visible()
        expect(static_page.locator("#about")).to_contain_text("Worcester Polytechnic Institute")
        expect(static_page.locator("#about")).to_contain_text("2028")
        for slug in ["adaptable-morphology", "pneumatic-actuators", "nan-011"]:
            assert static_page.locator(f'#featured a[href="#/projects/{slug}"]').count() > 0
        resume = static_page.get_by_role("link", name="Download resume", exact=True)
        expect(resume).to_be_visible()
        assert resume.get_attribute("href").endswith("Alejandro-Matilla-Resume.pdf")
        assert resume.get_attribute("download") == "Alejandro-Matilla-Calvo-Resume.pdf"
        expect(static_page.locator("#documents").get_by_role("link", name="View résumé", exact=True)).to_be_visible()
        static_context.close()
        print("PASS: JavaScript-disabled homepage exposes the name, education, featured work, and resume")

        context = browser.new_context(reduced_motion="reduce")
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda message: errors.append(message.text)
                if message.type == "error" and re.search(r"hydrat|React error", message.text, re.I) else None)
        page.goto(base_url + "#/projects/nan-011", wait_until="networkidle")
        expect(page.locator("h1")).to_have_count(1)
        expect(page.locator("h1")).to_have_text(re.compile(r"^Nan-011\.?$"))
        expect(page.locator("#home")).to_have_count(0)
        expect(page.locator(".detail-summary").get_by_role("heading", name="What I worked on", exact=True)).to_be_visible()
        expect(page.locator(".contribution-list li")).not_to_have_count(0)
        expect(page.locator(".project-notes").get_by_role("heading", name="Project details", exact=True)).to_be_visible()
        assert page.locator(".project-gallery").evaluate(
            'element => Boolean(element.compareDocumentPosition(document.querySelector(".project-notes")) & Node.DOCUMENT_POSITION_FOLLOWING)'
        )
        page.get_by_role("link", name=f"amc. — {NAME}, home", exact=True).click()
        expect(page.locator("h1")).to_have_text(re.compile(r"^Alejandro\s*Matilla\s*Calvo\.?$"))
        expect(page).to_have_title(re.compile(r"^Alejandro Matilla Calvo"))
        expect(page.locator('link[rel="canonical"]')).to_have_attribute("href", CANONICAL)
        carousel = page.get_by_role("region", name="Featured projects", exact=True)
        active = carousel.locator('.carousel-slide[data-active="true"]')
        first_title = active.locator("h3").inner_text()
        carousel.get_by_role("button", name="Next featured project", exact=True).click()
        expect(active.locator("h3")).not_to_have_text(first_title)
        page.get_by_role("button", name="Open navigation", exact=True).click()
        dialog = page.get_by_role("dialog", name="amc.", exact=True)
        expect(dialog).to_be_visible()
        dialog.get_by_role("link", name="Projects", exact=True).click()
        expect(page.locator("main [data-category]")).to_have_count(3)
        expect(page.locator("h1")).to_have_count(1)
        assert not errors, errors
        context.close()
        browser.close()
        print("PASS: direct project URLs, client takeover, home title, carousel, and menu work without React errors")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=ROOT / "dist")
    parser.add_argument("--url", default="http://127.0.0.1:4173/")
    args = parser.parse_args()
    inspect_build(args.dist)
    inspect_browser(args.url.rstrip("/") + "/")


if __name__ == "__main__":
    main()
