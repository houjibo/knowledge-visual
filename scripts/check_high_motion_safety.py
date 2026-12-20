"""Check the bounded high-school motion safety activity and source scope."""
import hashlib
import json
import struct
from pathlib import Path

from check_motion_safety_history import previous_motion_page
from particle_argument_history import before_particle_argument
from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file

ROOT=Path(__file__).resolve().parents[1]
PAGE='physics/high/motion.html'
REVIEW='docs/assessments/high-motion-safety-2026-12-15.json'
SOURCE='docs/assessments/high-physics-required-scope-hs25-2026-12-12.json'
PRIOR='docs/assessments/high-motion-signed-graphs-materials-2026-12-12.json'
WALK='docs/plans/curriculum-crosswalks/high-physics-mechanical-motion-hs25-academic.json'


def digest(path):
    return hashlib.sha256(local_file(ROOT,path).read_bytes()).hexdigest()


def read(path):
    return json.loads(local_file(ROOT,path).read_text(encoding='utf-8'))


def check_safety(review=None):
    r=read(REVIEW) if review is None else review
    assert r['id']=='HS25-PHY-MOTION-AR-04-SAFETY'
    assert (r['source_record'],r['source_sha256'])==(SOURCE,digest(SOURCE))
    assert (r['prior_record'],r['prior_sha256'])==(PRIOR,digest(PRIOR))
    source=read(SOURCE)['source']
    assert r['source']=={'pdf_sha256':source['sha256'],'pdf_page':16,'printed_page':13,'paragraph':4,'listed_attachment_status':403}
    assert source['sha256']=='bd3df92fb779dbac6ce5bbc55dd4f5f0c9cecd45d34a14b99245739db88ab559'
    assert 16 in source['visually_read_pdf_pages'] and source['printed_to_pdf_offset']==3
    old=previous_motion_page(local_file(ROOT,PAGE).read_bytes())
    hashes={item['sha256'] for flow in read(PRIOR)['native']['flows'] for item in flow['loaded'] if item['path']==PAGE}
    assert r['previous_page_sha256']==hashlib.sha256(old).hexdigest()=='2eaf19087957de53928d57fcab5f615e53fe09e250de3e067fcfcc0a4c0180f6'
    assert hashes=={r['previous_page_sha256']}
    assert r['mapping']=={'academic':'partial','safety':'partial','explanation':'unmapped','interest_observed':False}
    assert r['activity']=={'available_m':[7,12],'speed_m_s':[2,4,6],'reaction_s':1,'deceleration_m_s2':2,
        'fictional':True,'physical_safety_verified':False,'progress_changed':False}
    walk=read(WALK)
    assert walk['motion_safety_review']==REVIEW and walk['summary']=={'verified':0,'partial':4,'missing':0,'unmapped':0,'not-applicable':0}
    row=next(x for x in walk['requirements'] if x['id']=='HS25-PHY-MOTION-AR-04')
    assert row['status']=='partial' and row['evidence']==[PAGE]
    checks={x['key']:x for x in row['diagnostic_checks']}
    assert checks['safety']['status']=='partial' and checks['safety']['evidence']==[PAGE]
    assert checks['explanation']['status']=='unmapped' and not checks['explanation']['evidence']
    paths=lesson_resources(ROOT,PAGE) - {'physics/high/assets/particle-argument.css','physics/high/assets/particle-argument-model.js','physics/high/assets/particle-argument.js'}
    current={p:digest(p) for p in paths if p!=PAGE}
    current[PAGE]=hashlib.sha256(before_particle_argument(local_file(ROOT,PAGE).read_bytes())).hexdigest()
    assert r['resources']==current
    assert (r['browser_test'],r['local_browser_passed'],r['model_cases'])==('tests/browser/high-motion-safety.spec.js',6,6)
    assert [i['width'] for i in r['images']]==[1280,320]
    for image in r['images']:
        path=f"docs/assessments/evidence/motion-safety-{image['width']}.png"
        assert image['path']==path and image['sha256']==digest(path) and image['actually_viewed'] is True
        header=local_file(ROOT,path).read_bytes()[:24]
        assert header[:8]==b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I',header[16:20])[0]==image['pixel_width']=={1280:1100,320:280}[image['width']]
    assert r['student_attainment'] is None and r['course_coverage_percentage'] is None
    assert r['full_check']=={'command':'npm run check','exit':0,'browser_passed':4419,
        'configuration_skipped':15,'development_pages_loaded':426,'release_pages_loaded':426}
    assert r['publication']=={'revision':'79f02b47a53c266bb49a34bb684dd16b858d6cc8',
        'actions_run':'49528243697','successful_jobs':7,'site_files_modified':False,
        'matching_public_resources':7,'normal_public_browser_passed':4,'verified_public_resources':143}
    return True


if __name__=='__main__':
    check_safety()
    print('High motion safety: source, history, bounded mapping and visuals checked.')
