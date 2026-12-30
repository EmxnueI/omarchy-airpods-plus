import QtQuick
import Quickshell
import Quickshell.Io
import "Spatial.js" as Sp

// Places the music around the listener, and keeps it there while the head turns.
Item {
  id: root

  property int nodeId: -1
  property var isOwner: function () { return true }
  property string mode: Sp.OFF

  // Head samples arrived within the last two seconds.
  property bool tracking: false
  property var _tracker: Sp.newTracker()
  property real _sentYaw: 0

  readonly property bool wantsHead: mode === Sp.TRACKED && nodeId >= 0

  function recenter() { _tracker = Sp.newTracker(); sendYaw(0) }

  function load() {
    if (nodeId < 0 || !isOwner()) return
    _tracker = Sp.newTracker()
    _sentYaw = 0
    send(Sp.graphParams(mode, 0))
  }

  function sendYaw(yaw) {
    if (mode !== Sp.TRACKED) return
    _sentYaw = yaw
    send(Sp.yawParams(yaw))
  }

  // One long-lived pw-cli, since head turns send up to 25 updates a second.
  function send(params) {
    if (nodeId >= 0) pw.write("set-param " + nodeId + " Props " + params + "\n")
  }

  onModeChanged: loadDelay.restart()
  // After the equalizer has loaded into the new output.
  onNodeIdChanged: if (nodeId >= 0) loadDelay.restart()
  onWantsHeadChanged: if (!wantsHead) tracking = false

  Timer { id: loadDelay; interval: 450; onTriggered: root.load() }
  Timer { id: staleTimer; interval: 2000; onTriggered: { root.tracking = false; root.recenter() } }

  Process {
    id: pw
    command: ["pw-cli"]
    running: root.nodeId >= 0
    stdinEnabled: true
  }

  Socket {
    id: head
    path: Quickshell.env("XDG_RUNTIME_DIR") + "/librepods.sock"
    connected: false
    onConnectedChanged: if (connected) { write("head:stream"); flush() }
    parser: SplitParser {
      onRead: function (line) {
        var yaw = Sp.track(root._tracker, line)
        if (yaw === null) return
        root.tracking = true
        staleTimer.restart()
        if (Math.abs(yaw - root._sentYaw) >= 1) root.sendYaw(yaw)
      }
    }
  }

  // Connects when wanted, and again if the AirPods service restarts.
  Timer {
    interval: 1000
    repeat: true
    running: root.wantsHead || head.connected
    triggeredOnStart: true
    onTriggered: {
      var want = root.wantsHead && root.isOwner()
      if (head.connected !== want) head.connected = want
    }
  }
}
