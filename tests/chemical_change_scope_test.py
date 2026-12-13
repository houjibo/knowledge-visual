import sys, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_chemical_change_scope import SOURCE, MATERIAL, read, check_source, check_material


class ChemicalChangeScopeTest(unittest.TestCase):
    def bad_source(self, change):
        data = read(SOURCE); change(data)
        with self.assertRaises(AssertionError): check_source(data)

    def bad_material(self, change):
        data = read(MATERIAL); change(data)
        with self.assertRaises(AssertionError): check_material(data, read(SOURCE), bind_bytes=False)

    def test_reviewed_record(self): check_material(read(MATERIAL), read(SOURCE), bind_bytes=False)
    def test_school_file_not_national_identity(self): self.bad_source(lambda d: d['source'].update(national_same_file_publication_verified=True))
    def test_fresh_success_not_rewrite_old_403(self): self.bad_source(lambda d: d['historical_composition_record'].update(recorded_school_status=200))
    def test_content_diff_not_identical(self): self.bad_source(lambda d: d['historical_comparison'].update(selected_content_identical=True))
    def test_writing_already_in_old_academic(self): self.bad_source(lambda d: d['historical_comparison'].update(academic_2_writing_required_in_both=False))
    def test_selected_comparison_not_whole_edition(self): self.bad_source(lambda d: d['historical_comparison'].update(whole_edition_compared=True))
    def test_no_source_material_credit(self): self.bad_source(lambda d: d['content'][2].update(material_status='partial'))
    def test_mandatory_experiment_not_removed(self): self.bad_source(lambda d: d['content'].pop(5))
    def test_source_image_actually_viewed(self): self.bad_source(lambda d: d['source']['page_images_actually_viewed'][0].update(actually_viewed=False))
    def test_fractional_success_not_erased(self): self.bad_material(lambda d: d['diagnostic_flows'][0]['states'][0].update(balanceFeedback='输入无效'))
    def test_fractional_entries_not_reported_as_integers(self): self.bad_material(lambda d: d['diagnostic_flows'][0]['states'][0].update(coefficients=['2', '1', '2']))
    def test_false_completion_still_open(self): self.bad_material(lambda d: d['operation_limits'].update(three_fractional_problems_store_completion=False))
    def test_timestamp_not_boolean(self): self.bad_material(lambda d: d['diagnostic_flows'][0]['states'][1].update(stored='{"06-equation":true}'))
    def test_given_worked_example_not_independent_answer(self): self.bad_material(lambda d: d['operation_limits'].update(automatic_calculation_requires_learner_unknown_answer=True))
    def test_weighted_mass_not_correct_M_label(self): self.bad_material(lambda d: d['operation_limits'].update(coefficient_weighted_mass_labeled_M=False))
    def test_missing_burning_material_stays_page_scoped(self): self.bad_material(lambda d: d['content'][5].update(status='partial'))
    def test_academic_scope_not_whole_theme_attainment(self): self.bad_material(lambda d: d['academic'][1].update(real_learner_attainment=True))
    def test_root_width_not_canvas_readability(self): self.bad_material(lambda d: d['operation_limits'].update(small_canvas_text_fully_accepted=True))
    def test_loaded_resource_set_not_fictitious_css(self): self.bad_material(lambda d: d['loaded_sha256'].update({'chemistry/middle/assets/common.css': '0' * 64}))
    def test_native_not_injected(self): self.bad_material(lambda d: d['flows'][0].update(faultInjection=True))
    def test_unviewed_material_image(self): self.bad_material(lambda d: d['image_reviews'][0].update(actually_viewed=False))
    def test_package_skips_not_normal_success(self): self.bad_material(lambda d: d['validation']['package_normal']['stats'].update(skipped=1))
    def test_full_check_not_inferred_from_targeted(self): self.bad_material(lambda d: d['validation'].update(default_full_executed_this_slice=True))
    def test_static_audit_not_runtime_repair(self): self.bad_material(lambda d: d['boundaries'].update(current_page_repaired_by_audit=True))


if __name__ == '__main__': unittest.main()
