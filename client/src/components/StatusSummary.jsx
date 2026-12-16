import { STATUSES } from '../constants.js';

export default function StatusSummary({ summary }) {
  const total = summary.total || 0;
  return (
    <section className="pipeline panel">
      <h2>Your pipeline</h2>
      <div className="bar" role="img" aria-label="Applications by status">
        {total === 0 && <span className="bar-empty" />}
        {STATUSES.map((s) => {
          const n = summary.byStatus[s] ?? 0;
          return n ? <span key={s} className={`seg s-${s}`} style={{ flexGrow: n }} title={`${s}: ${n}`} /> : null;
        })}
      </div>
      <div className="stats">
        {STATUSES.map((s) => (
          <div className={`stat s-${s}`} key={s}>
            <span className="num">{summary.byStatus[s] ?? 0}</span>
            <span className="lbl">{s}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
