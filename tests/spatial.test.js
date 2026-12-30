// Run with: node tests/spatial.test.js
const fs = require("fs"), assert = require("assert")
const Sp = new Function(fs.readFileSync(__dirname + "/../Spatial.js", "utf8")
  + "; return { parseMode, yawParams, graphParams, newTracker, track }")()
assert.strictEqual(Sp.parseMode("x"), "off")
assert(Sp.yawParams(40).includes('"spL:Azimuth" 350.0 "spR:Azimuth" 290.0'))
assert(Sp.graphParams("off", 0).endsWith('"" ] }'))
const t = Sp.newTracker()
assert.strictEqual(Sp.track(t, "junk"), null)
assert.strictEqual(Sp.track(t, "0 0 0"), null)
for (let i = 0; i < 30; i++) assert(Math.abs(Sp.track(t, "5 1000 1000")) < 0.01)
let yaw
for (let i = 0; i < 12; i++) yaw = Sp.track(t, "0 -7000 9000")   // a 45 degree turn
assert(yaw > 40 && yaw < 46, yaw)
const before = yaw
yaw = Sp.track(t, "0 32000 -32000")                               // a wrap must not fling the sound
assert(Math.abs(yaw - before) < 3)
for (let i = 0; i < 25 * 120; i++) yaw = Sp.track(t, "0 -7000 9000")
assert(Math.abs(yaw) < 2, "settles ahead again")
// A quick turn is followed at once, and stopping does not swing the sound far past the head.
const quick = Sp.newTracker()
for (let i = 0; i < 30; i++) Sp.track(quick, "0 0 0.1")
const turn = [5, 15, 30, 45, 55, 60, 60, 60, 60, 60, 60, 60].map(d => Sp.track(quick, `0 ${-d * 178} ${d * 178}`))
assert(turn[2] >= 30, turn)
assert(Math.max(...turn) < 75, turn)
assert(Math.abs(turn[11] - 60) < 3, turn)
// Holding a turn keeps the middle where it was: facing forward again brings the sound back.
const held = Sp.newTracker(), at = d => `0 ${-d * 178} ${d * 178 + 1}`
for (let i = 0; i < 30; i++) Sp.track(held, at(0))
for (let i = 0; i < 250; i++) yaw = Sp.track(held, at(Math.min(80, i * 10)))
assert(yaw > 77, String(yaw))
for (let i = 0; i < 40; i++) yaw = Sp.track(held, at(Math.max(0, 80 - i * 10)))
assert(Math.abs(yaw) < 3, String(yaw))
// The random numbers after connecting must not move the middle.
const noisy = Sp.newTracker()
for (let i = 0; i < 125; i++) assert.strictEqual(Sp.track(noisy, at((i * 67) % 240 - 120)), 0)
for (let i = 0; i < 60; i++) yaw = Sp.track(noisy, at(22))
assert(Math.abs(yaw) < 1, String(yaw))
console.log("ok")
