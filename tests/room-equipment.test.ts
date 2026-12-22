import request from 'supertest';
import app from '../src/app';
import pool from '../src/config/database';
import ErrorMessages from '@/constants/ErrorMessages';

describe('Room equipment', () => {
    let roomId: number;
    let emptyRoomId: number;

    let equipmentId: number;
    let secondEquipmentId: number;

    let missingRoomId: number;
    let missingEquipmentId: number;

    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    beforeAll(async () => {

        const room = await pool.query<{ id: number }>(
            `INSERT INTO rooms (name, capacity, description)
             VALUES ($1, $2, $3)
             RETURNING id`,
            [`test-room-${suffix}`, 10, 'Test room']
        );

        roomId = room.rows[0].id;

        const emptyRoom = await pool.query<{ id: number }>(
            `INSERT INTO rooms (name, capacity, description)
             VALUES ($1, $2, $3)
             RETURNING id`,
            [`test-empty-room-${suffix}`, 5, 'Empty test room']
        );

        emptyRoomId = emptyRoom.rows[0].id;

        const equipment = await pool.query<{ id: number }>(
            `INSERT INTO equipment (name)
             VALUES ($1)
             RETURNING id`,
            [`test-equipment-${suffix}`]
        );

        equipmentId = equipment.rows[0].id;

        const secondEquipment = await pool.query<{ id: number }>(
            `INSERT INTO equipment (name)
             VALUES ($1)
             RETURNING id`,
            [`test-equipment-2-${suffix}`]
        );

        secondEquipmentId = secondEquipment.rows[0].id;
        const missingRoom = await pool.query<{ id: number }>(
            `SELECT (COALESCE(MAX(id), 0) + 1)::int AS id FROM rooms`
        );

        missingRoomId = missingRoom.rows[0].id;

        const missingEquipment = await pool.query<{ id: number }>(
            `SELECT (COALESCE(MAX(id), 0) + 1)::int AS id FROM equipment`
        );

        missingEquipmentId = missingEquipment.rows[0].id;
    });

    afterEach(async () => {
        await pool.query(
            `DELETE FROM room_equipment
             WHERE room_id = ANY($1::int[])`,
            [[roomId, emptyRoomId]]
        );
    });
    afterAll(async () => {
        await pool.query(
            `DELETE FROM rooms WHERE id = ANY($1::int[])`,
            [[roomId, emptyRoomId]]
        );

        await pool.query(
            `DELETE FROM equipment WHERE id = ANY($1::int[])`,
            [[equipmentId, secondEquipmentId]]
        );
    });

    describe('GET /api/rooms/:id/equipment', () => {
        it('should return room equipment', async () => {
            await pool.query(
                `INSERT INTO room_equipment (room_id, equipment_id)
                 VALUES ($1, $2)`,
                [roomId, equipmentId]
            );

            const response = await request(app)
                .get(`/api/rooms/${roomId}/equipment`);

            expect(response.status).toBe(200);
            expect(response.body).toEqual([
                {
                    id: equipmentId,
                    name: `test-equipment-${suffix}`
                }
            ]);
        });

        it('should return an empty array if room has no equipment', async () => {
            const response = await request(app)
                .get(`/api/rooms/${emptyRoomId}/equipment`);

            expect(response.status).toBe(200);
            expect(response.body).toEqual([]);
        });

        it('should return 404 if room does not exist', async () => {
            const response = await request(app)
                .get(`/api/rooms/${missingRoomId}/equipment`);

            expect(response.status).toBe(404);
        });

        it('should return 400 if room ID is invalid', async () => {
            const response = await request(app)
                .get('/api/rooms/invalid/equipment');

            expect(response.status).toBe(400);
        });
    });

    describe('POST /api/rooms/:id/equipment', () => {
        it('should add equipment to room', async () => {
            const response = await request(app)
                .post(`/api/rooms/${roomId}/equipment`)
                .send({
                    equipment_id: equipmentId
                });

            expect(response.status).toBe(201);
            expect(response.body).toEqual({
                room_id: roomId,
                equipment_id: equipmentId
            });
        });

        it('should return 404 if room does not exist', async () => {
            const response = await request(app)
                .post(`/api/rooms/${missingRoomId}/equipment`)
                .send({
                    equipment_id: equipmentId
                });

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.ROOM_NOT_FOUND);
        });

        it('should return 404 if equipment does not exist', async () => {
            const response = await request(app)
                .post(`/api/rooms/${roomId}/equipment`)
                .send({
                    equipment_id: missingEquipmentId
                });

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.EQUIPMENT_NOT_FOUND);
        });

        it('should return 409 if equipment is already assigned to room', async () => {
            await pool.query(
                `INSERT INTO room_equipment (room_id, equipment_id)
                 VALUES ($1, $2)`,
                [roomId, equipmentId]
            );

            const response = await request(app)
                .post(`/api/rooms/${roomId}/equipment`)
                .send({
                    equipment_id: equipmentId
                });

            expect(response.status).toBe(409);
            expect(response.body.message).toBe(ErrorMessages.ROOM_EQUIPMENT_ALREADY_EXISTS);
        });

        it('should return 400 if equipment ID is invalid', async () => {
            const response = await request(app)
                .post(`/api/rooms/${roomId}/equipment`)
                .send({
                    equipment_id: -1
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED);
        });
    });

    describe('DELETE /api/rooms/:id/equipment/:equipment_id', () => {
        it('should remove equipment from room', async () => {
            await pool.query(
                `INSERT INTO room_equipment (room_id, equipment_id)
                 VALUES ($1, $2)`,
                [roomId, equipmentId]
            );

            const response = await request(app)
                .delete(`/api/rooms/${roomId}/equipment/${equipmentId}`);

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                room_id: roomId,
                equipment_id: equipmentId
            });
        });

        it('should return 404 if equipment is not assigned to room', async () => {
            const response = await request(app)
                .delete(`/api/rooms/${roomId}/equipment/${equipmentId}`);

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.ROOM_EQUIPMENT_NOT_FOUND);
        });

        it('should return 404 if room does not exist', async () => {
            const response = await request(app)
                .delete(`/api/rooms/${missingRoomId}/equipment/${equipmentId}`);

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.ROOM_NOT_FOUND);
        });

        it('should return 400 if parameters are invalid', async () => {
            const response = await request(app)
                .delete(`/api/rooms/invalid/equipment/${equipmentId}`);

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED);
        });
    });

    afterAll(async () => {
        await pool.end();
    });
    
});