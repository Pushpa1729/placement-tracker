const LABEL = { overdue: 'Overdue', deadline: 'Deadline', reminder: 'Reminder' };

export default function Reminders({ items }) {
  if (!items.length) return null;
  return (
    <section className="reminders" aria-label="Reminders">
      <h2>Needs your attention <span className="count">{items.length}</span></h2>
      <div className="r-grid">
        {items.map((r, i) => (
          <div key={`${r.id}-${i}`} className={`r-card r-${r.type}`}>
            <span className="r-tag">{LABEL[r.type]}</span>
            <p>{r.message}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
