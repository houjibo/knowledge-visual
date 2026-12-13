"""Keep high-stage guide goals, finite material and attainment claims separate."""
from hashlib import sha256
from pathlib import Path
import json

ROOT=Path(__file__).resolve().parents[1]
SOURCE='docs/assessments/high-ai-guide-source-2026-12-13.json'
# Changed teaching bytes require a new reviewed update and an explicit current route.
CURRENT_REVIEW='docs/assessments/high-ai-guide-materials-2026-12-13.json'
DIMENSIONS=['cognition','skills','thinking','values']
DIRECT={'ai/high/classifier-lab.html','ai/high/train-test-generalization.html','ai/high/threshold-errors.html'}
SUPPORT='computer/high/genai-responsible-use.html'
PAGES=dict(classifier='ai/high/classifier-lab.html',testing='ai/high/train-test-generalization.html',errors='ai/high/threshold-errors.html',genai=SUPPORT)
FILES=DIRECT|{SUPPORT,'ai/high/index.html','computer/high/index.html','assets/css/subject-learning.css','assets/js/subject-progress.js','ai/high/assets/threshold-errors-model.js','ai/high/assets/threshold-errors.js','computer/high/assets/genai-responsible-use-model.js','computer/high/assets/genai-responsible-use.js'}


def read(path): return json.loads((ROOT/path).read_text())


def check_source(data):
    assert data['kind']=='AI25-high-guide-goal-index' and data['edition']==2025
    parent=ROOT/'docs/assessments'/data['parent']['path']
    assert sha256(parent.read_bytes()).hexdigest()==data['parent']['sha256']
    prior=json.loads(parent.read_text())['paragraphs']['high']
    assert [g['dimension'] for g in data['goals']]==DIMENSIONS
    assert [{k:g[k] for k in ['id','dimension','summary','paragraph_sha256']} for g in data['goals']]==prior
    assert all(g['material_status'] is None for g in data['goals'])
    assert sha256(''.join(g['paragraph_sha256'] for g in data['goals']).encode()).hexdigest()=='c3e00efbffba4bc5eeb1d80331fd7b611c454f6f0b34c8ca610c885676b6ef68'
    assert set(data['publications'])=={'society','education-bureau','release'}
    assert all(p['body_obtained'] and len(p['sha256'])==64 and p['bytes']>8000 for p in data['publications'].values())
    assert data['publications']['release']['two_guides_announced'] is True
    assert data['candidate_pages']==dict(direct=sorted(DIRECT,key=lambda p:['classifier-lab','train-test-generalization','threshold-errors'].index(Path(p).stem)),same_stage_support=[SUPPORT])
    assert data['boundaries']==dict(national_curriculum_denominator=None,attainment_percentage=None,source_index_assigns_material_credit=False,real_training_inferred_from_manual_threshold=False,fixed_script_equals_real_generation=False,real_learner_attainment=False)


