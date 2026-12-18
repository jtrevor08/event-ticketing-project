CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE events(
	eventsid uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	event_name VARCHAR(25),
	date DATE NOT NULL,
	time TIME NOT NULL,
	venue VARCHAR(25)NOT NULL
);

CREATE TABLE tickets(
	ticketid uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	type VARCHAR(30) NOT NULL CHECK (type in ('VIP','Economy','Third_class')),
	cost INTEGER NOT NULL CHECK (cost>=0)
);

CREATE TABLE users(
	userid uuid PRIMARY KEY DEFAULT gen_random_uuid(), 
	email VARCHAR(20),
	username VARCHAR(20),
	fullname VARCHAR(50),
	password VARCHAR(20)
);

SELECT * FROM users;
SELECT * FROM tickets;
SELECT * FROM events;