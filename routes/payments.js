const express = require('express');
const pool = require('../db');
const provider = require('../services/paymentProvider');

const router = express.Router();

//get the supported methods
router.get('/methods', (req, res) => {
    res.json([
        { method: 'MPESA', fields: ['phone'], test: 'do not end with 0'},
        { method: 'CARD', fields: ['card_number', 'expiry', 'cvv'], test: 'card does not end with 0'},
        { method: 'PAYPAL', fields:['email'], test: 'email with "fail" fails'},
    ]);
});

//post pay for ticket
router.post('/', async (req, res) => {
    const { ticketid, method, ...details } = req.body;
    if (!ticketid || !method) {
        return res.status(400).json({ error: 'ticketid and method are required'});
    }
    const m = String(method).toUpperCase();
    if (!provider.METHODS.includes(m)) {
        return res.status(400).json({ error: 'Unsupported method. Use MPESA, CARD or PAYPAL'});
    }
    try {
        const ticket = await pool.query(
            'SELECT ticketid, cost FROM tickets WHERE ticketid = $1', [ticketid]
        );
        if (ticket.rowCount === 0) {
            return res.status(404).json({ error: 'Ticket not found'});
        }
        const paid = await pool.query(
            "SELECT 1 FROM payments WHERE ticketid = $1 AND status = 'PAID'", [ticketid]
        );
        if (paid.rowCount > 0) {
            return res.status(409).json({ error: 'Ticket is already paid'});
        }

        const amount = ticket.rows[0].cost;
        let outcome;
        try {
            outcome = await provider.charge(m, details);
        }   catch (e) {
            return res.status(400).json({ error: e.message });
        }

        const result = await pool.query(
            `INSERT INTO payments (ticketid, method, amount, status, reference, payer)
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [ticketid, m, amount, outcome.status, outcome.reference, outcome.payer]
        );
        res.status(outcome.status === 'PAID' ? 201 : 402).json(result.rows[0]);
    }   catch (err) {
        res.status(400).json({ error: err.message });
    }
});

//get payment history for tickets
router.get('/ticket/:ticketid', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM payments WHERE ticketid = $1 ORDER BY created_at DESC',
            [req.params.ticketid]
        );
        res.json(result.rows);
    }   catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;