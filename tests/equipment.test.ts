import request from 'supertest';
import app from '../src/app';
import pool from '../src/config/database';
import ErrorMessages from '@/constants/ErrorMessages';

describe('Equipment API', () => {
    let equipmentId: number;
    beforeAll(async () => {
        const { rows } = await pool.query(
            `INSERT INTO equipment (name)
            VALUES ($1)
            RETURNING id`,
            ['testequipment']
        );

        equipmentId = rows[0].id;
    });

    afterAll(async () => {
        await pool.query(
            'DELETE FROM equipment WHERE name IN ($1)',
            ['testequipment']
        );
    })

    describe('GET /api/equipment', () => {
        it('should return 200 and array of eqipment', async () => {
            const response = await request(app).get('/api/equipment');

            expect(response.status).toBe(200)
            expect(Array.isArray(response.body)).toBe(true)

            expect(response.body[0]).toHaveProperty('id')
            expect(response.body[0]).toHaveProperty('name')
        })

        it('should return 200 and equipment by id', async () => {
            const response = await request(app).get(`/api/equipment/${equipmentId}`);

            expect(response.status).toBe(200)

            expect(response.body).toHaveProperty('id', equipmentId)
            expect(response.body).toHaveProperty('name')
        })
        
        it('should return 404 if equipment does not exist', async () => {
            const response = await request(app).get('/api/equipment/99999')

            expect(response.status).toBe(404)
            expect(response.body.message).toBe(ErrorMessages.EQUIPMENT_NOT_FOUND)

        })

        it('should return 400 if id is invalid', async () => {
            const response = await request(app).get('/api/equipment/abc')

            expect(response.status).toBe(400)
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)

        })

    })

    describe('POST /api/equipment', () => {
        beforeAll(async () => {
            await pool.query(
                'DELETE FROM equipment WHERE name IN ($1)',
                ['testequipment']
            );
        })
        
        beforeAll(async () => {
            await pool.query(
                `INSERT INTO equipment (name)
                VALUES ($1)`,
                ['existing']
            );
        })

        afterAll(async () => {
            await pool.query(
                'DELETE FROM equipment WHERE name IN ($1, $2)',
                ['testequipment', 'existing']
            );
        })

        it('should return 201 and create a new equipment', async () => {
            const newEquipment = {
                name: 'testequipment'
            };

            const response = await request(app)
                .post('/api/equipment')
                .send(newEquipment);

            expect(response.status).toBe(201);

            expect(response.body).toHaveProperty('id');
            expect(response.body).toHaveProperty('name', newEquipment.name);
        })

        it('should return 400 if name is invalid', async () => {
            const newEquipment = {
                name: 'd'
            };

            const response = await request(app)
                .post('/api/equipment')
                .send(newEquipment);

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });

        it('should return 409 if equipment already exists', async () => {
            const newEquipment = {
                name: 'existing'
            };
    
            const response = await request(app)
                .post('/api/equipment')
                .send(newEquipment);

            expect(response.status).toBe(409);
            expect(response.body.message).toBe(ErrorMessages.EQUIPMENT_ALREADY_EXISTS);
        });
    })

    describe('PATCH /api/equipment/:id', () => {
        let equipmentId: number;

        beforeAll(async () => {
            await pool.query(
                `DELETE FROM equipment
                WHERE name IN ($1, $2)`,
                ['equipment', 'equipment1']
            );
        });

        beforeAll(async () => {
            const { rows } = await pool.query(
                `INSERT INTO equipment (name)
                VALUES ($1)
                RETURNING id`,
                ['equipment']
            );

            equipmentId = rows[0].id
        });

        afterAll(async () => {
            await pool.query(
                `DELETE FROM equipment
                WHERE name IN ($1, $2)`,
                ['equipment', 'equipment1']
            );
        });


        it('should return 200 and update equipment', async () => {
            const response = await request(app)
                .patch(`/api/equipment/${equipmentId}`)
                .send({
                    name: 'equipment1'
                });

            expect(response.status).toBe(200)
            expect(response.body).toHaveProperty('id', equipmentId)
            expect(response.body).toHaveProperty('name', 'equipment1')
        })

        it('should return 404 if equipment does not exist', async () => {
            const response = await request(app)
                .patch('/api/equipment/999999')
                .send({
                    name: 'newname'
                });

            expect(response.status).toBe(404)
            expect(response.body.message).toBe(ErrorMessages.EQUIPMENT_NOT_FOUND)
        });

        it('should return 400 if name is invalid', async () => {
            const newEquipment = {
                name: 'd'
            };

            const response = await request(app)
                .patch(`/api/equipment/${equipmentId}`)
                .send(newEquipment);

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });

        it('should return 400 if equipment id is invalid', async () => {
            const newEquipment = {
                name: 'newnew'
            };

            const response = await request(app)
                .patch(`/api/equipment/invalid`)
                .send(newEquipment);

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });
    })

    describe('DELETE /api/equipment/:id', () => {
        let equipmentId: number;

        beforeAll(async () => {
            const { rows } = await pool.query(
                `INSERT INTO equipment (name)
                VALUES ($1)
                RETURNING id`,
                ['deleteuser']
            );

            equipmentId = rows[0].id;
        });

        it("should return 200 and delete equipment", async () => {
            const response = await request(app)
                .delete(`/api/equipment/${equipmentId}`)

            expect(response.status).toBe(200)
            
            const { rows } = await pool.query(
                'SELECT * FROM equipment WHERE id = $1',
                [equipmentId]
            );

            expect(rows).toHaveLength(0);
        })

        it('should return 404 if equipment does not exist', async () => {
            const response = await request(app)
                .delete('/api/equipment/999999');

            expect(response.status).toBe(404);
            expect(response.body.message).toBe(ErrorMessages.EQUIPMENT_NOT_FOUND);
        });

        it('should return 400 if equipment id is invalid', async () => {
            const response = await request(app)
                .delete('/api/equipment/invalid');

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(ErrorMessages.VALIDATION_FAILED)
        });
    })

    afterAll(async () => {
        await pool.end();
    });
})

