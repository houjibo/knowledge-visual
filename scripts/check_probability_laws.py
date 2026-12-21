"""Check probability-law source, scope, history and resource evidence."""
import hashlib
import json
import struct
from pathlib import Path
from probability_laws_history import ASSETS as HISTORY_ASSETS, before_probability_laws

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'math/high/probability.html'
ASSETS = {PAGE, *HISTORY_ASSETS}
REVIEW = 'docs/assessments/high-probability-laws-2026-12-21.json'
WALK = 'docs/plans/curriculum-crosswalks/high-math-probability-hs25.json'
INVENTORY = 'docs/assessments/high-math-required-scope-hs25-2026-12-12.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    r = json.loads((ROOT / REVIEW).read_text())
    walk = json.loads((ROOT / WALK).read_text())
    source = json.loads((ROOT / INVENTORY).read_text())['source']
    row = next(x for x in walk['requirements'] if x['id'] == 'HS25-MATH-PST-PRO-03')
    assert r['item'] == row['id'] and row['status'] == 'partial'
    assert r['source'] == dict(inventory=INVENTORY, inventory_sha256=digest((ROOT / INVENTORY).read_bytes()),
        sha256=source['sha256'], pdf_page=33, printed_page=30, locator=row['source_locator'], visually_reviewed=True)
    assert source['sha256'] == 'fc9258bb37ed2e052a4b1be608865a5481f770ae7e28ce536e835d2354353f86'
    assert r['scope'] == dict(equally_likely_points=6, cases=5, union=True, intersection=True, complement=True,
                              attainment_claim=False)
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in ASSETS}
    assert r['prior_page_sha256'] == digest(before_probability_laws((ROOT / PAGE).read_text()).encode())
    assert walk['probability_laws_review'] == REVIEW and {*ASSETS, REVIEW} <= set(row['evidence'])
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/probability-laws-{width}.png'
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
    print('Probability laws source, scope, history and resources checked.')
