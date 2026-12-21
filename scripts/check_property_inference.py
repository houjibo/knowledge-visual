"""Check the bounded property-inference activity and its source record."""
import hashlib
import json
import struct
from pathlib import Path
from property_inference_history import before_property_inference

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'chemistry/middle/06-equation.html'
ASSETS = {PAGE, 'chemistry/middle/assets/property-inference-model.js',
          'chemistry/middle/assets/property-inference.js', 'chemistry/middle/assets/property-inference.css'}
REVIEW = 'docs/assessments/middle-property-inference-2026-12-21.json'
SOURCE = 'docs/assessments/middle-chemistry-ce25-full-source-2026-12-15.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    r = json.loads((ROOT / REVIEW).read_text())
    source = json.loads((ROOT / SOURCE).read_text())
    assert (r['source_record'], r['source_record_sha256']) == (SOURCE, digest((ROOT / SOURCE).read_bytes()))
    assert r['source_sha256'] == source['attachment']['sha256'] == 'faac3762fd3ceab7e023728bf58b247a6ded7ea5e2b329823fdb0cafa2dfab9f'
    assert r['source_pdf_pages'] == [27, 28] and r['printed_pages'] == [24, 25] and r['source_pages_viewed']
    assert r['scope'] == {'candidates': 3, 'cases': 4, 'insufficient_evidence': True,
                           'history_of_science_verified': False, 'attainment_claim': False}
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in ASSETS}
    assert r['prior_page_sha256'] == digest(before_property_inference((ROOT / PAGE).read_bytes()))
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/property-inference-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == {'path': path, 'sha256': digest(raw), 'viewport_css_px': width,
                         'actually_viewed': True, 'pixel_width': struct.unpack('>I', raw[16:20])[0]}
    assert r['focused_browser_passed'] == 6
    walk = json.loads((ROOT / 'docs/plans/curriculum-crosswalks/middle-chemistry-composition-ce25.json').read_text())
    assert walk['property_inference_review'] == REVIEW
    row = next(r for r in walk['requirements'] if r['source_locator'] == '3.3')
    assert row['status'] == 'partial' and row['evidence'] == [PAGE]
    if 'local_check' in r:
        assert r['local_check']['exit'] == 0
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Property inference source, scope, history and resources checked.')
