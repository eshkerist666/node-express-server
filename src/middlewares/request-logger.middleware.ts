import type { RequestHandler } from 'express';
import logger from '../config/log';

export const requestLogger: RequestHandler = (req, res, next) => {
    res.on('finish', () => {
        const address = req.socket.remoteAddress ?? 'unknown';
        const port = req.socket.remotePort ?? 'unknown';

        const ip = address.replace(/^::ffff:/, '');

        const statusCode = res.statusCode;
        const statusMessage = res.statusMessage;

        const level =
            statusCode >= 500 ? 'error' :
            statusCode >= 400 ? 'warn' :
            'info';

        const message =
            `${ip}:${port} - ` +
            `${req.method} ${req.originalUrl} HTTP/${req.httpVersion} ` +
            `${statusCode} ${statusMessage}`;

        logger.log(level, message);
    });

    next();
};