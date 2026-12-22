"""Reverse only the narrow-screen electrochemistry layout and tab UI change."""


def before_responsive_canvas_layout(raw):
    page = raw.decode()

    def replace_exact(current, previous):
        nonlocal page
        if page.count(current) != 1:
            raise AssertionError('expected one bounded responsive UI change')
        page = page.replace(current, previous, 1)

    replace_exact(
        '  .stage { display: grid; grid-template-columns: 1.3fr 1fr; gap: 20px; min-width: 0; }',
        '  .stage { display: grid; grid-template-columns: 1.3fr 1fr; gap: 20px; }')
    replace_exact('  .stage > *, .canvas-wrap, .panel { min-width: 0; }\n', '')
    replace_exact(
        '  canvas { width: 100%; max-width: 100%; height: auto; display: block; border-radius: 10px; background: radial-gradient(circle at center, #292524 0%, #0f172a 100%); touch-action: none; }',
        '  canvas { width: 100%; height: auto; display: block; border-radius: 10px; background: radial-gradient(circle at center, #292524 0%, #0f172a 100%); touch-action: none; }')
    replace_exact('  .tab { font-family: inherit; }\n  .tab:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }\n', '')
    replace_exact(
        '  @media (max-width: 480px) {\n'
        '    .container { padding: 12px; }\n'
        '    .canvas-wrap { padding: 10px; }\n'
        '    .panel { padding: 14px; }\n'
        '    .slider-row { flex-wrap: wrap; gap: 6px 10px; }\n'
        '    .slider-row label { flex: 1 1 100%; }\n'
        '    .slider-row input[type="range"] { flex: 1 1 120px; min-width: 0; }\n'
        '    .slider-row .val { flex: 0 0 auto; }\n'
        '  }\n', '')
    replace_exact(
        '  <div class="tabs" role="group" aria-label="电化学模式">\n'
        '    <button type="button" class="tab active" data-mode="learn" aria-pressed="true">📖 学习</button>\n'
        '    <button type="button" class="tab" data-mode="practice" aria-pressed="false">🧪 练习</button>\n'
        '    <button type="button" class="tab" data-mode="quiz" aria-pressed="false">🎯 测验</button>\n'
        '  </div>',
        '  <div class="tabs">\n'
        '    <div class="tab active" data-mode="learn">📖 学习</div>\n'
        '    <div class="tab" data-mode="practice">🧪 练习</div>\n'
        '    <div class="tab" data-mode="quiz">🎯 测验</div>\n'
        '  </div>')
    replace_exact(
        "    document.querySelectorAll('.tab').forEach(x => {\n"
        "      const selected = x === t;\n"
        "      x.classList.toggle('active', selected);\n"
        "      x.setAttribute('aria-pressed', String(selected));\n"
        '    });',
        "    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x === t));")
    return page.encode()
