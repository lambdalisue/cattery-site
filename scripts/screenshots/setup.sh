#!/bin/sh
# Prepares a throwaway macOS account for the screenshots: Cattery from the
# disk image given, and made-up projects to run things in. Never run it in an
# account in use: it replaces ~/.zshrc, ~/src and Cattery's settings.
set -eu

dmg=$1
here=$(cd "$(dirname "$0")" && pwd)

mnt=$(mktemp -d)
pkill -x cattery || true
hdiutil attach -quiet -nobrowse -mountpoint "$mnt" "$dmg"
rm -rf /Applications/Cattery.app
cp -R "$mnt/Cattery.app" /Applications/
hdiutil detach -quiet "$mnt"
xattr -dr com.apple.quarantine /Applications/Cattery.app
/Applications/Cattery.app/Contents/MacOS/cattery --version

defaults write com.apple.dock autohide -bool true
defaults write com.apple.WindowManager StandardHideWidgets -bool true
killall Dock WindowManager || true

git config --global user.name "Demo"
git config --global user.email "demo@example.com"
git config --global init.defaultBranch main

printf "syntax on\nset number regexpengine=2\n" >"$HOME/.vimrc"

# Each project offers its commands ready to be run with Return, one a prompt,
# so that they are typed as far as the shell and Cattery can tell.
cat >"$HOME/.zshrc" <<'RC'
PROMPT='%F{blue}%1~%f %# '
PATH="$HOME/src/tidewatch/bin:$PATH"
export CLICOLOR=1
demo=("${(@f)$(cat .git/demo 2>/dev/null)}")
offer() {
  [[ -n ${demo[1]:-} ]] && print -z -- "${demo[1]}"
  demo=("${(@)demo[2,-1]}")
}
precmd_functions+=(offer)
RC

rm -rf "$HOME/src"
mkdir -p "$HOME/src/tidewatch/bin" "$HOME/src/tidewatch/src" "$HOME/src/kettle/src" "$HOME/src/lanternfish"

cd "$HOME/src/tidewatch"
cp "$here/tidewatch.py" bin/tidewatch
cp "$here/tide.png" bin/tide.png
chmod +x bin/tidewatch
cat >src/forecast.ts <<'TS'
import type { Station } from "./stations.ts";

export interface Tide {
  at: Date;
  height: number;
  kind: "high" | "low";
}

/** The local time a tide falls at. */
export function localTime(tide: Tide, station: Station): Date {
  return new Date(tide.at.getTime() + station.offsetMinutes * 60_000);
}

/** The next tide of a kind, or none when the forecast ends before it. */
export function next(tides: Tide[], kind: Tide["kind"]): Tide | undefined {
  const now = Date.now();
  return tides.find((tide) => tide.kind === kind && tide.at.getTime() > now);
}
TS
git init -q && git add -A && git commit -qm "print the next tides of a station"
git commit -qm "draw the day's curve in the terminal" --allow-empty
git commit -qm "say when a station has no forecast" --allow-empty
git tag v1.4.0 HEAD~1
printf '%s\n' 'tidewatch today "Port Merrow"' 'git log --oneline --decorate' >.git/demo

cd "$HOME/src/kettle"
cat >Makefile <<'MK'
test:
	@echo "whistles after four minutes ... ok"
	@echo "whistles only once ............ failed"
	@exit 1
MK
git init -q && git add -A && git commit -qm "whistle after a while"
printf '%s\n' 'make test' >.git/demo

cd "$HOME/src/lanternfish"
echo "<h1>Lanternfish</h1>" >index.html
git init -q && git add -A && git commit -qm "start the notes"
printf '%s\n' 'python3 -m http.server 8000' >.git/demo

mkdir -p "$HOME/src/harbour"
cd "$HOME/src/harbour"
cp "$HOME/src/tidewatch/src/forecast.ts" .
git init -q && git add -A && git commit -qm "borrow the forecast"
printf '%s\n' 'vim forecast.ts' >.git/demo

settings="$HOME/Library/Application Support/Cattery"
rm -rf "$settings"
mkdir -p "$settings"
printf "columns = 100\nrows = 29\n" >"$settings/appearance.toml"
