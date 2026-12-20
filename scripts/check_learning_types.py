"""Check the bounded AI, machine learning and deep learning exercise."""
import hashlib
import json
import re
import struct
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
REVIEW='docs/assessments/university-ai-learning-types-2026-12-21.json'
WALK='docs/plans/curriculum-crosswalks/university-ai-cs2023-introduction.json'
PAGE='ai/uni/neuron-forward-pass.html'
ASSETS=[PAGE,'ai/uni/assets/learning-types-model.js','ai/uni/assets/learning-types.js','ai/uni/assets/learning-types.css']
SOURCE_SHA='6b71955295429acd6374dcad6f19db163ca717df2ebe564c2e1b34d41cb607cb'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def before_task(text):
    for part in ('style','content','scripts'):
        text,count=re.subn(r'<!-- learning-types:'+part+r':start -->.*?<!-- learning-types:'+part+r':end -->\n','',text,flags=re.S)
        assert count==1
    return text


def check(r=None):
    if r is None:
        r=json.loads((ROOT/REVIEW).read_text())
    assert r['source_sha256']==SOURCE_SHA and r['pdf_page']==6 and r['source_page_viewed']
    assert r['scope']=={'unit':'AI-Introduction','illustrative_outcome':'3','cases':6,
                         'student_attainment':False,'other_units_reviewed':False}
    assert r['resources']=={p:digest((ROOT/p).read_bytes()) for p in ASSETS}
    assert digest(before_task((ROOT/PAGE).read_text()).encode())==r['prior_page_sha256']
    walk=json.loads((ROOT/WALK).read_text())
    assert walk['learning_types_review']==REVIEW and walk['illustrative_outcomes'][2]['status']=='partial'
    for width,image in zip((1280,320),r['images'],strict=True):
        path=f'docs/assessments/evidence/learning-types-{width}.png'
        raw=(ROOT/path).read_bytes()
        assert raw[:8]==bytes.fromhex('89504e470d0a1a0a')
        assert image=={'path':path,'sha256':digest(raw),'viewport_css_px':width,'actually_viewed':True,
                       'pixel_width':struct.unpack('>I',raw[16:20])[0]}
    if 'local_check' in r:
        assert r['local_check']['exit']==0
        assert r['local_check']['development_pages']==r['local_check']['release_pages']==430
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and not p['site_files_modified']
        assert p['matching_public_resources']==len(ASSETS) and p['public_browser_passed']==4
        assert p['full_check']=='passed'
    return True


if __name__=='__main__':
    check()
    print('Learning types source, scope, history and resources checked.')
