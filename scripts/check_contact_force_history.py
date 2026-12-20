"""Recover the mechanics page before the contact-force activity."""
import re


def previous_page(raw):
    page=raw.decode()
    for name in ('style','section','assets'):
        pattern=rf' *<!-- contact-force:{name}:start -->.*? *<!-- contact-force:{name}:end -->\n'
        # The section insertion has a separating blank line.
        if name=='section':
            pattern+=r'\n'
        page,count=re.subn(pattern,'',page,flags=re.S)
        assert count==1,f'expected one {name} insertion'
    return page.encode()
