import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_computer_count_rebinding import (
    DISCRETE_PAGE,
    DISCRETE_PRIOR,
    DISCRETE_REBIND,
    RECORD,
    check_rebound_material,
    check_rebound_runtime,
    previous_discrete_mode_controls_page,
)


class ComputerCountRebindingTest(unittest.TestCase):
    def test_record_and_reversible_changes(self):
        record = json.loads((ROOT / RECORD).read_text())
        self.assertEqual(len(record['files']), 8)
        self.assertEqual((record['browser']['passed'], record['browser']['skipped']), (171, 5))
        self.assertEqual((record['browser']['unexpected'], record['browser']['flaky']), (0, 0))
        for name, row in record['files'].items():
            check_rebound_material(ROOT, name, row['previous_sha256'])
        for name, row in record['runtime_files'].items():
            check_rebound_runtime(ROOT, name, row['previous_sha256'])

    def test_changed_test_cannot_be_rebound_as_count_only(self):
        record = json.loads((ROOT / RECORD).read_text())
        name, row = next(iter(record['files'].items()))
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / RECORD).parent.mkdir(parents=True)
            (root / name).parent.mkdir(parents=True)
            raw = (ROOT / name).read_bytes() + b'\n// changed behavior\n'
            (root / name).write_bytes(raw)
            row['current_sha256'] = hashlib.sha256(raw).hexdigest()
            (root / RECORD).write_text(json.dumps(record))
            with self.assertRaises(AssertionError):
                check_rebound_material(root, name, row['previous_sha256'])

    def test_discrete_mode_accessibility_rebind_is_limited_to_reviewed_controls(self):
        record = json.loads((ROOT / DISCRETE_REBIND).read_text())
        raw = (ROOT / DISCRETE_PAGE).read_bytes()
        self.assertEqual(hashlib.sha256(previous_discrete_mode_controls_page(raw)).hexdigest(), DISCRETE_PRIOR)
        self.assertEqual(hashlib.sha256(raw).hexdigest(), record['current_page_sha256'])
        check_rebound_material(ROOT, DISCRETE_PAGE, DISCRETE_PRIOR)

    def test_discrete_mode_rebind_rejects_changes_outside_its_markup_boundary(self):
        record = json.loads((ROOT / DISCRETE_REBIND).read_text())
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            page = root / DISCRETE_PAGE
            page.parent.mkdir(parents=True, exist_ok=True)
            page.write_bytes((ROOT / DISCRETE_PAGE).read_bytes() + b'\n<!-- outside the mode-control change -->\n')
            test_path = root / record['browser_test']
            test_path.parent.mkdir(parents=True, exist_ok=True)
            test_path.write_bytes((ROOT / record['browser_test']).read_bytes())
            image_path = root / record['visual']['image']
            image_path.parent.mkdir(parents=True, exist_ok=True)
            image_path.write_bytes((ROOT / record['visual']['image']).read_bytes())
            record_path = root / DISCRETE_REBIND
            record_path.parent.mkdir(parents=True, exist_ok=True)
            record_path.write_text(json.dumps(record))
            with self.assertRaisesRegex(AssertionError, 'page changed beyond reviewed rebind'):
                check_rebound_material(root, DISCRETE_PAGE, DISCRETE_PRIOR)


if __name__ == '__main__':
    unittest.main()
