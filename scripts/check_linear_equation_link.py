"""Check the bounded linear equation link activity and source evidence."""
import hashlib
import json
import struct
from pathlib import Path
from linear_equation_link_history import ASSETS, before_linear_equation_link

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'math/middle/linear-function.html'
REVIEW = 'docs/assessments/middle-linear-equation-link-2026-12-21.json'
WALK = 'docs/plans/curriculum-crosswalks/middle-math-functions-ce25.json'
PRIOR = 'docs/assessments/middle-inverse-function-boundary-materials-2026-12-12.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    read = lambda p: json.loads((ROOT / p).read_text())
    r, walk = read(REVIEW), read(WALK)
    assert r['item'] == 'CE25-MATH-L4-FUN-LIN-03'
    assert r['source'] == dict(prior_record=PRIOR, prior_sha256=digest((ROOT / PRIOR).read_bytes()),
        sha256=read(PRIOR)['source_files']['current']['sha256'], pdf_page=60, printed_page=57,
        locator='第四学段／内容要求／3.函数／(2)一次函数③', visually_reviewed=True)
    assert r['scope'] == dict(equations=3, vertical_line_boundary=True, attainment_claim=False)
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in {PAGE, *ASSETS}}
    assert r['prior_page_sha256'] == digest(before_linear_equation_link((ROOT / PAGE).read_text()).encode())
    assert walk['linear_equation_link_review'] == REVIEW
    row = next(x for x in walk['requirements'] if x['id'] == r['item'])
    assert row['status'] == 'partial' and {PAGE, *ASSETS, REVIEW} <= set(row['evidence'])
    assert walk['summary'] == dict(verified=0, partial=12, missing=0, unmapped=4, **{'not-applicable':0})
    for width, image in zip((1280,320), r['images'], strict=True):
        path = f'docs/assessments/evidence/linear-equation-link-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == dict(path=path, sha256=digest(raw), viewport_css_px=width,
            actually_viewed=True, pixel_width=struct.unpack('>I',raw[16:20])[0])
    assert r['focused_browser_passed'] == 12
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40
        assert p['successful_jobs'] == 7 or (
            p['successful_jobs'] == 6
            and p.get('failed_jobs') == {'verify-deployment': 'Install Chromium and system dependencies'}
            and p.get('independent_public_verification') is True
        )
        assert p['matching_public_resources'] == len(ASSETS)+1 and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Linear equation link source, scope, history and resources checked.')
