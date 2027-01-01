# Owner and DeepSeek workflow

Keep ChatGPT focused on gameplay feel, architecture, visuals, camera, animation, difficult bugs and acceptance criteria. Assign routine implementation to OpenCode with DeepSeek. Keep one ticket active at a time to make diffs small and avoid competing changes. The isolated workflow is the supported route for DeepSeek.

## Send a single module to ChatGPT

Run the following in the extracted project folder.

```powershell
node tools/work.mjs list
node tools/work.mjs pack pose
```

Attach only the printed Markdown file. It includes the selected source and imported API excerpts. Include the build ID, what you pressed, when the problem occurred, court, difficulty and a short clip when possible. A useful request is “On a wide backhand, the outside shoe slips during braking. Preserve the exported API. Return the changed module and one regression case.”

Save the returned code over the matching .mjs file in .review. Use the module name you packed.

```powershell
node tools/work.mjs polish pose
```

Inspect the diff, then use the printed content-specific approval command to apply. If the source changed, generate a fresh packet. Keep a Git checkpoint before changes. Accepted replacements are backed up under .review. The next model ticket starts with the latest accepted version.

| Scope | Why send it |
|---|---|
| movement | Acceleration, stopping, dive, load and reserve |
| gait | Keyed push, crossover, braking and recovery motion |
| skin | Joint surfaces and limb mesh construction |
| strings | Racket offsets, impact, spin and velocity deflection |
| coverage | Post-reaction decisions, early interception and rescue dives |
| director | Recorded replay frames, pacing and camera tracking |
| gallery | Animated seated spectators and rail mesh |
| monitor | Frame histogram, quality adaptation, shot and graphics timings |
| footwork | Heading, foot placement, alternating gait and slide |
| precision | Shot distribution and approximate incoming zones |
| lines | Contact patch and court boundaries |
| replay | Top-down contact sequence and call graphics |
| pose | Kinematics, reach, coil, follow-through, gait |
| players | Anatomy, outfits, racket and articulated body meshes |
| flight | Aerodynamics, rebound impulse, net cord, interception |
| strokes | Timing, placement, power, spin and serve selection |
| contact | State transitions, skill windows, incoming-ball decisions |
| camera, lighting, geometry, venue, frame | Lens, materials, geometry, objects, draw calls and effects |
| controls | Face buttons, stick curves, independent aiming and touch |
| tactics | CPU recovery, choices and approaches |
| sound, report | Impact effects and post-match feedback |

## Run a DeepSeek ticket

Use your own configured OpenCode provider. On Windows the wrapper looks for the installed OpenCode desktop CLI before trying PATH. OPENCODE_BIN overrides discovery. The wrapper is intended for OpenCode 2.6.6. Provider calls may use paid tokens.

```powershell
node tools/work.mjs models | Select-String deepseek
$env:BL_MODEL = 'replace-with-an-enabled-provider/deepseek-model-id'
node tools/work.mjs run 01-report
```

Use an exact ID shown by your installation. Never put credentials in project files. The wrapper does not choose a substitute model. It prepares a temporary folder containing one module, a short contract, a task brief and restricted tool permissions. It invokes one standalone builder session. It runs local checks and prints the diff. No proposed code is applied by the run command alone.

After inspection, run the exact accept command that includes the printed approval ID. Changing the submitted content or project invalidates approval. Use `node tools/work.mjs prepare 01-report` to find a ticket folder for inspection or recovery, and `node tools/work.mjs verify 01-report` to validate it without a paid call. The generated permission configuration and diff checks are guardrails. They cannot guarantee good design or isolate malicious code. Use only trusted tooling, inspect changes, and never open an unrestricted coding session over the owner project for scoped work.

Before accepting gameplay changes, run `node test/v4.mjs`, `node test/audit.mjs` and `node test/contact.mjs` on the candidate build. Compare baseline and candidate with `node test/tour.mjs` for tactics work. The inlined module gate checks the basic centre, frame, transfer and face-direction contracts automatically. Check for regressions visually, especially shoulder and foot position at impact.

## Current assignments

1. **01-report** adds a serve/return breakdown and a coaching cue.
2. **02-tactics** improves wrong-foot opportunities and pressure defence. Compare the same seeds on both courts and retest repeated corner play.
3. **03-stick** refines the response curve. First record actual Thor readings with the overlay and check that small inputs are controllable.
4. **04-rules** adds standard-game scoring in isolation. Integration into selectable full matches comes later.

The owner adds a new scoped ticket in tools/tickets.mjs and a corresponding test in test/tickets.mjs before delegating the next unit. Do not loosen the existing test suite for a model change. Keep the field of work narrow. Assign match modes, replay input capture, save migrations, drills, compatibility and packaging as separate tasks. The approval mechanism checks the simulation and ticket tests. Visual changes still require browser and device review.
