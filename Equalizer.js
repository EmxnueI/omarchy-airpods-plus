// Tone maths for the AirPods equalizer. Pure functions, no QML types.

var RANGE_DB = 10
var Q = 0.7
var BANDS = [
  { key: "bass", label: "bq_lowshelf", freq: 120 },
  { key: "mid", label: "bq_peaking", freq: 1000 },
  { key: "treble", label: "bq_highshelf", freq: 6000 }
]

function clampGain(value) {
  var n = Number(value)
  return isFinite(n) ? Math.max(-RANGE_DB, Math.min(RANGE_DB, Math.round(n))) : 0
}

// Balance counts half dB steps: negative favours the left ear, positive the right.
var BALANCE_STEPS = 12

function clampBalance(value) {
  var n = Number(value)
  return isFinite(n) ? Math.max(-BALANCE_STEPS, Math.min(BALANCE_STEPS, Math.round(n))) : 0
}

// Only ever turns the louder ear down, so it cannot clip and stays stereo.
function balanceControls(steps) {
  function mult(cut) { return Math.pow(10, -Math.max(0, cut) / 40).toFixed(5) }
  return { left: mult(steps), right: mult(-steps) }
}

function balanceText(steps) {
  if (steps === 0) return "Center"
  return (steps < 0 ? "L +" : "R +") + (Math.abs(steps) / 2)
}

function parseState(raw) {
  var data = {}
  try { data = JSON.parse(raw) || {} } catch (e) {}
  return {
    enabled: data.enabled !== false,
    bass: clampGain(data.bass), mid: clampGain(data.mid), treble: clampGain(data.treble),
    balance: clampBalance(data.balance),
    spatial: String(data.spatial || "off")
  }
}

// Gain in dB of one RBJ biquad, the design PipeWire's builtin bq_* filters use.
function bandGainAt(band, gain, freq) {
  if (gain === 0) return 0
  var rate = 48000
  var A = Math.pow(10, gain / 40), w0 = 2 * Math.PI * band.freq / rate
  var c = Math.cos(w0), alpha = Math.sin(w0) / (2 * Q), s = 2 * Math.sqrt(A) * alpha
  var b, a
  if (band.label === "bq_peaking") {
    b = [1 + alpha * A, -2 * c, 1 - alpha * A]
    a = [1 + alpha / A, -2 * c, 1 - alpha / A]
  } else {
    // The high shelf is the low shelf with the sign of the cosine flipped.
    var k = band.label === "bq_lowshelf" ? c : -c
    var m = band.label === "bq_lowshelf" ? 1 : -1
    b = [A * ((A + 1) - (A - 1) * k + s), m * 2 * A * ((A - 1) - (A + 1) * k), A * ((A + 1) - (A - 1) * k - s)]
    a = [(A + 1) + (A - 1) * k + s, m * -2 * ((A - 1) + (A + 1) * k), (A + 1) + (A - 1) * k - s]
  }
  function power(p) {
    var w = 2 * Math.PI * freq / rate
    var re = p[0] + p[1] * Math.cos(w) + p[2] * Math.cos(2 * w)
    var im = p[1] * Math.sin(w) + p[2] * Math.sin(2 * w)
    return re * re + im * im
  }
  return 10 * Math.log(power(b) / power(a)) / Math.LN10
}

// Turn everything down by the loudest point of the combined curve, so a boost never clips.
function headroomDb(gains) {
  var peak = 0
  for (var f = 20; f <= 20000; f *= 1.06) {
    var sum = 0
    for (var i = 0; i < BANDS.length; i++) sum += bandGainAt(BANDS[i], gains[BANDS[i].key], f)
    peak = Math.max(peak, sum)
  }
  return peak
}

function controls(state) {
  var gains = state.enabled ? state : { bass: 0, mid: 0, treble: 0 }
  return {
    mult: Math.pow(10, -headroomDb(gains) / 20),
    bass: gains.bass, mid: gains.mid, treble: gains.treble
  }
}

// Changes the running filter, so a slider is heard while it moves.
function controlParams(state) {
  var c = controls(state)
  var bal = balanceControls(state.balance || 0)
  return '{ params = [ "balL:Mult" ' + bal.left + ' "balR:Mult" ' + bal.right + ' "pre:Mult" ' + c.mult.toFixed(5) + ' "bass:Gain" ' + c.bass.toFixed(1)
    + ' "mid:Gain" ' + c.mid.toFixed(1) + ' "treble:Gain" ' + c.treble.toFixed(1) + ' ] }'
}

function balanceGraph(steps) {
  var bal = balanceControls(steps)
  return '{ nodes = [ { type = builtin name = balL label = linear control = { Mult = ' + bal.left + ' Add = 0.0 } }'
    + ' { type = builtin name = balR label = linear control = { Mult = ' + bal.right + ' Add = 0.0 } } ]'
    + ' inputs = [ "balL:In" "balR:In" ] outputs = [ "balL:Out" "balR:Out" ] }'
}

// Loads the filter into the AirPods' own output node; no extra device is created.
function graphParams(state) {
  var c = controls(state)
  var nodes = '{ type = builtin name = pre label = linear control = { Mult = ' + c.mult.toFixed(5) + ' Add = 0.0 } }'
  var links = "", previous = "pre"
  for (var i = 0; i < BANDS.length; i++) {
    var b = BANDS[i]
    nodes += ' { type = builtin name = ' + b.key + ' label = ' + b.label + ' control = { Freq = ' + b.freq.toFixed(1)
      + ' Q = ' + Q + ' Gain = ' + c[b.key].toFixed(1) + ' } }'
    links += ' { output = "' + previous + ':Out" input = "' + b.key + ':In" }'
    previous = b.key
  }
  return '{ params = [ "audioconvert.filter-graph.0" '
    + JSON.stringify('{ nodes = [ ' + nodes + ' ] links = [' + links + ' ] }')
    + ' "audioconvert.filter-graph.2" ' + JSON.stringify(balanceGraph(state.balance || 0)) + ' ] }'
}

function gainText(gain) {
  return gain > 0 ? "+" + gain : gain < 0 ? "−" + (-gain) : "0"
}

// Only AirPods: other Bluetooth speakers and headphones keep their sound.
function isAirPodsSink(name, description, deviceName) {
  if (String(name || "").indexOf("bluez_output.") !== 0) return false
  var d = String(description || "")
  return d.toLowerCase().indexOf("airpods") >= 0 || (deviceName !== "" && d === deviceName)
}
