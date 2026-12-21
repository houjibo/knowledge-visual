"""Check the bounded ionic-equation task and supplemental theme 2 mapping."""
import hashlib
import json
import re
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'chemistry/high/ionic-reactions.html'
ASSETS = {f'chemistry/high/assets/ionic-equation{s}' for s in ('-model.js','.css','.js')}
REVIEW = 'docs/assessments/high-ionic-equation-2026-12-21.json'
INVENTORY = 'docs/assessments/high-chemistry-required-scope-hs25-2026-12-12.json'
WALK = 'docs/plans/curriculum-crosswalks/high-chemistry-inorganic-hs25.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def previous_page(page):
    for part in ('style','content','scripts'):
        pattern = r'(?m)^<!-- ionic-equation:' + part + r':start -->\n[\s\S]*?^<!-- ionic-equation:' + part + r':end -->\n'
        if part == 'content':
            pattern += r'\n'
        page, count = re.subn(pattern, '', page)
        assert count == 1
    return page


def check():
    read = lambda p: json.loads((ROOT / p).read_text())
    r, walk, inventory = read(REVIEW), read(WALK), read(INVENTORY)
    source = inventory['source']
    assert r['item'] == 'HS25-CHEM-INORGANIC-03'
    assert r['source'] == dict(inventory=INVENTORY, inventory_sha256=digest((ROOT / INVENTORY).read_bytes()),
        url=source['public_copy_url'], sha256=source['sha256'], pdf_page=18, printed_page=15,
        locator='五、课程内容／（一）必修课程／主题2／2.3', visually_reviewed=True)
    assert r['scope'] == dict(cases=3, physical_experiment=False, attainment_claim=False)
    assert r['resources'] == {p:digest((ROOT / p).read_bytes()) for p in {PAGE,*ASSETS}}
    assert r['prior_page_sha256'] == digest(previous_page((ROOT / PAGE).read_text()).encode())
    assert walk['ionic_equation_review'] == REVIEW and walk['source_inventory'] == INVENTORY
    assert walk['source_sha256'] == source['sha256']
    rows = walk['requirements']
    assert [x['source_number'] for x in rows] == [x['number'] for x in inventory['themes'][1]['content_requirements']]
    assert [x['status'] for x in rows] == ['unmapped','unmapped','partial','unmapped','unmapped','unmapped','unmapped']
    assert {PAGE,*ASSETS,REVIEW} <= set(rows[2]['evidence'])
    assert walk['summary'] == dict(verified=0,partial=1,missing=0,unmapped=6,**{'not-applicable':0})
    for width, image in zip((1280,320),r['images'],strict=True):
        path = f'docs/assessments/evidence/ionic-equation-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == dict(path=path,sha256=digest(raw),viewport_css_px=width,actually_viewed=True,
            pixel_width=struct.unpack('>I',raw[16:20])[0])
    assert r['focused_browser_passed'] == 12
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS)+1 and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Ionic equation source, scope, mapping and resources checked.')
