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
    DISCRETE_AUTHORING_REBIND,
    DISCRETE_KEYBOARD_REBIND,
    RECORD,
    check_rebound_material,
    check_rebound_runtime,
    previous_search_strategies_disclosure_material,
    SEARCH_STRATEGIES_DISCLOSURE_PATH,
    SEARCH_STRATEGIES_DISCLOSURE_PRIOR,
    SEARCH_STRATEGIES_CONTROLLER_PATH,
    SEARCH_STRATEGIES_CONTROLLER_PRIOR,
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
        mode_record = json.loads((ROOT / DISCRETE_REBIND).read_text())
        authoring_record = json.loads((ROOT / DISCRETE_AUTHORING_REBIND).read_text())
        keyboard_record = json.loads((ROOT / DISCRETE_KEYBOARD_REBIND).read_text())
        raw = (ROOT / DISCRETE_PAGE).read_bytes()
        self.assertEqual(mode_record['previous_page_sha256'], DISCRETE_PRIOR)
        self.assertEqual(authoring_record['previous_page_sha256'], mode_record['current_page_sha256'])
        self.assertEqual(keyboard_record['previous_page_sha256'], authoring_record['current_page_sha256'])
        self.assertEqual(hashlib.sha256(raw).hexdigest(), keyboard_record['current_page_sha256'])
        check_rebound_material(ROOT, DISCRETE_PAGE, DISCRETE_PRIOR)

    def test_graph_keyboard_rebind_preserves_the_prior_material_chain(self):
        mode_record = json.loads((ROOT / DISCRETE_REBIND).read_text())
        authoring_record = json.loads((ROOT / DISCRETE_AUTHORING_REBIND).read_text())
        keyboard_record = json.loads((ROOT / DISCRETE_KEYBOARD_REBIND).read_text())
        raw = (ROOT / DISCRETE_PAGE).read_bytes()
        self.assertEqual(authoring_record['previous_page_sha256'], mode_record['current_page_sha256'])
        self.assertEqual(keyboard_record['previous_page_sha256'], authoring_record['current_page_sha256'])
        self.assertEqual(hashlib.sha256(raw).hexdigest(), keyboard_record['current_page_sha256'])
        check_rebound_material(ROOT, DISCRETE_PAGE, DISCRETE_PRIOR)
        check_rebound_material(ROOT, DISCRETE_PAGE, authoring_record['previous_page_sha256'])
        check_rebound_material(ROOT, DISCRETE_PAGE, authoring_record['current_page_sha256'])

    def test_discrete_rebind_rejects_unrecorded_snapshot_hash(self):
        with self.assertRaisesRegex(AssertionError, 'not in reviewed material chain'):
            check_rebound_material(ROOT, DISCRETE_PAGE, '1' * 64)

    def test_search_strategies_progressive_disclosure_reconstructs_reviewed_material(self):
        for path, expected in [
            (SEARCH_STRATEGIES_DISCLOSURE_PATH, SEARCH_STRATEGIES_DISCLOSURE_PRIOR),
            (SEARCH_STRATEGIES_CONTROLLER_PATH, SEARCH_STRATEGIES_CONTROLLER_PRIOR),
        ]:
            raw = (ROOT / path).read_bytes()
            prior = previous_search_strategies_disclosure_material(path, raw)
            self.assertEqual(hashlib.sha256(prior).hexdigest(), expected)
            changed = previous_search_strategies_disclosure_material(path, raw + b'\n// outside reviewed UI change\n')
            self.assertNotEqual(hashlib.sha256(changed).hexdigest(), expected)

    def test_discrete_mode_rebind_rejects_changes_outside_its_markup_boundary(self):
        record = json.loads((ROOT / DISCRETE_REBIND).read_text())
        authoring_record = json.loads((ROOT / DISCRETE_AUTHORING_REBIND).read_text())
        keyboard_record = json.loads((ROOT / DISCRETE_KEYBOARD_REBIND).read_text())
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            page = root / DISCRETE_PAGE
            page.parent.mkdir(parents=True, exist_ok=True)
            page.write_bytes((ROOT / DISCRETE_PAGE).read_bytes() + b'\n<!-- outside the mode-control change -->\n')
            for entry in (record, authoring_record, keyboard_record):
                test_path = root / entry['browser_test']
                test_path.parent.mkdir(parents=True, exist_ok=True)
                test_path.write_bytes((ROOT / entry['browser_test']).read_bytes())
                image_path = root / entry['visual']['image']
                image_path.parent.mkdir(parents=True, exist_ok=True)
                image_path.write_bytes((ROOT / entry['visual']['image']).read_bytes())
            for name, entry in ((DISCRETE_REBIND, record), (DISCRETE_AUTHORING_REBIND, authoring_record), (DISCRETE_KEYBOARD_REBIND, keyboard_record)):
                record_path = root / name
                record_path.parent.mkdir(parents=True, exist_ok=True)
                record_path.write_text(json.dumps(entry))
            with self.assertRaisesRegex(AssertionError, 'page changed beyond reviewed rebind'):
                check_rebound_material(root, DISCRETE_PAGE, DISCRETE_PRIOR)


if __name__ == '__main__':
    unittest.main()
