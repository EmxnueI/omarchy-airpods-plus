// Spatial audio: two virtual speakers in front of the listener plus a quiet room behind.
// The filter runs in the AirPods' own output node, after the equalizer.

var OFF = "off", FIXED = "fixed", TRACKED = "tracked"
var HRTF = "/usr/share/libmysofa/default.sofa"
var KEY = "audioconvert.filter-graph.1"

// Direction of the head sensor, confirmed by ear on AirPods Pro 2: a left turn reads as negative.
var YAW_SIGN = -1
// The sensor drifts, so "ahead" slowly follows small offsets.
var DRIFT_SECONDS = 60
// A larger turn keeps "ahead" where it was, until the head has rested there this long.
var SETTLE_DEGREES = 15
var SETTLE_SECONDS = 25
var RECENTER_SECONDS = 4
// The pods send random numbers for about five seconds after connecting.
var WARMUP_SAMPLES = 25
var WARMUP_STEP = 8
var SAMPLE_SECONDS = 0.04
// Bluetooth plays sound late, so a turn is aimed this far ahead of the head.
var LEAD_SECONDS = 0.15
// More than this swings audibly past the head when a very quick turn stops.
var MAX_LEAD = 12
// Slower than this, in degrees a second, is sensor noise or swaying and gets no lead.
var STILL_SPEED = 15

// Below this the bass skips the head model, which would strip it: measured -17 dB at 60 Hz.
var CROSSOVER_HZ = 250
// Lines the bass up with the head model; with the crossover above, the join is flat within 0.6 dB.
var BASS_DELAY = 0.0002
// Fitted to the measured head model so centred music keeps its tone (0.6 dB rms from 250 Hz up).
var FRONT_GAIN = 1.795
var ROOM_GAIN = 0.4
var TONE = [
  ["bq_peaking", 2325, -13.7, 1.0], ["bq_peaking", 3825, -10.5, 1.75], ["bq_peaking", 1314, 4.6, 1.93],
  ["bq_peaking", 8248, 5.8, 3.0], ["bq_peaking", 2120, -5.2, 2.49], ["bq_highshelf", 6341, -6.8, 0.93]
]
var OUTPUT_GAIN = 0.8
var SPEAKERS = [["spL", 30], ["spR", 330], ["roomL", 115], ["roomR", 245]]

function parseMode(value) { return value === FIXED || value === TRACKED ? value : OFF }

function wrap(degrees) { return ((degrees % 360) + 360) % 360 }

function azimuths(yaw) {
  // Turning left by some degrees moves everything that far to the right of the nose.
  return SPEAKERS.map(function (s) { return '"' + s[0] + ':Azimuth" ' + wrap(s[1] - yaw).toFixed(1) }).join(" ")
}

function yawParams(yaw) { return "{ params = [ " + azimuths(yaw) + " ] }" }

