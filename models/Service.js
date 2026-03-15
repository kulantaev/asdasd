const db = require('../config/database');

class Service {
    // Получить все услуги
    static async getAll() {
        const result = await db.query(
            'SELECT * FROM services ORDER BY name'
        );
        return result.rows;
    }

    // Получить услугу по ID
    static async getById(id) {
        const result = await db.query(
            'SELECT * FROM services WHERE id = $1',
            [id]
        );
        return result.rows[0];
    }

    // Создать новую услугу
    static async create(data) {
        const { name, description, price, duration, category, is_active } = data;
        const result = await db.query(
            `INSERT INTO services (name, description, price, duration, category, is_active)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [name, description, price, duration, category, is_active !== false]
        );
        return result.rows[0];
    }

    // Обновить услугу
    static async update(id, data) {
        const { name, description, price, duration, category, is_active } = data;
        const result = await db.query(
            `UPDATE services 
             SET name = $1, description = $2, price = $3, duration = $4, 
                 category = $5, is_active = $6, updated_at = CURRENT_TIMESTAMP
             WHERE id = $7
             RETURNING *`,
            [name, description, price, duration, category, is_active, id]
        );
        return result.rows[0];
    }

    // Удалить услугу
    static async delete(id) {
        const result = await db.query(
            'DELETE FROM services WHERE id = $1 RETURNING *',
            [id]
        );
        return result.rows[0];
    }

    // Получить активные услуги
    static async getActive() {
        const result = await db.query(
            'SELECT * FROM services WHERE is_active = true ORDER BY name'
        );
        return result.rows;
    }

    // Получить услуги по категории
    static async getByCategory(category) {
        const result = await db.query(
            'SELECT * FROM services WHERE category = $1 ORDER BY name',
            [category]
        );
        return result.rows;
    }
}

module.exports = Service;
