import type { ErrorRequestHandler } from 'express';
import logger from '../config/log';
import AppError from '@/config/AppError';
import HttpStatus from '@/constants/HttpStatus';
import ErrorMessages from '@/constants/ErrorMessages';

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
    logger.error('Request error', {
        message: err.message,
        stack: err.stack,
        method: req.method,
        url: req.originalUrl
    });

    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            message: err.message
        });
        return;
    }

    if (err instanceof Error && 'code' in err && 'constraint' in err) {
        // Confict
        if (err.code === '23505') {
            if (err.constraint === 'users_username_key') {
                res.status(HttpStatus.CONFLICT).json({
                    message: ErrorMessages.USERNAME_ALREADY_EXISTS
                });
                return;
            }

            if (err.constraint === 'users_email_key') {
                res.status(HttpStatus.CONFLICT).json({
                    message: ErrorMessages.EMAIL_ALREADY_EXISTS
                });
                return;
            }

            if (err.constraint === 'equipment_name_key') {
                res.status(HttpStatus.CONFLICT).json({
                    message: ErrorMessages.EQUIPMENT_ALREADY_EXISTS
                });
                return;
            }

            if (err.constraint === 'room_equipment_pkey') {
                res.status(HttpStatus.CONFLICT).json({
                    message: ErrorMessages.ROOM_EQUIPMENT_ALREADY_EXISTS
                });
                return;
            }
        }
    }

    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        message: ErrorMessages.INTERNAL_SERVER_ERROR
    });
};

export default errorHandler;