"""Restore the quadratic page before the graph-based root activity."""
import re
from quadratic_plot_history import before_quadratic_plot

ASSETS = {'math/middle/assets/quadratic-roots' + s for s in ('-model.js', '.js', '.css')}


def before_quadratic_roots(raw):
    if b"<!-- quadratic-plot:style:start -->" in raw:
        raw = before_quadratic_plot(raw)
    text = raw.decode()
    for part in ('style', 'section', 'scripts'):
        pattern = rf'(?m)^ *<!-- quadratic-roots:{part}:start -->\n[\s\S]*?^ *<!-- quadratic-roots:{part}:end -->\n'
        text, count = re.subn(pattern, '', text)
        assert count == 1, part
    return text.encode()
