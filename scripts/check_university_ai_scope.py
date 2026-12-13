"""Separate the formal AI reference organization from one page's finite material evidence."""
from pathlib import Path
from hashlib import sha256
import json,re

ROOT=Path(__file__).resolve().parents[1]
SOURCE='docs/assessments/university-ai-cs2023-source-2026-12-13.json'
MATERIAL='docs/assessments/university-ai-neuron-materials-2026-12-13.json'
SOURCE_SHA='35edc276a2c7250de5e65b1a68c28b1224f233579b75c269e7c7ce8e82233d54'
STRUCTURE_SHA='438f129119332a7e46e55f890e4bbfcf348fac8f44bb985e8a3f12cce6ee3c45'
RESOURCES={'ai/uni/index.html':'dc82a81a0efa64b88c9f86a10b4658acf07fa0532710dc9edd1a2e9c50fc19a3',
 'ai/uni/neuron-forward-pass.html':'244ca505a1a0dc6dfcda9ecb80a20fd00d0c723fdba1b28bc363bc0244a68778',
 'assets/css/subject-learning.css':'8274e77992fa19caf8750d9402e2af30f90f7f87da3ea8fd71372e149e926781',
 'assets/js/subject-progress.js':'47c513e8288190a4058eb4155118b0de438dae8fd5c45a207b2b04c47a620307'}
SHOWN={'initial','calculated','edited','negative','positive','reset','reload-history','directory'}

def read(name):return json.loads((ROOT/name).read_text())
def stats(d,n):assert tuple(d[k]for k in ['expected','unexpected','skipped','flaky'])==(n,0,0,0)

def check_source(data=None):
    d=read(SOURCE)if data is None else data
    assert d['reference_id']=='UNI-CS/CS2023/AI' and d['review_date']=='2026-12-13'
    f=d['formal_report'];assert f==dict(url='https://csed.acm.org/wp-content/uploads/2024/04/3.1-Body-of-Knowledge-1.pdf',http_status=200,bytes=3801591,pages=332,sha256='6b71955295429acd6374dcad6f19db163ca717df2ebe564c2e1b34d41cb607cb',fresh_download=True,formal_report_edition='January 2024; CS2023',same_as_prior_formal_body=True)
    web=d['web_scope'];assert web['area_url']=='https://csed.acm.org/artificial-intelligence/'
    assert web['area_page_lists_drafts']==['Gamma August 2023','Beta March 2023','Alpha July 25 2022'] and web['draft_is_selected_source'] is False
    assert web['formal_entry_web_read']=='verification challenge; formal attachment identity checked by fresh bytes and prior formal report record'
    images=d['viewed_pages'];assert [i['pdf_page']for i in images]==[1,3,4,5,9,10,11,12,13]
    assert all(i['printed_page']==i['pdf_page'] and i['actually_viewed'] is True and re.fullmatch('[0-9a-f]{64}',i['sha256'])for i in images)
    assert d['reading_scope']==dict(full_ai_area_read=False,ai_preamble_and_range_table=True,machine_learning_pages=[9,10,11,12,13],machine_learning_complete_top_level_index=True,complete_children_indexed_for_topics=list(range(1,10)),other_topic_children_indexed=False,other_ai_units_material_audited=False)
    assert len(d['knowledge_units'])==12 and all(u['source_table_page']==5 and u['coverage_status'] is None for u in d['knowledge_units'])
    assert d['core_hours']==dict(cs_core_own=12,ka_core=18,shared_counted_under_AL=3,shared_counted_under_MSF=1,ml_cs_core=4,ml_ka_core=6,hours_are_coverage_denominator=False)
    ml=d['machine_learning'];assert ml['source_code']=='AI-ML' and ml['outcomes_are_illustrative'] is True
    ts=ml['topics'];assert [t['number']for t in ts]==list(range(1,36))
    assert [t['tier']for t in ts]==['CS Core']*9+['KA Core']*7+['Non-core']*19
    for t in ts:
        assert t['source_id']=='CS2023/AI/AI-ML/topic/'+str(t['number']) and t['coverage_status'] is None
        if t['number']<=9:assert t['children'] and all(c['coverage_status'] is None for c in t['children'])
        else:assert t['children'] is None
    outcomes=ml['illustrative_outcomes'];assert [o['number']for o in outcomes]==list(range(1,18))
    assert all(o['source_id']=='CS2023/AI/AI-ML/outcome/'+str(o['number']) and o['coverage_status'] is None and o['source_skill_level'] is None and o['pdf_page']==(12 if o['number']<=8 else 13)for o in outcomes)
    # A dated source record is immutable; this pins meanings, parent paths and cross-page continuations together.
    structure={k:d[k]for k in ['knowledge_units','machine_learning']}
    assert sha256(json.dumps(structure,ensure_ascii=False,sort_keys=True).encode()).hexdigest()==STRUCTURE_SHA
    assert d['boundaries']==dict(national_curriculum_denominator=None,coverage_percentage=None,source_reading_is_material_credit=False,topic_child_and_outcome_counts_can_be_added=False,cross_navigation_creates_duplicate_source_unit=False)

