"""Draw the site's icons: a globe on a stand whose ball is a sound wave.

Usage (needs `pip install resvg-py`):

    python3 scripts/build_icons.py public/icons

Output:

  favicon.svg, 32.png   browser tabs: three bars, on whole pixels at 16 and 32 px
  192.png, 512.png      installed app, with rounded corners
  maskable.png          Android, which cuts its own shape: the drawing stays in the middle 80%
  180.png               iPhone, which rounds the corners itself and wants no transparency
"""
import math
import sys
from pathlib import Path

import resvg_py

BLUE, PAPER, CORAL = '#1f4e8c', '#faf8f5', '#f07a5a'


def globe(cx, cy, bars, width, ring, tilt, line, base_y, base):
    """Bars [(x, half its height)] in half a ring of that radius, on a base; the middle bar in colour."""
    x, y = ring * math.sin(math.radians(tilt)), -ring * math.cos(math.radians(tilt))
    ball = ''.join(
        f'<path stroke="{CORAL if dx == 0 else PAPER}" stroke-width="{width}" d="M{cx + dx:g} {cy - h:g}V{cy + h:g}"/>'
        for dx, h in bars
    )
    stand = (
        f'<path stroke="{PAPER}" stroke-width="{line}" d="M{cx + x:.4g} {cy + y:.4g}A{ring} {ring} 0 0 1 {cx - x:.4g} {cy - y:.4g}'
        f'M{cx} {cy + ring:g}V{base_y}M{cx - base} {base_y}H{cx + base}"/>'
    )
    return f'<g fill="none" stroke-linecap="round">{ball}{stand}</g>'


def svg(size, corner, drawing):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">'
        f'<rect width="{size}" height="{size}" rx="{corner}" fill="{BLUE}"/>{drawing}</svg>\n'
    )


def app(corner, scale):
    on_ball = [(dx, round(math.sqrt(138**2 - dx**2) - 17)) for dx in (-108, -54, 0, 54, 108)]
    drawing = globe(234, 228, on_ball, 34, 182, 23.5, 24, 454, 72)  # tilted like the earth
    return svg(512, corner, f'<g transform="translate(256 256) scale({scale}) translate(-256 -256)">{drawing}</g>')


def main(out):
    favicon = svg(32, 6.5, globe(14, 12, [(-6, 4), (0, 6), (6, 4)], 4, 12.5, 40, 3, 29, 5))
    (out / 'favicon.svg').write_text(favicon, encoding='utf-8')
    for name, source, size in [
        ('32', favicon, 32),
        ('180', app(0, 0.9), 180),
        ('192', app(112, 0.94), 192),
        ('512', app(112, 0.94), 512),
        ('maskable', app(0, 0.82), 512),
    ]:
        (out / f'{name}.png').write_bytes(bytes(resvg_py.svg_to_bytes(svg_string=source, width=size, height=size)))


if __name__ == '__main__':
    main(Path(sys.argv[1]))
