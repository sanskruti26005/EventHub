const request = require('supertest');
const app = require('../src/app');
describe('health endpoint', () => {
  test('returns service status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
