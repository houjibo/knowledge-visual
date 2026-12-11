"""Reject the particular edition, dimension and audience mistakes found in the source review."""

from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_primary_information_scope import ACTIVITIES, SOURCE, check_activities, check_sources, read


class PrimaryInformationScopeTest(unittest.TestCase):
    def test_reviewed_snapshot(self):
        check_sources(read(SOURCE))
        check_activities(read(ACTIVITIES))

    def test_secondary_layout_cannot_set_current_denominator(self):
        source = read(SOURCE)
        source['current']['current_official_content_denominator'] = 50
        with self.assertRaises(AssertionError):
            check_sources(source)

    def test_cross_disciplinary_scenes_do_not_count_as_module_content(self):
        source = read(SOURCE)
        source['historical']['summary']['numbered_content'] += 12
        with self.assertRaises(AssertionError):
            check_sources(source)

    def test_middle_school_simulation_is_not_a_primary_topic(self):
        evidence = read(ACTIVITIES)
        evidence['primary_topics'].append('webpage-publishing.html')
        with self.assertRaises(AssertionError):
            check_activities(evidence)

    def test_prior_reset_observation_stays_bound_to_its_observed_behavior(self):
        evidence = read(ACTIVITIES)
        row = next(flow for flow in evidence['flows'] if flow['key'] == 'robot')
        row['observed']['afterReset'] = row['observed']['pupilCorrection']
        with self.assertRaises(AssertionError):
            check_activities(evidence)


if __name__ == '__main__':
    unittest.main()
