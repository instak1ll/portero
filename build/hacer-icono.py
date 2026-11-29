# Icono de Portero: tres ranuras de puerto sobre una losa oscura.
import os
from PIL import Image, ImageDraw

LADO = 256
img = Image.new('RGBA', (LADO, LADO), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# Losa con esquinas redondeadas.
d.rounded_rectangle((10, 10, 246, 246), radius=54, fill=(16, 18, 22, 255), outline=(44, 48, 58, 255), width=3)

# Tres ranuras, como puertos en un panel.
colores = [(62, 213, 152, 255), (242, 166, 59, 255), (91, 155, 248, 255)]
alto = 26
ancho = 132
x0 = (LADO - ancho) // 2
for i, color in enumerate(colores):
    y = 78 + i * 40
    d.rounded_rectangle((x0, y, x0 + ancho, y + alto), radius=alto // 2, fill=color)
    d.rounded_rectangle((x0 + 12, y + 7, x0 + 12 + 54, y + alto - 7), radius=6, fill=(16, 18, 22, 255))

destino = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'icono.png')
img.save(destino)
img.save(os.path.join(os.path.dirname(destino), 'icono.ico'), sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print('icono.png e icono.ico escritos en', os.path.dirname(destino))
