const ErrorMessages = {
    // 400
    BAD_REQUEST: 'Bad request',
    VALIDATION_FAILED: 'Validation failed',
    INVALID_TIME: 'End time must be later than start time',

    // 401
    UNAUTHORIZED: 'Unauthorized',
    INVALID_CREDENTIALS: 'Invalid credentials',

    // 403
    FORBIDDEN: 'Forbidden',

    // 404
    NOT_FOUND: 'Resource not found',
    USER_NOT_FOUND: 'User not found',
    EQUIPMENT_NOT_FOUND: 'Equipment not found',
    ROOM_NOT_FOUND: 'Room not found',
    BOOKING_NOT_FOUND: 'Booking not found',
    ROOM_EQUIPMENT_NOT_FOUND: 'Equipment with this id is not assigned to this room',
    // 405
    METHOD_NOT_ALLOWED: 'Method not allowed',

    // 409
    CONFLICT: 'Conflict',
    USERNAME_ALREADY_EXISTS: 'Username already exists',
    EMAIL_ALREADY_EXISTS: 'Email already exists',
    EQUIPMENT_ALREADY_EXISTS: 'Equipment already exists',
    BOOKING_TIME_CONFLICT: 'Room is already booked for this time',
    ROOM_EQUIPMENT_ALREADY_EXISTS: 'Equipment is already assigned to this room',

    // 422
    UNPROCESSABLE_ENTITY: 'Unprocessable entity',

    // 429
    TOO_MANY_REQUESTS: 'Too many requests',

    // 500
    INTERNAL_SERVER_ERROR: 'Internal server error',
    DATABASE_ERROR: 'Database error',

    // 503
    SERVICE_UNAVAILABLE: 'Service unavailable'
} as const;

export default ErrorMessages;