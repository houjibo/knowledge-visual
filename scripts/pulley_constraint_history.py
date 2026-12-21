"""Restore the mechanics page before the pulley-constraint activity."""
import re


def before_pulley_constraint(raw):
    page = raw.decode()
    for name in ('link', 'activity'):
        pattern = rf'(?m)^ *<!-- pulley-constraint:{name}:start -->\n[\s\S]*?^ *<!-- pulley-constraint:{name}:end -->\n'
        page, count = re.subn(pattern, '', page)
        assert count == 1, f'expected one pulley {name} insertion'
    return page.encode()
