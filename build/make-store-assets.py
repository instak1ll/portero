# Generates the Microsoft Store logos and tiles from the Portero icon.
# Usage: python build\make-store-assets.py
import os
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.join(BASE, '..', 'store', 'assets')
os.makedirs(DEST, exist_ok=True)


def icon(size):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    pad = int(size * 0.04)
    d.rounded_rectangle(
        (pad, pad, size - pad, size - pad),
        radius=int(size * 0.21),
        fill=(16, 18, 22, 255),
        outline=(44, 48, 58, 255),
        width=max(2, int(size * 0.012)),
    )
    width = int(size * 0.52)
    height = int(size * 0.10)
    x0 = (size - width) // 2
    colors = [(62, 213, 152, 255), (242, 166, 59, 255), (91, 155, 248, 255)]
    for i, color in enumerate(colors):
        y = int(size * 0.30) + i * int(size * 0.155)
        d.rounded_rectangle((x0, y, x0 + width, y + height), radius=height // 2, fill=color)
        d.rounded_rectangle(
            (x0 + int(size * 0.045), y + int(height * 0.27),
             x0 + int(size * 0.045) + int(size * 0.21), y + height - int(height * 0.27)),
            radius=int(height * 0.23), fill=(16, 18, 22, 255),
        )
    return img


base = icon(1024)
for n in (44, 50, 150, 300, 620, 1080):
    base.resize((n, n), Image.LANCZOS).save(os.path.join(DEST, f'logo-{n}.png'))


def tile(w, h):
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, w, h), radius=int(h * 0.12),
                        fill=(16, 18, 22, 255), outline=(44, 48, 58, 255), width=3)
    ico = base.resize((int(h * 0.55), int(h * 0.55)), Image.LANCZOS)
    img.alpha_composite(ico, (int(h * 0.10), int(h * 0.225)))
    try:
        font = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', int(h * 0.20))
    except Exception:
        font = ImageFont.load_default()
    d.text((int(h * 0.75), h // 2), 'Portero', font=font,
           fill=(238, 240, 246, 255), anchor='lm')
    return img


tile(310, 150).save(os.path.join(DEST, 'tile-310x150.png'))
tile(620, 300).save(os.path.join(DEST, 'tile-620x300.png'))
print('Store assets written to', DEST)
