"""Bind finite independent forward answers, retaining the dated calculator and AI source records."""
from hashlib import sha256
import json,re
from check_neuron_diagram_evidence import ROOT,SOURCE,SOURCE_SHA,MATERIAL as PRIOR,RESOURCES as OLD,read,stats,check_neuron_diagram_material

MATERIAL='docs/assessments/university-neuron-prediction-materials-2026-12-13.json'
READING='docs/assessments/university-neuron-prediction-sources-2026-12-13.json'
PRIOR_SHA='05c2a3c2b4952a57cefbf2e4d77cc5d64163760b9da79c564109f4623e5f7b91'
PAGE='ai/uni/neuron-forward-pass.html'
MODEL='ai/uni/assets/neuron-prediction-model.js'
RESOURCES={**OLD,PAGE:'0c9795241b10d62fafc7b61aa54a87a1eadd3a87405cb4a92b499cb4bf7206c0',MODEL:'f0ac564249b8d9735cc41ad76aa38b2d7472511877e0c3e0946921274cacd7e4'}
SHOWN={'initial','auto-assisted','invalid-no-first','wrong-first','corrected','cleared-first','two-correct','zero-before-finish','saved','edited-after-save','reload-history','directory'}
QUESTIONS=[dict(id='p1',tenths_x1_w1_x2_w2_b=[6,15,4,-10,2],change=dict(parameter='w2',to=-15),z_hundredths=70,relation='gt',effect='dec'),
           dict(id='p2',tenths_x1_w1_x2_w2_b=[2,-15,8,5,-4],change=dict(parameter='b',to=1),z_hundredths=-30,relation='lt',effect='inc'),
           dict(id='p3',tenths_x1_w1_x2_w2_b=[0,12,5,-8,4],change=dict(parameter='w1',to=17),z_hundredths=0,relation='eq',effect='same')]

def check_reading(d):
    assert d['review_date']=='2026-12-13' and d['national_curriculum_credit'] is None
    assert d['sources']==[
      dict(url='https://developers.google.com/machine-learning/crash-course/neural-networks/nodes-hidden-layers',read_scope='web-rendered text45-64; weighted inputs plus bias and manual parameter exploration',cached_html_available=False),
      dict(url='https://developers.google.com/machine-learning/crash-course/logistic-regression/sigmoid-function',read_scope='web-rendered text63-114; logistic function formula, monotonic range and zero value',cached_html_available=False)]
    assert d['scope']=='Given forward parameters and sigmoid comparisons only; output is not claimed to be a calibrated real-event probability; no training or curriculum credit.'

def counts(state):
    text=state['summary'];values=[]
    for key in ['当前核对正确','首答正确','未看演算且首答正确']:
        m=re.search(key+r'(\d+)/3',text);assert m,text;values.append(int(m[1]))
    m=re.search(r'首答已看演算(\d+)题',text);assert m,text;values.append(int(m[1]));return tuple(values)
def saved(raw):assert json.loads(raw)=={'neuron-forward-pass':True}
def geometry(s,width):
    g=s['geometry'];assert g['root']==g['viewport']==width and g['svgMinFont']>=12
    assert all(t['height']>=44 and t['left']>=0 and t['right']<=width for t in g['targets'])

def check_flows(items,revision):
    assert len(items)==2 and {f['width']for f in items}=={320,1280}
    labels=['initial','auto-assisted','invalid-no-first','wrong-first','corrected','repeat-one','cleared-first','returned-correct','two-correct','zero-before-finish','saved','edited-after-save','restored-after-edit','calculator-reset','reload-history']
    current=[0,0,0,0,1,1,0,1,2,3,3,2,3,3,0]
    first=[0]*8+[1,2,2,2,2,2,0];assisted=[0,0,0]+[1]*11+[0]
    for f in items:
        assert f['before']==f['after']==revision and f['normalNative'] is True and f['faultInjection'] is False
        assert {i['path']:i['sha256']for i in f['loaded']}==RESOURCES
        assert [s['label']for s in f['states']]==labels;s=dict(zip(labels,f['states']))
        for state,n,a,h in zip(f['states'],current,first,assisted):
            assert counts(state)==(n,a,a,h);assert state['finishDisabled']is(n<3);geometry(state,f['width'])
        for name in labels[:10]:assert s[name]['stored'] is None
        assert s['auto-assisted']['calculator']==dict(z='0.80',y='0.6900',graphZ='z=0.80',graphY='y=0.6900')
        assert '已看自动演算' in s['auto-assisted']['first'] and '还没有完整首答' in s['auto-assisted']['first']
        invalid=s['invalid-no-first'];assert invalid['z']=='1e0' and '尚未记首答' in invalid['feedback'] and '还没有完整首答' in invalid['first']
        original=s['wrong-first']['first'];assert 'z=0.6' in original and '提交前已看自动演算' in original and '加权和需订正' in s['wrong-first']['feedback']
        assert all(s[name]['first']==original for name in ['corrected','repeat-one','cleared-first','returned-correct'])
        assert s['corrected']['z']=='0.70' and s['cleared-first']['z']==s['cleared-first']['relation']==s['cleared-first']['effect']==''
        assert (s['two-correct']['z'],s['two-correct']['relation'],s['two-correct']['effect'])==('-0.30','lt','inc')
        zero=s['zero-before-finish'];assert (zero['z'],zero['relation'],zero['effect'])==('0.00','eq','same') and '输入x₁为0' in zero['feedback']
        done=s['saved'];saved(done['stored']);assert '本机主题标记已记录' in done['save'] and '答案和首答只留当前页面' in done['save']
        assert all(s[name]['stored']==done['stored']for name in labels[10:])
        assert s['edited-after-save']['z']=='0.01' and 'z=0.00' in s['edited-after-save']['first'] and '历史主题标记' in s['edited-after-save']['save']
        assert s['calculator-reset']['calculator']==dict(z='—',y='—',graphZ='z=—',graphY='y=—')
        reload=s['reload-history'];assert reload['z']==reload['relation']==reload['effect']=='' and '还没有完整首答' in reload['first'] and '历史主题标记' in reload['save']
        assert f['directory']['stored']==done['stored'] and '1/1' in f['directory']['summary'] and '已完成' in f['directory']['card']
        for c in f.get('cacheRevalidations',[]):assert c['status']==304 and c['prior_verified_status']==200 and c['reused_sha256']==RESOURCES[c['path']]

