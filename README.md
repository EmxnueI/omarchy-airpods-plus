<h1 align="center">AirPods Plus for Omarchy</h1>

<p align="center">
  Your AirPods in the Omarchy bar, with an equalizer, left/right balance and spatial audio built in.
</p>

<p align="center">
  <img src="docs/demo.gif" alt="The connection card and the panel, with the equalizer being adjusted" width="760">
</p>

<p align="center"><a href="docs/demo.mp4">Watch the video</a></p>

> **Warning from the developer:** I destroyed my eardrums testing this, and they
> died happy. The sound is so clear it's crazy. Somehow I sometimes like it better
> than Apple's own version, and I'm as surprised as you are.
>
> *No actual eardrums were harmed. But +10 dB of bass is a lot, so start with the
> volume low.*

This is a modified version of
[AirPods Experience](https://github.com/MB-JAMBON/omarchy-pods) by MB-JAMBON,
which builds on [omarchy-pods](https://github.com/thisisgm/omarchy-pods) by GM
and [librepods](https://github.com/kavishdevar/librepods) by Kavish Devar. See
[Credits](#credits).

## What this version adds

- **Equalizer**: bass, mids and treble from -10 to +10 dB, heard while you drag.
  It runs inside the AirPods' own PipeWire output, so there is no extra audio
  device. Boosts lower the overall level first, so they do not clip.
- **Balance** between left and right, and a **volume** slider.
- **Spatial audio**: Fixed, or Head Tracked, which keeps the music in place while
  you turn your head. It aims slightly ahead to make up for the Bluetooth delay,
  and moves the middle if you face a new way for about 25 seconds. Tested and
  measured on AirPods Pro 2; the other models are untested.
- **AAC is preferred** over SBC-XQ, since AAC is the codec AirPods are tuned for.
- **The Off listening mode works** on AirPods that ignored it, by allowing it first.
- The connection card is in English and its colors load on current Omarchy.

Settings are remembered and applied again when the AirPods reconnect.

## Every model gets its own panel

The panel only shows what your AirPods can do.

| | | |
|:---:|:---:|:---:|
| <img src="docs/panel-airpods-2.png" width="260" alt="AirPods 2 panel"><br>**AirPods 1 and 2** | <img src="docs/panel-airpods-3.png" width="260" alt="AirPods 3 panel"><br>**AirPods 3** | <img src="docs/panel-airpods-4.png" width="260" alt="AirPods 4 panel"><br>**AirPods 4** |
| <img src="docs/panel-airpods-4-anc.png" width="260" alt="AirPods 4 with ANC panel"><br>**AirPods 4 with ANC** | <img src="docs/panel-airpods-pro.png" width="260" alt="AirPods Pro panel"><br>**AirPods Pro** | <img src="docs/panel-airpods-pro-2.png" width="260" alt="AirPods Pro 2 panel"><br>**AirPods Pro 2** |
| <img src="docs/panel-airpods-pro-3.png" width="260" alt="AirPods Pro 3 panel"><br>**AirPods Pro 3** | <img src="docs/panel-airpods-max.png" width="260" alt="AirPods Max panel"><br>**AirPods Max** | <img src="docs/panel-airpods-max-2.png" width="260" alt="AirPods Max 2 panel"><br>**AirPods Max 2** |

| | AirPods 1, 2 | AirPods 3 | AirPods 4 | AirPods 4 ANC | Pro | Pro 2 | Pro 3 | Max | Max 2 |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| <br> | <img src="daemon/assets/pod.png" height="48" alt=""> | <img src="daemon/assets/pod3.png" height="48" alt=""> | <img src="daemon/assets/pod4_case.png" height="48" alt=""> | <img src="daemon/assets/pod4_case.png" height="48" alt=""> | <img src="daemon/assets/podpro.png" height="48" alt=""> | <img src="daemon/assets/podpro.png" height="48" alt=""> | <img src="daemon/assets/podpro.png" height="48" alt=""> | <img src="daemon/assets/podmax.png" height="48" alt=""> | <img src="daemon/assets/podmax.png" height="48" alt=""> |
| Equalizer, balance, spatial audio | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Head tracking | | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Transparency, noise cancellation | | | | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Off mode | | | | ✓ | ✓ | ✓ | | ✓ | ✓ |
| Adaptive, Conversation Awareness | | | | ✓ | | ✓ | ✓ | | ✓ |
| Noise cancellation with one pod | | | | ✓ | ✓ | ✓ | ✓ | | |

The pictures show made-up battery levels. This version has been used with AirPods
Pro 2 only; the other panels were checked with a simulated status, not on the
real devices.

## Animated connection card

A temporary native Qt Quick 3D card appears when the case opens or the audio
connection is established, with the current Omarchy theme and real battery
values. AirPods Pro use the optimized model:
the lid opens, the earbuds rise, then the assembly turns once. AirPods Max use
a white and silver finish, rise into place while their earcups move outward,
then the headset turns once. Other
AirPods use their existing icon. Unknown battery values remain unknown. Closing
the card unloads the 3D scene. Requires `qt6-quick3d` and `qt6-quicktimeline`,
installed by `setup`. Both derived models retain their separate CC BY 4.0
licenses and credits: [AirPods Pro](assets/airpods/ATTRIBUTION.md) and
[AirPods Max](assets/airpods-max/ATTRIBUTION.md).

Battery is shown as a separate circular meter for each earbud and the case.
Charging adds a lightning badge, while a level at or below 20% switches the
meter and label to the active Omarchy theme's urgent color. AirPods Max use one
meter for the headset battery.

Low-battery notifications fire once at 20%, 10% and 5% during each discharge
cycle. The earbuds share one warning sequence, so left and right cannot create
duplicate alerts, while the case keeps its own sequence. Charging rearms the
corresponding sequence.

| AirPods Pro | AirPods Max |
|:---:|:---:|
| <img src="docs/card-pro.png" alt="Animated AirPods Pro connection card" width="300"> | <img src="docs/card-max.png" alt="Animated AirPods Max connection card" width="300"> |

```bash
# Replay with the connected device and its real values.
omarchy-shell airpods-plus preview
# Preview the Pro animation independently of the connected device.
omarchy-shell airpods-plus previewAnimation
# Preview the Max animation independently of the connected device.
omarchy-shell airpods-plus previewMaxAnimation
# Optional settings.
omarchy bar set emanuel.airpods-plus showConnectionCard false --json
omarchy bar set emanuel.airpods-plus animateConnectionCard false --json
```

The animation is a connection presentation, not a live reconstruction of the
physical lid or earbud position. Only a known closed-to-open lid transition can
trigger it before audio connects, so a shell restart with an already-open case
stays quiet. Battery updates do not replay it, and a 15-second cooldown merges
the opening and the following audio connection into one card.

## What it shows

- **Battery** for the left pod, the right pod and the case, each with a charging
  and in-ear hint. Nothing else on a Linux box knows these numbers: BlueZ does
  not expose `org.bluez.Battery1` for AirPods.
- **Listening mode**, and only the modes the device actually has. AirPods 1, 2, 3
  and the plain AirPods 4 get no section at all, AirPods Pro 3 dropped Off, and
  Adaptive needs an H2 part that also has noise cancellation, so the panel asks
  the daemon rather than assuming four rows.
- **Adaptive noise level**, shown only while Adaptive is the active mode.
- **Conversation Awareness** on the same models that have Adaptive, and
  **One-Bud ANC** on the ones with a second bud, which is why an AirPods Max 2
  shows the first and not the second.
- **Ear detection**: pause when one pod is out, pause when both are out, or
  never pause.
- **Case lid**, when the case has broadcast its state. Lid state comes from BLE
  advertisements, and the daemon pauses that discovery while the control link is
  up, because discovery running alongside a live link is what the crackle in issue
  26 tracks. So lid state holds its last value for as long as the pods stay
  connected, and the case level may keep refreshing over the control link, as it
  does here, or hold like the lid, as the issue 26 reporter saw. Per-pod battery, ANC and ear detection keep updating
  throughout.
- **A mark that matches the hardware**: stemmed buds, AirPods Pro or AirPods Max,
  chosen from the model the daemon reports. AirPods Max carry no case, so their
  panel drops the case row and shows a single headphone battery.

## Deliberately absent

- **Output device** lives in the stock Audio panel, which already switches
  PipeWire sinks. Press `Tab` in this panel to walk to it.
- **Forget** lives in the stock Bluetooth panel, and in `omarchy bluetooth device`.
  Connect and disconnect are in this panel.
- **Mic mode** is not an AirPods control. macOS applies Voice Isolation to the
  input stream itself, for any microphone, and the AAP protocol carries no mic
  packet. Input mute and input device live in the stock Audio panel.

## Requirements

- **The daemon in [`daemon/`](daemon/), built and running.** It ships in this
  repository because nothing packaged will do: upstream librepods and every AUR
  package built from it carry no state file, no `status` verb, none of the
  `ca:`, `onebud:` or `adaptive:` verbs, and a model map that stops before
  AirPods Pro 3, so the panel would stay hidden forever. The copy here carries
  every model number Apple lists as of August 2026, up to the 2026 AirPods
  Max 2, and what each of those models can actually do. See [daemon/UPSTREAM.md](daemon/UPSTREAM.md)
  for what it is, who wrote it and what was changed. `omarchy plugin add` only
  clones the plugin; `setup` builds the daemon.
- AirPods paired to the machine through the usual Bluetooth flow.
- PipeWire, which Omarchy already uses. Spatial audio also needs `libmysofa`, which
  comes with Omarchy's audio packages.
- The packages `setup` installs from the Arch repositories if they are missing:
  `cmake`, `ninja`, `pkgconf`, `libpulse`, `qt6-connectivity`, `qt6-tools`,
  `qt6-declarative`, `qt6-quick3d` and `qt6-quicktimeline`.

## How it works

The plugin does not poll. The daemon writes its status to
`$XDG_STATE_HOME/librepods/status.json` whenever that status changes, and
removes the file when it stops. The panel watches it, so an idle desktop runs no
processes at all on its behalf. `librepods-ctl` is used only when you actually
change something.

The plugin never talks to Bluetooth itself. If `librepods-ctl` is missing or
the daemon is not running, the panel says so in one line instead of drawing an
empty surface.

### The output codec, and what the microphone costs

The daemon selects AAC whenever the card offers it, because AirPods are tuned for
it, and otherwise the playback profile with the highest bitrate. It is re-applied
every time the daemon activates the card.

Selecting the AirPods as a **microphone** gives that up. Over the standard
Bluetooth profiles, two-way voice runs on a separate low-bandwidth channel, so
the only profiles exposing a source are `headset-head-unit` at 16 kHz mSBC and
`headset-head-unit-cvsd` at 8 kHz, and each one replaces the playback profile
rather than joining it. A card cannot offer a high-quality sink and a microphone
at the same time. macOS is bound by the same profiles and simply negotiates a
better voice codec on them.

So take the microphone from another device and leave the AirPods on AAC. The
daemon helps here: it defers its activation ladder while a capture is live, so it
will not pull a live call off the headset profile mid-sentence.

If the headset profiles are missing from the card altogether, so that nothing can
offer the AirPods microphone at all, BlueZ has no HFP connection to the device.
The card carries those two profiles only while that connection is up, which is
why nothing logs an error: no profile is malformed, one is simply not connected.
Reconnecting that one profile brings them back within a few seconds and leaves
A2DP playing:

```bash
busctl call org.bluez /org/bluez/hci0/dev_<MAC> org.bluez.Device1 \
  ConnectProfile s 0000111e-0000-1000-8000-00805f9b34fb
```

Disconnecting and reconnecting the whole device also works, at the cost of the
playback link. This daemon registers no Bluetooth profile, so that list is
BlueZ's and PipeWire's to produce.

There is a route around all of this that uses no audio profile at all: the AirPods
can send a high-resolution microphone stream over the same AACP channel this
daemon already uses for battery and controls, which leaves A2DP playback running
untouched. Upstream librepods has an implementation of it for its Rust rewrite in
[PR 655](https://github.com/kavishdevar/librepods/pull/655), unmerged at the time
of writing. Nothing in this daemon does that today.

## Install

```bash
omarchy plugin add https://github.com/EmxnueI/omarchy-airpods-plus --enable
~/.config/omarchy/plugins/emanuel.airpods-plus/setup
```

`--enable` places the widget on the right of the bar. `setup` is required: the
panel needs the background service it builds.

`setup` installs `cmake`, `ninja`, `qt6-connectivity`, `qt6-tools`,
`qt6-declarative`, `qt6-quick3d`, `qt6-quicktimeline`, `pkgconf` and `libpulse`
if they are missing, builds the daemon into `~/.local`, and enables
`librepods.service`. The icon stays visible to allow reconnection. To hide it
while disconnected:

```bash
omarchy bar set emanuel.airpods-plus hideWhenDisconnected true --json
```

### Coming from omarchy-pods or AirPods Experience

Remove the other plugin first. They use the same background service, so only one
can be installed at a time. Your equalizer settings start flat.

To build the daemon by hand instead of running `setup`:

```bash
omarchy pkg add cmake ninja qt6-connectivity qt6-tools qt6-declarative \
  qt6-quick3d qt6-quicktimeline pkgconf libpulse
cd ~/.config/omarchy/plugins/emanuel.airpods-plus/daemon
cmake -B build -G Ninja -DBUILD_TESTING=OFF && cmake --build build
cmake --install build --prefix ~/.local
systemctl --user daemon-reload
systemctl --user enable librepods.service
systemctl --user restart librepods.service
```

`~/.local` is the prefix the unit expects, because it runs
`%h/.local/bin/librepods`, and Omarchy already puts `~/.local/bin` on `PATH`,
which is where the panel finds `librepods-ctl`. The unit is bound to
`graphical-session.target`, so the daemon comes back after a reboot.

## Remove

```bash
systemctl --user disable --now librepods.service
xargs -r -d '\n' rm -f -- < ~/.config/omarchy/plugins/emanuel.airpods-plus/daemon/build/install_manifest.txt
rm -rf ~/.config/AirPodsTrayApp ~/.local/state/librepods ~/.local/state/airpods-plus
omarchy plugin remove emanuel.airpods-plus
```

The daemon installs into `~/.local`, so it outlives the plugin. CMake lists what it
put there in `install_manifest.txt`, which lives in the build tree, so that line has
to run before the plugin directory goes.

`~/.config/AirPodsTrayApp` holds the paired device's name and its `magicAccIRK` and
`magicAccEncKey`, which are pairing secrets, so the directory and the file are created
owner only and both go with the plugin. `~/.local/state/librepods/status.json` is the
published status line the panel reads, and it goes too.

## Keyboard

| Key | Action |
|-----|--------|
| `j` / `k`, `↓` / `↑` | move between rows |
| `enter` / `space` | activate the current row |
| `←` / `→` | adjust the current slider |
| `o` | Off, on the models that have it |
| `t` | Transparency |
| `a` | Adaptive |
| `n` | Noise Cancellation |
| `c` | toggle Conversation Awareness |
| `b` | toggle One-Bud ANC |
| `e` | cycle ear detection |
| `r` | refresh |
| `tab` | move to the next panel |
| `esc` | close |

Every listening key is ignored on a device the daemon says lacks the mode, so
`a` does nothing on an AirPods Pro 1 and the four mode keys do nothing on an
AirPods 3. A daemon older than the capability keys cannot say, and the panel
falls back to what it gated on before.

Left click opens the panel. Right click cycles the listening mode without
opening anything.

## Settings

| Setting | Default | Notes |
|---------|---------|-------|
| Hide when disconnected | off | Keep the icon available to reconnect from the AirPods panel. |
| Path to librepods-ctl | empty | Leave empty to find it on `PATH`. |
| Show connection card | on | Show the card when the case opens or AirPods connect. |
| Animate connection card | on | Play the 3D presentation before showing live battery values. |

## Tests

`Model.js` and `ConnectionEvents.js` have no QML imports, so their parsing,
formatting and card-trigger logic run outside the shell. The C++ suite covers
the daemon parsers, battery alerts, IPC, media decisions and persistence.

```bash
deno run --allow-read tests/model.test.js
deno run --allow-read tests/connection-events.test.js
node tests/equalizer.test.js
node tests/spatial.test.js
cmake -S daemon -B daemon/build -G Ninja
cmake --build daemon/build
QT_QPA_PLATFORM=offscreen ctest --test-dir daemon/build --output-on-failure
```

## Contributing

Bug reports and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md)
covers the build, what review will ask you to prove, and the house style.

## Credits

- **[Kavish Devar](https://github.com/kavishdevar/librepods)** made librepods and
  reverse-engineered Apple's AirPods protocol. That is the hard part. The daemon
  in `daemon/` is a modified copy of his work.
- **[GM](https://github.com/thisisgm/omarchy-pods)** made the original Omarchy
  plugin and most of the Linux daemon changes.
- **[MB-JAMBON](https://github.com/MB-JAMBON/omarchy-pods)** added the connection
  controls, the animated connection card and the battery alerts.
- **bashoot** and **FetisovGerman** made the 3D models, credited in
  [`assets/`](assets/).
- **Emanuel Botez** added the equalizer, balance, spatial audio and fixes in this
  version, with help from Claude Code.

Please report problems with this version here, not to the original authors.

## Licence

Two programs live here, and they are licensed separately because they are
separate works that talk over a state file and a command line.

| Path | Licence | |
|---|---|---|
| repository root, the bar widget | MIT | [LICENSE](LICENSE) |
| `daemon/`, a modified copy of librepods | GPL-3.0 | [daemon/LICENSE](daemon/LICENSE) |
| `assets/airpods/`, derived AirPods Pro model | CC BY 4.0 | [attribution](assets/airpods/ATTRIBUTION.md) |
| `assets/airpods-max/`, derived AirPods Max model | CC BY 4.0 | [attribution](assets/airpods-max/ATTRIBUTION.md) |

Shipping both in one repository is aggregation, not combination, so the widget
stays MIT and the daemon stays GPL-3.0. What was modified, and the upstream
commit it was forked from, are recorded in
[daemon/UPSTREAM.md](daemon/UPSTREAM.md).

The three product outlines in `AirPodsIcon.qml` are Apple's, taken from the
chapter navigation on [apple.com/airpods](https://www.apple.com/airpods/) so the
bar shows the hardware you actually own. AirPods, AirPods Pro and AirPods Max are
trademarks of Apple Inc., which does not sponsor or endorse this plugin. Those
outlines are not this project's to license, so the MIT grant above does not reach
them and nothing here gives you permission to reuse them. The product
pictures in `daemon/assets/` and the SF Symbols font in `daemon/assets/fonts/` are
Apple's too, and the same applies to them.
