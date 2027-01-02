"""Exercise a local Pages directory or a deployed URL with desktop Chrome."""
import argparse
import hashlib
from contextlib import contextmanager, nullcontext
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
from zipfile import ZipFile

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
    assert page.get_attribute('head meta[name="printables:app"]', 'content') == 'https://www.printables.com/app/8ZJdQ70'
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

    assert 'Center' in page.inner_text('#kit .row-extra a[download]')
    visit('build/calipers', '#kit .row-extra')
    assert '2x1%20L%20Bracket%20Flat%20Center' in page.get_attribute('.row-extra a[download]', 'href')
    page.click('#panel [data-choice=horizontal]')
    assert '3x2%20Angle%20Bracket%20Flat%20Center' in page.get_attribute('.row-extra a[download]', 'href')
    page.click('#panel [data-choice=vertical]')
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
    page.fill('[aria-label="Search parts"]', '2x2 L bracket flat middle')
    page.locator('.part-label button').first.click()
    page.wait_for_selector('.inspect .interactive')
    assert 'Center' in page.inner_text('#inspection-title')
    assert page.locator('.part-info [data-match]').count() == 2
    page.locator('.part-info [data-match]', has_text='matching Left').click()
    page.wait_for_selector('.inspect[open] .row-extra')
    assert page.locator('#inspection-title').count() == 1
    assert 'Left' in page.inner_text('.inspect[open] #inspection-title')
    page.click('.inspect .row-extra [data-match]')
    page.wait_for_selector('.inspect .interactive')
    assert 'Center' in page.inner_text('#inspection-title')
    page.keyboard.press('Escape')
    page.click('.system-links a[href="#parts/new"]')
    page.wait_for_selector('#group option[value="New tool holders"]', state='attached')
    page.wait_for_function("document.querySelector('#group').value === 'New tool holders'")
    assert 'of 41 parts' in page.inner_text('#found')
    page.fill('[aria-label="Search parts"]', 'DCE592B')
    page.locator('.part-label button').first.click()
    page.wait_for_selector('.inspect .interactive')
    assert page.get_attribute('.inspect .tool-products a', 'href') == 'https://link.amazon/B0bekaxTT'
    assert 'DCE592D1' in page.inner_text('.inspect .tool-products')
    page.keyboard.press('Escape')
    page.fill('[aria-label="Search parts"]', 'DWPW3000')
    page.locator('.part-label button').first.click()
    page.wait_for_selector('.inspect .interactive')
    assert page.text_content('.inspect .matches button').strip() == '4× 4x10x8mm Pin'
    page.keyboard.press('Escape')
    page.click('#clear')
    assert page.url.endswith('#parts')
    assert page.input_value('#group') == ''
    for name, count in [('gridfinity', 22), ('honeycomb', 3)]:
        visit('home/' + name, f'#{name} .model-stage.interactive')
        scene = 'gridfinity-3x2' if name == 'gridfinity' else name
        for pose, suffix in [('whole', ''), ('parts', '-parts')]:
            page.click(f'#{name}-model-view [data-choice={pose}]')
            assert page.get_attribute(f'#{name} .part-still img', 'src') == f'assets/{scene}{suffix}.webp'
        if name == 'gridfinity':
            page.click('[data-system-panel]')
            page.click('[data-panel=horizontal]')
            page.wait_for_selector('#gridfinity .interactive')
            assert 'Horizontal' in page.inner_text('#home-panel')
            assert page.get_attribute('#gridfinity .part-still img', 'src') == 'assets/gridfinity-3x2-h-parts.webp'
            page.click('#gridfinity .primary')
            page.wait_for_selector('#kit .row-extra')
            assert '4x6 Gridfinity Frame 2x3' in page.inner_text('.bom')
            assert '2x6 Locking Spacer for horizontal' in page.inner_text('.bom')
            assert page.get_attribute('#kit .primary', 'href') == 'kits/gridfinity-3x2-h.zip'
            assert '2x4%20Angle%20Bracket%20Flat%20Center' in page.get_attribute('.row-extra a[download]', 'href')
            page.click('#panel [data-choice=vertical]')
            assert page.get_attribute('#kit .primary', 'href') == 'kits/gridfinity-3x2.zip'
            assert '2x6 Locking Spacer for horizontal' not in page.inner_text('.bom')
            page.click('a[href="#home/gridfinity"]')
            page.wait_for_selector('#gridfinity .interactive')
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
    assert page.locator('#sides a[download]').count() == 3
    assert '2x0%20Flat%20Center.stl' in page.get_attribute('#sides a[download]:nth-child(2)', 'href')
    with page.expect_download() as generated:
        page.click('#download')
    data = generated.value.path().read_bytes()
    assert len(data) > 84 and len(data) == 84 + int.from_bytes(data[80:84], 'little') * 50

    # Intercept the new tab's navigation at the context level. Exercise
    # the real multipart form without uploading any test models to Prusa.
    imports = []
    def capture_import(route):
        request = route.request
        imports.append((request.url, request.method, request.headers.get('content-type', '')))
        route.fulfill(status=200, content_type='text/plain', body='Import intercepted')

    page.context.route('https://slicer.printables.com/**', capture_import)

    def check_easyprint(name, binary, key):
        assert page.input_value('#slice-part') == key
        assert page.evaluate('document.body.scrollWidth <= innerWidth')
        button = 'form.easyprint button'
        page.wait_for_selector(button + ':enabled')
        assert not imports
        with page.context.expect_page(timeout=10000) as tab:
            page.click(button)
        try:
            tab.value.wait_for_selector('text=Import intercepted', timeout=10000)
            url, method, content_type = imports.pop()
            assert url == 'https://slicer.printables.com/import' and method == 'POST'
            assert content_type.startswith('multipart/form-data; boundary=')
        finally:
            tab.value.close()
        sent = page.eval_on_selector('form.easyprint', """async form => {
            const data = new FormData(form);
            const file = data.get('file');
            const sha = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
            return [file.name, file.type, Array.from(new Uint8Array(sha)), data.get('file_source_name'),
                    data.get('file_source_url'), Array.from(data.keys()).length];
        }""")
        mode = page.url.split('#builder')[1].split('/')[1:2]
        source = 'https://derushadigital.com/wallcontrol/#builder' + ('/' + mode[0] if mode and mode[0] != 'back' else '')
        assert sent == [name, 'model/stl', list(hashlib.sha256(binary).digest()), 'DDD Wall Control', source, 3], sent

    check_easyprint(generated.value.suggested_filename, data, 'piece')
    page.select_option('#slice-part', 'pin')
    check_easyprint('8mm Lock Pin.stl', (root / 'kits/8mm Lock Pin.stl').read_bytes(), 'pin')
    page.click('#type [data-choice=plain]')
    assert page.locator('#slice-part option[value=pin]').count() == 0
    assert page.input_value('#slice-part') == 'piece'
    page.click('#type [data-choice=locking]')

    def download_part(selector, expected, easyprint=None):
        with page.expect_download() as result:
            page.click(selector)
        assert expected in result.value.suggested_filename
        binary = result.value.path().read_bytes()
        assert len(binary) == 84 + int.from_bytes(binary[80:84], 'little') * 50 > 84
        if easyprint:
            check_easyprint(result.value.suggested_filename, binary, easyprint)
        return binary

    # The original STL and URL stay unchanged. The builder supplies the same
    # filename as the generator, including on the EasyPrint form.
    original_url = page.get_attribute('#sides a[download]', 'href')
    assert original_url.endswith('/2x0%20Flat%20Left.stl')
    with ZipFile(root / 'kits/battery.zip') as archive:
        flat = archive.read('2x0 Flat Left.stl')
    page.route(original_url, lambda route: route.fulfill(body=flat, headers={'Access-Control-Allow-Origin': '*'}))
    try:
        page.select_option('#slice-part', 'left')
        assert download_part('#sides a[download]:first-child', '2x0 flat sidepiece left.stl', 'left') == flat
        page.select_option('#slice-part', 'piece')
    finally:
        page.unroute(original_url)
    assert page.input_value('#tabThickness') == '2.2'
    assert page.locator('#tabThickness option').count() == 11
    page.select_option('#tabThickness', '1.5')
    page.select_option('#slice-part', 'center')
    download_part('[data-generate=center]', '2x0 flat sidepiece center - 1.5mm wall tabs', 'center')
    visit('builder/side', '.viewport.interactive')
    assert page.input_value('#tabThickness') == '1.5'
    page.click('#style [data-choice=l]')
    page.check('#inverted')
    page.click('#tip [data-choice=hook]')
    for hand in ('left', 'center', 'right'):
        download_part(f'[data-hand={hand}]', f'hook inverted {hand} - 1.5mm wall tabs')
    page.select_option('#tabThickness', '2.5')
    assert '2.5 mm' in page.inner_text('#stats')
    page.select_option('#slice-part', 'right')
    assert page.get_attribute('#hand [data-choice=right]', 'aria-pressed') == 'true'
    download_part('[data-hand=right]', 'right - 2.5mm wall tabs', 'right')
    page.select_option('#tabThickness', '2.2')
    page.click('#style [data-choice=flat]')
    page.click('#hand [data-choice=center]')
    assert '27.6' in page.inner_text('#stats')
    assert page.locator('[data-hand]:enabled').count() == 3
    download_part('[data-hand=center]', '2x0 flat sidepiece center', 'center')
    page.fill('#height', '9')
    page.wait_for_selector('#feedback .warning')
    assert page.locator('[data-hand]:enabled').count() == 0
    assert page.is_disabled('form.easyprint button')
    page.fill('#height', '2')
    page.wait_for_selector('[data-hand=center]:enabled')
    visit('builder/hook', '.viewport.interactive')
    page.fill('#diameter', '38.1')
    page.fill('#depth', '10')
    page.wait_for_selector('#feedback .warning')
    assert page.is_disabled('#download')
    assert page.is_disabled('form.easyprint button')
    page.fill('#depth', '55')
    page.check('#lip')
    download_part('#download', '38.1mm depth 55mm catch', 'piece')
    assert '2x3%20L%20Bracket%20Flat%20Center.stl' in page.get_attribute('#sides a[download]:nth-child(2)', 'href')
    assert page.get_attribute('#sides a[download]:nth-child(2)', 'download') == '2x3 L sidepiece center.stl'
    page.select_option('#tabThickness', '2.1')
    download_part('[data-generate=left]', '2x3 L sidepiece left - 2.1mm wall tabs')
    page.click('#sides a[href^="#builder/side/"]')
    page.wait_for_selector('#style')
    assert page.input_value('#reach') == '3'
    visit('builder/drivers', '.viewport.interactive')
    page.fill('#count', '7')
    page.select_option('#rows', '1')
    page.fill('#keepout', '6')
    assert page.input_value('#chamfer') == '1.5'
    download_part('#download', '1.5mm top chamfer')
    page.fill('#chamfer', '6')
    page.wait_for_selector('#feedback .warning')
    assert page.is_disabled('#download')
    page.fill('#chamfer', '0')
    download_part('#download', '7 drivers', 'piece')
    page.fill('#chamfer', '1.2')
    download_part('#download', '1.2mm top chamfer')
    assert page.input_value('#tabThickness') == '2.1'
    download_part('[data-generate=center]', 'center - 2.1mm wall tabs')
    page.select_option('#tabThickness', '2.2')
    assert page.locator('#sides a[download]').count() == 3
    page.select_option('#reach', '5')
    for hand in ('left', 'center', 'right'):
        download_part(f'#sides [data-generate={hand}]', '2x5 L sidepiece ' + hand)
    page.click('#sides a[href^="#builder/back/"]')
    page.wait_for_selector('#panel')
    assert page.input_value('#width') == '6'
    assert page.locator('#slice-part option:checked').inner_text() == 'Rear centerpiece'
    download_part('#download', 'Rear Centerpiece', 'piece')

    page.click('#sides a[href="#reference/rows"]')
    page.wait_for_selector('#rows .model-stage.interactive')
    for state in ('parts', 'whole'):
        page.click(f'#row-model-view [data-choice={state}]')
        assert page.get_attribute(f'#row-model-view [data-choice={state}]', 'aria-pressed') == 'true'
    assert page.locator('#rows [data-print]:enabled').count() == 5
    page.select_option('#tabThickness', '1.8')
    download_part('[data-print=center]', '2x2 L sidepiece center - 1.8mm wall tabs')
    download_part('[data-print=rack]', '10 drivers')
    download_part('[data-print=back]', '2x4 Plain Rear Centerpiece')
    page.set_viewport_size({'width': 390, 'height': 844})
    for name in ['side', 'hook', 'drivers']:
        visit('builder/' + name, '.viewport.interactive')
        assert page.is_enabled('[data-hand=center]' if name == 'side' else '#download')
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
    visit('parts', '.thumb.interactive')
    page.click('.families [data-type="All"]')
    page.fill('[aria-label="Search parts"]', '3x14 Locking Spacer')
    assert page.locator('.part-card .warning').count() == 0
    page.locator('.part-label button', has_text='Locking Spacer').first.click()
    page.wait_for_selector('.inspect .interactive')
    assert '361 × 76 × 6.15 mm' in page.inner_text('.inspect .hint')
    page.click('.inspect a[href="#builder/3x14"]')
    page.wait_for_selector('.viewport.interactive')
    assert page.input_value('#height') == '3' and page.input_value('#width') == '14'
    assert page.get_attribute('#panel [data-choice=vertical]', 'aria-pressed') == 'true'
    page.select_option('#tabThickness', '2.2')
    assert '3x0%20Flat%20Center.stl' in page.get_attribute('#sides a[download]:nth-child(2)', 'href')
    visit('home', '.hero-visual.interactive')
    assert 'Horizontal' in page.inner_text('#home-panel')
    page.click('#home-panel')
    page.click('[data-panel=vertical]')
    visit('builder/gridfinity', '.viewport.interactive')
    assert page.input_value('#wide') == '3' and page.input_value('#deep') == '2'
    assert page.input_value('#height') == '2'
    assert page.locator('#height option').count() == 7
    assert '2×6 locking rear centerpiece' in page.inner_text('#fit')
    for mode in ('part', 'parts', 'whole'):
        button = f'#storage-view [data-choice={mode}]'
        page.click(button)
        assert page.get_attribute(button, 'aria-pressed') == 'true'

    def download_storage(count, pattern, locking=False, frame=None):
        with page.expect_download() as result:
            page.click('#storage-zip')
        with ZipFile(result.value.path()) as kit:
            assert kit.testzip() is None
            files = [n for n in kit.namelist() if n.endswith('.stl')]
            assert len(files) == count and not any('sidepiece center' in n.lower() for n in files)
            notes = kit.read('PRINT LIST.txt').decode()
            assert f'Panel pattern · {pattern}' in notes
            assert ('2 x 8mm Lock Pin.stl' in notes) == locking
            assert all(n in notes for n in files)
            if frame is not None:
                frame_name, binary = frame
                assert kit.read(frame_name) == binary
                variant = frame_name.removeprefix('4x6 Gridfinity Frame 2x3').removesuffix('.stl').strip()
                assert variant in result.value.suggested_filename
                for name, selector in [('Magnet pockets', '#magnets'), ('Countersunk screw holes', '#screws')]:
                    assert name + ' · ' + ('yes' if page.is_checked(selector) else 'no') in notes
            if locking:
                assert kit.read('8mm Lock Pin.stl') == (WEB / 'kits/8mm Lock Pin.stl').read_bytes()
            return files

    assert page.locator('#slice-part option[value=piece]').inner_text() == 'Gridfinity shelf'
    assert page.is_checked('#magnets') and page.is_checked('#screws')
    assert page.locator('#slice-part option[value=back]').inner_text() == 'Rear centerpiece'
    frames = set()
    # Change one feature at a time on the same shelf to exercise preview caching.
    for magnets, screws, suffix in [(True, True, ''), (True, False, ' magnet pockets'),
                                    (False, False, ' solid floor'), (False, True, ' screw holes')]:
        page.set_checked('#magnets', magnets)
        page.set_checked('#screws', screws)
        filename = f'4x6 Gridfinity Frame 2x3{suffix}.stl'
        frame = download_part('#download', filename, 'piece')
        frames.add(hashlib.sha256(frame).digest())
        download_storage(5, 'vertical', True, (filename, frame))
    assert len(frames) == 4
    page.check('#magnets')
    page.select_option('#height', '4')
    assert '4×4 angle sidepieces' in page.inner_text('#fit')
    assert '4×6 locking rear centerpiece' in page.inner_text('#fit')
    files = download_storage(5, 'vertical', True)
    assert '4x6 Gridfinity Frame 2x3.stl' in files
    assert '4x6 Locking Rear Centerpiece - vertical.stl' in files
    for hand in ['left', 'right']:
        assert f'4x4 angle sidepiece {hand}.stl' in files
    page.click('#panel [data-choice=horizontal]')
    page.select_option('#tabThickness', '1.9')
    download_part('[data-generate=center]', '4x4 angle sidepiece center - 1.9mm wall tabs')
    page.select_option('#slice-part', 'back')
    download_part('[data-generate=back]', '4x6 Locking Rear Centerpiece - horizontal', 'back')
    page.click('#back-type [data-choice=plain]')
    assert page.locator('#slice-part option[value=pin]').count() == 0
    page.uncheck('#magnets')
    page.uncheck('#screws')
    page.click('.frame-options summary')
    page.select_option('#span', '5')
    assert page.is_disabled('#download') and page.is_disabled('#storage-zip')
    assert page.is_disabled('form.easyprint button')
    page.select_option('#span', '7')
    page.select_option('#slice-part', 'piece')
    download_part('#download', '4x7 Gridfinity Frame 2x3 solid floor', 'piece')
    assert '4x7 Plain Rear Centerpiece.stl' in download_storage(4, 'horizontal')
    visit('builder/honeycomb/6x8', '.viewport.interactive')
    assert '50 sockets' in page.inner_text('#feedback')
    assert page.input_value('#tabThickness') == '1.9'
    page.fill('#height', '4')
    page.fill('#span', '4')
    download_part('#download', '4x4 Honeycomb Storage Wall', 'piece')
    assert '14 sockets' in page.inner_text('#feedback')
    download_part('[data-generate=center]', '4x0 flat sidepiece center - 1.9mm wall tabs')
    download_storage(3, 'horizontal')
    # Revisit the shelf after other builders and make sure both controls persist.
    visit('builder/gridfinity', '.viewport.interactive')
    assert not page.is_checked('#magnets') and not page.is_checked('#screws')
    page.check('#magnets')
    visit('builder/honeycomb', '.viewport.interactive')
    assert page.locator('#magnets, #screws, #back-type').count() == 0
    visit('builder/gridfinity', '.viewport.interactive')
    assert page.is_checked('#magnets') and not page.is_checked('#screws')
    assert not failures, failures
    assert not imports
    print(f'Chrome passed at {url} with {builds} guides, storage systems, tool links, six builders, EasyPrint, ZIP and STL downloads.')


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
