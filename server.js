require('dotenv').config();
const express = require('express');
const pool = require('./db');
const apiRoutes = require('./routes/api');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW() AS time');
        res.json({ status: 'ok', database_time: result.rows[0].time });
    }   catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
});
 app.use('/', apiRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));