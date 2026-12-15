"""Reconstruct the water page before the observation record exercise."""
def previous_water_page(raw):
    text=raw.decode('utf-8')
    for name in ('observation','scripts'):
        prefix='<!-- water-'+name+':start -->'
        suffix='<!-- water-'+name+':end -->\n'
        assert text.count(prefix)==text.count(suffix)==1, 'water history markers changed'
        start=text.index(prefix)
        end=text.index(suffix,start)+len(suffix)
        text=text[:start]+text[end:]
    return text.encode('utf-8')
