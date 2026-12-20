"""Check the bounded particle-model argument activity and its evidence."""
import hashlib
import json
import struct
from pathlib import Path

from particle_argument_history import before_particle_argument

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'physics/high/motion.html'
REVIEW = 'docs/assessments/high-particle-argument-2026-12-21.json'
SOURCE = 'docs/assessments/high-physics-required-scope-hs25-2026-12-12.json'
ASSETS = [PAGE] + ['physics/high/assets/particle-argument' + suffix
                   for suffix in ('.css', '-model.js', '.js')]


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check(review=None):
    r = json.loads((ROOT / REVIEW).read_text()) if review is None else review
    assert r['id'] == 'HS25-PHY-MOTION-AR02-PARTICLE-ARGUMENT'
    assert r['source_sha256'] == 'bd3df92fb779dbac6ce5bbc55dd4f5f0c9cecd45d34a14b99245739db88ab559'
    assert r['source_inventory_sha256'] == digest((ROOT / SOURCE).read_bytes())
    assert r['scope'] == {'scenarios': 3, 'written_reason_scored': False, 'student_attainment': False}
    assert r['prior_page_sha256'] == digest(before_particle_argument((ROOT / PAGE).read_bytes()))
    assert r['resources'] == {path: digest((ROOT / path).read_bytes()) for path in ASSETS}
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/particle-argument-{width}.png'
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
    print('Particle argument source, history, scope and resources checked.')
