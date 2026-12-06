#!/usr/bin/env bash
# Original flakon rasmlarini seed/images/ ga yuklab oladi.
# Ishga tushirish (VELORA-BACKEND papkasida):  bash seed/download-images.sh
# Rasmlar Fragrantica'dan olinadi, oq foni olib tashlanadi (seed/remove-bg.js)
# va .gitignore tufayli GitHub'ga chiqmaydi.
set -e
cd "$(dirname "$0")"
mkdir -p images

download() {
  echo "  ↓ $1"
  curl -sSfL -A "Mozilla/5.0" -e "https://www.fragrantica.com/" "https://fimgs.net/mdimg/perfume/o.$2.jpg" -o "images/$1.jpg"
}

download baccarat-rouge-540 33519
download santal-33 12201
download gypsy-water 3575
download wood-sage-sea-salt 25529
download sauvage-elixir 68415
download aventus 9828
download oud-wood 1826
download bleu-de-chanel 49912
download coco-mademoiselle 611
download miss-dior 68905
download libre 56077
download shalimar 53
download naxos 30529
download interlude-man 15294
download layton 39314
download angels-share 62615

echo "Oq fon olib tashlanmoqda..."
node remove-bg.js
echo "Tayyor: $(ls images/*.png | wc -l | tr -d " ") ta shaffof rasm seed/images/ ichida. Endi: npm run seed"
