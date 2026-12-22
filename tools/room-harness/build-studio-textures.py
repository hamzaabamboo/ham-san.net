import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

out = Path(sys.argv[1] if len(sys.argv) > 1 else "apps/astro/public/models/studio")
rng = np.random.default_rng(20261127)


def noise(shape, sigma):
    field = gaussian_filter(rng.standard_normal(shape), sigma, mode="wrap")
    return field / (np.abs(field).max() + 1e-9)


def save(name, pixels, quality=86):
    Image.fromarray(np.clip(pixels, 0, 255).astype(np.uint8)).save(out / f"{name}.webp", quality=quality, method=6)


def normal(name, height, strength):
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * strength
    dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * strength
    vector = np.dstack([-dx, dy, np.ones_like(height)])
    vector /= np.linalg.norm(vector, axis=2, keepdims=True)
    save(name, vector * 127.5 + 127.5, 90)


def oak(size=1024, rows=16):
    colour = np.zeros((size, size, 3))
    height = np.ones((size, size))
    grain = noise((size, size), (0.7, 46)) * 0.6 + noise((size, size), (2.4, 90)) * 0.8
    honey = np.array([204, 151, 100.0])
    band = size // rows
    for row in range(rows):
        cut = int(rng.integers(0, size))
        for half in range(2):
            columns = (np.arange(size // 2) + cut + half * size // 2) % size
            tint = 1 + rng.uniform(-0.085, 0.07)
            warm = rng.uniform(-7, 7)
            region = np.ix_(np.arange(row * band, (row + 1) * band), columns)
            colour[region] = honey * tint + [warm * 0.4, 0, -warm]
        for seam in (cut, (cut + size // 2) % size):
            height[row * band : (row + 1) * band, [seam, (seam + 1) % size]] = 0
        height[row * band : row * band + 2] = 0
    colour *= (1 + 0.1 * grain)[..., None]
    soft = gaussian_filter(height, 0.7, mode="wrap")
    colour *= (0.42 + 0.58 * soft)[..., None]
    save("oak", colour)
    normal("oak-normal", soft + grain * 0.025, 2.2)


def wallpaper(size=512):
    thread = noise((size, size), (0.9, 7)) + 0.55 * noise((size, size), (5, 0.9))
    normal("wallpaper-normal", gaussian_filter(thread, 0.6, mode="wrap"), 1.5)


def veneer(width=512, height=1024):
    fibre = noise((height, width), (130, 0.8)) * 0.5 + noise((height, width), (240, 7)) * 0.8
    save("veneer", np.array([190, 139, 91.0]) * (1 + 0.1 * fibre)[..., None])


def shag(size=512):
    tuft = noise((size, size), 1.3) + 0.6 * noise((size, size), 5)
    save("shag", np.array([82, 66, 57.0]) * (1 + 0.42 * tuft)[..., None])
    normal("shag-normal", tuft, 2.6)


def linen(size=256):
    y, x = np.mgrid[0:size, 0:size] * (2 * np.pi / size)
    weave = np.sin(x * 48) * np.cos(y * 24) + np.cos(x * 24) * np.sin(y * 48)
    normal("linen-normal", weave * 0.32 + noise((size, size), 1.1) * 0.4, 0.75)


def kilim(width=512, height=1952):
    image = Image.new("RGB", (width, height), (45, 104, 108))
    draw = ImageDraw.Draw(image)
    cream, ink, wine = (228, 221, 205), (43, 42, 46), (116, 46, 48)
    fire = [ink, (236, 214, 170), (226, 150, 62), (190, 78, 44), ink]

    def serrated(cx, cy, half_width, half_height, fill, steps=9):
        right = []
        for step in range(steps):
            a, b = step / steps, (step + 1) / steps
            y = cy - half_height + 2 * half_height * a / 2
            next_y = cy - half_height + half_height * b
            right += [(cx + half_width * b, y), (cx + half_width * b * 0.8, next_y)]
        top = [(cx, cy - half_height), *right, (cx + half_width, cy)]
        outline = top + [(x, 2 * cy - y) for x, y in reversed(top)]
        draw.polygon(outline + [(2 * cx - x, y) for x, y in reversed(outline)], fill=fill)

    for left, mirror in ((0, 1), (width, -1)):
        def stripe(start, end, fill):
            xs = sorted((left + mirror * start, left + mirror * end))
            draw.rectangle([xs[0], 0, xs[1], height], fill=fill)
        stripe(0, 18, ink)
        stripe(18, 30, cream)
        stripe(30, 40, ink)
        stripe(40, 104, cream)
        stripe(104, 114, ink)
        stripe(114, 124, cream)
        for index in range(9):
            serrated(left + mirror * 72, 110 + index * 216, 22, 34, wine, 4)
    for center in (290, 976, 1662):
        for index, fill in enumerate(fire):
            scale = 1 - index * 0.19
            serrated(width / 2, center, 122 * scale, 206 * scale, fill)
    for center in (633, 1319):
        serrated(width / 2, center, 60, 92, cream, 6)
        serrated(width / 2, center, 38, 60, wine, 5)
    wool = noise((height, width), (0.8, 2.2)) * 0.12 + noise((height, width), 0.7) * 0.1
    save("kilim", np.asarray(image, float) * (1 + wool)[..., None])


out.mkdir(parents=True, exist_ok=True)
oak()
wallpaper()
veneer()
shag()
linen()
kilim()
