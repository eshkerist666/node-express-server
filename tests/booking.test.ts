import request from 'supertest';
import app from '../src/app';
import pool from '../src/config/database';
import ErrorMessages from '@/constants/ErrorMessages';

describe('Bookings API', () => {
    let userId: number;
    let roomId: number;
    let bookingId: number;

    const startTime = '2027-01-10T10:00:00+02:00';
    const endTime = '2027-01-10T12:00:00+02:00';

    beforeAll(async () => {
        const user = await pool.query(
            `INSERT INTO users (username, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id`,
            [
                `booking_test_${Date.now()}`,
                `booking_test_${Date.now()}@example.com`,
                'test_password_hash'
            ]
        );

        userId = user.rows[0].id;

        const room = await pool.query(
            `INSERT INTO rooms (name, capacity, description)
             VALUES ($1, $2, $3)
             RETURNING id`,
            [
                `Booking test room ${Date.now()}`,
                10,
                'Test room'
            ]
        );

        roomId = room.rows[0].id;
    });
    beforeEach(async () => {
        await pool.query(
            'DELETE FROM bookings WHERE room_id = $1',
            [roomId]
        );
    });

    afterAll(async () => {
        await pool.query(
            'DELETE FROM bookings WHERE room_id = $1',
            [roomId]
        );

        await pool.query('DELETE FROM rooms WHERE id = $1', [roomId]);
        await pool.query('DELETE FROM users WHERE id = $1', [userId]);
    });

    describe('GET /api/bookings', () => {
        it('should return 200 and an array of bookings', async () => {
            const response = await request(app)
                .get('/api/bookings');

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });

    });
    describe('GET /api/bookings/:id', () => {
        beforeEach(async () => {
            const response = await request(app)
                .post('/api/bookings')
                .send({
                    user_id: userId,
                    room_id: roomId,
                    start_time: startTime,
                    end_time: endTime
                });

            bookingId = response.body.id;
        });

        it('should return 200 and booking by id', async () => {
            const response = await request(app)
                .get(`/api/bookings/${bookingId}`);

            expect(response.status).toBe(200);
            expect(response.body).toMatchObject({
                id: bookingId,
                user_id: userId,
                room_id: roomId,
                status: 'pending'
            });
        });

        it('should return 404 when booking does not exist', async () => {
            const response = await request(app)
                .get('/api/bookings/99999999');

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.BOOKING_NOT_FOUND)
        });

        it('should return 400 when id is invalid', async () => {
            const response = await request(app)
                .get('/api/bookings/invalid');

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });
    });

    describe('POST /api/bookings', () => {
        const bookingData = () => ({
            user_id: userId,
            room_id: roomId,
            start_time: startTime,
            end_time: endTime
        });

        it('should return 201 and create a booking', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .send(bookingData());

            expect(response.status).toBe(201);
            expect(response.body).toMatchObject({
                user_id: userId,
                room_id: roomId,
                status: 'pending'
            });

            expect(response.body.id).toEqual(expect.any(Number));
        });

        it('should return 400 when required fields are missing', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .send({
                    user_id: userId
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });

        it('should return 400 when dates are invalid', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .send({
                    ...bookingData(),
                    start_time: 'invalid-date'
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });

        it('should return 400 when end_time is earlier than start_time', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .send({
                    ...bookingData(),
                    start_time: endTime,
                    end_time: startTime
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });

        it('should return 404 when user does not exist', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .send({
                    ...bookingData(),
                    user_id: 99999999
                });

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.USER_NOT_FOUND)
        });

        it('should return 404 when room does not exist', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .send({
                    ...bookingData(),
                    room_id: 99999999
                });

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.ROOM_NOT_FOUND)
        });

        it('should return 409 when booking time conflicts', async () => {
            await request(app)
                .post('/api/bookings')
                .send(bookingData());

            const response = await request(app)
                .post('/api/bookings')
                .send({
                    ...bookingData(),
                    start_time: '2027-01-10T11:00:00+02:00',
                    end_time: '2027-01-10T13:00:00+02:00'
                });

            expect(response.status).toBe(409);
            expect(response.body.message).toBe(ErrorMessages.BOOKING_TIME_CONFLICT)
        });
    });

    // UPDATE
    describe('PATCH /api/bookings/:id', () => {
        beforeEach(async () => {
            const response = await request(app)
                .post('/api/bookings')
                .send({
                    user_id: userId,
                    room_id: roomId,
                    start_time: startTime,
                    end_time: endTime
                });

            bookingId = response.body.id;
        });

        it('should return 200 and update booking status', async () => {
            const response = await request(app)
                .patch(`/api/bookings/${bookingId}`)
                .send({
                    status: 'confirmed'
                });

            expect(response.status).toBe(200);
            expect(response.body.status).toBe('confirmed');
        });

        it('should return 200 and update booking time', async () => {
            const response = await request(app)
                .patch(`/api/bookings/${bookingId}`)
                .send({
                    start_time: '2027-01-10T13:00:00+02:00',
                    end_time: '2027-01-10T15:00:00+02:00'
                });

            expect(response.status).toBe(200);
            expect(new Date(response.body.start_time).toISOString())
                .toBe(new Date('2027-01-10T13:00:00+02:00').toISOString());
        });

        it('should return 400 when update body is empty', async () => {
            const response = await request(app)
                .patch(`/api/bookings/${bookingId}`)
                .send({});

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });

        it('should return 400 when status is invalid', async () => {
            const response = await request(app)
                .patch(`/api/bookings/${bookingId}`)
                .send({
                    status: 'unknown'
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });

        it('should return 404 when booking does not exist', async () => {
            const response = await request(app)
                .patch('/api/bookings/99999999')
                .send({
                    status: 'confirmed'
                });

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.BOOKING_NOT_FOUND)
        });

        it('should return 409 when updated time conflicts with another booking', async () => {
            await request(app)
                .post('/api/bookings')
                .send({
                    user_id: userId,
                    room_id: roomId,
                    start_time: '2027-01-10T13:00:00+02:00',
                    end_time: '2027-01-10T15:00:00+02:00'
                });

            const response = await request(app)
                .patch(`/api/bookings/${bookingId}`)
                .send({
                    start_time: '2027-01-10T14:00:00+02:00',
                    end_time: '2027-01-10T16:00:00+02:00'
                });

            expect(response.status).toBe(409);
            expect(response.body.message).toBe(ErrorMessages.BOOKING_TIME_CONFLICT)
        });

        it('should allow booking time after cancelling another booking', async () => {
            await request(app)
                .patch(`/api/bookings/${bookingId}`)
                .send({
                    status: 'cancelled'
                });

            const response = await request(app)
                .post('/api/bookings')
                .send({
                    user_id: userId,
                    room_id: roomId,
                    start_time: startTime,
                    end_time: endTime
                });

            expect(response.status).toBe(201);
        });
    });

    describe('DELETE /api/bookings/:id', () => {
        beforeEach(async () => {
            const response = await request(app)
                .post('/api/bookings')
                .send({
                    user_id: userId,
                    room_id: roomId,
                    start_time: startTime,
                    end_time: endTime
                });

            bookingId = response.body.id;
        });

        it('should return 200 and delete booking', async () => {
            const response = await request(app)
                .delete(`/api/bookings/${bookingId}`);

            expect(response.status).toBe(200);
            expect(response.body.id).toBe(bookingId);
        });

        it('should return 404 when booking does not exist', async () => {
            const response = await request(app)
                .delete('/api/bookings/99999999');

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.BOOKING_NOT_FOUND)
        });

        it('should return 400 when id is invalid', async () => {
            const response = await request(app)
                .delete('/api/bookings/invalid');

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });
    });

    afterAll(async () => {
        await pool.end();
    });

});
