"""Bind the mass-example review while keeping the dated coefficient and defect evidence."""
from hashlib import sha256
import re
from check_equation_integrity_evidence import ROOT, MATERIAL as PRIOR, PAGE, read, stored, stats, check_equation_integrity_material

MATERIAL='docs/assessments/middle-chemistry-mass-examples-materials-2026-12-13.json'
SOURCE='docs/assessments/middle-chemistry-mass-examples-sources-2026-12-13.json'
MODEL='chemistry/middle/assets/equation-mass-examples.js'
PRIOR_SHA='2388612867981fc73cec0f2a32e6eba34c6a51088a7536096431db2a931f1cac'
BLOCKS={'mass_animation':'d10aa03061725ef4eb70ef764bc42953e8a4e25661cd0adf3a0fe61b11d8b1dd',
        'balance_body':'c2a4844ed82b617266bb9fb999121969481d7409875bcb4bdb0359cd870585b6'}
SHOWN={'ratio-table','hydrogen','carbonate','small-nonzero','range-rejected','reverse-pair','reset','retained-balance'}
TABLES=[([2,1,2],[2,32,18],[4,32,36]),([1,1,1],[100,56,44],[100,56,44]),
        ([1,1,1,1],[56,160,152,64],[56,160,152,64]),([2,1,2],[24,32,40],[48,32,80]),
        ([1,1,1,1],[65,98,161,2],[65,98,161,2])]

def check_sources(d):
    assert d['review_date']=='2026-12-13' and d['national_curriculum_credit'] is None
    items={i['id']:i for i in d['sources']}
    assert set(items)=={'stoichiometry','carbonate','displacement','dilute-acid'}
    full=items['stoichiometry']
    assert full['url']=='https://openstax.org/books/chemistry-2e/pages/4-3-reaction-stoichiometry'
    assert (full['http_status'],full['bytes'],full['body_available'])==(200,342474,True)
    assert full['sha256']=='a7f722f21ef9a8baec389df6410d190242584a472f75ab4f29c38d636ad82131'
    for key,url in [('carbonate','https://edu.rsc.org/experiments/thermal-decomposition-of-calcium-carbonate/704.article'),
                    ('displacement','https://edu.rsc.org/cpd/displacement-reactions/4011106.article')]:
        s=items[key];assert s['url']==url and (s['http_status'],s['bytes'],s['body_available'])==(202,0,False)
        assert s['read_scope']=='search-index excerpt only; direct web open failed' and 'sha256' not in s
    acid=items['dilute-acid'];assert acid['url']=='https://www.open.edu/openlearncreate/mod/oucontent/view.php?id=155971&section=2.7'
    assert acid['http_status']==403 and acid['body_available'] is False and acid['read_scope']=='web tool rendered text lines59-77; direct HTML retrieval forbidden'
    assert d['atomic_relative_masses']==dict(H=1,C=12,O=16,Mg=24,S=32,Ca=40,Fe=56,Cu=64,Zn=65)
    assert d['model_assumptions']==dict(given_balanced_equations=5,pure_participating_or_formed_substance_mass=True,other_reactant_excess_where_applicable=True,exact_atomic_measurement_claim=False)

def check_before(d):
    assert d['revision']=='c5b172be4fba3dd029fbde9c0c716b415d0a4cc2'
    assert d['purpose']=='native-edge-observation-before-calculation-repair' and d['runtime_tracks_revision'] is True
    assert d['checkout_has_untracked_openspec_scaffold'] is True
    assert len(d['flows'])==2 and {f['width']for f in d['flows']}=={320,1280}
    for f in d['flows']:
        assert f['normalNative'] is True and f['faultInjection'] is False
        cases=f['cases'];assert [c['raw']for c in cases]==['2','0.000001','1e308','1e309','0','-1','']
        assert '18.00 g' in cases[0]['steps'] and cases[0]['score']=='1/1'
        assert '0.00 g' in cases[1]['steps'] and cases[1]['score']=='2/2'
        assert 'Infinity g' in cases[2]['steps'] and cases[2]['score']=='3/3'
        assert cases[3]['value']=='' and cases[3]['badInput'] is True
        assert all(c['fillError'] is None and c['stored'] is None for c in cases)
        assert all(c['options']==['H₂ (M=4)','O₂ (M=32)','H₂O (M=36)'] for c in cases)
        assert all(c['score']=='3/3' and '请输入正确的已知质量' in c['steps'] for c in cases[3:])

