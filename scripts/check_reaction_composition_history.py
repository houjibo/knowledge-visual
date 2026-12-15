"""Restore the equation page before the reaction-composition exercise."""


def previous_equation_page(raw):
    text=raw.decode('utf-8')
    for name in ('style','activity','scripts'):
        start=f'<!-- reaction-composition:{name}:start -->'
        end=f'<!-- reaction-composition:{name}:end -->\n'
        assert text.count(start)==text.count(end)==1, 'reaction history markers changed'
        first=text.index(start)
        last=text.index(end,first)+len(end)
        text=text[:first]+text[last:]
    return text.encode('utf-8')
