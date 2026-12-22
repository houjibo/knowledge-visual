import hashlib
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from volume_responsive_history import before_volume_responsive_layout

PAGE = 'math/topics/volume/index.html'
REVIEWED_SHA256 = '066dba31115c2c3ec18eef500be04ca5e3628700a029165ee931da09f690f220'


class VolumeResponsiveHistoryTest(unittest.TestCase):
    def test_layout_update_reverses_to_reviewed_page_bytes(self):
        current = (ROOT / PAGE).read_bytes()
        restored = before_volume_responsive_layout(current)
        self.assertEqual(hashlib.sha256(restored).hexdigest(), REVIEWED_SHA256)

    def test_changed_responsive_source_is_rejected(self):
        current = (ROOT / PAGE).read_bytes().replace(b'min-height: 42px', b'min-height: 43px', 1)
        with self.assertRaises(AssertionError):
            before_volume_responsive_layout(current)


if __name__ == '__main__':
    unittest.main()
