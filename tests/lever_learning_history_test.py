from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from lever_learning_history import before_lever_learning

parts = ('style', 'section', 'scripts')
sample = 'before\n' + ''.join(
    f'<!-- lever-learning:{part}:start -->\nadded {part}\n<!-- lever-learning:{part}:end -->\n'
    for part in parts
) + 'after\n'
assert before_lever_learning(sample) == 'before\nafter\n'

mutations = [
    sample.replace('<!-- lever-learning:style:start -->', '<!-- lever-learning:style:start -->\nagain\n<!-- lever-learning:style:start -->'),
    sample.replace('<!-- lever-learning:style:end -->', ''),
]
for mutation in mutations:
    try:
        before_lever_learning(mutation)
    except AssertionError:
        pass
    else:
        raise AssertionError('malformed history marker was accepted')

print('Lever learning baseline marker boundaries checked')
