"""Restore the agent page before the rational-behavior exercise."""
import re


def before_rational_behavior(text):
    for part in ('style','content','scripts'):
        text,count=re.subn(r'<!-- rational-behavior:'+part+r':start -->.*?<!-- rational-behavior:'+part+r':end -->\n','',text,flags=re.S)
        assert count==1
    return text
