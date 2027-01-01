// Only the owner adds scopes. Each task gets a single replaceable module.
export const tasks={
 '01-report':{
  file:'src/core/report.mjs',limit:3400,
  context:'An array in chronological order. Each point is {winner:1|-1, server:1|-1, reason:string, shots:number, last:string, speed:number, second:boolean}. A double fault is one point. The UI displays plain text only at match end.',
  brief:'Enhance summary(history) with won/played on serve AND return plus one useful coaching cue based only on point data. Choose the lower win rate. For ties favour return. Include the exact compact fields Serve 2/3 and Return 1/2 when given those counts. Zero denominators display 0/0 without rates. Empty input returns a short neutral message. No percentages, markup or invented facts. Total under 180 characters. Do not mutate or reorder history.'
 },
 '02-tactics':{
  file:'src/core/tactics.mjs',limit:4800,
  context:'choose(cpu,user,rand,profile) called after a reaction delay once per stroke. Each athlete has {x,z,vx,vz,side,load:0..1,prep,hand}. rand() in [0,1), profile={power:0.59 to 0.97,pace:5.4 to 7.1,read,scatter}. Return {shot,x:-1..1,z:-1..1,net:boolean}. z negative means deeper. Defense returns [vx,vz] in m/s. Caller handles late approach recognition, pursuit, speed limits and contact.',
  brief:'Improve choose only. Use a wrong-foot shot occasionally when a fast lateral recovery exposes the trailing corner. Under high load favour a deep neutral slice. If the opponent camps at the net, mix lobs with low passes. Keep distinct difficulty via profile.power. No state mutation. Keep defend unchanged.'
 },
 '03-stick':{
  file:'src/io/controls.mjs',limit:9400,
  context:'axes(x,z,dead=.15) returns a unit-disc array. Used for pad, touch and summed keyboard controls. Threshold .15 for pad, .075 for touch, zero for final combination. Preserve 1:1 response on digital input and all buttons.',
  brief:'Improve fine aiming just above the radial dead zone with a continuous monotone curve. Preserve full range and directions. Raw magnitude <= dead gives zero. At dead=0 use linear normalization. Harden against NaN, infinities and a missing axis without corrupting match state. Change axes only.'
 },
 '04-rules':{
  file:'src/core/rules.mjs',limit:2700,
  context:'The live engine calls server(n) with total tiebreak points already played and won(a,b) with both scores. No other callers yet. Pure functions only.',
  brief:'Preserve the active tiebreak. Add a reusable export function tennisPoint(a,b,scorer,noAd=false) for standard games. Inputs are raw 0-based point counts and side +1 or -1. Return {a,b,winner,label}. Counts reflect the point. For deuce label Deuce, for advantage Ad in or Ad out, for game Game, otherwise 0, 15, 30, 40 separated by a hyphen. winner is 0 or the winning side. No-ad decides at first deuce. Do not connect to the match loop yet.'
 }
};
export const polish={
 director:'src/art/director.mjs',monitor:'src/io/monitor.mjs',gallery:'src/art/gallery.mjs',skin:'src/art/skin.mjs',gait:'src/core/gait.mjs',coverage:'src/core/coverage.mjs',strings:'src/core/strings.mjs',
 footwork:'src/core/footwork.mjs',precision:'src/core/precision.mjs',lines:'src/core/lines.mjs',replay:'src/art/replay.mjs',
 flight:'src/core/flight.mjs',strokes:'src/core/strokes.mjs',movement:'src/core/movement.mjs',
 contact:'src/core/match.mjs',tactics:'src/core/tactics.mjs',players:'src/art/athlete.mjs',
 venue:'src/art/arena.mjs',camera:'src/art/projection.mjs',frame:'src/art/frame.mjs',
 pose:'src/art/pose.mjs',lighting:'src/art/shaders.mjs',geometry:'src/art/geometry.mjs',
 controls:'src/io/controls.mjs',sound:'src/io/audio.mjs',report:'src/core/report.mjs'
};
