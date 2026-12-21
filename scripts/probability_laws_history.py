"""Restore the probability page before the probability-laws activity."""
import re

ASSETS = {'math/high/assets/probability-laws' + s for s in ('-model.js', '.js', '.css')}


def before_probability_laws(page):
    for part in ('style', 'link', 'content', 'scripts'):
        pattern = r'(?m)^<!-- probability-laws:' + part + r':start -->\n[\s\S]*?^<!-- probability-laws:' + part + r':end -->\n'
        if part in ('link', 'content'):
            pattern += r'\n'
        page, count = re.subn(pattern, '', page)
        assert count == 1, part
    return page
