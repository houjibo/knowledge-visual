"""Check the bounded oxidation-state and electron-transfer activity."""
import hashlib
import json
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'chemistry/high/redox.html'
ASSETS = {'chemistry/high/assets/redox-transfer' + s for s in ('-model.js', '.js', '.css')}
REVIEW = 'docs/assessments/high-redox-transfer-2026-12-21.json'
WALK = 'docs/plans/curriculum-crosswalks/high-chemistry-inorganic-hs25.json'
INVENTORY = 'docs/assessments/high-chemistry-required-scope-hs25-2026-12-12.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    read = lambda p: json.loads((ROOT / p).read_text())
    r, walk, inventory = read(REVIEW), read(WALK), read(INVENTORY)
    assert r['item'] == 'HS25-CHEM-INORGANIC-02'
    assert r['source'] == dict(inventory=INVENTORY, inventory_sha256=digest((ROOT / INVENTORY).read_bytes()),
        url=inventory['source']['public_copy_url'], sha256=inventory['source']['sha256'],
        pdf_page=18, printed_page=15, locator='五、课程内容／（一）必修课程／主题2／2.2', visually_reviewed=True)
    assert r['source']['sha256'] == 'f731543b5cd3fe3dc95657d410ab92d91fe081b31045ee62693cdad8eebeef7f'
    assert r['scope'] == dict(reactions=3, electron_counts=[2,12,2], physical_experiment=False, attainment_claim=False)
    assert r['resources'] == {p:digest((ROOT / p).read_bytes()) for p in {PAGE,*ASSETS}}
    page = (ROOT / PAGE).read_text()
    import re
    for part in ('style','section','scripts'):
        page, count = re.subn(r'(?m)^<!-- redox-transfer:' + part + r':start -->\n[\s\S]*?^<!-- redox-transfer:' + part + r':end -->\n', '', page)
        assert count == 1
    assert r['prior_page_sha256'] == digest(page.encode())
    assert walk['redox_transfer_review'] == REVIEW
    rows = walk['requirements']
    assert [x['source_number'] for x in rows] == [x['number'] for x in inventory['themes'][1]['content_requirements']]
    assert [x['status'] for x in rows] == ['unmapped','partial','partial','unmapped','unmapped','unmapped','unmapped']
    assert {PAGE,*ASSETS,REVIEW} <= set(rows[1]['evidence'])
    assert walk['summary'] == dict(verified=0,partial=2,missing=0,unmapped=5,**{'not-applicable':0})
    for width, image in zip((1280,320),r['images'],strict=True):
        path = f'docs/assessments/evidence/redox-transfer-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == dict(path=path,sha256=digest(raw),viewport_css_px=width,actually_viewed=True,
                             pixel_width=struct.unpack('>I',raw[16:20])[0])
    assert r['focused_browser_passed'] == 10
    if 'local_check' in r:
        local = r['local_check']
        assert local['exit'] == 1 and local['recovery']['exit'] == 0
        assert local['recovery']['focused_geometry_passed'] == 36
        assert local['recovery']['release_group_passed'] == [1497,22,2,4]
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS)+1 and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Redox transfer source, scope, mapping and resources checked.')
