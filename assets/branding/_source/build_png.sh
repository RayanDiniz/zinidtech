#!/usr/bin/env bash
# Gera os PNGs e o favicon.ico a partir dos SVGs de assets/branding/.
# Requer: rsvg-convert (librsvg) e ImageMagick (convert).
# Execute build_brand.py antes, para regenerar os SVGs.
set -euo pipefail
cd "$(dirname "$0")/.."

for dir in zinidtech academy; do
  mkdir -p "$dir/png"
  for svg in "$dir"/logo-*.svg; do
    name="$(basename "$svg" .svg)"
    case "$name" in
      *horizontal*)
        rsvg-convert -w 1600 "$svg" -o "$dir/png/$name.png"
        # margem transparente (zona de proteção mínima para uso em PNG)
        convert "$dir/png/$name.png" -bordercolor none -border 48x48 "$dir/png/$name.png" ;;
      *) rsvg-convert -w 512 "$svg" -o "$dir/png/$name.png" ;;
    esac
  done

  for s in 16 32 48; do
    rsvg-convert -w "$s" -h "$s" "$dir/favicon.svg" -o "$dir/png/favicon-$s.png"
  done
  convert "$dir/png/favicon-16.png" "$dir/png/favicon-32.png" "$dir/png/favicon-48.png" "$dir/favicon.ico"

  for s in 1024 512 192; do
    rsvg-convert -w "$s" -h "$s" "$dir/app-icon.svg" -o "$dir/png/app-icon-$s.png"
  done
  rsvg-convert -w 180 -h 180 "$dir/app-icon.svg" -o "$dir/png/apple-touch-icon.png"
done
rsvg-convert -w 640 -h 640 zinidtech/pattern-traces.svg -o zinidtech/png/pattern-traces.png
echo "PNGs gerados."
