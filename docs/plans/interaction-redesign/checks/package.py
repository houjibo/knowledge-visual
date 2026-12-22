"""Produce a double-clickable single file and a source handoff outside the checkout."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import argparse

DESIGN = Path(__file__).resolve().parents[1]
ROOT = DESIGN.parents[2]
CHANGE = ROOT / 'openspec/changes/archive/2026-12-22-pilot-lever-interaction'
DEMO = DESIGN / 'demo'


def standalone():
    html = (DEMO / 'lever.htm').read_text(encoding='utf-8')
    for name in ('lever.css', 'lever-model.js', 'lever.js'):
        style = name.endswith('.css')
        tag = 'style' if style else 'script'
        old = f'<link rel="stylesheet" href="{name}">' if style else f'<script src="{name}"></script>'
        text = (DEMO / name).read_text(encoding='utf-8')
        if html.count(old) != 1 or f'</{tag}' in text.lower():
            raise ValueError(f'Unexpected inline resource {name}')
        html = html.replace(old, f'<{tag}>\n{text}\n</{tag}>')
    return html


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path, help='New destination outside the repository')
    output = parser.parse_args().directory.resolve()
    if output.is_relative_to(ROOT):
        parser.error('Use a folder outside the repository to keep the published topic inventory separate.')
    output.mkdir(parents=True, exist_ok=False)
    html = output / 'play.html'
    html.write_text(standalone(), encoding='utf-8')
    archive = output / 'knowledge-visual-luna.zip'
    with ZipFile(archive, 'x', ZIP_DEFLATED) as package:
        package.write(html, 'play.html')
        package.writestr('START.md', '# 知识可视化互动改版\n\n[先玩一局](play.html) · [项目方案](docs/plans/interaction-redesign/README.md) · [GPT 6 Luna 任务单](docs/plans/interaction-redesign/handoff.md)\n')
        for folder in (DESIGN, CHANGE):
            for item in sorted(folder.rglob('*')):
                if item.is_file() and not item.is_symlink() and item.suffix in {
                    '.md','.yaml','.js','.cjs','.htm','.json','.css','.py','.png','.csv'
                }:
                    package.write(item, item.relative_to(ROOT))
    with ZipFile(archive) as package:
        assert package.testzip() is None
        assert package.read('play.html') == html.read_bytes()
        print(len(package.namelist()), 'files verified', archive)


if __name__ == '__main__':
    main()
