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

# Preserve the earlier count evidence when the published-site request guard changes.
from check_measurement_catalog_history import previous_count
name='tests/browser/middle-ai-smart-society-system.spec.js'
raw=(Path(__file__).resolve().parents[1]/name).read_bytes()
restored=previous_count(name,raw)
assert b'const fromPublishedSite' not in restored
assert b"const host = new URL(request.url()).hostname;" in restored
try:
    previous_count(name,raw.replace(b'url.pathname.startsWith(published.pathname)',b'true',1))
except AssertionError:
    pass
else:
    raise AssertionError('Unrecognized published request guard accepted')

# Preserve the prior public smoke flow while opening the search settings
# disclosure before it changes the data order.
live_name='tests/browser/published-live-site.spec.js'
live_raw=(Path(__file__).resolve().parents[1]/live_name).read_bytes()
live_restored=previous_count(live_name,live_raw)
assert b"await page.locator('#settings-details > summary').click();" not in live_restored
assert live_restored.count(b"await page.locator('#order-select').selectOption('shuffled');") == 1
try:
    previous_count(live_name,live_raw.replace(b"await page.locator('#settings-details > summary').click();\n",b'',1))
except AssertionError:
    pass
else:
    raise AssertionError('Missing search disclosure history guard')
