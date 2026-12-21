"""Check source, bounded scope, preserved history and resources for number ordering."""
import hashlib
import json
import struct
from pathlib import Path
from number_order_history import before_number_order

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'math/topics/numbers-within-10000/index.html'
BASE = 'math/topics/numbers-within-10000/'
ASSETS = {PAGE, BASE + 'ordering-model.js', BASE + 'ordering.js', BASE + 'ordering.css'}
REVIEW = 'docs/assessments/primary-number-ordering-2026-12-21.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    r = json.loads((ROOT / REVIEW).read_text())
    source = json.loads((ROOT / 'docs/assessments/primary-math-numbers-ce25-source-2026-12-12.json').read_text())['current']
    assert r['source_sha256'] == source['sha256'] == '01f4a577f991c4a5c63eaeeed22008c0e99172d0d8771b3636efcacea7e4d601'
    assert (r['source_pdf_page'], r['printed_page'], r['source_page_viewed']) == (21, 18, True)
    assert r['scope'] == {'sets': 4, 'maximum': 9999, 'equal_cards': True, 'attainment_claim': False}
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in ASSETS}
    assert r['prior_page_sha256'] == digest(before_number_order((ROOT / PAGE).read_text()).encode())
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/number-ordering-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == {'path': path, 'sha256': digest(raw), 'viewport_css_px': width,
                         'actually_viewed': True, 'pixel_width': struct.unpack('>I', raw[16:20])[0]}
    assert r['focused_browser_passed'] == 6
    walk = json.loads((ROOT / 'docs/plans/curriculum-crosswalks/primary-math-grade12-number-operations-ce25.json').read_text())
    row = walk['requirements'][1]
    assert walk['ordering_review'] == REVIEW and row['id'] == 'CE25-MATH-G12-NUM-2' and row['status'] == 'partial'
    assert PAGE in row['evidence'] and REVIEW in row['evidence'] and walk['coverage_percentage'] is None
    if 'local_check' in r:
        assert r['local_check']['exit'] == 0
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Number ordering source, scope, history and resources checked.')
