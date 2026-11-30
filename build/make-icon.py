# Portero icon: three port slots on a dark slab.
import os
from PIL import Image, ImageDraw

SIZE = 256
img = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# Slab with rounded corners.
d.rounded_rectangle((10, 10, 246, 246), radius=54, fill=(16, 18, 22, 255), outline=(44, 48, 58, 255), width=3)

# Three slots, like ports on a panel.
colors = [(62, 213, 152, 255), (242, 166, 59, 255), (91, 155, 248, 255)]
height = 26
width = 132
x0 = (SIZE - width) // 2
for i, color in enumerate(colors):
    y = 78 + i * 40
    d.rounded_rectangle((x0, y, x0 + width, y + height), radius=height // 2, fill=color)
    d.rounded_rectangle((x0 + 12, y + 7, x0 + 12 + 54, y + height - 7), radius=6, fill=(16, 18, 22, 255))

target = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'icon.png')
img.save(target)
img.save(os.path.join(os.path.dirname(target), 'icon.ico'), sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print('icon.png and icon.ico written to', os.path.dirname(target))
