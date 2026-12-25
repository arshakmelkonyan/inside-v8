"""Bundle the standalone mobile reader. No desktop files or network required."""
from pathlib import Path
from base64 import b64encode

root = Path(__file__).resolve().parent
src, fonts = root / 'src', root / 'fonts'
css = ''
for license in sorted(fonts.glob('*OFL*')):
    css += '/* '+license.read_text()+' */\n'
for family, file, weight in [
    ('Source Sans 3','sans.woff2','200 900'),
    ('Source Serif 4','serif.woff2','400'),
    ('Noto Sans Armenian','NotoSansArmenian-Regular.ttf','400'),
    ('Noto Sans Armenian','NotoSansArmenian-Bold.ttf','700'),
    ('Noto Serif Armenian','NotoSerifArmenian-Regular.ttf','400'),
]:
    data = b64encode((fonts/file).read_bytes()).decode('ascii')
    css += f'@font-face{{font-family:"{family}";src:url(data:font/{file.split(".")[-1]};base64,{data});font-weight:{weight};font-display:swap}}\n'
css += '\n'.join((src/name).read_text() for name in ('reader.css','figures.css','chip.css','kinetics.css'))
scripts = ['course','armenian','art','motion','pixel','base','chip','activities','guide','figures','checks','kinetics','reader']
js = '\n'.join((src/(file+'.js')).read_text() for file in scripts)
page = (src/'shell.html').read_text().replace('/* theme */',css).replace('/* reader */',js)
assert 'playground' not in page.lower()
(root/'index.html').write_text(page)
