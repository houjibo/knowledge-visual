"""Check the bounded primary AI collection activity and source evidence."""
import hashlib
import json
import struct
import subprocess
from pathlib import Path
from check_physics_measurement_evidence import lesson_resources
from check_primary_collection_history import previous_catalog, previous_count
from check_generative_catalog_history import AI_COUNT_TESTS

ROOT=Path(__file__).resolve().parents[1]
REVIEW='docs/assessments/primary-ai-data-collection-2026-12-16.json'
GUIDE='docs/assessments/school-ai-guide-primary-materials-2026-12-12.json'
PAGE='ai/primary/data-collection.html'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def read(path):
    return json.loads((ROOT/path).read_text())


def check(review=None):
    r=read(REVIEW) if review is None else review
    guide=read(GUIDE)
    assert r['id']=='AI25-PRIMARY-DATA-COLLECTION'
    assert r['source']=={
        'url':guide['publications']['education-bureau']['url'],
        'retrieved_html_sha256':'ab84b759b16fde79a49aa23b0482acb9b3bfc44d21b28059c328e438f9125bc9',
        'bytes':27760,'paragraph_id':'AI25-PRIMARY-SKILLS',
        'paragraph_sha256':guide['paragraphs']['primary'][1]['paragraph_sha256']}
    assert r['source']['paragraph_sha256']=='9b27764dd95a70e35599ffeda5b84d8cc8c68094742238dc30ad4313126b77bf'
    assert r['scope']=={'partial':'primary skills data collection and labeling',
                         'real_observation_verified':False,'student_attainment':False,
                         'national_denominator':None,'uploads':False,'records_persisted':False}
    assert r['activity']=={'minimum_confirmed':4,'minimum_categories':2,'questions':3,
                           'record_states_checked':384,'answer_combinations':64,
                           'browser_local':10,'test':'tests/browser/primary-ai-data-collection.spec.js'}
    assert r['resources']=={p:digest((ROOT/p).read_bytes()) for p in sorted(lesson_resources(ROOT,PAGE))}
    assert digest(previous_catalog((ROOT/'assets/topic-catalog.js').read_bytes()))==r['prior_catalog_sha256']
    assert set(r['prior_count_hashes'])==AI_COUNT_TESTS|{'index.html'}
    for name,sha in r['prior_count_hashes'].items():
        assert digest(previous_count(name,(ROOT/name).read_bytes()))==sha,name
    assert [i['width'] for i in r['images']]==[1280,320]
    for image in r['images']:
        path=f"docs/assessments/evidence/collection-{image['width']}.png"
        raw=(ROOT/path).read_bytes()
        assert image['path']==path and image['sha256']==digest(raw) and image['actually_viewed'] is True
        assert raw[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>I',raw[16:20])[0]==image['width']
    if 'publication' in r:
        p=r['publication']
        assert p['revision']=='85d1a244f5c0ad4ae7e4c81a0e51bef7843d04c7'
        assert p['actions_run']==49726661537 and p['successful_jobs']==7 and p['site_files_modified'] is False
        assert p['verified_public_resources']==143 and p['matching_public_resources']==len(r['resources'])
        assert p['normal_public_browser_passed']==4 and p['local_smoke_pages']==429
        assert p['local_full_browser']=='interrupted; full matrix verified by Actions'
    return True


if __name__=='__main__':
    check()
    print('Primary AI collection: source, scope, history and resources checked.')
