require("dotenv").config();
const express = require("express");
const authRoutes = require("./routes/auth");

const app = express();
const PORT = 5000;

app.use(express.json());
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));