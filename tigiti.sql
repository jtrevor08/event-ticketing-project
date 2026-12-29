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

/*test data*/
INSERT INTO users (email, username, fullname, password) 
VALUES 
	('amina@mail.com', 'amina01', 'Amina Hassan', 'pass1234'),
	('brian@mail.com', 'brian02', 'Brian Hennesy', 'pass5678');

INSERT INTO events (event_name, event_date, event_time, venue)
VALUES 
	('Nairobi Music Fest', '2027-01-15', '18:00', 'Uhuru Gardens'),
	('AI-Summit 2027', '2027-02-20', '09:00', 'future-labs');

INSERT INTO tickets (type, cost, userid, eventsid)
VALUES
	('VIP', 5000, 
		(SELECT userid FROM users WHERE username = 'amina01'),
		(SELECT eventsid FROM events WHERE event_name = 'Nairobi Music Fest')),
	('Economy', 1500,
		(SELECT userid FROM users WHERE username = 'brian02'),
		(SELECT eventsid FROM events WHERE event_name = 'AI-Summit 2027'));

SELECT column_name
FROM information_schema.columns
WHERE table_name = 'events';

/*renaming the columns in events table coz of conflict*/
ALTER TABLE events RENAME COLUMN "date" TO event_date;
ALTER TABLE events RENAME COLUMN "time" TO event_time;

SELECT * FROM users;
SELECT * FROM events;
SELECT * FROM tickets;

/*joining table to see all tables with relating data,
shows the users, the tickets they have and the event details*/
SELECT
	u.fullname,
	u.username,
	e.event_name,
	e.event_date,
	e.event_time,
	e.venue,
	t.type,
	t.cost
FROM tickets t 
JOIN users u ON t.userid = u.userid
JOIN events e ON t.eventsid = e.eventsid;

/*changing the tables details to accomodate the new additions*/
ALTER TABLE events ADD COLUMN description TEXT;

ALTER TABLE users ALTER COLUMN password TYPE VARCHAR(100);
ALTER TABLE users ALTER COLUMN email TYPE VARCHAR(100);

UPDATE events SET description = 'A live music night with your favorite local artist'
WHERE description IS NULL;

/*this converts the password to hash else login for amina01 and brian02 fails*/
UPDATE users
SET password = crypt('pass1234', gen_salt('bf', 10))
WHERE username = 'anima01';

UPDATE users
SET password = crypt('pass5678', gen_salt('bf', 10))
WHERE username = 'brian02';

/*this is adding characters in events and venues*/
ALTER TABLE events ALTER COLUMN event_name TYPE VARCHAR(100);
ALTER TABLE events ALTER COLUMN venue TYPE VARCHAR(100);


/*this is the payments table for the program*/
CREATE TABLE payments(
	paymentid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	ticketid UUID NOT NULL REFERENCES tickets(ticketid) ON DELETE CASCADE,
	method VARCHAR(20) NOT NULL CHECK (method IN ('MPESA', 'CARD', 'PAYPAL')),
	amount INTEGER NOT NULL CHECK (amount >=0),
	status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
			CHECK (status IN ('PENDING', 'PAID', 'FAILED')),
	reference VARCHAR(50),
	payer 	VARCHAR(100),
	created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
