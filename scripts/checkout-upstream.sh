#!/usr/bin/env bash
# Sparse-clones the upstream sources pinned in catalogs.json into <dir>/web and <dir>/enhanced.
set -euo pipefail
dir=$1
root=$(cd "$(dirname "$0")/.." && pwd)
web=$(node -p "require('$root/catalogs.json').jellyfinWeb")
enhanced=$(node -p "require('$root/catalogs.json').jellyfinEnhanced")
rm -rf "$dir/web" "$dir/enhanced"
git -c advice.detachedHead=false clone --quiet --depth 1 --branch "$web" --filter=blob:none --sparse https://github.com/jellyfin/jellyfin-web.git "$dir/web"
git -C "$dir/web" sparse-checkout set --no-cone /src/apps/dashboard/ /src/strings/en-us.json
git -c advice.detachedHead=false clone --quiet --depth 1 --branch "$enhanced" --filter=blob:none --sparse https://github.com/n00bcodr/Jellyfin-Enhanced.git "$dir/enhanced"
git -C "$dir/enhanced" sparse-checkout set --no-cone /Jellyfin.Plugin.JellyfinEnhanced/Configuration/
