import { useState } from 'react';
import { STATUSES } from '../constants.js';

const day = (v) => (v ? String(v).slice(0, 10) : '');

export default function ApplicationForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    company: initial?.company || '',
    role: initial?.role || '',
    status: initial?.status || 'Wishlist',
    deadline: day(initial?.deadline),
    remindOn: day(initial?.remindOn),
    packageLpa: initial?.packageLpa ?? '',
    link: initial?.link || '',
    notes: initial?.notes || '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) return setError('Company and role are required');
    try {
      setSaving(true);
      setError('');
      await onSave(form);
      if (!initial) setForm({ ...form, company: '', role: '', deadline: '', remindOn: '', packageLpa: '', link: '', notes: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="form">
      <label>Company
        <input name="company" value={form.company} onChange={change} maxLength={80} placeholder="Zoho" />
      </label>
      <label>Role
        <input name="role" value={form.role} onChange={change} maxLength={80} placeholder="Software Developer" />
      </label>
      <label>Status
        <select name="status" value={form.status} onChange={change}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label>Apply by
        <input name="deadline" type="date" value={form.deadline} onChange={change} />
      </label>
      <label>Remind me on
        <input name="remindOn" type="date" value={form.remindOn} onChange={change} />
      </label>
      <label>Package (LPA)
        <input name="packageLpa" type="number" min="0" step="0.1" value={form.packageLpa} onChange={change} />
      </label>
      <label>Link
        <input name="link" value={form.link} onChange={change} placeholder="https://..." />
      </label>
      <label>Notes
        <input name="notes" value={form.notes} onChange={change} maxLength={500} placeholder="Optional" />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button type="submit" disabled={saving}>{initial ? 'Save changes' : 'Add application'}</button>
        {initial && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
