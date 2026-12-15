"""Check the bounded MIT rolling-energy and angular-momentum evidence."""
import hashlib
import json
import struct
from pathlib import Path
from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from check_rolling_energy_history import previous_energy_page,PREVIOUS

ROOT=Path(__file__).resolve().parents[1]
PAGE='physics/uni/02-rigid-body.html'
REVIEW='docs/assessments/university-rolling-energy-2026-12-16.json'
WALK='docs/plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json'
LESSON='https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-12-rotations-and-translation-rolling/37-1-kinetic-energy-of-translation-and-rotation/'
BASE='https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/'


def digest(path):
    return hashlib.sha256(local_file(ROOT,path).read_bytes()).hexdigest()


def read(path):
    return json.loads(local_file(ROOT,path).read_text(encoding='utf-8'))


def check_energy(review=None):
    r=read(REVIEW) if review is None else review
    assert r['id']=='UNI-P-MIT-801SC-L37' and len(r['base_revision'])==40
    assert r['source']=={
      'lesson_url':LESSON,'lesson_html_bytes':208202,
      'lesson_html_sha256':'553b0fb081dad88ebe3076288eda5f2a3bd2f1c5e90712d9288ccf7723dd49b4',
      'textbook_url':BASE+'mit8_01scs22_chapter20.pdf','textbook_bytes':3144492,
      'textbook_sha256':'b96a076e89b630d8e45f81a4465afa23d91bfd0f54a7bdee4187b11f0e75d0be',
      'textbook_pdf_pages':25,'reviewed_file_pages':[13,16,18,19],
      'printed_pages':['20-12','20-15','20-17','20-18'],'sections':['20.3','20.4','20.5'],
      'rolling_example':{'url':BASE+'mit8_01scs22_chapter21.pdf',
        'sha256':'0eb8e8494fae9fb728aff5d8ac9bb875c8498a8306f0d26fd7833c408e9b9b88',
        'file_pages':[17,19,20],'printed_pages':['21-16','21-18','21-19'],'example':'21.4'},
      'complete_lesson_reviewed':False}
    previous=previous_energy_page(local_file(ROOT,PAGE).read_bytes())
    assert hashlib.sha256(previous).hexdigest()==r['previous_page_sha256']==PREVIOUS
    walk=read(WALK);row=next(x for x in walk['lesson_audits'] if x['lesson']==37)
    assert walk['rolling_energy_review']==REVIEW and row['source_url']==LESSON and row['status']=='partial'
    assert row['attainment_claim'] is False and walk['coverage_percentage'] is None
    assert r['mapping']=={'status':'partial','other_lessons_upgraded':False,'student_attainment':False}
    assert r['activity']=={'mass_kg':2,'shapes':['cylinder','hoop'],'radii_m':[.5,1],
      'angular_speeds_rad_s':[0,2,4,6],'independent_speeds_m_s':[0,1,2,3,4,6],
      'reference_points':['center','instantaneous-ground-contact'],'positive_rotation':'clockwise',
      'rolling_condition':'V=Rω','conservation_claim':False}
    assert r['resources']=={p:digest(p) for p in sorted(lesson_resources(ROOT,PAGE))}
    assert (r['model_cases'],r['local_browser_passed'],r['browser_test'])==(112,6,'tests/browser/university-rolling-energy.spec.js')
    assert [i['width'] for i in r['images']]==[1280,320]
    for image in r['images']:
        path=f"docs/assessments/evidence/rolling-energy-{image['width']}.png"
        assert image['path']==path and image['sha256']==digest(path) and image['actually_viewed'] is True
        header=local_file(ROOT,path).read_bytes()[:24]
        assert header[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>I',header[16:20])[0]==image['pixel_width']
    assert r['full_check']=={'command':'npm run check','exit':0,'browser_passed':4455,
      'configuration_skipped':15,'development_pages_loaded':426,'release_pages_loaded':426}
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and p['matching_public_resources']==len(r['resources'])
        assert p['normal_public_browser_passed']==4 and p['verified_public_resources']==143
        assert p['site_files_modified'] is False
    return True


if __name__=='__main__':
    check_energy()
    print('Rolling energy: source, prior page, bounded mapping and visuals checked.')
