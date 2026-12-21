"""Check source scope, preserved history, mappings and resources for liquid density."""
import hashlib
import json
import struct
from pathlib import Path
from liquid_density_history import PAGE, ASSETS, before_liquid_density

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/middle-liquid-density-2026-12-21.json'
SOURCE_SHA = 'f2091d4186524aac408191d9b4a2d04412c6d54798cae1a26c73728ea212bf86'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check():
    r = json.loads((ROOT / REVIEW).read_text())
    assert r['source_sha256'] == SOURCE_SHA and r['source_pdf_pages'] == [13, 31] and r['source_pages_viewed']
    assert r['locators'] == ['1.2.2', '1.2.3', '4.1.2']
    assert r['scope'] == {'samples': 3, 'same_vessel': True, 'physical_operation_verified': False, 'attainment_claim': False}
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in ASSETS | {PAGE}}
    assert r['prior_page_sha256'] == digest(before_liquid_density((ROOT / PAGE).read_text()).encode())
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/liquid-density-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == {'path': path, 'sha256': digest(raw), 'viewport_css_px': width,
                         'actually_viewed': True, 'pixel_width': struct.unpack('>I', raw[16:20])[0]}
    assert r['focused_browser_passed'] == 4
    for name in ('middle-physics-measurement-ce25.json', 'middle-physics-matter-ce25-academic.json'):
        walk = json.loads((ROOT / 'docs/plans/curriculum-crosswalks' / name).read_text())
        assert walk['liquid_density_review'] == REVIEW and walk['attainment_claim'] is False
    if 'local_check' in r:
        assert r['local_check']['exit'] == 0
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS | {PAGE}) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Liquid density source, scope, history and resources checked.')
