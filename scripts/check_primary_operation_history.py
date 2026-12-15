"""Reconstruct the division page before the operation-choice mode."""
import hashlib

PREVIOUS = '0568d9522a3190bbd6f9c7492ee3486fe8c5efeed9c26811a9cd86b40e2fc430'


def previous_page(raw):
    text = raw.decode('utf-8')
    additions = [
        '  <link rel="stylesheet" href="operation-check.css">\n',
        '      <button class="mode-tab" data-mode="operation-check">选运算与验算</button>\n',
        '  <script src="operation-check-model.js"></script>\n',
        '  <script src="operation-check.js"></script>\n',
    ]
    for addition in additions:
        assert text.count(addition) == 1
        text = text.replace(addition, '')
    start = '    <!-- 运算选择与逆运算 -->\n'
    end = '  </div>\n\n  <script src="../../assets/js/common.js">'
    assert text.count(start) == 1
    before, remainder = text.split(start)
    assert end in remainder
    text = before + end + remainder.split(end, 1)[1]
    result = text.encode('utf-8')
    assert hashlib.sha256(result).hexdigest() == PREVIOUS, 'prior division page changed'
    return result
