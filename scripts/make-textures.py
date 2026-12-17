"""Generate the original wood, linen and leather textures for My Library."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ASSETS = Path(__file__).resolve().parents[1] / "assets"
rng = np.random.default_rng(1024)


def noise(width, height, across, down):
    grid = rng.random((down, across))
    image = Image.fromarray(np.uint8(grid * 255))
    return np.asarray(image.resize((width, height), Image.Resampling.BICUBIC)) / 255 - .5


def wood(filename, base, knots, horizontal=False):
    w, h = 540, 944
    y, x = np.mgrid[0:h, 0:w].astype(float)
    warp = x + 19 * np.sin(y / 290 + x / 130) + 35 * noise(w, h, 5, 4)
    for kx, ky, scale in knots:
        dx, dy = x - kx, y - ky
        warp += scale * np.tanh(dx / 19) * np.exp(-np.square(dy / 123) - np.square(dx / 74))
    grain = np.sin(warp * .45 + 3 * noise(w, h, 24, 6))
    fine = np.sin(warp * 3.1)
    pores = np.maximum(0, np.sin(warp * 1.48 + 3 * noise(w, h, 63, 40))) ** 17
    glow = .37 + .27 * noise(w, h, 9, 4) + .13 * noise(w, h, 28, 8)
    glow += .046 * grain + .017 * fine - .074 * pores
    glow += .027 * rng.standard_normal((h, w))
    image = Image.fromarray(np.uint8(np.clip(np.array(base)[None, None, :] * (.64 + glow[:, :, None] * 1.55), 0, 255)))
    if horizontal:
        image = image.transpose(Image.Transpose.ROTATE_90)
    image.save(ASSETS / filename, quality=83, method=6)


wood("walnut.webp", (78, 48, 32), [(120, 245, 19), (382, 645, 27)])
wood("shelf.webp", (133, 80, 49), [(235, 365, 21), (440, 695, 20)], True)

w = h = 176
y, x = np.mgrid[0:h, 0:w]
weft = np.cos(x * np.pi / 2) * (1 + .5 * np.cos(y * np.pi / 2))
warp = np.cos(y * np.pi / 2) * (1 - .5 * np.cos(x * np.pi / 2))
thread = noise(w, h, 65, 51) * 42
linen = np.clip(151 + (warp + weft) * 13 + thread + rng.normal(0, 13, (h, w)), 0, 255)
Image.fromarray(linen.astype(np.uint8)).save(ASSETS / "linen.webp", quality=87, method=6)

cells = noise(w, h, 49, 52)
leather = 150 + 99 * cells + 50 * noise(w, h, 20, 23) + rng.normal(0, 10, (h, w))
Image.fromarray(np.uint8(np.clip(leather, 0, 255))).filter(ImageFilter.UnsharpMask(1, 90, 0)).save(
    ASSETS / "leather.webp", quality=83, method=6
)
