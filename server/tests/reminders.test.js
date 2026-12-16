const test = require('node:test');
const assert = require('node:assert');
const { getReminders } = require('../utils/reminders');

const TODAY = new Date('2026-12-14T10:00:00Z');
const app = (o) => ({ _id: Math.random().toString(), company: 'Acme', role: 'SDE', status: 'Wishlist', ...o });

test('wishlist item with deadline in 2 days -> deadline reminder', () => {
  const r = getReminders([app({ deadline: '2026-12-16' })], TODAY);
  assert.strictEqual(r.length, 1);
  assert.strictEqual(r[0].type, 'deadline');
});

test('deadline far away -> no reminder', () => {
  assert.strictEqual(getReminders([app({ deadline: '2026-12-30' })], TODAY).length, 0);
});

test('wishlist item with passed deadline -> overdue', () => {
  const r = getReminders([app({ deadline: '2026-12-10' })], TODAY);
  assert.strictEqual(r[0].type, 'overdue');
});

test('already applied -> deadline is ignored', () => {
  assert.strictEqual(getReminders([app({ status: 'Applied', deadline: '2026-12-15' })], TODAY).length, 0);
});

test('custom reminder date today or earlier -> reminder', () => {
  const r = getReminders([app({ status: 'Interview', remindOn: '2026-12-14' })], TODAY);
  assert.strictEqual(r[0].type, 'reminder');
});

test('Offer and Rejected are ignored', () => {
  const list = [
    app({ status: 'Offer', remindOn: '2026-12-01' }),
    app({ status: 'Rejected', deadline: '2026-12-15' }),
  ];
  assert.strictEqual(getReminders(list, TODAY).length, 0);
});
