mkdir
first of all if you would like to use curl just open the terminal
curl -X request-type ip-address/path -H json-file or login token,
update.json, event.json and login.json are just dummy data to verify the backend code works


this is an AI generated overview and reviewed by a non-AI

# Event Ticketing API

Base URL: `http://localhost:3000`
All request bodies are JSON and need the header `Content-Type: application/json`.

## Events
| Method | Path | Body | Success |
|---|---|---|---|
| GET | /events | none | 200, array of events |
| POST | /events | event_name, event_date (YYYY-MM-DD), event_time (HH:MM), venue, description (optional) | 201, the new event |
| DELETE | /events/:id | none | 200, or 409 if the event has tickets |

## Users
| Method | Path | Body | Success |
|---|---|---|---|
| GET | /users | none | 200, array (no passwords) |
| POST | /users | email, username, fullname, password | 201, the new user. 400 if the email or username is taken |
| POST | /login | username, password | 200, the user. 401 if wrong |

## Tickets
Ticket type must be one of: `VIP`, `Economy`, `Third_class`.

| Method | Path | Body | Success |
|---|---|---|---|
| GET | /tickets | none | 200, tickets with buyer and event details |
| POST | /tickets | type, cost, userid, eventsid | 201, the new ticket |
| PUT | /tickets/:id | type and/or cost | 200, the updated ticket. 404 if not found |
| DELETE | /tickets/:id | none | 200. 404 if not found |

## Other
- GET /health returns `{"status":"ok"}` when the server and database are up.
- Errors come back as `{"error": "message"}`.
- A signup response contains the new user's `userid`. Keep it, because buying a ticket needs it.

### running the backend locally
1. ask Havoc Harnessy what happened coz I forgot
2. I remember run 'npm install' while in branch main
3. run 'npm install cors'
4. run the server with 'node server.js'
5. open another terminal then 'cd frontend'
6. in the new terminal run 'npm run dev'
7. open browser in 'localhost:3000' for backend or '":5173' for frontend

the payments methods are in services folder


you can use postman to send requests or curl with the methods stated and/or inquire if any descrepancy is encountered, this sentence is not AI generated