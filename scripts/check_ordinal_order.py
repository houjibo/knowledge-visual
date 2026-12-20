"""Check the bounded primary mathematics queue task and its source record."""
import hashlib
import json
import re
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'math/topics/ordinal-numbers/index.html'
REVIEW = 'docs/assessments/primary-math-ordinal-order-2026-12-20.json'
ASSETS = [PAGE] + ['math/topics/ordinal-numbers/' + name for name in
                  ('ordinal-order-model.js', 'ordinal-order.js', 'ordinal-order.css')]


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def previous_page(raw):
    page = raw.decode()
    for name in ('style', 'section', 'assets'):
        pattern = rf'^[ \t]*<!-- ordinal-order:{name}:start -->.*?<!-- ordinal-order:{name}:end -->\n'
        page, count = re.subn(pattern, '', page, flags=re.S | re.M)
        assert count == 1, name
    return page.encode()


def check(review=None):
    r = json.loads((ROOT / REVIEW).read_text()) if review is None else review
    assert r['id'] == 'CE25-MATH-G12-ORDINAL-ORDER'
    assert r['source_sha256'] == '01f4a577f991c4a5c63eaeeed22008c0e99172d0d8771b3636efcacea7e4d601'
    source = ROOT / 'docs/assessments/primary-math-numbers-ce25-source-2026-12-12.json'
    assert r['source_review_sha256'] == digest(source.read_bytes())
    assert r['scope'] == {'directions': 2, 'queue_scenarios': 3, 'physical_observation': False,
                          'student_attainment': False}
    assert r['prior_page_sha256'] == digest(previous_page((ROOT / PAGE).read_bytes()))
    assert r['resources'] == {path: digest((ROOT / path).read_bytes()) for path in ASSETS}
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/ordinal-order-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == {'path': path, 'sha256': digest(raw), 'viewport_css_px': width,
                         'actually_viewed': True, 'pixel_width': struct.unpack('>I', raw[16:20])[0]}
    if 'local_check' in r:
        assert r['local_check']['exit'] == 0
        assert r['local_check']['development_pages'] == r['local_check']['release_pages'] == 430
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7 and not p['site_files_modified']
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'
    return True


if __name__ == '__main__':
    check()
    print('Ordinal order source, history, scope and resources checked.')
