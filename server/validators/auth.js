const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegister(body = {}) {
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (name.length < 2) errors.push('Name must be at least 2 characters');
  if (!EMAIL_RE.test(email)) errors.push('Enter a valid email');
  if (password.length < 6) errors.push('Password must be at least 6 characters');

  return { errors, value: { name, email, password } };
}

function validateLogin(body = {}) {
  const errors = [];
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!EMAIL_RE.test(email)) errors.push('Enter a valid email');
  if (!password) errors.push('Password is required');
  return { errors, value: { email, password } };
}

module.exports = { validateRegister, validateLogin };
