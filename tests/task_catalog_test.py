"""Validate the explicit homepage task index and stale-target rejection."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / 'scripts/build_task_catalog.py'


class TaskCatalogTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.page = self.root / 'math/middle/quadratic-function.html'
        self.page.parent.mkdir(parents=True)
        self.page.write_text(
            '<title>二次函数 - 初中数学九年级</title>'
            '<section id="quadraticPlot"><h2>二次函数描点与对称轴</h2></section>',
            encoding='utf-8')
        self.index = self.root / 'docs/plans/interaction-redesign/task-index.json'
        self.index.parent.mkdir(parents=True)
        self.write_index([{
            'path': 'math/middle/quadratic-function.html#quadraticPlot',
            'title': '二次函数描点与对称轴',
            'aliases': ['二次函数描点', '描点'],
        }])
        self.output = self.root / 'assets/task-catalog.js'

    def tearDown(self):
        self.temp.cleanup()

    def write_index(self, tasks):
        self.index.write_text(json.dumps({'schema_version': 1, 'tasks': tasks}, ensure_ascii=False),
                              encoding='utf-8')

    def run_builder(self, *args):
        return subprocess.run([sys.executable, str(SCRIPT), '--root', str(self.root), *args],
                              capture_output=True, text=True)

    def test_builds_direct_task_link_and_detects_stale_page(self):
        built = self.run_builder('--output', str(self.output))
        self.assertEqual(built.returncode, 0, built.stderr)
        source = self.output.read_text(encoding='utf-8')
        self.assertIn('window.KV_TASK_CATALOG = ', source)
        entries = json.loads(source.split('window.KV_TASK_CATALOG = ', 1)[1].rsplit(';', 1)[0])
        self.assertEqual(entries, [{
            'path': 'math/middle/quadratic-function.html#quadraticPlot',
            'title': '二次函数描点与对称轴',
            'subject': 'math',
            'stage': 'middle',
            'aliases': ['二次函数描点', '描点'],
            'kind': 'task',
        }])
        checked = self.run_builder('--check', str(self.output))
        self.assertEqual(checked.returncode, 0, checked.stderr)
        self.page.write_text(self.page.read_text(encoding='utf-8').replace('quadraticPlot', 'renamed'),
                             encoding='utf-8')
        stale = self.run_builder('--check', str(self.output))
        self.assertNotEqual(stale.returncode, 0)
        self.assertIn('Task target must be a titled section or details element and exist exactly once', stale.stderr)

        self.page.write_text(
            '<title>二次函数 - 初中数学九年级</title>'
            '<section id="quadraticPlot"><h2>二次函数描点与对称轴</h2></section>'
            '<section id="quadraticPlot"><h2>重复描点</h2></section>', encoding='utf-8')
        duplicate_anchor = self.run_builder('--check', str(self.output))
        self.assertNotEqual(duplicate_anchor.returncode, 0)
        self.assertIn('Task target must be a titled section or details element and exist exactly once', duplicate_anchor.stderr)

    def test_builds_direct_task_link_to_titled_details(self):
        self.page.write_text(
            '<title>高中统计</title>'
            '<details id="statistics-sampling-design"><summary>'
            '<h2>自己定抽样方案，再核实际样本</h2></summary>'
            '<fieldset><legend>操作</legend></fieldset></details>', encoding='utf-8')
        self.write_index([{
            'path': 'math/middle/quadratic-function.html#statistics-sampling-design',
            'title': '自己定抽样方案，再核实际样本',
            'aliases': ['抽样方案'],
        }])
        built = self.run_builder('--output', str(self.output))
        self.assertEqual(built.returncode, 0, built.stderr)
        source = self.output.read_text(encoding='utf-8')
        self.assertIn('statistics-sampling-design', source)

    def test_builds_science_and_ai_task_destinations_with_page_metadata(self):
        science = self.root / 'science/sink-float.html'
        science.parent.mkdir(parents=True, exist_ok=True)
        science.write_text(
            '<title>沉与浮</title><section id="sink-float-experiment">'
            '<h2>选择物体，调一调液体密度</h2></section>', encoding='utf-8')
        ai = self.root / 'ai/middle/output-verification.html'
        ai.parent.mkdir(parents=True, exist_ok=True)
        ai.write_text(
            '<title>回答核验实验室</title><section id="claim-verification">'
            '<h2>逐条判断证据关系</h2></section>', encoding='utf-8')
        self.write_index([
            {'path': 'science/sink-float.html#sink-float-experiment',
             'title': '选择物体，调一调液体密度', 'aliases': ['沉浮实验']},
            {'path': 'ai/middle/output-verification.html#claim-verification',
             'title': '逐条判断证据关系', 'aliases': ['证据不足']},
        ])
        built = self.run_builder('--output', str(self.output))
        self.assertEqual(built.returncode, 0, built.stderr)
        source = self.output.read_text(encoding='utf-8')
        self.assertIn('science/sink-float.html#sink-float-experiment', source)
        self.assertIn('ai/middle/output-verification.html#claim-verification', source)

    def test_rejects_title_mismatch_and_duplicate_addresses(self):
        self.write_index([{
            'path': 'math/middle/quadratic-function.html#quadraticPlot',
            'title': '错误标题', 'aliases': [],
        }])
        mismatch = self.run_builder('--output', str(self.output))
        self.assertNotEqual(mismatch.returncode, 0)
        self.assertIn('Task title mismatch', mismatch.stderr)
        duplicate = {
            'path': 'math/middle/quadratic-function.html#quadraticPlot',
            'title': '二次函数描点与对称轴', 'aliases': [],
        }
        self.write_index([duplicate, duplicate])
        repeated = self.run_builder('--output', str(self.output))
        self.assertNotEqual(repeated.returncode, 0)
        self.assertIn('Duplicate task address', repeated.stderr)


if __name__ == '__main__':
    unittest.main()
