"""Draws the OpenCivic icon (same shapes as web/public/icon.svg) as PNGs for the web manifest and the Android app.
Run from the repo root: python3 android/tools/make-icons.py   (needs Pillow)"""
from PIL import Image, ImageDraw
import os

FOREST, SAGE, LIME = (24, 40, 14, 255), (244, 250, 237, 255), (178, 235, 118, 255)
SS = 4  # supersampling for smooth edges


def glyph(d, ox, oy, u):
    """The three shapes of icon.svg; (ox, oy) is where the 64-unit canvas starts, u is pixels per unit."""
    for (x, y, w, h, c) in [(18, 30, 28, 18, SAGE), (26, 16, 12, 18, LIME), (14, 48, 36, 4, SAGE)]:
        d.rectangle([ox + x * u, oy + y * u, ox + (x + w) * u - 1, oy + (y + h) * u - 1], fill=c)


def render(size, kind):
    s = size * SS
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if kind == "any":      # rounded square like icon.svg
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=s * 14 // 64, fill=FOREST)
        u = s / 64
        glyph(d, 0, 0, u)
    else:                  # maskable / adaptive: glyph (36x36 units) centred, inside the 80% safe zone
        if kind == "maskable":
            d.rectangle([0, 0, s, s], fill=FOREST)
        u = s * 0.5 / 36   # glyph width = 50% of the icon
        glyph(d, s / 2 - 32 * u, s / 2 - 34 * u, u)  # glyph centre is (32, 34) in icon.svg
    return img.resize((size, size), Image.LANCZOS)


def save(img, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, optimize=True)


for n in (192, 512):
    save(render(n, "any"), f"web/public/icons/icon-{n}.png")
save(render(512, "maskable"), "web/public/icons/icon-maskable-512.png")
RES = "android/app/src/main/res"
for dens, px in {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}.items():
    save(render(px, "any"), f"{RES}/mipmap-{dens}/ic_launcher.png")
save(render(432, "foreground"), f"{RES}/drawable-nodpi/ic_launcher_foreground.png")
