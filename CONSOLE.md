# Car Bark console

## Try a drive on the laptop

Run `./stack_test/index_tester.sh --persist` on the Lemur Pro. Use its built-in screen for the calibrated preview. The persistent option uses a separate Firefox profile for Car Bark. Omit it for a disposable test session.

1. On Home, tap **Choose file** and select a local audio file that Firefox can decode. Playback starts. The file stays on the device.
2. Tap **Start drive**. The marker follows a short fictional route through two turns to Market. **Pause drive** freezes it. At the destination, **Replay drive** starts over.
3. Tap **Expand** or press **9**. The map takes the available app area. Press **6** to return to both tiles. The drive and audio continue across screen changes.
4. Open **Apps** or press **7**. Type part of an app name to filter the list. Press Escape to leave the search field, then use the seek pair and Select. The original **Button test** is in this library.
5. Play for several seconds, pause, close Firefox, and launch with `--persist` again. The player restores the most recently selected file and position, paused. **Play** resumes it. You can run the local drive and player with networking disconnected.

## Where the state lives

The HTML console owns the dock, app library, key sheet, and physical-button dispatcher. Home assembles the two tiles. Opening a screen replaces only the app content above the dock. The driver can switch views without starting a new page or recreating the underlying audio player.

**Navigation** owns one simulated trip. Its route uses four points on a schematic street map. Elapsed time determines the current leg, marker position, next instruction, and remaining distance to that turn. The compact and expanded views read the same trip. A full browser reload resets the simulation.

**Local music** owns one HTML audio element for the lifetime of the console. Both the tile and the full player operate it. Selecting a file gives Firefox permission to read it. The player uses a local object URL for immediate playback and stores one copy of the file in IndexedDB for the next launch. A bookmark records the file identity and elapsed seconds every three seconds during playback, on pause, and on page exit. Selecting a different file replaces the stored selection. Storage limits, clearing the profile, or changing browser profiles affect what can be restored. An unsupported file shows a playback error.

**Pocket Casts** has a local launcher screen. Its web player and the **Zoomquilt** shortcut open separate browser tabs. Ctrl+W returns to the console. External tabs manage their own playback, sign-in, and shortcuts. The Home audio controls currently operate the local player.

### How a button reaches an app

Tapping **Pause** calls the local player's playback function. On the physical-control path, the shell recognizes **1 + 2**, translates it to the same operation, and sends it to that player. The audio element reports its resulting state to whichever player view is visible. This avoids two independent play/pause flags drifting apart. A future Bluetooth service would report the phone's confirmed playback state back through the same view.

The Home screen and full-screen navigation follow the same pattern. Starting a drive creates a timer owned by the navigation app. When Home is replaced, the timer keeps advancing the trip. When a map view becomes visible, it draws the current position. The future HUD can consume the same turn instruction without rendering the map.

| Component | Where to look | Role |
| --- | --- | --- |
| Console shell | `center_console/shell/console.js` | Creates dock controls, routes manual inputs, switches screens, and filters the app library. |
| Home and layout | `center_console/apps/home/home.js` and `center_console/dashboard.css` | Places Navigation and Now Playing side by side. |
| Navigation | `center_console/apps/navigation/navigation.js` | Holds trip state and renders either map view. |
| Local player | `center_console/apps/localmusic/player.js` | Owns playback, file selection, local storage, and bookmark recovery. |
| Website entries | `center_console/apps/pocketcasts/` and `center_console/apps/zoomquilt/` | Supply app-owned icons. Pocket Casts also supplies a local launch screen. |

## Touch and physical controls

| Control | Current behavior |
| --- | --- |
| 1 / 2 | Increase or decrease local playback volume by 5%. Hold to repeat. |
| 1 + 2 | Simulate a dial press. Toggle playback or choose a file when the player is empty. |
| 3 / 4 | Move focus to the previous or next action on the current screen. |
| 5 | Activate the focused action, or the first available action when entering a screen. |
| 6 / 7 / 8 | Home dashboard / searchable app library / return Home from an app. |
| 9 / 0 | Open navigation / show the Talk input for testing. |
| K | Toggle the physical-button diagram. Its controls invoke the same handlers. |

Typing in the library search field takes precedence over console shortcuts. The dock keeps Home centered between the two existing website shortcuts. The current build uses fixed positions so the physical-size tests are repeatable.

## Boot it as a Linux stereo

