import pool from '../../config/database';
import { CreateEquipmentDto, UpdateEquipmentDto, EquipmentResponseDto } from './equipment.schema';

export class EquipmentService {
    async getAllEquipment(): Promise<EquipmentResponseDto[]> {
        const query = `
            SELECT id, name
            FROM equipment
            ORDER BY id;
        `

        const { rows } = await pool.query<EquipmentResponseDto>(query)
        return rows
    }

    async getEquipmentById(id: number): Promise<EquipmentResponseDto | null>  {
        const query = `
            SELECT id, name
            FROM equipment
            WHERE id = $1
            ORDER BY id;
        `

        const { rows } = await pool.query<EquipmentResponseDto>(query, [id])
        return rows[0] ?? null
    }

    async createEquipment(data: CreateEquipmentDto): Promise<EquipmentResponseDto> {
        const query = `
            INSERT INTO equipment (name)
            VALUES ($1)
            RETURNING id, name
        `

        const { rows } = await pool.query<EquipmentResponseDto>(query, [data.name]);
        return rows[0]
    }

    async updateEquipment(id: number, data: UpdateEquipmentDto): Promise<EquipmentResponseDto | null> {
        const query = `
            UPDATE equipment
            SET 
                name = $1
            WHERE id = $2
            RETURNING id, name
        `

        const values = [data.name, id]
        const { rows } = await pool.query<EquipmentResponseDto>(query, values);
        return rows[0] ?? null
    }

    async deleteEquipment(id: number): Promise<EquipmentResponseDto | null>  {
        const query = `
            DELETE FROM equipment
            WHERE id = $1
            RETURNING id, name
        `

        const { rows } = await pool.query<EquipmentResponseDto>(query, [id])
        return rows[0] ?? null
    }
}