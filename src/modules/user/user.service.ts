import pool from '../../config/database';
import { CreateUserDto, UpdateUserDto, UserResponseDto } from './user.schema';


export class UserService {
    async getAllUsers(): Promise<UserResponseDto[]> {
        const query = `
            SELECT id, username, email, created_at
            FROM users
            ORDER BY id;
        `

        const { rows } = await pool.query<UserResponseDto>(query)
        return rows
    }

    async getUserById(user_id: number): Promise<UserResponseDto | null> {
        const query = `
            SELECT id, username, email, created_at
            FROM users
            WHERE id = $1
            ORDER BY id;
        `

        const { rows } = await pool.query<UserResponseDto>(query, [user_id]);
        return rows[0] ?? null
    }

    async createUser(data: CreateUserDto): Promise<UserResponseDto> {
        const { username, email, password } = data;

        const query = `
            INSERT INTO users (username, email, password_hash)
            VALUES ($1, $2, $3)
            RETURNING id, username, email, created_at
        `
        const values = [username, email, password];
        const { rows } = await pool.query<UserResponseDto>(query, values);
        return rows[0]
    }

    async updateUser(id: number, data: UpdateUserDto): Promise<UserResponseDto | null> {
        const query = `
            UPDATE users
            SET
                username = COALESCE($1, username),
                email = COALESCE($2, email)
            WHERE id = $3
            RETURNING id, username, email, created_at;
        `;
        const values = [
            data.username ?? null,
            data.email ?? null,
            id
        ];
        const { rows } = await pool.query<UserResponseDto>(query, values);
        return rows[0] ?? null
    }


    async deleteUser(user_id: number): Promise<UserResponseDto | null> {
        const query = `
            DELETE FROM users
            WHERE id = $1
            RETURNING id, username, email, created_at
        `
        const { rows } = await pool.query<UserResponseDto>(query, [user_id]);
        return rows[0] ?? null
    }
}