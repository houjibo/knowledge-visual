"""Recover the previously audited finite-average page from marked additions."""
import hashlib
import re

PREVIOUS='2490ce5c8cf671600914302d4f68c7b5ae6d68d9ad3b43f6eb6026860763b0de'
PAGE='computer/uni/search-average.html'

def previous_page(raw):
    text=raw.decode('utf-8')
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
