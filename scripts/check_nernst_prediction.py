"""Check the bounded zinc–copper cell activity and its MIT source record."""
import hashlib
import json
import re
import struct
from pathlib import Path
from electrochem_responsive_history import before_responsive_canvas_layout

ROOT=Path(__file__).resolve().parents[1]
PAGE='chemistry/uni/electrochem.html'
REVIEW='docs/assessments/university-nernst-prediction-2026-12-20.json'
BASE='https://ocw.mit.edu/courses/5-111sc-principles-of-chemical-science-fall-2014/'
ASSETS=[PAGE,'chemistry/uni/assets/nernst-prediction-model.js',
        'chemistry/uni/assets/nernst-prediction.js','chemistry/uni/assets/nernst-prediction.css']


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def previous_page(raw):
    page=before_responsive_canvas_layout(raw).decode()
    for name in ('style','section','assets'):
        pattern=rf'<!-- nernst-prediction:{name}:start -->.*?<!-- nernst-prediction:{name}:end -->\n'
        page,count=re.subn(pattern,'',page,flags=re.S)
        assert count==1,f'expected one {name} insertion'
    return page.encode()


def check(review=None):
    r=json.loads((ROOT/REVIEW).read_text()) if review is None else review
    assert r['id']=='UNI-CHEM-MIT-NERNST-PREDICTION'
    assert r['sources']==[
      {'url':BASE+'pages/unit-iv-transition-metals-oxidation-reduction-reactions/lecture-25/',
       'bytes':130739,'sha256':'89ca422204c0995d6e90e6b55a3bdb77db920162a644c7081151e96091e08082','pages':[]},
      {'url':BASE+'7bfbd766cbfe78a2cf6b9a92b7e9b882_MIT5_111F14_Lecture25.pdf',
       'bytes':515775,'sha256':'567337f444173e7964858f5e692dd41dfe31e73f796a3f3a1063f876a1c8e50d','pages':[6]},
      {'url':BASE+'6b82fc0cbc1dcf5e58ed968b6d8b1882_MIT5_111F14_Lecture26.pdf',
       'bytes':801415,'sha256':'a8a7a779befb76a74e7364994f8f811c343aee580221d4d9657e7afe14e93448','pages':[1,4]}]
    assert r['scope']=={'ideal_solution':True,'temperature_kelvin':298.15,'electrons':2,
      'full_course_reviewed':False,'measured_cell':False,'student_attainment':False}
    assert r['prior_page_sha256']==digest(previous_page((ROOT/PAGE).read_bytes()))
    resources={p:digest((ROOT/p).read_bytes()) for p in ASSETS if p != PAGE}
    resources[PAGE]=digest(before_responsive_canvas_layout((ROOT/PAGE).read_bytes()))
    assert r['resources']==resources
    for width,image in zip([1280,320],r['images'],strict=True):
        path=f'docs/assessments/evidence/nernst-prediction-{width}.png';raw=(ROOT/path).read_bytes()
        assert raw[:8]==bytes.fromhex('89504e470d0a1a0a')
        assert image=={'path':path,'sha256':digest(raw),'viewport_css_px':width,'actually_viewed':True,
            'pixel_width':struct.unpack('>I',raw[16:20])[0]}
    if 'local_check' in r:
        local=r['local_check']
        assert local['command']=='npm run check' and local['exit']==0
        assert local['development_pages']==local['release_pages']==430
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and p['site_files_modified'] is False
        assert p['matching_public_resources']==len(r['resources']) and p['public_browser_passed']==4
        assert p['full_check']=='passed'
    return True


if __name__=='__main__':
    check()
    print('Nernst prediction source, history, scope and resources checked.')
