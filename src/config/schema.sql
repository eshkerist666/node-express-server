-- USERS
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ROOMS
CREATE TABLE IF NOT EXISTS rooms (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- EQUIPMENT
CREATE TABLE IF NOT EXISTS equipment (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
);


-- ROOM EQUIPMENT
CREATE TABLE IF NOT EXISTS room_equipment (
    room_id INTEGER NOT NULL
        REFERENCES rooms(id) ON DELETE CASCADE,

    equipment_id INTEGER NOT NULL
        REFERENCES equipment(id) ON DELETE CASCADE,

    CONSTRAINT room_equipment_pkey
        PRIMARY KEY (room_id, equipment_id)
);


-- BOOKINGS
CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,

    user_id INTEGER NOT NULL
        REFERENCES users(id),

    room_id INTEGER NOT NULL
        REFERENCES rooms(id),

    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'pending',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT check_booking_time
        CHECK (end_time > start_time),

    CONSTRAINT check_booking_status
        CHECK (status IN ('pending', 'confirmed', 'cancelled'))
);


-- INDEXES
CREATE INDEX IF NOT EXISTS idx_bookings_room_time
ON bookings (room_id, start_time, end_time);

CREATE INDEX IF NOT EXISTS idx_bookings_user_id
ON bookings (user_id);