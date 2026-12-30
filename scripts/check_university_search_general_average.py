"""Check the source, bounded general analysis and historical page binding."""
import hashlib
import json
import struct
from pathlib import Path

from check_search_general_average_history import PAGE,PREVIOUS,previous_page,restore_current_discovery_ui_bytes,restore_general_average_test_bytes
from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file

ROOT=Path(__file__).resolve().parents[1]
REVIEW='docs/assessments/university-search-general-average-2026-12-15.json'
TREE='openspec/changes/curriculum-source-gap-baseline/cs2023-al-complexity-source-tree.json'
MAP='docs/plans/curriculum-crosswalks/university-al-complexity-cs2023.json'
NEW={'computer/uni/assets/search-general-average-model.js','computer/uni/assets/search-general-average.js',
     'tests/search-general-average-model.test.js','tests/browser/university-search-general-average.spec.js'}


def digest(path):
    return hashlib.sha256(local_file(ROOT,path).read_bytes()).hexdigest()


def read(path):
    return json.loads(local_file(ROOT,path).read_text(encoding='utf-8'))


def check_general(review=None):
    r=read(REVIEW) if review is None else review
    assert r['id']=='CS2023-AL-COMPLEXITY-2-GENERAL-AVERAGE'
    assert (r['source_tree'],r['source_tree_sha256'])==(TREE,digest(TREE))
    tree=read(TREE)
    assert r['source_pdf_sha256']==tree['source_sha256']=='6b71955295429acd6374dcad6f19db163ca717df2ebe564c2e1b34d41cb607cb'
    assert r['source_pdf_page']==r['printed_page']==29 and r['source_visually_reviewed'] is True
    node=next(x for x in tree['topic_nodes'] if x['source_key']=='AL-Complexity:2')
    assert (r['source_key'],r['source_semantics'])==(node['source_key'],node['paraphrase'])
    assert hashlib.sha256(previous_page(local_file(ROOT,PAGE).read_bytes())).hexdigest()==r['previous_page_sha256']==PREVIOUS
    assert r['mapping']=={'status':'partial','formal_notations':'unmapped','real_workload':False,
        'space_cost':False,'student_attainment':False,'coverage_percentage':None}
    assert r['model']=={'size_min':1,'size_max':1000000,'success_quarters':[0,1,2,3,4],
        'success_distribution':'uniform-positions','missing_distribution':'uniform-gaps',
        'binary_midpoint':'lower','operation':'data-item-check','zero_mass_conditional':'undefined'}
    mapping=read(MAP)
    row=next(x for x in mapping['topic_audits'] if x['source_key']==node['source_key'])
    assert mapping['general_average_review']==row['supplemental_review']==REVIEW and row['status']=='partial'
    resources={}
    for path in sorted(lesson_resources(ROOT,PAGE)|NEW):
        raw=local_file(ROOT,path).read_bytes()
        if path==PAGE:
            raw=restore_current_discovery_ui_bytes(raw)
        elif path=='tests/browser/university-search-general-average.spec.js':
            raw=restore_general_average_test_bytes(raw)
        resources[path]=hashlib.sha256(raw).hexdigest()
    assert r['resources']==resources
    assert (r['tree_sizes'],r['mixtures_per_size'],r['large_recurrences'],r['local_browser_passed'])==(1024,5,6,6)
    for image in r['images']:
        path=f"docs/assessments/evidence/search-general-average-{image['width']}.png"
        assert image['path']==path and image['sha256']==digest(path) and image['actually_viewed'] is True
        header=local_file(ROOT,path).read_bytes()[:24]
        assert header[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>I',header[16:20])[0]==image['pixel_width']
    assert [i['width'] for i in r['images']]==[1280,320]
    assert r['full_check']=={'command':'npm run check','exit':0,'browser_passed':4431,
        'configuration_skipped':15,'development_pages_loaded':426,'release_pages_loaded':426}
    assert r['publication']=={'revision':'b5b516dd756ea927ab5faa0fc9812f6e6ee6ccc9',
        'actions_run':'49552027124','successful_jobs':7,'site_files_modified':False,
        'matching_public_runtime_resources':8,'normal_public_browser_passed':4,'verified_public_resources':143}
    return True


if __name__=='__main__':
    check_general()
    print('General search average: source, history, bounded analysis and visuals checked.')
