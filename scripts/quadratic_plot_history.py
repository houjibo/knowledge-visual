"""Restore the quadratic page before the plotting activity."""
import re

ASSETS = {'math/middle/assets/quadratic-plot' + s for s in ('-model.js', '.js', '.css')}


def before_quadratic_plot(raw):
    text = raw.decode()
    for part in ('style', 'section', 'scripts'):
        pattern = rf'(?m)^ *<!-- quadratic-plot:{part}:start -->\n[\s\S]*?^ *<!-- quadratic-plot:{part}:end -->\n'
        text, count = re.subn(pattern, '', text)
        assert count == 1, part
    return text.encode()
