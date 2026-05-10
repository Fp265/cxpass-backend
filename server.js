/* =========================================================
   CXPass Backend — Clean server.js (Updated 09 May 2026)
   ========================================================= */

const express = require("express");
const cors = require("cors");
const http = require("http");
const { WebSocketServer } = require("ws");

/* =========================================================
   Route Imports
   ========================================================= */
const entranceRoutes = require("./routes/entranceRoutes");
const standingRoutes = require("./routes/standingRoutes");
const barRoutes = require("./routes/barRoutes");
const aiRoutes = require("./routes/aiRoutes");
const loginRoutes = require("./routes/loginRoutes");
const ticketsRoutes = require("./routes/ticketsRoutes");

const app = express();
app.use(cors());
app.use(express.json());

/* =========================================================
   In‑Memory Database (Temporary Storage)
   ========================================================= */

const db = {
  visitors: [
    {
      id: "cust_janetd",
      firstName: "Janet",
      lastName: "Doe",
      dob: "2001-04-12",
      address: "12 Green Street Cambridge CB1 2AB",
      over18: true,
      uid: "211432S1433721",
      password: "janet123",
      wallet: { balance: 50, history: [] },
      tickets: [
        {
          ticketId: "CXW1-ST-8F2K93",
          ticketType: "standing",
          eventId: "event_tonight",
          eventName: "Cambridge Corn Exchange — Standing",
          date: "10 May 2026",
          seat: "standing area",
          quantity: 1,
          image: "thedeadsouth.jpg"
        }
      ]
    },

    {
      id: "cust_brads",
      firstName: "Brad",
      lastName: "Smith",
      dob: "2008-09-22",
      address: "55 Blue Road Cambridge CB3 1XY",
      over18: false,
      uid: "062214G5335629",
      password: "brad123",
      wallet: { balance: 30, history: [] },
      tickets: [
        {
          ticketId: "CXW1-WB-BALC01",
          ticketType: "balcony",
          eventId: "event_tonight",
          eventName: "Cambridge Corn Exchange — Balcony",
          date: "10 May 2026",
          seat: "Balcony A7",
          quantity: 1,
          image: "abba.jpg"
        }
      ]
    },

    {
      id: "cust_albertos",
      firstName: "Alberto",
      lastName: "Sordo",
      dob: "1973-11-29",
      address: "41 Heaven Road Cambridge CB2 3BG",
      over18: true,
      uid: "051421F5243290",
      password: "alberto123",
      wallet: {
        balance: 45,
        history: []
      },
      tickets: [
        {
          ticketId: "CXW1-MZ-BALC12",
          eventName: "Rocky Horror Show",
          date: "27 April 2026",
          type: "Seated",
          seat: "XA12",
          quantity: 1,
          image: "rocky.jpg"
        },
        {
          ticketId: "CXW1-WB-BALC07",
          eventName: "Voulez-Vous - The Music Of Abba",
          date: "19 December 2026",
          type: "Seated",
          seat: "AA7",
          quantity: 1,
          image: "abba.jpg"
        },
        {
          ticketId: "CXW1-ST-7F4J04",
          eventName: "The Dead South",
          date: "1 September 2026",
          type: "Standing",
          seat: "standing area",
          quantity: 1,
          image: "thedeadsouth.jpg"
        }
      ]
    }
  ],

  entranceScans: [],
  standingScans: [],
  barTransactions: []
};

/* =========================================================
   API Routes
   ========================================================= */

app.use("/api/entrance", entranceRoutes(db));
app.use("/api/standing", standingRoutes(db));
app.use("/api/bar", barRoutes(db));
app.use("/api/ai", aiRoutes(db));
app.use("/login", loginRoutes(db));
app.use("/api", ticketsRoutes(db)); // /api/my-tickets/:customerId

/* =========================================================
   WebSocket Setup
   ========================================================= */

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  ws.send(
    JSON.stringify({
      type: "connected",
      message: "CXPass WebSocket active"
    })
  );
});

/* =========================================================
   Broadcast Helper
   ========================================================= */

function broadcast(event, payload) {
  const message = JSON.stringify({ event, payload });

  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(message);
  });
}

/* =========================================================
   Expose Broadcast to Routes
   ========================================================= */

app.set("broadcast", broadcast);

/* =========================================================
   Start Server
   ========================================================= */

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`CXPass backend running on port ${PORT}`);
});
