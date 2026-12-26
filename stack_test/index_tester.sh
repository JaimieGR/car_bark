#!/usr/bin/env bash
set -eu

usage() {
    echo "Usage: index_tester.sh [--index FOLDER] [--system PROFILE] [--persist]"
    echo "Profiles live in stack_test/config/systems. The default uses the DMI product version."
    echo "Open FOLDER/index.html in Firefox. Relative folders start at the project root."
}

folder=center_console
system_profile=
persist=false
while (( $# )); do
    case "$1" in
        -h|--help) usage; exit 0 ;;
        --persist) persist=true; shift ;;
        --index|--system)
            if (( $# < 2 )) || [[ -z $2 || $2 == --* ]]; then
                usage >&2; exit 2
            fi
            if [[ $1 == --index ]]; then folder=$2; else system_profile=$2; fi
            shift 2 ;;
        *) usage >&2; exit 2 ;;
    esac
done

project_root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
systems_dir="$project_root/stack_test/config/systems"
if [[ -z $system_profile && -r /sys/class/dmi/id/product_version ]]; then
    detected=$(< /sys/class/dmi/id/product_version)
    if [[ $detected =~ ^[a-zA-Z0-9_-]+$ && -f "$systems_dir/$detected.json" ]]; then
        system_profile=$detected
    fi
fi
if [[ -n $system_profile ]]; then
    if [[ ! $system_profile =~ ^[a-zA-Z0-9_-]+$ || ! -f "$systems_dir/$system_profile.json" ]]; then
        echo "Unknown display profile: $system_profile" >&2
        exit 2
    fi
    size=$(python3 - "$systems_dir/$system_profile.json" <<'PYTHON'
import json
import math
import sys

try:
    with open(sys.argv[1]) as source:
        panel = json.load(source)
    dimensions = []
    for axis, ratio in (("width", 16), ("height", 9)):
        target_mm = 7 * 25.4 * ratio / math.hypot(16, 9)
        pixels, mm, scale = panel[axis + "_px"], panel[axis + "_mm"], panel["desktop_scale"]
        if any(type(v) not in (int, float) or not math.isfinite(v) or v <= 0 for v in (pixels, mm, scale)):
            raise ValueError("panel measurements and scale must be positive numbers")
        dimensions.append(max(1, round(target_mm * pixels / mm / scale)))
    print(*dimensions)
except (KeyError, ValueError, TypeError, OSError, OverflowError) as error:
    sys.exit(f"Invalid display profile {sys.argv[1]}: {error}")
PYTHON
)
    read -r width height <<< "$size"
else
    system_profile="96-PPI fallback"
    width=586
    height=330
fi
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
if [[ $persist == true ]]; then
    profile="${XDG_DATA_HOME:-$HOME/.local/share}/car-bark/firefox"
    if [[ -d "$HOME/snap/firefox/common" ]]; then
        profile="$HOME/snap/firefox/common/car-bark-preview"
    fi
else
    profile=$(mktemp -d "$profile_parent/index-tester.XXXXXXXX")
    trap 'rm -rf -- "$profile"' EXIT
fi
mkdir -p "$profile/chrome"
cat > "$profile/user.js" <<'PREFS'
user_pref("toolkit.legacyUserProfileCustomizations.stylesheets", true);
user_pref("browser.aboutwelcome.enabled", false);
user_pref("browser.shell.checkDefaultBrowser", false);
PREFS
echo '#navigator-toolbox { display: none !important; }' > "$profile/chrome/userChrome.css"

echo "Display profile: $system_profile ($width × $height logical pixels)"
firefox --no-remote --profile "$profile" --width "$width" --height "$height" "$index_file"