def check_current_neuron_prediction(data=None,bind_bytes=True):
    d=read(MATERIAL)if data is None else data
    assert sha256((ROOT/PRIOR).read_bytes()).hexdigest()==PRIOR_SHA;check_neuron_diagram_material(bind_bytes=False)
    assert d['prior_review']==dict(path=PRIOR,sha256=PRIOR_SHA) and d['source_scope']==dict(path=SOURCE,sha256=SOURCE_SHA)
    reading=read(READING);check_reading(reading);assert d['arithmetic_reading']==dict(path=READING,sha256=sha256((ROOT/READING).read_bytes()).hexdigest())
    assert d['scope']=='three given forward predictions with first/raw assistance and current corrections; no training or source-status upgrade'
    assert d['loaded_sha256']==RESOURCES and d['changed_prior_materials']=={PAGE:dict(prior_sha256=OLD[PAGE],current_sha256=RESOURCES[PAGE])}
    if bind_bytes:
        for name,digest in RESOURCES.items():assert sha256((ROOT/name).read_bytes()).hexdigest()==digest,name
    assert d['source_statuses_unchanged']==dict(content=['unmapped']*7+['partial','unmapped'],subitems=['partial','unmapped'],illustrative_outcomes=['unmapped']*17)
    assert d['question_contract']==QUESTIONS and d['errors']==[];check_flows(d['flows'],d['candidate_revision'])
    images=d['image_reviews'];assert len(images)==24 and {(i['width'],i['state'])for i in images}=={(w,s)for w in [320,1280]for s in SHOWN}
    assert all(i['actually_viewed'] is True and i['review'].strip() and i['review_method']=='direct inspection of this candidate image' and re.fullmatch('[0-9a-f]{64}',i['sha256'])for i in images)
    diag=d['storage_diagnostic'];r=diag['report'];assert r['purpose']=='local-storage-write-failure-diagnostic' and r['observed_revision']==d['candidate_revision'] and r['errors']==[]
    assert len(r['flows'])==2 and {f['width']for f in r['flows']}=={320,1280}
    for f in r['flows']:
        assert f['before']==f['after']==d['candidate_revision'] and f['normalNative'] is False and f['faultInjection'] is True
        assert {i['path']:i['sha256']for i in f['loaded']}==RESOURCES
        failed,retry=f['states'];assert failed['label']=='write-failed' and retry['label']=='retry-saved'
        assert counts(failed)==counts(retry)==(3,3,3,0) and failed['stored'] is None and '尚未保存' in failed['save'] and failed['finishDisabled'] is False
        saved(retry['stored']);assert '本机主题标记已记录' in retry['save'] and failed['first']==retry['first']
        for state in f['states']:geometry(state,f['width'])
    pics=diag['image_reviews'];assert len(pics)==4 and {(i['width'],i['state'])for i in pics}=={(w,s)for w in [320,1280]for s in ['write-failed','retry-saved']}
    assert all(i['actually_viewed'] is True and i['review'].strip() and len(i['sha256'])==64 for i in pics)
    assert d['finite_rules']==dict(full_signed_plain_decimal_required=True,incomplete_or_invalid_consumes_first=False,first_raw_and_assistance_immutable=True,clear_draft_clears_first=False,edited_answer_keeps_current_check_credit=False,automatic_calculation_writes_theme=False,all_three_current_correct_before_explicit_save=True,answers_and_first_persisted=False,historical_mark_is_current_credit=False,model_created_current_state_required=True,readiness_controls_wait_for_model=True)
    v=d['validation'];assert (v['independent_forward_configurations'],v['independent_answer_combinations'],v['site_files'])==(88209,3267,744);stats(v['related_stats'],28)
    results=v['new_browser_results'];assert len(results)==18 and all(i['status']=='passed'for i in results) and {i['project']for i in results}=={'desktop','mobile'}
    assert sum(i['title'].startswith('神经元预测正常操作')for i in results)==14 and sum(i['title'].startswith('神经元预测本地诊断')for i in results)==4
    normal=v['package_normal'];stats(normal['stats'],14);assert normal['before']==normal['after']==dict(schema_version=1,revision=d['candidate_revision'],site_files_modified=False)
    n=v['packaged_native'];assert n['environment']=='packaged-file-and-subpath' and n['observed_revision']==d['candidate_revision'] and n['images']==n['errors']==[]
    check_flows(n['flows'],d['candidate_revision']);assert {(f['width'],f['entry'])for f in n['flows']}=={(1280,'file'),(320,'HTTP subpath')}
    assert v['default_full_executed_this_slice'] is False
    assert d['boundaries']==dict(national_curriculum_denominator=None,coverage_percentage=None,training_implemented=False,learned_representations_implemented=False,real_dataset_used=False,real_learner_attainment=False,whole_ai_area_mapped=False)

if __name__=='__main__':
    check_current_neuron_prediction()
    print('Neuron prediction: three distinct checked answers, immutable first/raw assistance and explicit truthful theme recording; dated evidence and training gaps retained.')
