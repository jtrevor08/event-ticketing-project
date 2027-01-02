const express = require('express');
const pool = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const requireAuth = require('../middleware/auth');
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
            EXISTS (SELECT 1 FROM payments p WHERE p.ticketid = t.ticketid AND p.status = 'PAID') AS paid,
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
            `DELETE FROM tickets WHERE ticketid = $1 RETURNING ticketid`,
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

//login route
router.post('/login', async (req, res) => {
    const {username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required'});
    }
    try {
        const result = await pool.query(
            `SELECT userid, email, username, fullname, password
            FROM users WHERE username = $1`,
            [username]
        );
        const user = result.rows[0];
        const ok = user && await bcrypt.compare(password, user.password);
        if (!ok) {
            return res. status(401).json({ error: 'Invalid username or password'});
        }
        delete user.password;
        const token = jwt.sign(
            { userid: user.userid },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );
        res.json({...user, token});
    }   catch(err){
        res.status(500).json({ error: err.message});
    }
});

//create an event
router.post('/events', async (req, res) => {
    const { event_name, event_date, event_time, venue, description } = req.body;
    if (!event_name || !event_date || !event_time || !venue) {
        return res.status(400).json({
            error: 'event_name, event_date, event_time and venue are required'
        });
    }  
    try {
        const result = await pool.query(
            `INSERT INTO events (event_name, event_date, event_time, venue, description)
            VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [event_name, event_date, event_time, venue, description || null]
        );
        res.status(201).json(result.rows[0]);
    }   catch (err) {
        res.status(400).json({ error: err.message });
    }
});

//delete an event or inaccessible if tickets exist the date format is yyyy-mm-dd and time is hh:mm
router.delete('/events/:id', async (req, res) => {
    try{
        const result = await pool.query(
            `DELETE FROM events WHERE eventsid = $1 RETURNING eventsid`,
            [req.params.id]
        );
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Event not found' });
        }
        res.json({ message: 'Event deleted', eventsid: result.rows[0].eventsid });
    }   catch (err) {
        if (err.code === '23503') {
            return res.status(409).json({
                error: 'Cannot delete an event that already has tickets'
            });
        }
        res.status(400).json({ error: err.message });
    }
});

//GET logged-in users details
router.get('/me', requireAuth, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT userid, email, username, fullname FROM users WHERE userid = $1`,
            [req.user.userid]
        );
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'User not found'});
        }
        res.json(result.rows[0]);
    }   catch (err){
        res.status(500).json({ error: err.message });
    }
});
module.exports = router;