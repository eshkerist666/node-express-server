import { z } from "zod"

export interface RoomResponseDto {
    id: number;
    name: string;
    capacity: number;
    description: string;
    created_at: Date;
}

export const createRoomSchema = z.object({
    name: z.string()
        .trim()
        .min(1, 'Name must contain at least 1 characters')
        .max(120, 'Name must contain at most 120 characters'),

    capacity: z.number()
        .min(1, 'Capacity must be greater than zero'),
    

    description: z.string()
        .trim()
        .min(1, 'Description must contain at least 1 characters')
        .max(500, 'Description must contain at most 500 characters')
        .optional(),


})

export const updateRoomSchema = z.object({
    name: z.string()
        .trim()
        .min(1, 'Name must contain at least 1 characters')
        .max(120, 'Name must contain at most 120 characters')
        .optional(),

    capacity: z.number()
        .min(1, 'Capacity must be greater than zero')
        .optional(),

    description: z.string()
        .trim()
        .min(1, 'Description must contain at least 1 characters')
        .max(500, 'Description must contain at most 500 characters')
        .optional(),

}).refine(
    data => Object.keys(data).length > 0,
    { message: 'At least one field must be provided' }
);

export const roomIdSchema = z.object({
    id: z.coerce.number().int().positive()
});

export interface RoomEquipmentResponseDto{
    room_id: number
    equipment_id: number
}

export const roomEquipmentSchema = z.object({
    equipment_id: z.coerce.number().int().positive()
});

export const roomEquipmentParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
    equipment_id: z.coerce.number().int().positive()
});

export type RoomEquipmentDto = z.infer<typeof roomEquipmentSchema>;
export type CreateRoomDto = z.infer<typeof createRoomSchema>;
export type UpdateRoomDto = z.infer<typeof updateRoomSchema>;
export type RoomIdDto = z.infer<typeof roomIdSchema>;
export type RoomEquipmentParamsDto = z.infer<typeof roomEquipmentParamsSchema>;