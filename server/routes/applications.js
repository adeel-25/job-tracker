const router = require("express").Router();
const pool = require("../db");
const auth = require("../middleware/auth");

const STATUSES = ["Saved", "Applied", "Interview", "Offer", "Rejected"];
const isText = (v, max) => typeof v === "string" && v.trim() !== "" && v.length <= max;
const isOptional = (v, max) => v == null || (typeof v === "string" && v.length <= max);

function validate(b) {
  if (!isText(b.company, 255) || !isText(b.role, 255)) return "Company and role are required (max 255 characters)";
  if (b.status != null && !STATUSES.includes(b.status)) return "Invalid status";
  if (!isOptional(b.job_link, 2000) || (b.job_link && !/^https?:\/\//i.test(b.job_link)))
    return "Job link must start with http:// or https://";
  if (b.date_applied && !/^\d{4}-\d{2}-\d{2}$/.test(b.date_applied)) return "Date must be YYYY-MM-DD";
  if (!isOptional(b.notes, 2000)) return "Notes must be under 2000 characters";
}

// The 6 editable fields, in order, cleaned up
const fields = (b) => [b.company.trim(), b.role.trim(), b.status ?? "Saved",
  b.job_link || null, b.date_applied || null, b.notes || null];

function handleError(res, err) {
  if (err.code?.startsWith("22")) return res.status(400).json({ error: "Invalid data" });
  console.error(err);
  res.status(500).json({ error: "Server error" });
}

router.use(auth);

router.get("/", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM applications WHERE user_id = $1 ORDER BY created_at DESC", [req.userId]);
    res.json(rows);
  } catch (err) { handleError(res, err); }
});

router.post("/", async (req, res) => {
  const b = req.body ?? {};
  const error = validate(b);
  if (error) return res.status(400).json({ error });
  try {
    const { rows } = await pool.query(
      `INSERT INTO applications (user_id, company, role, status, job_link, date_applied, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`, [req.userId, ...fields(b)]);
    res.status(201).json(rows[0]);
  } catch (err) { handleError(res, err); }
});

router.put("/:id", async (req, res) => {
  const b = req.body ?? {};
  const error = validate(b);
  if (error) return res.status(400).json({ error });
  try {
    const { rows } = await pool.query(
      `UPDATE applications SET company = $1, role = $2, status = $3, job_link = $4,
       date_applied = $5, notes = $6 WHERE id = $7 AND user_id = $8 RETURNING *`,
      [...fields(b), req.params.id, req.userId]);
    if (!rows[0]) return res.status(404).json({ error: "Application not found" });
    res.json(rows[0]);
  } catch (err) { handleError(res, err); }
});

router.delete("/:id", async (req, res) => {
  try {
    const { rowCount } = await pool.query(
      "DELETE FROM applications WHERE id = $1 AND user_id = $2", [req.params.id, req.userId]);
    if (!rowCount) return res.status(404).json({ error: "Application not found" });
    res.status(204).end();
  } catch (err) { handleError(res, err); }
});

module.exports = router;