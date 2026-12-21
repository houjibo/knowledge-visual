"""Recover the previous quadratic page after removing the bounded activity."""
import hashlib
import re
from quadratic_roots_history import before_quadratic_roots
PAGE='math/middle/quadratic-function.html'
PREVIOUS='99b5828f65355e5b39877294d45b744bf8f4e4d0e2888198e94275fa73a2a09f'

def previous_page(raw):
    if b'<!-- quadratic-roots:style:start -->' in raw:
        raw=before_quadratic_roots(raw)
    text=raw.decode('utf-8')
    for pattern in (
        r'        /\* quadratic-range:style:start \*/.*?        /\* quadratic-range:style:end \*/\n',
        r'        <!-- quadratic-range:section:start -->.*?        <!-- quadratic-range:section:end -->\n',
        r'\n  <!-- quadratic-range:scripts:start -->.*?  <!-- quadratic-range:scripts:end -->',
    ):
        text,count=re.subn(pattern,'',text,flags=re.S)
        if count!=1:raise AssertionError('Missing or repeated quadratic-range addition')
    result=text.encode('utf-8')
    if hashlib.sha256(result).hexdigest()!=PREVIOUS:
        raise AssertionError('Previous quadratic page changed beyond the reviewed addition')
    return result
