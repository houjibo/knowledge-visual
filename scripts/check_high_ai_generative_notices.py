"""Check the bounded high-school generative-notice evidence and source scope."""
import hashlib
import json
import struct
from pathlib import Path

from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from check_high_ai_judgment_evidence import check_judgment
from check_generative_catalog_history import previous_catalog, ENTRY, AI_COUNT_TESTS, before_ai_count

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'ai/high/generative-public-notices.html'
REVIEW = 'docs/assessments/high-ai-generative-public-notices-2026-12-15.json'
PRIOR = 'docs/assessments/high-ai-judgment-tradeoffs-2026-12-15.json'
GUIDE = 'docs/assessments/school-ai-guide-primary-materials-2026-12-12.json'
SOURCES = {
    'guide': ('https://jyj.pingliang.gov.cn/ztjj/plsjyxxh/art/2025/art_9fb21e7b148a4c3d9b7db60727caff5a.html', 27760, '883124f80005dbb4a47dc318155151347e836a691185a67312e48ed9c0032235'),
    'definition': ('https://csrc.nist.gov/glossary/term/generative_artificial_intelligence', 46955, 'c2d7c73e4b8a488822f2d0e044c12e6b8d138ae7bf05b01afa901806ab4b49a9'),
    'strategy': ('https://app.www.gov.cn/govdata/gov/201707/20/408540/article.html', 64231, '8bddb6127daa0c75ad38b3b4b2809f5ce65d25c9d1fd4803ddf59cf78c92ba98'),
}


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def read(path):
    return json.loads(local_file(ROOT, path).read_text(encoding='utf-8'))


def check_notices(review=None):
    r = read(REVIEW) if review is None else review
    assert r['id'] == 'AI25-HIGH-GENERATIVE-PUBLIC-NOTICES'
    assert set(r['sources']) == set(SOURCES)
    for key, (url, size, sha) in SOURCES.items():
        assert r['sources'][key] == {'url':url,'http_status':200,'bytes':size,'sha256':sha}
    assert (r['guide_record'],r['guide_sha256']) == (GUIDE,digest(GUIDE))
    assert (r['prior_record'],r['prior_sha256']) == (PRIOR,digest(PRIOR))
    prior = read(PRIOR)
    check_judgment(prior)
    assert prior['dimensions'][0]['id'] == 'AI25-HIGH-COGNITION'
    assert prior['dimensions'][0]['status'] == 'unmapped'
    assert r['mapping'] == {
        'paragraph':'AI25-HIGH-COGNITION','status':'partial','direct_page':PAGE,
        'covered':['generative-characteristics','social-impact','public-service-context'],
        'remaining':['other-strategy-contexts','real-system-evaluation','learner-attainment'],
    }
    assert r['activity'] == {
        'fictional':True,'live_model':False,'publishes':False,
        'source':['8路','6月12日9时至12时','东门站','北门站暂停','绕行未公告'],
        'unsupported':['全天','西门站','新增直达市图书馆'],
        'answers':['generates-text','unsupported-details','grounded-review','missed-stop'],
        'viewed_inputs':2,'progress_slug':'generative-public-notices',
    }
    catalog = local_file(ROOT,'assets/topic-catalog.js').read_bytes()
    assert r['catalog_entry'] == ENTRY
    assert hashlib.sha256(previous_catalog(catalog)).hexdigest() == 'bc2fc178f5afc9befb8928c89c531d3c69f0ee3be18577011900d18e08db4c41'
    assert set(r['count_rebinding']) == AI_COUNT_TESTS | {'index.html'}
    for name, prior_sha in r['count_rebinding'].items():
        raw = local_file(ROOT,name).read_bytes()
        assert hashlib.sha256(before_ai_count(name,raw)).hexdigest() == prior_sha
    paths = lesson_resources(ROOT,PAGE)
    assert r['resources'] == {p:digest(p) for p in paths}
    assert r['browser_test'] == 'tests/browser/high-ai-generative-public-notices.spec.js'
    assert (r['local_browser_passed'],r['model_combinations']) == (8,16)
    assert [i['width'] for i in r['images']] == [1280,320]
    for image in r['images']:
        path = f"docs/assessments/evidence/generative-notices-{image['width']}.png"
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        header = local_file(ROOT,path).read_bytes()[:24]
        assert header[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I',header[16:20])[0] == image['pixel_width'] == {1280:960,320:296}[image['width']]
    assert r['national_denominator'] is None and r['student_attainment'] is None and r['real_deployment_verified'] is False
    assert r['full_check'] == {'command':'npm run check','exit':0,'browser_passed':4385,
        'configuration_skipped':15,'development_pages_loaded':426,'release_pages_loaded':426}
    assert r['publication'] == {
        'revision':'e3dc55fde518477df6a0814d2003db4774db4400','actions_run':'49491031252',
        'successful_jobs':7,'site_files_modified':False,'matching_public_resources':5,
        'normal_public_browser_passed':4,'verified_public_resources':143,
    }
    return True


if __name__ == '__main__':
    check_notices()
    print('High AI generative notices: sources, bounded mapping, activity and images checked.')
