"""Remove only the marked design-brief additions to recover the previous page."""
import re

def previous_page(raw):
    page=raw.decode('utf-8')
    from check_paper_trial_history import without_trial
    page=without_trial(page.encode('utf-8')).decode('utf-8')
    for pattern in (
        r'\n  /\* design-brief:style:start \*/.*?  /\* design-brief:style:end \*/',
        r'\n    <!-- design-brief:section:start -->.*?    <!-- design-brief:section:end -->',
        r'\n<!-- design-brief:scripts:start -->.*?<!-- design-brief:scripts:end -->',
    ):
        page,count=re.subn(pattern,'',page,flags=re.S)
        if count!=1: raise AssertionError('Expected one design-brief insertion')
    return page.encode('utf-8')
