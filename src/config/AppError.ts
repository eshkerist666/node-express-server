import type { HttpStatusCode } from "@/constants/HttpStatus";

class AppError extends Error {
    statusCode: HttpStatusCode;

    constructor(statusCode: HttpStatusCode, message: string) {
        super(message);

        this.name = 'AppError';
        this.statusCode = statusCode;
    }
}

export default AppError;