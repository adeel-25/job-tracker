import { useState } from "react";

const STATUSES = ["Saved", "Applied", "Interview", "Offer", "Rejected"];
const EMPTY = { company: "", role: "", status: "Saved", job_link: "", date_applied: "", notes: "" };

export default function JobForm({ initial = EMPTY, onSubmit, submitLabel = "Add job" }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit(form);
      if (initial === EMPTY) setForm(EMPTY);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>Company
        <input name="company" required maxLength={255} value={form.company} onChange={update} />
      </label>
      <label>Role
        <input name="role" required maxLength={255} value={form.role} onChange={update} />
      </label>
      <label>Status
        <select name="status" value={form.status} onChange={update}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label>Job link
        <input name="job_link" type="url" maxLength={2000} placeholder="https://…" value={form.job_link} onChange={update} />
      </label>
      <label>Date applied
        <input name="date_applied" type="date" value={form.date_applied} onChange={update} />
      </label>
      <label>Notes
        <textarea name="notes" rows={3} maxLength={2000} value={form.notes} onChange={update} />
      </label>
      {error && <p role="alert" className="error">{error}</p>}
      <button type="submit" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
    </form>
  );
}