"""Restore the linear-function page before the graph activity."""
import re
from linear_equation_link_history import before_linear_equation_link

ASSETS = {'math/middle/assets/linear-graph' + s for s in ('-model.js', '.js', '.css')}


def before_linear_graph(page):
    if '<!-- linear-equation-link:style:start -->' in page:
        page = before_linear_equation_link(page)
    for part in ('style', 'content', 'scripts'):
        pattern = r'(?m)^<!-- linear-graph:' + part + r':start -->\n[\s\S]*?^<!-- linear-graph:' + part + r':end -->\n'
        if part == 'content':
            pattern += r'\n'
        page, count = re.subn(pattern, '', page)
        assert count == 1, part
    return page