def check_flows(items,revision,loaded):
    assert len(items)==2 and {f['width']for f in items}=={320,1280}
    names=['ratio-table','hydrogen','carbonate','iron','magnesium','zinc','small-nonzero','range-rejected','reverse-pair','edit-cleared','reset','balance-saved','retained-balance','reload-history']
    counts=[0,1,2,3,4,5,6,6,7,7,0,0,0,0]
    for f in items:
        assert f['before']==f['after']==revision and f['normalNative'] is True and f['faultInjection'] is False
        assert {i['path']:i['sha256']for i in f['loaded']}==loaded
        states=f['states'];assert [s['label']for s in states]==names;s=dict(zip(names,states))
        for state,n in zip(states,counts):
            assert state['count']==f'本次已展示{n}次演算。这是页面自动计算，不是独立答题成绩。'
            g=state['geometry'];assert g['root']==g['viewport']==f['width'] and g['navPosition']=='static'
            assert g['tableClient']==g['tableScroll']
        for name,answer in [('hydrogen','18.00 g'),('carbonate','56.00 g'),('iron','64.00 g'),('magnesium','40.00 g'),('zinc','2.00 g'),('small-nonzero','9.00e-6 g'),('reverse-pair','2.00 g')]:
            assert answer in s[name]['steps'] and '页面自动求解' in s[name]['steps']
        assert s['ratio-table']['table']==[['H₂','2','2','4'],['O₂','1','32','32'],['H₂O','2','18','36']]
        assert 'H₂：2×2=4' in s['ratio-table']['weightRule'] and 'H₂O：2×18=36' in s['ratio-table']['weightRule']
        for name,(coeff,relative,weights) in zip(['hydrogen','carbonate','iron','magnesium','zinc'],TABLES):
            assert [row[1:]for row in s[name]['table']]==[[str(c),str(r),str(w)]for c,r,w in zip(coeff,relative,weights)]
        assert s['small-nonzero']['mass']=='0.000001' and '0.00 g' not in s['small-nonzero']['steps']
        assert s['range-rejected']['mass']=='1e308' and s['range-rejected']['steps']=='这个数值超出本页可计算范围，请换一个数值。'
        assert s['reverse-pair']['known']=='2' and s['reverse-pair']['unknown']=='0' and s['reverse-pair']['question']=='已知H₂O的质量，求H₂的质量。'
        assert s['edit-cleared']['mass']=='20' and s['edit-cleared']['steps']==''
        assert s['reset']['mass']==s['reset']['steps']==''
        for name in names[:11]:assert s[name]['balance']=='0/8' and s[name]['stored'] is None
        done=s['balance-saved'];assert done['balance']=='3/8' and '已保存到本机' in done['balanceCompletion'];stored(done['stored'])
        assert s['retained-balance']['balance']=='3/8' and '已保存到本机' in s['retained-balance']['balanceCompletion']
        assert s['reload-history']['balance']=='0/8' and '历史主题记录' in s['reload-history']['balanceCompletion']
        assert s['retained-balance']['stored']==s['reload-history']['stored']==done['stored']
        assert '点燃' in s['hydrogen']['condition'] and '强热' in s['carbonate']['condition'] and '稀硫酸' in s['zinc']['condition']

