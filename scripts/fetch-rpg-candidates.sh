#!/usr/bin/env bash
# Fetch exact candidate source revisions into a new local directory; no build or deployment.
set -euo pipefail
if [[ $# != 2 ]]; then
  echo "Usage: bash scripts/fetch-rpg-candidates.sh {wesnoth|cdda} NEW_SOURCE_DIRECTORY" >&2
  exit 2
fi
case "$1" in
  wesnoth) repo=https://github.com/rosebudai/wesnoth.git; revision=89f781f9e956b742469d40b7b333b8a8966462f5 ;;
  cdda) repo=https://github.com/wasmga-me/Cataclysm-DDA-wasm.git; revision=5c437121b105f88fcd495977a9a503a4fabfe4b4 ;;
  *) echo "Unknown candidate" >&2; exit 2 ;;
esac
destination="$2"
if [[ -e "$destination" || -L "$destination" ]]; then
  echo "Destination must not exist" >&2; exit 2
fi
mkdir -- "$destination"
git -C "$destination" init
git -C "$destination" remote add origin "$repo"
git -C "$destination" fetch --depth=1 origin "$revision"
git -C "$destination" checkout --detach FETCH_HEAD
test "$(git -C "$destination" rev-parse HEAD)" = "$revision"
printf 'Pinned source: %s @ %s\n' "$repo" "$revision"
printf 'Review licenses, build scripts and submodule URLs before building. No assets have been published.\n'
