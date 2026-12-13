"""Validate the dated classifier update while preserving its guide-level baseline."""
from hashlib import sha256
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1]
PARENT='docs/assessments/high-ai-guide-materials-2026-12-13.json'
PARENT_SHA='a943f5cb61ce1d141688543276ae2559805a092ad9498b0693f50acc0af6326b'
CURRENT_UPDATE='docs/assessments/high-ai-classifier-prediction-materials-2026-12-13.json'
PAGE='ai/high/classifier-lab.html'
NEW={'ai/high/assets/classifier-lab.js','ai/high/assets/classifier-prediction-model.js'}
OWN={PAGE,'ai/high/index.html','assets/css/subject-learning.css','assets/js/subject-progress.js'}|NEW
STATES={'automatic-only','unanswered','first-wrong','q1-correct','equality','greater','corrected-saved','edited-revoked','new-round-history','exploration-18'}
def read_update():return json.loads((ROOT/CURRENT_UPDATE).read_text())
def check_update(base,data,bind_bytes=True):
    assert sha256((ROOT/PARENT).read_bytes()).hexdigest()==PARENT_SHA
    assert data['parent_review']==dict(path=Path(PARENT).name,sha256=PARENT_SHA)
    assert data['scope']=='three-given-classifier-point-predictions' and data['errors']==[]
    assert set(data['loaded_sha256'])==OWN and set(data['changed_prior_materials'])=={PAGE}
    expected=dict(base['loaded_sha256']);pair=data['changed_prior_materials'][PAGE]
    assert expected[PAGE]==pair['prior_sha256']!=pair['current_sha256']==data['loaded_sha256'][PAGE]
    expected[PAGE]=pair['current_sha256']
    for name,digest in data['loaded_sha256'].items():assert expected.setdefault(name,digest)==digest,name
    assert len(expected)==14
    if bind_bytes:
        for name,digest in expected.items():assert sha256((ROOT/name).read_bytes()).hexdigest()==digest,name
    points=[('q1',4,5,10,9,'lt','A'),('q2',5,5,10,10,'eq','B'),('q3',8,5,12,13,'gt','B')]
    assert [tuple(p[k] for k in ['id','x','y','threshold','sum','relation','category']) for p in data['given_points']]==points
    model=data['model_validation'];assert (model['independent_integer_scenes'],model['independent_complete_answer_combinations'])==(1936,23232)
    assert model['exact_decimal_comparison'] and model['valid_decimal_wrong_answer_counts_as_first']
    assert model['model_test_sha256']==sha256((ROOT/'tests/classifier-prediction-model.test.js').read_bytes()).hexdigest()
    assert data['guide_goal_statuses_unchanged']==[g['status'] for g in base['goals']]==['partial','partial','partial','unmapped']
    assert data['boundaries']==dict(national_curriculum_denominator=None,attainment_percentage=None,real_training_observed=False,real_generation_observed=False,real_learner_attainment=False,new_real_holdout_evaluation=False,historical_completion_equals_this_round=False,automatic_evaluation_saves_practice=False,guide_status_upgraded=False)
    flows=data['flows'];assert len(flows)==2 and {f['width'] for f in flows}=={320,1280}
    for flow in flows:
        assert flow['before']==flow['after']==data['observed_revision'] and flow['normalNative'] and not flow['faultInjection']
        assert {i['path']:i['sha256'] for i in flow['loaded']}==data['loaded_sha256']
        observed=flow['observed'];assert observed['geometry']==dict(viewport=flow['width'],rootScroll=flow['width']) and observed['reloadNewRound']
        states={s['label']:s for s in observed['states']};assert set(states)==STATES
        assert states['automatic-only']['stored'] is None and states['automatic-only']['accuracy']=='100%'
        assert states['unanswered']['sum']==states['unanswered']['relation']==states['unanswered']['category']==''
        wrong=states['first-wrong'];assert wrong['sum']=='9.5' and wrong['correct']=='false' and '已完整作答 1/3' in wrong['first']
        corrected=states['q1-correct'];assert corrected['sum']=='9.0' and corrected['correct']=='true' and '正确 0/3' in corrected['first'] and '9.5' in corrected['firstAnswer'] and '不正确' in corrected['firstAnswer']
        assert (states['equality']['sum'],states['equality']['relation'],states['equality']['category'],states['equality']['correct'])==('10','eq','B','true')
        greater=states['greater'];assert (greater['sum'],greater['relation'],greater['category'],greater['correct'])==('13','gt','B','true')
        assert greater['stored'] is None and '正确 3/3' in greater['current'] and '正确 2/3' in greater['first'] and greater['exploreThreshold']=='10' and '阈值 12' in greater['given']
        saved=states['corrected-saved'];assert json.loads(saved['stored'])=={'classifier-lab':True} and '订正练习完成' in saved['save']
        edited=states['edited-revoked'];assert edited['finishDisabled'] and '正确 2/3' in edited['current'] and '历史' in edited['globalStatus'] and '9.5' in edited['firstAnswer']
        fresh=states['new-round-history'];assert fresh['sum']=='' and '正确 0/3' in fresh['current'] and '正确 0/3' in fresh['first'] and '历史' in fresh['globalStatus'] and json.loads(fresh['stored'])=={'classifier-lab':True}
        explored=states['exploration-18'];assert explored['exploreThreshold']=='18' and explored['accuracy']=='50%' and '阈值 10' in explored['given'] and explored['sum']==''
    images=data['image_reviews'];assert len(images)==20 and {(i['width'],i['state']) for i in images}=={(w,s) for w in [320,1280] for s in STATES}
    assert all(i['actually_viewed'] is True and len(i['sha256'])==64 and i['review'].strip() for i in images)
    validation=data['validation'];assert (validation['total_related'],validation['normal_public_cases'],validation['site_files'])==(22,14,738)
    for key,count in [('new_browser',20),('related_browser',2)]:assert tuple(validation[key][k] for k in ['expected','unexpected','skipped','flaky'])==(count,0,0,0)
    normal=validation['package_normal'];assert normal['before']==normal['after']==dict(schema_version=1,revision=data['observed_revision'],site_files_modified=False)
    assert tuple(normal['stats'][k] for k in ['expected','unexpected','skipped','flaky'])==(14,0,0,0)
    native=validation['packaged_native'];assert native['observed_revision']==data['observed_revision'] and native['errors']==native['images']==[] and len(native['flows'])==2
    assert {f['width'] for f in native['flows']}=={320,1280}
    for f in native['flows']:assert f['before']==f['after']==data['observed_revision'] and f['normalNative'] and not f['faultInjection'] and {i['path']:i['sha256'] for i in f['loaded']}==data['loaded_sha256']
    return expected

def check_prediction_update(base):
    # M36 remains a dated observation; M37 binds its one changed page explicitly.
    data=read_update();expected=check_update(base,data,bind_bytes=False)
    from check_train_test_layout_evidence import check_train_test_update
    return check_train_test_update(data,expected)
if __name__=='__main__':
    check_prediction_update(json.loads((ROOT/PARENT).read_text()))
    print('Classifier update: exact current bytes, twenty reviewed images and independent/corrected/history states retained; guide statuses unchanged.')
