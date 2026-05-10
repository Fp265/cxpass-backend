const express = require("express");

module.exports = function (db) {
  const router = express.Router();

  /* =========================================================
     POST — Register a Standing Area scan
     ========================================================= */
  router.post("/scan", (req, res) => {
    const { wristbandId, gate, eventId } = req.body;

    if (!wristbandId) {
      return res.status(400).json({
        success: false,
        message: "Missing wristbandId"
      });
    }

    const scan = {
      wristbandId,
      gate: gate || "standing_area",
      eventId,
      timestamp: new Date().toISOString()
    };

    db.standingScans.push(scan);

    // Broadcast to WebSocket clients
    const broadcast = req.app.get("broadcast");
    if (broadcast) {
      broadcast("standing-scan", scan);
    }

    return res.json({ success: true, scan });
  });

  /* =========================================================
     GET — Standing Area occupancy (for dashboard)
     ========================================================= */
  router.get("/", (req, res) => {
    const count = db.standingScans.length;

    return res.json({
      success: true,
      count
    });
  });

  return router;
};
