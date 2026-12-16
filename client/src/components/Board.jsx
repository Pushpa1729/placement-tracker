import { useState } from 'react';
import { STATUSES } from '../constants.js';
import { deadlineChip } from './ApplicationList.jsx';

export default function Board({ apps, onEdit, onStatus }) {
  const [over, setOver] = useState('');

  const drop = (e, status) => {
    e.preventDefault();
    setOver('');
    const id = e.dataTransfer.getData('text/plain');
    const app = apps.find((a) => a._id === id);
    if (app && app.status !== status) onStatus(id, status);
  };

  return (
    <div className="board">
      {STATUSES.map((s) => {
        const col = apps.filter((a) => a.status === s);
        return (
          <div
            key={s}
            className={`col${over === s ? ' over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setOver(s); }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(''); }}
            onDrop={(e) => drop(e, s)}
          >
            <div className="col-h"><span className={`tag s-${s}`}>{s}</span><span className="muted">{col.length}</span></div>
            {col.map((a) => (
              <div className="card" key={a._id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', a._id)}>
                <strong>{a.company}</strong>
                <span className="meta">{a.role}</span>
                <div>{deadlineChip(a)}</div>
                <div className="card-actions">
                  <select value={a.status} onChange={(e) => onStatus(a._id, e.target.value)} aria-label={`Status for ${a.company}`}>
                    {STATUSES.map((x) => <option key={x}>{x}</option>)}
                  </select>
                  <button className="ghost sm" onClick={() => onEdit(a)}>Edit</button>
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
