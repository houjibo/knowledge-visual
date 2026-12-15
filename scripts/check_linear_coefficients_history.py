"""Restore the linear-function page before the coefficient activity."""


def previous_linear_page(raw):
    text = raw.decode('utf-8')
    for start, end in (
        ('\n<!-- linear-lab:style:start -->', '<!-- linear-lab:style:end -->\n'),
        ('\n            <!-- linear-lab:activity:start -->', '            <!-- linear-lab:activity:end -->\n'),
        ('<!-- linear-lab:scripts:start -->', '<!-- linear-lab:scripts:end -->\n'),
    ):
        assert text.count(start) == text.count(end) == 1, 'linear lab history markers changed'
        first = text.index(start)
        last = text.index(end, first) + len(end)
        text = text[:first] + text[last:]
    return text.encode('utf-8')
