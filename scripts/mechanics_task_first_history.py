"""Restore the mechanics page byte-for-byte before the task-first disclosure layer."""
import re


HTML_BLOCKS = (
    'challenge', 'fragment',
    'open-contact', 'close-contact',
    'open-potential', 'close-potential',
    'open-pulley', 'close-pulley',
    'open-drag', 'close-drag',
    'open-work', 'close-work',
)


def before_mechanics_task_first(raw):
    page = raw.decode()
    style_pattern = (r'(?m)^ */\* mechanics-task-first:style:start \*/\n'
                     r'[\s\S]*?^ */\* mechanics-task-first:style:end \*/\n')
    page, count = re.subn(style_pattern, '', page)
    assert count == 1, 'expected one task-first style insertion'
    for name in HTML_BLOCKS:
        pattern = (rf'(?m)^ *<!-- mechanics-task-first:{name}:start -->\n'
                   rf'[\s\S]*?^ *<!-- mechanics-task-first:{name}:end -->\n')
        page, count = re.subn(pattern, '', page)
        assert count == 1, f'expected one task-first {name} insertion'
    page = page.replace('<div class="panel" id="panel">\n    </div>', '<div class="panel" id="panel"></div>')
    return page.encode()
