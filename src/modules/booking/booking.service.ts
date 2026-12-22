import AppError from '@/config/AppError';
import pool from '../../config/database';
import { CreateBookingDto, UpdateBookingDto, BookingResponseDto } from './booking.schema';
import HttpStatus from '@/constants/HttpStatus';
import ErrorMessages from '@/constants/ErrorMessages';


export class BookingService {
    private async checkBookingConflict(
        room_id: number,
        start_time: Date,
        end_time: Date,
        exclude_id?: number
    ): Promise<void> {
        const query = `
            SELECT id
            FROM bookings
            WHERE room_id = $1
                AND status <> 'cancelled'
                AND start_time < $3
                AND end_time > $2
                ${exclude_id !== undefined ? 'AND id <> $4' : ''}
            LIMIT 1;
        `;

        const values = exclude_id !== undefined
            ? [room_id, start_time, end_time, exclude_id]
            : [room_id, start_time, end_time];

        const { rows } = await pool.query(query, values);

        if (rows.length > 0) {
            throw new AppError(
                HttpStatus.CONFLICT,
                ErrorMessages.BOOKING_TIME_CONFLICT
            );
        }
    }

    async getAllBookings(): Promise<BookingResponseDto[]> {
        const query = `
            SELECT id, user_id, room_id, start_time, end_time, status
            FROM bookings
            ORDER BY id;
        `

        const { rows } = await pool.query<BookingResponseDto>(query)
        return rows
    }

    async getBookingById(booking_id: number): Promise<BookingResponseDto | null> {
        const query = `
            SELECT id, user_id, room_id, start_time, end_time, status
            FROM bookings
            WHERE id = $1
            ORDER BY id;
        `

        const { rows } = await pool.query<BookingResponseDto>(query, [booking_id]);
        return rows[0] ?? null
    }

    async createBooking(data: CreateBookingDto): Promise<BookingResponseDto> {
        const user = await pool.query(
            'SELECT id FROM users WHERE id = $1',
            [data.user_id]
        );
        if (user.rows.length === 0) {
            throw new AppError(
                HttpStatus.NOT_FOUND,
                ErrorMessages.USER_NOT_FOUND
            );
        }

        const room = await pool.query(
            'SELECT id FROM rooms WHERE id = $1',
            [data.room_id]
        );
        if (room.rows.length === 0) {
            throw new AppError(
                HttpStatus.NOT_FOUND,
                ErrorMessages.ROOM_NOT_FOUND
            );
        }

        await this.checkBookingConflict(
            data.room_id,
            data.start_time,
            data.end_time
        );


        const query = `
            INSERT INTO bookings (
                user_id,
                room_id,
                start_time,
                end_time,
                status
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id, user_id, room_id, start_time, end_time, status;
        `;

        const values = [data.user_id, data.room_id, data.start_time, data.end_time, 'pending'];

        const { rows } = await pool.query<BookingResponseDto>(query, values);
        return rows[0];
    }

    async updateBooking(id: number, data: UpdateBookingDto): Promise<BookingResponseDto | null> {
        const booking = await this.getBookingById(id);

        if (!booking){
            throw new AppError(
                HttpStatus.NOT_FOUND,
                ErrorMessages.BOOKING_NOT_FOUND
            );
        }

        const roomId = data.room_id ?? booking.room_id;
        const startTime = data.start_time ?? booking.start_time;
        const endTime = data.end_time ?? booking.end_time;
        const status = data.status ?? booking.status;

        if (endTime <= startTime) {
            throw new AppError(
                HttpStatus.BAD_REQUEST,
                ErrorMessages.INVALID_TIME
            );
        }
        if (data.room_id !== undefined) {
            const room = await pool.query(
                'SELECT id FROM rooms WHERE id = $1',
                [roomId]
            );

            if (room.rows.length === 0) {
                throw new AppError(
                    HttpStatus.NOT_FOUND,
                    ErrorMessages.ROOM_NOT_FOUND
                );
            }
        }

        if (status !== 'cancelled') {
            await this.checkBookingConflict(
                roomId,
                startTime,
                endTime,
                id
            );
        }

        const query = `
            UPDATE bookings
            SET room_id = $1,
                start_time = $2,
                end_time = $3,
                status = $4
            WHERE id = $5
            RETURNING id, user_id, room_id, start_time, end_time, status;
        `;

        const values = [
            roomId,
            startTime,
            endTime,
            status,
            id
        ];
        const { rows } = await pool.query<BookingResponseDto>(query, values);

        return rows[0];
    }


    async deleteBooking(booking_id: number): Promise<BookingResponseDto | null> {
        const query = `
            DELETE FROM bookings
            WHERE id = $1
            RETURNING id, user_id, room_id, start_time, end_time, status;
        `;

        const { rows } = await pool.query<BookingResponseDto>(query, [booking_id]);

        return rows[0] ?? null
    }
}