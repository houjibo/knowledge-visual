"""Check the bounded AI resource activity and its recorded evidence."""
import hashlib
import json
import re
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'computer/high/data-workbench.html'
REVIEW = 'docs/assessments/high-ai-resource-comparison-2026-12-20.json'
ASSETS = [PAGE, 'computer/high/assets/ai-resource-model.js',
          'computer/high/assets/ai-resource.js', 'computer/high/assets/ai-resource.css']


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def previous_page(raw):
    page = raw.decode()
    for name in ('style', 'section', 'assets'):
        pattern = rf'^[ \t]*<!-- ai-resource:{name}:start -->.*?<!-- ai-resource:{name}:end -->\n'
        page, count = re.subn(pattern, '', page, flags=re.S | re.M)
        assert count == 1, name
    return page.encode()


def check(review=None):
    r = json.loads((ROOT / REVIEW).read_text()) if review is None else review
    assert r['id'] == 'HS25-IT-AI-RESOURCE-COMPARISON'
    assert r['source_sha256'] == 'bcbc9c5d7e07b1941c52fd8280ea194fbf4d923700c2ddcd36906ebd9c453d73'
    assert r['scope'] == {'synthetic_data': True, 'hypothetical_rates': True,
                          'real_cloud_benchmark': False, 'student_attainment': False}
    assert r['prior_page_sha256'] == digest(previous_page((ROOT / PAGE).read_bytes()))
    assert r['resources'] == {p: digest((ROOT / p).read_bytes()) for p in ASSETS}
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/ai-resource-{width}.png'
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
    print('AI resource activity source, scope, history and assets checked.')
