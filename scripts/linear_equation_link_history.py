"""Restore the linear-function page before the equation-link activity."""
import re

ASSETS = {'math/middle/assets/linear-equation-link' + s for s in ('-model.js', '.js', '.css')}


def before_linear_equation_link(page):
    for part in ('style', 'content', 'scripts'):
        pattern = r'(?m)^<!-- linear-equation-link:' + part + r':start -->\n[\s\S]*?^<!-- linear-equation-link:' + part + r':end -->\n'
        if part == 'content':
            pattern += r'\n'
        page, count = re.subn(pattern, '', page)
        assert count == 1, part
    return page
