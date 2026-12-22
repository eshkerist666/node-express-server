import dotenv from 'dotenv';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Client } from 'pg';

async function initDatabase(): Promise<void> {
    const isTest = process.argv.includes('--test');
    const envFile = isTest ? '.env.test' : '.env';

    const env = dotenv.config({ path: envFile });

    if (env.error) {
        throw env.error;
    }

    const dbName = process.env.DB_NAME;

    if (!dbName) {
        throw new Error('DB_NAME is not defined');
    }

    if (isTest && dbName !== 'roomly_test') {
        throw new Error('DB_NAME must be roomly_test');
    }

    const client = new Client({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT ?? 5432),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: 'postgres'
    });

    await client.connect();

    try {
        const result = await client.query(
            'SELECT 1 FROM pg_database WHERE datname = $1',
            [dbName]
        );

        if (result.rows.length === 0) {
            const safeDbName = `"${dbName.replace(/"/g, '""')}"`;

            await client.query(`CREATE DATABASE ${safeDbName}`);

            console.log(`Database "${dbName}" created`);
        } else {
            console.log(`Database "${dbName}" already exists`);
        }
    } finally {
        await client.end();
    }

    const { default: pool } = await import('../config/database');

    try {
        const schemaPath = resolve(
            process.cwd(),
            'src',
            'config',
            'schema.sql'
        );

        const sql = await readFile(schemaPath, 'utf-8');

        await pool.query(sql);

        console.log(`Database "${dbName}" initialized successfully`);
    } finally {
        await pool.end();
    }
}

initDatabase().catch((error: unknown) => {
    console.error('Database initialization failed:', error);
    process.exitCode = 1;
});