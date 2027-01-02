"""Check the bounded sample-variance task, source and evidence."""
import hashlib
import json
import re
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/high-statistics-sample-variance-2026-12-21.json'
PAGE = 'math/high/statistics.html'
ASSETS = [PAGE, 'math/high/assets/statistics-sample-variance-model.js',
          'math/high/assets/statistics-sample-variance.js', 'math/high/assets/statistics-sample-variance.css']
SOURCE_SHA = 'fc9258bb37ed2e052a4b1be608865a5481f770ae7e28ce536e835d2354353f86'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def restore_default_open_disclosures(text):
    """Normalize later additions while checking the historical sample task."""
    text = text.replace(
        '.method-note { margin: 8px 0; padding: 8px 10px; border: 1px solid rgba(0,229,255,0.16); border-radius: 9px; background: rgba(0,0,0,0.12); }\n'
        '.method-note summary { cursor: pointer; color: #a5f3fc; font-size: 13px; }\n'
        '.method-note p { margin-top: 8px; }\n',
        '',
    )
    text = text.replace(
        '  <div class="card">\n'
        '    <h3>🎯 小挑战：三种抽样有何不同？</h3>\n'
        '    <p class="info-text">依次运行三种方法，观察入选编号与分层配额。重置后可以再抽一轮。</p>\n'
        '    <div class="formula-box">观察：方式改变了哪些编号？</div>\n'
        '  </div>',
        '  <div class="card">\n'
        '    <h3>🎯 三种抽样方法对比</h3>\n'
        '    <p class="info-text">\n'
        '      从总体中抽取样本是统计的基础。<span class="highlight">简单随机抽样</span>同样大小的每个可能样本等概率被选中（本演示不放回）；\n'
        '      <span class="highlight">系统抽样</span>按固定间隔抽取；<span class="highlight">分层抽样</span>按各层比例计算配额，人数非整数时按明示规则取整。\n'
        '    </p>\n'
        '    <div class="formula-box">\n'
        '      抽样核心：样本要能代表总体\n'
        '    </div>\n'
        '  </div>',
    )
    text = text.replace(
        '    <details class="method-note"><summary>方法提示</summary><p>从40人中不放回抽取8人，同样大小的每个可能样本等概率被选中。</p></details>',
        '    <p class="info-text">点击"随机抽样"按钮，观察如何从40个个体中随机抽取8个样本。</p>',
    )
    text = text.replace(
        '    <details class="method-note"><summary>方法提示</summary><p>从40人名单随机确定起点，再按固定间隔 k=5 抽取8人。名单若有周期，抽中结果可能受顺序影响。</p></details>',
        '    <p class="info-text">\n'
        '      将总体均分为若干段，等间隔抽取。先随机确定起始号，再每隔 k 个抽取一个。\n'
        '    </p>',
    )
    text = text.replace(
        '    <details class="method-note"><summary>方法提示</summary><p>三层各有14/14/12人，抽8人时理想份额为2.8/2.8/2.4。按最大余数法近似为3/3/2，再在层内随机抽取。</p></details>',
        '    <p class="info-text">\n'
        '      总体分为A/B/C三层（14/14/12人，对应红/黄/绿边框），先按比例计算8人样本的理想份额，再分配整数配额。层内随机不放回抽取。\n'
        '    </p>',
    )
    for task_id in ('statistics-data-sources', 'statistics-sampling-design'):
        pattern = r'(<details id="' + re.escape(task_id) + r'" class="card")(?= aria-labelledby=)'
        text, count = re.subn(pattern, r'\1 open', text)
        assert count == 1
    return text


def before_task(text):
    for part in ('style', 'entry', 'content'):
        text, count = re.subn(r'<!-- sample-variance:' + part + r':start -->.*?<!-- sample-variance:' + part + r':end -->\n',
                              '', text, flags=re.S)
        assert count == 1
    return restore_default_open_disclosures(text)


def check(r=None):
    if r is None:
        r = json.loads((ROOT / REVIEW).read_text())
    assert r['requirement'] == 'HS25-MATH-PST-STA-03'
    assert r['source_sha256'] == SOURCE_SHA and r['printed_page'] == 31 and r['source_page_viewed']
    assert r['scope'] == {'given_samples': 3, 'denominator': 'n', 'random_draw_verified': False,
                          'population_inference': False, 'student_attainment': False}
    walk = json.loads((ROOT / 'docs/plans/curriculum-crosswalks/high-math-statistics-hs25.json').read_text())
    row = walk['requirements'][2]
    assert row['id'] == r['requirement'] and row['status'] == 'partial' and REVIEW.replace('.json', '.md') in row['evidence']
    resources = {p: digest((ROOT / p).read_bytes()) for p in ASSETS}
    resources[PAGE] = digest(restore_default_open_disclosures((ROOT / PAGE).read_text()).encode())
    assert r['resources'] == resources
    assert digest(before_task((ROOT / PAGE).read_text()).encode()) == r['prior_page_sha256']
    for width, image in zip((1280, 320), r['images'], strict=True):
        path = f'docs/assessments/evidence/statistics-sample-variance-{width}.png'
        raw = (ROOT / path).read_bytes()
        assert raw[:8] == bytes.fromhex('89504e470d0a1a0a')
        assert image == {'path': path, 'sha256': digest(raw), 'viewport_css_px': width,
                         'actually_viewed': True, 'pixel_width': struct.unpack('>I', raw[16:20])[0]}
    if 'local_check' in r:
        assert r['local_check']['exit'] == 0
        assert r['local_check']['development_pages'] == r['local_check']['release_pages'] == 430
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and p['successful_jobs'] == 7 and not p['site_files_modified']
        assert p['matching_public_resources'] == len(ASSETS) and p['public_browser_passed'] == 4
        assert p['full_check'] == 'passed'
    return True


if __name__ == '__main__':
    check()
    print('Sample variance source, scope, history and resources checked.')
