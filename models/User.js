const pool = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
    static async findByUsername(username) {
        const result = await pool.query(
            'SELECT * FROM users WHERE username = $1 AND is_active = true',
            [username]
        );
        return result.rows[0];
    }

    static async findById(id) {
        const result = await pool.query(
            'SELECT id, username, full_name, email, role, is_active, created_at FROM users WHERE id = $1',
            [id]
        );
        return result.rows[0];
    }

    static async findAll() {
        const result = await pool.query(
            'SELECT id, username, full_name, email, role, is_active, created_at FROM users ORDER BY created_at DESC'
        );
        return result.rows;
    }

    static async create(data) {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        const result = await pool.query(
            `INSERT INTO users (username, password, full_name, email, role) 
             VALUES ($1, $2, $3, $4, $5) RETURNING id, username, full_name, email, role`,
            [data.username, hashedPassword, data.full_name, data.email, data.role || 'admin']
        );
        return result.rows[0];
    }

    static async update(id, data) {
        const fields = [];
        const values = [];
        let paramIndex = 1;

        if (data.full_name) {
            fields.push(`full_name = $${paramIndex++}`);
            values.push(data.full_name);
        }
        if (data.email) {
            fields.push(`email = $${paramIndex++}`);
            values.push(data.email);
        }
        if (data.role) {
            fields.push(`role = $${paramIndex++}`);
            values.push(data.role);
        }
        if (data.password) {
            const hashedPassword = await bcrypt.hash(data.password, 10);
            fields.push(`password = $${paramIndex++}`);
            values.push(hashedPassword);
        }
        if (data.is_active !== undefined) {
            fields.push(`is_active = $${paramIndex++}`);
            values.push(data.is_active);
        }

        fields.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(id);

        const result = await pool.query(
            `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex} 
             RETURNING id, username, full_name, email, role, is_active`,
            values
        );
        return result.rows[0];
    }

    static async delete(id) {
        const result = await pool.query(
            'UPDATE users SET is_active = false WHERE id = $1 RETURNING id',
            [id]
        );
        return result.rows[0];
    }

    static async validatePassword(password, hashedPassword) {
        return bcrypt.compare(password, hashedPassword);
    }
}

module.exports = User;
