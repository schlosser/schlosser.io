#!/usr/bin/env bash
# Reconstruct the old renderer in an empty scratch directory without touching the checkout.
set -euo pipefail
root=$(git rev-parse --show-toplevel)
cd "$root"
dest=${1:?Pass a new scratch directory}
mkdir "$dest"
dest=$(cd "$dest" && pwd)
base=e050af395893720e05feb1236b0e7aa148988a97
git ls-tree -r "$base" > "$dest/inventory"
mkdir "$dest/source"
git archive "$base" -- . ':(exclude)_img' | tar -x -C "$dest/source"
node -e 'console.log(JSON.stringify({aspectRatios:require("./src/generated/ratios.json"), sizes:[20,400,800,1600]}))' > "$dest/source/_data/responsiveMetadata.json"
(
  cd "$dest/source"
  export BUNDLE_FROZEN=true DISABLE_JEKYLL_PRESS=true
  bundle check || bundle install
  bundle exec ruby "$root/scripts/migration/export.rb" "$dest/site" "$dest/docs.json"
)
(
  cd "$dest"
  node "$root/scripts/migration/convert.mjs" docs.json site source/_data/travelPhotos.json
)
diff -ru "$dest/src/content" src/content
diff "$dest/src/anchors.json" src/anchors.json
diff "$dest/src/excerpts.json" src/excerpts.json
node scripts/migration/parity.mjs "$dest/site" dist
node scripts/migration/shuffle.mjs "$dest/site" dist "$dest/shuffle.json"
