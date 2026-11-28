const { Pool } = require("pg");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 5
});

pool.on("error", (err) => {
    console.error("Erro inesperado no PostgreSQL:", err.message);
});

module.exports = pool;