const pool = require('../config/database');

class Payment {
    static async findAll(filters = {}) {
        let query = `
            SELECT p.*, b.check_in_date, b.check_out_date,
                   c.first_name, c.last_name,
                   r.room_number,
                   u.full_name as created_by_name
            FROM payments p
            JOIN bookings b ON p.booking_id = b.id
            JOIN clients c ON b.client_id = c.id
            JOIN rooms r ON b.room_id = r.id
            LEFT JOIN users u ON p.created_by = u.id
            WHERE 1=1
        `;
        const values = [];
        let paramIndex = 1;

        if (filters.booking_id) {
            query += ` AND p.booking_id = $${paramIndex++}`;
            values.push(filters.booking_id);
        }
        if (filters.date_from) {
            query += ` AND p.payment_date >= $${paramIndex++}`;
            values.push(filters.date_from);
        }
        if (filters.date_to) {
            query += ` AND p.payment_date <= $${paramIndex++}`;
            values.push(filters.date_to);
        }
        if (filters.payment_method) {
            query += ` AND p.payment_method = $${paramIndex++}`;
            values.push(filters.payment_method);
        }

        query += ' ORDER BY p.payment_date DESC';

        if (filters.limit) {
            query += ` LIMIT $${paramIndex++}`;
            values.push(filters.limit);
        }

        const result = await pool.query(query, values);
        return result.rows;
    }

    static async findById(id) {
        const result = await pool.query(
            `SELECT p.*, b.check_in_date, b.check_out_date, b.total_price as booking_total,
                    c.first_name, c.last_name, c.phone as client_phone,
                    r.room_number,
                    u.full_name as created_by_name
             FROM payments p
             JOIN bookings b ON p.booking_id = b.id
             JOIN clients c ON b.client_id = c.id
             JOIN rooms r ON b.room_id = r.id
             LEFT JOIN users u ON p.created_by = u.id
             WHERE p.id = $1`,
            [id]
        );
        return result.rows[0];
    }

    static async create(data) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Generate receipt number
            const receiptResult = await client.query(
                "SELECT CONCAT('RCP-', TO_CHAR(NOW(), 'YYYYMMDD'), '-', LPAD(NEXTVAL('payments_id_seq')::TEXT, 6, '0')) as receipt_number"
            );
            const receiptNumber = data.receipt_number || receiptResult.rows[0].receipt_number;

            const result = await client.query(
                `INSERT INTO payments (booking_id, amount, payment_method, receipt_number, notes, created_by)
                 VALUES ($1, $2, $3, $4, $5, $6)
                 RETURNING *`,
                [data.booking_id, data.amount, data.payment_method, receiptNumber, 
                 data.notes, data.created_by]
            );

            // Check if booking is fully paid
            const paymentsSum = await client.query(
                'SELECT COALESCE(SUM(amount), 0) as total_paid FROM payments WHERE booking_id = $1',
                [data.booking_id]
            );
            
            const booking = await client.query(
                'SELECT total_price FROM bookings WHERE id = $1',
                [data.booking_id]
            );

            if (paymentsSum.rows[0].total_paid >= booking.rows[0].total_price) {
                await client.query(
                    'UPDATE bookings SET payment_status = $1 WHERE id = $2',
                    ['paid', data.booking_id]
                );
            } else if (paymentsSum.rows[0].total_paid > 0) {
                await client.query(
                    'UPDATE bookings SET payment_status = $1 WHERE id = $2',
                    ['partial', data.booking_id]
                );
            }

            await client.query('COMMIT');
            return result.rows[0];
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    static async getBookingPayments(bookingId) {
        const result = await pool.query(
            `SELECT p.*, u.full_name as created_by_name
             FROM payments p
             LEFT JOIN users u ON p.created_by = u.id
             WHERE p.booking_id = $1
             ORDER BY p.payment_date DESC`,
            [bookingId]
        );
        return result.rows;
    }

    static async getBookingBalance(bookingId) {
        const result = await pool.query(
            `SELECT b.total_price, 
                    COALESCE(SUM(p.amount), 0) as total_paid,
                    b.total_price - COALESCE(SUM(p.amount), 0) as balance
             FROM bookings b
             LEFT JOIN payments p ON b.id = p.booking_id
             WHERE b.id = $1
             GROUP BY b.id, b.total_price`,
            [bookingId]
        );
        return result.rows[0];
    }

    static async delete(id) {
        const result = await pool.query('DELETE FROM payments WHERE id = $1 RETURNING id', [id]);
        return result.rows[0];
    }

    static async getStatistics(dateFrom, dateTo) {
        let query = `
            SELECT 
                COUNT(*) as total_transactions,
                COALESCE(SUM(amount), 0) as total_amount,
                COALESCE(AVG(amount), 0)::DECIMAL(10,2) as avg_amount,
                payment_method,
                COUNT(*) as method_count
            FROM payments
            WHERE 1=1
        `;
        const values = [];
        let paramIndex = 1;

        if (dateFrom) {
            query += ` AND payment_date >= $${paramIndex++}`;
            values.push(dateFrom);
        }
        if (dateTo) {
            query += ` AND payment_date <= $${paramIndex++}`;
            values.push(dateTo);
        }

        query += ' GROUP BY payment_method';

        const result = await pool.query(query, values);
        return result.rows;
    }
}

module.exports = Payment;
