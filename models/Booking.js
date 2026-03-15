const db = require('../config/database');

class Booking {
    // Получить все бронирования
    static async getAll() {
        const result = await db.query(
            `SELECT b.*, 
                    c.last_name || ' ' || c.first_name as client_name,
                    r.room_number
             FROM bookings b
             LEFT JOIN clients c ON b.client_id = c.id
             LEFT JOIN rooms r ON b.room_id = r.id
             ORDER BY b.created_at DESC`
        );
        return result.rows;
    }

    // Получить бронирование по ID
    static async getById(id) {
        const result = await db.query(
            `SELECT b.*, 
                    c.last_name || ' ' || c.first_name as client_name,
                    r.room_number, r.price_per_night
             FROM bookings b
             LEFT JOIN clients c ON b.client_id = c.id
             LEFT JOIN rooms r ON b.room_id = r.id
             WHERE b.id = $1`,
            [id]
        );
        return result.rows[0];
    }

    // Создать новое бронирование
    static async create(data) {
        const { client_id, room_id, check_in_date, check_out_date, status, notes } = data;
        
        // Получить цену за ночь
        const roomResult = await db.query('SELECT price_per_night FROM rooms WHERE id = $1', [room_id]);
        const pricePerNight = roomResult.rows[0]?.price_per_night || 0;
        
        // Вычислить количество ночей и общую стоимость
        const checkIn = new Date(check_in_date);
        const checkOut = new Date(check_out_date);
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        const totalPrice = nights * pricePerNight;

        const result = await db.query(
            `INSERT INTO bookings (client_id, room_id, check_in_date, check_out_date, total_price, status, notes)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [client_id, room_id, check_in_date, check_out_date, totalPrice, status || 'pending', notes]
        );
        
        // Обновить статус комнаты если бронирование подтверждено
        if (status === 'confirmed' || status === 'checked_in') {
            await db.query('UPDATE rooms SET status = $1 WHERE id = $2', ['reserved', room_id]);
        }
        
        return result.rows[0];
    }

    // Обновить бронирование
    static async update(id, data) {
        const { client_id, room_id, check_in_date, check_out_date, status, notes } = data;
        
        // Получить цену за ночь
        const roomResult = await db.query('SELECT price_per_night FROM rooms WHERE id = $1', [room_id]);
        const pricePerNight = roomResult.rows[0]?.price_per_night || 0;
        
        // Вычислить количество ночей и общую стоимость
        const checkIn = new Date(check_in_date);
        const checkOut = new Date(check_out_date);
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        const totalPrice = nights * pricePerNight;

        const result = await db.query(
            `UPDATE bookings 
             SET client_id = $1, room_id = $2, check_in_date = $3, check_out_date = $4, 
                 total_price = $5, status = $6, notes = $7, updated_at = CURRENT_TIMESTAMP
             WHERE id = $8
             RETURNING *`,
            [client_id, room_id, check_in_date, check_out_date, totalPrice, status, notes, id]
        );
        
        // Обновить статус комнаты
        if (status === 'checked_in') {
            await db.query('UPDATE rooms SET status = $1 WHERE id = $2', ['occupied', room_id]);
        } else if (status === 'checked_out' || status === 'cancelled') {
            await db.query('UPDATE rooms SET status = $1 WHERE id = $2', ['available', room_id]);
        }
        
        return result.rows[0];
    }

    // Удалить бронирование
    static async delete(id) {
        // Получить информацию о бронировании
        const booking = await db.query('SELECT room_id FROM bookings WHERE id = $1', [id]);
        
        const result = await db.query(
            'DELETE FROM bookings WHERE id = $1 RETURNING *',
            [id]
        );
        
        // Освободить комнату
        if (booking.rows[0]) {
            await db.query('UPDATE rooms SET status = $1 WHERE id = $2', ['available', booking.rows[0].room_id]);
        }
        
        return result.rows[0];
    }

    // Получить бронирования по статусу
    static async getByStatus(status) {
        const result = await db.query(
            `SELECT b.*, 
                    c.last_name || ' ' || c.first_name as client_name,
                    r.room_number
             FROM bookings b
             LEFT JOIN clients c ON b.client_id = c.id
             LEFT JOIN rooms r ON b.room_id = r.id
             WHERE b.status = $1
             ORDER BY b.check_in_date`,
            [status]
        );
        return result.rows;
    }

    // Получить бронирования за период
    static async getByDateRange(startDate, endDate) {
        const result = await db.query(
            `SELECT b.*, 
                    c.last_name || ' ' || c.first_name as client_name,
                    r.room_number
             FROM bookings b
             LEFT JOIN clients c ON b.client_id = c.id
             LEFT JOIN rooms r ON b.room_id = r.id
             WHERE b.check_in_date >= $1 AND b.check_in_date <= $2
             ORDER BY b.check_in_date`,
            [startDate, endDate]
        );
        return result.rows;
    }

    // Получить статистику
    static async getStats() {
        const result = await db.query(`
            SELECT 
                COUNT(*) as total,
                COUNT(*) FILTER (WHERE status = 'pending') as pending,
                COUNT(*) FILTER (WHERE status = 'confirmed') as confirmed,
                COUNT(*) FILTER (WHERE status = 'checked_in') as checked_in,
                COUNT(*) FILTER (WHERE status = 'checked_out') as checked_out,
                COUNT(*) FILTER (WHERE status = 'cancelled') as cancelled,
                COALESCE(SUM(total_price), 0) as total_revenue
            FROM bookings
        `);
        return result.rows[0];
    }
}

module.exports = Booking;
