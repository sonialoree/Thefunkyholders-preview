"""Build the PWA's public/ folder from the artifact's single-file app.

Usage: python3 build.py path/to/artifact.html
"""
import json, os, shutil, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, 'public')
LOGO = os.path.join(HERE, '..', 'logo', 'the-funky-holders-logo.png')
BG = (27, 16, 36)

HEAD = '''<meta name="theme-color" content="#1b1024">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Atelier">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<script>%s</script>
'''

MANIFEST = {
    'name': 'Atelier · The Funky Holders',
    'short_name': 'Atelier',
    'description': 'Stoc, rețete, prețuri, comenzi și etichete pentru lumânări.',
    'lang': 'ro',
    'start_url': '/',
    'scope': '/',
    'display': 'standalone',
    'background_color': '#1b1024',
    'theme_color': '#1b1024',
    'icons': [
        {'src': '/icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
        {'src': '/icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
        {'src': '/icons/icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
    ],
}


def icon(size, pad):
    logo = Image.open(LOGO).convert('RGBA')
    logo = logo.crop(logo.getbbox())
    inner = int(size * (1 - 2 * pad))
    scale = inner / max(logo.size)
    logo = logo.resize((max(1, int(logo.width * scale)), max(1, int(logo.height * scale))), Image.LANCZOS)
    im = Image.new('RGBA', (size, size), BG + (255,))
    im.alpha_composite(logo, ((size - logo.width) // 2, (size - logo.height) // 2))
    return im.convert('RGB')


def main(src):
    html = open(src, encoding='utf-8').read()
    shim = open(os.path.join(HERE, 'shim.js'), encoding='utf-8').read()
    marker = '<meta name="viewport"'
    assert marker in html, 'viewport meta not found'
    i = html.index(marker)
    j = html.index('>', i) + 1
    html = html[:j] + '\n' + HEAD.replace('%s', shim) + html[j:]
    if os.path.isdir(PUB):
        shutil.rmtree(PUB)
    os.makedirs(os.path.join(PUB, 'icons'))
    open(os.path.join(PUB, 'index.html'), 'w', encoding='utf-8').write(html)
    for f in os.listdir(os.path.join(HERE, 'static')):
        shutil.copy(os.path.join(HERE, 'static', f), os.path.join(PUB, f))
    json.dump(MANIFEST, open(os.path.join(PUB, 'manifest.webmanifest'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    icon(180, .1).save(os.path.join(PUB, 'icons', 'apple-touch-icon.png'))
    icon(192, .1).save(os.path.join(PUB, 'icons', 'icon-192.png'))
    icon(512, .1).save(os.path.join(PUB, 'icons', 'icon-512.png'))
    icon(512, .2).save(os.path.join(PUB, 'icons', 'icon-maskable-512.png'))
    lg = Image.open(LOGO).convert('RGBA')
    lg = lg.crop(lg.getbbox())
    lg.thumbnail((512, 512))
    lg.save(os.path.join(PUB, 'icons', 'logo.png'))
    print('built', PUB, len(html), 'bytes')


if __name__ == '__main__':
    main(sys.argv[1])
