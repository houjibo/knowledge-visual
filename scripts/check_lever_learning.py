"""Check the bounded interactive lesson, preserved static evidence and registrations."""
import hashlib
import json
from pathlib import Path
import re
import sys

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from lever_learning_history import before_lever_learning, PAGE
REVIEW='docs/assessments/middle-lever-learning-2026-12-22.json'
ASSETS=['physics/middle/assets/lever-model.js','physics/middle/assets/lever-learning.js','physics/middle/assets/lever-learning.css']
TEST='tests/browser/middle-lever-learning.spec.js'
ARCHIVED_TASKS='openspec/changes/archive/2026-12-22-pilot-lever-interaction/tasks.md'

def digest(raw):return hashlib.sha256(raw).hexdigest()
def check():
    page=(ROOT/PAGE).read_text(encoding='utf-8')
    original=before_lever_learning(page)
    assert digest(original.encode())=='c76ded7e6e42fbc32b75547522131b147b5491e21871e800c91609ad558830be'
    assert (ROOT/'scripts/check_physics_measurement_evidence.py').exists()
    r=json.loads((ROOT/REVIEW).read_text())
    assert r['historical_page_sha256']==digest(original.encode())
    expected={p:digest((ROOT/p).read_bytes()) for p in ASSETS+[PAGE]}
    assert r['resource_sha256']==expected
    assert r['local_tests']['model_cases']==54756
    assert r['local_tests']['browser_passed']==26
    assert r['local_tests']['webkit_passed']==24
    assert r['local_tests']['page_scale_factor']==2
    assert r['local_tests']['keyboard']==r['local_tests']['touch']==r['local_tests']['failed_storage']==True
    assert r['local_tests']['retry_after_storage_restore'] is True
    assert r['local_tests']['keyboard_quiz_answers'] is True
    assert r['progress_contract']==dict(guided_challenge_persists=False,existing_quiz_slug='simple-machines',mark_saved_only_when_storage_written=True)
    module=(ROOT/ASSETS[1]).read_text()
    assert 'localStorage' not in module.replace('localStorage.getItem','')
    assert 'continuous' not in r['scope'].lower()
    package=json.loads((ROOT/'package.json').read_text())['scripts']
    assert TEST in package['test:browser']
    assert 'check_lever_learning.py' in package['check:static']
    release=json.loads((ROOT/'scripts/release-browser-groups.json').read_text())
    assert sum(group.get('files',[]).count(TEST) for group in release)==1
    evidence=json.loads((ROOT/'docs/assessments/interaction-evidence.json').read_text())
    group=next(g for g in evidence['groups'] if g.get('id')=='middle-lever-learning')
    assert group['pages']==[PAGE] and group['tests']==[TEST]
    assert (ROOT/ARCHIVED_TASKS).read_text().count('- [ ]')==0
if __name__=='__main__':
    check()
    print('Lever learning historical page, model, resources, tests, progress boundary and registrations checked.')
