"""Verify the bounded MIT potential-diagram activity and its prior page."""
import hashlib
import json
import struct
from pathlib import Path
from check_potential_diagram_history import previous_page
from check_contact_force_history import previous_page as before_contact
from pulley_constraint_history import before_pulley_constraint

ROOT=Path(__file__).resolve().parents[1]
PAGE='physics/uni/mechanics.html'
REVIEW='docs/assessments/university-potential-diagram-2026-12-20.json'
WALK='docs/plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json'
BASE='https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/'
ASSETS=[PAGE,'physics/uni/assets/potential-diagram-model.js','physics/uni/assets/potential-diagram.js',
        'physics/uni/assets/potential-diagram.css']


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def read(path):
    return json.loads((ROOT/path).read_text())


def check(review=None):
    r=read(REVIEW) if review is None else review
    assert len(r['base_revision'])==40
    assert r['source']=={
      'lesson_url':BASE+'pages/week-8-potential-energy-and-energy-conservation/25-1-force-is-the-derivative-of-potential/',
      'lesson_html_bytes':208087,'lesson_html_sha256':'51d31d3787062621094a2d535371ff71831daf3d58157bee4a2aa943b8f5c57d',
      'textbook_url':BASE+'mit8_01scs22_chapter14.pdf','textbook_bytes':6092618,
      'textbook_sha256':'0d6ae83530b60e38939f1ba1b34b08833a498c93e92b2529a4af2933157d0097',
      'section':'14.6','example':'14.1','file_pages':[16,17,18,19,20,21],
      'printed_pages':['14-15','14-16','14-17','14-18','14-19','14-20'],
      'complete_lesson_reviewed':False}
    current=before_pulley_constraint((ROOT/PAGE).read_bytes())
    prior=before_contact(current)
    assert digest(previous_page(prior))==r['previous_page_sha256']
    expected={p:digest((ROOT/p).read_bytes()) for p in ASSETS}
    expected[PAGE]=digest(prior)
    assert r['resources']==expected
    assert r['scope']=={'status':'partial','other_lessons_upgraded':False,'student_attainment':False,
                        'full_video_reviewed':False,'general_3d_model':False}
    assert r['activity']=={'x1_m':1,'u1_j':27,'energies_j':[0,1,2,3,4,6,8],
                           'barrier_j':4,'browser_passed':8,'browser_spec':'tests/browser/university-potential-diagram.spec.js'}
    walk=read(WALK)
    row=next(a for a in walk['lesson_audits'] if a['lesson']==25)
    assert walk['potential_diagram_review']==REVIEW and row['status']=='partial'
    assert row['attainment_claim'] is False and walk['coverage_percentage'] is None
    for width,image in zip([1280,320],r['images'],strict=True):
        path=f'docs/assessments/evidence/potential-diagram-{width}.png'
        raw=(ROOT/path).read_bytes()
        assert raw[:8]==bytes.fromhex('89504e470d0a1a0a')
        assert image=={'path':path,'sha256':digest(raw),'viewport_css_px':width,'actually_viewed':True,
                       'pixel_width':struct.unpack('>I',raw[16:20])[0]}
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and p['site_files_modified'] is False
        assert p['matching_public_resources']==len(r['resources']) and p['public_browser_passed']==4
        assert p['full_check']=='passed'
    return True


if __name__=='__main__':
    check()
    print('Potential diagram: source, historical page, scope and resources checked.')
