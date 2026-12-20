"""Recover mechanics HTML before the potential-diagram section."""
import re


def previous_page(raw):
    page=raw.decode()
    for name in ('style','section','assets'):
        pattern=rf' *<!-- potential-diagram:{name}:start -->.*? *<!-- potential-diagram:{name}:end -->\n'
        page,count=re.subn(pattern,'',page,flags=re.S)
        assert count==1, f'expected one {name} insertion'
    return page.encode()
