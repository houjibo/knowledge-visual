"""Check the bounded sample-variance task, source and evidence."""
import hashlib
import json
import re
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/high-statistics-sample-variance-2026-12-21.json'
PAGE = 'math/high/statistics.html'
ASSETS = [PAGE, 'math/high/assets/statistics-sample-variance-model.js',
          'math/high/assets/statistics-sample-variance.js', 'math/high/assets/statistics-sample-variance.css']
SOURCE_SHA = 'fc9258bb37ed2e052a4b1be608865a5481f770ae7e28ce536e835d2354353f86'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def restore_default_open_disclosures(text):
    """Ignore the newer collapsed-by-default state in this historical check."""
    for task_id in ('statistics-data-sources', 'statistics-sampling-design'):
        pattern = r'(<details id="' + re.escape(task_id) + r'" class="card")(?= aria-labelledby=)'
        text, count = re.subn(pattern, r'\1 open', text)
        assert count == 1
    return text


def before_task(text):
    for part in ('style', 'entry', 'content'):
        text, count = re.subn(r'<!-- sample-variance:' + part + r':start -->.*?<!-- sample-variance:' + part + r':end -->\n',
                              '', text, flags=re.S)
        assert count == 1
    return restore_default_open_disclosures(text)


def check(r=None):
    if r is None:
        r = json.loads((ROOT / REVIEW).read_text())
    assert r['requirement'] == 'HS25-MATH-PST-STA-03'
    assert r['source_sha256'] == SOURCE_SHA and r['printed_page'] == 31 and r['source_page_viewed']
    assert r['scope'] == {'given_samples': 3, 'denominator': 'n', 'random_draw_verified': False,
                          'population_inference': False, 'student_attainment': False}
    walk = json.loads((ROOT / 'docs/plans/curriculum-crosswalks/high-math-statistics-hs25.json').read_text())
    row = walk['requirements'][2]
    assert row['id'] == r['requirement'] and row['status'] == 'partial' and REVIEW.replace('.json', '.md') in row['evidence']
    resources = {p: digest((ROOT / p).read_bytes()) for p in ASSETS}
    resources[PAGE] = digest(restore_default_open_disclosures((ROOT / PAGE).read_text()).encode())
    assert r['resources'] == resources
    assert digest(before_task((ROOT / PAGE).read_text()).encode()) == r['prior_page_sha256']
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/statistics-sample-variance-{width}.png'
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
    print('Sample variance source, scope, history and resources checked.')
