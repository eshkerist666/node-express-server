import request from 'supertest';
import app from '../src/app';

describe("Security tests", () => {
    it('should return security headers', async () => {
        const response = await request(app)
            .get('/api/health');

        expect(response.headers['x-content-type-options'])
            .toBe('nosniff');

        expect(response.headers['x-frame-options'])
            .toBeDefined();

        expect(response.headers['content-security-policy'])
            .toBeDefined();

        expect(response.headers['x-powered-by'])
            .toBeUndefined();
    });

    it('should allow requests from frontend origin', async () => {
        const response = await request(app)
            .get('/api/health')
            .set('Origin', 'http://localhost:5173');

        expect(response.headers['access-control-allow-origin'])
            .toBe('http://localhost:5173');
    });

    it('should handle CORS preflight request', async () => {
        const response = await request(app)
            .options('/api/users')
            .set('Origin', 'http://localhost:5173')
            .set('Access-Control-Request-Method', 'POST')
            .set('Access-Control-Request-Headers', 'content-type,authorization');

        expect(response.status).toBe(204);

        expect(response.headers['access-control-allow-origin'])
            .toBe('http://localhost:5173');

        expect(response.headers['access-control-allow-methods'])
            .toContain('POST');

        expect(response.headers['access-control-allow-headers'])
            .toContain('Authorization');

        expect(response.headers['access-control-allow-headers'])
            .toContain('Content-Type');
    });
})
