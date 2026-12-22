import importlib.util
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('build_site', ROOT / 'scripts/build_site.py')
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)


class ReleaseArtifactTest(unittest.TestCase):
    def test_release_contains_site_but_not_repository_or_backups(self):
        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp) / 'site'
            self.assertGreater(builder.build(output), 300)
            for name in ['index.html', 'favicon.ico', 'assets/topic-catalog.js', 'assets/task-catalog.js',
                         'physics/high/assets/gravitation-model.js',
                         'physics/high/assets/electrostatic-model.js',
                         'math/topics/addition/index.html', 'physics/middle/motion.html',
                         'chemistry/high/mole-concept.html', 'chemistry/high/12-experiment.html',
                         'chemistry/high/assets/lab-safety-model.js', 'science/sink-float.html',
                         'computer/index.html', 'computer/primary/index.html',
                         'computer/primary/robot-algorithms.html', 'computer/primary/repeat-loops.html',
                         'computer/primary/conditional-robot.html',
                         'computer/primary/assets/condition-robot-model.js',
                         'computer/primary/assets/condition-robot.js',
                         'computer/primary/sequential-search.html',
                         'computer/primary/assets/sequential-search-model.js',
                         'computer/primary/assets/sequential-search.js',
                         'computer/primary/safe-sharing.html',
                         'computer/primary/assets/safe-sharing-model.js',
                         'computer/primary/assets/safe-sharing.js',
                         'computer/primary/adjacent-swap-sort.html',
                         'computer/primary/assets/adjacent-swap-sort-model.js',
                         'computer/primary/assets/adjacent-swap-sort.js',
                         'computer/high/index.html',
                         'computer/high/data-workbench.html',
                         'computer/high/assets/data-workbench-model.js',
                         'computer/high/assets/data-workbench.js',
                         'computer/high/information-system.html',
                         'computer/high/assets/information-system-model.js',
                         'computer/high/assets/information-system.js',
                         'computer/high/genai-responsible-use.html',
                         'computer/high/assets/genai-responsible-use-model.js',
                         'computer/high/assets/genai-responsible-use.js',
                         'computer/high/responsible-publishing.html',
                         'computer/high/assets/responsible-publishing-model.js',
                         'computer/high/assets/responsible-publishing.js',
                         'computer/high/device-platform-choice.html',
                         'computer/high/assets/device-platform-choice-model.js',
                         'computer/high/assets/device-platform-choice.js',
                         'computer/high/search-strategies.html',
                         'computer/high/assets/search-strategies-model.js',
                         'computer/high/assets/search-strategies.js',
                         'computer/high/gcd-algorithm.html',
                         'computer/high/assets/gcd-algorithm-model.js',
                         'computer/high/assets/gcd-algorithm.js',
                         'computer/high/iot-feedback-control.html',
                         'computer/high/assets/iot-feedback-control-model.js',
                         'computer/high/assets/iot-feedback-control.js',
                         'computer/uni/index.html',
                         'computer/uni/stack-queue.html',
                         'computer/uni/assets/stack-queue-model.js',
                         'computer/uni/assets/stack-queue.js',
                         'computer/middle/binary-pixels.html',
                         'computer/middle/message-transfer.html',
                         'computer/middle/assets/message-transfer-model.js',
                         'computer/middle/assets/message-transfer.js',
                         'computer/middle/network-paths.html',
                         'computer/middle/assets/network-path-model.js',
                         'computer/middle/assets/network-paths.js',
                         'computer/middle/iot-internet-distinction.html',
                         'computer/middle/assets/iot-internet-distinction-model.js',
                         'computer/middle/assets/iot-internet-distinction.js',
                         'computer/middle/iot-device-identity.html',
                         'computer/middle/assets/iot-device-identity-model.js',
                         'computer/middle/assets/iot-device-identity.js',
                         'computer/middle/iot-autonomous-control.html',
                         'computer/middle/assets/iot-autonomous-control-model.js',
                         'computer/middle/assets/iot-autonomous-control.js',
                         'computer/middle/iot-experiment-procedure.html',
                         'computer/middle/assets/iot-experiment-procedure-model.js',
                         'computer/middle/assets/iot-experiment-procedure.js',
                         'ai/index.html', 'ai/primary/index.html', 'ai/primary/feature-classification-lab.html',
                         'ai/middle/index.html', 'ai/middle/data-label-quality.html',
                         'ai/middle/data-source-coverage.html',
                         'ai/middle/output-verification.html',
                         'ai/middle/data-minimization.html',
                         'ai/middle/smart-society-system.html',
                         'ai/middle/assets/smart-society-system-model.js',
                         'ai/middle/assets/smart-society-system.js',
                         'ai/middle/ai-application-recognition.html',
                         'ai/middle/assets/ai-application-recognition-model.js',
                         'ai/middle/assets/ai-application-recognition.js',
                         'ai/high/index.html', 'ai/high/classifier-lab.html',
                         'ai/high/train-test-generalization.html',
                         'ai/high/threshold-errors.html', 'ai/high/generative-public-notices.html',
                         'ai/high/assets/generative-public-notices-model.js', 'ai/high/assets/generative-public-notices.js',
                         'ai/high/assets/threshold-errors-model.js',
                         'ai/high/assets/threshold-errors.js',
                         'simulation-world/index.html', 'simulation-world/solar-system.html',
                         'simulation-world/gear-transmission.html',
                         'simulation-world/slider-crank.html',
                         'simulation-world/assets/slider-crank-model.js',
                         'simulation-world/assets/slider-crank.js',
                         'simulation-world/robot-arm.html',
                         'simulation-world/belt-pulley.html',
                         'simulation-world/assets/belt-pulley-model.js',
                         'simulation-world/assets/belt-pulley.js',
                         'simulation-world/cam-factory.html',
                         'simulation-world/assets/cam-factory-model.js',
                         'simulation-world/assets/cam-factory.js',
                         'simulation-world/line-shaft-workshop.html',
                         'simulation-world/assets/line-shaft-model.js',
                         'simulation-world/assets/line-shaft-workshop.js',
                         'simulation-world/steam-engine.html',
                         'simulation-world/assets/steam-engine-model.js',
                         'simulation-world/assets/steam-engine.js',
                         'simulation-world/assets/robot-arm-model.js',
                         'simulation-world/assets/robot-arm.js',
                         'simulation-world/assembly-line.html',
                         'simulation-world/assets/assembly-line-model.js',
                         'simulation-world/assets/assembly-line.js',
                         'assets/vendor/three-r128/three.min.js', 'assets/vendor/three-r128/OrbitControls.js',
                         'assets/vendor/three-r128/CSS2DRenderer.js', 'assets/vendor/three-r128/LICENSE',
                         'ai/uni/neuron-forward-pass.html', 'computer-ai/index.html',
                         'computer-ai/primary/robot-algorithms.html', 'computer-ai/high/classifier-lab.html']:
                self.assertTrue((output / name).is_file(), name)
            for name in ['.git', '.github', 'docs', 'openspec', 'tests', 'node_modules', 'README.md']:
                self.assertFalse((output / name).exists(), name)
            self.assertEqual(list(output.rglob('*.orig')), [])
            self.assertFalse(any(any(part.startswith('.') for part in p.relative_to(output).parts)
                                 for p in output.rglob('*')))

    def test_existing_directory_is_never_overwritten(self):
        with tempfile.TemporaryDirectory() as tmp:
            marker = Path(tmp) / 'keep.txt'
            marker.write_text('keep')
            with self.assertRaises(ValueError):
                builder.build(tmp)
            self.assertEqual(marker.read_text(), 'keep')

    def test_manifest_reports_revision_and_tracked_site_changes(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp) / 'repo'
            repo.mkdir()
            def git(*args):
                return subprocess.check_output(['git', *args], cwd=repo, text=True).strip()
            git('init', '-q')
            (repo / 'index.html').write_text('<title>site</title>', encoding='utf-8')
            (repo / 'favicon.ico').write_bytes(b'icon')
            (repo / 'science').mkdir()
            (repo / 'science' / 'extra.html').write_text('<title>extra</title>', encoding='utf-8')
            git('add', 'index.html', 'favicon.ico', 'science/extra.html')
            git('-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'initial')
            revision = git('rev-parse', 'HEAD')
            with patch.object(builder, 'ROOT', repo):
                clean = Path(tmp) / 'clean'
                builder.build(clean)
                self.assertEqual(json.loads((clean / 'release-version.json').read_text()), {
                    'schema_version': 1, 'revision': revision, 'site_files_modified': False})
                (repo / 'index.html').write_text('<title>changed</title>', encoding='utf-8')
                dirty = Path(tmp) / 'dirty'
                builder.build(dirty)
                self.assertEqual(json.loads((dirty / 'release-version.json').read_text()), {
                    'schema_version': 1, 'revision': revision, 'site_files_modified': True})
                git('checkout', '--', 'index.html')
                git('rm', '-q', 'science/extra.html')
                deleted = Path(tmp) / 'deleted'
                builder.build(deleted)
                self.assertTrue(json.loads((deleted / 'release-version.json').read_text())['site_files_modified'])


if __name__ == '__main__':
    unittest.main()
