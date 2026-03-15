const pool = require('../config/database');

const StaffModel = {
    async getAll() {
        const result = await pool.query(
            'SELECT * FROM staff ORDER BY department, last_name, first_name'
        );
        return result.rows;
    },

    async getById(id) {
        const result = await pool.query(
            'SELECT * FROM staff WHERE id = $1',
            [id]
        );
        return result.rows[0];
    },

    async create(data) {
        const { last_name, first_name, middle_name, position, department, phone, email, hire_date, salary, is_active } = data;
        const result = await pool.query(
            `INSERT INTO staff (last_name, first_name, middle_name, position, department, phone, email, hire_date, salary, is_active)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
             RETURNING *`,
            [last_name, first_name, middle_name, position, department, phone, email, hire_date, salary, is_active !== false]
        );
        return result.rows[0];
    },

    async update(id, data) {
        const { last_name, first_name, middle_name, position, department, phone, email, hire_date, salary, is_active } = data;
        const result = await pool.query(
            `UPDATE staff SET 
                last_name = $1, first_name = $2, middle_name = $3, position = $4,
                department = $5, phone = $6, email = $7, hire_date = $8, salary = $9, is_active = $10
             WHERE id = $11
             RETURNING *`,
            [last_name, first_name, middle_name, position, department, phone, email, hire_date, salary, is_active, id]
        );
        return result.rows[0];
    },

    async delete(id) {
        await pool.query('DELETE FROM staff WHERE id = $1', [id]);
        return { success: true };
    },

    async getByDepartment(department) {
        const result = await pool.query(
            'SELECT * FROM staff WHERE department = $1 AND is_active = TRUE ORDER BY last_name, first_name',
            [department]
        );
        return result.rows;
    },

    async getDepartments() {
        const result = await pool.query(
            'SELECT DISTINCT department FROM staff ORDER BY department'
        );
        return result.rows.map(row => row.department);
    },

    async getSchedule(staffId, startDate, endDate) {
        const result = await pool.query(
            `SELECT * FROM staff_schedule 
             WHERE staff_id = $1 AND work_date BETWEEN $2 AND $3
             ORDER BY work_date`,
            [staffId, startDate, endDate]
        );
        return result.rows;
    },

    async setSchedule(staffId, scheduleData) {
        const { work_date, start_time, end_time, is_day_off } = scheduleData;
        
        // Check if schedule exists for this date
        const existing = await pool.query(
            'SELECT id FROM staff_schedule WHERE staff_id = $1 AND work_date = $2',
            [staffId, work_date]
        );
        
        if (existing.rows.length > 0) {
            const result = await pool.query(
                `UPDATE staff_schedule SET start_time = $1, end_time = $2, is_day_off = $3
                 WHERE staff_id = $4 AND work_date = $5
                 RETURNING *`,
                [start_time, end_time, is_day_off, staffId, work_date]
            );
            return result.rows[0];
        } else {
            const result = await pool.query(
                `INSERT INTO staff_schedule (staff_id, work_date, start_time, end_time, is_day_off)
                 VALUES ($1, $2, $3, $4, $5)
                 RETURNING *`,
                [staffId, work_date, start_time, end_time, is_day_off]
            );
            return result.rows[0];
        }
    },

    async getActive() {
        const result = await pool.query(
            'SELECT * FROM staff WHERE is_active = TRUE ORDER BY department, last_name'
        );
        return result.rows;
    }
};

module.exports = StaffModel;
