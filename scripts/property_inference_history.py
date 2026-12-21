"""Restore the equation lesson before the property-inference activity."""
import re


def before_property_inference(raw):
    text = raw.decode('utf-8')
    for part in ('style', 'link', 'content', 'scripts'):
        pattern = r'(?m)^<!-- property-inference:' + part + r':start -->\n[\s\S]*?^<!-- property-inference:' + part + r':end -->\n'
        text, count = re.subn(pattern, '', text)
        assert count == 1
    return text.encode('utf-8')
