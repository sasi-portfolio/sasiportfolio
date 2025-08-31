const { Pool } = require('pg');

// Database connection configuration
const pool = new Pool({
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Test database connection
pool.on('connect', () => {
    console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
    process.exit(-1);
});

// Helper functions to maintain compatibility with existing code
const db = {
    // Convert SQLite-style queries to PostgreSQL
    get: (query, params = []) => {
        return new Promise((resolve, reject) => {
            pool.query(query, params, (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result.rows[0] || null);
                }
            });
        });
    },

    all: (query, params = []) => {
        return new Promise((resolve, reject) => {
            pool.query(query, params, (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result.rows || []);
                }
            });
        });
    },

    run: (query, params = []) => {
        return new Promise((resolve, reject) => {
            pool.query(query, params, (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    // PostgreSQL doesn't have lastID, so we'll use RETURNING id
                    resolve({
                        lastID: result.rows[0]?.id,
                        changes: result.rowCount
                    });
                }
            });
        });
    },

    close: (callback) => {
        pool.end(callback);
    }
};

module.exports = { pool, db };
