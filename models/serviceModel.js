const pool = require('../config/database');

const ServiceModel = {
    async getAll() {
        const result = await pool.query(
            'SELECT * FROM services ORDER BY category, name'
        );
        return result.rows;
    },

    async getById(id) {
        const result = await pool.query(
            'SELECT * FROM services WHERE id = $1',
            [id]
        );
        return result.rows[0];
    },

    async create(data) {
        const { name, category, description, price, duration, is_active } = data;
        const result = await pool.query(
            `INSERT INTO services (name, category, description, price, duration, is_active)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [name, category, description, price, duration, is_active !== false]
        );
        return result.rows[0];
    },

    async update(id, data) {
        const { name, category, description, price, duration, is_active } = data;
        const result = await pool.query(
            `UPDATE services SET 
                name = $1, category = $2, description = $3, price = $4,
                duration = $5, is_active = $6
             WHERE id = $7
             RETURNING *`,
            [name, category, description, price, duration, is_active, id]
        );
        return result.rows[0];
    },

    async delete(id) {
        await pool.query('DELETE FROM services WHERE id = $1', [id]);
        return { success: true };
    },

    async getByCategory(category) {
        const result = await pool.query(
            'SELECT * FROM services WHERE category = $1 AND is_active = TRUE ORDER BY name',
            [category]
        );
        return result.rows;
    },

    async getCategories() {
        const result = await pool.query(
            'SELECT DISTINCT category FROM services ORDER BY category'
        );
        return result.rows.map(row => row.category);
    },

    async getActive() {
        const result = await pool.query(
            'SELECT * FROM services WHERE is_active = TRUE ORDER BY category, name'
        );
        return result.rows;
    }
};

module.exports = ServiceModel;
