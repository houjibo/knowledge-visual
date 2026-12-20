"""Verify the bounded carbon structure comparison and its source evidence."""
import hashlib
import json
import struct
from pathlib import Path
from check_carbon_structure_history import previous_page
from check_physics_measurement_evidence import lesson_resources

ROOT=Path(__file__).resolve().parents[1]
PAGE='chemistry/middle/05-formula.html'
REVIEW='docs/assessments/middle-carbon-structure-2026-12-20.json'
SOURCE='docs/assessments/middle-chemistry-ce25-full-source-2026-12-15.json'
WALK='docs/plans/curriculum-crosswalks/middle-chemistry-composition-ce25.json'
PRIOR_SHA='a0a1d6e327ec820aa17f166d210b5ad939a89540be354dc192f4ceef7383183e'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def read(path):
    return json.loads((ROOT/path).read_text())


def check(review=None):
    r=read(REVIEW) if review is None else review
    assert r['item']=='CE25-CHEM-COMPOSITION-3-4' and r['status']=='partial'
    source=read(SOURCE)
    assert r['source']=={'path':SOURCE,'sha256':digest((ROOT/SOURCE).read_bytes()),
      'pdf_page':27,'printed_page':24,
      'attachment_sha256':'faac3762fd3ceab7e023728bf58b247a6ded7ea5e2b329823fdb0cafa2dfab9f',
      'national_issuer_file_identity_verified':False}
    assert source['attachment']['sha256']==r['source']['attachment_sha256']
    assert source['identity']['national_issuer_file_identity_verified'] is False
    assert r['prior_page_sha256']==digest(previous_page((ROOT/PAGE).read_bytes()))==PRIOR_SHA
    assert [x['url'] for x in r['corroboration']]==[
      'https://learn.crystallography.org.uk/learn-crystallography/history/',
      'https://www.enmu.edu/about/general-information/local-events-and-info/arts-and-culture/miles-mineral-museum/diamond-graphite',
      'https://www.usgs.gov/centers/national-minerals-information-center/graphite-statistics-and-information']
    assert r['scope']=={'structure_property_comparison':True,'history_one_example':True,
      'physical_experiment_verified':False,'independent_application_verified':False,
      'student_attainment':False,'full_curriculum_coverage':False}
    assert r['verification']=={'focused_browser_passed':6,'browser_spec':'tests/browser/middle-chemistry-carbon-structure.spec.js'}
    assert r['resources']=={p:digest((ROOT/p).read_bytes()) for p in sorted(lesson_resources(ROOT,PAGE))}
    for width,image in zip([1280,320],r['images'],strict=True):
        path=f'docs/assessments/evidence/carbon-structure-{width}.png'
        raw=(ROOT/path).read_bytes()
        assert raw[:8]==bytes.fromhex('89504e470d0a1a0a')
        assert image=={'path':path,'sha256':digest(raw),'viewport_css_px':width,
          'actually_viewed':True,'pixel_width':struct.unpack('>I',raw[16:20])[0]}
    walk=read(WALK)
    row=next(x for x in walk['requirements'] if x['source_locator']=='3.4')
    assert walk['carbon_structure_review']==REVIEW and row['status']=='partial' and row['evidence']==[PAGE]
    assert walk['summary']=={'verified':0,'partial':7,'missing':0,'unmapped':1,'not-applicable':0}
    assert walk['coverage_percentage'] is None and walk['attainment_claim'] is False
    academic=read('docs/plans/curriculum-crosswalks/middle-chemistry-composition-ce25-academic.json')
    assert next(x for x in academic['requirements'] if x['source_locator']=='3/academic/4')['status']=='unmapped'
    local=r['local_check']
    assert (local['command'],local['exit'],local['browser_passed'],local['configuration_skipped'])==('npm run check',0,4555,15)
    assert local['development_pages']==local['release_pages']==430
    assert local['initial_failure'] and local['recovery']
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and p['site_files_modified'] is False
        assert p['matching_public_resources']==len(r['resources']) and p['public_browser_passed']==4
        assert p['full_check']=='passed'
    return True


if __name__=='__main__':
    check()
    print('Carbon structure: source, previous page, scope and resources checked.')
