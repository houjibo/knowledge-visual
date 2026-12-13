"""Bind the readable diagram without rewriting the dated single-page AI audit."""
from hashlib import sha256
from html.parser import HTMLParser
import json,re
from check_university_ai_scope import ROOT,SOURCE,SOURCE_SHA,MATERIAL as PRIOR,RESOURCES as OLD,read,stats,check_material

MATERIAL='docs/assessments/university-neuron-readable-materials-2026-12-13.json'
PAGE='ai/uni/neuron-forward-pass.html'
PRIOR_SHA='1438fb1290f8faf465f7b329093f87f64ae13543332237fafcb560b7e22531a8'
PAGE_SHA='d99efcd8096c24afba269b140e093e803f76fa7657855bc22d01febd4adafb6f'
HANDLER_SHA='90b401d8c2999103d13f192dc182d919ade8a06756031ea45000c122a14c153d'
RESOURCES={**OLD,PAGE:PAGE_SHA}
RANGES={'input-x1':dict(min='0',max='1',step='0.1',value='1'),'weight-w1':dict(min='-2',max='2',step='0.1',value='0.8'),
        'input-x2':dict(min='0',max='1',step='0.1',value='0.5'),'weight-w2':dict(min='-2',max='2',step='0.1',value='-0.4'),
        'bias-b':dict(min='-2',max='2',step='0.1',value='0.2')}
SHOWN={'initial','calculated','edited','negative','positive','reset','reload-history','directory'}

class Inputs(HTMLParser):
    def __init__(self):super().__init__();self.ranges={}
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='input' and a.get('id')in RANGES:self.ranges[a['id']]={k:a.get(k)for k in ['min','max','step','value']}

def flows(items,revision):
    assert len(items)==2 and {f['width']for f in items}=={320,1280}
    labels=['initial','calculated','repeated','edited','negative','positive','zero','reset','reload-history']
    for f in items:
        assert f['before']==f['after']==revision and f['normalNative'] is True and f['faultInjection'] is False
        assert {i['path']:i['sha256']for i in f['loaded']}==RESOURCES
        for cached in f.get('cacheRevalidations',[]):
            assert cached['status']==304 and cached['prior_verified_status']==200
            assert cached['path']in RESOURCES and cached['reused_sha256']==RESOURCES[cached['path']]
        assert [i['label']for i in f['states']]==labels;s={i['label']:i for i in f['states']}
        assert s['initial']['stored'] is None
        for name,z,y in [('calculated','0.80','0.6900'),('repeated','0.80','0.6900'),('negative','-6.00','0.0025'),('positive','6.00','0.9975'),('zero','0.00','0.5000')]:
            assert s[name]['z']==z and s[name]['activation']==y and '计算完成' in s[name]['feedback']
        for name in ['initial','edited','reset','reload-history']:
            assert s[name]['z']==s[name]['activation']=='—' and '当前结果尚未计算' in s[name]['description']
        assert s['reset']['parameters']==s['reload-history']['parameters']==s['initial']['parameters']=={k:v['value']for k,v in RANGES.items()}
        assert s['edited']['parameters']['weight-w1']=='0.9' and '参数已改变' in s['edited']['feedback']
        saved=s['calculated']['stored'];assert json.loads(saved)=={'neuron-forward-pass':True}
        assert all(i['stored']==saved and '已记录' in i['progress']for i in f['states'][1:])
        for i in f['states']:
            p=i['parameters'];g=i['geometry'];graph=i['diagram']
            for key,control,prefix in [('x1','input-x1','x₁'),('x2','input-x2','x₂'),('w1','weight-w1','w₁'),('w2','weight-w2','w₂'),('b','bias-b','b')]:
                assert graph[key]==prefix+'='+format(float(p[control]),'.1f')
            assert graph['z']=='z='+i['z'] and graph['y']=='y='+i['activation']
            assert '不实施训练' in i['description'] and '偏置b='+format(float(p['bias-b']),'.1f') in i['description']
            if i['z']!='—':assert '加权和z='+i['z'] in i['description'] and 'sigmoid输出y='+i['activation'] in i['description']
            assert g['root']==g['viewport']==f['width'] and g['svgWidth']==(228 if f['width']==320 else 300)
            assert abs(g['svgTextMinCssPx']-(12.16 if f['width']==320 else 16))<1e-5
            assert all(b['height']>=44 for b in g['buttons'])
        assert f['directory']['stored']==saved and '1/1' in f['directory']['summary'] and '已完成' in f['directory']['card']

