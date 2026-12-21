"""Restore the chemistry page before the separation-balance activity."""
import re

ASSETS = {'chemistry/high/assets/separation-balance' + s for s in ('-model.js', '.js', '.css')}


def before_separation_balance(raw):
    raw, links = re.subn(r'(?m)^<!-- separation-balance:link:start -->\n[\s\S]*?^<!-- separation-balance:link:end -->\n', '', raw.decode())
    assert links == 1
    page, count = re.subn(r'(?m)^<!-- separation-balance:activity:start -->\n[\s\S]*?^<!-- separation-balance:activity:end -->\n',
                          '', raw)
    assert count == 1
    return page.encode()
