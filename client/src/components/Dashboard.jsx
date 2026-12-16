import { useCallback, useEffect, useMemo, useState } from 'react';
import { STATUSES } from '../constants.js';
import {
  listApps, getSummary, getReminders, createApp, updateApp, setStatus, deleteApp,
} from '../api.js';
import ApplicationForm from './ApplicationForm.jsx';
import ApplicationList from './ApplicationList.jsx';
import Reminders from './Reminders.jsx';
import StatusSummary from './StatusSummary.jsx';
import Board from './Board.jsx';
import { downloadCsv } from '../csv.js';
import ThemeToggle from './ThemeToggle.jsx';

export default function Dashboard({ user, onLogout, themeMode, onThemeChange }) {
  const [apps, setApps] = useState([]);
  const [summary, setSummary] = useState({ total: 0, byStatus: {} });
  const [reminders, setReminders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  const [sortBy, setSortBy] = useState('deadline');

  const handleError = useCallback((e) => {
    if (e.status === 401) onLogout(); // token expired
    else setError(e.message);
  }, [onLogout]);

  const load = useCallback(async () => {
    try {
      setError('');
      const [list, sum, rem] = await Promise.all([
        listApps({ status: statusFilter, q: search }),
        getSummary(),
        getReminders(),
      ]);
      setApps(list);
      setSummary(sum);
      setReminders(rem);
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, handleError]);

  useEffect(() => { load(); }, [load]);

  const sorted = useMemo(() => {
    const time = (d) => (d ? new Date(d).getTime() : Infinity); // no deadline -> last
    return [...apps].sort((a, b) => {
      if (sortBy === 'company') return a.company.localeCompare(b.company);
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      return time(a.deadline) - time(b.deadline);
    });
  }, [apps, sortBy]);

  const handleEdit = (a) => {
    setEditing(a);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async (data) => {
    if (editing) await updateApp(editing._id, data);
    else await createApp(data);
    setEditing(null);
    await load();
  };

  const handleStatus = async (id, status) => {
    try { await setStatus(id, status); await load(); } catch (e) { handleError(e); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try { await deleteApp(id); await load(); } catch (e) { handleError(e); }
  };

  const first = user.name.split(' ')[0];
  const active = (summary.total || 0) - (summary.byStatus.Offer || 0) - (summary.byStatus.Rejected || 0);
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="shell">
      <nav className="nav">
        <div className="brand"><span className="logo sm">PT</span>Placement Tracker</div>
        <div className="me">
          <ThemeToggle mode={themeMode} onChange={onThemeChange} />
          {user.avatar
            ? <img className="avatar me-av" src={user.avatar} alt="" referrerPolicy="no-referrer" />
            : <span className="avatar me-av">{user.name[0].toUpperCase()}</span>}
          <span className="me-name">{user.name}</span>
          <button className="ghost sm" onClick={onLogout}>Log out</button>
        </div>
      </nav>

      <main className="page">
        <section className="hero">
          <div>
            <p className="hero-date">{today}</p>
            <h1>Hi {first}, let’s land that offer.</h1>
            <p className="hero-sub">
              {active} active application{active === 1 ? '' : 's'} · {reminders.length} need{reminders.length === 1 ? 's' : ''} your attention
            </p>
          </div>
          <div className="hero-stats">
            <div><span className="num">{summary.total || 0}</span><span>Total</span></div>
            <div><span className="num">{summary.byStatus.Interview || 0}</span><span>Interviews</span></div>
            <div><span className="num">{summary.byStatus.Offer || 0}</span><span>Offers</span></div>
          </div>
        </section>

        {error && <div className="banner" role="alert">{error}</div>}

        <Reminders items={reminders} />
        <StatusSummary summary={summary} />

        <div className={view === 'board' ? 'grid wide' : 'grid'}>
          <section className="panel">
            <h2>{editing ? 'Edit application' : 'Add application'}</h2>
            <ApplicationForm
              key={editing ? editing._id : 'new'}
              initial={editing}
              onSave={handleSave}
              onCancel={() => setEditing(null)}
            />
          </section>

          <section className="panel">
            <div className="row">
              <h2>Applications</h2>
              <div className="filters">
                <input placeholder="Search company" value={search}
                  onChange={(e) => setSearch(e.target.value)} aria-label="Search company" />
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
                  <option value="">All statuses</option>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="toolbar">
              <div className="seg-ctl" role="group" aria-label="View">
                <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>List</button>
                <button className={view === 'board' ? 'on' : ''} onClick={() => setView('board')}>Board</button>
              </div>
              <label className="inline">Sort
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="deadline">Deadline</option>
                  <option value="company">Company A–Z</option>
                  <option value="newest">Newest</option>
                </select>
              </label>
              <button className="ghost sm" onClick={() => downloadCsv(sorted)} disabled={!sorted.length}>Export CSV</button>
            </div>
            {loading ? (
              <p className="muted">Loading…</p>
            ) : (
              view === 'board'
              ? <Board apps={sorted} onEdit={handleEdit} onStatus={handleStatus} />
              : <ApplicationList apps={sorted} onEdit={handleEdit} onDelete={handleDelete} onStatus={handleStatus} />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
