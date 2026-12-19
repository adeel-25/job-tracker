import { useEffect, useState } from "react";
import { api } from "./api";
import JobForm from "./JobForm";

// Database nulls → empty strings, so the form inputs work
const toForm = (j) => ({
  company: j.company, role: j.role, status: j.status,
  job_link: j.job_link ?? "", date_applied: j.date_applied ?? "", notes: j.notes ?? "",
});

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/applications").then(setJobs).catch((err) => setError(err.message));
  }, []);

  async function addJob(form) {
    const job = await api("/applications", { method: "POST", body: form });
    setJobs((prev) => [job, ...prev]);
  }

  async function updateJob(id, form) {
    const updated = await api(`/applications/${id}`, { method: "PUT", body: form });
    setJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
    setEditingId(null);
  }

  async function deleteJob(job) {
    if (!confirm(`Delete ${job.company}?`)) return;
    try {
      await api(`/applications/${job.id}`, { method: "DELETE" });
      setJobs((prev) => prev.filter((j) => j.id !== job.id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h2>Add a job</h2>
      <JobForm onSubmit={addJob} />

      <h2>Your applications ({jobs.length})</h2>
      {error && <p role="alert" className="error">{error}</p>}
      {jobs.length === 0 ? <p>No applications yet.</p> : (
        <ul className="jobs">
          {jobs.map((job) => (
            <li key={job.id}>
              {editingId === job.id ? (
                <>
                  <JobForm initial={toForm(job)} submitLabel="Save"
                    onSubmit={(form) => updateJob(job.id, form)} />
                  <button className="link" onClick={() => setEditingId(null)}>Cancel</button>
                </>
              ) : (
                <>
                  <strong>{job.company} — {job.role}</strong>
                  <span className="status">{job.status}</span>
                  {job.date_applied && <small>Applied {job.date_applied}</small>}
                  {job.job_link && <a href={job.job_link} target="_blank" rel="noopener noreferrer">Job posting</a>}
                  {job.notes && <p>{job.notes}</p>}
                  <div className="actions">
                    <button onClick={() => setEditingId(job.id)}
                      aria-label={`Edit ${job.company} application`}>Edit</button>
                    <button className="danger" onClick={() => deleteJob(job)}
                      aria-label={`Delete ${job.company} application`}>Delete</button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}