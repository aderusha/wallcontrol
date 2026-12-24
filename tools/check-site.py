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
    visit('parts', '.thumb.interactive')
    page.locator('.part-label button').first.click()
    page.wait_for_selector('.inspect .interactive')
    page.keyboard.press('Escape')

    visit('builder', '.viewport.interactive')
    assert page.get_attribute('#panel [data-choice=vertical]', 'aria-pressed') == 'true'
    with page.expect_download() as generated:
        page.click('#download')
    data = generated.value.path().read_bytes()
    assert len(data) > 84 and len(data) == 84 + int.from_bytes(data[80:84], 'little') * 50

    page.set_viewport_size({'width': 390, 'height': 844})
    visit('build/calipers', '.model-stage.interactive')
    page.click('#panel [data-choice=horizontal]')
    page.wait_for_selector('.model-stage.interactive')
    assert page.get_attribute('#kit .primary', 'href') == 'kits/calipers-h.zip'
    visit('home', '.hero-visual.interactive')
    assert 'Horizontal' in page.inner_text('#home-panel')
    assert not failures, failures
    print(f'Chrome passed at {url} with {builds} guides, panel switching, 3D previews, ZIP and STL downloads.')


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
