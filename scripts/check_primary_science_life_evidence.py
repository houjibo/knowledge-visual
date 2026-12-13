"""Validate finite life-material records; source identity and learner attainment stay separate."""
import json
from hashlib import sha256
from pathlib import Path
from check_primary_science_life_source import check_life_source,read as source_read
ROOT=Path(__file__).resolve().parents[1]
MATERIAL='docs/assessments/primary-science-life-observation-materials-2026-12-13.json'
PREFIX='docs/plans/curriculum-crosswalks/primary-science-grade12-life-ce25'
# New teaching bytes require a new reviewed record and an explicit route change; preserve this record.
CURRENT_REVIEW=MATERIAL
FILES={'science/index.html','science/living-things.html','science/assets/common.js','science/assets/life-observation-model.js','science/assets/life-observation.js'}
STATES={'unanswered','wrong-features','sunflower-picture','ginkgo-picture','cat-picture','sparrow-picture','plant-pair','animal-pair','comparison-result','comparison-revoked'}
def read(path):return json.loads((ROOT/path).read_text())
def check_material(review,bind_bytes=True):
    assert review['scope']=='grade12-concept5-four-given-observations'
    assert len(review['observed_revision'])==40 and review['errors']==[]
    assert set(review['loaded_sha256'])==FILES
    for file,digest in review['loaded_sha256'].items():
        assert len(digest)==64
        if bind_bytes:assert sha256((ROOT/file).read_bytes()).hexdigest()==digest,file
    source_path=ROOT/'docs/assessments'/review['source']['path']
    assert sha256(source_path.read_bytes()).hexdigest()==review['source']['sha256']
    model=review['model_validation'];assert model['independent_name_group_feature_combinations']==3840
    assert (model['cat_visible_feet'],model['bird_visible_feet'])==(4,2)
    assert model['first_check_separate_from_current'] is True and model['comparison_scope']=='these-two-only' and model['free_text_automatically_scored'] is False
    bounds=review['boundaries'];assert bounds==dict(real_multisensory_observation=False,sense_organ_protection=False,inquiry_interest_measured=False,independent_field_identification=False,all_seventeen_science_pages_audited=False,national_attainment_claim=False,page_progress_written_by_observation=False)
    flows=review['flows'];assert len(flows)==2 and {f['width'] for f in flows}=={320,1280}
    for flow in flows:
        assert flow['before']==flow['after']==review['observed_revision'] and flow['normalNative'] and not flow['faultInjection']
        assert {x['path']:x['sha256'] for x in flow['loaded']}==review['loaded_sha256']
        assert flow['observed']['geometry']==dict(viewport=flow['width'],rootScroll=flow['width'])
        records={x['label']:x for x in flow['observed']['states']}
        assert records['unanswered']['name']==records['unanswered']['group']=='' and records['unanswered']['features']==[]
        assert records['wrong-features']['correct']=='false' and '首次核对正确 0/4' in records['wrong-features']['first']
        for specimen in ['sunflower','ginkgo','cat','sparrow']:assert records[specimen+'-checked']['correct']=='true'
        assert records['comparison-checked']['comparisonCorrect']=='true' and '首次核对正确 3/4' in records['comparison-checked']['first']
        assert records['comparison-revoked']['comparisonCorrect']=='false' and '3/4' in records['comparison-revoked']['progress']
        assert flow['observed']['retention']['reloadNewRound'] is True and flow['observed']['retention']['note'].strip()
    images=review['image_reviews'];assert len(images)==20 and {(i['width'],i['state']) for i in images}=={(w,s) for w in [320,1280] for s in STATES}
    assert all(i['actually_viewed'] is True and len(i['sha256'])==64 and i['review'].strip() for i in images)
    local=review['local_validation'];assert (local['new_browser'],local['related_total'],local['unexpected'],local['skipped'],local['flaky'],local['site_files'])==(20,24,0,0,0,736)
    normal=local['package_normal'];assert normal['before']==normal['after']==dict(schema_version=1,revision=review['observed_revision'],site_files_modified=False)
    assert tuple(normal['stats'][k] for k in ['expected','unexpected','skipped','flaky'])==(20,0,0,0)
    native=local['package_native'];assert native['observed_revision']==review['observed_revision'] and len(native['flows'])==2 and native['images']==[] and native['errors']==[]
    assert {f['width'] for f in native['flows']}=={320,1280}
    assert all(f['before']==f['after']==review['observed_revision'] and {x['path']:x['sha256'] for x in f['loaded']}==review['loaded_sha256'] and f['normalNative'] and not f['faultInjection'] for f in native['flows'])
def check_mapping(source,content,academic,review):
    check_life_source(source)
    for data,original,statuses,dimension in [(content,source['content_requirements'],['partial']*3+['unmapped'],'content-requirement'),(academic,source['academic_requirements'],['partial']*2+['unmapped']*2,'academic-requirement')]:
        assert data['source_id']==source['source_id'] and data['grade_band']=='1–2' and data['dimension']==dimension
        assert data['material_review']==CURRENT_REVIEW and data['material_review_sha256']==sha256((ROOT/CURRENT_REVIEW).read_bytes()).hexdigest()
        assert data['boundaries']==dict(complete_coverage=False,learner_attainment=False,statuses_describe_finite_material_only=True)
        assert len(data['requirements'])==4
        for row,prior,status in zip(data['requirements'],original,statuses):
            assert row['id']==prior['id'] and row['printed_page']==prior['printed_page'] and row['semantic_actions']==prior['semantic_actions'] and row['meaning']==prior['meaning']
            assert row['status']==status and row['evidence']==(['science/living-things.html'] if status=='partial' else []) and row['remaining'].strip()
            assert row['objective']==prior['meaning'] and row['gap']==row['remaining'] and row['next_step'].strip()
            if dimension=='content-requirement':assert row['source_ordinal']==prior['source_ordinal'] and row['learning_content']==prior['learning_content']
            else:assert row['paragraph_ordinal']==prior['paragraph_ordinal'] and row['source_has_paragraph_number'] is False
    assert academic['non_additive_with']==content['id']
    assert academic['companion_map']=='primary-science-grade12-life-ce25.json' and content['companion_academic_map']=='primary-science-grade12-life-ce25-academic.json'
    for row,prior,statuses in zip(academic['requirements'],source['academic_requirements'],[['partial','partial','unmapped'],['partial','partial'],['unmapped']*3,['unmapped']*2]):
        assert [c['key'] for c in row['diagnostic_checks']]==prior['semantic_actions']
        assert [c['status'] for c in row['diagnostic_checks']]==statuses
        assert [c['evidence'] for c in row['diagnostic_checks']]==[(['science/living-things.html'] if s=='partial' else []) for s in statuses]
    assert review['boundaries']['real_multisensory_observation'] is False and review['boundaries']['inquiry_interest_measured'] is False

def check_primary_life_evidence():
    review=read(CURRENT_REVIEW);check_material(review);check_mapping(source_read(),read(PREFIX+'.json'),read(PREFIX+'-academic.json'),review)
if __name__=='__main__':
    check_primary_life_evidence();print('Life materials: 3 content partial / 1 unmapped, 2 academic partial / 2 unmapped; exact reviewed bytes, native corrections and inquiry boundaries retained.')
