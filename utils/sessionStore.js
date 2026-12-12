// Import required modules
const session = require('express-session');
const crypto = require('crypto');
const { pool } = require('../db');

// Read the encryption key
const keyText = process.env.SESSION_DATA_KEY || '';

// Validate the encryption key
if (!/^[a-fA-F0-9]{64}$/.test(keyText)) {
    throw new Error('Invalid SESSION_DATA_KEY');
}

const key = Buffer.from(keyText, 'hex');

// Hash the session identifier
function hash(sid) {

    return crypto
        .createHash('sha256')
        .update(sid)
        .digest('hex');
}

// Encrypt session information
function encrypt(data) {

    const iv = crypto.randomBytes(12);

    const cipher = crypto.createCipheriv(
        'aes-256-gcm',
        key,
        iv
    );

    const encrypted = Buffer.concat([
        cipher.update(JSON.stringify(data), 'utf8'),
        cipher.final()
    ]);

    return Buffer.concat([
        iv,
        cipher.getAuthTag(),
        encrypted
    ]).toString('base64');
}

// Decrypt session information
function decrypt(payload) {

    const data = Buffer.from(payload, 'base64');

    const decipher = crypto.createDecipheriv(
        'aes-256-gcm',
        key,
        data.subarray(0, 12)
    );

    decipher.setAuthTag(
        data.subarray(12, 28)
    );

    const decrypted = Buffer.concat([
        decipher.update(data.subarray(28)),
        decipher.final()
    ]);

    return JSON.parse(
        decrypted.toString('utf8')
    );
}

// Calculate session expiration
function getExpiration(data) {

    return data.cookie.expires
        ? new Date(data.cookie.expires).getTime()
        : Date.now() + 3600000;
}

// MySQL session storage
class SqlSessionStore extends session.Store {

    // Retrieve a session
    get(sid, callback) {

        pool.execute(
            `SELECT payload
             FROM sessions
             WHERE sid_hash = ?
             AND expires_at > ?`,
            [hash(sid), Date.now()]
        )
        .then(([rows]) => {

            return rows.length
                ? decrypt(rows[0].payload)
                : null;

        })
        .then(
            data => callback(null, data),
            callback
        );
    }

    // Save an encrypted session
    set(sid, data, callback = () => {}) {

        Promise.resolve()
        .then(() => {

            const payload = encrypt(data);
            const expires = getExpiration(data);

            return pool.execute(
                `INSERT INTO sessions
                 (sid_hash, payload, expires_at)
                 VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                 payload = ?, expires_at = ?`,
                [
                    hash(sid),
                    payload,
                    expires,
                    payload,
                    expires
                ]
            );

        })
        .then(
            () => callback(null),
            callback
        );
    }

    // Delete a session during logout
    destroy(sid, callback = () => {}) {

        pool.execute(
            'DELETE FROM sessions WHERE sid_hash = ?',
            [hash(sid)]
        )
        .then(
            () => callback(null),
            callback
        );
    }

    // Refresh an existing session
    touch(sid, data, callback = () => {}) {

        Promise.resolve()
        .then(() => {

            const payload = encrypt(data);
            const expires = getExpiration(data);

            return pool.execute(
                `UPDATE sessions
                 SET payload = ?, expires_at = ?
                 WHERE sid_hash = ?
                 AND expires_at > ?`,
                [
                    payload,
                    expires,
                    hash(sid),
                    Date.now()
                ]
            );

        })
        .then(
            () => callback(null),
            callback
        );
    }
}

// Export the session store
module.exports = SqlSessionStore;