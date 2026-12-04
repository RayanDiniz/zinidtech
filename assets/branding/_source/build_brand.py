#!/usr/bin/env python3
"""Gera os logotipos SVG da ZinidTech e da ZinidTech Academy.

O texto dos logotipos é convertido em curvas (paths) a partir da fonte Inter
(licença SIL OFL 1.1), então os SVGs não dependem de nenhuma fonte instalada.

Uso:  python3 build_brand.py [--fonts DIR]
Requer: fontTools (pip install fonttools). Os PNGs/ICO são gerados por
build_png.sh (rsvg-convert e ImageMagick).
"""
import argparse
import os
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

RED = "#E32636"
RED_DARK = "#C91D2B"
BG = "#101114"
WHITE = "#FFFFFF"
GRAY = "#A1A1AA"
BORDER = "#303139"

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, ".."))


def num(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return s if s != "-0" else "0"


class Face:
    def __init__(self, path):
        self.font = TTFont(path)
        self.gs = self.font.getGlyphSet()
        self.cmap = self.font.getBestCmap()
        self.upm = self.font["head"].unitsPerEm
        self.cap = self.font["OS/2"].sCapHeight
        self.hmtx = self.font["hmtx"]

    def size_for_cap(self, cap_height):
        return cap_height * self.upm / self.cap

    def run(self, text, size, tracking=0.0, kerns=None):
        """Retorna (d, largura) com a linha de base em y=0 e origem x=0."""
        kerns = kerns or {}
        s = size / self.upm
        x = 0.0
        parts = []
        for i, ch in enumerate(text):
            g = self.cmap[ord(ch)]
            pen = SVGPathPen(self.gs, ntos=num)
            self.gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x, 0)))
            parts.append(pen.getCommands())
            x += self.hmtx[g][0] * s
            if i < len(text) - 1:
                x += tracking + kerns.get(text[i:i + 2], 0.0) * size
        return " ".join(p for p in parts if p), x

    def width(self, text, size, tracking=0.0, kerns=None):
        return self.run(text, size, tracking, kerns)[1]


# ---------------------------------------------------------------- símbolo
# Grade de 64 x 64. O Z ocupa x 8..56 e y 10..54: duas barras horizontais
# (trilhas) ligadas por uma diagonal (o "caminho" entre dois pontos).
TOP = (8, 10, 48, 8)       # x, y, w, h
BOT = (8, 46, 48, 8)
_SLOPE = -32 / 26          # dx/dy das bordas da diagonal


def _diag_points():
    def x_at(x0, y0, y):
        return x0 + _SLOPE * (y - y0)
    y1, y2 = 19, 45  # folga de 1 unidade entre a diagonal e cada barra
    return [
        (x_at(40, 19, y1), y1),
        (x_at(56, 19, y1), y1),
        (x_at(56, 19, y2), y2),
        (x_at(40, 19, y2), y2),
    ]


def symbol(bar, diag, track=None):
    """Elementos do símbolo na grade 64x64."""
    pts = " ".join(f"{num(x)},{num(y)}" for x, y in _diag_points())
    out = [
        f'<rect x="{TOP[0]}" y="{TOP[1]}" width="{TOP[2]}" height="{TOP[3]}" fill="{bar}"/>',
        f'<polygon points="{pts}" fill="{diag}"/>',
        f'<rect x="{BOT[0]}" y="{BOT[1]}" width="{BOT[2]}" height="{BOT[3]}" fill="{bar}"/>',
    ]
    if track:  # trilha de progresso da Academy: três módulos
        c1, c2, c3 = track
        for i, c in enumerate((c1, c2, c3)):
            x = 8 + i * 17
            out.append(f'<rect x="{x}" y="59" width="14" height="3" fill="{c}"/>')
    return "\n    ".join(out)


# ---------------------------------------------------------------- esquemas
SCHEMES = {
    # nome: (barras/texto, diagonal, destaque do texto Academy)
    "dark": (WHITE, RED, RED),             # para fundos escuros
    "light": (BG, RED, RED_DARK),          # para fundos claros
    "mono-black": (BG, BG, BG),
    "mono-white": (WHITE, WHITE, WHITE),
}


def svg(viewbox, body, title, extra=""):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewbox}" '
        f'role="img" aria-label="{title}"{extra}>\n'
        f"  <title>{title}</title>\n{body}\n</svg>\n"
    )


