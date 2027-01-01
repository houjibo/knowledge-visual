"""Restore the training/test page before its progressive disclosure update."""
import re


def before_train_test_progressive_disclosure(raw):
    page = raw.decode()
    page, count = re.subn(
        r'(?m)^    \.progressive-details > summary \{ min-height: 44px; display: flex; align-items: center; cursor: pointer; font-weight: 800; \}\n'
        r'    \.progressive-details > summary:focus-visible \{ outline: 3px solid #1459bf; outline-offset: 3px; \}\n',
        '', page)
    assert count == 1, 'training/test disclosure style changed'

    old_samples = '\n'.join([
        '      <section class="panel" aria-labelledby="samples-heading">',
        '        <h2 id="samples-heading">逐项预测</h2>',
        '        <h3>训练样本</h3>',
        '        <ol id="training-results" class="sample-list" aria-label="训练集逐项预测"></ol>',
        '        <h3>留出测试样本</h3>',
        '        <p id="test-hidden" class="note">真实类别先保持隐藏；查看测试结果后，这些样本会成为已查看的数据。</p>',
        '        <ol id="test-results" class="sample-list" aria-label="测试集逐项预测" hidden></ol>',
        '      </section>'
    ])
    current_samples = '\n'.join([
        '      <section class="panel" aria-labelledby="samples-heading">',
        '        <h2 id="samples-heading">逐项预测</h2>',
        '        <details id="sample-review" class="progressive-details">',
        '          <summary id="sample-review-summary" aria-controls="sample-review-body">查看逐项预测（训练 8 个，测试标签待揭示）</summary>',
        '          <div id="sample-review-body">',
        '            <h3>训练样本</h3>',
        '            <ol id="training-results" class="sample-list" aria-label="训练集逐项预测"></ol>',
        '            <h3>留出测试样本</h3>',
        '            <p id="test-hidden" class="note">真实类别先保持隐藏；查看测试结果后，这些样本会成为已查看的数据。</p>',
        '            <ol id="test-results" class="sample-list" aria-label="测试集逐项预测" hidden></ol>',
        '          </div>',
        '        </details>',
        '      </section>'
    ])
    count = page.count(current_samples)
    assert count == 1, 'training/test sample disclosure markup changed'
    page = page.replace(current_samples, old_samples)

    old_interpretation = '\n'.join([
        '      <section class="panel">',
        '        <h2>怎样理解这组结果？</h2>',
        '        <p>训练集用于选择规则，留出的测试集用于检查规则面对尚未参与选择的样本时表现如何。两组准确率不同并不自动证明模型好或坏；它提醒我们，训练样本上的高分不能单独说明模型能处理新样本。</p>',
        '        <p class="caution">本实验使用 12 个虚构样本和一个手动阈值规则，只用于观察评价流程。样本太少，不能代表现实数据，也不能据此估计真实模型性能。查看测试结果后反复调阈值，会让测试集信息进入选择过程。</p>',
        '        <p>进一步阅读：<a href="https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets">Google：划分训练、验证和测试数据</a>；<a href="https://scikit-learn.org/stable/common_pitfalls.html#data-leakage">scikit-learn：数据泄漏与测试数据</a>。</p>',
        '      </section>'
    ])
    current_interpretation = '\n'.join([
        '      <section class="panel" aria-labelledby="interpretation-heading">',
        '        <h2 id="interpretation-heading">怎样理解这组结果？</h2>',
        '        <details id="interpretation-details" class="progressive-details">',
        '          <summary>展开训练/测试的用途与样本边界</summary>',
        '          <div>',
        '            <p>训练集用于选择规则，留出的测试集用于检查规则面对尚未参与选择的样本时表现如何。两组准确率不同并不自动证明模型好或坏；它提醒我们，训练样本上的高分不能单独说明模型能处理新样本。</p>',
        '            <p class="caution">本实验使用 12 个虚构样本和一个手动阈值规则，只用于观察评价流程。样本太少，不能代表现实数据，也不能据此估计真实模型性能。查看测试结果后反复调阈值，会让测试集信息进入选择过程。</p>',
        '            <p>进一步阅读：<a href="https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets">Google：划分训练、验证和测试数据</a>；<a href="https://scikit-learn.org/stable/common_pitfalls.html#data-leakage">scikit-learn：数据泄漏与测试数据</a>。</p>',
        '          </div>',
        '        </details>',
        '      </section>'
    ])
    assert page.count(current_interpretation) == 1, 'training/test interpretation disclosure markup changed'
    page = page.replace(current_interpretation, old_interpretation)

    for current in (
        "    const sampleReview = document.getElementById('sample-review');\n",
        "    const sampleReviewSummary = document.getElementById('sample-review-summary');\n",
        '      sampleReview.open = true;\n',
    ):
        assert page.count(current) == 1, 'training/test disclosure script changed'
        page = page.replace(current, '')
    page, count = re.subn(
        r'(?m)^      sampleReviewSummary\.textContent = testRevealed\n'
        r'        \? `查看逐项预测（训练 \$\{training\.length\} 个，测试 \$\{testing\.length\} 个）`\n'
        r'        : `查看逐项预测（训练 \$\{training\.length\} 个，测试标签待揭示）`;\n',
        '', page)
    assert count == 1, 'training/test disclosure summary update changed'
    return page.encode()
