"""Check the bounded high-school AI model-building activity and its source."""
import hashlib
import json
import struct
from pathlib import Path
from check_classification_stump_history import previous_page
from check_physics_measurement_evidence import lesson_resources

ROOT=Path(__file__).resolve().parents[1]
PAGE='ai/high/classifier-lab.html'
REVIEW='docs/assessments/high-ai-classification-stump-2026-12-20.json'
SOURCE='docs/assessments/school-ai-guide-primary-materials-2026-12-12.json'
GUIDE_URL='https://jyj.pingliang.gov.cn/ztjj/plsjyxxh/art/2025/art_9fb21e7b148a4c3d9b7db60727caff5a.html'
PRIOR='30da5ed12fab0481c8f17859ca9d69aea382577fc1d9019aa68e08ab4189ea89'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def read(path):
    return json.loads((ROOT/path).read_text())


def check(review=None):
    r=read(REVIEW) if review is None else review
    assert r['id']=='AI25-HIGH-CLASSIFICATION-STUMP'
    s=r['source']
    assert (s['record'],s['record_sha256'],s['paragraph'],s['url'])==(SOURCE,digest((ROOT/SOURCE).read_bytes()),'AI25-HIGH-SKILLS',GUIDE_URL)
    assert read(SOURCE)['paragraphs']['high'][1]['id']==s['paragraph']
    assert s['retrieved_bytes']==27760 and s['retrieved_sha256']=='ff6e2d7482586d0c403b2fa3350d82763c95c9260c48887770c08eb4a60aa5d2'
    assert s['normalized_make_time_sha256']=='b1a7f5f66d2db944e113e989d7590a3b2da66b21692689b55c5eb4cccd96bddd'
    assert s['historical_page_sha256']=='883124f80005dbb4a47dc318155151347e836a691185a67312e48ed9c0032235'
    assert s['page_make_time_is_dynamic'] is True and s['national_curriculum_requirement'] is False
    assert r['references']==['https://scikit-learn.org/stable/modules/tree.html','https://scikit-learn.org/stable/modules/cross_validation']
    assert r['prior_page_sha256']==digest(previous_page((ROOT/PAGE).read_bytes()))==PRIOR
    assert r['scope']=={'skills':'partial','train_validation_test_separate':True,'independent_agent_verified':False,
                        'real_data':False,'student_attainment':False,'national_coverage':False}
    assert r['activity']=={'training_rows':8,'validation_rows':4,'test_rows':4,
      'magnetic':{'threshold':5,'training_correct':8,'validation_correct':3,'test_correct':3},
      'brightness':{'threshold':2.5,'training_correct':5,'validation_correct':2,'test_correct':2},
      'selected':'magnetic','progress_awarded':False}
    assert r['verification']=={'browser_spec':'tests/browser/high-ai-classification-stump.spec.js','focused_browser_passed':6}
    assert r['resources']=={p:digest((ROOT/p).read_bytes()) for p in sorted(lesson_resources(ROOT,PAGE))}
    for width,image in zip([1280,320],r['images'],strict=True):
        path=f'docs/assessments/evidence/ai-stump-{width}.png'
        raw=(ROOT/path).read_bytes()
        assert raw[:8]==bytes.fromhex('89504e470d0a1a0a')
        assert image=={'path':path,'sha256':digest(raw),'viewport_css_px':width,'actually_viewed':True,
                       'pixel_width':struct.unpack('>I',raw[16:20])[0]}
    assert r['local_check']=={'command':'npm run check','exit':0,'browser_passed':4565,'configuration_skipped':15,
      'development_pages':430,'release_pages':430,'openspec_strict_items':464}
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and p['site_files_modified'] is False
        assert p['matching_public_resources']==len(r['resources']) and p['public_browser_passed']==4
        assert p['full_check']=='passed'
    return True


if __name__=='__main__':
    check()
    print('High-school AI classification: source, historical page, scope and resources checked.')
