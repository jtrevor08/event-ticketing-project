const express = require('express');
const pool = require('../db');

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

module.exports = router;