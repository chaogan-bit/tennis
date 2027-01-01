# Breakline Tour V4

Open **dist/Breakline-Tour-V4.html** in Chrome or Edge with WebGL 2 and hardware acceleration. The game is offline and self-contained. Play landscape. Choose Event with left/right or tap the row. Enter or the south button starts. Use Esc or Start to pause. H or Select opens the controls.

## First five minutes

1. **Smash & dive** alternates a high lob with a wide, low pass, then switches sides. Load Power well before the lob descends. Release when the pin enters green. On the pass, keep the stick neutral for the guided approach and press Dive as the cue changes. Space and R3 trigger the same action. A dive can miss and takes roughly a second to recover from.
2. **Serve lab** alternates boxes. Tap left or right to move one of eight stops either side of centre. Let go. Tap Power to toss and tap again when the white marker reaches green. Try Accuracy on both taps for a safer kick. Down resets aim. Miss the timing twice in a tiebreak and you lose the point.
3. **Ball machine** repeats eight feeds. Compare the same shot using Power and Accuracy. Get balanced, aim while holding, release in green. The mint column shows available charge. The coloured inner and outer rings show 50% and 90% of target samples at the current estimated quality. Green is tight. Amber is risky. Cyan dashes only estimate the incoming bounce. The forecast can change through contact. Nets and tape deflections affect actual outcomes.
4. **Tiebreak** is first to seven, win by two. The first server starts with one point, then service switches every two points. You stay near the camera. Energy carries between points. Switch to Accuracy when winded. Release the sprint button and stop chasing once you have recovered position. Training resets energy per feed so you can compare outcomes.
5. Try an aggressive aim near either line. A slow-motion close-up shows the impact and estimated contact patch within 16 cm of a call. Play continues on a live ball. During a dead ball, press a shot after 0.4 seconds to skip the remaining wait.

## Controls

