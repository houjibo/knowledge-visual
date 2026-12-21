"""Join local scan and interaction registrations. Run at the matching revision."""
import csv
import json
from collections import Counter
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ASSESS = HERE.parents[3] / 'docs/assessments'
source = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / 'scan-results.json'
report = json.loads(source.read_text(encoding='utf-8'))
evidence = json.loads((ASSESS / 'interaction-evidence.json').read_text(encoding='utf-8'))
registered = {path for group in evidence['groups'] for path in group['pages']}
items = {row['path']:row for row in json.loads((ASSESS / 'page-inventory.json').read_text(encoding='utf-8'))['pages']
         if row['kind'] == 'topic'}
if set(items) != {r['path'] for r in report['rows']} or len(items) != len(report['rows']):
    raise SystemExit('扫描结果与当前主题清单不同，请先重新扫描。')

# These are observations at the audited revision, not permanent classifications.
confirmed = {'physics/middle/simple-machines.html':'力矩与焦点、保存反馈',
             'math/middle/pythagorean-theorem.html':'仅查看答案就计完成',
             'chemistry/uni/07-titration.html':'重置、无效输入、首轮计分'}
if report['release'] != dict(schema_version=1, revision='c67d6ad48d012c086c766fb85320abd6d798e8c5',
                             site_files_modified=False):
    confirmed = {}
rows = []
for row in report['rows']:
    path = row['path']
    overflow = row['width'] - row['clientWidth']
    long = row['chars'] >= 800 or row['longest'] >= 80
    if path in confirmed:
        group = 'A 已复现'
    elif overflow > 0 or row['unmarked']:
        group = 'B 操作复核'
    elif long:
        group = 'C 阅读复核'
    elif path not in registered:
        group = 'D 补路径证据'
    else:
        group = 'E 轮换抽查'
    rows.append([group, items[path]['title'], path, confirmed.get(path, ''), overflow, row['unmarked'],
                 row['chars'], row['longest'], row['height'], '有' if path in registered else '无'])
writer = csv.writer(sys.stdout, lineterminator='\n')
writer.writerow(['建议队列','主题','路径','已复现摘要','横溢像素','待核控件','初态字符','最长段落或列表项','初态高度','有登记'])
writer.writerows(sorted(rows, key=lambda r:(r[0], -r[4], -r[5], -r[6], r[2])))
print(dict(sorted(Counter(r[0] for r in rows).items())), file=sys.stderr)
