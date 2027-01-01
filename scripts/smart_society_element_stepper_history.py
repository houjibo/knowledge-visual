"""Restore the smart-society page before its element-stepper redesign."""
import re


def before_smart_society_element_stepper(page):
    style, count = re.subn(
        r'(?m)^    \.element-review \{ margin-top: 10px; \}\n'
        r'    \.element-review > summary \{ min-height: 44px; display: flex; align-items: center; cursor: pointer; font-weight: 800; \}\n'
        r'    \.element-review > summary:focus-visible \{ outline: 3px solid #185adb; outline-offset: 3px; \}\n',
        '', page)
    assert count == 1, 'smart-society stepper style changed'
    page = style

    markup, count = re.subn(
        r'(?m)^        <p class="source-note" id="elements-progress">.*?</p>\n'
        r'        <div class="case-list" id="element-list"></div>\n'
        r'        <details class="case-card element-review" id="element-review" hidden>\n'
        r'          <summary>.*?</summary>\n'
        r'          <ol class="progress-list" id="element-history"></ol>\n'
        r'        </details>\n',
        '        <div class="case-list" id="element-list"></div>\n', page)
    assert count == 1, 'smart-society stepper markup changed'
    page = markup

    replacements = (
        ('<legend>当前要素匹配正确后继续</legend>', '<legend>六个要素都匹配后再检查</legend>'),
        ('id="check-elements">核对并进入下一项</button>', 'id="check-elements">检查要素匹配</button>'),
        ('class="feedback" role="status" aria-live="polite">请选择当前要素对应的环节。</p>',
         'class="feedback" role="status" aria-live="polite">请先为每个要素选择环节。</p>'),
    )
    for current, previous in replacements:
        assert page.count(current) == 1, f'smart-society stepper text changed: {current}'
        page = page.replace(current, previous)
    return page


def before_smart_society_element_stepper_tests(raw):
    """Restore the browser test before sequential matching coverage."""
    text = raw.decode()
    pattern = r'(?s)  for \(const \[element, component\] of Object\.entries\(mapping\)\) \{.*?  \}\n(?=  const boundary = \{)'
    old_loop = '\n'.join([
        '  for (const [element, component] of Object.entries(mapping)) {',
        '    await page.locator(`input[name="element-${element}"][value="${component}"]`).check();',
        '  }',
        "  await page.locator('#check-elements').click();",
        ''
    ])
    text, count = re.subn(pattern, lambda _: old_loop, text, count=1)
    assert count == 1, 'smart-society stepper completion helper changed'

    pattern = (r"(?s)  await expect\(page\.locator\('#element-list \.case-card'\)\).*?"
               r"(?=  await expect\(page\.locator\('#boundary-panel'\)\)\.toBeVisible\(\);)")
    old_main = '\n'.join([
        "  await expect(page.locator('#element-list .case-card')).toHaveCount(6);",
        "  await expect(page.locator('#boundary-panel')).toBeHidden();",
        "  await expect(page.locator('#control-panel')).toBeHidden();",
        '',
        "  await page.locator('#check-elements').click();",
        "  await expect(page.locator('#elements-status')).toContainText('没有选择环节');",
        '',
        '  // Wrong element mapping is rejected.',
        '  await page.locator(\'input[name="element-sensing"][value="travel-app"]\').check();',
        '  for (const [element, component] of Object.entries({',
        "    network: 'comm-network', 'data-platform': 'data-center',",
        "    decision: 'algo-dispatch', application: 'camera-sensor', 'people-rule': 'management-rule'",
        '  })) {',
        '    await page.locator(`input[name="element-${element}"][value="${component}"]`).check();',
        '  }',
        "  await page.locator('#check-elements').click();",
        "  await expect(page.locator('#elements-status')).toContainText('请重新判断');",
        "  await expect(page.locator('#boundary-panel')).toBeHidden();",
        '',
        '  // Correct all six.',
        '  await page.locator(\'input[name="element-sensing"][value="camera-sensor"]\').check();',
        '  await page.locator(\'input[name="element-application"][value="travel-app"]\').check();',
        "  await page.locator('#check-elements').click();",
        ''
    ])
    text, count = re.subn(pattern, lambda _: old_main, text, count=1)
    assert count == 1, 'smart-society stepper main test changed'

    text, count = re.subn(
        r"(?m)^  await page\.getByRole\('button', \{name: '核对并进入下一项'\}\)\.focus\(\);\n"
        r"^  await page\.keyboard\.press\('Enter'\);\n"
        r"^  await expect\(page\.locator\('#elements-progress'\)\)\.toContainText\('第 2 / 6 项'\);\n",
        '', text)
    assert count == 1, 'smart-society stepper keyboard test changed'
    return text.encode()
