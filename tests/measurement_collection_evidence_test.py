import copy
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_measurement_collection import check,read,REVIEW

original=read(REVIEW)
assert check(original)
for mutate in (
    lambda r:r['scope'].update(real_collection_verified=True),
    lambda r:r['scope'].update(student_attainment=True),
    lambda r:r['prior'].update(without_link_sha256='0'*64),
    lambda r:r['source'].update(printed_page=1),
    lambda r:r['resources'].pop(next(iter(r['resources']))),
    lambda r:r['images'][0].update(actually_viewed=False),
    lambda r:r['verification'].update(browser_passed=0),
):
    candidate=copy.deepcopy(original)
    mutate(candidate)
    try:check(candidate)
    except (AssertionError,KeyError):continue
    raise AssertionError('Invalid evidence accepted')
print('Measurement collection: evidence mutations rejected.')
