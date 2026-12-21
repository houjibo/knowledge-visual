"""Restore the quadratic page before the graph-based root activity."""
import re

ASSETS = {'math/middle/assets/quadratic-roots' + s for s in ('-model.js', '.js', '.css')}


def before_quadratic_roots(raw):
    text = raw.decode()
    for part in ('style', 'section', 'scripts'):
        pattern = rf'(?m)^ *<!-- quadratic-roots:{part}:start -->\n[\s\S]*?^ *<!-- quadratic-roots:{part}:end -->\n'
        text, count = re.subn(pattern, '', text)
        assert count == 1, part
    return text.encode()
