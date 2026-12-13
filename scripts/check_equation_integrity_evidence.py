"""Bind the current finite coefficient repair without rewriting dated source evidence."""
from pathlib import Path
from hashlib import sha256
import json,re
from check_chemical_change_scope import SOURCE, MATERIAL as PRIOR, check_material as check_prior

ROOT=Path(__file__).resolve().parents[1]
MATERIAL='docs/assessments/middle-chemistry-equation-integrity-materials-2026-12-13.json'
PAGE='chemistry/middle/06-equation.html'
MODEL='chemistry/middle/assets/equation-coefficients.js'
PRIOR_SHA='4cab11318d865f543846d40b0658e0890a4c3db1312c5a56491375c2a2eddb09'
SOURCE_SHA='aca157b744a3bbc8f640ccbf0678eaa05bcb123c3b38b7cf7d86a0c4785f90a8'
HISTORICAL_EQUATION_RESOURCES={PAGE:'1cfa79a371e0c0155dbfd991ec773e9f7def123f67b5fbed367f2c06571345d6',
 'chemistry/middle/assets/common.js':'8827885aefb647a90ad3274f7ef0522abce77e0ada049638494895f967ec489e',
 'chemistry/middle/assets/nav.js':'124874240a0f9c811de5a7cc4e6d66edd5147040f1bf62775e08f5d934758cfb'}
BLOCKS={'mass_animation':'d10aa03061725ef4eb70ef764bc42953e8a4e25661cd0adf3a0fe61b11d8b1dd',
 'automatic_calculation':'8d9480c2d68f276cf7a845446c8372a42a5381baf5fdd400268f7fd27d9fa3a3',
 'eight_problems':'b079f6db4b717211afb63af858ee4add0fecf59d0f9670b3568685a288511446'}
SHOWN={'fraction-rejected','reduce-required','atoms-unbalanced','repeat-one','two-distinct','three-saved','reload-history','directory-history'}

def read(name):return json.loads((ROOT/name).read_text())
def stored(raw):
    d=json.loads(raw);assert set(d)=={'06-equation'} and type(d['06-equation']) is int and d['06-equation']>0
def stats(d,n):assert tuple(d[k]for k in ['expected','unexpected','skipped','flaky'])==(n,0,0,0)
def flows(items,revision,loaded):
    assert len(items)==2 and {f['width']for f in items}=={320,1280}
    for f in items:
        assert f['before']==f['after']==revision and f['normalNative'] is True and f['faultInjection'] is False
        assert {i['path']:i['sha256']for i in f['loaded']}==loaded
        s={i['label']:i for i in f['states']}
        assert set(s)=={'fraction-rejected','reduce-required','atoms-unbalanced','repeat-one','two-distinct','three-saved','unchanged-conservation','unchanged-worked-example','tab-return','reload-history'}
        for name,score in [('fraction-rejected','0/8'),('reduce-required','0/8'),('atoms-unbalanced','0/8'),('repeat-one','1/8'),('two-distinct','2/8')]:
            assert s[name]['score']==score and s[name]['stored'] is None
        assert s['fraction-rejected']['coefficients']==['2.9','1.9','2.9'] and '不写小数' in s['fraction-rejected']['feedback']
        assert s['reduce-required']['coefficients']==['4','2','4'] and '全部系数同时约简' in s['reduce-required']['feedback']
        assert '原子数尚不相等' in s['atoms-unbalanced']['feedback'] and '不重复计数' in s['repeat-one']['feedback']
        done=s['three-saved'];assert done['score']=='3/8' and '已保存到本机' in done['completion'];stored(done['stored'])
        assert done['retryHidden'] is True and s['tab-return']['score']=='3/8'
        assert '173 = 173' in s['unchanged-conservation']['mass'] and '18.00 g' in s['unchanged-worked-example']['calc']
        assert s['reload-history']['score']=='0/8' and '历史主题记录' in s['reload-history']['completion']
        assert all(s[k]['stored']==done['stored']for k in ['unchanged-conservation','unchanged-worked-example','tab-return','reload-history'])
        for item in s.values():
            assert all(re.match(r'^(反应物|生成物) .+ 的系数$',name)for name in item['inputNames'])
            g=item['geometry'];assert g['viewport']==g['root']==f['width'] and g['navPosition']=='static'
        for name in SHOWN-{'directory-history'}:
            assert all(i['width']>=44 and i['height']>=44 for i in s[name]['geometry']['inputs'])

