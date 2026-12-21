"""Check the bounded independence activity and its source and resource record."""
import hashlib
import json
import struct
from pathlib import Path
from event_independence_history import before_event_independence
from probability_laws_history import before_probability_laws

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'math/high/probability.html'
ASSETS = {PAGE, 'math/high/assets/event-independence-model.js',
          'math/high/assets/event-independence.js', 'math/high/assets/event-independence.css'}
REVIEW = 'docs/assessments/high-event-independence-2026-12-21.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    r = json.loads((ROOT / REVIEW).read_text())
    assert r['source_sha256'] == 'fc9258bb37ed2e052a4b1be608865a5481f770ae7e28ce536e835d2354353f86'
    assert (r['source_pdf_page'], r['printed_page'], r['source_page_viewed']) == (33, 30, True)
    assert r['scope'] == {'cases': 4, 'equally_likely_ordered_pairs': True,
                           'physical_experiment_verified': False, 'attainment_claim': False}
    prior = before_probability_laws((ROOT / PAGE).read_text())
    assert r['resources'] == {p: digest(prior.encode() if p == PAGE else (ROOT / p).read_bytes()) for p in ASSETS}
    assert r['prior_page_sha256'] == digest(before_event_independence(prior).encode())
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/event-independence-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == {'path': path, 'sha256': digest(raw), 'viewport_css_px': width,
                         'actually_viewed': True, 'pixel_width': struct.unpack('>I', raw[16:20])[0]}
    assert r['focused_browser_passed'] == 6
    walk = json.loads((ROOT / 'docs/plans/curriculum-crosswalks/high-math-probability-hs25.json').read_text())
    assert walk['independence_review'] == REVIEW
    row = walk['requirements'][-1]
    assert row['id'] == 'HS25-MATH-PST-PRO-05' and row['status'] == 'partial' and row['evidence'] == [PAGE]
    if 'local_check' in r:
        assert r['local_check']['exit'] == 0
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Event independence source, scope, history and resources checked.')
