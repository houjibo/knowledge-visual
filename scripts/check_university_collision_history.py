"""Reconstruct the catalysis-reviewed kinetics page before collision changes."""
import hashlib
import json
from pathlib import Path
from check_university_rate_history import previous_collision_page, RATE_SCRIPTS

SNAPSHOT = 'docs/assessments/evidence/kinetics-collision-before.json'
COLLISION_SCRIPTS = {
    'chemistry/uni/assets/collision-model.js',
    'chemistry/uni/assets/collision-lesson.js',
}


def previous_catalysis_page(root, raw):
    text = previous_collision_page(root, raw).decode('utf-8')
    for kind in ['scripts', 'display', 'display-reset', 'nav']:
        prefix = '<!-- collision-' + kind + ':start -->' if kind not in {'display-reset', 'nav'} else '/* collision-' + kind + ':start */'
        suffix = '<!-- collision-' + kind + ':end -->\n' if kind not in {'display-reset', 'nav'} else '/* collision-' + kind + ':end */\n'
        assert text.count(prefix) == text.count(suffix) == 1, 'collision history markers changed'
        start = text.index(prefix)
        end = text.index(suffix, start) + len(suffix)
        text = text[:start] + text[end:]
    prefix, suffix = '/* collision-replacement:start */\n', '/* collision-replacement:end */\n\n'
    assert text.count(prefix) == text.count(suffix) == 1, 'collision replacement markers changed'
    start = text.index(prefix)
    end = text.index(suffix, start) + len(suffix)
    old = ''.join(json.loads((Path(root) / SNAPSHOT).read_text(encoding='utf-8')))
    return (text[:start] + old + text[end:]).encode('utf-8')


def catalysis_resources(root, page, resources):
    assert COLLISION_SCRIPTS | RATE_SCRIPTS <= resources, 'collision scripts missing'
    result = {}
    for name in resources - COLLISION_SCRIPTS - RATE_SCRIPTS:
        raw = (Path(root) / name).read_bytes()
        if name == page:
            raw = previous_catalysis_page(root, raw)
        result[name] = hashlib.sha256(raw).hexdigest()
    return result
