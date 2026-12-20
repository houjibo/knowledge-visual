"""Check the bounded first-stage observation record and its source."""
import hashlib
import json
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/primary-science-observation-record-2026-12-21.json'
SOURCE = 'docs/assessments/primary-science-ce25-source-2026-12-12.json'
WALK = 'docs/plans/curriculum-crosswalks/primary-science-grade12-matter-ce25-academic.json'
PAGE = 'science/materials.html'
ASSETS = [PAGE, 'science/assets/observation-record-model.js', 'science/assets/observation-record.js', 'science/assets/observation-record.css']


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check(review=None):
    r = json.loads((ROOT / REVIEW).read_text()) if review is None else review
    source = json.loads((ROOT / SOURCE).read_text())
    assert r['id'] == 'CE25-SCIENCE-G12-MATTER-OBSERVATION'
    assert r['source_sha256'] == digest((ROOT / SOURCE).read_bytes())
    assert r['printed_page'] == 23 and r['scan_sha256'] == source['scanned_pages_read']['23']['sha256']
    assert r['scope'] == {'whole_centimetres': True, 'physical_observation_verified': False,
                          'expression_scored': False, 'student_attainment': False, 'persisted': False}
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in ASSETS}
    assert '<section id="observation-record"' in (ROOT / PAGE).read_text()
    walk = json.loads((ROOT / WALK).read_text())
    row = walk['requirements'][2]
    assert walk['observation_record_review'] == REVIEW and row['status'] == 'partial'
    assert PAGE in row['evidence'] and REVIEW in row['evidence']
    assert walk['requirements'][3]['status'] == 'unmapped'
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/observation-record-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == {'path': path, 'sha256': digest(raw), 'viewport_css_px': width,
                         'actually_viewed': True, 'pixel_width': struct.unpack('>I', raw[16:20])[0]}
    if 'local_check' in r:
        assert r['local_check']['exit'] == 0
        assert r['local_check']['development_pages'] == r['local_check']['release_pages'] == 430
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7 and not p['site_files_modified']
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'
    return True


if __name__ == '__main__':
    check()
    print('Observation record source, scope and resources checked.')
