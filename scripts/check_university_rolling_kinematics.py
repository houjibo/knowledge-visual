"""Check the bounded MIT rolling-kinematics source and lesson evidence."""
import hashlib
import json
import struct
from pathlib import Path

from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from check_rolling_kinematics_history import previous_rigid_page
from check_rolling_dynamics_history import previous_dynamics_page,ASSETS
from check_rolling_energy_history import ASSETS as ENERGY_ASSETS

ROOT=Path(__file__).resolve().parents[1]
PAGE='physics/uni/02-rigid-body.html'
REVIEW='docs/assessments/university-rolling-kinematics-2026-12-15.json'
WALK='docs/plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json'
OLD_PAGE_SHA='0960ff7647bbd5830e77069d886f19517b81cb4c15c2ba3329864ce166fdae53'
LESSON_URL='https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-12-rotations-and-translation-rolling/35-1-translation-and-rotation-of-a-wheel/'


def digest(path):
    return hashlib.sha256(local_file(ROOT,path).read_bytes()).hexdigest()


def read(path):
    return json.loads(local_file(ROOT,path).read_text(encoding='utf-8'))


def check_rolling(review=None):
    r=read(REVIEW) if review is None else review
    assert r['id']=='UNI-P-MIT-801SC-L35'
    assert r['base_revision']=='d4a68e8f64c9c19ee547e6eae3a0d8e5fc827680'
    assert r['source']=={
        'lesson_url':LESSON_URL,'lesson_html_bytes':207978,
        'lesson_html_sha256':'65cebf73539273a574512d9e2e7bb1fb4e3829cfeb2a88a20f3da69c1470d148',
        'textbook_url':'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter20.pdf',
        'textbook_bytes':3144492,'textbook_sha256':'b96a076e89b630d8e45f81a4465afa23d91bfd0f54a7bdee4187b11f0e75d0be',
        'textbook_pdf_pages':25,'reviewed_file_pages':[4,5,6],
        'printed_pages':['20-3','20-4','20-5'],'section':'20.2','complete_lesson_reviewed':False,
    }
    previous=previous_rigid_page(local_file(ROOT,PAGE).read_bytes())
    assert r['previous_page_sha256']==hashlib.sha256(previous).hexdigest()==OLD_PAGE_SHA
    assert r['mapping']=={'status':'partial','other_lessons_upgraded':False}
    assert r['activity']=={'ground':'stationary-horizontal','positive_rotation':'clockwise',
        'radius_m':[.5,1.5],'angular_speed_rad_s':[0,4],'independent_speed_m_s':[0,6],
        'time_s':[0,2],'rolling_condition':'V=Rω','contact_velocity':'V−Rω','top_velocity':'V+Rω',
        'constant_rates':True,'progress_changed':False}
    walk=read(WALK)
    assert walk['rolling_kinematics_review']==REVIEW
    row=next(x for x in walk['lesson_audits'] if x['lesson']==35)
    assert row['source_url']==LESSON_URL and row['status']=='partial' and row['attainment_claim'] is False
    assert walk['coverage_percentage'] is None and walk['attainment_claim'] is False
    old_page=previous_dynamics_page(local_file(ROOT,PAGE).read_bytes())
    old_resources={p:digest(p) for p in lesson_resources(ROOT,PAGE)-ASSETS-ENERGY_ASSETS}
    old_resources[PAGE]=hashlib.sha256(old_page).hexdigest()
    assert r['resources']==old_resources
    assert (r['browser_test'],r['local_browser_passed'],r['related_browser_passed'],r['model_states'])==(
        'tests/browser/university-rolling-kinematics.spec.js',8,14,640)
    assert [i['width'] for i in r['images']]==[1280,320]
    for image in r['images']:
        path=f"docs/assessments/evidence/rolling-kinematics-{image['width']}.png"
        assert image['path']==path and image['sha256']==digest(path) and image['actually_viewed'] is True
        header=local_file(ROOT,path).read_bytes()[:24]
        assert header[:8]==b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I',header[16:20])[0]==image['pixel_width']=={1280:1240,320:296}[image['width']]
    assert r['student_attainment'] is None and r['course_coverage_percentage'] is None
    assert r['full_check']=={'command':'npm run check','exit':0,'browser_passed':4407,
        'configuration_skipped':15,'development_pages_loaded':426,'release_pages_loaded':426}
    assert r['publication']=={'revision':'b1bf19d5c8f84a464350b5e03015e23853711558',
        'actions_run':'49516494164','successful_jobs':7,'site_files_modified':False,
        'matching_public_resources':9,'normal_public_browser_passed':6,'verified_public_resources':143}
    return True


if __name__=='__main__':
    check_rolling()
    print('University rolling kinematics: source, history, bounded mapping and visuals checked.')
