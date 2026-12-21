"""Recover the previously reviewed lesson bytes before the liquid activity."""
import re

PAGE = 'physics/middle/mass-density.html'
ASSETS = {
    'physics/middle/assets/liquid-density.css',
    'physics/middle/assets/liquid-density-model.js',
    'physics/middle/assets/liquid-density.js',
}


def before_liquid_density(text):
    for section in ('style', 'link', 'content', 'scripts'):
        start = f'<!-- liquid-density:{section}:start -->'
        end = f'<!-- liquid-density:{section}:end -->'
        assert text.count(start) == text.count(end) == 1
        pattern = r'(?m)^[ \t]*' + re.escape(start) + r'\n[\s\S]*?^[ \t]*' + re.escape(end) + r'\n'
        if section == 'content':
            pattern += r'\n'
        text, count = re.subn(pattern, '', text)
        assert count == 1
    return text
