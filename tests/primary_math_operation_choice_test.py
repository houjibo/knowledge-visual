import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_primary_operation_choice import check, ROOT, REVIEW


class OperationChoiceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_reject_changed_evidence(self):
        for change in (lambda r:r['source'].update(reviewed_file_pages=[21]),
                       lambda r:r['mapping'].update(student_attainment=True),
                       lambda r:r['activity'].update(problems=4),
                       lambda r:r['images'][0].update(actually_viewed=False),
                       lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64})):
            r=json.loads((ROOT/REVIEW).read_text())
            change(r)
            with self.assertRaises(AssertionError):
                check(r)


if __name__ == '__main__':
    unittest.main()
