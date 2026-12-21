"""Reconstruct the reviewed page before the marked lever-learning addition."""
import re
from pathlib import Path

PAGE = 'physics/middle/simple-machines.html'
PARTS = ('style', 'section', 'scripts')


def before_lever_learning(text):
    for part in PARTS:
        start = f'<!-- lever-learning:{part}:start -->'
        end = f'<!-- lever-learning:{part}:end -->'
        if text.count(start) != 1 or text.count(end) != 1:
            raise AssertionError(f'{part}: expected one start and one end marker')
        pattern = (r'(?m)^<!-- lever-learning:' + re.escape(part) +
                   r':start -->\n[\s\S]*?^<!-- lever-learning:' +
                   re.escape(part) + r':end -->\n')
        text, count = re.subn(pattern, '', text)
        if count != 1:
            raise AssertionError(f'{part}: expected exactly one bounded addition')
    return text


if __name__ == '__main__':
    import hashlib
    page = Path(PAGE).read_text(encoding='utf-8')
    restored = before_lever_learning(page)
    print(hashlib.sha256(restored.encode()).hexdigest())
