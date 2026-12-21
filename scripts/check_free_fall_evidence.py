"""Check source, resource and scope records for the free-fall evidence activity."""
import hashlib
import json
import struct
from pathlib import Path
from free_fall_evidence_history import before_free_fall_evidence

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'physics/high/mechanical-energy.html'
ASSETS = {PAGE, *('physics/high/assets/free-fall-evidence' + suffix for suffix in ('-model.js', '.js', '.css'))}
REVIEW = 'docs/assessments/high-free-fall-evidence-2026-12-21.json'
SOURCE = 'docs/assessments/high-physics-required-scope-hs25-2026-12-12.json'
WALK = 'docs/plans/curriculum-crosswalks/high-physics-mechanical-motion-hs25.json'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def read(path):
    return json.loads((ROOT / path).read_text())


def check():
    r = read(REVIEW)
    source = read(SOURCE)['source']
    assert (r['source_record'], r['source_record_sha256']) == (SOURCE, digest((ROOT / SOURCE).read_bytes()))
    assert r['source_sha256'] == source['sha256'] == 'bd3df92fb779dbac6ce5bbc55dd4f5f0c9cecd45d34a14b99245739db88ab559'
    assert (r['pdf_page'], r['printed_page'], r['locator'], r['source_page_viewed']) == (14, 11, '1.1.4', True)
    assert 14 in source['visually_read_pdf_pages']
    assert r['scope'] == {'simulated': True, 'air_cases': 2, 'history_account': True,
                          'physical_experiment_verified': False, 'attainment_claim': False}
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in ASSETS}
    assert r['prior_page_sha256'] == digest(before_free_fall_evidence((ROOT / PAGE).read_bytes()))
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/free-fall-evidence-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == {'path': path, 'sha256': digest(raw), 'viewport_css_px': width,
                         'actually_viewed': True, 'pixel_width': struct.unpack('>I', raw[16:20])[0]}
    assert r['focused_browser_passed'] == 6
    walk = read(WALK)
    assert walk['free_fall_evidence_review'] == REVIEW
    row = next(x for x in walk['requirements'] if x['id'] == 'HS25-PHY-MOTION-04')
    assert row['status'] == 'partial' and PAGE in row['evidence']
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'


if __name__ == '__main__':
    check()
    print('Free-fall evidence source, scope, history and resources checked.')
