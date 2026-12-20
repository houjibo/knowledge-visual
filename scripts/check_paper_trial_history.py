"""Recover the page before the physical trial record was added."""
import re


def without_trial(raw):
    page=raw.decode('utf-8')
    for pattern in (
        r'  /\* paper-trial:style:start \*/.*?  /\* paper-trial:style:end \*/\n',
        r'    <!-- paper-trial:activity:start -->.*?    <!-- paper-trial:activity:end -->\n',
        r'<!-- paper-trial:scripts:start -->.*?<!-- paper-trial:scripts:end -->\n',
    ):
        page,count=re.subn(pattern,'',page,flags=re.S)
        assert count==1,'Expected one paper trial insertion'
    return page.encode('utf-8')
