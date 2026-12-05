// Vercel serverless entry point.
//
// Locally and on any long-running host, `node server.js` still starts a normal
// HTTP server. On Vercel every request is routed here (see vercel.json): we make
// sure MongoDB is connected — reusing the connection across warm invocations —
// then hand the request to the same Express app.
const mongoose = require("mongoose");
const app = require("../server");
const connectDB = require("../config/db");

let connecting = null;

async function ensureDb() {
  if (mongoose.connection.readyState === 1) return;
  if (!connecting) {
    connecting = connectDB().catch((err) => {
      connecting = null; // allow a retry on the next request
      throw err;
    });
  }
  await connecting;
}

module.exports = async (req, res) => {
  try {
    await ensureDb();
  } catch (err) {
    console.error("Database connection failed:", err.message);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ success: false, message: "Database unavailable. Please try again shortly." }));
    return;
  }

  return app(req, res);
};
