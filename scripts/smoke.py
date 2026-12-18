"""Exercise page navigation, accessibility, and downloads in Chromium."""
import argparse
import hashlib
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument('--url', default='http://127.0.0.1:5173')
parser.add_argument('--offline-preview', type=Path, help='Test an exported self-contained HTML preview')
parser.add_argument('--screenshots', type=Path, help='Optional directory for desktop/mobile screenshots')
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
base_url = 'http://portfolio-preview.test/' if args.offline_preview else args.url.rstrip('/') + '/'
project_pages = [
    ('adaptable-morphology', 'GR0X humanoid', 'August 2026 — Present'),
    ('pneumatic-actuators', 'Pneumatic valve', 'September 2025 — May 2026'),
    ('nan-011', 'Nan-011', 'June 2026 — Present'),
    ('cnc-plotter', 'Multicolor CNC Plotter', 'September 2025 — May 2026'),
    ('variable-contact-sole', 'Humanoid foot sole', None),
    ('rbe-2001', 'RBE 2001 — Parallel Manipulator', None),
    ('rbe-3002', 'RBE 3002 — Autonomous Navigation', 'October 2026 — December 2026'),
    ('rbe-3001', 'RBE 3001 — Vision-Guided Ball Sorting', None),
    ('moon-rover', 'Moon Rover', None),
]
project_gallery_counts = {
    'moon-rover': 4,
    'adaptable-morphology': 5,
    'pneumatic-actuators': 3,
    'variable-contact-sole': 1,
    'nan-011': 1,
    'rbe-2001': 2,
    'rbe-3001': 2,
    'rbe-3002': 2,
}


def expect_route(page, route):
    expect(page).to_have_url(base_url + '#' + route)
    expect(page.locator('h1')).to_have_count(1)
    expect(page.locator('h1')).to_be_visible()


def expect_featured(page, title=None):
    expect(page).to_have_url(base_url + '#/')
    carousel = page.get_by_role('region', name='Featured projects', exact=True)
    expect(carousel).to_be_visible()
    expect(carousel).to_have_attribute('aria-roledescription', 'carousel')
    expect(carousel.locator('.carousel-slide')).to_have_count(5)
    active_slide = carousel.locator('.carousel-slide[data-active="true"]')
    expect(active_slide).to_have_count(1)
    expect(active_slide).not_to_have_attribute('aria-hidden', 'true')
    assert active_slide.evaluate('element => !element.inert')
    inactive = carousel.locator('.carousel-slide:not([data-active="true"])')
    expect(inactive).to_have_count(4)
    assert inactive.evaluate_all('slides => slides.every(slide => slide.inert && slide.getAttribute("aria-hidden") === "true")')
    # Inactive originals and wraparound clones cannot be reached with assistive technology.
    expect(carousel.get_by_role('link', name=re.compile(r'^View '))).to_have_count(1)
    active = active_slide.locator('.project-card')
    expect(active).to_have_count(1)
    if title:
        expect(active).to_contain_text(title)
    expect(carousel.get_by_role('button', name='Previous featured project', exact=True)).to_be_visible()
    expect(carousel.get_by_role('button', name='Next featured project', exact=True)).to_be_visible()
    geometry = carousel.evaluate('''element => {
        const bounds = node => {
            const rect = node.getBoundingClientRect();
            return {height: rect.height, centerY: rect.y + rect.height / 2};
        };
        return {
            frames: [...element.querySelectorAll('.carousel-slide:not([data-clone]) .project-image')].map(bounds),
            active: bounds(element.querySelector('.carousel-slide[data-active="true"] .project-image')),
            arrows: [...element.querySelectorAll('.carousel-arrow')].map(bounds)
        };
    }''')
    heights = [frame['height'] for frame in geometry['frames']]
    assert len(heights) == 3 and min(heights) > 0
    assert max(heights) - min(heights) < 2, f'Featured images changed their media frame height: {heights}'
    for arrow in geometry['arrows']:
        assert abs(arrow['centerY'] - geometry['active']['centerY']) < 2, (
            f'Featured arrow is not centered on the active image frame: {geometry}'
        )
    return carousel


