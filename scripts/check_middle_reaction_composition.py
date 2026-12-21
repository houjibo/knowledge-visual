"""Check the bounded CE25 reaction-composition inference activity."""
import hashlib
import json
import struct
from pathlib import Path

from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from check_reaction_composition_history import previous_equation_page
from property_inference_history import before_property_inference

ROOT=Path(__file__).resolve().parents[1]
PAGE='chemistry/middle/06-equation.html'
REVIEW='docs/assessments/middle-reaction-composition-2026-12-15.json'
SOURCE='docs/assessments/middle-chemistry-ce25-full-source-2026-12-15.json'
PRIOR='docs/assessments/middle-chemistry-label-comparison-2026-12-15.json'
ADJACENT='docs/assessments/middle-chemistry-composition-adjacent-2026-12-12.json'
WALKS=['docs/plans/curriculum-crosswalks/middle-chemistry-composition-ce25.json',
       'docs/plans/curriculum-crosswalks/middle-chemistry-composition-ce25-academic.json']


def digest(path):
    return hashlib.sha256(local_file(ROOT,path).read_bytes()).hexdigest()


def read(path):
    return json.loads(local_file(ROOT,path).read_text(encoding='utf-8'))


def check_reaction(review=None):
    r=read(REVIEW) if review is None else review
    assert r['id']=='CE25-CHEM-COMPOSITION-REACTION-INFERENCE'
    assert (r['source_record'],r['source_sha256'])==(SOURCE,digest(SOURCE))
    assert (r['prior_record'],r['prior_sha256'])==(PRIOR,digest(PRIOR))
    assert (r['previous_observation'],r['previous_observation_sha256'])==(ADJACENT,digest(ADJACENT))
    source=read(SOURCE)
    assert r['source']=={'attachment_sha256':source['attachment']['sha256'],'pdf_pages':[27,28],
        'printed_pages':[24,25],'content':'3.3','academic':'3/academic/3','diagnostic':'infer-composition',
        'national_issuer_file_identity_verified':False}
    assert source['attachment']['selected_pdf_pages_visually_read']==[1,2,3,26,27,28]
    assert source['identity']['national_issuer_file_identity_verified'] is False
    previous=previous_equation_page(before_property_inference(local_file(ROOT,PAGE).read_bytes()))
    old_hash=hashlib.sha256(previous).hexdigest()
    prior_hashes={f['sha256'] for flow in read(ADJACENT)['flows'] if flow['topic']=='equation'
                  for f in flow['loaded'] if f['path']==PAGE}
    assert r['previous_page_sha256']==old_hash=='1cfa79a371e0c0155dbfd991ec773e9f7def123f67b5fbed367f2c06571345d6'
    assert prior_hashes=={old_hash}
    assert r['mapping']=={'content':'partial','academic':'partial','diagnostic':'partial','other_diagnostics_upgraded':False}
    assert r['activity']=={
        'water':{'reactant_counts':[4,2],'product_coefficient':2,'per_product':[2,1],'formula':'H₂O'},
        'carbon':{'reactant_counts':[1,2],'product_coefficient':1,'per_product':[1,2],'formula':'CO₂'},
        'single_product_assumption':True,'physical_experiment':False,'progress_changed':False,
    }
    content,academic=[read(p) for p in WALKS]
    for walk in (content,academic):
        assert walk['reaction_composition_review']==REVIEW
        assert walk['coverage_percentage'] is None and walk['attainment_claim'] is False
    for walk,locator in ((content,'3.3'),(academic,'3/academic/3')):
        row=next(x for x in walk['requirements'] if x['source_locator']==locator)
        assert row['status']=='partial' and row['direct']==['equation'] and row['evidence']==[PAGE]
    row=next(x for x in academic['requirements'] if x['source_locator']=='3/academic/3')
    checks={x['key']:x for x in row['diagnostic_checks']}
    assert checks['infer-composition']['status']=='partial' and checks['infer-composition']['evidence']==[PAGE]
    assert all(checks[k]['status']=='unmapped' for k in ('particle-relations','everyday-explanation'))
    resources=lesson_resources(ROOT,PAGE)
    for asset in ('property-inference.css','property-inference-model.js','property-inference.js'):
        resources.remove('chemistry/middle/assets/'+asset)
    expected={p:digest(p) for p in resources}
    expected[PAGE]=hashlib.sha256(before_property_inference(local_file(ROOT,PAGE).read_bytes())).hexdigest()
    assert r['resources']==expected
    assert (r['browser_test'],r['local_browser_passed'])==('tests/browser/middle-reaction-composition.spec.js',6)
    assert [i['width'] for i in r['images']]==[1280,320]
    for image in r['images']:
        path=f"docs/assessments/evidence/reaction-composition-{image['width']}.png"
        assert image['path']==path and image['sha256']==digest(path) and image['actually_viewed'] is True
        header=local_file(ROOT,path).read_bytes()[:24]
        assert header[:8]==b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I',header[16:20])[0]==image['pixel_width']=={1280:1160,320:280}[image['width']]
    assert r['student_attainment'] is None and r['course_coverage_percentage'] is None
    assert r['full_check']=={'command':'npm run check','exit':0,'browser_passed':4413,
        'configuration_skipped':15,'development_pages_loaded':426,'release_pages_loaded':426}
    assert r['publication']=={
        'revision':'88e7ca1135c4d162d51410ffcb09c10d8f05d39e','actions_run':'49522633175',
        'successful_jobs':7,'site_files_modified':False,'matching_public_resources':5,
        'normal_public_browser_passed':4,'verified_public_resources':143,
    }
    return True


if __name__=='__main__':
    check_reaction()
    print('Middle reaction composition: source, history, bounded mapping and visuals checked.')
