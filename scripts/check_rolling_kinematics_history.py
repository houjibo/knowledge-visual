"""Restore the rigid-body page before the rolling-kinematics activity."""


def previous_rigid_page(raw):
    if b'<!-- rolling-dynamics:panel:start -->' in raw:
        from check_rolling_dynamics_history import previous_dynamics_page
        raw = previous_dynamics_page(raw)
    text = raw.decode('utf-8')
    for name in ('style', 'tab', 'panel', 'scripts'):
        start = f'    <!-- rolling-kinematics:{name}:start -->'
        end = f'    <!-- rolling-kinematics:{name}:end -->\n'
        if name == 'tab':
            start = '        <!-- rolling-kinematics:tab:start -->'
            end = '        <!-- rolling-kinematics:tab:end -->\n'
        elif name == 'panel':
            start = '        <p id="rw-load" role="status">'
            end = '        <!-- rolling-kinematics:panel:end -->\n'
        assert text.count(start) == text.count(end) == 1, 'rolling history markers changed'
        first = text.index(start)
        last = text.index(end, first) + len(end)
        text = text[:first] + text[last:]
    return text.encode('utf-8')
