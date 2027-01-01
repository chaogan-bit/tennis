# Breakline Tour 04 · Technical and playtest notes

## Movement and control

The fixed 120 Hz simulation uses metres, seconds and +z toward the near player. Input edges are consumed once and can be buffered just before the opponent makes contact. Pursuit uses a braking-distance target with limited acceleration. Recovery from a direction reversal depends on speed, court, readiness and sprint capacity. Each foot retains a planted world position until a step or slide. The renderer derives a pose from this state, including a split step, hip and torso turn, knee bend, lunge, two-arm backhand, racket contact and follow-through.

The meter separates preparation from timing. Grip time accumulates power. Releasing approximately 93 ms before the predicted interception produces the best timing grade. Poor balance, low contact, a reach, fatigue or an early release reduce precision. Manual requires an actual release, with a bounded timing window. Face-button preparation helps with spacing. Independent inputs allow more direct control. Assisted accepts taps or holding through contact. An incoming serve must bounce before it can be returned.

The short-term load drains quickly under sprinting and recovers when the player slows. The longer reserve carries between points. Riva has the same movement constraints and a reaction delay. On higher settings Riva biases recovery with prior observed shot directions. Shot outcome depends on court position and seeded error. The target uses a seeded elliptical normal distribution. The marked radii are sqrt(2 ln 2) and sqrt(2 ln 10) standard deviations on each axis. The shaded preview uses current timing, posture and predicted reach. At impact the launch solver samples the final distribution once. A separately seeded visual estimate of an incoming bounce has a 68 cm minimum horizontal radius. Visual randomness cannot affect the match.

## V4 movement and tactics

A planted shoe retains its court position as the hip moves. The four hand-keyed swing tracks shape toe lift, forward reach, pitch and arm swing. A three-dimensional joint solver positions the knees and elbows. The serve adds stagger, shoulder tilt, upward drive and trailing-leg recovery. Split steps, slides and dives can intentionally move both feet. On Tour, the opponent compares future windows along the observed flight only after reacting. An early interception opens net positioning as well as a lob vulnerability. Recovery reads observed patterns. The opponent can commit to a costly rescue dive.

## Flight

The midpoint integrator uses a nominal 57.5 g ball with a 33.5 mm radius. Drag is approximately quadratic in velocity. Magnus acceleration comes from the angular velocity cross the velocity vector, with a saturating spin-dependent coefficient and spin loss. At bounce the tangential impulse is capped by grip and rolling contact. The opposite torque changes spin. Normal restitution depends on court and vertical impact speed. A short inverse solver chooses launch conditions, including net clearance. After that, flight is unconstrained. Net cords, service lets, first and second faults and court boundaries are simulated.

Hard and clay use respective nominal normal restitution of 0.754 and 0.818, grip limits of 0.64 and 0.79, and different braking behaviour. These are tuned game parameters. The wind, ball deformation and individual racket string bed are simplified. Spin and speed in practice show estimated launch values. The rendered ball is enlarged slightly and highlighted to remain readable on a six-inch screen.

The physics model is informed by [Rod Cross on drag and lift](https://www.physics.sydney.edu.au/~cross/PUBLICATIONS/10.%20StringFriction.PDF), [court speed and bounce measurements](https://www.physics.sydney.edu.au/~cross/PUBLICATIONS/52.%20SpeedAndBounce.pdf) and [ITF surface testing](https://www.itftennis.com/media/15648/2026-technical-booklet.pdf). The chosen constants have not been calibrated against measured player tracking data.

## Impact and aim

The target ellipse represents the intended landing draw. The contact model estimates displacement on the strings from preparation, late release, off-axis movement, height, stretch and crowding. It transfers some spin and speed, then applies a residual direction and velocity error after aiming. Off-centre shots therefore move farther than the raw dispersion alone can predict. Full face tilt shifts nominal drive depth by 78 cm each way and changes lift and spin. The face and edge are reconstructed from the outgoing impulse for animation. This is a reduced collision model. It does not integrate deforming strings or a freely tracked racket.

## Calls and replay

The contact solver refines substep height twice before applying restitution. A speed-dependent, court-aligned ellipse represents the patch at contact. Treatment of oblique skid and deformation is approximate. Distances are measured to the outside of the 5 cm sideline, the 10 cm baseline and 5 cm service lines. The centre service stripe belongs to both boxes. A corner uses distance to the court rectangle in ellipse-normalised coordinates. The same decision supplies the close-up, with actual adjacent positions plus an extrapolated post-impact sample. The edge at zero counts in. A corner's reported margin is along the radial line to the corner.

The separate last-shot replay keeps a five-second ring of poses and ball states and selects from up to 65 ticks before the last strike through the end of the point. The replay camera tracks the hitter from either end, then widens. It slows to 0.235 times real time around contact. Replay never advances the live simulation or draws from its random stream.

## Presentation and limits

The WebGL 2 renderer uses perspective geometry, dynamically built body and racket meshes, a lit court shader, projected shadows and a separate high-contrast effects overlay. The environments and upper crowd use image textures. The front rows have independent animated heads and arms, except when the renderer reduces detail. The pose system is procedural. Some extreme reaches, foot plants and transitions can still appear mechanical. The simulation checks racket-centre alignment at impact separately from the animation between ticks.

Chrome testing used software WebGL, synthetic gamepad events and mobile touch emulation. No on-device Android or iOS performance is implied. These are browser builds. Production signing, store packages, online multiplayer and a career are outside this build.

## Next priorities

1. Measure input-to-first-motion latency, 95th percentile frame interval and sustained frame rate on real Thor hardware. Check top-screen controls and rapid reversals under thermal load. Keep settings deterministic across runs.
2. Capture short human playtests of corner recovery, late contact, drop retrieval and approach volleys. Tune the timing and movement modules from that evidence. The scripted balance runs still favour repeated wide attacks on some levels. CPU play against varied human decisions will need refinement.
3. Retain simulation and racket targets while bringing in professionally rigged original character meshes and longer authored stroke sequences blended with the existing keyed steps through inverse kinematics. Give each court consistent art direction and refine the spectator geometry. Confirm improvements with direct side-by-side motion review.
4. Extend match formats only once movement, ball flight and input feel stay consistent across devices. Continue using single-module tickets, explicit checks and owner acceptance.
