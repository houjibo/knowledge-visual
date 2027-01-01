"""Restore the probability page before its supplemental disclosures were added."""
import re


def before_probability_supplemental_disclosures(page):
    style, count = re.subn(
        r'(?m)^/\* probability-supplemental-disclosure:start \*/\n[\s\S]*?'
        r'^/\* probability-supplemental-disclosure:end \*/\n',
        '', page)
    assert count == 1, 'probability supplemental disclosure style markers changed'
    page = style

    script, count = re.subn(
        r'(?m)^<!-- probability-supplemental-disclosure:script:start -->\n[\s\S]*?'
        r'^<!-- probability-supplemental-disclosure:script:end -->\n',
        '', page)
    assert count == 1, 'probability supplemental disclosure script markers changed'
    page = script

    for identifier, label in (
        ('eventIndependenceDisclosure', '补充实验 · 用有序结果判断事件独立性'),
        ('probabilityLawsDisclosure', '补充实验 · 计算并集与对立事件的概率'),
    ):
        opening = (f'<details class="supplemental-details" id="{identifier}" data-supplemental>\n'
                   f'  <summary>{label}</summary>\n')
        assert page.count(opening) == 1, f'{identifier} opening changed'
        page = page.replace(opening, '')
        marker = 'event-independence' if identifier == 'eventIndependenceDisclosure' else 'probability-laws'
        current = f'</section>\n</details>\n<!-- {marker}:content:end -->'
        previous = f'</section>\n<!-- {marker}:content:end -->'
        assert page.count(current) == 1, f'{identifier} closing changed'
        page = page.replace(current, previous)

    current_links = (
        ('<p><a href="#eventIndependence">用有序结果判断事件独立性</a></p>',
         '<p style="text-align:center"><a href="#eventIndependence" style="color:#a5f3fc">'
         '用有序结果判断事件独立性</a></p>'),
        ('<p><a href="#probabilityLaws">计算并集与对立事件的概率</a></p>',
         '<p style="text-align:center"><a href="#probabilityLaws" style="color:#a5f3fc">'
         '计算并集与对立事件的概率</a></p>'),
    )
    for current, previous in current_links:
        assert page.count(current) == 1, 'supplemental link changed'
        page = page.replace(current, previous)

    page, count = re.subn(r'(?m)^<nav class="supplemental-links" aria-label="补充概率实验">\n', '', page)
    assert count == 1, 'supplemental navigation opening changed'
    page, count = re.subn(r'(?m)^</nav>\n', '', page)
    assert count == 1, 'supplemental navigation closing changed'
    return page
