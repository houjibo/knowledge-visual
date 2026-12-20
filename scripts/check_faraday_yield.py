"""Check the bounded Faraday-law calculation and its source record."""
import hashlib
import json
import re
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'chemistry/uni/applied-electrochem.html'
REVIEW = 'docs/assessments/university-faraday-yield-2026-12-21.json'
ASSETS = [PAGE] + ['chemistry/uni/assets/' + name for name in
                  ('faraday-yield-model.js', 'faraday-yield.js', 'faraday-yield.css')]


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def previous_page(raw):
    page = raw.decode()
    for name in ('style', 'section', 'assets'):
        pattern = rf'^[ \t]*<!-- faraday-yield:{name}:start -->.*?<!-- faraday-yield:{name}:end -->\n'
        page, count = re.subn(pattern, '', page, flags=re.S | re.M)
        assert count == 1, name
    return page.encode()


def check(review=None):
    r = json.loads((ROOT / REVIEW).read_text()) if review is None else review
    assert r['id'] == 'UNI-CHEM-MIT-FARADAY-YIELD'
    assert r['mit_source_sha256'] == '567337f444173e7964858f5e692dd41dfe31e73f796a3f3a1063f876a1c8e50d'
    assert r['source_pages'] == [7, 8]
    assert r['iupac_doi'] == '10.1351/goldbook.C01458'
    assert r['scope'] == {'constant_current': True, 'copper_electrons': 2,
                          'measured_yield': False, 'student_attainment': False}
    assert r['prior_page_sha256'] == digest(previous_page((ROOT / PAGE).read_bytes()))
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in ASSETS}
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/faraday-yield-{width}.png'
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
    print('Faraday yield source, history, scope and resources checked.')
