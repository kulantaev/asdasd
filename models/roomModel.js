const pool = require('../config/database');

const RoomModel = {
    async getAll() {
        const result = await pool.query(
            `SELECT r.*, rc.name as category_name, rc.base_price
             FROM rooms r
             JOIN room_categories rc ON r.category_id = rc.id
             ORDER BY r.room_number`
        );
        return result.rows;
    },

    async getById(id) {
        const result = await pool.query(
            `SELECT r.*, rc.name as category_name, rc.base_price, rc.description as category_description
             FROM rooms r
             JOIN room_categories rc ON r.category_id = rc.id
             WHERE r.id = $1`,
            [id]
        );
        return result.rows[0];
    },

    async create(data) {
        const { room_number, category_id, floor, capacity, status, description, amenities } = data;
        const result = await pool.query(
            `INSERT INTO rooms (room_number, category_id, floor, capacity, status, description, amenities)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [room_number, category_id, floor, capacity, status || 'available', description, amenities]
        );
        return result.rows[0];
    },

    async update(id, data) {
        const { room_number, category_id, floor, capacity, status, description, amenities } = data;
        const result = await pool.query(
            `UPDATE rooms SET 
                room_number = $1, category_id = $2, floor = $3, capacity = $4,
                status = $5, description = $6, amenities = $7
             WHERE id = $8
             RETURNING *`,
            [room_number, category_id, floor, capacity, status, description, amenities, id]
        );
        return result.rows[0];
    },

    async updateStatus(id, status) {
        const result = await pool.query(
            `UPDATE rooms SET status = $1 WHERE id = $2 RETURNING *`,
            [status, id]
        );
        return result.rows[0];
    },

    async delete(id) {
        await pool.query('DELETE FROM rooms WHERE id = $1', [id]);
        return { success: true };
    },

    async getAvailable(checkIn, checkOut) {
        const result = await pool.query(
            `SELECT r.*, rc.name as category_name, rc.base_price
             FROM rooms r
             JOIN room_categories rc ON r.category_id = rc.id
             WHERE r.status = 'available'
             AND r.id NOT IN (
                 SELECT room_id FROM bookings
                 WHERE status NOT IN ('cancelled', 'completed')
                 AND (
                     (check_in_date <= $1 AND check_out_date > $1)
                     OR (check_in_date < $2 AND check_out_date >= $2)
                     OR (check_in_date >= $1 AND check_out_date <= $2)
                 )
             )
             ORDER BY r.room_number`,
            [checkIn, checkOut]
        );
        return result.rows;
    },

    async getCategories() {
        const result = await pool.query(
            'SELECT * FROM room_categories ORDER BY base_price'
        );
        return result.rows;
    },

    async createCategory(data) {
        const { name, description, base_price } = data;
        const result = await pool.query(
            `INSERT INTO room_categories (name, description, base_price)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [name, description, base_price]
        );
        return result.rows[0];
    },

    async getStatistics() {
        const result = await pool.query(
            `SELECT 
                status,
                COUNT(*) as count
             FROM rooms
             GROUP BY status`
        );
        return result.rows;
    }
};

module.exports = RoomModel;
