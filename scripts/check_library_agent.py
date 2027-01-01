"""Check the bounded middle-school library agent activity and its source."""
import hashlib
import json
import re
import struct
from pathlib import Path
from smart_society_element_stepper_history import before_smart_society_element_stepper

ROOT=Path(__file__).resolve().parents[1]
PAGE='ai/middle/smart-society-system.html'
REVIEW='docs/assessments/middle-ai-library-agent-2026-12-20.json'
SOURCE='docs/assessments/school-ai-guide-primary-materials-2026-12-12.json'
GUIDE_URL='https://jyj.pingliang.gov.cn/ztjj/plsjyxxh/art/2025/art_9fb21e7b148a4c3d9b7db60727caff5a.html'
ASSETS=[PAGE,'ai/middle/assets/library-agent-model.js','ai/middle/assets/library-agent.js','ai/middle/assets/library-agent.css']


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def previous_page(raw):
    page=before_smart_society_element_stepper(raw.decode())
    for name in ('style','section','assets'):
        pattern=rf'<!-- library-agent:{name}:start -->.*?<!-- library-agent:{name}:end -->\n'
        page,count=re.subn(pattern,'',page,flags=re.S)
        assert count==1, f'expected one {name} insertion'
    return page.encode()


def check(review=None):
    r=json.loads((ROOT/REVIEW).read_text()) if review is None else review
    assert r['id']=='AI25-MIDDLE-LIBRARY-AGENT'
    source=json.loads((ROOT/SOURCE).read_text())
    assert r['source']=={'record':SOURCE,'record_sha256':digest((ROOT/SOURCE).read_bytes()),
        'url':GUIDE_URL,'paragraphs':['AI25-MIDDLE-SKILLS','AI25-MIDDLE-THINKING'],
        'national_curriculum_requirement':False}
    assert [p['id'] for p in source['paragraphs']['middle']][1:3]==r['source']['paragraphs']
    assert r['prior_page_sha256']==digest(previous_page((ROOT/PAGE).read_bytes()))
    assert r['scope']=={'local_rule_agent':True,'real_catalog':False,'model_training':False,
        'external_service':False,'student_attainment':False,'complete_guide_coverage':False}
    assert r['activity']=={'states':4,'actions':4,'requests':6,'policies_checked':256}
    current_resources={p:(ROOT/p).read_bytes() for p in ASSETS}
    current_resources[PAGE]=before_smart_society_element_stepper(current_resources[PAGE].decode()).encode()
    assert r['resources']=={p:digest(raw) for p,raw in current_resources.items()}
    for width,image in zip([1280,320],r['images'],strict=True):
        path=f'docs/assessments/evidence/library-agent-{width}.png'
        raw=(ROOT/path).read_bytes()
        assert raw[:8]==bytes.fromhex('89504e470d0a1a0a')
        assert image=={'path':path,'sha256':digest(raw),'viewport_css_px':width,
            'actually_viewed':True,'pixel_width':struct.unpack('>I',raw[16:20])[0]}
    if 'local_check' in r:
        local=r['local_check']
        assert (local['command'],local['exit'],local['browser_passed'],local['configuration_skipped'],local['openspec_strict_items'])==('npm run check',0,4577,15,466)
        assert local['development_pages']==local['release_pages']==430
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and p['site_files_modified'] is False
        assert p['matching_public_resources']==len(r['resources']) and p['public_browser_passed']==4
        assert p['full_check']=='passed'
    return True


if __name__=='__main__':
    check()
    print('Middle-school library agent source, scope, history and resources checked.')
