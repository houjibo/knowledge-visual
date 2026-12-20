"""Recover the classifier page before the trainable model activity."""
import re


def previous_page(raw):
    page=raw.decode()
    for name in ('style','section','assets'):
        pattern=rf'<!-- classification-stump:{name}:start -->.*?<!-- classification-stump:{name}:end -->'
        if name!='assets':
            pattern+=r'\n'
        page,count=re.subn(pattern,'',page,flags=re.S)
        assert count==1,f'expected one {name} insertion'
    return page.encode()
