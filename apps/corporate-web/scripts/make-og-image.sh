#!/usr/bin/env bash
# Gera public/og-default.png (1200x630), imagem de compartilhamento em redes sociais.
# Requer python3, rsvg-convert e a fonte Inter instalada. O PNG resultante é versionado.
set -euo pipefail
cd "$(dirname "$0")"
BRAND=../../../assets/branding/zinidtech
python3 - "$BRAND" <<'PY'
import re, sys
brand = sys.argv[1]
def inner(path):
    s = open(path, encoding="utf-8").read()
    s = re.sub(r"<title>.*?</title>", "", s, flags=re.S)
    return re.search(r"<svg[^>]*>(.*)</svg>", s, flags=re.S).group(1)
t = open("og-image.template.svg", encoding="utf-8").read()
t = t.replace("@@PATTERN@@", inner(f"{brand}/pattern-traces.svg")).replace("@@LOGO@@", inner(f"{brand}/logo-horizontal-dark.svg"))
open("og-image.generated.svg", "w", encoding="utf-8").write(t)
PY
rsvg-convert -w 1200 -h 630 og-image.generated.svg -o ../public/og-default.png
rm -f og-image.generated.svg
echo "public/og-default.png gerado."
