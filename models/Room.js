const db = require('../config/database');

class Room {
    // Получить все комнаты
    static async getAll() {
        const result = await db.query(
            'SELECT * FROM rooms ORDER BY room_number'
        );
        return result.rows;
    }

    // Получить комнату по ID
    static async getById(id) {
        const result = await db.query(
            'SELECT * FROM rooms WHERE id = $1',
            [id]
        );
        return result.rows[0];
    }

    // Создать новую комнату
    static async create(data) {
        const { room_number, room_type, capacity, price_per_night, status, description } = data;
        const result = await db.query(
            `INSERT INTO rooms (room_number, room_type, capacity, price_per_night, status, description)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [room_number, room_type, capacity, price_per_night, status || 'available', description]
        );
        return result.rows[0];
    }

    // Обновить комнату
    static async update(id, data) {
        const { room_number, room_type, capacity, price_per_night, status, description } = data;
        const result = await db.query(
            `UPDATE rooms 
             SET room_number = $1, room_type = $2, capacity = $3, price_per_night = $4, 
                 status = $5, description = $6, updated_at = CURRENT_TIMESTAMP
             WHERE id = $7
             RETURNING *`,
            [room_number, room_type, capacity, price_per_night, status, description, id]
        );
        return result.rows[0];
    }

    // Удалить комнату
    static async delete(id) {
        const result = await db.query(
            'DELETE FROM rooms WHERE id = $1 RETURNING *',
            [id]
        );
        return result.rows[0];
    }

    // Получить свободные комнаты
    static async getAvailable(checkIn, checkOut) {
        const result = await db.query(
            `SELECT * FROM rooms 
             WHERE status = 'available' 
             AND id NOT IN (
                 SELECT room_id FROM bookings 
                 WHERE status NOT IN ('cancelled', 'checked_out')
                 AND check_in_date < $2 AND check_out_date > $1
             )
             ORDER BY room_number`,
            [checkIn, checkOut]
        );
        return result.rows;
    }

    // Обновить статус комнаты
    static async updateStatus(id, status) {
        const result = await db.query(
            'UPDATE rooms SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [status, id]
        );
        return result.rows[0];
    }
}

module.exports = Room;
