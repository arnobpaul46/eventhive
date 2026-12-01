
-- 1. USERS TABLE


CREATE TABLE users (
    id SERIAL PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(150) UNIQUE NOT NULL,

    password VARCHAR(255) NOT NULL,

    role VARCHAR(20) NOT NULL DEFAULT 'attendee'
        CHECK (role IN ('attendee', 'organizer')),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



-- 2. EVENTS TABLE


CREATE TABLE events (
    id SERIAL PRIMARY KEY,

    title VARCHAR(255) NOT NULL,

    description TEXT NOT NULL,

    category VARCHAR(100) NOT NULL,

    date TIMESTAMP NOT NULL,

    location VARCHAR(255) NOT NULL,

    total_seats INTEGER NOT NULL
        CHECK (total_seats > 0),

    available_seats INTEGER NOT NULL
        CHECK (
            available_seats >= 0
            AND available_seats <= total_seats
        ),

    price NUMERIC(10, 2) NOT NULL
        CHECK (price >= 0),

    organizer_id INTEGER NOT NULL
        REFERENCES users(id),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- 3. BOOKINGS TABLE


CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,

    event_id INTEGER NOT NULL
        REFERENCES events(id) ON DELETE CASCADE,

    attendee_id INTEGER NOT NULL
        REFERENCES users(id),

    tickets_booked INTEGER NOT NULL
        CHECK (tickets_booked > 0),

    total_price NUMERIC(10, 2) NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled')),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. AUTOMATIC UPDATED_AT TRIGGER


CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- USERS TRIGGER

CREATE TRIGGER users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();


-- EVENTS TRIGGER

CREATE TRIGGER events_updated_at
BEFORE UPDATE ON events
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();


-- BOOKINGS TRIGGER

CREATE TRIGGER bookings_updated_at
BEFORE UPDATE ON bookings
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();