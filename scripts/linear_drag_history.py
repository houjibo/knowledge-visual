"""Restore the mechanics page before the linear-drag activity."""
import re

ASSETS = {'physics/uni/assets/linear-drag' + s for s in ('-model.js', '.js', '.css')}


def before_linear_drag(raw):
    page = raw.decode()
    for part in ('link', 'activity'):
        pattern = rf'(?m)^ *<!-- linear-drag:{part}:start -->\n[\s\S]*?^ *<!-- linear-drag:{part}:end -->\n'
        page, count = re.subn(pattern, '', page)
        assert count == 1, part
    return page.encode()
