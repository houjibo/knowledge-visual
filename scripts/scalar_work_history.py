"""Restore the mechanics page before the scalar-work activity."""
import re
from mechanics_task_first_history import before_mechanics_task_first

ASSETS = {'physics/uni/assets/scalar-work' + s for s in ('-model.js', '.js', '.css')}


def before_scalar_work(raw):
    raw = before_mechanics_task_first(raw)
    page = raw.decode()
    for part in ('style', 'activity', 'scripts'):
        pattern = rf'(?m)^ *<!-- scalar-work:{part}:start -->\n[\s\S]*?^ *<!-- scalar-work:{part}:end -->\n'
        page, count = re.subn(pattern, '', page)
        assert count == 1, part
    return page.encode()