def expect_home(page):
    expect_route(page, '/')
    expect(page.locator('h1')).to_have_text(re.compile(r'^Alejandro\s*Matilla\s*Calvo\.?$'))
    expect(page.locator('#about')).to_contain_text('Worcester Polytechnic Institute')
    expect(page.locator('#about')).to_contain_text('2028')
    expect_featured(page, 'GR0X humanoid')
    expect(page.locator('#featured')).to_contain_text('GR0X humanoid')
    expect(page.locator('#featured')).to_contain_text('Pneumatic valve')
    expect(page.locator('#documents')).to_have_count(1)
    expect(page.get_by_role('link', name='Download resume', exact=True)).to_have_count(1)
    expect(page.locator('#projects, #experience')).to_have_count(0)
    expect(page.locator('#home').get_by_role('link', name='Get in touch', exact=True)).to_have_count(0)
    expect_contact_links(page.locator('.footer-contact-links'))
    rocket = page.locator('#home').get_by_role('img', name='Rocket standing upright outdoors')
    expect(rocket).to_be_visible()
    assert rocket.evaluate("""img => img.decode().then(() =>
        img.naturalWidth === 1200 && img.naturalHeight === 1600 &&
        getComputedStyle(img).filter === 'none' &&
        Math.abs(img.width / img.height - 0.75) < 0.01)""")
    portrait = page.locator('#about .about-portrait')
    expect(portrait).to_be_visible()
    assert portrait.evaluate("""img => img.decode().then(() => img.width >= img.parentElement.clientWidth * 0.31 &&
        img.getBoundingClientRect().right <= img.nextElementSibling.getBoundingClientRect().left)""")
    assert page.locator('#about-title').evaluate('''heading => {
        const title = heading.getBoundingClientRect();
        const copy = heading.nextElementSibling.getBoundingClientRect();
        const photo = heading.parentElement.previousElementSibling.getBoundingClientRect();
        return title.left === copy.left && copy.left > photo.right && copy.top > photo.top;
    }''')
    assert page.locator('.education-facts').evaluate("""facts => {
        const items = [...facts.children];
        return items.map(item => item.querySelector('dt').textContent).join('|') ===
            'Degree|GPA|Graduation' && new Set(items.map(item => item.offsetTop)).size === 1;
    }""")
    assert page.locator('.about-note').evaluate("""note =>
        parseFloat(getComputedStyle(note).fontSize) <
        parseFloat(getComputedStyle(note.previousElementSibling).fontSize)""")
    expect(page.locator('body')).not_to_contain_text('Build it. Understand it. Pass it on.')
    expect(page.locator('body')).not_to_contain_text('Curious by nature.')
    expect(page.locator('body')).not_to_contain_text('Ideas put into practice')
    # The header may link to this section, but the PDF actions appear only here.
    expect(page.locator('#documents').get_by_role('link')).to_have_count(2)
    expect(page.locator('#documents').get_by_role('link', name='View résumé', exact=True)).to_be_visible()
    expect(page.locator('a[download]')).to_have_count(1)
    assert page.locator('a[download]').evaluate("element => Boolean(element.closest('#documents'))")
    assert page.locator('#featured').evaluate(
        "element => Boolean(element.compareDocumentPosition(document.querySelector('#documents')) & Node.DOCUMENT_POSITION_FOLLOWING)"
    )


def expect_projects(page):
    expect_route(page, '/projects')
    sections = page.locator('main [data-category]')
    expect(sections).to_have_count(3)
    assert sections.evaluate_all('items => items.map(item => item.dataset.category)') == [
        'research', 'personal', 'coursework'
    ]
    for category, count in [('research', 3), ('personal', 2), ('coursework', 4)]:
        section = page.locator(f'main [data-category="{category}"]')
        expect(section).to_be_visible()
        expect(section.locator('.project-card')).to_have_count(count)
    expect(page.locator('main')).not_to_contain_text('Autonomous Fruit Harvester')
    expect(page.locator('#documents')).to_have_count(0)
    expect(page.locator('a[download]')).to_have_count(0)


