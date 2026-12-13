import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_middle_sound_scope import SOURCE,MATERIAL,read,check_source,check_material
class SoundScopeTest(unittest.TestCase):
    def bad_source(self,change):
        d=read(SOURCE);change(d)
        with self.assertRaises(AssertionError):check_source(d)
    def bad_material(self,change):
        d=read(MATERIAL);change(d)
        with self.assertRaises(AssertionError):check_material(d,read(SOURCE),bind_bytes=False)
    def test_dated_source_and_material(self):check_material(read(MATERIAL),read(SOURCE),bind_bytes=False)
    def test_source_does_not_assign_credit(self):self.bad_source(lambda d:d['content'][0].update(material_status='partial'))
    def test_school_mirror_not_national_identity(self):self.bad_source(lambda d:d['source'].update(national_same_file_publication_verified=True))
    def test_selected_comparison_not_whole_edition(self):self.bad_source(lambda d:d['historical_comparison'].update(whole_edition_comparison_complete=True))
    def test_whole_theme_source_not_narrowed_to_sound(self):self.bad_source(lambda d:d['academic'][0].update(scope='sound only'))
    def test_source_page_must_be_viewed(self):self.bad_source(lambda d:d['source']['page_images_actually_viewed'][0].update(actually_viewed=False))
    def test_no_duplicate_content_identity(self):self.bad_source(lambda d:d['content'][1].update(locator='2.3.1'))
    def test_noise_control_not_inferred_from_other_modes(self):self.bad_material(lambda d:d['content'][1]['diagnostics'][3].update(status='partial'))
    def test_corrected_finite_quiz_not_first_attempt_history(self):self.bad_material(lambda d:d['operation_limits'].update(finite_quiz_preserves_first_attempt_history=True))
    def test_simulation_not_physical_experiment(self):self.bad_material(lambda d:d['boundaries'].update(real_physical_experiment_observed=True))
    def test_normal_count_cannot_include_skips(self):self.bad_material(lambda d:d['validation']['package_normal']['stats'].update(skipped=1))
    def test_unviewed_material_image(self):self.bad_material(lambda d:d['image_reviews'][0].update(actually_viewed=False))
    def test_root_width_does_not_erase_panel_clipping(self):self.bad_material(lambda d:d['supplementary_review']['probe']['focused']['panel'].update(scrollWidth=278))
    def test_legacy_timestamp_not_boolean(self):self.bad_material(lambda d:d['flows'][0]['observed']['states'][10].update(stored='{"sound":true}'))
    def test_dated_loaded_flow_consistency(self):self.bad_material(lambda d:d['loaded_sha256'].update({'physics/middle/sound.html':'0'*64}))
    def test_selected_material_not_whole_theme_mapping(self):self.bad_material(lambda d:d['boundaries'].update(whole_motion_theme_mapped=True))
    def test_injected_flow_not_native(self):self.bad_material(lambda d:d['flows'][0].update(faultInjection=True))
if __name__=='__main__':unittest.main()
