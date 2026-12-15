"""Reconstruct the published data-check page before the additive data story."""
import hashlib

STORY_SCRIPTS = {
    'computer/primary/assets/data-story-model.js',
    'computer/primary/assets/data-story.js',
}


def previous_data_check_page(raw):
    text = raw.decode('utf-8')
    for label in ['activity', 'scripts']:
        prefix = '<!-- data-story-' + label + ':start -->'
        suffix = '<!-- data-story-' + label + ':end -->\n'
        assert text.count(prefix) == text.count(suffix) == 1, 'data story history markers changed'
        start = text.index(prefix)
        end = text.index(suffix, start) + len(suffix)
        text = text[:start] + text[end:]
    return text.encode('utf-8')


def data_check_resources(root, page, resources):
    assert STORY_SCRIPTS <= resources, 'data story scripts missing'
    result = {}
    for name in resources - STORY_SCRIPTS:
        raw = (root / name).read_bytes()
        if name == page:
            raw = previous_data_check_page(raw)
        result[name] = hashlib.sha256(raw).hexdigest()
    return result