def expect_project(page, slug, title, period):
    expect_route(page, '/projects/' + slug)
    expect(page.locator('h1')).to_have_text(re.compile(r'^' + re.escape(title) + r'\.?$'))
    if period is not None:
        expect(page.locator('main')).to_contain_text(period)
    summary = page.locator('.detail-summary')
    expect(summary.get_by_role('heading', name='Overview', exact=True)).to_be_visible()
    expect(summary.get_by_role('heading', name='What I worked on', exact=True)).to_be_visible()
    expect(summary.locator('.contribution-list li')).not_to_have_count(0)
    notes = page.locator('.project-notes')
    expect(notes.get_by_role('heading', name='Project details', exact=True)).to_be_visible()
    expect(notes.locator('.case-study-section')).not_to_have_count(0)
    # The overview is brief; the full explanations follow all project images.
    assert summary.evaluate('element => Boolean(element.compareDocumentPosition(document.querySelector(".project-notes")) & Node.DOCUMENT_POSITION_FOLLOWING)')
    gallery = page.locator('.project-gallery')
    if gallery.count():
        assert gallery.evaluate('element => Boolean(element.compareDocumentPosition(document.querySelector(".project-notes")) & Node.DOCUMENT_POSITION_FOLLOWING)')
    route = page.url
    summary.get_by_role('button', name='Read project details', exact=True).click()
    expect(notes.get_by_role('heading', name='Project details', exact=True)).to_be_focused()
    expect(page).to_have_url(route)
    expect_contact_links(page.locator('.project-contact-links'))
    content = page.locator('main')
    if slug == 'pneumatic-actuators':
        expect(content).to_contain_text('TPU')
        expect(content).to_contain_text(re.compile(r'embedded|embedding', re.I))
        expect(content).to_contain_text(re.compile(r'casing', re.I))
    elif slug == 'cnc-plotter':
        expect(summary.locator('.contribution-list')).to_contain_text(re.compile(r'bracket', re.I))
        expect(summary.locator('.contribution-list')).to_contain_text(re.compile(r'belt', re.I))
    elif slug == 'nan-011':
        expect(page.locator('.detail-summary')).to_contain_text(re.compile(r'quadruped', re.I))
        expect(page.locator('.detail-summary')).not_to_contain_text(re.compile(r'humanoid', re.I))
        expect(summary.locator('.contribution-list')).to_contain_text(re.compile(r'(quadruped|four.leg)', re.I))
    elif slug == 'variable-contact-sole':
        expect(content).to_contain_text(re.compile(r'humanoid', re.I))
        expect(content).to_contain_text(re.compile(r'(effective|contact)[ -]area', re.I))
        expect(content).to_contain_text(re.compile(r'roll', re.I))
    elif slug == 'rbe-2001':
        for phrase in ['Romi', 'parallel manipulator', 'inverse kinematics']:
            expect(content).to_contain_text(re.compile(re.escape(phrase), re.I))
        expect(content).to_contain_text(re.compile(r'(two|2) servos', re.I))
        expect(content).to_contain_text(re.compile(r'(three|3) (shelf )?positions', re.I))
        expect(content).to_contain_text(re.compile(r'cubes', re.I))
    elif slug == 'rbe-3002':
        for phrase in ['SLAM Toolbox', 'TurtleBot', 'ROS 2', 'A*', 'AMCL', '112 seconds']:
            expect(content).to_contain_text(re.compile(re.escape(phrase), re.I))
        expect(content).to_contain_text('without bumps during the localization trials')
        expect(content).to_contain_text('instructor-selected goal')
    elif slug == 'rbe-3001':
        for phrase in ['computer vision', 'forward', 'inverse kinematics', 'trajectory planning']:
            expect(content).to_contain_text(re.compile(re.escape(phrase), re.I))
        expect(content).to_contain_text(re.compile(r'colored balls', re.I))
        expect(content).to_contain_text(re.compile(r'checkered', re.I))
        expect(content).to_contain_text(re.compile(r'demo video', re.I))
    expect(page.get_by_role('dialog')).to_have_count(0)
    expect(page.locator('#documents')).to_have_count(0)



