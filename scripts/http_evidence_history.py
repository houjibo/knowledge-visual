"""Restore the message-transfer page before the HTTP evidence activity."""
import re


def before_http_evidence(raw):
    text = raw.decode('utf-8')
    fragments = [
        '  <link rel="stylesheet" href="assets/http-evidence.css">\n',
        '<p><a href="#httpEvidence" style="color:white">比较网页协议与呈现</a></p>',
        '  <script src="assets/http-evidence-model.js"></script>\n',
        '  <script src="assets/http-evidence.js"></script>\n',
    ]
    for fragment in fragments:
        assert text.count(fragment) == 1
        text = text.replace(fragment, '')
    text, count = re.subn(r'(?m)^      <section class="panel http-evidence"[^\n]*\n[\s\S]*?^      </section>\n', '', text)
    assert count == 1
    return text.encode('utf-8')
