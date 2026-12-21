"""Check the bounded function-concepts activity and its evidence."""
import hashlib
import json
import struct
from pathlib import Path
from linear_graph_history import before_linear_graph
from function_concepts_history import ASSETS as HISTORY_ASSETS, before_function_concepts

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'math/middle/linear-function.html'
ASSETS = {PAGE, *HISTORY_ASSETS}
REVIEW = 'docs/assessments/middle-function-concepts-2026-12-21.json'
WALK = 'docs/plans/curriculum-crosswalks/middle-math-functions-ce25.json'
SOURCE = 'docs/assessments/middle-inverse-function-boundary-materials-2026-12-12.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    r = json.loads((ROOT / REVIEW).read_text())
    walk = json.loads((ROOT / WALK).read_text())
    ids = [f'CE25-MATH-L4-FUN-CON-{n:02d}' for n in (1, 2, 4)]
    assert r['items'] == ids and walk['function_concepts_review'] == REVIEW
    source = json.loads((ROOT / SOURCE).read_text())['source_files']['current']
    assert r['source'] == dict(prior_record=SOURCE, prior_sha256=digest((ROOT / SOURCE).read_bytes()),
        sha256=source['sha256'], pdf_page=59, printed_page=56,
        locator='第四学段／内容要求／3.函数／(1)函数的概念①②④', visually_reviewed=True)
    assert source['sha256'] == '01f4a577f991c4a5c63eaeeed22008c0e99172d0d8771b3636efcacea7e4d601'
    assert r['scope'] == dict(contexts=2, continuous_and_discrete=True, attainment_claim=False)
    page = (ROOT / PAGE).read_text()
    previous = before_linear_graph(page) if '<!-- linear-graph:style:start -->' in page else page
    assert r['resources'] == {p: digest(previous.encode() if p == PAGE else (ROOT / p).read_bytes()) for p in ASSETS}
    assert r['prior_page_sha256'] == digest(before_function_concepts((ROOT / PAGE).read_text()).encode())
    for item in ids:
        row = next(x for x in walk['requirements'] if x['id'] == item)
        assert row['status'] == 'partial' and {*ASSETS, REVIEW} <= set(row['evidence'])
    assert walk['summary'] == dict(verified=0, partial=11, missing=0, unmapped=5, **{'not-applicable': 0})
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/function-concepts-{width}.png'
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
    print('Function concepts source, scope, history and resources checked.')