def expect_contact_links(container):
    email = container.locator('a[href="mailto:alejandromatillacalvo@gmail.com"]')
    expect(email).to_be_visible()
    linkedin = container.get_by_role('link', name='LinkedIn', exact=True)
    expect(linkedin).to_be_visible()
    expect(linkedin).to_have_attribute('href', 'https://www.linkedin.com/in/alejandro-matilla-calvo-0438b7351/')
    expect(linkedin).to_have_attribute('target', '_blank')
    assert 'noopener' in (linkedin.get_attribute('rel') or '').split()


def expect_header_navigation(page):
    primary = page.get_by_role('navigation', name='Primary', exact=True)
    expect(primary).to_be_visible()
    primary.get_by_role('link', name='Projects', exact=True).click()
    expect_projects(page)
    primary.get_by_role('link', name='About', exact=True).click()
    expect(page).to_have_url(base_url + '#about')
    expect(page.locator('#about')).to_be_in_viewport()
    primary.get_by_role('link', name='Résumé', exact=True).click()
    expect(page).to_have_url(base_url + '#documents')
    expect(page.locator('#documents')).to_be_in_viewport()
    page.get_by_role('link', name='amc. — Alejandro Matilla Calvo, home', exact=True).click()
    expect_home(page)


def expect_menu(page):
    toggle = page.get_by_role('button', name='Open navigation', exact=True)
    expect(toggle).to_be_visible()
    dialog = page.get_by_role('dialog', name='amc.', exact=True)
    expect(dialog).not_to_be_visible()
    toggle.click()
    expect(dialog).to_be_visible()
    for label in ['Home', 'Projects', 'Research publications']:
        expect(dialog.get_by_role('link', name=label, exact=True)).to_be_visible()
    expect(dialog.get_by_role('button', name='Close navigation', exact=True)).to_be_visible()
    expect_contact_links(dialog.locator('.menu-contact-links'))
    # The native dialog keeps keyboard focus inside the menu in both directions.
    for key in ['Tab'] * 6 + ['Shift+Tab'] * 6:
        page.keyboard.press(key)
        assert dialog.evaluate('element => element.contains(document.activeElement)')
    page.keyboard.press('Escape')
    expect(dialog).not_to_be_visible()
    expect(toggle).to_be_focused()
    toggle.click()
    dialog.get_by_role('button', name='Close navigation', exact=True).click()
    expect(dialog).not_to_be_visible()
    expect(toggle).to_be_focused()


def menu_navigate(page, label, route):
    page.get_by_role('button', name='Open navigation', exact=True).click()
    dialog = page.get_by_role('dialog', name='amc.', exact=True)
    dialog.get_by_role('link', name=label, exact=True).click()
    expect(dialog).not_to_be_visible()
    expect_route(page, route)


def expect_assets_and_layout(page):
    page.locator('img').evaluate_all('images => images.forEach(image => image.loading = "eager")')
    page.wait_for_function('Array.from(document.images).every(image => image.complete && image.naturalWidth > 0)')
    assert page.locator('.project-image img, .detail-visual img, .gallery-image img').evaluate_all(
        'images => images.every(image => Number(image.getAttribute("width")) === image.naturalWidth && Number(image.getAttribute("height")) === image.naturalHeight)'
    ), 'Project image dimensions must reserve the native aspect ratio before loading'
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Horizontal page overflow'


def expect_gallery(page, slug, open_full_size=False):
    links = page.locator('.project-gallery .gallery-image')
    count = project_gallery_counts.get(slug, 0)
    expect(links).to_have_count(count)
    for link in links.all():
        expect(link).to_have_attribute('target', '_blank')
        assert link.evaluate('element => element.href === element.querySelector("img").currentSrc')
        assert link.locator('img').get_attribute('alt')
        assert link.locator('..').locator('figcaption').inner_text().strip()
    if open_full_size:
        assert count > 0
        link = links.first
        image = link.locator('img')
        dimensions = image.evaluate('element => [element.naturalWidth, element.naturalHeight]')
        expected_url = link.evaluate('element => element.href')
        route = page.url
        with page.expect_popup() as popup_info:
            link.click()
        popup = popup_info.value
        popup.wait_for_load_state('domcontentloaded')
        expect(popup).to_have_url(expected_url)
        popup.wait_for_function(
            'document.images.length === 1 && document.images[0].complete && document.images[0].naturalWidth > 0')
        assert popup.locator('img').evaluate(
            'element => [element.naturalWidth, element.naturalHeight]') == dimensions
        popup.close()
        expect(page).to_have_url(route)
    return count


