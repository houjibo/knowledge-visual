"""Restore the message-transfer page before the HTTP evidence activity."""
import re


def before_http_evidence(raw):
    text = raw.decode('utf-8')
    fragments = [
        '    .http-evidence-disclosure > summary { min-height: 48px; line-height: 1.5; overflow-wrap: anywhere; }\n',
        '    .http-evidence-disclosure[open] > summary { margin-bottom: 14px; }\n',
        '  <link rel="stylesheet" href="assets/http-evidence.css">\n',
        '<p><a href="#httpEvidence" style="color:white">比较网页协议与呈现</a></p>',
        '  <script src="assets/http-evidence-model.js"></script>\n',
        '  <script src="assets/http-evidence.js"></script>\n',
    ]
    for fragment in fragments:
        assert text.count(fragment) == 1
        text = text.replace(fragment, '')
    text, count = re.subn(r'(?m)^      <(section|details) class="panel http-evidence[^" ]*[^\n]*\n[\s\S]*?^      </\1>\n', '', text)
    assert count == 1
    return text.encode('utf-8')
