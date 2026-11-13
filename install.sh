#!/usr/bin/env bash
# Packs and installs Hibernate Switch for the current user, replacing the old
# Spanish-named version (hibernar-menu@pablo) if it is present.
set -euo pipefail

UUID="hibernate-switch@psantoss26"
OLD="hibernar-menu@pablo"
DIR="$(cd "$(dirname "$0")" && pwd)"
EXT_DIR="$HOME/.local/share/gnome-shell/extensions"

if [[ -e "$EXT_DIR/$OLD" ]]; then
    gnome-extensions disable "$OLD" 2>/dev/null || true
    rm -rf "${EXT_DIR:?}/$OLD"
fi
current="$(gsettings get org.gnome.shell enabled-extensions)"
if [[ "$current" == *"$OLD"* ]]; then
    gsettings set org.gnome.shell enabled-extensions "$(python3 -c "import ast,sys;l=ast.literal_eval(sys.argv[1].replace('@as ',''));print([x for x in l if x!=sys.argv[2]])" "$current" "$OLD")"
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
gnome-extensions pack --force --out-dir "$TMP" "$DIR"
gnome-extensions install --force "$TMP/$UUID.shell-extension.zip"

if ! gnome-extensions enable "$UUID" 2>/dev/null; then
    current="$(gsettings get org.gnome.shell enabled-extensions)"
    if [[ "$current" != *"$UUID"* ]]; then
        gsettings set org.gnome.shell enabled-extensions "$(python3 -c "import ast,sys;l=ast.literal_eval(sys.argv[1].replace('@as ',''));l.append(sys.argv[2]);print(l)" "$current" "$UUID")"
    fi
    echo "Installed. Log out and back in to load it."
else
    echo "Installed and enabled."
fi
