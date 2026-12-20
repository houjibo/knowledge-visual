"""Recover the chemistry formula page before the carbon-structure activity."""
import re


def previous_page(raw):
    page=raw.decode()
    for name in ('style','section','assets'):
        pattern=rf' *<!-- carbon-structure:{name}:start -->.*? *<!-- carbon-structure:{name}:end -->\n'
        page,count=re.subn(pattern,'',page,flags=re.S)
        assert count==1,f'expected one {name} insertion'
    return page.encode()
