import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_computer_count_rebinding import RECORD, check_rebound_material, check_rebound_runtime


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


if __name__ == '__main__':
    unittest.main()
