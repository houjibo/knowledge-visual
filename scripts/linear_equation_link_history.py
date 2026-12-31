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

    pattern = r'(?m)^<!-- linear-activity-disclosure:style:start -->\n[\s\S]*?^<!-- linear-activity-disclosure:style:end -->\n'
    page, count = re.subn(pattern, '', page)
    assert count in (0, 1), 'linear activity disclosure style'
    for panel in ('function-concepts-disclosure', 'linear-graph-disclosure', 'linear-equation-disclosure'):
        pattern = (r'(?m)^<details class="linear-activity-disclosure" id="' + panel + r'">\n'
                   r'  <summary id="[^"]+">[\s\S]*?</summary>\n([\s\S]*?)\n</details>\n')
        page, count = re.subn(pattern, r'\1\n', page)
        assert count in (0, 1), panel
    return page
