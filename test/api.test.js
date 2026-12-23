import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const { createApp } = await import('../src/app.js');
const app = createApp();

test('root and docs respond', async () => {
  assert.equal((await request(app).get('/')).status, 200);
  assert.equal((await request(app).get('/api-docs/')).status, 200);
});

test('register validation rejects bad data before touching the database', async () => {
  const bad = [
    { name: 'a', email: 'x@y.com', password: 'password1' },
    { name: 'Ann', email: 'not-an-email', password: 'password1' },
    { name: 'Ann', email: 'x@y.com', password: 'short' },
    { name: 'Ann', email: 'x@y.com', password: 'has space1' },
    { name: 'Ann', email: 'x@y.com', password: 'p'.repeat(65) },
  ];
  for (const body of bad) {
    const res = await request(app).post('/api/auth/register').send(body);
    assert.equal(res.status, 400, JSON.stringify(body));
  }
});

test('login validation', async () => {
  assert.equal((await request(app).post('/api/auth/login').send({ email: 'x@y.com' })).status, 400);
});

test('protected routes need a token', async () => {
  for (const path of ['/api/users/current', '/api/boards', '/api/boards/abc']) {
    assert.equal((await request(app).get(path)).status, 401, path);
  }
  assert.equal((await request(app).get('/api/boards').set('Authorization', 'Bearer nope')).status, 401);
});

test('unknown route is 404 json', async () => {
  const res = await request(app).get('/api/nothing');
  assert.equal(res.status, 404);
  assert.equal(res.body.message, 'Route not found');
});
