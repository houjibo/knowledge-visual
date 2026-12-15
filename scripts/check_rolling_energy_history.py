"""Recover the rolling-dynamics page before the energy exercise."""
import hashlib

PREVIOUS='17bc7ca87160eb4a5111b0dcaa3a89dc23ea3c45c3065648bd82e6db9a218527'
ASSETS={'physics/uni/assets/rolling-energy.css','physics/uni/assets/rolling-energy-model.js',
        'physics/uni/assets/rolling-energy.js'}


def previous_energy_page(raw):
    text=raw.decode('utf-8')
    for name in ('panel','assets'):
        indent='          ' if name=='panel' else '    '
        start=f'{indent}<!-- rolling-energy:{name}:start -->\n'
        end=f'{indent}<!-- rolling-energy:{name}:end -->\n'
        assert text.count(start)==text.count(end)==1,'energy history markers changed'
        first=text.index(start);last=text.index(end,first)+len(end)
        text=text[:first]+text[last:]
    result=text.encode('utf-8')
    assert hashlib.sha256(result).hexdigest()==PREVIOUS,'previous dynamics page changed'
    return result
