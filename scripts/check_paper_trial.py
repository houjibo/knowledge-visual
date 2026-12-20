"""Bind the paper trial to source pages, historical bytes and limited evidence."""
import hashlib
import json
import struct
from pathlib import Path
from check_paper_trial_history import without_trial
from observation_record_history import before_observation_record
from check_physics_measurement_evidence import lesson_resources

ROOT=Path(__file__).resolve().parents[1]
REVIEW='docs/assessments/primary-science-paper-trial-2026-12-20.json'
PRIOR='docs/assessments/primary-science-design-brief-2026-12-15.json'
SOURCE='docs/assessments/primary-science-paper-box-materials-2026-12-12.json'
PAGE='science/materials.html'
WALK='docs/plans/curriculum-crosswalks/primary-science-grade34-engineering-ce25'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def read(path):
    return json.loads((ROOT/path).read_text())


def check(review=None):
    r=read(REVIEW) if review is None else review
    assert r['source']=={'path':SOURCE,'sha256':digest((ROOT/SOURCE).read_bytes()),
                          'pages':{p:read(SOURCE)['reviewed_source_pages'][p]['sha256'] for p in ('103','104')}}
    assert r['prior']=={'path':PRIOR,'sha256':digest((ROOT/PRIOR).read_bytes()),
                         'page_sha256':read(PRIOR)['resources'][PAGE]}
    assert digest(without_trial((ROOT/PAGE).read_bytes()))==r['prior']['page_sha256']
    paths=lesson_resources(ROOT,PAGE)-{'science/assets/observation-record.css','science/assets/observation-record-model.js','science/assets/observation-record.js'}
    resources={p:digest((ROOT/p).read_bytes()) for p in sorted(paths)}
    resources[PAGE]=digest(before_observation_record((ROOT/PAGE).read_bytes()))
    assert r['resources']==resources
    assert r['scope']=={'physical_work_verified':False,'student_attainment':False,'interest_observed':False,
                        'content_status':'unmapped','academic_status':'unmapped','records_persisted':False}
    assert r['verification']=={'browser_passed':8,'browser_spec':'tests/browser/primary-science-paper-trial.spec.js'}
    for width,image in zip([1280,320],r['images'],strict=True):
        path=f'docs/assessments/evidence/paper-trial-{width}.png'
        raw=(ROOT/path).read_bytes()
        assert raw[:8]==bytes.fromhex('89504e470d0a1a0a')
        assert image=={'path':path,'sha256':digest(raw),'viewport_css_px':width,'actually_viewed':True,
                       'pixel_width':struct.unpack('>I',raw[16:20])[0]}
    for path,index in ((WALK+'.json',4),(WALK+'-academic.json',2)):
        walk=read(path)
        assert walk['paper_trial_review']==REVIEW and walk['requirements'][index]['status']=='unmapped'
        assert walk['attainment_claim'] is False and walk['coverage_percentage'] is None
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and p['site_files_modified'] is False
        assert p['matching_public_resources']==len(r['resources']) and p['public_browser_passed']==4
        assert p['full_check']=='passed'
    return True


if __name__=='__main__':
    check()
    print('Paper trial: source, historical page, scope and resources checked.')
