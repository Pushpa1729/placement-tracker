import { STATUSES } from '../constants.js';

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const dayKey = (d) => new Date(d).toISOString().slice(0, 10);
const hue = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

export function deadlineChip(a) {
  if (!a.deadline || a.status !== 'Wishlist') return null;
  const diff = Math.round((new Date(dayKey(a.deadline)) - new Date(dayKey(new Date()))) / 86400000);
  if (diff < 0) return <span className="pill bad">Overdue</span>;
  if (diff === 0) return <span className="pill bad">Due today</span>;
  if (diff <= 3) return <span className="pill warn">{diff} day{diff > 1 ? 's' : ''} left</span>;
  return <span className="pill">Apply by {fmt(a.deadline)}</span>;
}

export default function ApplicationList({ apps, onEdit, onDelete, onStatus }) {
  if (!apps.length) {
    return (
      <div className="empty">
        <strong>No applications yet</strong>
        <p className="muted">Add the first company you want to apply to using the form.</p>
      </div>
    );
  }
  return (
    <ul className="list">
      {apps.map((a) => (
        <li key={a._id} className="app">
          <div className="avatar" style={{ '--h': hue(a.company) }}>
            {a.company[0].toUpperCase()}
          </div>
          <div className="info">
            <div className="title">
              <strong>{a.company}</strong>
              {a.packageLpa != null && <span className="pill">{a.packageLpa} LPA</span>}
              {deadlineChip(a)}
              {a.remindOn && <span className="pill">Reminder {fmt(a.remindOn)}</span>}
            </div>
            <span className="meta">{a.role}</span>
            {a.notes && <span className="meta note">{a.notes}</span>}
            {a.link && <a className="meta lnk" href={a.link} target="_blank" rel="noreferrer">Open posting ↗</a>}
          </div>
          <div className="right">
            <select className={`badge s-${a.status}`} value={a.status}
              onChange={(e) => onStatus(a._id, e.target.value)} aria-label={`Status for ${a.company}`}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <button className="ghost sm" onClick={() => onEdit(a)}>Edit</button>
            <button className="danger sm" onClick={() => onDelete(a._id)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
