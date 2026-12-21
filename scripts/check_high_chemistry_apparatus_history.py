"""Recover the lab page before the apparatus-choice activity."""
import hashlib
import re
from inquiry_process_history import before_inquiry_process

PREVIOUS = '9c41163bbea8fcd5a32084f05eb71a23e5ed284bb0aa06d157d0a4c7455380a7'
ASSETS = {
    'chemistry/high/assets/apparatus-choice.css',
    'chemistry/high/assets/apparatus-choice-model.js',
    'chemistry/high/assets/apparatus-choice.js',
}


def previous_apparatus_page(raw):
    text, count = re.subn(
        r'\n<!-- apparatus-choice:assets:start -->.*?<!-- apparatus-choice:assets:end -->',
        '', before_inquiry_process(raw).decode('utf-8'), flags=re.S,
    )
    assert count == 1
    result = text.encode('utf-8')
    assert hashlib.sha256(result).hexdigest() == PREVIOUS
    return result
