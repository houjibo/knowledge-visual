"""Restore the materials page before the observation record activity."""
import re


def before_observation_record(raw):
    text = raw.decode()
    for name in ('style', 'content'):
        text, count = re.subn(rf'<!-- observation-record:{name}:start -->.*?<!-- observation-record:{name}:end -->\n',
                              '', text, flags=re.S)
        assert count == 1, name
    return text.encode()
