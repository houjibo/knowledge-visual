"""Verify the bounded inverse-function proof activity and its source history."""
import hashlib
import json
import struct
import subprocess
from pathlib import Path
from check_physics_measurement_evidence import lesson_resources

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/middle-inverse-branch-proof-2026-12-16.json'
SOURCE = 'docs/assessments/middle-inverse-function-boundary-materials-2026-12-12.json'
PRIOR = 'docs/assessments/middle-inverse-function-self-plotting-materials-2026-12-14.json'
WALK = 'docs/plans/curriculum-crosswalks/middle-math-functions-ce25.json'
PAGE = 'math/middle/inverse-function.html'
ITEM = 'CE25-MATH-L4-FUN-INV-02'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def read(path):
    return json.loads((ROOT / path).read_text())


def check(review=None):
    r = read(REVIEW) if review is None else review
    assert r['item'] == ITEM and r['status'] == 'partial'
    assert r['source'] == {'path': SOURCE, 'sha256': digest((ROOT / SOURCE).read_bytes()),
                           'printed_page': 57, 'pdf_page': 60, 'revision': 2025}
    assert read(SOURCE)['source_files']['current']['sha256'] == '01f4a577f991c4a5c63eaeeed22008c0e99172d0d8771b3636efcacea7e4d601'
    assert r['prior']['path'] == PRIOR and r['prior']['sha256'] == digest((ROOT / PRIOR).read_bytes())
    restored = subprocess.run(
        ['node', '-e', "const fs=require('node:fs');const h=require('./scripts/inverse_branch_proof_history.cjs');process.stdout.write(h.previousPage(fs.readFileSync(process.argv[1])));", PAGE],
        cwd=ROOT, check=True, capture_output=True).stdout
    assert digest(restored) == r['prior']['page_sha256'] == read(PRIOR)['implementation']['page']['sha256']
    assert r['prior']['page_sha256'] == '8f4e5898b7fa13707300e5460c4420e73a29f9fda8bd214edba60a78c988d7b2'
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in sorted(lesson_resources(ROOT, PAGE))}
    assert r['scope'] == {'general_symbolic_relation': True, 'independent_written_proof_verified': False,
                          'student_attainment': False, 'full_curriculum_coverage': False}
    assert r['verification'] == {'numeric_cases': 392, 'answer_combinations': 4096, 'focused_browser_passed': 8,
                                 'browser_spec': 'tests/browser/middle-inverse-branch-proof.spec.js'}
    for width, image in zip([1280, 320], r['images'], strict=True):
        path = f'docs/assessments/evidence/inverse-proof-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert image == {'path': path, 'sha256': digest(raw), 'width': width, 'actually_viewed': True,
                         'image_width': {1280: 1000, 320: 276}[width], 'image_height': struct.unpack('>I', raw[20:24])[0]}
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a') and struct.unpack('>I', raw[16:20])[0] == image['image_width']
    row = next(x for x in read(WALK)['requirements'] if x['id'] == ITEM)
    assert row['status'] == 'partial' and REVIEW in row['evidence']
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7
        assert p['matching_public_resources'] == len(r['resources']) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed' and p['site_files_modified'] is False
    return True


if __name__ == '__main__':
    check()
    print('Inverse branch proof: source, history, scope and resources checked.')
