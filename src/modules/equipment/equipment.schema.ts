import { z } from "zod"

export interface EquipmentResponseDto {
    id: number;
    name: string;
}

export const createEquipmentSchema = z.object({
    name: z.string()
        .trim()
        .min(2, 'Name must contain at least 2 characters')
        .max(100, 'Username must contain at most 100 characters'),

})

export const updateEquipmentSchema = createEquipmentSchema

export const EquipmentIdSchema = z.object({
    id: z.coerce.number().int().positive()
});

export type CreateEquipmentDto = z.infer<typeof createEquipmentSchema>;
export type UpdateEquipmentDto = z.infer<typeof updateEquipmentSchema>;
export type EquipmentIdDto = z.infer<typeof EquipmentIdSchema>;
