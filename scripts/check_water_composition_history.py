"""Recover the dated water page before the composition investigation was added."""


def previous_page(raw):
    text = raw.decode('utf-8')
    for name in ('style', 'activity', 'scripts'):
        start = f'<!-- water-proof:{name}:start -->'
        end = f'<!-- water-proof:{name}:end -->\n'
        assert text.count(start) == text.count(end) == 1, 'water history markers changed'
        first = text.index(start)
        last = text.index(end, first) + len(end)
        text = text[:first] + text[last:]
    return text.encode('utf-8')
