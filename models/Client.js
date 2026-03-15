const db = require('../config/database');

class Client {
    // Получить всех клиентов
    static async getAll() {
        const result = await db.query(
            'SELECT * FROM clients ORDER BY created_at DESC'
        );
        return result.rows;
    }

    // Получить клиента по ID
    static async getById(id) {
        const result = await db.query(
            'SELECT * FROM clients WHERE id = $1',
            [id]
        );
        return result.rows[0];
    }

    // Создать нового клиента
    static async create(data) {
        const { last_name, first_name, middle_name, phone, email, passport_number, birth_date, address } = data;
        const result = await db.query(
            `INSERT INTO clients (last_name, first_name, middle_name, phone, email, passport_number, birth_date, address)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [last_name, first_name, middle_name, phone, email, passport_number, birth_date, address]
        );
        return result.rows[0];
    }

    // Обновить клиента
    static async update(id, data) {
        const { last_name, first_name, middle_name, phone, email, passport_number, birth_date, address } = data;
        const result = await db.query(
            `UPDATE clients 
             SET last_name = $1, first_name = $2, middle_name = $3, phone = $4, 
                 email = $5, passport_number = $6, birth_date = $7, address = $8, updated_at = CURRENT_TIMESTAMP
             WHERE id = $9
             RETURNING *`,
            [last_name, first_name, middle_name, phone, email, passport_number, birth_date, address, id]
        );
        return result.rows[0];
    }

    // Удалить клиента
    static async delete(id) {
        const result = await db.query(
            'DELETE FROM clients WHERE id = $1 RETURNING *',
            [id]
        );
        return result.rows[0];
    }

    // Поиск клиентов
    static async search(query) {
        const result = await db.query(
            `SELECT * FROM clients 
             WHERE last_name ILIKE $1 OR first_name ILIKE $1 OR phone ILIKE $1 OR email ILIKE $1
             ORDER BY last_name`,
            [`%${query}%`]
        );
        return result.rows;
    }

    // Получить бронирования клиента
    static async getBookings(clientId) {
        const result = await db.query(
            `SELECT b.*, r.room_number 
             FROM bookings b
             JOIN rooms r ON b.room_id = r.id
             WHERE b.client_id = $1
             ORDER BY b.check_in_date DESC`,
            [clientId]
        );
        return result.rows;
    }
}

module.exports = Client;
