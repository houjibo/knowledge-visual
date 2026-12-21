"""Check the ideal separation activity and its source and resource evidence."""
import hashlib
import json
import struct
from pathlib import Path
from separation_balance_history import ASSETS as HISTORY_ASSETS, before_separation_balance

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'chemistry/high/12-experiment.html'
ASSETS = {PAGE, *HISTORY_ASSETS}
REVIEW = 'docs/assessments/high-separation-balance-2026-12-21.json'
WALK = 'docs/plans/curriculum-crosswalks/high-chemistry-inquiry-hs25.json'
INVENTORY = 'docs/assessments/high-chemistry-required-scope-hs25-2026-12-12.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    r = json.loads((ROOT / REVIEW).read_text())
    walk = json.loads((ROOT / WALK).read_text())
    source = json.loads((ROOT / INVENTORY).read_text())['source']
    row = next(x for x in walk['requirements'] if x['id'] == 'HS25-CHEM-INQUIRY-03')
    assert r['item'] == row['id'] and row['source_number'] == '1.3'
    assert r['source'] == dict(inventory=INVENTORY, inventory_sha256=digest((ROOT / INVENTORY).read_bytes()),
        sha256=source['sha256'], pdf_page=15, printed_page=12, locator=row['source_locator'], visually_reviewed=True)
    assert source['sha256'] == 'f731543b5cd3fe3dc95657d410ab92d91fe081b31045ee62693cdad8eebeef7f'
    assert r['scope'] == dict(ideal_mass_balance=True, methods=['filter', 'evaporate', 'distill'],
                              physical_experiment=False, attainment_claim=False)
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in ASSETS}
    assert r['prior_page_sha256'] == digest(before_separation_balance((ROOT / PAGE).read_bytes()))
    assert walk['separation_balance_review'] == REVIEW and row['status'] == 'partial'
    assert {*ASSETS, REVIEW} <= set(row['evidence'])
    assert walk['summary'] == dict(verified=0, partial=4, missing=0, unmapped=1, **{'not-applicable': 0})
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/separation-balance-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == dict(path=path, sha256=digest(raw), viewport_css_px=width,
                             actually_viewed=True, pixel_width=struct.unpack('>I', raw[16:20])[0])
    assert r['focused_browser_passed'] == 8
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Separation balance source, scope, history and resources checked.')
