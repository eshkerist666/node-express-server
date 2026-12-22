import dotenv from 'dotenv';

const result = dotenv.config({
    path: '.env.test',
    override: true,
    quiet: true
});

if (result.error) {
    throw result.error;
}

if (process.env.DB_NAME !== 'roomly_test') {
    throw new Error('Tests must use roomly_test database!');
}