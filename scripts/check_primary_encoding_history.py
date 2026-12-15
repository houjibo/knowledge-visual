"""Reconstruct the published encoding page before the additive check exercise."""
import hashlib
from check_primary_story_history import previous_data_check_page, STORY_SCRIPTS
from pathlib import Path

NEW_SCRIPTS = {
    'computer/primary/assets/data-check-model.js',
    'computer/primary/assets/data-check.js',
}


def previous_encoding_page(raw):
    text = previous_data_check_page(raw).decode('utf-8')
    for label in ['activity', 'scripts']:
        prefix = '<!-- data-check-' + label + ':start -->'
        suffix = '<!-- data-check-' + label + ':end -->\n'
        assert text.count(prefix) == text.count(suffix) == 1, 'encoding history markers changed'
        start = text.index(prefix)
        end = text.index(suffix, start) + len(suffix)
        text = text[:start] + text[end:]
    return text.encode('utf-8')


def historical_resources(root, page, resources):
    result = {}
    for name in resources - NEW_SCRIPTS - STORY_SCRIPTS:
        raw = (root / name).read_bytes()
        if name == page:
            raw = previous_encoding_page(raw)
        result[name] = hashlib.sha256(raw).hexdigest()
    assert NEW_SCRIPTS | STORY_SCRIPTS <= resources, 'check exercise scripts missing'
    return result
