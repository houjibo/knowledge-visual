"""Restore the motion page before the particle argument activity."""


def before_particle_argument(raw):
    text = raw.decode()
    for name in ('style', 'content'):
        start = f'<!-- particle-argument:{name}:start -->'
        end = f'<!-- particle-argument:{name}:end -->\n'
        assert text.count(start) == text.count(end) == 1, name
        first = text.index(start)
        last = text.index(end, first) + len(end)
        text = text[:first] + text[last:]
    return text.encode()