def write(path, content):
    full = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(content)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--fonts", default="/usr/share/fonts/opentype/inter")
    args = ap.parse_args()
    bold = Face(os.path.join(args.fonts, "Inter-Bold.otf"))
    regular = Face(os.path.join(args.fonts, "Inter-Regular.otf"))
    medium = Face(os.path.join(args.fonts, "Inter-Medium.otf"))

    # -------- ZinidTech: símbolo compacto e logo horizontal
    for name, (fg, diag, accent) in SCHEMES.items():
        write(
            f"zinidtech/logo-compact-{name}.svg",
            svg("0 0 64 64", f"  <g>\n    {symbol(fg, diag)}\n  </g>", "ZinidTech"),
        )

        # horizontal: Z em (0..48 x 0..44); texto com altura de caixa-alta 22
        cap = 22
        sz_b = bold.size_for_cap(cap)
        sz_r = regular.size_for_cap(cap)
        d1, w1 = bold.run("Zinid", sz_b, tracking=-0.01 * sz_b)
        d2, w2 = regular.run("Tech", sz_r, tracking=-0.005 * sz_r)
        gap = 0.02 * sz_b
        x0 = 48 + 15
        base = 33
        total = x0 + w1 + gap + w2
        body = (
            f'  <g transform="translate(-8 -10)">\n    {symbol(fg, diag)}\n  </g>\n'
            f'  <path transform="translate({num(x0)} {base})" d="{d1}" fill="{fg}"/>\n'
            f'  <path transform="translate({num(x0 + w1 + gap)} {base})" d="{d2}" fill="{fg}"/>'
        )
        write(
            f"zinidtech/logo-horizontal-{name}.svg",
            svg(f"0 0 {num(total)} 44", body, "ZinidTech"),
        )

    # -------- ZinidTech Academy
    for name, (fg, diag, accent) in SCHEMES.items():
        trk = (fg, fg, GRAY if name in ("dark",) else (BORDER if name == "light" else fg))
        if name == "dark":
            trk = (RED, GRAY, BORDER)
        elif name == "light":
            trk = (RED_DARK, GRAY, "#D4D4D8")
        else:
            trk = (fg, fg, fg)
        # símbolo da Academy: Z + trilha de progresso (3 módulos)
        write(
            f"academy/logo-academy-compact-{name}.svg",
            svg(
                "0 0 64 64",
                f"  <g transform=\"translate(0 -1.5)\">\n    {symbol(fg, diag, trk)}\n  </g>",
                "ZinidTech Academy",
            ),
        )

        # horizontal: símbolo (0..48 x 0..52) + bloco de texto de duas linhas
        cap1, cap2 = 17, 10
        sz1 = bold.size_for_cap(cap1)
        d1, w1 = bold.run("ZinidTech", sz1, tracking=-0.01 * sz1)
        sz2 = medium.size_for_cap(cap2)
        word = "ACADEMY"
        w2_nat = medium.width(word, sz2)
        trk2 = (w1 - w2_nat) / (len(word) - 1)  # justifica à largura de ZinidTech
        d2, w2 = medium.run(word, sz2, tracking=trk2)
        x0 = 48 + 15
        top = 4
        base1 = top + cap1
        base2 = base1 + 9 + cap2
        total = x0 + w1
        body = (
            f'  <g transform="translate(-8 -10)">\n    {symbol(fg, diag, trk)}\n  </g>\n'
            f'  <path transform="translate({num(x0)} {num(base1)})" d="{d1}" fill="{fg}"/>\n'
            f'  <path transform="translate({num(x0)} {num(base2)})" d="{d2}" fill="{accent}"/>'
        )
        write(
            f"academy/logo-academy-horizontal-{name}.svg",
            svg(f"0 0 {num(total)} 52", body, "ZinidTech Academy"),
        )

    # -------- favicon e ícones de aplicação (fundo escuro fixo)
    def tile(radius, scale, track, label):
        c = 32
        s = scale
        tr = (RED, GRAY, BORDER) if track else None
        shift_y = -1.5 * s if track else 0
        bg = (
            f'  <rect width="64" height="64" rx="{radius}" fill="{BG}"/>'
            if radius
            else f'  <rect width="64" height="64" fill="{BG}"/>'
        )
        return svg(
            "0 0 64 64",
            f'{bg}\n  <g transform="translate({num(c - c * s)} {num(c - c * s + shift_y)}) scale({s})">\n'
            f"    {symbol(WHITE, RED, tr)}\n  </g>",
            label,
        )

    write("zinidtech/favicon.svg", tile(14, 0.9, False, "ZinidTech"))
    write("zinidtech/app-icon.svg", tile(0, 0.78, False, "ZinidTech"))
    write("academy/favicon.svg", tile(14, 0.84, True, "ZinidTech Academy"))
    write("academy/app-icon.svg", tile(0, 0.78, True, "ZinidTech Academy"))

    # -------- elementos básicos: padrão de trilhas (tileável 160x160)
    pat = (
        f'  <rect width="160" height="160" fill="none"/>\n'
        f'  <g fill="none" stroke="{BORDER}" stroke-width="1">\n'
        f'    <path d="M0 40H64L96 72H160"/>\n'
        f'    <path d="M0 120H32L64 88H112L136 112H160"/>\n'
        f'    <path d="M80 0V24L96 40"/>\n'
        f'  </g>\n'
        f'  <g fill="{BG}" stroke="{BORDER}" stroke-width="1">\n'
        f'    <circle cx="64" cy="40" r="3"/><circle cx="96" cy="72" r="3"/>\n'
        f'    <circle cx="32" cy="120" r="3"/><circle cx="112" cy="88" r="3"/>\n'
        f'  </g>\n'
        f'  <circle cx="96" cy="40" r="3" fill="{RED}"/>'
    )
    write("zinidtech/pattern-traces.svg", svg("0 0 160 160", pat, "Padrão de trilhas ZinidTech"))
    print("SVGs gerados em", OUT)


if __name__ == "__main__":
    main()
