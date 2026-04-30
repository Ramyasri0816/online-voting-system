const express = require("express");
const cors = require("cors");

const app = express();

/* MIDDLEWARE */
app.use(cors());
app.use(express.json());

/* ================= DATABASE ================= */
require("../db"); // correct way to connect MongoDB

/* ================= ROUTES ================= */
app.use("/api/auth", require("../routes/auth"));
app.use("/api/candidates", require("../routes/candidate"));
app.use("/api/vote", require("../routes/vote"));
app.use("/api/election", require("../routes/election"));

/* ================= HOME ROUTE (OPTIONAL) ================= */
app.get("/", (req, res) => {
  res.send("Voting Backend API is running 🚀");
});

/* ================= SERVER ================= */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});