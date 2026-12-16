"""Recover the lab page before the property-evidence assets were added."""
import hashlib
import re

PREVIOUS = '9999621ab68b3c041c77dbf2ed95f7ff20987afe7709f094ef8e99baa7ab96c5'
ASSETS = {
    'chemistry/high/assets/property-evidence.css',
    'chemistry/high/assets/property-evidence-model.js',
    'chemistry/high/assets/property-evidence.js',
}


def prior_page(raw):
    text, count = re.subn(
        r'\n<!-- property-evidence:assets:start -->.*?<!-- property-evidence:assets:end -->',
        '', raw.decode('utf-8'), flags=re.S,
    )
    assert count == 1
    result = text.encode('utf-8')
    assert hashlib.sha256(result).hexdigest() == PREVIOUS
    return result
