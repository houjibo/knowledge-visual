"""Check the bounded water investigation and its historical evidence."""
import hashlib
import json
import struct
from pathlib import Path
from check_physics_measurement_evidence import lesson_resources
from check_water_composition_history import previous_page

ROOT=Path(__file__).resolve().parents[1]
REVIEW='docs/assessments/middle-water-composition-2026-12-16.json'
SOURCE='docs/assessments/middle-chemistry-ce25-full-source-2026-12-15.json'
PRIOR='docs/assessments/middle-chemistry-composition-adjacent-2026-12-12.json'
WALK='docs/plans/curriculum-crosswalks/middle-chemistry-composition-ce25.json'
PAGE='chemistry/middle/03-water-hydrogen.html'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def read(path):
    return json.loads((ROOT/path).read_text())


def check(review=None):
    r=read(REVIEW) if review is None else review
    assert r['item']=='CE25-CHEM-COMPOSITION-3-5-1' and r['status']=='partial'
    assert r['source']=={'path':SOURCE,'sha256':digest((ROOT/SOURCE).read_bytes()),
                         'pdf_page':27,'printed_page':24,'attachment_sha256':'faac3762fd3ceab7e023728bf58b247a6ded7ea5e2b329823fdb0cafa2dfab9f'}
    source=read(SOURCE)
    assert source['attachment']['sha256']==r['source']['attachment_sha256']
    assert source['identity']['national_issuer_file_identity_verified'] is False
    assert r['prior']=={'path':PRIOR,'sha256':digest((ROOT/PRIOR).read_bytes()),
                        'page_sha256':'bfdc54b84ec2a8d8dff8c0207790bae06974601e4bbdc8971deff6ffeb2df6a3'}
    assert digest(previous_page((ROOT/PAGE).read_bytes()))==r['prior']['page_sha256']
    hashes={f['sha256'] for flow in read(PRIOR)['flows'] if flow['topic']=='water'
            for f in flow['loaded'] if f['path']==PAGE}
    assert hashes=={r['prior']['page_sha256']}
    assert r['resources']=={p:digest((ROOT/p).read_bytes()) for p in sorted(lesson_resources(ROOT,PAGE))}
    assert r['scope']=={'simulated_readings':True,'physical_experiment_verified':False,
                        'student_attainment':False,'full_curriculum_coverage':False}
    assert r['verification']=={'model_combinations':16384,'focused_browser_passed':8,
                                'browser_spec':'tests/browser/middle-water-composition.spec.js'}
    for width,image in zip([1280,320],r['images'],strict=True):
        path=f'docs/assessments/evidence/water-composition-{width}.png'
        raw=(ROOT/path).read_bytes()
        assert image=={'path':path,'sha256':digest(raw),'viewport_css_px':width,'actually_viewed':True,
                       'pixel_width':{1280:1010,320:230}[width],'pixel_height':struct.unpack('>I',raw[20:24])[0]}
        assert raw[:8]==bytes.fromhex('89504e470d0a1a0a') and struct.unpack('>I',raw[16:20])[0]==image['pixel_width']
    walk=read(WALK)
    row=next(x for x in walk['requirements'] if x['source_locator']=='3.5/(1)')
    assert walk['water_composition_review']==REVIEW
    assert row['status']=='partial' and row['direct']==['water'] and row['evidence']==[PAGE]
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and p['site_files_modified'] is False
        assert p['matching_public_resources']==len(r['resources']) and p['public_browser_passed']==4
        assert p['full_check']=='passed'
    return True


if __name__=='__main__':
    check()
    print('Water composition: source, history, scope and resources checked.')
