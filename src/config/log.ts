import { createLogger, format, transports } from 'winston';

const logger = createLogger({
    level: 'info',
    silent: process.env.NODE_ENV === 'test',
    
    transports: [
        new transports.Console({
            format: format.combine(
                format.timestamp({
                    format: 'YYYY-MM-DD HH:mm:ss'
                }),

                format.printf(({ timestamp, level, message }) => {
                    return `${level.toUpperCase().padEnd(5)} ${timestamp}  ${message}`;
                })
            )
        }),

        new transports.File({
            dirname: 'logs',
            filename: 'error.log',
            level: 'error',
            format: format.combine(
                format.timestamp(),
                format.json()
            )
        }),

        new transports.File({
            dirname: 'logs',
            filename: 'combined.log',
            format: format.combine(
                format.timestamp(),
                format.json()
            )
        })
    ]
});

export default logger;