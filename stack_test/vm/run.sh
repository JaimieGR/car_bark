#!/usr/bin/env bash
set -euo pipefail
repo=$(cd -- "$(dirname -- "$0")/../.." && pwd)
state=${CAR_BARK_VM_DIR:-"${XDG_DATA_HOME:-$HOME/.local/share}/car-bark-vm"}
base="$state/debian-12-generic-amd64.qcow2"
network=user
media=()
if [[ $# -gt 0 && $1 != --* ]]; then base=$1; shift; fi
while (( $# )); do
    case "$1" in
        --offline) network=user,restrict=on; shift ;;
        --music)
            [[ $# -ge 2 && -d $2 ]] || { echo "Supply an audio folder after --music" >&2; exit 2; }
            media=(-map "$(realpath -- "$2")" /music); shift 2 ;;
        *) echo "Usage: run.sh [DEBIAN_IMAGE] [--music FOLDER] [--offline]" >&2; exit 2 ;;
    esac
done
mkdir -p -- "$state"
exec 9>"$state/run.lock"
flock -n 9 || { echo "This VM is already running" >&2; exit 1; }
firmware=()
if [[ -x "$state/runtime/usr/bin/qemu-system-x86_64" ]]; then
    export PATH="$state/runtime/usr/bin:$PATH"
    export LD_LIBRARY_PATH="$state/runtime/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
    export QEMU_MODULE_DIR="$state/runtime/usr/lib/x86_64-linux-gnu/qemu"
    firmware=(-L "$state/firmware")
fi
if [[ ! -e "$state/system.qcow2" ]]; then
    [[ $network == user ]] || { echo "First boot needs network access for guest setup" >&2; exit 2; }
    base=$(realpath -e -- "$base")
    qemu-img create -f qcow2 -F qcow2 -b "$base" "$state/system.new" 12G
    mv -- "$state/system.new" "$state/system.qcow2"
fi
echo 'instance-id: car-bark-01' > "$state/meta-data"
xorriso -as mkisofs -quiet -R -V CIDATA -o "$state/seed.iso" "$repo/stack_test/vm/user-data" "$state/meta-data"
xorriso -outdev "stdio:$state/console.new.iso" -blank as_needed -volid CARBARK \
    -map "$repo/center_console" /console "${media[@]}" -commit -end
mv -- "$state/console.new.iso" "$state/console.iso"
qemu-system-x86_64 "${firmware[@]}" -name "Car Bark" -machine accel=kvm:tcg -m 3072 -smp 2 \
    -drive "file=$state/system.qcow2,format=qcow2,if=virtio" \
    -drive "file=$state/seed.iso,media=cdrom,readonly=on" \
    -drive "file=$state/console.iso,media=cdrom,readonly=on" \
    -nic "$network,model=virtio-net-pci" -vga std -device usb-ehci -device usb-tablet \
    -audiodev "${CAR_BARK_AUDIO:-pa},id=sound" -device intel-hda -device hda-duplex,audiodev=sound -serial "file:$state/boot.log"
