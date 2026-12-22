import ErrorMessages from "@/constants/ErrorMessages";
import { z } from "zod"

const bookingStatuses = ['pending', 'confirmed', 'cancelled'] as const;
type BookingStatus = typeof bookingStatuses[number];

export interface BookingResponseDto {
    id: number;
    user_id: number;
    room_id: number;
    start_time: Date;
    end_time: Date;
    status: BookingStatus;
    created_at: Date;
}

export const createBookingSchema = z.object({
    user_id: z.coerce.number().int().positive(),
    room_id: z.coerce.number().int().positive(),
    start_time: z.coerce.date(),
    end_time: z.coerce.date(),

}).refine(
    (data) => data.end_time > data.start_time,
    {
        message: ErrorMessages.INVALID_TIME,
        path: ['end_time']
    }
);

export const updateBookingSchema = z.object({
    room_id: z.coerce.number().int().positive().optional(),
    start_time: z.coerce.date().optional(),
    end_time: z.coerce.date().optional(),
    status: z.enum(bookingStatuses).optional()
}).refine(
    (data) => Object.keys(data).length > 0,
    {
        message: 'At least one field must be provided'
    }
);

export const bookingIdSchema = z.object({
    id: z.coerce.number().int().positive()
});

export type CreateBookingDto = z.infer<typeof createBookingSchema>;
export type UpdateBookingDto = z.infer<typeof updateBookingSchema>;
export type BookingIdDto = z.infer<typeof bookingIdSchema>;
