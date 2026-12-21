"""Check the bounded quadratic plotting activity and curriculum mapping."""
import hashlib
import json
import struct
from pathlib import Path
from quadratic_plot_history import ASSETS, before_quadratic_plot

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'math/middle/quadratic-function.html'
REVIEW = 'docs/assessments/middle-quadratic-plot-2026-12-21.json'
WALK = 'docs/plans/curriculum-crosswalks/middle-math-functions-ce25.json'
PRIOR = 'docs/assessments/middle-inverse-function-boundary-materials-2026-12-12.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    read = lambda p: json.loads((ROOT / p).read_text())
    r, walk = read(REVIEW), read(WALK)
    assert r['item'] == 'CE25-MATH-L4-FUN-QUA-02'
    assert r['source'] == dict(prior_record=PRIOR, prior_sha256=digest((ROOT / PRIOR).read_bytes()),
        sha256=read(PRIOR)['source_files']['current']['sha256'], pdf_page=60, printed_page=57,
        locator='第四学段／内容要求／3.函数／(3)二次函数②', visually_reviewed=True)
    assert r['source']['sha256'] == '01f4a577f991c4a5c63eaeeed22008c0e99172d0d8771b3636efcacea7e4d601'
    assert r['scope'] == dict(expressions=3, points_per_expression=5, attainment_claim=False)
    assert r['resources'] == {p:digest((ROOT / p).read_bytes()) for p in {PAGE,*ASSETS}}
    assert r['prior_page_sha256'] == digest(before_quadratic_plot((ROOT / PAGE).read_bytes()))
    row = next(x for x in walk['requirements'] if x['id'] == r['item'])
    assert walk['quadratic_plot_review'] == REVIEW and row['status'] == 'partial'
    assert {PAGE,*ASSETS,REVIEW} <= set(row['evidence'])
    assert walk['summary'] == dict(verified=0,partial=13,missing=0,unmapped=3,**{'not-applicable':0})
    for width,image in zip((1280,320),r['images'],strict=True):
        path=f'docs/assessments/evidence/quadratic-plot-{width}.png'
        raw=(ROOT/path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == dict(path=path,sha256=digest(raw),viewport_css_px=width,actually_viewed=True,
                             pixel_width=struct.unpack('>I',raw[16:20])[0])
    assert r['focused_browser_passed'] == 10
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS)+1 and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Quadratic plotting source, scope, history and resources checked.')
