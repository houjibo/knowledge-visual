"""Recover the reviewed volume lesson bytes around the responsive layout update."""


def before_volume_responsive_layout(raw):
    page = raw.decode()

    def replace_exact(current, previous):
        nonlocal page
        if page.count(current) != 1:
            raise AssertionError('expected one bounded volume responsive UI change')
        page = page.replace(current, previous, 1)

    replace_exact(
        '    .mode-tab { flex-shrink: 0; padding: 10px 18px; border: none; background: #E5E5EA; border-radius: 20px; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; transition: all 0.2s ease; min-height: 42px; }\n',
        '    .mode-tab { flex-shrink: 0; padding: 10px 18px; border: none; background: #E5E5EA; border-radius: 20px; font-size: 16px; font-weight: 600; cursor: pointer; transition: all 0.2s ease; }\n')
    replace_exact('    .mode-tab:focus-visible { outline: 3px solid #00897B; outline-offset: 3px; }\n', '')
    replace_exact(
        '    .compare-svg { margin: 16px auto; display: block; max-width: 100%; height: auto; }',
        '    .compare-svg { margin: 16px auto; display: block; }')
    replace_exact(
        '    <div class="mode-tabs" role="group" aria-label="体积学习模式">\n'
        '      <button type="button" class="mode-tab active" data-mode="concept" aria-pressed="true">📖 概念</button>\n'
        '      <button type="button" class="mode-tab" data-mode="explore" aria-pressed="false">🧊 摆方块</button>\n'
        '      <button type="button" class="mode-tab" data-mode="convert" aria-pressed="false">🔄 单位换算</button>\n'
        '      <button type="button" class="mode-tab" data-mode="challenge" aria-pressed="false">🏆 挑战</button>\n'
        '    </div>',
        '    <div class="mode-tabs" role="tablist">\n'
        '      <button class="mode-tab active" data-mode="concept">📖 概念</button>\n'
        '      <button class="mode-tab" data-mode="explore">🧊 摆方块</button>\n'
        '      <button class="mode-tab" data-mode="convert">🔄 单位换算</button>\n'
        '      <button class="mode-tab" data-mode="challenge">🏆 挑战</button>\n'
        '    </div>')
    replace_exact(
        "        document.querySelectorAll('.mode-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-pressed', 'false'); });\n"
        "        document.querySelectorAll('.mode-content').forEach(c => c.classList.remove('active'));\n"
        "        this.classList.add('active');\n"
        "        this.setAttribute('aria-pressed', 'true');\n",
        "        document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));\n"
        "        document.querySelectorAll('.mode-content').forEach(c => c.classList.remove('active'));\n"
        "        this.classList.add('active');\n")
    return page.encode()