def check_current_mass_examples(data=None,bind_bytes=True):
    d=read(MATERIAL) if data is None else data
    assert sha256((ROOT/PRIOR).read_bytes()).hexdigest()==PRIOR_SHA
    old=read(PRIOR);check_equation_integrity_material(old,bind_bytes=False)
    assert d['prior_review']==dict(path=PRIOR,sha256=PRIOR_SHA)
    source=read(SOURCE);check_sources(source)
    assert d['source_reading']==dict(path=SOURCE,sha256=sha256((ROOT/SOURCE).read_bytes()).hexdigest())
    assert d['scope']=='five given automatic mass examples; no independent-answer score or curriculum-status upgrade'
    assert d['source_statuses_unchanged']==old['source_statuses_unchanged'] and d['errors']==[]
    assert [(t['coefficients'],t['relative_masses'],t['weights'])for t in d['tables']]==TABLES
    loaded=d['loaded_sha256'];assert set(loaded)==set(old['loaded_sha256'])|{MODEL}
    assert d['changed_prior_materials']=={PAGE:dict(prior_sha256=old['loaded_sha256'][PAGE],current_sha256=loaded[PAGE])}
    assert loaded[PAGE]!=old['loaded_sha256'][PAGE]
    assert all(loaded[k]==v for k,v in old['loaded_sha256'].items()if k!=PAGE)
    assert d['unchanged_blocks_sha256']==BLOCKS
    if bind_bytes:
        for name,digest in loaded.items():assert sha256((ROOT/name).read_bytes()).hexdigest()==digest,name
        body=(ROOT/PAGE).read_text()
        blocks={'mass_animation':body[body.index('/* ===== Tab 0:'):body.index('/* ===== Tab 1:')],
                'balance_body':body[body.index('/* ===== Tab 1:'):body.index('/* ===== Tab 2:')]}
        assert {k:sha256(v.encode()).hexdigest()for k,v in blocks.items()}==BLOCKS
    check_before(d['before_probe']);check_flows(d['flows'],d['candidate_revision'],loaded)
    images=d['image_reviews'];assert len(images)==16 and {(i['width'],i['state'])for i in images}=={(w,s)for w in [320,1280]for s in SHOWN}
    assert all(i['actually_viewed'] is True and re.fullmatch('[0-9a-f]{64}',i['sha256']) and i['review'].strip() and i['review_method']=='direct inspection of this final candidate image' for i in images)
    assert d['finite_rules']==dict(raw_numeric_grammar_required=True,finite_positive_mass_and_result_required=True,nonzero_result_shown_as_zero=False,automatic_display_count_is_answer_score=False,calculation_changes_topic_progress=False,edit_clears_old_result=True,reset_clears_demonstration_count=True,coefficient_and_relative_mass_are_same=False,first_attempt_history_implemented=False)
    v=d['validation'];assert (v['independent_ratio_configurations'],v['site_files'],v['five_tables_four_width_settings_across_two_projects'])==(336000,743,40)
    assert v['default_full_executed_this_slice'] is False;stats(v['related_stats_before_final_contrast_css'],38)
    normal=v['final_package_normal'];stats(normal['stats'],14)
    assert normal['before']==normal['after']==dict(schema_version=1,revision=d['candidate_revision'],site_files_modified=False)
    native=v['packaged_native'];assert native['environment']=='packaged-file-and-subpath' and native['observed_revision']==d['candidate_revision'] and native['images']==native['errors']==[]
    check_flows(native['flows'],d['candidate_revision'],loaded)
    assert {(f['width'],f['entry'])for f in native['flows']}=={(1280,'file'),(320,'HTTP subpath')}
    assert d['boundaries']==dict(national_curriculum_denominator=None,attainment_percentage=None,independent_answer_practice_added=False,real_physical_experiment_observed=False,whole_chemical_change_theme_mapped=False,real_learner_attainment=False)

if __name__=='__main__':
    check_current_mass_examples()
    print('Mass examples: separate coefficients, relative masses and weights; finite nonzero output and truthful automatic counts; dated evidence and source limits retained.')
