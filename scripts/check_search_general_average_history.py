"""Recover the previously audited finite-average page from marked additions."""
import hashlib
import re

PREVIOUS='2490ce5c8cf671600914302d4f68c7b5ae6d68d9ad3b43f6eb6026860763b0de'
PAGE='computer/uni/search-average.html'

def restore_progressive_disclosure(text):
    """Recover the page markup that predates the staged-learning refinement."""
    changes=(
        ('    .staged-step > summary { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 14px; }\n'
         '    .staged-step > summary h2 { margin: 0; font-size: 1.12rem; }\n'
         '    .stage-hint { color: #354d72; font-size: .92rem; font-weight: 600; }\n'
         '    .staged-step[open] > summary { margin-bottom: 8px; }\n',''),
        ('🎯 开始挑战：先选一组情境，预测哪种查找更省','🎯 开始挑战：换一组权重，预测哪种查找更省'),
        ('<h2 id="distribution-title">1 · 选一个情境，先猜哪种查找更省</h2>\n'
         '        <p>挑一个情境开始，也可逐项改权重。</p>\n'
         '        <div id="distribution-presets" class="button-row"><button type="button" id="weights-all" class="secondary" disabled data-average-control>每种目标一样常见</button><button type="button" id="weights-first" class="secondary" disabled data-average-control>只查第一个位置</button><button type="button" id="weights-middle" class="secondary" disabled data-average-control>只查中点位置</button><button type="button" id="weights-found" class="secondary" disabled data-average-control>目标一定存在</button><button type="button" id="weights-missing" class="secondary" disabled data-average-control>目标一定缺失</button></div>',
         '<h2 id="distribution-title">1 · 给全部事件设置权重</h2>'),
        ('<p>换规模后需重新填权重；选预置情境会清除本轮答案。</p>',
         '<p>新规模不代填概率。可以逐项填写，或主动选择下面的明确示例；示例会应用权重并清除本轮答案。</p>\n'
         '        <div class="button-row"><button type="button" id="weights-all" class="secondary" disabled data-average-control>每个代表权重1</button><button type="button" id="weights-first" class="secondary" disabled data-average-control>仅首项成功权重1</button><button type="button" id="weights-middle" class="secondary" disabled data-average-control>仅中点成功权重1</button><button type="button" id="weights-found" class="secondary" disabled data-average-control>每个成功权重1</button><button type="button" id="weights-missing" class="secondary" disabled data-average-control>每个缺失权重1</button></div>'),
        ('<details id="average-contribution-step" class="panel staged-step" aria-labelledby="contribution-title"><summary><h2 id="contribution-title">3 · 核一项贡献，再看完整求和</h2><span class="stage-hint">选一个事件，检查它贡献多少</span></summary>',
         '<section class="panel" aria-labelledby="contribution-title"><h2 id="contribution-title">3 · 核一项贡献，再看完整求和</h2>'),
        ('\n      </details>\n      <!-- general-average:section:start -->',
         '\n      </section>\n      <!-- general-average:section:start -->'),
        ('<details id="average-general-step" class="panel staged-step" aria-labelledby="general-average-title">\n'
         '        <summary><h2 id="general-average-title">4 · 从有限实验推广到一般规模</h2><span class="stage-hint">换规模与概率，检验增长规律</span></summary>',
         '<section class="panel" aria-labelledby="general-average-title">\n'
         '        <h2 id="general-average-title">4 · 从有限实验推广到一般规模</h2>'),
        ('\n      </details>\n      <!-- general-average:section:end -->',
         '\n      </section>\n      <!-- general-average:section:end -->'),
        ('<details id="average-practice-step" class="panel staged-step" aria-labelledby="practice-title"><summary><h2 id="practice-title">5 · 本机有限练习记录</h2><span class="stage-hint">核对完成条件与本机记录</span></summary>',
         '<section class="panel" aria-labelledby="practice-title"><h2 id="practice-title">5 · 本机有限练习记录</h2>'),
        ('</details>\n      <section class="panel"><details><summary>条件均值、最坏范围与未覆盖内容',
         '</section>\n      <section class="panel"><details><summary>条件均值、最坏范围与未覆盖内容'),
    )
    for current,previous in changes:
        if text.count(current)!=1:
            raise AssertionError('Progressive-disclosure change is missing or repeated')
        text=text.replace(current,previous)
    return text

def restore_current_discovery_ui(text):
    """Restore the audited page state before the task-entry/disclosure update."""
    text=restore_progressive_disclosure(text)
    replacements=(
        (r'^    \.challenge-link \{[^\n]*\}\n',''),
        ('<p><a id="average-challenge-link" class="challenge-link" href="#average-distribution">🎯 开始挑战：换一组权重，预测哪种查找更省</a></p>',''),
        ('<details class="panel" aria-labelledby="rules-title"><summary><h2 id="rules-title">先约定输入、操作与概率</h2></summary>',
         '<section class="panel" aria-labelledby="rules-title"><h2 id="rules-title">先约定输入、操作与概率</h2>'),
        ('</p></details>\n      <section id="average-distribution" class="panel"',
         '</p></section>\n      <section class="panel"'),
    )
    for before,after in replacements:
        if before.startswith('^'):
            text,count=re.subn(before,after,text,flags=re.M)
        else:
            count=text.count(before)
            text=text.replace(before,after)
        if count!=1:
            raise AssertionError('Task-entry change is missing or repeated')
    return text


def restore_current_discovery_ui_bytes(raw):
    return restore_current_discovery_ui(raw.decode('utf-8')).encode('utf-8')

def restore_general_average_test_bytes(raw):
    """Remove only the disclosure-opening adapters added to the browser test."""
    text=raw.decode('utf-8')
    changes=(
        ("async function openGeneral(page){const step=page.locator('#average-general-step');if(!(await step.evaluate(element=>element.open)))await step.locator('summary').first().click();}\n",'',1),
        ('    await openGeneral(page);\n','',1),
        ('  await openGeneral(page);\n','',2),
        ("async function check(page){await openGeneral(page);await page.getByRole('button',{name:'核对一般规模预测'}).press('Enter');}",
         "async function check(page){await page.getByRole('button',{name:'核对一般规模预测'}).press('Enter');}",1),
    )
    for current,previous,count in changes:
        if text.count(current)!=count:
            raise AssertionError('General-average disclosure test adaptation changed')
        text=text.replace(current,previous)
    return text.encode('utf-8')


def previous_page(raw):
    text=restore_current_discovery_ui(raw.decode('utf-8'))
    for pattern in (
        r'      <!-- general-average:section:start -->.*?      <!-- general-average:section:end -->\n',
        r'\n  <!-- general-average:scripts:start -->.*?  <!-- general-average:scripts:end -->',
    ):
        text,count=re.subn(pattern,'',text,flags=re.S)
        if count!=1: raise AssertionError('Missing or repeated general-average addition')
    text=text.replace('<h2 id="practice-title">5 · 本机有限练习记录','<h2 id="practice-title">本机有限练习记录')
    result=text.encode('utf-8')
    if hashlib.sha256(result).hexdigest()!=PREVIOUS:
        raise AssertionError('Previously audited page changed beyond the general-average addition')
    return result
