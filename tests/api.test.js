// Run with MongoDB running locally: npm test
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Complaint = require('../models/Complaint');

let server, base, cookie;
const email = `test${Date.now()}@campus.local`;

const call = async (method, path, body, ck) => {
  const r = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(ck ? { Cookie: ck } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: r.status, data: await r.json(), cookie: (r.headers.get('set-cookie') || '').split(';')[0] };
};

before(async () => {
  // Tests use their OWN database so real data is never touched
  await mongoose.connect(process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/campus_complaints_test');
  server = app.listen(0);
  base = `http://localhost:${server.address().port}`;
});

after(async () => {
  const u = await User.findOne({ email });
  if (u) await Complaint.deleteMany({ student: u._id });
  await User.deleteMany({ email });
  server.close();
  await mongoose.disconnect();
});

test('TC1 (positive): student registers, logs in and submits a complaint', async () => {
  assert.strictEqual((await call('POST', '/api/auth/register', { name: 'Test', email, password: 'secret1' })).status, 201);
  const login = await call('POST', '/api/auth/login', { email, password: 'secret1' });
  assert.strictEqual(login.status, 200);
  cookie = login.cookie;
  const res = await call('POST', '/api/complaints',
    { title: 'Projector broken', category: 'Classroom', location: 'Room 12', description: 'Projector does not turn on.' }, cookie);
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.data.status, 'Pending');
});

test('TC2 (negative): complaint with missing fields is rejected', async () => {
  const res = await call('POST', '/api/complaints', { title: 'No details' }, cookie);
  assert.strictEqual(res.status, 400);
});

test('TC3 (negative): student cannot access the admin summary', async () => {
  const res = await call('GET', '/api/complaints/summary', null, cookie);
  assert.strictEqual(res.status, 403);
});