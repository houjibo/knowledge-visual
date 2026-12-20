"""Reject overclaims and altered source or runtime evidence."""
import copy
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_water_composition import check,read,REVIEW

original=read(REVIEW)
assert check(original)
for mutate in (
    lambda r:r.update(status='verified'),
    lambda r:r['scope'].update(physical_experiment_verified=True),
    lambda r:r['source'].update(pdf_page=26),
    lambda r:r['prior'].update(page_sha256='0'*64),
    lambda r:r['resources'].pop(next(iter(r['resources']))),
    lambda r:r['images'][1].update(actually_viewed=False),
    lambda r:r['verification'].update(focused_browser_passed=0),
):
    candidate=copy.deepcopy(original);mutate(candidate)
    try:check(candidate)
    except (AssertionError,KeyError):continue
    raise AssertionError('Invalid evidence accepted')
print('Water composition: evidence mutations rejected.')