def check_equation_integrity_material(data=None,bind_bytes=True):
    d=read(MATERIAL)if data is None else data
    assert sha256((ROOT/PRIOR).read_bytes()).hexdigest()==PRIOR_SHA
    assert sha256((ROOT/SOURCE).read_bytes()).hexdigest()==SOURCE_SHA
    prior=read(PRIOR);check_prior(prior,read(SOURCE),bind_bytes=False)
    assert d['prior_review']==dict(path=PRIOR,sha256=PRIOR_SHA) and d['source']==dict(path=SOURCE,sha256=SOURCE_SHA)
    assert d['scope']=='finite-given-equation-balancing; no curriculum-status or learner-attainment upgrade'
    assert d['errors']==[] and d['unchanged_blocks_sha256']==BLOCKS
    loaded=d['loaded_sha256'];assert set(loaded)==set(prior['loaded_sha256'])|{MODEL}
    assert d['changed_prior_materials']=={PAGE:dict(prior_sha256=HISTORICAL_EQUATION_RESOURCES[PAGE],current_sha256=loaded[PAGE])}
    assert loaded[PAGE]!=HISTORICAL_EQUATION_RESOURCES[PAGE]
    assert all(loaded[k]==v for k,v in prior['loaded_sha256'].items()if k!=PAGE)
    if bind_bytes:
        for name,digest in loaded.items():assert sha256((ROOT/name).read_bytes()).hexdigest()==digest,name
        body=(ROOT/PAGE).read_text()
        blocks={'mass_animation':body[body.index('/* ===== Tab 0:'):body.index('/* ===== Tab 1:')],
          'automatic_calculation':body[body.index('/* ===== Tab 2: Calculation ===== */'):body.index('</script>',body.index('/* ===== Tab 2: Calculation ===== */'))],
          'eight_problems':re.search(r'const balanceProblems=\[[\s\S]*?\n\];',body)[0]}
        assert {k:sha256(v.encode()).hexdigest()for k,v in blocks.items()}==BLOCKS
    assert d['source_statuses_unchanged']==dict(content=['partial']*4+['unmapped']*3,academic=['unmapped','partial','unmapped','partial','unmapped','unmapped'])
    flows(d['flows'],d['candidate_revision'],loaded)
    images=d['image_reviews'];assert len(images)==16 and {(i['width'],i['state'])for i in images}=={(w,s)for w in [320,1280]for s in SHOWN}
    assert all(i['actually_viewed'] is True and len(i['sha256'])==64 and i['review'].strip() and i['review_method'].strip()for i in images)
    diagnostic=d['storage_diagnostic'];r=diagnostic['report']
    assert r['revision']==d['candidate_revision'] and not r['errors'] and r['purpose']=='local-storage-write-failure-diagnostic'
    assert len(r['flows'])==2 and {f['width']for f in r['flows']}=={320,1280}
    for f in r['flows']:
        assert f['before']==f['after']==d['candidate_revision'] and f['normalNative'] is False and f['faultInjection'] is True
        assert {i['path']:i['sha256']for i in f['loaded']}=={k:v for k,v in loaded.items()if not k.endswith('/index.html')}
        first,last=f['states'];assert first['label']=='write-failed' and last['label']=='retry-saved'
        assert first['score']==last['score']=='3/8' and first['stored'] is None and first['retryHidden'] is False and first['retryHeight']>=44
        assert '尚未保存' in first['completion'] and '已保存到本机' in last['completion'] and last['retryHidden'] is True;stored(last['stored'])
    extra=diagnostic['image_reviews'];assert len(extra)==4 and {(i['width'],i['state'])for i in extra}=={(w,s)for w in [320,1280]for s in ['write-failed','retry-saved']}
    assert all(i['actually_viewed'] is True and i['review'].strip() and len(i['sha256'])==64 for i in extra)
    assert d['finite_rules']==dict(raw_positive_integer_notation_only=True,coefficient_range=[1,20],minimum_ratio_required=True,distinct_given_problems=8,completion_threshold=3,repeated_success_increments_distinct_count=False,historical_record_is_current_session_credit=False,storage_failure_is_saved=False,storage_retry_available=True,first_attempt_history_implemented=False)
    v=d['validation'];assert (v['independent_atom_configurations'],v['independent_minimum_solutions'],v['reducible_balances'],v['site_files'])==(22016,8,15,742)
    assert v['default_full_executed_this_slice'] is False;stats(v['final_related_stats'],22)
    p=v['package_normal'];stats(p['stats'],8);assert p['revision']==d['candidate_revision'] and p['before']==p['after']==dict(schema_version=1,revision=d['candidate_revision'],site_files_modified=False)
    native=v['packaged_native'];assert native['environment']=='packaged-file-and-subpath' and native['observed_revision']==d['candidate_revision'] and native['images']==native['errors']==[]
    flows(native['flows'],d['candidate_revision'],loaded);assert {(f['width'],f['entry'])for f in native['flows']}=={(1280,'file'),(320,'HTTP subpath')}
    assert d['boundaries']==dict(national_curriculum_denominator=None,attainment_percentage=None,real_physical_experiment_observed=False,independent_worked_calculation_added=False,automatic_calculation_labels_repaired=False,whole_chemical_change_theme_mapped=False,real_learner_attainment=False)

def check_current_equation_integrity():
    check_equation_integrity_material(bind_bytes=False)
    from check_mass_examples_evidence import check_current_mass_examples
    check_current_mass_examples()

if __name__=='__main__':
    check_current_equation_integrity()
    print('Equation repair: raw minimum integer coefficients, distinct problems and truthful retryable persistence; dated defects retained and source statuses unchanged.')
