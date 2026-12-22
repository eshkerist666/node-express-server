import ErrorMessages from '@/constants/ErrorMessages';
import HttpStatus from '@/constants/HttpStatus';
import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

type RequestPart = 'body' | 'params' | 'query';

interface RequestSchemas {
    body?: ZodType;
    params?: ZodType;
    query?: ZodType;
}

export function validateRequest(schemas: RequestSchemas): RequestHandler {
    return (req, res, next) => {

        const errors: {
            source: RequestPart;
            field: string;
            message: string;
        }[] = [];

        const validated: Record<string, unknown> = {};

        const validatePart = (part: RequestPart, data: unknown) => {
            const schema = schemas[part];

            if (!schema) return;

            const result = schema.safeParse(data);

            if (!result.success) {
                errors.push(
                    ...result.error.issues.map(issue => ({
                        source: part,
                        field: issue.path.join('.'),
                        message: issue.message
                    }))
                );

                return;
            }

            validated[part] = result.data;
        };

        validatePart('body', req.body);
        validatePart('params', req.params);
        validatePart('query', req.query);

        if (errors.length > 0) {
            return res.status(HttpStatus.BAD_REQUEST).json({
                message: ErrorMessages.VALIDATION_FAILED,
                errors
            });
        }

        res.locals.validatedRequest = validated;

        next();
    };
}