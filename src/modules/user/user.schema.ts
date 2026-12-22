import { z } from "zod"

export interface UserResponseDto {
    id: number;
    username: string;
    email: string;
    created_at: Date;
}

export const createUserSchema = z.object({
    username: z.string()
        .trim()
        .min(3, 'Username must contain at least 3 characters')
        .max(50, 'Username must contain at most 50 characters'),

    email: z.email('Invalid email address')
        .trim()
        .max(255),

    password: z.string()
        .min(8, 'Password must contain at least 8 characters')
        .max(25, 'Password must contain at most 25 characters'),

})

export const updateUserSchema = z.object({
    username: z.string()
        .trim()
        .min(3, 'Username must contain at least 3 characters')
        .max(30, 'Username must contain at most 50 characters')
        .optional(),

    email: z.email()
        .trim()
        .max(255)
        .optional()
}).refine(
    data => Object.keys(data).length > 0,
    { message: 'At least one field must be provided' }
);

export const userIdSchema = z.object({
    id: z.coerce.number().int().positive()
});

export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;
export type UserIdDto = z.infer<typeof userIdSchema>;