def screenshot(page, filename):
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
        page.evaluate("document.activeElement?.blur(); window.scrollTo({top: 0, behavior: 'instant'})")
        page.wait_for_function('window.scrollY === 0')
        page.screenshot(path=str(args.screenshots / filename), full_page=True)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    context = browser.new_context(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
    if args.offline_preview:
        preview_html = args.offline_preview.read_text()
        # A local intercepted origin also exercises refresh and history without file:// policy limitations.
        context.route(base_url + '**', lambda route: route.fulfill(status=200, content_type='text/html', body=preview_html))
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda response: errors.append(f'HTTP {response.status}: {response.url}')
            if response.status >= 400 and response.url.startswith(base_url) else None)
    page.goto(base_url + '#/', wait_until='networkidle')
    expect_home(page)
    expect_header_navigation(page)
    carousel = expect_featured(page)
    expect(carousel.get_by_role('button', name='Play slideshow', exact=True)).to_be_visible()
    expect(page.get_by_role('link', name='amc. — Alejandro Matilla Calvo, home', exact=True)).to_contain_text('amc')
    expect_menu(page)
    expect_assets_and_layout(page)
    screenshot(page, 'desktop.png')

    # Featured cards navigate to full pages, and browser back/forward restores each route.
    carousel.get_by_role('button', name='Next featured project', exact=True).click()
    expect_featured(page, 'Pneumatic valve')
    expect(carousel.locator('.carousel-track.is-animated')).to_have_count(0)
    page.locator('#featured').get_by_role('link', name='View Pneumatic valve', exact=True).click()
    expect_project(page, *project_pages[1])
    expect(page.locator('main')).to_contain_text('mechanical engineering PhD student')
    page.go_back()
    expect_home(page)
    page.go_forward()
    expect_project(page, *project_pages[1])
    page.reload(wait_until='networkidle')
    expect_project(page, *project_pages[1])
    expect_assets_and_layout(page)
    screenshot(page, 'desktop-project.png')
    page.get_by_role('link', name='amc. — Alejandro Matilla Calvo, home', exact=True).click()
    expect_home(page)
    page.locator('#featured').get_by_role('link', name='View GR0X humanoid', exact=True).click()
    expect_project(page, *project_pages[0])

    menu_navigate(page, 'Projects', '/projects')
    expect_projects(page)
    expect_assets_and_layout(page)
    screenshot(page, 'desktop-projects.png')
    gallery_total = 0
    gallery_project_total = 0
    for slug, title, period in project_pages:
        page.get_by_role('link', name=f'View {title}', exact=True).click()
        expect_project(page, slug, title, period)
        expect_assets_and_layout(page)
        count = expect_gallery(page, slug, open_full_size=slug == 'adaptable-morphology')
        gallery_total += count
        gallery_project_total += bool(count)
        # Pasting the detail URL and refreshing both preserve the project page.
        page.goto(base_url + '#/projects/' + slug, wait_until='networkidle')
        expect_project(page, slug, title, period)
        page.reload(wait_until='networkidle')
        expect_project(page, slug, title, period)
        menu_navigate(page, 'Projects', '/projects')
        expect_projects(page)
    assert (gallery_project_total, gallery_total) == (8, 20)

    menu_navigate(page, 'Research publications', '/publications')
    expect(page.locator('main')).to_contain_text(re.compile(r'(first publication|no publications|nothing published)', re.I))
    expect(page.locator('#documents')).to_have_count(0)
    page.reload(wait_until='networkidle')
    expect_route(page, '/publications')
    expect_assets_and_layout(page)
    screenshot(page, 'desktop-publications.png')
    menu_navigate(page, 'Home', '/')
    expect_home(page)

    # The resume download preserves the current uploaded PDF, including in the offline export.
    with page.expect_download() as download_info:
        page.locator('#documents').get_by_role('link', name='Download resume', exact=True).click()
    download = download_info.value
    assert download.suggested_filename == 'Alejandro-Matilla-Calvo-Resume.pdf'
    pdf = Path(download.path()).read_bytes()
    assert pdf.startswith(b'%PDF-')
    assert hashlib.sha256(pdf).digest() == hashlib.sha256(
        (root / 'public/documents/Alejandro-Matilla-Resume.pdf').read_bytes()
    ).digest()
    print('PASS: desktop pages, project categories, featured/detail routing, browser history/refresh, uploaded PDF download')

    page.set_viewport_size({'width': 375, 'height': 812})
    page.goto(base_url + '#/', wait_until='networkidle')
    expect_home(page)
    carousel = expect_featured(page)
    expect(carousel.get_by_role('button', name='Play slideshow', exact=True)).to_be_visible()
    carousel.get_by_role('button', name='Previous featured project', exact=True).click()
    expect_featured(page, 'Nan-011')
    carousel.get_by_role('button', name='Next featured project', exact=True).click()
    expect_featured(page, 'GR0X humanoid')
    carousel.get_by_role('button', name='Next featured project', exact=True).click()
    expect_featured(page, 'Pneumatic valve')
    carousel.get_by_role('button', name='Previous featured project', exact=True).click()
    expect_featured(page, 'GR0X humanoid')
    expect_menu(page)
    expect_assets_and_layout(page)
    screenshot(page, 'mobile.png')
    menu_navigate(page, 'Projects', '/projects')
    expect_projects(page)
    expect_assets_and_layout(page)
    screenshot(page, 'mobile-projects.png')
    page.get_by_role('link', name='View Multicolor CNC Plotter', exact=True).click()
    expect_project(page, *project_pages[3])
    expect_assets_and_layout(page)
    screenshot(page, 'mobile-project.png')
    menu_navigate(page, 'Projects', '/projects')
    page.get_by_role('link', name='View Nan-011', exact=True).click()
    expect_project(page, *project_pages[2])
    expect_assets_and_layout(page)
    expect_gallery(page, 'nan-011', open_full_size=True)
    menu_navigate(page, 'Research publications', '/publications')
    expect_assets_and_layout(page)
    menu_navigate(page, 'Home', '/')
    expect_home(page)
    assert not errors, errors
    print('PASS: mobile navigation, menu focus/dismissal, full-size galleries, publication empty state, assets, no overflow or runtime/HTTP errors')

    # A separate media context verifies timed looping without slowing the smoke test.
    motion_context = browser.new_context(viewport={'width': 1440, 'height': 1000}, reduced_motion='no-preference')
    if args.offline_preview:
        motion_context.route(base_url + '**', lambda route: route.fulfill(
            status=200, content_type='text/html', body=preview_html))
    motion_page = motion_context.new_page()
    motion_page.on('pageerror', lambda error: errors.append(str(error)))
    virtual_clock = hasattr(motion_page, 'clock')
    if virtual_clock:
        motion_page.clock.install()

    def advance_slideshow(milliseconds):
        if virtual_clock:
            motion_page.clock.fast_forward(milliseconds)
        else:
            motion_page.wait_for_timeout(milliseconds)

    def advance_rotation(title):
        advance_slideshow(3000)
        expect(carousel.locator('.carousel-track')).to_have_class(re.compile(r'\bis-animated\b'))
        # Timer-controlled transition settlement also resets invisible wraparound clones.
        advance_slideshow(700)
        expect_featured(motion_page, title)

    motion_page.goto(base_url + '#/', wait_until='networkidle')
    carousel = expect_featured(motion_page, 'GR0X humanoid')
    expect(carousel.get_by_role('button', name='Pause slideshow', exact=True)).to_be_visible()
    advance_rotation('Pneumatic valve')
    advance_rotation('Nan-011')
    advance_rotation('GR0X humanoid')

    # Explicit pause remains in effect after keyboard focus and pointer leave.
    carousel.get_by_role('button', name='Pause slideshow', exact=True).click()
    expect(carousel.get_by_role('button', name='Play slideshow', exact=True)).to_be_visible()
    motion_page.evaluate('document.activeElement?.blur()')
    motion_page.mouse.move(0, 0)
    advance_slideshow(6000)
    expect_featured(motion_page, 'GR0X humanoid')
    carousel.get_by_role('button', name='Next featured project', exact=True).click()
    advance_slideshow(700)
    expect_featured(motion_page, 'Pneumatic valve')
    carousel.get_by_role('button', name='Previous featured project', exact=True).click()
    advance_slideshow(700)
    expect_featured(motion_page, 'GR0X humanoid')
    carousel.get_by_role('button', name='Play slideshow', exact=True).click()
    expect(carousel.get_by_role('button', name='Pause slideshow', exact=True)).to_be_visible()
    motion_page.evaluate('document.activeElement?.blur()')
    motion_page.mouse.move(0, 0)
    advance_rotation('Pneumatic valve')

    # Keyboard focus and hover prevent an automatic change while reading or operating a slide.
    carousel.get_by_role('button', name='Next featured project', exact=True).focus()
    motion_page.keyboard.press('Shift+Tab')
    motion_page.keyboard.press('Tab')
    assert motion_page.evaluate('document.activeElement.matches(":focus-visible")')
    advance_slideshow(6000)
    expect_featured(motion_page, 'Pneumatic valve')
    motion_page.evaluate('document.activeElement?.blur()')
    motion_page.mouse.move(0, 0)
    advance_rotation('Nan-011')
    advance_rotation('GR0X humanoid')
    carousel.locator('.carousel-slide[data-active="true"] .project-card').hover()
    advance_slideshow(6000)
    expect_featured(motion_page, 'GR0X humanoid')
    motion_page.mouse.move(0, 0)
    advance_rotation('Pneumatic valve')
    assert not errors, errors
    print('PASS: featured carousel 3-second looping, manual arrows, explicit pause/resume, keyboard focus and hover pause')
    motion_context.close()

    # CSS transitions use the browser's animation timeline, so sample real positions separately.
    smooth_context = browser.new_context(viewport={'width': 1440, 'height': 1000}, reduced_motion='no-preference')
    if args.offline_preview:
        smooth_context.route(base_url + '**', lambda route: route.fulfill(
            status=200, content_type='text/html', body=preview_html))
    smooth_page = smooth_context.new_page()
    smooth_page.on('pageerror', lambda error: errors.append(str(error)))
    smooth_page.goto(base_url + '#/', wait_until='networkidle')
    smooth_carousel = expect_featured(smooth_page, 'GR0X humanoid')
    smooth_carousel.get_by_role('button', name='Pause slideshow', exact=True).click()
    track = smooth_carousel.locator('.carousel-track')
    width = smooth_carousel.locator('.carousel-slides').evaluate('element => element.getBoundingClientRect().width')

    def track_x():
        return track.evaluate('element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m41')

    def smooth_move(button_name, direction, title, end_position):
        start = track_x()
        smooth_carousel.get_by_role('button', name=button_name, exact=True).click()
        expect(track).to_have_class(re.compile(r'\bis-animated\b'))
        smooth_page.wait_for_timeout(150)
        middle = track_x()
        progress = (middle - start) * direction
        assert 0 < progress < width, f'Expected an intermediate sliding position; moved {progress} of {width}'
        smooth_page.wait_for_timeout(150)
        later = track_x()
        assert (later - middle) * direction > 0, 'Slide reversed or jumped before reaching its neighbor'
        smooth_page.wait_for_function(
            '!document.querySelector(".carousel-track").classList.contains("is-animated")')
        expect_featured(smooth_page, title)
        assert abs(track_x() - end_position * width) < 2, 'Track did not settle at the expected real slide'

    smooth_move('Next featured project', -1, 'Pneumatic valve', -2)
    smooth_move('Next featured project', -1, 'Nan-011', -3)
    # Both wrap directions travel to their neighboring clone before resetting to the real slide.
    smooth_move('Next featured project', -1, 'GR0X humanoid', -1)
    smooth_move('Previous featured project', 1, 'Nan-011', -3)
    smooth_move('Previous featured project', 1, 'Pneumatic valve', -2)
    smooth_move('Previous featured project', 1, 'GR0X humanoid', -1)
    assert not errors, errors
    print('PASS: smooth horizontal next/previous transitions and seamless forward/backward wraparound')
    next_button = smooth_carousel.get_by_role('button', name='Next featured project', exact=True)
    next_button.evaluate('(button) => { button.click(); button.click(); }')
    expect_featured(smooth_page, 'Nan-011')
    expect(track).not_to_have_class(re.compile(r'\bis-animated\b'))
    assert abs(track_x() + 3 * width) < 2

    smooth_carousel.get_by_role('button', name='Play slideshow', exact=True).click()
    next_button.click()
    expect_featured(smooth_page, 'GR0X humanoid')
    smooth_page.mouse.move(0, 0)
    expect(smooth_carousel.locator('.carousel-slide[data-active="true"]')).to_contain_text(
        'Pneumatic valve', timeout=4200)
    assert next_button.evaluate('button => button === document.activeElement')

    # Headless Chromium can keep every tab visible. Exercise visibility events
    # explicitly in that case, after switching between two real tabs.
    other_tab = smooth_context.new_page()
    other_tab.bring_to_front()
    if not smooth_page.evaluate('document.hidden'):
        smooth_page.evaluate("""() => {
          Object.defineProperty(document, 'hidden', { configurable: true, value: true });
          document.dispatchEvent(new Event('visibilitychange'));
        }""")
    current = smooth_carousel.locator('.carousel-slide[data-active="true"]')
    expect(current).not_to_have_attribute('aria-label', '')
    held_slide = current.get_attribute('aria-label')
    smooth_page.wait_for_timeout(3200)
    expect(current).to_have_attribute('aria-label', held_slide)
    smooth_page.bring_to_front()
    smooth_page.evaluate("""() => {
      if (Object.hasOwn(document, 'hidden')) {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      }
    }""")
    expect(current).not_to_have_attribute('aria-label', held_slide, timeout=4200)
    smooth_context.close()

    touch_context = browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True,
                                        is_mobile=True, reduced_motion='reduce')
    if args.offline_preview:
        touch_context.route(base_url + '**', lambda route: route.fulfill(
            status=200, content_type='text/html', body=preview_html))
    touch_page = touch_context.new_page()
    touch_page.goto(base_url + '#/', wait_until='networkidle')
    touch_carousel = expect_featured(touch_page, 'GR0X humanoid')
    image = touch_carousel.locator('.carousel-slide[data-active="true"] .project-image')
    image.scroll_into_view_if_needed()
    session = touch_context.new_cdp_session(touch_page)

    def swipe(direction):
        frame = image.bounding_box()
        x = frame['x'] + frame['width'] / 2
        y = frame['y'] + frame['height'] / 2
        session.send('Input.dispatchTouchEvent', {
            'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
        for distance in (30, 60, 100):
            session.send('Input.dispatchTouchEvent', {
                'type': 'touchMove', 'touchPoints': [{'x': x + distance * direction, 'y': y}]})
        session.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

    swipe(1)
    expect_featured(touch_page, 'Nan-011')
    swipe(-1)
    expect_featured(touch_page, 'GR0X humanoid')
    # Start the tap test on a fresh page, clear of the swipe's scroll gesture.
    touch_page.reload(wait_until='networkidle')
    touch_carousel.get_by_role('button', name='Play slideshow', exact=True).tap()
    expect(touch_carousel.get_by_role('button', name='Pause slideshow', exact=True)).to_be_visible()
    touch_carousel.get_by_role('button', name='Next featured project', exact=True).tap()
    expect_featured(touch_page, 'Pneumatic valve')
    expect(touch_carousel.locator('.carousel-slide[data-active="true"]')).to_contain_text(
        'Nan-011', timeout=4200)
    touch_context.close()
    print('PASS: rapid clicks, pointer focus recovery, tab return, and touch swipes and taps')
    browser.close()
