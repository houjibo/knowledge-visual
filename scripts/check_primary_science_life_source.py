"""Check selected life-source structure and explicit unknowns; not teaching attainment."""
import json
from hashlib import sha256
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SOURCE='docs/assessments/primary-science-life-grade12-ce25-source-2026-12-12.json'
CONTENT=[('5.1',['animal-and-plant-examples','both-are-living']),('5.2',['common-animal-names','individual-features','shared-animal-features']),('5.2',['common-local-plant-names','plant-features']),('5.5',['identify-sense-organs','organ-functions','protection-actions'])]
ACADEMIC=[['recognize-common-animals-and-plants','describe-external-features','identify-sense-organs'],['compare-external-features','summarize-shared-animal-features'],['multiple-senses','observe-nearby-living-things','external-morphology'],['observation','inquiry-interest']]
def read():return json.loads((ROOT/SOURCE).read_text())
def check_life_source(data):
    assert data['source_id']=='CE25-SCI-G12-LIFE5' and data['grade_band']=='1–2'
    assert data['core_concept']==dict(number=5,title='生命系统的构成层次')
    parent=data['parent'];assert parent['path']=='primary-science-ce25-source-2026-12-12.json'
    assert sha256((ROOT/'docs/assessments'/parent['path']).read_bytes()).hexdigest()==parent['sha256']
    assert len(data['content_requirements'])==len(CONTENT)==4 and len(data['academic_requirements'])==len(ACADEMIC)==4
    for ordinal,(row,(unit,actions)) in enumerate(zip(data['content_requirements'],CONTENT),1):
        assert row['id']==f'CE25-SCI-G12-{unit}-{ordinal}' and row['learning_content']==unit
        assert row['source_ordinal']==ordinal and row['printed_page']==49
        assert row['semantic_actions']==actions and row['meaning'].strip() and row['material_status'] is None
    for ordinal,(row,actions) in enumerate(zip(data['academic_requirements'],ACADEMIC),1):
        assert row['id']==f'CE25-SCI-G12-LIFE5-academic-p{ordinal}' and row['paragraph_ordinal']==ordinal
        assert row['printed_page']==52 and row['source_has_paragraph_number'] is False
        assert row['semantic_actions']==actions and row['meaning'].strip() and row['material_status'] is None
    scans=data['selected_scans'];assert set(scans)=={'49','52','54'}
    for page,count,digest in [('49',90784,'f7be582b425943028abe8151b8a9dccd120c25150d2e720bab9bfe95669b851b'),('52',95700,'9922a2755fc52bef0afba09c005b9a55744876d8632a05817e38b55c695c0a5d'),('54',141572,'6ed757f898980eaaae28b6443d8f689221014be284d3acd17d4222b5d1c0e766')]:
        assert scans[page]['bytes']==count and scans[page]['sha256']==digest and scans[page]['actually_viewed_in_browser'] is True
        assert scans[page]['url'].startswith('https://img.bim99.cn/')
    access=data['source_access'];assert access['whole_official_current_pdf_obtained'] is False and access['last_observed_status']==403
    assert access['used_reproduction']=='https://www.yeyulingfeng.com/449834.html' and access['comparison_article_ai_summary_used'] is False
    historic=data['historical_comparison'];assert (historic['bytes'],historic['pdf_pages'],historic['sha256'])==(37807196,193,'630b2fb082aed2f0b6aaff1cd30cdea530c41459ee0ffd5847e3e07b7324546f')
    assert historic['relevant_printed_pages']==[49,52] and historic['inspected_pdf_pages']==[55,56,58,59]
    assert historic['content_numbered_requirements']==historic['academic_paragraphs']==4 and historic['selected_band_semantically_unchanged'] is True
    expected={'source_organization_only':True,'material_mapping_complete':False,'material_status':None,'national_attainment_denominator':None,'learner_attainment':False,'primary_all_concepts_complete':False,'inquiry_interest_inferred_from_clicks':False,'screen_observation_equals_multisensory_real_object':False,'internal_organ_systems_equal_external_sense_organs':False,'quality_and_required_practices_audited':False}
    assert data['boundaries']==expected
    assert data['candidate_pages']==['science/living-things.html','science/animals.html','science/human-body.html']
    assert all((ROOT/p).is_file() for p in data['candidate_pages'])
if __name__=='__main__':
    check_life_source(read());print('Selected grade1–2 life source: 4 content + 4 academic; material and attainment states remain unknown.')