Use an x86-64 Linux host with QEMU, xorriso, and a graphical desktop. On Ubuntu the relevant packages are `qemu-system-x86`, `qemu-system-gui`, `qemu-utils`, and `xorriso`. Get the **Debian 12 generic amd64 qcow2** image and its SHA512SUMS from the [official Debian cloud image directory](https://cloud.debian.org/images/cloud/bookworm/latest/). Keep the base image at the same path after creating the VM.

```bash
./stack_test/vm/run.sh ~/Downloads/debian-12-generic-amd64.qcow2
```

To supply audio for the guest file picker, use the `--music FOLDER` option. Its contents are copied into a read-only virtual CD at each launch. A folder containing a single test track keeps startup quick.

```bash
./stack_test/vm/run.sh ~/Downloads/debian-12-generic-amd64.qcow2 --music ~/Music/console-test
```

The launcher creates a writable disk overlay, a cloud-init setup CD, and a second CD containing the current console. First boot needs internet access to install Firefox ESR, Xorg, Openbox, LightDM, and PulseAudio. After setup, the guest signs into the driver session and opens the local dashboard in Firefox kiosk mode. In the guest chooser, use Ctrl+L and enter `/mnt/car-bark/music/` to reach the supplied files. The virtual CDs carry the app and test media. The guest disk holds the browser profile, bookmarks, and imported track across restarts. Launching the VM again packages the current project files onto a fresh CD.

With the prepared local VM, use `./stack_test/vm/run.sh` to boot, or `./stack_test/vm/run.sh --offline` to test without external network access. The launcher also accepts `--music FOLDER` with either command.

The default guest has 2 virtual CPUs, 3 GiB RAM, and a sparse 12 GiB virtual disk. KVM is preferred and software emulation is the fallback. State and the serial boot log live under `~/.local/share/car-bark-vm/` by default. Set `CAR_BARK_VM_DIR` to use a different instance. Use QEMU's **System → Power Down** for a clean shutdown.

## What each planned app would own

| App | Proposed responsibility | First useful acceptance test |
| --- | --- | --- |
| Settings | Display brightness, preferred audio source, pinned apps, download storage | Change one preference, restart, and see it restored. |
| Bluetooth player | Receive phone audio, display available track metadata, send supported transport commands | Reconnect a paired phone and pause/resume it from the console. |
| Local music | Index a chosen music folder, queue tracks, and play supported files offline | Play an album with networking disabled and advance to the next track. |
| YouTube Music web | Launch the official website with a persistent sign-in | Reopen the site after reboot and check session, playback, and controls on the selected Linux browser. |
| Custom YouTube Music app | Investigate supported service integration and which playback controls can be exposed | Demonstrate a supported playback path before committing to a separate client. Keep local files independently usable offline. |
| Podcasts | Follow feeds, download episodes, show download progress and size, remember position | Download an episode, disconnect Wi-Fi, restart, and resume it. Account synchronization is a separate feature. |
| Navigation | Share a regional offline map, routing state, and turn instructions between the console and HUD | Calculate a route offline and update both displays when the driver changes route. |
| Weather | Fetch a forecast for a chosen location and cache its timestamp | Reopen offline and see when the displayed forecast was last updated. |
| Audible | Offer a verified playback path for the user's library | First play a title downloaded on the phone through Bluetooth. Evaluate the official web player separately. |

YouTube documents membership and periodic reconnection requirements for official music downloads. Test offline playback in the chosen client before promising a console feature. Audible documents its supported apps and devices. Phone downloads provide an initial path for offline audiobooks. [YouTube Music downloads](https://support.google.com/youtubemusic/answer/6313535?co=GENIE%3DPlatform%3DDesktop&hl=en) · [Audible supported devices](https://help.audible.com/s/article/devices-compatible-with-audible?language=en_US)

## Verified on the Lemur Pro

The prepared x86-64 guest reached the dashboard unattended under KVM. With external networking disabled, a test drive and a silent WAV played together. After a clean shutdown, the guest booted again without the source music folder and restored the file paused at 0:10. A separate Firefox run exercised both turns, arrival, replay, app search, button selection, and returning Home. This validates software playback and state recovery. Speaker output, Bluetooth, real GPS, and ignition power behavior still need hardware tests.

## Proposed build order

1. **Evaluate the two tiles.** Drive the simulation with a real local file. Test touch, keyboard focus, and switching apps. Decide whether the next turn, distance, track name, and pause control are legible on the seven-inch screen.
2. **Make navigation real for one town.** Package a local street map. Replace the simulated route with an offline route between two selected points. Feed the same next-turn state into the tile, expanded map, and eventual driver display. Then add a GPS receiver and test stale or lost position.
3. **Give the audio tile more sources.** Build a local library, queue, and track seeking. Add a Linux Bluetooth audio service for the phone. Give each source its actual capabilities so seek means next track for music and a short skip for spoken audio. Keep one active playback source and preserve its position when switching screens.
4. **Add downloads.** For podcasts, start with one feed, one episode download, offline playback, and a saved position. Decide separately whether Pocket Casts account synchronization is needed. Use the official YouTube Music website first. Evaluate its supported offline behavior on the chosen OS before designing a custom integration. For Audible, first test phone downloads played through Bluetooth. Track source-specific offline support in Settings.
5. **Finish the library and dock.** Add Settings and Weather, including age of the last forecast. Include the YouTube Music web player and Audible in the library when tested. Add pinned or recent app shortcuts around the fixed Home button. Begin with a fixed dashboard layout; introduce tile selection after two real sources work together.
6. **Move to the target board.** Measure cold start, idle and playback memory, touch latency, map rendering, audio-device recovery, wake, and shutdown. Choose a native service or webview host when a tested feature needs it. Test physical buttons and Bluetooth on the real hardware.

## Pinned Test Controller and media controls

In the VM, open **Apps → Test Controller → Pin controls**. The dashboard returns with a physical-control replica beside it. Use **Menu**, **Seek**, and **Select** in the panel to open another app. **Unpin** releases the space. The VM profile remembers the choice after a restart. **K** still opens the larger key sheet.

The shell dispatcher in `center_console/shell/console.js` handles keyboard shortcuts, the key sheet, and the pinned panel. Home and Local Music render the same Now Playing component. Both that component and the dial send playback commands through `center_console/shell/media.js`. Local Music owns its file, bookmark, and audio element and publishes change events for its title, elapsed time, paused state, and available controls. Switching views leaves the active source running. Activating another source disconnects the prior listener and pauses the previous source. Pocket Casts and Zoomquilt remain external websites.
