const express = require("express");
const { v4: uuidv4 } = require("uuid");

module.exports = function (db) {
  const router = express.Router();

  /* =========================================================
     GET — All tickets for a specific customer
     ========================================================= */
  router.get("/:customerId", (req, res) => {
    const { customerId } = req.params;

    const tickets = db.tickets?.filter(
      (t) => t.customerId === customerId
    ) || [];

    return res.json({ success: true, tickets });
  });

  /* =========================================================
     GET — All tickets (test endpoint)
     ========================================================= */
  router.get("/", (req, res) => {
    return res.json({
      success: true,
      tickets: db.tickets || []
    });
  });

  /* =========================================================
     POST — Create a new ticket (used in Create Account flow)
     ========================================================= */
  router.post("/", (req, res) => {
    const { customerId, eventName, eventDate } = req.body;

    if (!customerId || !eventName || !eventDate) {
      return res.status(400).json({
        success: false,
        message: "Missing customerId, eventName, or eventDate"
      });
    }

    const ticket = {
      ticketId: uuidv4(),
      customerId,
      eventName,
      eventDate,
      createdAt: new Date().toISOString()
    };

    // Ensure db.tickets exists
    if (!db.tickets) db.tickets = [];
    db.tickets.push(ticket);

    // Broadcast to WebSocket clients
    const broadcast = req.app.get("broadcast");
    if (broadcast) {
      broadcast("ticket-created", ticket);
    }

    return res.json({ success: true, ticket });
  });

  return router;
};
