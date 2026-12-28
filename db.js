require('dotenv').config();

const mysql = require('mysql2');

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: 3306,
    allowPublicKeyRetrieval: true
});

db.connect(function(err) {
    if (err) {
        console.log('Database connection failed:', err.message);
        return;
    }

    console.log('MySQL Connected');
});

module.exports = db;
