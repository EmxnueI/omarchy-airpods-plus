import QtQuick
import Quickshell
import Quickshell.Io
import Quickshell.Services.Pipewire
import "Equalizer.js" as Eq
import "Spatial.js" as Sp

// Bass, mids, treble and volume for the AirPods' PipeWire output.
Item {
  id: root

  property string deviceName: ""
  // Every bar has its own widget; only one of them should load the filter.
  property var isOwner: function () { return true }

  property bool active: true
  property int bass: 0
  property int mid: 0
  property int treble: 0
  property int balance: 0
  property string spatial: Sp.OFF

  readonly property bool flat: bass === 0 && mid === 0 && treble === 0
  readonly property var node: {
    var list = Pipewire.nodes ? Pipewire.nodes.values : []
    for (var i = 0; i < list.length; i++) {
      var n = list[i]
      if (n && n.isSink && !n.isStream && Eq.isAirPodsSink(n.name, n.description, deviceName)) return n
    }
    return null
  }
  readonly property int nodeId: node ? node.id : -1
  readonly property bool available: !!(node && node.audio)
  readonly property real volume: available ? node.audio.volume : 0

  readonly property string statePath: (Quickshell.env("XDG_STATE_HOME")
    || Quickshell.env("HOME") + "/.local/state") + "/airpods-plus/equalizer.json"

  property bool _controlsQueued: false
  property bool _stateReady: false

  function snapshot() { return { enabled: active, bass: bass, mid: mid, treble: treble, balance: balance, spatial: spatial } }

  function setVolume(value) {
    if (available) node.audio.volume = Math.max(0, Math.min(1, value))
  }

  function setBand(key, gain) {
    var next = Eq.clampGain(gain)
    if (root[key] === next) return
    root[key] = next
    // Moving a slider while it is off would otherwise do nothing you can hear.
    active = true
    applyControls()
  }

  function setBalance(steps) {
    var next = Eq.clampBalance(steps)
    if (balance === next) return
    balance = next
    applyControls()
  }

  function setActive(on) { active = on; applyControls(); save() }
  function setSpatial(mode) { spatial = Sp.parseMode(mode); save() }
  function reset() { bass = 0; mid = 0; treble = 0; applyControls(); save() }
  function save() { stateFile.setText(JSON.stringify(snapshot()) + "\n") }

  function applyControls() {
    if (nodeId < 0) return
    if (controlProcess.running) { _controlsQueued = true; return }
    controlProcess.command = ["pw-cli", "set-param", String(nodeId), "Props", Eq.controlParams(snapshot())]
    controlProcess.running = true
  }

  function loadGraph() {
    if (nodeId < 0 || !isOwner()) return
    if (graphProcess.running) { graphDelay.restart(); return }
    graphProcess.command = ["pw-cli", "set-param", String(nodeId), "Props", Eq.graphParams(snapshot())]
    graphProcess.running = true
  }

  // A reconnect or a switch to call mode makes a new output, which starts without the filter.
  onNodeIdChanged: if (nodeId >= 0) graphDelay.restart()

  PwObjectTracker { objects: root.node ? [root.node] : [] }

  Timer { id: graphDelay; interval: 300; onTriggered: root.loadGraph() }

  Process { id: graphProcess }

  Process {
    id: controlProcess
    onExited: {
      if (!root._controlsQueued) return
      root._controlsQueued = false
      root.applyControls()
    }
  }

  // A missing file cannot be watched, and the other bars would then miss every save.
  Process {
    running: true
    command: ["sh", "-c", 'mkdir -p "${1%/*}" && { [ -e "$1" ] || echo "{}" > "$1"; }', "sh", root.statePath]
    onExited: root._stateReady = true
  }

  FileView {
    id: stateFile
    path: root._stateReady ? root.statePath : ""
    watchChanges: true
    printErrors: false
    onFileChanged: reload()
    onLoaded: {
      var s = Eq.parseState(text())
      root.spatial = Sp.parseMode(s.spatial)
      if (s.enabled === root.active && s.bass === root.bass && s.mid === root.mid && s.treble === root.treble && s.balance === root.balance) return
      root.active = s.enabled
      root.bass = s.bass
      root.mid = s.mid
      root.treble = s.treble
      root.balance = s.balance
      root.applyControls()
    }
  }
}
