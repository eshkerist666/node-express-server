import HttpStatus from '@/constants/HttpStatus';
import pool from '../../config/database';
import { EquipmentResponseDto } from '../equipment/equipment.schema';
import { CreateRoomDto, UpdateRoomDto, RoomResponseDto, RoomEquipmentDto, RoomEquipmentResponseDto } from './room.schema';
import ErrorMessages from '@/constants/ErrorMessages';
import AppError from '@/config/AppError';
import { EquipmentService } from '../equipment/equipment.service';


export class RoomService {
    async getAllRooms(): Promise<RoomResponseDto[]> {
        const query = `
            SELECT * FROM rooms
            ORDER BY id;
        `

        const { rows } = await pool.query<RoomResponseDto>(query)
        return rows
    }

    async getRoomById(room_id: number): Promise<RoomResponseDto | null> {
        const query = `
            SELECT * FROM rooms
            WHERE id = $1
        `

        const { rows } = await pool.query<RoomResponseDto>(query, [room_id]);
        return rows[0] ?? null
    }

    async createRoom(data: CreateRoomDto): Promise<RoomResponseDto> {
        const { name, capacity, description } = data;

        const query = `
            INSERT INTO rooms (name, capacity, description)
            VALUES ($1, $2, $3)
            RETURNING *
        `
        const values = [name, capacity, description];
        const { rows } = await pool.query<RoomResponseDto>(query, values);
        return rows[0]
    }

    async updateRoom(id: number, data: UpdateRoomDto): Promise<RoomResponseDto | null> {
        const query = `
            UPDATE rooms
            SET
                name = COALESCE($1, name),
                capacity = COALESCE($2, capacity),
                description = COALESCE($3, description)
            WHERE id = $4
            RETURNING *;
        `;
        const values = [
            data.name ?? null,
            data.capacity ?? null,
            data.description ?? null,
            id
        ];
        const { rows } = await pool.query<RoomResponseDto>(query, values);
        return rows[0] ?? null
    }


    async deleteRoom(room_id: number): Promise<RoomResponseDto | null> {
        const query = `
            DELETE FROM rooms
            WHERE id = $1
            RETURNING *
        `
        const { rows } = await pool.query<RoomResponseDto>(query, [room_id]);
        return rows[0] ?? null
    }

    async getRoomEquipment(room_id: number): Promise<EquipmentResponseDto[]> {
        const room = await this.getRoomById(room_id);

        if (!room) {
            throw new AppError(
                HttpStatus.NOT_FOUND,
                ErrorMessages.ROOM_NOT_FOUND
            );
        }
        const query = `
            SELECT e.id, e.name FROM room_equipment re
            JOIN equipment e ON e.id = re.equipment_id
            WHERE re.room_id = $1
            ORDER BY e.id
        `
        const { rows } = await pool.query<EquipmentResponseDto>(query, [room_id]);
        return rows
    }
    

    async addRoomEquipment(room_id: number, data: RoomEquipmentDto): Promise<RoomEquipmentResponseDto> {
        const room = await this.getRoomById(room_id)

        if (!room) {
            throw new AppError(
                HttpStatus.NOT_FOUND,
                ErrorMessages.ROOM_NOT_FOUND
            );
        }

        const equipment = await new EquipmentService().getEquipmentById(data.equipment_id)

        if (!equipment) {
            throw new AppError(
                HttpStatus.NOT_FOUND,
                ErrorMessages.EQUIPMENT_NOT_FOUND
            );
        }

        const query = `
            INSERT INTO room_equipment (room_id, equipment_id)
            VALUES ($1, $2)
            RETURNING room_id, equipment_id;
        `;

        const { rows } = await pool.query<RoomEquipmentResponseDto>(query, [room_id, data.equipment_id]);
        return rows[0]
    }

    async removeRoomEquipment(room_id: number, equipment_id: number): Promise<RoomEquipmentResponseDto | null> {
        const room = await this.getRoomById(room_id)
        if (!room) {
            throw new AppError(
                HttpStatus.NOT_FOUND,
                ErrorMessages.ROOM_NOT_FOUND
            );
        }

        const query = `
            DELETE FROM room_equipment
            WHERE room_id = $1 AND equipment_id = $2
            RETURNING room_id, equipment_id;
        `;

        const { rows } = await pool.query(query, [room_id, equipment_id]);
        return rows[0] ?? null
    }
}