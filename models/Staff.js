const db = require('../config/database');

class Staff {
    // Получить весь персонал
    static async getAll() {
        const result = await db.query(
            'SELECT * FROM staff ORDER BY last_name, first_name'
        );
        return result.rows;
    }

    // Получить сотрудника по ID
    static async getById(id) {
        const result = await db.query(
            'SELECT * FROM staff WHERE id = $1',
            [id]
        );
        return result.rows[0];
    }

    // Создать нового сотрудника
    static async create(data) {
        const { last_name, first_name, position, department, phone, email, salary, hire_date } = data;
        const result = await db.query(
            `INSERT INTO staff (last_name, first_name, position, department, phone, email, salary, hire_date)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [last_name, first_name, position, department, phone, email, salary, hire_date]
        );
        return result.rows[0];
    }

    // Обновить сотрудника
    static async update(id, data) {
        const { last_name, first_name, position, department, phone, email, salary, hire_date } = data;
        const result = await db.query(
            `UPDATE staff 
             SET last_name = $1, first_name = $2, position = $3, department = $4, 
                 phone = $5, email = $6, salary = $7, hire_date = $8, updated_at = CURRENT_TIMESTAMP
             WHERE id = $9
             RETURNING *`,
            [last_name, first_name, position, department, phone, email, salary, hire_date, id]
        );
        return result.rows[0];
    }

    // Удалить сотрудника
    static async delete(id) {
        const result = await db.query(
            'DELETE FROM staff WHERE id = $1 RETURNING *',
            [id]
        );
        return result.rows[0];
    }

    // Получить сотрудников по отделу
    static async getByDepartment(department) {
        const result = await db.query(
            'SELECT * FROM staff WHERE department = $1 ORDER BY last_name',
            [department]
        );
        return result.rows;
    }

    // Поиск сотрудников
    static async search(query) {
        const result = await db.query(
            `SELECT * FROM staff 
             WHERE last_name ILIKE $1 OR first_name ILIKE $1 OR position ILIKE $1
             ORDER BY last_name`,
            [`%${query}%`]
        );
        return result.rows;
    }
}

module.exports = Staff;
