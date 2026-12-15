"""Reconstruct the collision-reviewed kinetics page before the rate-law lesson."""
import hashlib
import json
from pathlib import Path

SNAPSHOT = 'docs/assessments/evidence/kinetics-rate-before.json'
RATE_SCRIPTS = {'chemistry/uni/assets/rate-law-model.js', 'chemistry/uni/assets/rate-law-lesson.js'}


def previous_collision_page(root, raw):
    text = raw.decode('utf-8')
    for kind in ['scripts', 'display', 'display-reset']:
        css = kind == 'display-reset'
        prefix = '/* rate-display-reset:start */' if css else '<!-- rate-' + kind + ':start -->'
        suffix = '/* rate-display-reset:end */\n' if css else '<!-- rate-' + kind + ':end -->\n'
        assert text.count(prefix) == text.count(suffix) == 1, 'rate history markers changed'
        start = text.index(prefix)
        end = text.index(suffix, start) + len(suffix)
        text = text[:start] + text[end:]
    prefix, suffix = '/* rate-replacement:start */\n', '/* rate-replacement:end */\n\n'
    assert text.count(prefix) == text.count(suffix) == 1, 'rate replacement markers changed'
    start = text.index(prefix)
    end = text.index(suffix, start) + len(suffix)
    old = ''.join(json.loads((Path(root) / SNAPSHOT).read_text(encoding='utf-8')))
    return (text[:start] + old + text[end:]).encode('utf-8')


def collision_resources(root, page, resources):
    assert RATE_SCRIPTS <= resources, 'rate scripts missing'
    result = {}
    for name in resources - RATE_SCRIPTS:
        raw = (Path(root) / name).read_bytes()
        if name == page:
            raw = previous_collision_page(root, raw)
        result[name] = hashlib.sha256(raw).hexdigest()
    return result
