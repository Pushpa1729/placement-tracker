const test = require('node:test');
const assert = require('node:assert');
const { validateApplication } = require('../validators/application');
const { validateRegister, validateLogin } = require('../validators/auth');

test('application: accepts valid data and trims', () => {
  const { errors, value } = validateApplication({ company: ' Zoho ', role: 'SDE', status: 'Applied', packageLpa: '6' });
  assert.strictEqual(errors.length, 0);
  assert.strictEqual(value.company, 'Zoho');
  assert.strictEqual(value.packageLpa, 6);
});

test('application: company and role are required', () => {
  const { errors } = validateApplication({ company: '', role: ' ' });
  assert.ok(errors.includes('Company is required'));
  assert.ok(errors.includes('Role is required'));
});

test('application: rejects unknown status', () => {
  assert.ok(validateApplication({ company: 'A', role: 'B', status: 'Maybe' }).errors.length > 0);
});

test('application: rejects invalid deadline and negative package', () => {
  assert.ok(validateApplication({ company: 'A', role: 'B', deadline: 'nope' }).errors.length > 0);
  assert.ok(validateApplication({ company: 'A', role: 'B', packageLpa: -1 }).errors.length > 0);
});

test('application: empty optional dates become null (so they can be cleared)', () => {
  const { value } = validateApplication({ company: 'A', role: 'B', deadline: '', remindOn: '' });
  assert.strictEqual(value.deadline, null);
  assert.strictEqual(value.remindOn, null);
});

test('application: link must be http(s)', () => {
  assert.ok(validateApplication({ company: 'A', role: 'B', link: 'ftp://x' }).errors.length > 0);
  assert.strictEqual(validateApplication({ company: 'A', role: 'B', link: 'https://x.com' }).errors.length, 0);
});

test('register: validates name, email, password', () => {
  assert.strictEqual(validateRegister({ name: 'Pushpa', email: 'a@b.co', password: 'secret1' }).errors.length, 0);
  assert.ok(validateRegister({ name: 'P', email: 'bad', password: '123' }).errors.length >= 3);
});

test('login: needs email and password', () => {
  assert.ok(validateLogin({ email: 'a@b.co', password: '' }).errors.length > 0);
});
