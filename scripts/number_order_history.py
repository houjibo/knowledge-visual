"""Restore the number lesson before its ordering activity."""
import re


def before_number_order(text):
    for part in ('style', 'link', 'content', 'scripts'):
        pattern = r'(?m)^<!-- number-order:' + part + r':start -->\n[\s\S]*?^<!-- number-order:' + part + r':end -->\n'
        if part in ('link', 'content'):
            pattern += r'\n'
        text, count = re.subn(pattern, '', text)
        assert count == 1
    return text
