"""Exercise a local Pages directory or a deployed URL with desktop Chrome."""
import argparse
from contextlib import contextmanager, nullcontext
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

WEB = Path(__file__).resolve().parents[1]
PREFIX = '/wallcontrol/'


class ProjectSite(SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith(PREFIX):
            self.send_error(404)
            return
        self.path = self.path[len(PREFIX) - 1:]
        super().do_GET()

    def log_message(self, *args):
        pass


@contextmanager
def serve(root):
    handler = partial(ProjectSite, directory=str(root))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}{PREFIX}'
        finally:
            server.shutdown()
            thread.join()


def exercise(page, url, root):
    failures = []
    page.on('pageerror', lambda error: failures.append(str(error)))
    page.on('response', lambda r: failures.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    page.set_default_timeout(20000)
    page.emulate_media(reduced_motion='reduce')

    def visit(route, selector):
        page.goto(url + '#' + route)
        page.wait_for_selector(selector)
        assert page.evaluate('document.body.scrollWidth <= innerWidth'), route

    visit('home', '.hero-visual.interactive')
    assert 'Vertical' in page.inner_text('#home-panel')
    page.click('#home-panel')
    page.click('[data-panel=horizontal]')
    page.wait_for_selector('.hero-visual.interactive')
    page.reload()
    page.wait_for_selector('.hero-visual.interactive')
    assert 'Horizontal' in page.inner_text('#home-panel')
    page.click('.actions a[href="#build/double"]')
    page.wait_for_selector('.model-stage.interactive')
    assert page.get_attribute('#kit .primary', 'href') == 'kits/double-h.zip'
    page.click('#panel [data-choice=vertical]')
    page.wait_for_selector('.model-stage.interactive')
    page.click('#model-view [data-choice=parts]')
    assert page.get_attribute('#guide-model img', 'src') == 'assets/double-parts.webp'
    with page.expect_download() as kit:
        page.click('#kit .primary')
    assert kit.value.path().read_bytes() == (root / 'kits/double.zip').read_bytes()

    visit('guides', '.preview.interactive')
    builds = page.locator('#guides .card').count()
    assert builds == len(list((root / 'kits').glob('*.zip'))) - len(list((root / 'kits').glob('*-h.zip')))
    page.fill('#guide-search', 'calipers')
    page.wait_for_selector('[data-scene=calipers].interactive')
    assert page.locator('#guides .card').count() == 1
    page.fill('#guide-search', 'DCF923B')
    page.wait_for_selector('[data-scene=impact].interactive')
    assert page.locator('#guides .card').count() == 1
    visit('build/impact', '.tool-products')
    listing = page.locator('.tool-products a')
    assert 'DCF923B' in listing.inner_text()
    assert 'sponsored' in listing.get_attribute('rel')
    assert listing.get_attribute('href').startswith('https://link.amazon/')
    assert 'As an Amazon Associate' in page.inner_text('.tool-products')
    product_url = listing.get_attribute('href')
    visit('parts', '.thumb.interactive')
    page.fill('[aria-label="Search parts"]', 'DCF923B')
    page.locator('.part-label button').first.click()
    page.wait_for_selector('.inspect .interactive')
    assert page.get_attribute('.inspect .tool-products a', 'href') == product_url
    page.keyboard.press('Escape')
    page.fill('[aria-label="Search parts"]', 'Wera 3/8 Zyklop')
    assert '3/8 Zyklop' in page.inner_text('.part-label button')
    page.fill('[aria-label="Search parts"]', 'Knipex 86 05 250')
    page.locator('.part-label button').first.click()
    page.wait_for_selector('.inspect .interactive')
    assert page.locator('.inspect .tool-products a').count() == 3
    page.keyboard.press('Escape')
    for name, count in [('gridfinity', 22), ('honeycomb', 3)]:
        visit('home/' + name, f'#{name} .model-stage.interactive')
        page.click(f'#{name}-model-view [data-choice=parts]')
        assert page.get_attribute(f'#{name} .part-still img', 'src') == f'assets/{name}-parts.webp'
        page.click(f'#{name} a[href="#parts/{name}"]')
        page.wait_for_selector('.part-card')
        assert page.locator('.part-card').count() == count
        page.locator('.part-label button').first.click()
        page.wait_for_selector('.inspect .interactive')
        assert page.locator(f'.inspect a[href="#home/{name}"]').count() == 1
        page.keyboard.press('Escape')
        page.click('#clear')

    visit('builder', '.viewport.interactive')
    assert page.get_attribute('#panel [data-choice=vertical]', 'aria-pressed') == 'true'
    with page.expect_download() as generated:
        page.click('#download')
    data = generated.value.path().read_bytes()
    assert len(data) > 84 and len(data) == 84 + int.from_bytes(data[80:84], 'little') * 50

    def download_part(selector, expected):
        with page.expect_download() as result:
            page.click(selector)
        assert expected in result.value.suggested_filename
        binary = result.value.path().read_bytes()
        assert len(binary) == 84 + int.from_bytes(binary[80:84], 'little') * 50 > 84

    visit('builder/side', '.viewport.interactive')
    page.click('#style [data-choice=l]')
    page.check('#inverted')
    page.click('#tip [data-choice=hook]')
    download_part('#download', 'hook inverted left')
    download_part('#opposite', 'hook inverted right')
    page.click('#style [data-choice=flat]')
    page.click('#hand [data-choice=center]')
    assert not page.is_visible('#opposite')
    download_part('#download', '2x0 flat center')
    visit('builder/hook', '.viewport.interactive')
    page.fill('#diameter', '38.1')
    page.fill('#depth', '10')
    page.wait_for_selector('#feedback .warning')
    assert page.is_disabled('#download')
    page.fill('#depth', '55')
    page.check('#lip')
    download_part('#download', '38.1mm depth 55mm catch')
    page.click('#sides a[href^="#builder/side/"]')
    page.wait_for_selector('#style')
    assert page.input_value('#reach') == '3'
    visit('builder/drivers', '.viewport.interactive')
    page.fill('#count', '7')
    page.select_option('#rows', '1')
    page.fill('#keepout', '6')
    download_part('#download', '7 drivers')
    page.click('#sides a[href^="#builder/back/"]')
    page.wait_for_selector('#panel')
    assert page.input_value('#width') == '6'

    page.set_viewport_size({'width': 390, 'height': 844})
    for name in ['side', 'hook', 'drivers']:
        visit('builder/' + name, '.viewport.interactive')
        assert page.is_enabled('#download')
    visit('home/honeycomb', '#honeycomb .model-stage.interactive')
    page.click('#honeycomb a[href="#parts/honeycomb"]')
    page.wait_for_selector('#group')
    assert page.locator('.part-card').count() == 3
    visit('build/calipers', '.model-stage.interactive')
    page.click('#panel [data-choice=horizontal]')
    page.wait_for_selector('.model-stage.interactive')
    assert page.get_attribute('#kit .primary', 'href') == 'kits/calipers-h.zip'
    visit('home', '.hero-visual.interactive')
    assert 'Horizontal' in page.inner_text('#home-panel')
    assert not failures, failures
    print(f'Chrome passed at {url} with {builds} guides, storage systems, tool links, four builders, ZIP and STL downloads.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=WEB, help='Directory containing index.html')
    parser.add_argument('--url', help='Test this deployed site against the local kits')
    args = parser.parse_args()
    root = args.root.resolve()
    if args.url and urlsplit(args.url).scheme != 'https':
        parser.error('Use HTTPS for the deployed site')
    target = nullcontext(args.url.rstrip('/') + '/') if args.url else serve(root)
    with target as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome', headless=True,
                                              args=['--enable-unsafe-swiftshader'])
        try:
            exercise(browser.new_page(accept_downloads=True), url, root)
        finally:
            browser.close()


if __name__ == '__main__':
    main()
