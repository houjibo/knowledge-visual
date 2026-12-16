"""Recover the lab page before the inquiry activity was added."""
import hashlib
import re
from check_high_chemistry_property_history import prior_page

PAGE='chemistry/high/12-experiment.html'
PREVIOUS='cef2b95e0e02d4476b1c9e6f1933b9718d29734bfaac065efe88c94599c5f634'


def previous_page(raw):
    text=prior_page(raw).decode('utf-8')
    for pattern in (
        r'\n<!-- inquiry-design:assets:start -->.*?<!-- inquiry-design:assets:end -->',
        r'    <!-- inquiry-design:section:start -->.*?    <!-- inquiry-design:section:end -->\n',
        r"\n  if \(window\.mountHighChemistryInquiry\) window\.mountHighChemistryInquiry\(document\.getElementById\('chem-inquiry'\)\);",
    ):
        text,count=re.subn(pattern,'',text,flags=re.S)
        if count!=1:raise AssertionError('Missing or repeated inquiry addition')
    result=text.encode('utf-8')
    if hashlib.sha256(result).hexdigest()!=PREVIOUS:
        raise AssertionError('Previous lab page changed beyond the reviewed addition')
    return result
