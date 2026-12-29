"""Recover the reviewed lens lesson before the bounded interaction enhancement."""
import re

PAGE = 'physics/middle/lens.html'
ASSETS = {
    'physics/middle/assets/lens-interaction.css',
    'physics/middle/assets/lens-interaction.js',
}


def before_lens_interaction(text):
    """Remove only the style and script resource references added for this slice."""
    for section in ('style', 'script'):
        start = f'<!-- lens-interaction:{section}:start -->'
        end = f'<!-- lens-interaction:{section}:end -->'
        assert text.count(start) == text.count(end) == 1, f'{section}: expected one bounded marker pair'
        pattern = r'(?m)^[ \t]*' + re.escape(start) + r'\n[\s\S]*?^[ \t]*' + re.escape(end) + r'\n'
        text, count = re.subn(pattern, '', text)
        assert count == 1, f'{section}: expected one removable block'
    return text
