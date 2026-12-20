"""Restore the high-school motion page before the safety activity."""


from particle_argument_history import before_particle_argument


def previous_motion_page(raw):
    text=before_particle_argument(raw).decode('utf-8')
    for name in ('style','activity','scripts'):
        start=f'<!-- motion-safety:{name}:start -->'
        end=f'<!-- motion-safety:{name}:end -->\n'
        assert text.count(start)==text.count(end)==1, 'motion safety history markers changed'
        first=text.index(start)
        last=text.index(end,first)+len(end)
        text=text[:first]+text[last:]
    return text.encode('utf-8')
