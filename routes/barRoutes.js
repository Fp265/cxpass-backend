const express = require("express");
const { v4: uuidv4 } = require("uuid");

module.exports = function (db) {
  const router = express.Router();

  /* =========================================================
     POST — Register a bar transaction
     ========================================================= */
  router.post("/transaction", (req, res) => {
    const { customerId, drink, amount } = req.body;

    if (!customerId || !drink || !amount) {
      return res.status(400).json({
        success: false,
        message: "Missing customerId, drink, or amount"
      });
    }

    const tx = {
      id: uuidv4(),
      customerId,
      drink,
      amount,
      timestamp: Date.now()
    };

    db.barTransactions.push(tx);

    // Broadcast to WebSocket clients
    const broadcast = req.app.get("broadcast");
    if (broadcast) {
      broadcast("bar-transaction", tx);
    }

    return res.json({ success: true, tx });
  });

  /* =========================================================
     GET — Bar activity summary (for dashboard)
     ========================================================= */
  router.get("/activity", (req, res) => {
    const now = Date.now();

    const totalSales = db.barTransactions.reduce(
      (sum, tx) => sum + (tx.amount || 0),
      0
    );

    const totalTransactions = db.barTransactions.length;

    const last10min = db.barTransactions.filter(
      (tx) => now - tx.timestamp <= 10 * 60 * 1000
    ).length;

    // Build 30‑point mini‑graph history
    const history = Array.from({ length: 30 }).map((_, i) => {
      const windowStart = now - (30 - i) * 60000;
      const windowEnd = windowStart + 60000;

      const windowTotal = db.barTransactions
        .filter((tx) => tx.timestamp >= windowStart && tx.timestamp < windowEnd)
        .reduce((sum, tx) => sum + tx.amount, 0);

      return windowTotal;
    });

    return res.json({
      success: true,
      totalSales,
      totalTransactions,
      last10min,
      history
    });
  });

  return router;
};
