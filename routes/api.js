const express = require('express');
const pool = require('../db');
const bcrypt = require('bcryptjs')
const router = express.Router();

//GET request to all events
router.get('/events', async (req, res) => {
    try{
        const result = await pool.query(`SELECT * FROM events ORDER BY event_date`);
        res.json(result.rows);
    }   catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//GET request to users (password excluded, on purpose umeskia Harnessy?)
router.get('/users', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT userid, email, username, fullname FROM users'
        );
        res.json(result.rows);
    }   catch (err) {
        res.status(500).json({ error: err.message});
    }
});

//POST request for a new ticket
router.post('/tickets', async (req, res) => {
    const { type, cost, userid, eventsid } = req.body;
    try{
        const result = await pool.query(
            `INSERT INTO tickets (type, cost, userid, eventid)
            VALUES ($1, $2, $3, $4) RETURNING *`,
            [type, cost, userid, eventsid]
        );
        res.status(201).json(result.rows[0]);
    }   catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.get('/tickets', async (req, res)=> {
    try{
        const result = await pool.query(`
            SELECT t.ticketid, t.type, t.cost,
                    u.fullname, u.username,
                    e.event_name, e.event_date, e.event_time, e.venue
            FROM tickets t
            JOIN users u ON t.userid = u.userid
            JOIN events e ON t.eventsid = e.eventsid
            ORDER BY e.event_date
        `);
        res.json(result.rows);
    }   catch (err) {
        res.status(500).json({ error:err.message });
    }
});

//registering a new user and hash password, through POST request
router.post('/users', async (req, res) => {
    const { email, username, fullname, password } = req.body;
    if (!email || !username || !fullname || !password) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    try {
        const hash = await bcrypt.hash(password, 10);
        const result = await pool.query(
            `INSERT INTO users (email, username, fullname, password)
            VALUES ($1, $2, $3, $4)
            RETURNING userid, email, username, fullname`,
            [email, username, fullname, hash]
        );
        res.status(201).json(result.rows[0]);
    }   catch (err) {
        res.status(400).json({ error: err.message });
    }
});

//update a ticket
router.put('/tickets/:id', async (req, res) => {
    const { type, cost } = req.body;
    try {
        const result = await pool.query(
            `UPDATE tickets
            SET type = COALESCE($1, type),
                cost = COALESCE($2, cost)
            WHERE ticketid = $3
            RETURNING *`,
            [type, cost, req.params.id]
        );
        if (result.rowCount === 0) {
            return res.status(400).json({ error: 'Ticket not found' });
        }
        res.json(result.rows[0]);
    }   catch (err) {
        res.status(400).json({ error: err.message });
    }
});

//delete a ticket
router.delete('/tickets/:id', async (req, res) => {
    try{
        const result = await pool.query(
            `DELETE FROM tickets WHERE ticketsid = $1 RETURNING ticketid`,
            [req.params.id]
        );
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Ticket not found'});
        }
        res.json({ message: 'Ticket deleted', ticketid: result.rows[0].ticketid});
    }   catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;