def check_material(data,source,bind_bytes=True):
    check_source(source)
    assert data['scope']=='AI25-four-high-stage-goals-finite-materials' and data['errors']==[]
    assert data['source']==dict(path=Path(SOURCE).name,sha256=sha256((ROOT/SOURCE).read_bytes()).hexdigest())
    assert data['runtime_changed_by_this_slice']==[] and set(data['loaded_sha256'])==FILES
    if bind_bytes:
        for name,digest in data['loaded_sha256'].items(): assert sha256((ROOT/name).read_bytes()).hexdigest()==digest,name
    rows=data['goals']; assert len(rows)==4
    assert [r['status'] for r in rows]==['partial','partial','partial','unmapped']
    for row,goal in zip(rows,source['goals']):
        assert (row['id'],row['dimension'],row['source_paragraph_sha256'])==(goal['id'],goal['dimension'],goal['paragraph_sha256'])
        assert set(row['direct'])<=DIRECT and set(row['same_stage_support'])<={SUPPORT}
        assert row['provided'].strip() and row['open'].strip()
    assert rows[0]['direct']==[] and rows[0]['same_stage_support']==[SUPPORT]
    assert set(rows[1]['direct'])==set(rows[2]['direct'])==DIRECT
    assert rows[3]['direct']==rows[3]['same_stage_support']==[]
    assert data['boundaries']==dict(national_curriculum_denominator=None,attainment_percentage=None,real_training_observed=False,real_generation_observed=False,real_learner_attainment=False,fourth_direct_ai_topic_created=False,complex_ethics_credited_from_privacy_classification=False)
    flows=data['flows']; assert len(flows)==8 and {(f['width'],f['kind']) for f in flows}=={(w,k) for w in [320,1280] for k in ['classifier','testing','errors','genai']}
    loaded={}
    for flow in flows:
        assert flow['before']==flow['after']==data['observed_public_revision'] and flow['normalNative'] and not flow['faultInjection']
        assert flow['file']==PAGES[flow['kind']]
        for item in flow['loaded']: assert loaded.setdefault(item['path'],item['sha256'])==item['sha256']
        assert flow['observed']['geometry']==dict(viewport=flow['width'],rootScroll=flow['width'])
        states={s['label']:s for s in flow['observed']['states']}
        if flow['kind']=='classifier':
            assert states['single-click-complete']['accuracy']=='100%' and states['single-click-complete']['samples']==8
            assert '本机已记录' in states['single-click-complete']['progress'] and states['threshold-18']['accuracy']=='50%'
        elif flow['kind']=='testing':
            assert states['unseen']['test']=='尚未查看'
            assert states['revealed']['test']=='正确 2 / 4' and states['test-used-for-tuning']['test']=='正确 3 / 4'
            assert '不再是独立' in states['test-used-for-tuning']['text']
        elif flow['kind']=='errors':
            assert '预测未全对' in states['first-wrong']['text']
            assert (states['finite-comparison-complete']['precision'],states['finite-comparison-complete']['recall'])==('55.6%','83.3%')
        else:
            assert '请重新分类' in states['input-wrong']['text'] and '本地固定脚本' in states['input-wrong']['boundary']
            assert states['fictional-reference-rejected']['sources']==states['fictional-reference-rejected']['outputs']==2
            assert '不能直接采用' in states['fictional-reference-rejected']['text'] and states['local-script-complete']['steps']==3
    assert loaded==data['loaded_sha256']
    images=data['image_reviews']; assert len(images)==24 and len({(i['width'],i['kind'],i['state']) for i in images})==24
    assert all(i['actually_viewed'] is True and len(i['sha256'])==64 and i['review'].strip() for i in images)
    validation=data['validation']; assert validation['site_files']==736
    for key in ['candidate_normal','package_normal']:
        assert validation[key]['observed_revision']==data['candidate_revision']
        assert tuple(validation[key]['stats'][k] for k in ['expected','unexpected','skipped','flaky'])==(8,0,0,0)
    assert validation['package_normal']['manifest']==dict(schema_version=1,revision=data['candidate_revision'],site_files_modified=False)
    native=validation['packaged_native']; assert native['observed_revision']==data['candidate_revision'] and native['errors']==native['images']==[] and len(native['flows'])==8
    for f in native['flows']:
        assert f['before']==f['after']==data['candidate_revision'] and f['normalNative'] and not f['faultInjection']
        assert all(data['loaded_sha256'][i['path']]==i['sha256'] for i in f['loaded'])


def check_high_ai_guide():
    # Keep the dated M35 actions intact; M36 explicitly binds all current teaching bytes.
    base=read(CURRENT_REVIEW)
    check_material(base,read(SOURCE),bind_bytes=False)
    from check_classifier_prediction_evidence import check_prediction_update
    check_prediction_update(base)

if __name__=='__main__':
    check_high_ai_guide()
    print('High AI guide: four separate goals, three finite partial/one unmapped; ordinary observations and actual systems remain distinct.')
