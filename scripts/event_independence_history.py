"""Restore the probability page before the independent-events activity."""
import re


def before_event_independence(text):
    for part in ('style', 'link', 'content', 'scripts'):
        pattern = r'(?m)^<!-- event-independence:' + part + r':start -->\n[\s\S]*?^<!-- event-independence:' + part + r':end -->\n'
        if part in ('link', 'content'):
            pattern += r'\n'
        text, count = re.subn(pattern, '', text)
        assert count == 1
    return text
