"""Check the bounded MIT contact-force activity and historical mechanics page."""
import hashlib
import json
import struct
from pathlib import Path
from check_contact_force_history import previous_page
from pulley_constraint_history import before_pulley_constraint
from check_physics_measurement_evidence import lesson_resources

ROOT=Path(__file__).resolve().parents[1]
PAGE='physics/uni/mechanics.html'
REVIEW='docs/assessments/university-contact-force-2026-12-20.json'
WALK='docs/plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json'
BASE='https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/'
ASSETS=[PAGE,'physics/uni/assets/contact-force-model.js','physics/uni/assets/contact-force.js','physics/uni/assets/contact-force.css']
PRIOR='1ec918bcbf805428d37478bc0fbc0b812def3cdb63921be964dc1f8dfe57a17d'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def read(path):
    return json.loads((ROOT/path).read_text())


def check(review=None):
    r=read(REVIEW) if review is None else review
    assert r['item']=='UNI-P-MIT-801SC-L06' and r['status']=='partial' and len(r['base_revision'])==40
    assert r['source']=={
      'lesson_url':BASE+'pages/week-2-newtons-laws/6-1-contact-forces/',
      'lesson_html_bytes':207524,'lesson_html_sha256':'23354c78e90a2b98eecb12ce5e9edc455b733b94139043a875d287bcec3e359e',
      'textbook_url':BASE+'mit8_01scs22_chapter8.pdf','textbook_bytes':6047234,
      'textbook_sha256':'ff69cdebcf8128842a2c0b71e441e19f1861a55020042ccde7c882d8ae6d0e19',
      'sections':['8.3.1','8.3.2'],'file_pages':[10,14,15],'printed_pages':['8-10','8-14','8-15'],
      'complete_lesson_reviewed':False}
    current=before_pulley_constraint((ROOT/PAGE).read_bytes())
    assert r['prior_page_sha256']==digest(previous_page(current))==PRIOR
    assert r['scope']=={'fixed_incline':True,'dry_friction_approximation':True,'physical_experiment_verified':False,
                        'motion_integration':False,'student_attainment':False,'full_video_reviewed':False}
    assert r['activity']=={'mass_kg':2,'gravity_m_s2':10,'mu_static':.5,'mu_kinetic':.3,
      'angles':['0','15','25','limit','30','40'],'motion':['rest','sliding'],'model_cases':12,
      'focused_browser_passed':6,'browser_spec':'tests/browser/university-contact-force.spec.js'}
    assert set(ASSETS)<=lesson_resources(ROOT,PAGE)
    expected={p:digest((ROOT/p).read_bytes()) for p in ASSETS}
    expected[PAGE]=digest(current)
    assert r['resources']==expected
    walk=read(WALK)
    row=next(x for x in walk['lesson_audits'] if x['lesson']==6)
    assert walk['contact_force_review']==REVIEW and row['status']=='partial' and row['attainment_claim'] is False
    assert set(ASSETS)<=set(row['evidence']) and walk['coverage_percentage'] is None
    for width,image in zip([1280,320],r['images'],strict=True):
        path=f'docs/assessments/evidence/contact-force-{width}.png';raw=(ROOT/path).read_bytes()
        assert raw[:8]==bytes.fromhex('89504e470d0a1a0a')
        assert image=={'path':path,'sha256':digest(raw),'viewport_css_px':width,'actually_viewed':True,
                       'pixel_width':struct.unpack('>I',raw[16:20])[0]}
    local=r['local_check']
    assert (local['command'],local['exit'],local['browser_passed'],local['configuration_skipped'])==('npm run check',0,4571,15)
    assert local['development_pages']==local['release_pages']==430
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and p['site_files_modified'] is False
        assert p['matching_public_resources']==len(r['resources']) and p['public_browser_passed']==4
        assert p['full_check']=='passed'
    return True


if __name__=='__main__':
    check()
    print('Contact force: source, history, model scope and resources checked.')
