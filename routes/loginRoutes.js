/* =========================================================
   Login Routes
   Customer login using customerId + password
   ========================================================= */

const express = require("express");

module.exports = function (db) {
  const router = express.Router();

  /* =========================================================
     POST — Login
     ========================================================= */
  router.post("/", (req, res) => {
    const { customerId, password } = req.body;

    if (!customerId || !password) {
      return res.status(400).json({ error: "Missing credentials" });
    }

    // Find matching visitor
    const customer = db.visitors.find(
      (v) => v.id === customerId && v.password === password
    );

    if (!customer) {
      return res.status(401).json({ error: "Invalid ID or password" });
    }

    // Successful login
    return res.json({
      success: true,
      customer
    });
  });

  return router;
};
