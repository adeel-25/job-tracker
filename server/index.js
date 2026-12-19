require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth");
const applicationRoutes = require("./routes/applications");

const app = express();
const PORT = process.env.PORT || 5000;

app.set("trust proxy", Number(process.env.TRUST_PROXY || 0));
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
app.use(cookieParser());
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.get("/api/debug-ip", (req, res) => res.json({ ip: req.ip, forwarded: req.headers["x-forwarded-for"] }));
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));