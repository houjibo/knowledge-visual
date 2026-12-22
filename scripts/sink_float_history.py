"""Recover the reviewed sink-and-float lesson before its task-first UI update."""


def _replace_once(text, before, after):
    assert text.count(before) == 1, f'expected one occurrence of {before!r}'
    return text.replace(before, after, 1)


def before_sink_float_task(text):
    """Remove only the bounded task-link, titled target and disclosure wrapper."""
    text = _replace_once(
        text,
        '  .panel h2 { margin: 0 0 12px; font-size: 1.1rem; color: #e2e8f0; }\n',
        '',
    )
    text = _replace_once(
        text,
        '  .challenge-link { display: inline-flex; align-items: center; min-height: 44px; margin-top: 8px; padding: 10px 16px; border: 1px solid #7dd3fc; border-radius: 8px; background: #0c4a6e; color: #fff; font-weight: 700; text-decoration: none; }\n'
        '  .challenge-link:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }\n'
        '  #float-explanations { margin-top: 12px; }\n'
        '  #float-explanations summary { min-height: 44px; padding: 9px 2px; color: #7dd3fc; font-weight: 700; cursor: pointer; }\n',
        '',
    )
    text = _replace_once(
        text,
        '    <a class="challenge-link" href="#sink-float-experiment">🎯 先选物体，再试液体密度</a>\n',
        '',
    )
    text = _replace_once(
        text,
        '      <section class="panel" id="sink-float-experiment" aria-labelledby="float-experiment-heading">\n'
        '        <h2 id="float-experiment-heading">选择物体，调一调液体密度</h2>\n',
        '      <div class="panel">\n'
        '        <h3>选择物体</h3>\n',
    )
    text = _replace_once(
        text,
        '        <details id="float-explanations">\n'
        '          <summary>回看浮力原理与易错点</summary>\n',
        '',
    )
    text = _replace_once(text, '        </details>\n      </section>\n', '      </div>\n')
    return text
