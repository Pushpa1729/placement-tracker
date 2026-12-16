const { STATUSES } = require('../utils/constants');

const isEmpty = (v) => v === undefined || v === null || v === '';

function parseOptionalDate(raw, label, errors) {
  if (isEmpty(raw)) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) {
    errors.push(`${label} is not a valid date`);
    return undefined;
  }
  return d;
}

// Returns { errors: [], value: {} }. Pure function so it is easy to unit test.
function validateApplication(body = {}) {
  const errors = [];
  const value = {};

  const company = typeof body.company === 'string' ? body.company.trim() : '';
  if (!company) errors.push('Company is required');
  else if (company.length > 80) errors.push('Company must be 80 characters or fewer');
  else value.company = company;

  const role = typeof body.role === 'string' ? body.role.trim() : '';
  if (!role) errors.push('Role is required');
  else if (role.length > 80) errors.push('Role must be 80 characters or fewer');
  else value.role = role;

  const status = body.status || 'Wishlist';
  if (!STATUSES.includes(status)) errors.push(`Status must be one of: ${STATUSES.join(', ')}`);
  else value.status = status;

  const deadline = parseOptionalDate(body.deadline, 'Deadline', errors);
  if (deadline !== undefined) value.deadline = deadline;

  const remindOn = parseOptionalDate(body.remindOn, 'Reminder date', errors);
  if (remindOn !== undefined) value.remindOn = remindOn;

  if (isEmpty(body.packageLpa)) {
    value.packageLpa = null;
  } else {
    const p = Number(body.packageLpa);
    if (Number.isNaN(p) || p < 0) errors.push('Package must be a number of 0 or more');
    else value.packageLpa = p;
  }

  const link = typeof body.link === 'string' ? body.link.trim() : '';
  if (link && !/^https?:\/\//i.test(link)) errors.push('Link must start with http:// or https://');
  else value.link = link;

  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  if (notes.length > 500) errors.push('Notes must be 500 characters or fewer');
  else value.notes = notes;

  return { errors, value };
}

module.exports = { validateApplication };
