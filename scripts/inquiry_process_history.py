"""Restore the chemistry lab page before the inquiry-process activity."""
import re
from separation_balance_history import before_separation_balance

ASSETS = {'chemistry/high/assets/inquiry-process' + s for s in ('-model.js', '.js', '.css')}


def before_inquiry_process(raw):
    if b"<!-- separation-balance:activity:start -->" in raw:
        raw = before_separation_balance(raw)
    page = raw.decode()
    for name in ('link', ''):
        marker = 'inquiry-process' + (':' + name if name else '')
        pattern = rf'(?m)^<!-- {marker}:start -->\n[\s\S]*?^<!-- {marker}:end -->\n'
        page, count = re.subn(pattern, '', page)
        assert count == 1, f'expected one {marker} insertion'
    return page.encode()
