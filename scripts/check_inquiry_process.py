"""Check the bounded inquiry activity and its source, history and resources."""
import hashlib
import json
import struct
from pathlib import Path
from inquiry_process_history import ASSETS as HISTORY_ASSETS, before_inquiry_process
from separation_balance_history import before_separation_balance

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'chemistry/high/12-experiment.html'
ASSETS = {PAGE, *HISTORY_ASSETS}
REVIEW = 'docs/assessments/high-chemistry-inquiry-process-2026-12-21.json'
WALK = 'docs/plans/curriculum-crosswalks/high-chemistry-inquiry-hs25.json'
INVENTORY = 'docs/assessments/high-chemistry-required-scope-hs25-2026-12-12.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    r = json.loads((ROOT / REVIEW).read_text())
    walk = json.loads((ROOT / WALK).read_text())
    source = json.loads((ROOT / INVENTORY).read_text())['source']
    row = next(x for x in walk['requirements'] if x['id'] == 'HS25-CHEM-INQUIRY-02')
    assert r['item'] == row['id'] and row['source_number'] == '1.2'
    assert r['source'] == dict(inventory=INVENTORY, inventory_sha256=digest((ROOT / INVENTORY).read_bytes()),
        url='https://qn1-next.xuetangonline.com/17742336741798.pdf', sha256=source['sha256'],
        pdf_page=15, printed_page=12, locator='五、课程内容／（一）必修课程／主题1／1.2', visually_reviewed=True)
    assert source['sha256'] == 'f731543b5cd3fe3dc95657d410ab92d91fe081b31045ee62693cdad8eebeef7f'
    assert r['scope'] == dict(question=True, prediction=True, controlled_comparison=True, simulated_repeats=3,
                              reflection=True, physical_experiment=False, attainment_claim=False)
    page = (ROOT / PAGE).read_bytes()
    if b'<!-- separation-balance:activity:start -->' in page:
        page = before_separation_balance(page)
    assert r['resources'] == {p: digest(page if p == PAGE else (ROOT / p).read_bytes()) for p in ASSETS}
    assert r['prior_page_sha256'] == digest(before_inquiry_process((ROOT / PAGE).read_bytes()))
    assert walk['inquiry_process_review'] == REVIEW and row['status'] == 'partial'
    assert {*ASSETS, REVIEW} <= set(row['evidence'])
    assert walk['summary'] == dict(verified=0, partial=4, missing=0, unmapped=1, **{'not-applicable': 0})
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/inquiry-process-{width}.png'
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
    print('Inquiry process source, scope, history and resources checked.')
