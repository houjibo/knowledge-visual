import copy
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_potential_diagram import check,read,REVIEW

original=read(REVIEW)
assert check(original)
for mutate in (
    lambda r:r['scope'].update(student_attainment=True),
    lambda r:r['source'].update(complete_lesson_reviewed=True),
    lambda r:r.update(previous_page_sha256='0'*64),
    lambda r:r['resources'].pop(next(iter(r['resources']))),
    lambda r:r['images'][0].update(actually_viewed=False),
    lambda r:r['activity'].update(barrier_j=0),
):
    candidate=copy.deepcopy(original)
    mutate(candidate)
    try:check(candidate)
    except (AssertionError,KeyError):continue
    raise AssertionError('Invalid evidence accepted')
print('Potential diagram: evidence mutations rejected.')
