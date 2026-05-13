require("dotenv").config();

const express    = require("express");
const mongoose   = require("mongoose");
const cors       = require("cors");
const bodyParser = require("body-parser");
const fs         = require("fs");
const path       = require("path");
const dns        = require("dns");

// ─── Force Google DNS (avoids ISP DNS resolution issues) ──────────────────────
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// ─── MongoDB Connection ────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅  MongoDB Connected Successfully"))
  .catch((err) => console.error("❌  MongoDB Connection Error:", err.message));

// ─── Guest Schema & Model ─────────────────────────────────────────────────────
const guestSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  attendees: { type: Number, required: true },
  message:   { type: String, default: "" },
  timestamp: { type: Date,   default: Date.now },
});

const Guest = mongoose.model("Guest", guestSchema);

// ─── Express App ──────────────────────────────────────────────────────────────
const app  = express();
const PORT = process.env.PORT || 8080;

// Backup JSON file path (kept for offline fallback)
const GUEST_LIST_FILE = path.join(__dirname, "guestlist.json");

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());

// ─── Serve Frontend (Static Files) ────────────────────────────────────────────
// All HTML / CSS / JS / assets live in the "public/" folder.
// Express will automatically serve index.html for the root ("/") route.
app.use(express.static(path.join(__dirname, "public")));

// ─── Ensure backup JSON file exists ───────────────────────────────────────────
if (!fs.existsSync(GUEST_LIST_FILE)) {
  fs.writeFileSync(GUEST_LIST_FILE, JSON.stringify([], null, 2));
}

// ═════════════════════════════════════════════════════════════════════════════
//  API ROUTES
// ═════════════════════════════════════════════════════════════════════════════

// POST /api/rsvp — Submit a new RSVP
app.post("/api/rsvp", async (req, res) => {
  const { name, attendees, message } = req.body;

  if (!name || !attendees) {
    return res
      .status(400)
      .json({ error: "Name and number of attendees are required." });
  }

  try {
    // Save to MongoDB
    const newGuest = new Guest({ name, attendees, message: message || "" });
    await newGuest.save();

    // Also save to JSON file as backup
    const raw    = fs.readFileSync(GUEST_LIST_FILE, "utf8");
    const guests = JSON.parse(raw);
    guests.push({ name, attendees, message, timestamp: newGuest.timestamp });
    fs.writeFileSync(GUEST_LIST_FILE, JSON.stringify(guests, null, 2));

    console.log(`📩  New RSVP: ${name} (${attendees} attendee(s))`);
    res.status(201).json({ message: "RSVP submitted successfully!", guest: newGuest });
  } catch (err) {
    console.error("Error saving RSVP:", err);
    res.status(500).json({ error: "Failed to save RSVP." });
  }
});

// GET /api/guests — Fetch all guests (newest first)
app.get("/api/guests", async (req, res) => {
  try {
    const guests = await Guest.find().sort({ timestamp: -1 });
    res.json(guests);
  } catch (err) {
    console.error("Error fetching guests:", err);
    // Fallback: return JSON file if DB is unreachable
    try {
      const raw    = fs.readFileSync(GUEST_LIST_FILE, "utf8");
      const guests = JSON.parse(raw);
      res.json(guests);
    } catch {
      res.status(500).json({ error: "Failed to retrieve guest list." });
    }
  }
});

// ─── Catch-all: Send index.html for any unmatched route (SPA fallback) ────────
app.get("/{*path}", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀  Server running at http://localhost:${PORT}`);
  console.log(`📂  Serving frontend from: ${path.join(__dirname, "public")}`);
});
