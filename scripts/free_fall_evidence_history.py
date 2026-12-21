"""Restore the mechanical-energy page before the free-fall evidence activity."""
import re


def before_free_fall_evidence(raw):
    text = raw.decode('utf-8')
    for part in ('style', 'link', 'content'):
        pattern = r'(?m)^<!-- free-fall-evidence:' + part + r':start -->\n[\s\S]*?^<!-- free-fall-evidence:' + part + r':end -->\n'
        text, count = re.subn(pattern, '', text)
        assert count == 1
    return text.encode('utf-8')