def check_neuron_diagram_material(data=None,bind_bytes=True):
    d=read(MATERIAL)if data is None else data
    assert sha256((ROOT/PRIOR).read_bytes()).hexdigest()==PRIOR_SHA
    check_material(bind_bytes=False)
    assert d['prior_review']==dict(path=PRIOR,sha256=PRIOR_SHA) and d['source']==dict(path=SOURCE,sha256=SOURCE_SHA)
    assert d['scope']=='one readable forward diagram; no independent-answer, training or source-status upgrade'
    assert d['loaded_sha256']==RESOURCES and d['errors']==[]
    assert d['changed_prior_materials']=={PAGE:dict(prior_sha256=OLD[PAGE],current_sha256=PAGE_SHA)}
    assert d['source_statuses_unchanged']==dict(content=['unmapped']*7+['partial','unmapped'],subitems=['partial','unmapped'],illustrative_outcomes=['unmapped']*17)
    assert d['unchanged_calculate_and_save_handler_sha256']==HANDLER_SHA and d['parameter_ranges']==RANGES
    if bind_bytes:
        for name,digest in RESOURCES.items():assert sha256((ROOT/name).read_bytes()).hexdigest()==digest,name
        body=(ROOT/PAGE).read_text();a="  document.getElementById('calculate-button').addEventListener";b="  document.getElementById('reset-button').addEventListener"
        handler=body[body.index(a):body.index(b)];assert handler.count('    diagramResult(z, activation);\n')==1
        assert sha256(handler.replace('    diagramResult(z, activation);\n','').encode()).hexdigest()==HANDLER_SHA
        parser=Inputs();parser.feed(body);assert parser.ranges==RANGES
    flows(d['flows'],d['candidate_revision'])
    images=d['image_reviews'];assert len(images)==16 and {(i['width'],i['state'])for i in images}=={(w,s)for w in [320,1280]for s in SHOWN}
    assert all(i['actually_viewed'] is True and i['review'].strip() and i['review_method']=='exact SHA256 equality to all16 images directly viewed at c340703b; fresh capture after preserving invisible SVG title' and re.fullmatch('[0-9a-f]{64}',i['sha256'])for i in images)
    assert d['finite_rules']==dict(diagram_min_rendered_font_css_px=12,diagram_parameters_follow_controls=True,diagram_and_metric_results_match=True,edit_and_reset_clear_graph_results=True,accessible_description_follows_state=True,existing_topic_condition_changed=False,independent_prediction_implemented=False,training_implemented=False)
    v=d['validation'];stats(v['related_stats'],10);normal=v['package_normal'];stats(normal['stats'],8)
    assert normal['before']==normal['after']==dict(schema_version=1,revision=d['candidate_revision'],site_files_modified=False)
    n=v['packaged_native'];assert n['environment']=='packaged-file-and-subpath' and n['observed_revision']==d['candidate_revision'] and n['images']==n['errors']==[]
    flows(n['flows'],d['candidate_revision']);assert {(f['width'],f['entry'])for f in n['flows']}=={(1280,'file'),(320,'HTTP subpath')}
    assert v['site_files']==743 and v['default_full_executed_this_slice'] is False and v['four_widths_across_two_projects']==8
    assert d['boundaries']==dict(national_curriculum_denominator=None,coverage_percentage=None,learner_attainment=False,whole_ai_area_mapped=False,all_site_text_readability_proven=False)

def check_current_neuron_diagram():
    check_neuron_diagram_material(bind_bytes=False)
    from check_neuron_prediction_evidence import check_current_neuron_prediction
    check_current_neuron_prediction()

if __name__=='__main__':
    check_current_neuron_diagram()
    print('Neuron diagram: readable parameter/result correspondence, synchronized clearing, unchanged arithmetic and persistence; dated AI audit and source statuses retained.')
