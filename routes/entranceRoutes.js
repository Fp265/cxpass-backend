const express = require("express");

module.exports = function (db) {
  const router = express.Router();

  // POST /api/entrance/scan
  router.post("/scan", (req, res) => {
    const { wristbandId, gate, eventId } = req.body;

    if (!wristbandId) {
      return res.status(400).json({ success: false, message: "Missing wristbandId" });
    }

    const scan = {
      wristbandId,
      gate,
      eventId,
      timestamp: new Date().toISOString()
    };

    db.entranceScans.push(scan);

    // Broadcast to WebSocket clients
    const broadcast = req.app.get("broadcast");
    if (broadcast) {
      broadcast("entrance-scan", scan);
    }

    return res.json({ success: true, scan });
  });

  // GET /api/entrance (stats for dashboard)
  router.get("/", (req, res) => {
    const total = db.entranceScans.length;
    const granted = db.entranceScans.filter(s => s.granted !== false).length;
    const denied = total - granted;
    const lastScan = total > 0 ? db.entranceScans[total - 1].timestamp : "-";

    return res.json({
      success: true,
      data: { total, granted, denied, lastScan }
    });
  });

  return router;
};
