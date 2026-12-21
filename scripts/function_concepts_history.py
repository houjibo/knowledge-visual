"""Restore the linear-function page before the function-concepts activity."""
import re
from linear_graph_history import before_linear_graph

ASSETS = {'math/middle/assets/function-concepts' + s for s in ('-model.js', '.js', '.css')}


def before_function_concepts(page):
    if '<!-- linear-graph:style:start -->' in page:
        page = before_linear_graph(page)
    for part in ('style', 'content', 'scripts'):
        pattern = r'(?m)^<!-- function-concepts:' + part + r':start -->\n[\s\S]*?^<!-- function-concepts:' + part + r':end -->\n'
        if part == 'content':
            pattern += r'\n'
        page, count = re.subn(pattern, '', page)
        assert count == 1, part
    return page
