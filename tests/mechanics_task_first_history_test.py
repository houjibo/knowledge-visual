import hashlib
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from mechanics_task_first_history import before_mechanics_task_first


class MechanicsTaskFirstHistoryTest(unittest.TestCase):
    def test_disclosure_layer_can_be_removed_to_restore_the_round11_page(self):
        page = (ROOT / 'physics/uni/mechanics.html').read_bytes()
        prior = before_mechanics_task_first(page)
        self.assertEqual(hashlib.sha256(prior).hexdigest(), '615db24f961a6f21cfdcbdc89c04826290d8bf1bbefe9aba89e4fbcf87641082')

    def test_missing_or_duplicated_style_marker_is_rejected(self):
        page = (ROOT / 'physics/uni/mechanics.html').read_bytes()
        with self.assertRaisesRegex(AssertionError, 'task-first style'):
            before_mechanics_task_first(page.replace(b'mechanics-task-first:style:start', b'mechanics-task-first:style:gone', 1))
        duplicated = page.replace(b'</style>', b'  /* mechanics-task-first:style:start */\n  /* mechanics-task-first:style:end */\n</style>')
        with self.assertRaisesRegex(AssertionError, 'task-first style'):
            before_mechanics_task_first(duplicated)


if __name__ == '__main__':
    unittest.main()