| Action | Standard gamepad | Keyboard | Touch |
|---|---|---|---|
| Aim before serving | D-pad or stick | A / D, S to reset | Set with left stick |
| Toss then strike | South or east twice | Space (flat) / Z (kick) / Ctrl (slice) twice | Power or Accuracy twice |
| Move, then aim during a shot | Left stick | Arrows move, WASD aim | Left thumb |
| Normal hit, flat serve, overhead smash | South | Space | Power |
| Accuracy, kick serve | East | Z | Accuracy |
| Safe return (lower risk, power and angle) | L3 during live play | Q | Safe |
| Slice or slice serve | LT + east | Control | Top + Accuracy |
| Lob, drop | West, north | E, X | Lob, Drop |
| Dive on a low incoming ball | Right stick click | C | Dive |
| Sprint | LB | Shift | Move stick to edge |
| Topspin or flatter drive | LT or RT + south | V or B + Space | Cycle Spin and use Power |
| Pan / zoom camera | — | Mouse drag / wheel / double-click reset | — |
| Replay hold scan | D-pad left/right | Hold Left/Right; Space pauses | Hold −1 / +1 |
| Short angle | RB | R | Angle for next shot |
| Sidespin on face shot | Right stick horizontal | J or L | Slice carries sidespin |
| Racket face while holding Power or Accuracy | Right stick up opens, down closes | ] opens, [ closes | Tap Face to cycle before a shot |
| Slow-motion replay after point | D-pad up | Y | Replay |
| Graphics preset / resolution / performance export | Pause and tap options | Pause, then G for graphics or U for stats; resolution in main/pause menu | Pause, then Graphics / Res / Save stats |
| Diagnostics | Left stick click | T | Tap the build ID or PAD |
| Fullscreen, sound | On-screen icons | F, M | On-screen icons |

**Racket control** opens the face for a deeper target with additional lift or closes it for a shorter trajectory. Combine this with spin and depth. Horizontal stick tilt still controls sidespin. A frame hit can shed pace and miss the target by much more than the coloured rings. To see the contact, replay after the point or open the pause menu to replay the last completed exchange. Press a shot button or Skip to exit. The automatic line review is separate.

Timing is manual: release in green for the best contact. Aim for about 93 ms before predicted interception. More than 400 ms early, later than 140 ms after predicted contact, or too far from the ball can miss entirely. You must return a serve after the first bounce. The most recent personal result stays for 3.9 simulation seconds or until replaced by your next hit.

**Independent movement** works in Manual. Pull the right stick down past two thirds to load a drive and flick forward to aim and release while moving with the left stick. Alternatively use WASD with the arrows, or drag a shot with one thumb and move with the other.

## Test on the AYN Thor

The source project uses Node 22.14 or later. No npm install is required for the game or core checks.

1. Extract the studio ZIP. Install [Google Android SDK Platform Tools](https://developer.android.com/tools/releases/platform-tools). On Windows, put the extracted platform-tools folder beside Thor.cmd. The launcher also searches the standard Android SDK path and PATH.
2. Enable Android USB debugging, connect a USB data cable to your own trusted PC, unlock the Thor and approve the prompt. Connect one device, or set ANDROID_SERIAL. Turn debugging off when finished if preferred.
3. Double-click **Thor.cmd**. Select Chrome on the upper screen, tap fullscreen, then press a physical button. The launcher uses ADB reverse forwarding on port 4173. If needed, open http://127.0.0.1:4173/ on the handheld after launch. Tap once to allow game audio.
4. Leave the terminal open. Valid source changes refresh automatically on the menu. In play, use the Load build button to restart with the new version. Failed checks keep the last passing build. Compare the short build ID shown in the diagnostic overlay. Ctrl+C ends the session. Relaunch after reconnecting USB.
5. Record the hardware version, OS, Chrome version, refresh setting, input mode, build ID and rolling p95 frame interval after a ten-minute match. Monitor the sprint and reserve readings while recovering. The target is sustained 60 fps with p95 near or below 18 ms. The fixed 120 Hz physics step is independent of the display frame rate. Neither input latency nor thermal performance has been measured on a real Thor.

**Performance run.** Use Thor-Profile.cmd instead of Thor.cmd for a separate ten-minute measurement from USB connection. It samples Android thermal status and battery temperature every 30 seconds to a CSV in .review/profiles on the PC. Unsupported values are blank. Battery temperature is a separate measurement from chip temperature. The ordinary launcher does no thermal polling. Both launchers close when you press Ctrl+C.

On the Thor choose Ball machine, then play continuously. Press L3 for diagnostics. Pause and tap **Save stats** to save a local JSON on the device. The first ten minutes include serve setup and exclude paused menus and replays. The recent window uses 180 frames. A new game or changing Graphics resets the counters. Shot CPU measures a shot press from browser dispatch or controller polling through the first game render submission that consumed it. To measure the entire button-to-visible-motion delay, film the controller and screen together at high speed.

**Auto** reduces resolution under sustained frame pressure, then recovers slowly. **Quality** fixes the top resolution within the screen budget. **Performance** uses 74% of each render dimension and skips the two front rows of animated supporters. The physics step and collision logic stay the same.

If PAD does not appear, try a standard gamepad mode and disable browser button-to-touch mapping. PAD* indicates a nonstandard layout. Use diagnostics to check button indices and stick readings. Bluetooth and touch support vary by browser. Browser gamepads generally need localhost or HTTPS.

**Other devices.** Play.cmd launches a local PC test. WiFi.cmd intentionally makes only the game and version available over the local network until stopped. Use it on a trusted private network, then open the printed LAN URL in Safari on iOS or Chrome on Android. Prefer touch on plain HTTP. For a mobile controller use secure hosting you control or the Android USB option. On macOS or Linux the corresponding commands are `node tools/serve.mjs`, `node tools/serve.mjs --wifi` and `node tools/serve.mjs --thor`.

## Development and validation

- `node test/v4.mjs` checks the four footwork clips, racket tilt and impacts, CPU defence, replay isolation, adaptive resolution, telemetry and USB log parsing.
- `node test/tour.mjs` runs 200 seeded Tour tiebreaks to compare wide and short-angle strategies.

- `node test/audit.mjs` reproduces the probability, serve, stamina, boundary and special-shot tests.
- `node test/features.cjs` checks the 3D practice feeds, aim latch, feedback persistence and both replay verdicts. It uses the same Chrome and Playwright setup as the packaged browser test.

- `node tools/check.mjs` checks the packaged module graph, simulation, manual timing, court behaviour, complete tiebreaks, deterministic repeats and mock ADB operations.
- `node test/contact.mjs` measures the geometric string-centre gap on simulated impacts. It samples the actual collision tick. It cannot guarantee every tick appears on a slower display.
- `node test/balance.mjs` runs 150 scripted tiebreaks. Use them for regression checks. Human win rates are unknown.
- `node tools/bundle.mjs` creates a fresh standalone build. The live server rebuilds in memory.
- `node test/browser.cjs` exercises the packaged WebGL game through desktop Chrome, touch emulation and a simulated standard controller. This optional browser test needs Playwright available to Node and Chrome installed.
- **STUDIO.md** describes module ownership and the review loop. **DESIGN.md** covers assumptions, mechanics, known limits, and the next production priorities.
