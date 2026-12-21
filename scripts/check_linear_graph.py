"""Check the bounded linear graph activity and its source evidence."""
import hashlib
import json
import struct
from pathlib import Path
from linear_equation_link_history import before_linear_equation_link
from linear_graph_history import ASSETS, before_linear_graph

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'math/middle/linear-function.html'
REVIEW = 'docs/assessments/middle-linear-graph-2026-12-21.json'
WALK = 'docs/plans/curriculum-crosswalks/middle-math-functions-ce25.json'
PRIOR = 'docs/assessments/middle-inverse-function-boundary-materials-2026-12-12.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    read = lambda p: json.loads((ROOT / p).read_text())
    r, walk = read(REVIEW), read(WALK)
    source = read(PRIOR)['source_files']['current']
    assert r['item'] == 'CE25-MATH-L4-FUN-LIN-02'
    assert r['source'] == dict(prior_record=PRIOR, prior_sha256=digest((ROOT / PRIOR).read_bytes()),
        sha256=source['sha256'], pdf_page=60, printed_page=57,
        locator='第四学段／内容要求／3.函数／(2)一次函数②', visually_reviewed=True)
    assert r['scope'] == dict(cases=4, integer_grid=True, attainment_claim=False)
    page = (ROOT / PAGE).read_text()
    previous = before_linear_equation_link(page) if '<!-- linear-equation-link:style:start -->' in page else page
    assert r['resources'] == {p: digest(previous.encode() if p == PAGE else (ROOT / p).read_bytes()) for p in {PAGE, *ASSETS}}
    assert r['prior_page_sha256'] == digest(before_linear_graph((ROOT / PAGE).read_text()).encode())
    assert walk['linear_graph_review'] == REVIEW
    row = next(x for x in walk['requirements'] if x['id'] == r['item'])
    assert row['status'] == 'partial' and {PAGE, *ASSETS, REVIEW} <= set(row['evidence'])
    assert walk['summary'] == dict(verified=0, partial=13, missing=0, unmapped=3, **{'not-applicable':0})
    for width, image in zip((1280,320), r['images'], strict=True):
        path = f'docs/assessments/evidence/linear-graph-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == dict(path=path, sha256=digest(raw), viewport_css_px=width,
            actually_viewed=True, pixel_width=struct.unpack('>I',raw[16:20])[0])
    assert r['focused_browser_passed'] == 16
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS)+1 and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Linear graph source, scope, history and resources checked.')
