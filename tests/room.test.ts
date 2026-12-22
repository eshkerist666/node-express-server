import request from 'supertest';
import app from '../src/app';
import pool from '../src/config/database';
import ErrorMessages from '@/constants/ErrorMessages';

describe('Room API', () => {
    describe('GET /api/rooms', () => {
        let roomId: number

        beforeAll(async () => {
            const { rows } = await pool.query(
                `INSERT INTO rooms (name, capacity, description)
                VALUES ($1, $2, $3)
                RETURNING id`,
                ['testRoom', 5, 'testDescription']
            );

            roomId = rows[0].id
        });
        afterAll(async () => {
            await pool.query(
                'DELETE FROM rooms WHERE name = $1',
                ['testRoom']
            );
        })
        it('should return 200 and an array of rooms', async () => {
            const response = await request(app).get('/api/rooms');

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);

            expect(response.body[0]).toHaveProperty('id');
            expect(response.body[0]).toHaveProperty('name');
            expect(response.body[0]).toHaveProperty('capacity');
            expect(response.body[0]).toHaveProperty('description');
            expect(response.body[0]).toHaveProperty('created_at');
        })

        it('should return 200 and room by id', async () => {
            const response = await request(app).get(`/api/rooms/${roomId ?? 1}`)

            expect(response.status).toBe(200)
            expect(response.body).toHaveProperty('id', roomId ?? 1);
            expect(response.body).toHaveProperty('name');
            expect(response.body).toHaveProperty('capacity');
            expect(response.body).toHaveProperty('description');
            expect(response.body).toHaveProperty('created_at');
        })
        
        it('should return 404 if room does not exist', async () => {
            const response = await request(app).get('/api/rooms/999999');

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.ROOM_NOT_FOUND);
        });

        it('should return 400 if id is invalid', async () => {
            const response = await request(app).get('/api/rooms/abc');

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });

    })

    describe('POST /api/rooms', () => {
        beforeAll(async () => {
            await pool.query(
                'DELETE FROM rooms WHERE name IN ($1)',
                ['testRoom']
            );
        })

        afterEach(async () => {
            await pool.query(
                'DELETE FROM rooms WHERE name IN ($1)',
                ['testRoom']
            );
        })

        it('should return 201 and create a new room', async () => {
            const newRoom = {
                name: 'testRoom',
                capacity: 4,
                description: 'testDescription'
            };

            const response = await request(app)
                .post('/api/rooms')
                .send(newRoom);

            expect(response.status).toBe(201);

            expect(response.body).toHaveProperty('id');
            expect(response.body).toHaveProperty('name', newRoom.name);
            expect(response.body).toHaveProperty('capacity', newRoom.capacity);
            expect(response.body).toHaveProperty('description', newRoom.description);
            expect(response.body).toHaveProperty('created_at');
        })

        
        it('should return 400 if name is invalid', async () => {
            const newRoom = {
                name: '',
                capacity: 4,
                description: 'testDescription'
            };

            const response = await request(app)
                .post('/api/rooms')
                .send(newRoom);

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED);
        });

        it('should return 400 if capacity is invalid', async () => {
            const newRoom = {
                name: 'testRoom',
                capacity: 'abc',
                description: 'testDescription'
            };

            const response = await request(app)
                .post('/api/rooms')
                .send(newRoom);

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED);
        });

        it('should return 400 if description is invalid', async () => {
            const newRoom = {
                name: 'testRoom',
                capacity: 5,
                description: ''
            };

            const response = await request(app)
                .post('/api/rooms')
                .send(newRoom);

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED);
        });
    })

    describe('PATCH /api/rooms/:id', () => {
        let roomId: number

        beforeAll(async () => {
            await pool.query(
                `DELETE FROM rooms
                WHERE name IN ($1, $2)`,
                ['patchRoom', 'patchRoom1']
            );
        });

        beforeEach(async () => {
            const { rows } = await pool.query(
                `INSERT INTO rooms (name, capacity, description)
                VALUES ($1, $2, $3)
                RETURNING id`,
                ['patchRoom', 5, 'patchDescription']
            );

            roomId = rows[0].id;
        });

        afterEach(async () => {
            await pool.query(
                `DELETE FROM rooms
                WHERE name IN ($1, $2)`,
                ['patchRoom', 'patchRoom1']
            );
        });

        it('should return 200 and update name', async () => {
            const response = await request(app)
                .patch(`/api/rooms/${roomId}`)
                .send({
                    name: 'patchRoom1'
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('name', 'patchRoom1');
        });

        it('should return 200 and update capacity', async () => {
            const response = await request(app)
                .patch(`/api/rooms/${roomId}`)
                .send({
                    capacity: 10
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('capacity', 10);
        });

        it('should return 200 and update multiple fields', async () => {
            const response = await request(app)
                .patch(`/api/rooms/${roomId}`)
                .send({
                    name: 'patchRoom1',
                    capacity: 10,
                    description: 'testtesttest'
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('name', 'patchRoom1');
            expect(response.body).toHaveProperty('capacity', 10);
            expect(response.body).toHaveProperty('description', 'testtesttest');
        });

        it('should return 404 if room does not exist', async () => {
            const response = await request(app)
                .patch('/api/rooms/999999')
                .send({
                    name: 'patchRoom1'
                });

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.ROOM_NOT_FOUND);
        });

        it('should return 400 if room id is invalid', async () => {
            const response = await request(app)
                .patch('/api/rooms/invalid')
                .send({
                    name: 'patchRoom1'
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });

        it('should return 400 if name is invalid', async () => {
            const response = await request(app)
                .patch(`/api/rooms/${roomId}`)
                .send({
                    name: ''
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });
    })

    describe('DELETE /api/rooms/:id', () => {
        let roomId: number;

        beforeAll(async () => {
            const { rows } = await pool.query(
                `INSERT INTO rooms (name, capacity, description)
                VALUES ($1, $2, $3)
                RETURNING id`,
                ['deleteRoom', 5, 'deleteDescription']
            );

            roomId = rows[0].id;
        });

        it('should return 200 and delete room', async () => {
            const response = await request(app)
                .delete(`/api/rooms/${roomId}`);

            expect(response.status).toBe(200);

            const { rows } = await pool.query(
                'SELECT * FROM rooms WHERE id = $1',
                [roomId]
            );

            expect(rows).toHaveLength(0);
        })
        it('should return 404 if room does not exist', async () => {
            const response = await request(app)
                .delete('/api/rooms/999999');

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.ROOM_NOT_FOUND);
        });

        it('should return 400 if room id is invalid', async () => {
            const response = await request(app)
                .delete('/api/rooms/invalid');

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });
    })

    afterAll(async () => {
        await pool.end();
    });
})