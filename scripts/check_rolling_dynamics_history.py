"""Recover the rolling-kinematics page before the dynamics exercise."""
import hashlib

PREVIOUS='071e86c0fbf2f8d035d0cc85a3e36df26fc2638755081f1a94958f2afcc53c01'
ASSETS={'physics/uni/assets/rolling-dynamics.css','physics/uni/assets/rolling-dynamics-model.js',
        'physics/uni/assets/rolling-dynamics.js'}


def previous_dynamics_page(raw):
    if b'<!-- rolling-energy:panel:start -->' in raw:
        from check_rolling_energy_history import previous_energy_page
        raw=previous_energy_page(raw)
    text=raw.decode('utf-8')
    for name in ('panel','assets'):
        indent='          ' if name=='panel' else '    '
        start=f'{indent}<!-- rolling-dynamics:{name}:start -->\n'
        end=f'{indent}<!-- rolling-dynamics:{name}:end -->\n'
        assert text.count(start)==text.count(end)==1,'dynamics history markers changed'
        first=text.index(start);last=text.index(end,first)+len(end)
        text=text[:first]+text[last:]
    result=text.encode('utf-8')
    assert hashlib.sha256(result).hexdigest()==PREVIOUS,'previous rolling page changed'
    return result