function graph(yaw) {
  var nodes = [], links = []
  function node(name, label, control, config) {
    nodes.push("{ type = " + (label === "spatializer" ? "sofa" : "builtin") + " name = " + name + " label = " + label
      + (config ? " config = { " + config + " }" : "") + (control ? " control = { " + control + " }" : "") + " }")
  }
  function link(from, to) { links.push('{ output = "' + from + '" input = "' + to + '" }') }
  function biquad(name, label, freq, gain, q) {
    node(name, label, "Freq = " + freq.toFixed(1) + " Q = " + q.toFixed(3) + " Gain = " + gain.toFixed(1))
  }

  SPEAKERS.forEach(function (s) {
    node(s[0], "spatializer", "Azimuth = " + wrap(s[1] - yaw).toFixed(1) + " Elevation = 0.0 Radius = 1.0", 'filename = "' + HRTF + '"')
  })
  ;["L", "R"].forEach(function (side) {
    node("in" + side, "copy")
    biquad("lo1" + side, "bq_lowpass", CROSSOVER_HZ, 0, 0.707)
    biquad("lo2" + side, "bq_lowpass", CROSSOVER_HZ, 0, 0.707)
    biquad("hi1" + side, "bq_highpass", CROSSOVER_HZ, 0, 0.707)
    biquad("hi2" + side, "bq_highpass", CROSSOVER_HZ, 0, 0.707)
    node("bassWait" + side, "delay", '"Delay (s)" = ' + BASS_DELAY, "max-delay = 0.01")
    // Unequal room delays keep the reflections from sounding like one echo.
    node("roomWait" + side, "delay", '"Delay (s)" = ' + (side === "L" ? 0.0131 : 0.0172), "max-delay = 0.05")
    node("ear" + side, "mixer", '"Gain 1" = ' + FRONT_GAIN + ' "Gain 2" = ' + FRONT_GAIN
      + ' "Gain 3" = ' + ROOM_GAIN + ' "Gain 4" = ' + ROOM_GAIN)
    node("out" + side, "mixer", '"Gain 1" = ' + OUTPUT_GAIN + ' "Gain 2" = ' + OUTPUT_GAIN)

    link("in" + side + ":Out", "lo1" + side + ":In")
    link("lo1" + side + ":Out", "lo2" + side + ":In")
    link("lo2" + side + ":Out", "bassWait" + side + ":In")
    link("bassWait" + side + ":Out", "out" + side + ":In 1")
    link("in" + side + ":Out", "hi1" + side + ":In")
    link("hi1" + side + ":Out", "hi2" + side + ":In")
    link("hi2" + side + ":Out", "sp" + side + ":In")
    link("hi2" + side + ":Out", "roomWait" + side + ":In")
    link("roomWait" + side + ":Out", "room" + side + ":In")
    SPEAKERS.forEach(function (s, i) { link(s[0] + ":Out " + side, "ear" + side + ":In " + (i + 1)) })

    var previous = "ear" + side
    TONE.forEach(function (t, i) {
      var name = "tone" + i + side
      biquad(name, t[0], t[1], t[2], t[3])
      link(previous + ":Out", name + ":In")
      previous = name
    })
    link(previous + ":Out", "out" + side + ":In 2")
  })
  return "{ nodes = [ " + nodes.join(" ") + " ] links = [ " + links.join(" ")
    + ' ] inputs = [ "inL:In" "inR:In" ] outputs = [ "outL:Out" "outR:Out" ] }'
}

function graphParams(mode, yaw) {
  return '{ params = [ "' + KEY + '" ' + JSON.stringify(mode === OFF ? "" : graph(yaw)) + " ] }"
}

function newTracker() { return { ahead: null, yaw: 0, last: 0, speed: 0, restAt: 0, rested: 0, warmup: WARMUP_SAMPLES } }

// Feeds one "o1 o2 o3" line and returns the yaw to play in degrees, or null for a bad line.
function track(tracker, line) {
  var parts = String(line).trim().split(/\s+/).map(Number)
  if (parts.length !== 3 || !parts.every(isFinite)) return null
  // The pods send zeros until their sensor is up.
  if (parts[0] === 0 && parts[1] === 0 && parts[2] === 0) return null
  var raw = YAW_SIGN * (parts[1] - parts[2]) / 2 / 32000 * 180
  // "Ahead" is learned from the first full second of believable movement.
  if (tracker.warmup > 0) {
    tracker.warmup = Math.abs(raw - tracker.last) > WARMUP_STEP ? WARMUP_SAMPLES : tracker.warmup - 1
    tracker.last = tracker.restAt = tracker.ahead = raw
    return 0
  }
  // The sensor's numbers wrap around; treat such a jump as a new "ahead", not a head turn.
  if (Math.abs(raw - tracker.last) > 60) {
    tracker.ahead = raw - tracker.yaw
    tracker.last = raw
    tracker.speed = 0
  }
  tracker.speed += ((raw - tracker.last) / SAMPLE_SECONDS - tracker.speed) * 0.6
  tracker.last = raw
  if (Math.abs(raw - tracker.restAt) > SETTLE_DEGREES) { tracker.restAt = raw; tracker.rested = 0 }
  else tracker.rested += SAMPLE_SECONDS
  var offset = raw - tracker.ahead
  if (tracker.rested > SETTLE_SECONDS) tracker.ahead += offset * SAMPLE_SECONDS / RECENTER_SECONDS
  else if (Math.abs(offset) < SETTLE_DEGREES) tracker.ahead += offset * SAMPLE_SECONDS / DRIFT_SECONDS
  var target = Math.max(-90, Math.min(90, raw - tracker.ahead))
  // Steady while the head is still, immediate in a quick turn.
  var pace = Math.max(0, Math.abs(tracker.speed) - STILL_SPEED)
  tracker.yaw += (target - tracker.yaw) * Math.min(1, 0.35 + pace / 100)
  var lead = Math.min(MAX_LEAD, pace * LEAD_SECONDS) * (tracker.speed < 0 ? -1 : 1)
  return Math.max(-90, Math.min(90, tracker.yaw + lead))
}
