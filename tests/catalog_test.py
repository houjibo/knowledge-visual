"""Validate generated catalog identity, aliases, and stale detection."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / 'scripts/build_topic_catalog.py'


class CatalogTest(unittest.TestCase):
    def test_aliases_and_stale_detection(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            files = {
                'index.html': '<title>首页</title><a href="math/index.html">数学</a><a href="computer/index.html">计算机</a><a href="ai/index.html">人工智能</a><a href="simulation-world/index.html">模拟世界</a><a href="computer-ai/index.html">旧学科</a>',
                'math/index.html': '<title>数学</title><a href="topics/addition/">加法 <span>G1</span></a>'
                                   '<a href="topics/addition/index.html">计算</a>',
                'math/topics/addition/index.html': '<title>10以内加减法</title>',
                'math/middle/index.html': '<a href="addition.html">初中加法</a>',
                'math/middle/addition.html': '<title>10以内加减法</title>',
                'computer/index.html': '<title>计算机</title><a href="primary/index.html">小学</a>',
                'computer/primary/index.html': '<a href="robot-algorithms.html">指令算法</a>',
                'computer/primary/robot-algorithms.html': '<title>指令小机器人</title>',
                'ai/index.html': '<title>人工智能</title><a href="primary/index.html">小学</a><a href="high/index.html">高中</a>',
                'ai/primary/index.html': '<a href="feature-classification-lab.html">小学人工智能 特征分类线索</a>',
                'ai/primary/feature-classification-lab.html': '<title>特征线索分类实验室 · 小学人工智能</title>',
                'ai/high/index.html': '<a href="classifier-lab.html">机器学习 分类边界</a>'
                                      '<a href="train-test-generalization.html">训练集与测试集实验室</a>',
                'ai/high/classifier-lab.html': '<title>分类边界实验室</title><svg><title>合成样本分类图</title></svg>',
                'ai/high/train-test-generalization.html': '<title>训练与测试集实验室 · 高中人工智能</title><svg><title>留出样本与阈值</title></svg>',
                'simulation-world/index.html': '<title>模拟世界</title><a href="solar-system.html">太阳系模拟</a><a href="gear-transmission.html">机械传动 · 工业应用</a>',
                'simulation-world/solar-system.html': '<title>太阳系模拟 · 模拟世界</title>',
                'simulation-world/gear-transmission.html': '<title>齿轮传动模拟 · 模拟世界</title>',
                'computer-ai/index.html': '<title>旧学科</title><a href="../computer/index.html">计算机</a>',
            }
            for name, content in files.items():
                file = root / name
                file.parent.mkdir(parents=True, exist_ok=True)
                file.write_text(content, encoding='utf-8')
            output = root / 'catalog.js'
            (root / 'scripts').mkdir()
            (root / 'scripts/topic_search_keywords.json').write_text(json.dumps({
                'ai/high/train-test-generalization.html': ['训练集', '留出测试集'],
            }, ensure_ascii=False))
            subprocess.run([sys.executable, str(SCRIPT), '--root', str(root), '--output', str(output)], check=True)
            data = output.read_text(encoding='utf-8').split('window.KV_TOPIC_CATALOG = ', 1)[1].rsplit(';', 1)[0]
            entries = json.loads(data)
            self.assertEqual(len(entries), 8)  # identical titles must not merge
            primary = next(x for x in entries if x['subject'] == 'math' and x['stage'] == 'primary')
            self.assertEqual(primary['title'], '10以内加减法')
            self.assertIn('加法 G1', primary['aliases'])
            self.assertIn('计算', primary['aliases'])
            robot = next(x for x in entries if x['subject'] == 'computer')
            self.assertEqual(robot['stage'], 'primary')
            self.assertIn('指令算法', robot['aliases'])
            classifier = next(x for x in entries if x['subject'] == 'ai')
            self.assertEqual(classifier['stage'], 'high')
            self.assertIn('机器学习 分类边界', classifier['aliases'])
            self.assertEqual(classifier['title'], '分类边界实验室')
            train_test = next(x for x in entries if x['path'] == 'ai/high/train-test-generalization.html')
            self.assertEqual(train_test['subject'], 'ai')
            self.assertEqual(train_test['stage'], 'high')
            self.assertEqual(train_test['title'], '训练与测试集实验室 · 高中人工智能')
            self.assertEqual(train_test['keywords'], ['训练集', '留出测试集'])
            self.assertNotIn('keywords', classifier)
            self.assertIn('训练集与测试集实验室', train_test['aliases'])
            feature_classification = next(x for x in entries if x['path'] == 'ai/primary/feature-classification-lab.html')
            self.assertEqual(feature_classification['subject'], 'ai')
            self.assertEqual(feature_classification['stage'], 'primary')
            self.assertIn('小学人工智能 特征分类线索', feature_classification['aliases'])
            solar_system = next(x for x in entries if x['path'] == 'simulation-world/solar-system.html')
            self.assertEqual(solar_system['subject'], 'simulation-world')
            self.assertIsNone(solar_system['stage'])
            self.assertIn('太阳系模拟', solar_system['aliases'])
            gear_transmission = next(x for x in entries if x['path'] == 'simulation-world/gear-transmission.html')
            self.assertEqual(gear_transmission['subject'], 'simulation-world')
            self.assertIsNone(gear_transmission['stage'])
            self.assertIn('机械传动 · 工业应用', gear_transmission['aliases'])
            self.assertNotIn('computer-ai', {x['subject'] for x in entries})
            subprocess.run([sys.executable, str(SCRIPT), '--root', str(root), '--check', str(output)], check=True, capture_output=True)
            (root / 'math/index.html').write_text('<a href="topics/addition/">新名称</a>', encoding='utf-8')
            stale = subprocess.run([sys.executable, str(SCRIPT), '--root', str(root), '--check', str(output)], capture_output=True)
            self.assertNotEqual(stale.returncode, 0)
            self.assertIn(b'stale', stale.stderr)

    def test_invalid_explicit_keywords_are_rejected(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / 'math').mkdir()
            (root / 'math/topic.html').write_text('<title>主题</title>')
            (root / 'scripts').mkdir()
            file = root / 'scripts/topic_search_keywords.json'
            for data in ([], {'missing.html': ['线索']}, {'math/topic.html': []},
                         {'math/topic.html': ['重复', '重复']}, {'math/topic.html': [' ']},
                         {'math/topic.html': [1]}):
                with self.subTest(data=data):
                    file.write_text(json.dumps(data, ensure_ascii=False))
                    result = subprocess.run([sys.executable, str(SCRIPT), '--root', str(root), '--output', str(root / 'catalog.js')], capture_output=True)
                    self.assertNotEqual(result.returncode, 0)
                    self.assertIn(b'Search keywords must', result.stderr)


if __name__ == '__main__':
    unittest.main()
