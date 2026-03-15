const StaffModel = require('../models/staffModel');

const StaffController = {
    async getAll(req, res) {
        try {
            const staff = await StaffModel.getAll();
            res.json(staff);
        } catch (error) {
            console.error('Error fetching staff:', error);
            res.status(500).json({ error: 'Failed to fetch staff' });
        }
    },

    async getById(req, res) {
        try {
            const staff = await StaffModel.getById(req.params.id);
            if (!staff) {
                return res.status(404).json({ error: 'Staff not found' });
            }
            res.json(staff);
        } catch (error) {
            console.error('Error fetching staff:', error);
            res.status(500).json({ error: 'Failed to fetch staff' });
        }
    },

    async create(req, res) {
        try {
            const staff = await StaffModel.create(req.body);
            res.status(201).json(staff);
        } catch (error) {
            console.error('Error creating staff:', error);
            res.status(500).json({ error: 'Failed to create staff' });
        }
    },

    async update(req, res) {
        try {
            const staff = await StaffModel.update(req.params.id, req.body);
            if (!staff) {
                return res.status(404).json({ error: 'Staff not found' });
            }
            res.json(staff);
        } catch (error) {
            console.error('Error updating staff:', error);
            res.status(500).json({ error: 'Failed to update staff' });
        }
    },

    async delete(req, res) {
        try {
            await StaffModel.delete(req.params.id);
            res.json({ message: 'Staff deleted successfully' });
        } catch (error) {
            console.error('Error deleting staff:', error);
            res.status(500).json({ error: 'Failed to delete staff' });
        }
    },

    async getByDepartment(req, res) {
        try {
            const staff = await StaffModel.getByDepartment(req.params.department);
            res.json(staff);
        } catch (error) {
            console.error('Error fetching staff:', error);
            res.status(500).json({ error: 'Failed to fetch staff' });
        }
    },

    async getDepartments(req, res) {
        try {
            const departments = await StaffModel.getDepartments();
            res.json(departments);
        } catch (error) {
            console.error('Error fetching departments:', error);
            res.status(500).json({ error: 'Failed to fetch departments' });
        }
    },

    async getSchedule(req, res) {
        try {
            const { start, end } = req.query;
            const schedule = await StaffModel.getSchedule(req.params.id, start, end);
            res.json(schedule);
        } catch (error) {
            console.error('Error fetching schedule:', error);
            res.status(500).json({ error: 'Failed to fetch schedule' });
        }
    },

    async setSchedule(req, res) {
        try {
            const schedule = await StaffModel.setSchedule(req.params.id, req.body);
            res.json(schedule);
        } catch (error) {
            console.error('Error setting schedule:', error);
            res.status(500).json({ error: 'Failed to set schedule' });
        }
    },

    async getActive(req, res) {
        try {
            const staff = await StaffModel.getActive();
            res.json(staff);
        } catch (error) {
            console.error('Error fetching active staff:', error);
            res.status(500).json({ error: 'Failed to fetch staff' });
        }
    }
};

module.exports = StaffController;
