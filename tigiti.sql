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

ALTER TABLE users 
	ADD CONSTRAINT uq_users_email UNIQUE (email),
	ADD CONSTRAINT uq_users_username UNIQUE (username);


SELECT * FROM users;
SELECT * FROM tickets;
SELECT * FROM events;

SELECT column_name, data_type FROM information_schema.columns WHERE table_name ='tickets';

ALTER TABLE tickets
ADD COLUMN userid uuid NOT NULL,
ADD COLUMN eventsid uuid NOT NULL;

ALTER TABLE tickets ADD CONSTRAINT fk_tickets_user FOREIGN KEY (userid) REFERENCES users(userid),
ADD CONSTRAINT fk_tickets_event FOREIGN KEY (eventsid) REFERENCES events(eventsid);
