# Breakline Tour V4  /  Court report

**Build 5AA1AC6E.** The biggest improvement is the relationship between positioning, contact and the next shot. Attack a short angle and Riva can step forward to take it early. That opens the lob. If you turn late, a stretched return costs energy and can leave the frame at an awkward angle. The main remaining limits are character realism at close range and the absence of physical handheld testing.

## A five-minute playtest

1. Start **Smash & dive**. Hold Power under the first lob and release in the green. For the next feed let the guided approach take you wide and click R3 or press Space at the dive prompt. Use Y, D-pad up or Replay after the point. Look for the plant, the transfer of weight and when the ball leaves the strings.
2. Choose **Ball machine**. Return the same feed on successive cycles with Power and Accuracy. While holding a shot, push the right stick up to open the face or down to close it. Use ] and [ on a keyboard or tap Face on touch. Adjust placement with the left stick. Try a deliberately late release.
3. In **Serve lab**, tap left or right and let go. Toss and strike in separate taps. Aim wide. Compare a flat Power serve with a kick using Accuracy. The arrow stays put.
4. Play **Tour** and hit repeated short cross-court shots. Watch where the opponent starts recovering. Change direction or lob when Riva steps in. Use sprint in short bursts, then let go.

## What changed and what still needs work

| Area | Implemented | Remaining weakness |
|---|---|---|
| Footwork and body | Keyed push-off, crossover, brake and recovery motion. Planted foot anchors, hip loading, articulated joints, staggered serve and trailing leg | The body is a procedural rig. Extreme changes of direction, close-up hands and recovery from a dive still need authored transitions. |
| Ball and racket | Off-centre and frame impacts lose speed and change the outgoing angle. Incoming spin, manual face angle and timing affect the return. | The game estimates contact from the intended stroke and incoming ball. Racket flex, individual strings and spin transfer are approximations. |
| Tactics | Riva compares interception windows after reacting, learns direction preferences, counters open space and can dive at a stamina cost. | Repeated wide play still works well. A single rival cannot represent the tactical variety of several distinct opponents. |
| Presentation | New articulated limb surfaces, court lighting, animated front rows, spatial impact sounds, recorded slow-motion last shot and automatic line close-ups | Facial detail and background crowds remain stylised. The wide camera reveals repeated spectators. The venue backdrop is a still. |
| Handheld | Auto scaling, Quality and Performance settings, local JSON frame report and optional USB thermal CSV | Actual Thor button mapping, frame pacing, heat and input-to-display delay need a physical run. iOS and Android hardware remain unverified. |

## Evidence from the game

The Tour comparison used the same 50 seeds per strategy and court for each build. The mixed script periodically uses an angle and occasionally chooses Accuracy. Rates below are **points won by the scripted near player**, rounded to whole percentages. They include the effects of the whole build. Human difficulty and the isolated impact of AI changes cannot be inferred from these runs.

| Tour case | V3 | V4 | V4 returns per point | V4 longest rally |
|---|---:|---:|---:|---:|
| Hard, repeat wide | 62% | 61% | 5.6 | 29 |
| Hard, mix angles | 63% | 56% | 5.7 | 28 |
| Clay, repeat wide | 62% | 58% | 5.5 | 28 |
| Clay, mix angles | 59% | 56% | 5.7 | 38 |

The gap between these strategies is 5 percentage points on hard and 2 on clay. The larger V3 baseline already met the earlier target of less than 8 points. The stronger evidence for V4 is that the mixed-angle script won fewer points on both surfaces. A separate 150-match regression ran across three levels, two surfaces and five scripts.

| Seeded shot test, 1,500 attempts each | Mean speed | Mean miss from aim | Inside nominal 50% ring | Inside nominal 90% ring |
|---|---:|---:|---:|---:|
| Balanced Power | 123 km/h | 26.7 cm | 49.2% | 89.5% |
| Balanced Accuracy | 94 km/h | 16.5 cm | 49.3% | 89.5% |
| Tired, moving Power | 103 km/h | 131.5 cm | 48.7% | 89.5% |

The circles describe the target draw. A frame hit, the net or a late change in balance can alter the outcome. The dashed incoming marker uses separate visual noise. A smaller circle is a genuine improvement in expected placement.

- Across 6,000 serves, the flat wide shot landed in on 482 of 500 ideal releases and 203 of 500 strikes 100 ms late. The wide kick landed in on 444 of 500 at that same late timing. This makes it a very safe second serve. The next tuning test should check whether the kick is too forgiving.
- Four seconds of repeated sprint reversals left 7.7% burst and 82.5% reserve. Two seconds of rest restored burst to 27.9%. The planted-foot check covered 587 consecutive grounded shoe observations with zero horizontal slide when sliding was inactive.
- At 368 collision ticks the median distance from ball centre to string centre was 4.2 mm. The 95th percentile was 37.2 mm and the maximum was 66.9 mm. Deliberate offsets contribute to these figures. This measures geometric alignment, not real-world impact accuracy.
- The bounce check differed from a 128-substep numerical reference by at most 0.011 mm in the sampled cases. This checks integration consistency. The actual contact patch is a speed-dependent ellipse. Physical measurement error is unknown.
- Chrome WebGL checks covered keys, emulated touch, simulated standard gamepad, controller disconnect, timing feedback, both line verdicts, smash, dive, contact replay from both ends, score preservation, graphics switch and JSON export. The silent highlight video was captured in stepped browser frames at 30 fps with idle waits trimmed. It is not a speed benchmark.

## What to validate next

Use **Thor.cmd** for rapid changes or **Thor-Profile.cmd** for a ten-minute test. Both require Node 22.14 or newer, Android platform tools and USB debugging. Start a continuous Ball machine session promptly after connection. Press L3 for the overlay and use Pause then Save stats. Compare early and recent p95 frame intervals, frames over 25 ms and the optional desktop CSV in .review/profiles. Target a stable 60 fps with p95 near or below 18 ms. Repeat with Performance if Auto struggles. Android battery temperature cannot establish CPU temperature. The shot timing counter starts when the browser sees a press and ends at render submission. To measure full latency, film the physical button and display together.

For the next art pass, record a wide forehand, a late backhand and a scramble back to centre from the same angle. Compare when the supporting foot lifts and how far the hips move before impact. Prioritise original rigged characters and hand-authored transition clips before adding more venues. Then test against players who can change tactics mid-match.

The studio keeps the V3 single-module OpenCode workflow and adds review packets for gait, skin, strings, coverage, gallery, director and monitor. The configured DeepSeek service was unreachable during this iteration. V4 was implemented locally. No model-generated ticket was accepted from that service. See STUDIO.md for the ticket process.

Run `node tools/check.mjs`, `node test/v4.mjs`, `node test/audit.mjs`, `node test/contact.mjs`, `node test/balance.mjs` and `node test/tour.mjs` in the extracted studio. To repeat the V3 comparison, run a copy of test/tour.mjs in the V3 test directory. The browser tests require Chrome and Playwright. Build with `node tools/bundle.mjs` first.
