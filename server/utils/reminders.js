const { FINAL_STATUSES } = require('./constants');

const toDay = (d) => new Date(d).toISOString().slice(0, 10); // 'YYYY-MM-DD'
const diffDays = (a, b) => Math.round((new Date(a) - new Date(b)) / 86400000);

/**
 * Rules (applications with status Offer/Rejected are ignored):
 *  1. remindOn is today or in the past          -> "reminder"
 *  2. still in Wishlist and deadline is overdue -> "overdue"
 *  3. still in Wishlist and deadline is within `windowDays` days -> "deadline"
 */
function getReminders(applications, today = new Date(), windowDays = 3) {
  const t = toDay(today);
  const out = [];

  for (const a of applications) {
    if (FINAL_STATUSES.includes(a.status)) continue;
    const base = { id: a._id, company: a.company, role: a.role, status: a.status };

    if (a.remindOn && toDay(a.remindOn) <= t) {
      out.push({ ...base, type: 'reminder', message: `Reminder set for ${a.company} (${a.role})` });
    }

    if (a.deadline && a.status === 'Wishlist') {
      const d = diffDays(toDay(a.deadline), t);
      if (d < 0) {
        out.push({ ...base, type: 'overdue', message: `Deadline passed ${-d} day(s) ago for ${a.company}` });
      } else if (d <= windowDays) {
        const when = d === 0 ? 'today' : `in ${d} day(s)`;
        out.push({ ...base, type: 'deadline', message: `Apply to ${a.company} – deadline ${when}` });
      }
    }
  }
  return out;
}

module.exports = { getReminders };
