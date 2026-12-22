import pool from '../src/config/database';

describe('Database connection', () => {

    it('should use the test database', async () => {
        const { rows } = await pool.query(
            'SELECT current_database() AS database'
        );

        expect(rows[0]?.database).toBe('roomly_test');
    });

    afterAll(async () => {
        await pool.end();
    });
});