const request = require('supertest');
const app = require('../src/app');

describe('API TaskFlow', () => {
  test('GET /api/health renvoie ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('GET /api/projects sans token renvoie 401', async () => {
    const res = await request(app).get('/api/projects');
    expect(res.statusCode).toBe(401);
  });

  test('POST /api/auth/register avec email invalide renvoie 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'pas-un-email', password: '123456' });
    expect(res.statusCode).toBe(400);
  });
});