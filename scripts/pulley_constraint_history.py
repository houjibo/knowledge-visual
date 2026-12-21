"""Restore the mechanics page before the pulley-constraint activity."""
import re
from linear_drag_history import before_linear_drag


def before_pulley_constraint(raw):
    if b"<!-- linear-drag:link:start -->" in raw:
        raw = before_linear_drag(raw)
    page = raw.decode()
    for name in ('link', 'activity'):
        pattern = rf'(?m)^ *<!-- pulley-constraint:{name}:start -->\n[\s\S]*?^ *<!-- pulley-constraint:{name}:end -->\n'
        page, count = re.subn(pattern, '', page)
        assert count == 1, f'expected one pulley {name} insertion'
    return page.encode()
