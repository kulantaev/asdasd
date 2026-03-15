const pool = require('../config/database');

const BookingModel = {
    async getAll() {
        const result = await pool.query(
            `SELECT b.*, 
                    c.last_name, c.first_name, c.middle_name, c.phone as client_phone,
                    r.room_number, rc.name as category_name, rc.base_price
             FROM bookings b
             JOIN clients c ON b.client_id = c.id
             JOIN rooms r ON b.room_id = r.id
             JOIN room_categories rc ON r.category_id = rc.id
             ORDER BY b.created_at DESC`
        );
        return result.rows;
    },

    async getById(id) {
        const result = await pool.query(
            `SELECT b.*, 
                    c.last_name, c.first_name, c.middle_name, c.phone as client_phone, c.email as client_email,
                    r.room_number, rc.name as category_name, rc.base_price
             FROM bookings b
             JOIN clients c ON b.client_id = c.id
             JOIN rooms r ON b.room_id = r.id
             JOIN room_categories rc ON r.category_id = rc.id
             WHERE b.id = $1`,
            [id]
        );
        return result.rows[0];
    },

    async create(data) {
        const { client_id, room_id, check_in_date, check_out_date, status, total_price, notes } = data;
        const result = await pool.query(
            `INSERT INTO bookings (client_id, room_id, check_in_date, check_out_date, status, total_price, notes)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [client_id, room_id, check_in_date, check_out_date, status || 'pending', total_price, notes]
        );
        
        // Update room status
        await pool.query(
            `UPDATE rooms SET status = 'reserved' WHERE id = $1`,
            [room_id]
        );
        
        return result.rows[0];
    },

    async update(id, data) {
        const { client_id, room_id, check_in_date, check_out_date, status, total_price, notes } = data;
        const result = await pool.query(
            `UPDATE bookings SET 
                client_id = $1, room_id = $2, check_in_date = $3, check_out_date = $4,
                status = $5, total_price = $6, notes = $7, updated_at = CURRENT_TIMESTAMP
             WHERE id = $8
             RETURNING *`,
            [client_id, room_id, check_in_date, check_out_date, status, total_price, notes, id]
        );
        return result.rows[0];
    },

    async updateStatus(id, status) {
        const result = await pool.query(
            `UPDATE bookings SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
            [status, id]
        );
        
        // Update room status based on booking status
        const booking = result.rows[0];
        if (booking) {
            let roomStatus = 'available';
            if (status === 'confirmed' || status === 'pending') roomStatus = 'reserved';
            if (status === 'checked_in') roomStatus = 'occupied';
            
            await pool.query(
                `UPDATE rooms SET status = $1 WHERE id = $2`,
                [roomStatus, booking.room_id]
            );
        }
        
        return result.rows[0];
    },

    async delete(id) {
        const booking = await this.getById(id);
        if (booking) {
            await pool.query(
                `UPDATE rooms SET status = 'available' WHERE id = $1`,
                [booking.room_id]
            );
        }
        await pool.query('DELETE FROM bookings WHERE id = $1', [id]);
        return { success: true };
    },

    async getByDateRange(startDate, endDate) {
        const result = await pool.query(
            `SELECT b.*, c.last_name, c.first_name, r.room_number
             FROM bookings b
             JOIN clients c ON b.client_id = c.id
             JOIN rooms r ON b.room_id = r.id
             WHERE b.check_in_date >= $1 AND b.check_out_date <= $2
             ORDER BY b.check_in_date`,
            [startDate, endDate]
        );
        return result.rows;
    },

    async getServices(bookingId) {
        const result = await pool.query(
            `SELECT bs.*, s.name, s.category
             FROM booking_services bs
             JOIN services s ON bs.service_id = s.id
             WHERE bs.booking_id = $1
             ORDER BY bs.scheduled_date, bs.scheduled_time`,
            [bookingId]
        );
        return result.rows;
    },

    async addService(bookingId, serviceData) {
        const { service_id, quantity, scheduled_date, scheduled_time, price } = serviceData;
        const result = await pool.query(
            `INSERT INTO booking_services (booking_id, service_id, quantity, scheduled_date, scheduled_time, price)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [bookingId, service_id, quantity || 1, scheduled_date, scheduled_time, price]
        );
        return result.rows[0];
    },

    async removeService(bookingServiceId) {
        await pool.query('DELETE FROM booking_services WHERE id = $1', [bookingServiceId]);
        return { success: true };
    },

    async getTodayArrivals() {
        const result = await pool.query(
            `SELECT b.*, c.last_name, c.first_name, c.phone as client_phone, r.room_number
             FROM bookings b
             JOIN clients c ON b.client_id = c.id
             JOIN rooms r ON b.room_id = r.id
             WHERE b.check_in_date = CURRENT_DATE AND b.status IN ('confirmed', 'pending')
             ORDER BY b.id`
        );
        return result.rows;
    },

    async getTodayDepartures() {
        const result = await pool.query(
            `SELECT b.*, c.last_name, c.first_name, c.phone as client_phone, r.room_number
             FROM bookings b
             JOIN clients c ON b.client_id = c.id
             JOIN rooms r ON b.room_id = r.id
             WHERE b.check_out_date = CURRENT_DATE AND b.status = 'checked_in'
             ORDER BY b.id`
        );
        return result.rows;
    }
};

module.exports = BookingModel;
