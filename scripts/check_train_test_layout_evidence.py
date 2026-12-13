"""Bind the current training/test layout while preserving its previous guide and classifier observations."""
from hashlib import sha256
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1]
PARENT='docs/assessments/high-ai-classifier-prediction-materials-2026-12-13.json'
PARENT_SHA='5fdfcc7d8ee2f4bccc4f433dc5fda973df25ee5b4d27024ce34d144831fb5f04'
CURRENT='docs/assessments/high-ai-train-test-layout-materials-2026-12-13.json'
PAGE='ai/high/train-test-generalization.html'
OWN={PAGE,'ai/high/index.html','assets/css/subject-learning.css','assets/js/subject-progress.js'}
STATES={'unseen','revealed','tuned-seven','restored','edge-fourteen'}
def read_current():return json.loads((ROOT/CURRENT).read_text())
def check_layout(base,expected,data,bind_bytes=True):
    assert sha256((ROOT/PARENT).read_bytes()).hexdigest()==PARENT_SHA
    assert data['parent_review']==dict(path=Path(PARENT).name,sha256=PARENT_SHA)
    assert data['scope']=='readable-train-test-plot' and data['errors']==[]
    assert set(data['loaded_sha256'])==OWN and set(data['changed_prior_materials'])=={PAGE}
    expected=dict(expected);pair=data['changed_prior_materials'][PAGE]
    assert expected[PAGE]==pair['prior_sha256']!=pair['current_sha256']==data['loaded_sha256'][PAGE]
    expected[PAGE]=pair['current_sha256']
    for name,digest in data['loaded_sha256'].items():assert expected.setdefault(name,digest)==digest,name
    assert len(expected)==14
    if bind_bytes:
        for name,digest in expected.items():assert sha256((ROOT/name).read_bytes()).hexdigest()==digest,name
    assert data['given_samples']==dict(training=[[1,'A'],[2,'A'],[5,'A'],[7,'A'],[9,'B'],[10,'B'],[12,'B'],[14,'B']],testing=[[3,'A'],[8,'A'],[7,'B'],[11,'B']])
    assert data['guide_goal_statuses_unchanged']==base['guide_goal_statuses_unchanged']==['partial','partial','partial','unmapped']
    assert data['boundaries']==dict(national_curriculum_denominator=None,attainment_percentage=None,real_training_observed=False,new_real_holdout_evaluation=False,guide_status_upgraded=False,local_completion_behaviour_changed=False)
    flows=data['flows'];assert len(flows)==2 and {f['width'] for f in flows}=={320,1280}
    for flow in flows:
        assert flow['before']==flow['after']==data['observed_revision'] and flow['deviceScaleFactor']==2 and flow['normalNative'] and not flow['faultInjection']
        assert {i['path']:i['sha256'] for i in flow['loaded']}==data['loaded_sha256']
        g=flow['observed']['geometry'];assert g['viewport']==g['rootScroll']==flow['width'] and g['axisNameGap']>=6
        assert len(g['texts'])>20 and {'训练','测试','特征分值','阈值 14'}<=set(t['value'] for t in g['texts'])
        for t in g['texts']:assert t['height']>=10 and t['left']>=-.5 and t['right']<=g['width']+.5 and t['top']>=-.5 and t['bottom']<=g['height']+.5
        states={s['label']:s for s in flow['observed']['states']};assert set(states)==STATES
        a=states['unseen'];assert (a['threshold'],a['train'],a['testAccuracy'])==('8','正确 8 / 8','尚未查看') and a['stored'] is None and a['testNumbers']==['?']*4 and not a['warningVisible']
        for label,threshold,train,test,warn in [('revealed','8','正确 8 / 8','正确 2 / 4',False),('tuned-seven','7','正确 7 / 8','正确 3 / 4',True),('restored','8','正确 8 / 8','正确 2 / 4',True),('edge-fourteen','14','正确 5 / 8','正确 2 / 4',True)]:
            s=states[label];assert (s['threshold'],s['train'],s['test'],s['warningVisible'])==(threshold,train,test,warn)
            assert s['testNumbers']==['3','8','7','11'] and len(s['trainItems'])==8 and len(s['testItems'])==4
            assert json.loads(s['stored'])=={'train-test-generalization':True}
            if warn:assert '不再是独立' in s['warning']
    images=data['image_reviews'];assert len(images)==10 and {(i['width'],i['state']) for i in images}=={(w,s) for w in [320,1280] for s in STATES}
    assert all(i['actually_viewed'] is True and len(i['sha256'])==64 and i['review'].strip() for i in images)
    v=data['validation'];assert (v['total_related'],v['normal_public_cases'],v['site_files'])==(10,4,738)
    for key,count in [('layout_browser',4),('legacy_browser',6)]:assert tuple(v[key][k] for k in ['expected','unexpected','skipped','flaky'])==(count,0,0,0)
    normal=v['package_normal'];assert normal['before']==normal['after']==dict(schema_version=1,revision=data['observed_revision'],site_files_modified=False)
    assert tuple(normal['stats'][k] for k in ['expected','unexpected','skipped','flaky'])==(4,0,0,0)
    native=v['packaged_native'];assert native['observed_revision']==data['observed_revision'] and native['errors']==native['images']==[] and len(native['flows'])==2
    for f in native['flows']:assert f['before']==f['after']==data['observed_revision'] and f['normalNative'] and not f['faultInjection'] and {i['path']:i['sha256'] for i in f['loaded']}==data['loaded_sha256']
    return expected

def baseline():
    from check_classifier_prediction_evidence import check_update,read_update,PARENT as GUIDE
    base=read_update();expected=check_update(json.loads((ROOT/GUIDE).read_text()),base,bind_bytes=False)
    return base,expected

def check_train_test_update(base,expected):return check_layout(base,expected,read_current())
if __name__=='__main__':
    base,expected=baseline();check_train_test_update(base,expected)
    print('Training/test layout: fourteen current bytes, ten viewed images, bounded readable labels and persistent viewed-data warning; guide statuses unchanged.')
