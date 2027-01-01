"""Restore the train/test browser assertion before samples became collapsible."""


def before_train_test_disclosure_test(raw):
    text = raw.decode('utf-8')
    line = "  await page.locator('#sample-review-summary').click();\n"
    assert text.count(line) == 1, 'training/test historical browser assertion changed'
    return text.replace(line, '').encode('utf-8')
