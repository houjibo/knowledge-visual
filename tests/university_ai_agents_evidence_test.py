import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
from check_university_ai_agents import check, ROOT, REVIEW


class AgentEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_reject_overclaims(self):
        for change in (
            lambda r: r['boundary'].update(student_attainment=True),
            lambda r: r['source'].update(reviewed_pdf_pages=[5]),
            lambda r: r['topics'][0].update(status='verified'),
            lambda r: r['illustrative_outcomes'][1].update(status='verified'),
            lambda r: r['resources'].update({REVIEW:'0'*64}),
        ):
            r=json.loads((ROOT/REVIEW).read_text())
            change(r)
            with self.assertRaises(AssertionError):
                check(r)


if __name__ == '__main__':
    unittest.main()
