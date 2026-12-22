"""Recover the previously audited finite-average page from marked additions."""
import hashlib
import re

PREVIOUS='2490ce5c8cf671600914302d4f68c7b5ae6d68d9ad3b43f6eb6026860763b0de'
PAGE='computer/uni/search-average.html'

def restore_current_discovery_ui(text):
    """Restore the audited page state before the task-entry/disclosure update."""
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
