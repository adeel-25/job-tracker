const router = require("express").Router();
const pool = require("../db");
const auth = require("../middleware/auth");

router.use(auth);

router.get("/", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM applications WHERE user_id = $1 ORDER BY created_at DESC",
      [req.userId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;