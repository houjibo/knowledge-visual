"""Check the bounded scalar-product activity and its source evidence."""
import hashlib
import json
import struct
from pathlib import Path
from scalar_work_history import ASSETS as HISTORY_ASSETS, before_scalar_work

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'physics/uni/mechanics.html'
ASSETS = {PAGE, *HISTORY_ASSETS}
REVIEW = 'docs/assessments/university-scalar-work-2026-12-21.json'
WALK = 'docs/plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    r = json.loads((ROOT / REVIEW).read_text())
    walk = json.loads((ROOT / WALK).read_text())
    row = next(x for x in walk['lesson_audits'] if x['lesson'] == 21)
    assert r['item'] == row['source_key'] == 'UNI-P-MIT-801SC-L21'
    assert r['source']['url'] == row['source_url']
    assert (r['source']['html_bytes'], r['source']['html_sha256']) == (
        207710, '9e0eebb7f886c35788ab040c48873c7799d5a6017e695bcc2abcebcb4cf6610a')
    assert r['source']['transcript_sha256'] == '31c6b4ec43c09e9e2c80b64f35c5c28092fd512568911b562f1f85e9686d6dea'
    assert (r['source']['transcript_pages'], r['source']['visually_reviewed'],
            r['source']['full_video_reviewed']) == (3, True, False)
    assert r['scope'] == dict(force_N=[3, 4], displacements_m=[[2, 0], [4, -3], [-2, 1], [0, 2]],
                              force_scale=2, path_integral=False, attainment_claim=False)
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in ASSETS}
    assert r['prior_page_sha256'] == digest(before_scalar_work((ROOT / PAGE).read_bytes()))
    assert walk['scalar_work_review'] == REVIEW and row['status'] == 'partial'
    assert row['attainment_claim'] is False and {*ASSETS, REVIEW} <= set(row['evidence'])
    assert walk['lesson_audit_counts'] == {'verified': 0, 'partial': 35, 'missing': 0, 'unmapped': 2, 'not-applicable': 0}
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/scalar-work-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == dict(path=path, sha256=digest(raw), viewport_css_px=width,
                             actually_viewed=True, pixel_width=struct.unpack('>I', raw[16:20])[0])
    assert r['focused_browser_passed'] == 14
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Scalar work source, scope, history and resources checked.')
