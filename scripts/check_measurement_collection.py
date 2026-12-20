"""Check source, historical page, and bounded evidence for the collection task."""
import hashlib
import json
import struct
from pathlib import Path
from check_physics_measurement_evidence import lesson_resources
from check_high_ai_resource import previous_page as before_ai_resource
from check_measurement_catalog_history import previous_catalog, previous_count

ROOT=Path(__file__).resolve().parents[1]
REVIEW='docs/assessments/high-measurement-collection-2026-12-20.json'
SOURCE='docs/assessments/high-information-technology-hs25-2026-11-15.md'
WALK='docs/plans/curriculum-crosswalks/high-information-technology-hs25.json'
PRIOR='computer/high/data-workbench.html'
PAGE='computer/high/measurement-collection.html'
LINK='      <p><a href="measurement-collection.html">开展测量数据采集与报告</a></p>\n'.encode()


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def read(path):
    return json.loads((ROOT/path).read_text())


def check(review=None):
    r=read(REVIEW) if review is None else review
    walk=read(WALK)
    assert r['source']=={'review':SOURCE,'review_sha256':digest((ROOT/SOURCE).read_bytes()),
                         'url':walk['source_url'],'pdf_sha256':walk['source_sha256'],
                         'printed_page':12,'requirement':'1.2','government_attachment_verified':False}
    prior=before_ai_resource((ROOT/PRIOR).read_bytes())
    assert prior.count(LINK)==1
    assert r['prior']=={'page':PRIOR,'without_link_sha256':digest(prior.replace(LINK,b''))}
    assert r['resources']=={p:digest((ROOT/p).read_bytes()) for p in sorted(lesson_resources(ROOT,PAGE))}
    navigation=['computer/high/data-workbench.html','computer/high/index.html','index.html','assets/topic-catalog.js']
    assert r['navigation']=={p:digest(prior if p==PRIOR else (ROOT/p).read_bytes()) for p in navigation}
    assert r['prior_catalog_sha256']==digest(previous_catalog((ROOT/'assets/topic-catalog.js').read_bytes()))
    assert r['prior_home_sha256']==digest(previous_count('index.html',(ROOT/'index.html').read_bytes()))
    counts=read('docs/assessments/measurement-count-rebinding-2026-12-20.json')
    assert counts['kind']=='count-only-browser-assertion-rebinding' and len(counts['files'])==35
    for path,hashes in counts['files'].items():
        raw=(ROOT/path).read_bytes()
        assert hashes=={'current_sha256':digest(raw),'previous_sha256':digest(previous_count(path,raw))},path
    assert r['scope']=={'observed_source_verified':False,'real_collection_verified':False,
                        'student_attainment':False,'status':'partial','records_persisted':False}
    assert r['verification']=={'browser_passed':10,'browser_spec':'tests/browser/high-measurement-collection.spec.js'}
    item=next(i for i in walk['requirements'] if i['id']=='HS25-IT-BAS-M1-02')
    assert item['status']=='partial' and all(p in item['evidence'] for p in (PAGE,r['verification']['browser_spec']))
    assert walk['measurement_collection_review']==REVIEW
    for width,image in zip([1280,320],r['images'],strict=True):
        path=f'docs/assessments/evidence/measurement-collection-{width}.png'
        raw=(ROOT/path).read_bytes()
        assert raw[:8]==bytes.fromhex('89504e470d0a1a0a')
        assert image=={'path':path,'sha256':digest(raw),'viewport_css_px':width,'actually_viewed':True,
                       'pixel_width':struct.unpack('>I',raw[16:20])[0]}
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and p['site_files_modified'] is False
        assert p['matching_public_resources']==len(r['resources']) and p['public_browser_passed']==4
        assert p['full_check']=='passed'
    return True


if __name__=='__main__':
    check()
    print('Measurement collection: source, prior page, scope and resources checked.')
