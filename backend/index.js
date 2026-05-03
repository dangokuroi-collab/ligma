require('dotenv').config()
const express = require('express');
const cors = require('cors')
const { pool } = require('./db')
const productsRoute = require('./routes/productsRoute')

// initialize a new express application instance
const app = express();

// middlewares
app.use(express.json())
app.use(cors())

// routes
// app.use("api/auth/", authRoute);
app.use("/api/products/", productsRoute);

const PORT = process.env.PORT || 4000;

// Test DB connection and start server
pool.query('SELECT NOW()')
    .then(() => {
        app.listen(PORT, () => console.log(`Connected to DB, and running on http://localhost:${PORT}/`));
    })
    .catch((error) => {
        console.log(`Error connecting to DB:`, error.message);
        // Still start the server even if DB is not reachable for now,
        // or we could exit. Let's match original behavior of trying to connect.
        app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}/ (DB connection failed)`));
    });
