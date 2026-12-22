module.exports = {
    testEnvironment: 'node',

    testMatch: [
        '**/tests/**/*.test.ts'
    ],

    setupFiles: [
        '<rootDir>/tests/setup-env.ts'
    ],

    transform: {
        '^.+\\.tsx?$': [
            '@swc/jest',
            {
                jsc: {
                    parser: {
                        syntax: 'typescript'
                    },
                    target: 'es2022'
                },
                module: {
                    type: 'commonjs'
                }
            }
        ]
    },

    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1'
    },

    clearMocks: true
};