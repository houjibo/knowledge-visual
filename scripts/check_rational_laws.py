"""Check the bounded rational-law activity and its source record."""
import hashlib
import json
import re
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'math/middle/rational-numbers.html'
REVIEW = 'docs/assessments/middle-rational-laws-2026-12-21.json'
SOURCE = 'docs/assessments/middle-ce25-content-recheck-2026-11-13.md'
ASSETS = [PAGE] + ['math/middle/assets/rational-laws.' + suffix for suffix in ('css', 'js')]
ASSETS.insert(2, 'math/middle/assets/rational-laws-model.js')


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def previous_page(raw):
    page = raw.decode()
    for name in ('style', 'content'):
        page, count = re.subn(rf'<!-- rational-laws:{name}:start -->.*?<!-- rational-laws:{name}:end -->\n',
                              '', page, flags=re.S)
        assert count == 1, name
    return page.encode()


def check(review=None):
    r = json.loads((ROOT / REVIEW).read_text()) if review is None else review
    assert r['id'] == 'CE25-MATH-L4-RAT-AR-LAWS'
    assert r['source_url'] == 'https://fxzx.qpedu.cn/wcm.files/upload/CMSfxzx/202603/202603180320047.pdf'
    assert r['source_review_sha256'] == digest((ROOT / SOURCE).read_bytes())
    assert r['scope'] == {'cases': 4, 'student_fluency': False, 'general_proof': False}
    assert r['prior_page_sha256'] == digest(previous_page((ROOT / PAGE).read_bytes()))
    assert r['resources'] == {path: digest((ROOT / path).read_bytes()) for path in ASSETS}
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/rational-laws-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == {'path': path, 'sha256': digest(raw), 'viewport_css_px': width,
                         'actually_viewed': True, 'pixel_width': struct.unpack('>I', raw[16:20])[0]}
    if 'local_check' in r:
        assert r['local_check']['exit'] == 0
        assert r['local_check']['development_pages'] == r['local_check']['release_pages']
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7 and not p['site_files_modified']
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'
    return True


if __name__ == '__main__':
    check()
    print('Rational laws source, history, scope and resources checked.')
