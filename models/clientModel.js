const pool = require('../config/database');

const ClientModel = {
    async getAll() {
        const result = await pool.query(
            'SELECT * FROM clients ORDER BY last_name, first_name'
        );
        return result.rows;
    },

    async getById(id) {
        const result = await pool.query(
            'SELECT * FROM clients WHERE id = $1',
            [id]
        );
        return result.rows[0];
    },

    async create(data) {
        const { last_name, first_name, middle_name, birth_date, phone, email, passport, address, medical_info } = data;
        const result = await pool.query(
            `INSERT INTO clients (last_name, first_name, middle_name, birth_date, phone, email, passport, address, medical_info)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING *`,
            [last_name, first_name, middle_name, birth_date, phone, email, passport, address, medical_info]
        );
        return result.rows[0];
    },

    async update(id, data) {
        const { last_name, first_name, middle_name, birth_date, phone, email, passport, address, medical_info } = data;
        const result = await pool.query(
            `UPDATE clients SET 
                last_name = $1, first_name = $2, middle_name = $3, birth_date = $4,
                phone = $5, email = $6, passport = $7, address = $8, medical_info = $9,
                updated_at = CURRENT_TIMESTAMP
             WHERE id = $10
             RETURNING *`,
            [last_name, first_name, middle_name, birth_date, phone, email, passport, address, medical_info, id]
        );
        return result.rows[0];
    },

    async delete(id) {
        await pool.query('DELETE FROM clients WHERE id = $1', [id]);
        return { success: true };
    },

    async search(query) {
        const result = await pool.query(
            `SELECT * FROM clients 
             WHERE last_name ILIKE $1 OR first_name ILIKE $1 OR phone ILIKE $1 OR email ILIKE $1
             ORDER BY last_name, first_name`,
            [`%${query}%`]
        );
        return result.rows;
    },

    async getBookings(clientId) {
        const result = await pool.query(
            `SELECT b.*, r.room_number, rc.name as category_name
             FROM bookings b
             JOIN rooms r ON b.room_id = r.id
             JOIN room_categories rc ON r.category_id = rc.id
             WHERE b.client_id = $1
             ORDER BY b.check_in_date DESC`,
            [clientId]
        );
        return result.rows;
    }
};

module.exports = ClientModel;
