#!/usr/bin/env python3
"""按主题路径交叉统计交互证据登记与静态控件线索。"""

import argparse
from collections import Counter
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / "scripts"))
from interaction_risks import scan


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--paths", action="store_true", help="列出有候选 div 且未登记的主题路径")
    args = parser.parse_args()

    source = ROOT / "docs/assessments"
    inventory = json.loads((source / "page-inventory.json").read_text(encoding="utf-8"))
    groups = json.loads((source / "interaction-evidence.json").read_text(encoding="utf-8"))["groups"]
    topics = {row["path"]: row for row in inventory["pages"] if row["kind"] == "topic"}
    registered = {path for group in groups for path in group["pages"]}
    unknown = registered - topics.keys()
    if unknown:
        raise SystemExit(f"交互证据引用了主题清单以外的路径 {sorted(unknown)}")

    risks = [row for row in scan(ROOT) if row["path"] in topics]
    candidates = {row["path"] for row in risks if row["controls"]}
    loops = {row["path"] for row in risks if row["loops"]}
    controls = Counter(kind for row in risks for _, kind in row["controls"])
    absent = topics.keys() - registered

    print("登记仅表示存在部分自动化场景记录。未登记不能推断没有测试，静态线索需要浏览器复核。")
    print(f"清单含 {inventory['total']} 个 HTML 文件，按主题路径去重。交互证据共 {len(groups)} 组。")
    print(f"主题页候选 div 共 {sum(controls.values())} 个", dict(sorted(controls.items())))
    print("分组\t主题\t已登记\t未登记\t含候选div\t候选且未登记\t候选且已登记\t含内联while")

    def report(label, paths):
        print(label, len(paths), len(paths & registered), len(paths & absent),
              len(paths & candidates), len(paths & candidates & absent),
              len(paths & candidates & registered), len(paths & loops), sep="\t")

    report("全站", set(topics))
    subjects = sorted({row["subject"] or "未分类" for row in topics.values()})
    stages = ["primary", "middle", "high", "uni", None]
    for subject in subjects:
        paths = {p for p, row in topics.items() if (row["subject"] or "未分类") == subject}
        report(subject, paths)
        for stage in stages:
            subset = {p for p in paths if topics[p]["stage"] == stage}
            if subset:
                report(f"  {subject}/{stage or '无学段'}", subset)
    for stage in stages:
        report(f"学段/{stage or '无学段'}", {p for p, row in topics.items() if row["stage"] == stage})

    if args.paths:
        print("\n含候选 div 且未登记的主题")
        for path in sorted(candidates & absent):
            print(path)


if __name__ == "__main__":
    main()
