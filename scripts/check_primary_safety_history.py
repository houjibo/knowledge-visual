"""Reconstruct the previously published observation-card page."""
def previous_sharing_page(raw):
    text = raw.decode('utf-8')
    for label in ['activity', 'scripts']:
        prefix = '<!-- data-safety-' + label + ':start -->'
        suffix = '<!-- data-safety-' + label + ':end -->\n'
        assert text.count(prefix) == text.count(suffix) == 1, 'data safety history markers changed'
        start = text.index(prefix)
        end = text.index(suffix, start) + len(suffix)
        text = text[:start] + text[end:]
    return text.encode('utf-8')
