const express = require("express");

module.exports = function (db) {
  const router = express.Router();

  /* =========================================================
     POST — Generate a simple human-readable summary
     ========================================================= */
  router.post("/summary", (req, res) => {
    const { eventName } = req.body;

    const totalEntrance = db.entranceScans.length;
    const totalStanding = db.standingScans.length;
    const totalBar = db.barTransactions.length;

    const summary = `
Event Summary for ${eventName || "the event"}:
- Total entrance scans: ${totalEntrance}
- Standing area scans: ${totalStanding}
- Bar transactions: ${totalBar}

Overall, the event is running smoothly with steady activity across all areas.
    `.trim();

    // Broadcast to WebSocket clients
    const broadcast = req.app.get("broadcast");
    if (broadcast) {
      broadcast("ai-summary", { summary });
    }

    return res.json({
      success: true,
      summary
    });
  });

  return router;
};
