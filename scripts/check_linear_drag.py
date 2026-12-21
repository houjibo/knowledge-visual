"""Check the bounded MIT linear-drag activity and its source evidence."""
import hashlib
import json
import struct
from pathlib import Path
from scalar_work_history import before_scalar_work
from linear_drag_history import ASSETS as HISTORY_ASSETS, before_linear_drag

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'physics/uni/mechanics.html'
ASSETS = {PAGE, *HISTORY_ASSETS}
REVIEW = 'docs/assessments/university-linear-drag-2026-12-21.json'
WALK = 'docs/plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    r = json.loads((ROOT / REVIEW).read_text())
    walk = json.loads((ROOT / WALK).read_text())
    row = next(x for x in walk['lesson_audits'] if x['lesson'] == 14)
    assert r['item'] == row['source_key'] == 'UNI-P-MIT-801SC-L14'
    assert r['source']['url'] == row['source_url']
    assert (r['source']['html_bytes'], r['source']['html_sha256']) == (
        207988, 'f6af3ab1ba22ad85bb7a077dfd1eb77e82476b41f368fb33f9e137410c16ef58')
    assert r['source']['problem_sha256'] == '4fd5698230d4b90c93965bc8277f4153e3564e30d28de5d5f111ee3b7ae07269'
    assert (r['source']['problem_page'], r['source']['problem_number'], r['source']['visually_reviewed'],
            r['source']['full_video_reviewed']) == (5, 5, True, False)
    assert r['scope'] == dict(linear_drag=True, masses_kg=[0.2, 0.4], time_constants=[1, 2, 4],
                              buoyancy=False, attainment_claim=False)
    assert r['resources'] == {
        p: digest(before_scalar_work((ROOT / p).read_bytes()) if p == PAGE else (ROOT / p).read_bytes())
        for p in ASSETS
    }
    assert r['prior_page_sha256'] == digest(before_linear_drag((ROOT / PAGE).read_bytes()))
    assert walk['linear_drag_review'] == REVIEW and row['status'] == 'partial'
    assert row['attainment_claim'] is False and {*ASSETS, REVIEW} <= set(row['evidence'])
    assert walk['lesson_audit_counts'] == {'verified': 0, 'partial': 35, 'missing': 0, 'unmapped': 2, 'not-applicable': 0}
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/linear-drag-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == dict(path=path, sha256=digest(raw), viewport_css_px=width,
                             actually_viewed=True, pixel_width=struct.unpack('>I', raw[16:20])[0])
    assert r['focused_browser_passed'] == 6
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Linear drag source, scope, history and resources checked.')