def check_flows(items,revision):
    assert len(items)==2 and {f['width']for f in items}=={320,1280}
    labels=['initial','calculated','repeated','edited','negative','positive','zero','reset','reload-history']
    for f in items:
        assert f['before']==f['after']==revision and f['normalNative'] is True and f['faultInjection'] is False
        assert {i['path']:i['sha256']for i in f['loaded']}==RESOURCES
        assert [s['label']for s in f['states']]==labels;s={i['label']:i for i in f['states']}
        for name,z,a in [('calculated','0.80','0.6900'),('repeated','0.80','0.6900'),('negative','-6.00','0.0025'),('positive','6.00','0.9975'),('zero','0.00','0.5000')]:
            assert s[name]['z']==z and s[name]['activation']==a and '计算完成' in s[name]['feedback']
        for name in ['initial','edited','reset','reload-history']:assert s[name]['z']==s[name]['activation']=='—'
        assert s['initial']['stored'] is None and s['edited']['parameters']['weight-w1']=='0.9'
        assert s['reset']['parameters']==s['reload-history']['parameters']==s['initial']['parameters']=={'input-x1':'1','weight-w1':'0.8','input-x2':'0.5','weight-w2':'-0.4','bias-b':'0.2'}
        saved=s['calculated']['stored'];assert json.loads(saved)=={'neuron-forward-pass':True}
        assert all(i['stored']==saved and '已记录' in i['progress'] for i in f['states'][1:])
        assert '参数已改变' in s['edited']['feedback'] and '参数已恢复' in s['reset']['feedback']
        assert '0.8 × 1.0' in s['calculated']['formula'] and '-0.4 × 0.5' in s['calculated']['formula']
        for i in f['states']:
            g=i['geometry'];assert g['root']==g['viewport']==f['width'] and all(b['height']>=44 for b in g['buttons'])
            assert g['svgWidth']<500 and 0<g['svgTextMinCssPx']<12
        assert abs(s['initial']['geometry']['svgTextMinCssPx']-(5.472 if f['width']==320 else 11.521125))<1e-5
        directory=f['directory'];assert directory['stored']==saved and '1/1' in directory['summary'] and '已完成' in directory['card']

def check_material(data=None,bind_bytes=True):
    d=read(MATERIAL)if data is None else data;check_source()
    assert sha256((ROOT/SOURCE).read_bytes()).hexdigest()==SOURCE_SHA
    assert d['source']==dict(path=SOURCE,sha256=SOURCE_SHA)
    assert d['scope']=='only ai/uni/neuron-forward-pass.html and its directory; unmapped does not assert absence elsewhere'
    assert d['loaded_sha256']==RESOURCES and d['errors']==[]
    if bind_bytes:
        for name,digest in RESOURCES.items():assert sha256((ROOT/name).read_bytes()).hexdigest()==digest,name
    source=read(SOURCE)['machine_learning'];m=d['content_mapping']
    assert [i['source_id']for i in m]==[i['source_id']for i in source['topics'][:9]]
    assert [i['status']for i in m]==['unmapped']*7+['partial','unmapped']
    for i in m:
        assert i['remaining_gap'].strip() and (i['direct_material']is None if i['status']=='unmapped' else bool(i['direct_material']))
    assert '训练' in m[7]['remaining_gap'] and '生成' in m[7]['remaining_gap']
    children=d['neural_subitems'];base=m[7]['source_id']
    assert [c['source_id']for c in children]==[base+'/a',base+'/b'] and [c['status']for c in children]==['partial','unmapped']
    assert '训练' in children[0]['remaining_gap'] and children[1]['direct_material'] is None and '生成' in children[1]['remaining_gap']
    outcomes=d['illustrative_outcomes'];assert [i['source_id']for i in outcomes]==[i['source_id']for i in source['illustrative_outcomes']]
    assert all(o['status']=='unmapped' and o['direct_material'] is None and o['remaining_gap'].strip()for o in outcomes)
    assert '训练' in outcomes[7]['remaining_gap'] and '表示' in outcomes[7]['remaining_gap']
    assert d['observed_contract']==dict(automatic_forward_calculation=True,parameters_manually_given=True,single_click_records_existing_topic=True,independent_answer_observed=False,training_process_observed=False,learned_representations_observed=False,real_dataset_observed=False,learner_attainment_inferred_from_storage=False)
    assert d['known_limitations']==dict(svg_text_small_desktop=True,svg_text_small_320=True,narrow_svg_min_font_css_px=5.472,root_no_overflow_proves_all_text_readable=False,readability_repair_implemented=False)
    check_flows(d['flows'],d['candidate_revision'])
    images=d['image_reviews'];assert len(images)==16 and {(i['width'],i['state'])for i in images}=={(w,s)for w in [320,1280]for s in SHOWN}
    assert all(i['actually_viewed'] is True and i['review'].strip() and re.fullmatch('[0-9a-f]{64}',i['sha256'])for i in images)
    v=d['validation'];stats(v['local_normal_stats'],8);normal=v['package_normal'];stats(normal['stats'],8)
    assert normal['before']==normal['after']==dict(schema_version=1,revision=d['candidate_revision'],site_files_modified=False)
    native=v['packaged_native'];assert native['environment']=='packaged-file-and-subpath' and native['observed_revision']==d['candidate_revision'] and native['images']==native['errors']==[]
    check_flows(native['flows'],d['candidate_revision']);assert {(f['width'],f['entry'])for f in native['flows']}=={(1280,'file'),(320,'HTTP subpath')}
    assert v['site_files']==743 and v['default_full_executed_this_slice'] is False
    assert d['boundaries']==dict(national_curriculum_denominator=None,coverage_percentage=None,real_learner_attainment=False,whole_ai_area_mapped=False,other_stages_or_computer_material_audited=False,new_runtime_behavior=False)

def check_current_university_ai_scope():
    check_material(bind_bytes=False)
    from check_neuron_diagram_evidence import check_current_neuron_diagram
    check_current_neuron_diagram()

if __name__=='__main__':
    check_current_university_ai_scope()
    print('University AI: formal12-unit scope and35ML headers/17illustrative outcomes; one-page partial forward mechanism, no training or attainment credit, narrow text limitation retained.')
