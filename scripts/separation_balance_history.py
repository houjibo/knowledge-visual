"""Restore the chemistry page before the separation-balance activity."""
import re

ASSETS = {'chemistry/high/assets/separation-balance' + s for s in ('-model.js', '.js', '.css')}


def before_separation_balance(raw):
    page = raw.decode()
    # Remove the later Round97 disclosure presentation so older activity
    # evidence can continue to verify the page as it existed at its review.
    page, styles = re.subn(r'(?m)^  \.supplement-shortcuts \{[\s\S]*?(?=^  footer \{)', '', page)
    assert styles == 1
    page, nav_start = re.subn(r'(?m)^  <nav class="supplement-shortcuts"[^>]*>\n', '', page)
    page, nav_end = re.subn(r'(?m)^  </nav>\n', '', page)
    assert nav_start == nav_end == 1
    page = page.replace(
        '<a href="#inquiryProcess">从问题到证据的化学探究</a>',
        '<a href="#inquiryProcess" style="color:#b9e6ff">从问题到证据的化学探究</a>',
        1,
    )
    page, script = re.subn(r'(?m)^<script>\nfunction openSupplementForHash[\s\S]*?^</script>\n', '', page)
    assert script == 1
    page, open_disclosure = re.subn(
        r'(?m)^<details class="supplement-disclosure" id="inquiryDisclosure">\n  <summary>[^\n]*</summary>\n',
        '', page,
    )
    page, close_disclosure = re.subn(r'(?m)^ </details>\n(?=<!-- inquiry-process:end -->)', '', page)
    assert open_disclosure == close_disclosure == 1
    page, heading = re.subn(
        r'<h2 id="inquiryProcessTitle" tabindex="-1">',
        '<h2 id="inquiryProcessTitle">', page,
    )
    assert heading == 1
    page, links = re.subn(r'(?m)^<!-- separation-balance:link:start -->\n[\s\S]*?^<!-- separation-balance:link:end -->\n', '', page)
    assert links == 1
    page, count = re.subn(r'(?m)^<!-- separation-balance:activity:start -->\n[\s\S]*?^<!-- separation-balance:activity:end -->\n', '', page)
    assert count == 1
    return page.encode()
