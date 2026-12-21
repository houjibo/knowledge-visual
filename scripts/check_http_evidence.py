"""Check bounded HTTP evidence, source and resource records."""
import hashlib
import json
import struct
from pathlib import Path
from http_evidence_history import before_http_evidence

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'computer/middle/message-transfer.html'
ASSETS = {PAGE, *('computer/middle/assets/http-evidence' + suffix for suffix in ('-model.js', '.js', '.css'))}
REVIEW = 'docs/assessments/middle-http-evidence-2026-12-21.json'
WALK = 'docs/plans/curriculum-crosswalks/middle-information-technology-ce25.json'
SOURCE_URL = 'https://fxzx.qpedu.cn/wcm.files/upload/CMSfxzx/202603/202603180409032.pdf'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    r = json.loads((ROOT / REVIEW).read_text())
    walk = json.loads((ROOT / WALK).read_text())
    assert r['source_url'] == walk['source_url'] == SOURCE_URL
    assert r['source_sha256'] == 'bf3eebf2fea614b2a6f80d1e284862cec0230547fdc3bd9080f3aa251d269914'
    assert (r['pdf_page'], r['printed_page'], r['locator'], r['source_pages_viewed']) == (38, 35, '第四学段／（一）／1.内容要求（4）', [1, 38])
    assert r['scope'] == {'cases': 4, 'simulated': True, 'real_network_verified': False, 'attainment_claim': False}
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in ASSETS}
    assert r['prior_page_sha256'] == digest(before_http_evidence((ROOT / PAGE).read_bytes()))
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/http-evidence-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == {'path': path, 'sha256': digest(raw), 'viewport_css_px': width,
                         'actually_viewed': True, 'pixel_width': struct.unpack('>I', raw[16:20])[0]}
    assert r['focused_browser_passed'] == 6 and walk['http_evidence_review'] == REVIEW
    row = next(x for x in walk['requirements'] if x['id'] == 'CE25-IT-L4-INET-04')
    assert row['status'] == 'partial' and PAGE in row['evidence']
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('HTTP evidence source, scope, history and resources checked.')
