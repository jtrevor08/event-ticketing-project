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
## Payments (simulated)

Payments are simulated for now, so no real money moves. The endpoints and fields below will stay the same when real providers replace the simulation.

### Buying flow
1. `POST /login` (or `POST /users` to sign up). Keep the returned `userid`.
2. `GET /events` to list events. Keep the chosen `eventsid`.
3. `POST /tickets` with type, cost, userid and eventsid. This creates an **unpaid** ticket and returns its `ticketid`.
4. `POST /payments` with that `ticketid`. The ticket becomes paid if the payment succeeds.
5. `GET /tickets` now shows `"paid": true` for that ticket.

### GET /payments/methods
Returns the supported methods and the fields each one needs, so you can build the payment form from it.

### POST /payments
Body (JSON) always has `ticketid` and `method` (`MPESA`, `CARD` or `PAYPAL`), plus the fields for that method:

| method | extra fields | format |
|---|---|---|
| MPESA | phone | `254` followed by 9 digits, e.g. `254712345671` |
| CARD | card_number, expiry, cvv | 16 digits, `MM/YY`, 3 or 4 digits |
| PAYPAL | email | a valid email address |

Do **not** send an amount. The server reads the price from the ticket.

Responses:

| status | meaning | body |
|---|---|---|
| 201 | payment succeeded | the payment, with `"status":"PAID"` |
| 402 | payment failed, the buyer can retry | the payment, with `"status":"FAILED"` |
| 400 | missing or badly formatted fields | `{"error": "..."}` |
| 404 | ticket not found | `{"error": "Ticket not found"}` |
| 409 | ticket is already paid | `{"error": "Ticket is already paid"}` |

A payment object has: `paymentid`, `ticketid`, `method`, `amount`, `status`, `reference`, `payer`, `created_at`. For cards, `payer` is only the last 4 digits (e.g. `**** 4242`).

### GET /payments/ticket/:ticketid
Returns every payment attempt for a ticket, newest first.

### GET /tickets (updated)
Each ticket now has a `paid` field (`true` or `false`). Use it for a "Paid" or "Awaiting payment" badge.

### Testing failures
- MPESA: a phone number ending in `0` fails.
- CARD: a card number ending in `0` fails.
- PAYPAL: an email containing `fail` fails.
- Any other valid input succeeds.

A failed attempt doesn't block the ticket. The buyer can try again with different details, and only a `PAID` payment locks it.



### Good to know
- A ticket exists as soon as it's created, even if it's never paid. There's no expiry for unpaid tickets yet.
- When real M-Pesa arrives, a payment may first come back as `"status":"PENDING"` and become `PAID` or `FAILED` a few seconds later. Handle `PENDING` in the UI by re-fetching `GET /payments/ticket/:ticketid` until it changes.
- Never store or log card numbers or CVVs on the frontend either.

you can use postman to send requests or curl with the methods stated and/or inquire if any descrepancy is encountered, this sentence is not AI generated