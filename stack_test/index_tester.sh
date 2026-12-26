#!/usr/bin/env bash
set -eu

usage() {
    echo "Usage: index_tester.sh [--index FOLDER]"
    echo "Open FOLDER/index.html in Firefox. Relative folders start at the project root."
}

case "$#:${1:-}" in
    0:) folder=center_console ;;
    1:--help|1:-h) usage; exit 0 ;;
    2:--index) folder=${2:?Supply a folder after --index} ;;
    *) usage >&2; exit 2 ;;
esac

project_root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
if [[ $folder != /* ]]; then
    folder="$project_root/$folder"
fi
index_file="$folder/index.html"
if [[ ! -f $index_file || ! -r $index_file ]]; then
    echo "Cannot read $index_file" >&2
    exit 1
fi

# A fresh profile gives the preview its own window size and hides browser toolbars.
# Snap Firefox needs a profile directory it can see inside its sandbox.
profile_parent=${TMPDIR:-/tmp}
if [[ -d "$HOME/snap/firefox/common" ]]; then
    profile_parent="$HOME/snap/firefox/common"
fi
profile=$(mktemp -d "$profile_parent/index-tester.XXXXXXXX")
trap 'rm -rf -- "$profile"' EXIT
mkdir "$profile/chrome"
cat > "$profile/user.js" <<'PREFS'
user_pref("toolkit.legacyUserProfileCustomizations.stylesheets", true);
user_pref("browser.aboutwelcome.enabled", false);
user_pref("browser.shell.checkDefaultBrowser", false);
PREFS
echo '#navigator-toolbox { display: none !important; }' > "$profile/chrome/userChrome.css"

# 7 inches diagonally at 16:9 and 96 logical pixels per inch.
firefox --no-remote --profile "$profile" --width 586 --height 330 "$index_file"
