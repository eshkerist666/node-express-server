import request from 'supertest';
import app from '../src/app';
import pool from '../src/config/database';
import ErrorMessages from '@/constants/ErrorMessages';

describe('User API', () => {
    describe('GET /api/users', () => {
        let userId: number;

        beforeAll(async () => {
            const { rows } = await pool.query(
                `INSERT INTO users (username, email, password_hash)
                VALUES ($1, $2, $3)
                RETURNING id`,
                ['testuser', 'testuser123@example.com', 'hashedpassword']
            );
            userId = rows[0].id;
        });

        afterAll(async () => {
            await pool.query(
                'DELETE FROM users WHERE username = $1',
                ['testuser']
            );
        });

        it('should return 200 and an array of users', async () => {
            const response = await request(app).get('/api/users');

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);

            expect(response.body[0]).toHaveProperty('id');
            expect(response.body[0]).toHaveProperty('username');
            expect(response.body[0]).toHaveProperty('email');
            expect(response.body[0]).toHaveProperty('created_at');
        })

        it('should return 200 and user by id', async () => {
            const response = await request(app).get(`/api/users/${userId}`)

            expect(response.status).toBe(200)
            expect(response.body).toHaveProperty('id', userId);
            expect(response.body).toHaveProperty('username');
            expect(response.body).toHaveProperty('email');
        })
        
        it('should return 404 if user does not exist', async () => {
            const response = await request(app).get('/api/users/999999');

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.USER_NOT_FOUND);
        });

        it('should return 400 if id is invalid', async () => {
            const response = await request(app).get('/api/users/abc');

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });

    })

    describe('POST /api/users', () => {
        beforeAll(async () => {
            await pool.query(
                'DELETE FROM users WHERE username IN ($1, $2)',
                ['testuser', 'testuser1']
            );
        })

        afterEach(async () => {
            await pool.query(
                'DELETE FROM users WHERE username IN ($1, $2)',
                ['testuser', 'testuser1']
            );
        })

        it('should return 201 and create a new user', async () => {
            const newUser = {
                username: 'testuser',
                email: 'test@example.com',
                password: 'Password123!'
            };

            const response = await request(app)
                .post('/api/users')
                .send(newUser);

            expect(response.status).toBe(201);

            expect(response.body).toHaveProperty('id');
            expect(response.body).toHaveProperty('username', newUser.username);
            expect(response.body).toHaveProperty('email', newUser.email);
            expect(response.body).toHaveProperty('created_at');

            expect(response.body).not.toHaveProperty('password');
            expect(response.body).not.toHaveProperty('password_hash');
        })

        
        it('should return 400 if email is invalid', async () => {
            const newUser = {
                username: 'testuser',
                email: 'invalid-email',
                password: 'Password123!'
            };

            const response = await request(app)
                .post('/api/users')
                .send(newUser);

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED);
        });

        describe('Duplicate users', () => {
            beforeEach(async () => {
                await pool.query(
                    `INSERT INTO users (username, email, password_hash)
                    VALUES ($1, $2, $3)`,
                    ['testuser', 'existing@example.com', 'hashedpassword']
                );
            });

            it('should return 409 if username already exists', async () => {
                const newUser = {
                    username: 'testuser',
                    email: 'testuser@gmail.com',
                    password: 'Password123!'
                };
    
                const response = await request(app)
                    .post('/api/users')
                    .send(newUser);
    
                expect(response.status).toBe(409);
                expect(response.body.message).toBe(ErrorMessages.USERNAME_ALREADY_EXISTS);
            });

            it('should return 409 if email already exists', async () => {
                const newUser = {
                    username: 'testuser1',
                    email: 'existing@example.com',
                    password: 'Password123!'
                };
    
                const response = await request(app)
                    .post('/api/users')
                    .send(newUser);
    
                expect(response.status).toBe(409);
                expect(response.body.message).toBe(ErrorMessages.EMAIL_ALREADY_EXISTS);
            });

        })
    })

    describe('PATCH /api/users/:id', () => {
        let userId: number

        beforeAll(async () => {
            await pool.query(
                `DELETE FROM users
                WHERE username IN ($1, $2)`,
                ['patchuser', 'patchuser1']
            );
        });

        beforeEach(async () => {
            const { rows } = await pool.query(
                `INSERT INTO users (username, email, password_hash)
                VALUES ($1, $2, $3)
                RETURNING id`,
                ['patchuser', 'patch@example.com', 'hashedpassword']
            );

            userId = rows[0].id;
        });

        afterEach(async () => {
            await pool.query(
                `DELETE FROM users
                WHERE username IN ($1, $2)`,
                ['patchuser', 'patchuser1']
            );
        });

        it('should return 200 and update username', async () => {
            const response = await request(app)
                .patch(`/api/users/${userId}`)
                .send({
                    username: 'patchuser1'
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('username', 'patchuser1');
        });

        it('should return 200 and update email', async () => {
            const response = await request(app)
                .patch(`/api/users/${userId}`)
                .send({
                    email: 'newemail@example.com'
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty(
                'email',
                'newemail@example.com'
            );
        });

        it('should return 200 and update multiple fields', async () => {
            const response = await request(app)
                .patch(`/api/users/${userId}`)
                .send({
                    username: 'patchuser1',
                    email: 'newemail@example.com'
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('username', 'patchuser1');
            expect(response.body).toHaveProperty('email', 'newemail@example.com');
        });

        it('should return 404 if user does not exist', async () => {
            const response = await request(app)
                .patch('/api/users/999999')
                .send({
                    username: 'newusername'
                });

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.USER_NOT_FOUND);
        });

        it('should return 400 if user id is invalid', async () => {
            const response = await request(app)
                .patch('/api/users/invalid')
                .send({
                    username: 'newusername'
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });

        it('should return 400 if email is invalid', async () => {
            const response = await request(app)
                .patch(`/api/users/${userId}`)
                .send({
                    email: 'invalid-email'
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });
    })

    describe('DELETE /api/users/:id', () => {
        let userId: number;

        beforeAll(async () => {
            const { rows } = await pool.query(
                `INSERT INTO users (username, email, password_hash)
                VALUES ($1, $2, $3)
                RETURNING id`,
                ['deleteuser', 'delete@example.com', 'hashedpassword']
            );

            userId = rows[0].id;
        });

        it('should return 200 and delete user', async () => {
            const response = await request(app)
                .delete(`/api/users/${userId}`);

            expect(response.status).toBe(200);

            const { rows } = await pool.query(
                'SELECT * FROM users WHERE id = $1',
                [userId]
            );

            expect(rows).toHaveLength(0);
        })
        it('should return 404 if user does not exist', async () => {
            const response = await request(app)
                .delete('/api/users/999999');

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.USER_NOT_FOUND);
        });

        it('should return 400 if user id is invalid', async () => {
            const response = await request(app)
                .delete('/api/users/invalid');

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });
    })

    afterAll(async () => {
        await pool.end();
    });
})