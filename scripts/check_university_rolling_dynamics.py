"""Check the bounded MIT rolling-dynamics source and activity evidence."""
import hashlib
import json
import struct
from pathlib import Path
from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from check_rolling_dynamics_history import previous_dynamics_page,PREVIOUS
from check_rolling_energy_history import previous_energy_page,ASSETS as ENERGY_ASSETS

ROOT=Path(__file__).resolve().parents[1]
PAGE='physics/uni/02-rigid-body.html'
REVIEW='docs/assessments/university-rolling-dynamics-2026-12-16.json'
WALK='docs/plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json'
LESSON='https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-12-rotations-and-translation-rolling/36-1-friction-on-a-rolling-wheel/'
BOOK='https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter21.pdf'


def digest(path):
    return hashlib.sha256(local_file(ROOT,path).read_bytes()).hexdigest()


def read(path):
    return json.loads(local_file(ROOT,path).read_text(encoding='utf-8'))


def check_dynamics(review=None):
    r=read(REVIEW) if review is None else review
    assert r['id']=='UNI-P-MIT-801SC-L36'
    assert len(r['base_revision'])==40
    assert r['source']=={'lesson_url':LESSON,'lesson_html_bytes':208026,
      'lesson_html_sha256':'6770ed4612d3608b80c2cd06154d761a9b9b178ede7e408aaaa8fa6063ea4657',
      'textbook_url':BOOK,'textbook_bytes':4409507,
      'textbook_sha256':'0eb8e8494fae9fb728aff5d8ac9bb875c8498a8306f0d26fd7833c408e9b9b88',
      'textbook_pdf_pages':30,'reviewed_file_pages':[17,18,19],
      'printed_pages':['21-16','21-17','21-18'],'section':'Example 21.4','complete_lesson_reviewed':False}
    previous=previous_dynamics_page(local_file(ROOT,PAGE).read_bytes())
    assert hashlib.sha256(previous).hexdigest()==r['previous_page_sha256']==PREVIOUS
    walk=read(WALK);row=next(x for x in walk['lesson_audits'] if x['lesson']==36)
    assert walk['rolling_dynamics_review']==REVIEW and row['source_url']==LESSON and row['status']=='partial'
    assert row['attainment_claim'] is False and walk['coverage_percentage'] is None
    assert r['mapping']=={'status':'partial','other_lessons_upgraded':False,'student_attainment':False}
    assert r['activity']=={'shapes':['cylinder','hoop'],'angles_degrees':[15,30,45],
      'static_friction_coefficients':[.1,.25,.5],'mass_kg':3,'radius_m':.2,'gravity_m_s2':9.8,
      'initial_state':'rest','sliding_dynamics_claim':False}
    prior_page=previous_energy_page(local_file(ROOT,PAGE).read_bytes())
    prior_resources={p:digest(p) for p in lesson_resources(ROOT,PAGE)-ENERGY_ASSETS}
    prior_resources[PAGE]=hashlib.sha256(prior_page).hexdigest()
    assert r['resources']==prior_resources
    assert (r['model_cases'],r['local_browser_passed'],r['browser_test'])==(18,6,'tests/browser/university-rolling-dynamics.spec.js')
    assert [i['width'] for i in r['images']]==[1280,320]
    for image in r['images']:
        path=f"docs/assessments/evidence/rolling-dynamics-{image['width']}.png"
        assert image['path']==path and image['sha256']==digest(path) and image['actually_viewed'] is True
        header=local_file(ROOT,path).read_bytes()[:24]
        assert header[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>I',header[16:20])[0]==image['pixel_width']
    assert r['full_check']=={'command':'npm run check','exit':0,'browser_passed':4449,
      'configuration_skipped':15,'development_pages_loaded':426,'release_pages_loaded':426}
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and p['matching_public_resources']==len(r['resources'])==12
        assert p['normal_public_browser_passed']==4 and p['verified_public_resources']==143
        assert p['site_files_modified'] is False
    return True


if __name__=='__main__':
    check_dynamics()
    print('Rolling dynamics: source, prior page, bounded mapping and visuals checked.')
