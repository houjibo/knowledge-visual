"""Reject changes that overstate or misidentify the bounded evidence."""
import copy
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_inverse_branch_proof import check, read, REVIEW

original = read(REVIEW)
assert check(original)
for mutate in (
    lambda r: r.update(status='verified'),
    lambda r: r['scope'].update(student_attainment=True),
    lambda r: r['prior'].update(page_sha256='0' * 64),
    lambda r: r['source'].update(pdf_page=59),
    lambda r: r['resources'].pop(next(iter(r['resources']))),
    lambda r: r['images'][0].update(actually_viewed=False),
    lambda r: r['verification'].update(focused_browser_passed=0),
):
    candidate = copy.deepcopy(original)
    mutate(candidate)
    try:
        check(candidate)
    except (AssertionError, KeyError):
        continue
    raise AssertionError('Invalid evidence was accepted')
print('Inverse branch proof: evidence mutations rejected.')
