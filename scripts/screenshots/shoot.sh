#!/bin/sh
# Photographs Cattery in a macOS VM of vitro's, each scene in light and dark.
# sh scripts/screenshots/shoot.sh <vm> <Cattery.dmg> <folder for the pictures>
set -eu

vm=$1
dmg=$2
out=$3
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$out"

keys() { vitro key "$vm" "$@"; }

# System Events is refused in the VM, and a default written by hand is read
# only at the next login, so the colours are switched where System Settings
# switches them.
colours() {
  vitro launch "$vm" python3 -c "import ctypes; ctypes.CDLL('/System/Library/PrivateFrameworks/SkyLight.framework/SkyLight').SLSSetAppearanceThemeLegacy($1)"
}

shot() {
  sleep 2
  vitro screenshot "$vm" --out "$out/$1-light.png"
  colours True
  sleep 3
  vitro screenshot "$vm" --out "$out/$1-dark.png"
  colours False
  sleep 2
}

vitro exec "$vm" rm -rf shots
vitro cp "$here" "$vm:shots"
vitro cp "$dmg" "$vm:Cattery.dmg"
vitro exec "$vm" sh shots/setup.sh Cattery.dmg
vitro wait --desktop "$vm"
colours False

for project in lanternfish kettle harbour; do
  vitro launch "$vm" open -a Cattery "src/$project"
  sleep 4
  keys ret
  sleep 2
  [ "$project" != harbour ] || shot code
  keys meta_l-w
  sleep 1
done

vitro launch "$vm" open -a Cattery src/tidewatch
sleep 4
keys ret
sleep 2
keys ret
shot window

keys meta_l-p
shot palette
keys k e t
shot palette-found
keys esc
sleep 1

keys meta_l-comma
shot preferences
