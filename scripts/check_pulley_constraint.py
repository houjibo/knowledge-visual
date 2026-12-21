"""Check the bounded MIT pulley activity and its source and resource records."""
import hashlib
import json
import struct
from pathlib import Path
from pulley_constraint_history import before_pulley_constraint
from linear_drag_history import before_linear_drag

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'physics/uni/mechanics.html'
ASSETS = {PAGE, *('physics/uni/assets/pulley-constraint' + s for s in ('-model.js', '.js', '.css'))}
REVIEW = 'docs/assessments/university-pulley-constraint-2026-12-21.json'
WALK = 'docs/plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json'
URL = 'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-4-drag-forces-constraints-and-continuous-systems/12-1-pulley-problems-part-i-set-up-the-equations/'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    r = json.loads((ROOT / REVIEW).read_text())
    walk = json.loads((ROOT / WALK).read_text())
    row = next(x for x in walk['lesson_audits'] if x['lesson'] == 12)
    assert r['item'] == row['source_key'] == 'UNI-P-MIT-801SC-L12'
    assert r['source'] == {'url': URL, 'html_bytes': 210336,
                           'html_sha256': '99a104a3fe5a7cd4804088ffa66f976c4adf5cb9d8e0f0b3b6ee703b7b56a77b',
                           'section': '12.1', 'full_video_reviewed': False}
    assert row['source_url'] == URL
    assert r['scope'] == {'ideal_rope': True, 'mass_cases': 9, 'physical_experiment': False,
                          'attainment_claim': False}
    page = (ROOT / PAGE).read_bytes()
    if b'<!-- linear-drag:link:start -->' in page:
        page = before_linear_drag(page)
    assert r['resources'] == {p: digest(page if p == PAGE else (ROOT / p).read_bytes()) for p in ASSETS}
    assert r['prior_page_sha256'] == digest(before_pulley_constraint((ROOT / PAGE).read_bytes()))
    assert walk['pulley_constraint_review'] == REVIEW and row['status'] == 'partial'
    assert row['attainment_claim'] is False and set(ASSETS) <= set(row['evidence'])
    assert walk['lesson_audit_counts'] == {'verified': 0, 'partial': 34, 'missing': 0, 'unmapped': 3, 'not-applicable': 0}
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/pulley-constraint-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == {'path': path, 'sha256': digest(raw), 'viewport_css_px': width,
                         'actually_viewed': True, 'pixel_width': struct.unpack('>I', raw[16:20])[0]}
    assert r['focused_browser_passed'] == 6
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Pulley constraint source, scope, history and resources checked.')
