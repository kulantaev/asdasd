const RoomModel = require('../models/roomModel');

const RoomController = {
    async getAll(req, res) {
        try {
            const rooms = await RoomModel.getAll();
            res.json(rooms);
        } catch (error) {
            console.error('Error fetching rooms:', error);
            res.status(500).json({ error: 'Failed to fetch rooms' });
        }
    },

    async getById(req, res) {
        try {
            const room = await RoomModel.getById(req.params.id);
            if (!room) {
                return res.status(404).json({ error: 'Room not found' });
            }
            res.json(room);
        } catch (error) {
            console.error('Error fetching room:', error);
            res.status(500).json({ error: 'Failed to fetch room' });
        }
    },

    async create(req, res) {
        try {
            const room = await RoomModel.create(req.body);
            res.status(201).json(room);
        } catch (error) {
            console.error('Error creating room:', error);
            res.status(500).json({ error: 'Failed to create room' });
        }
    },

    async update(req, res) {
        try {
            const room = await RoomModel.update(req.params.id, req.body);
            if (!room) {
                return res.status(404).json({ error: 'Room not found' });
            }
            res.json(room);
        } catch (error) {
            console.error('Error updating room:', error);
            res.status(500).json({ error: 'Failed to update room' });
        }
    },

    async updateStatus(req, res) {
        try {
            const room = await RoomModel.updateStatus(req.params.id, req.body.status);
            if (!room) {
                return res.status(404).json({ error: 'Room not found' });
            }
            res.json(room);
        } catch (error) {
            console.error('Error updating room status:', error);
            res.status(500).json({ error: 'Failed to update status' });
        }
    },

    async delete(req, res) {
        try {
            await RoomModel.delete(req.params.id);
            res.json({ message: 'Room deleted successfully' });
        } catch (error) {
            console.error('Error deleting room:', error);
            res.status(500).json({ error: 'Failed to delete room' });
        }
    },

    async getAvailable(req, res) {
        try {
            const { checkIn, checkOut } = req.query;
            const rooms = await RoomModel.getAvailable(checkIn, checkOut);
            res.json(rooms);
        } catch (error) {
            console.error('Error fetching available rooms:', error);
            res.status(500).json({ error: 'Failed to fetch rooms' });
        }
    },

    async getCategories(req, res) {
        try {
            const categories = await RoomModel.getCategories();
            res.json(categories);
        } catch (error) {
            console.error('Error fetching categories:', error);
            res.status(500).json({ error: 'Failed to fetch categories' });
        }
    },

    async createCategory(req, res) {
        try {
            const category = await RoomModel.createCategory(req.body);
            res.status(201).json(category);
        } catch (error) {
            console.error('Error creating category:', error);
            res.status(500).json({ error: 'Failed to create category' });
        }
    },

    async getStatistics(req, res) {
        try {
            const stats = await RoomModel.getStatistics();
            res.json(stats);
        } catch (error) {
            console.error('Error fetching statistics:', error);
            res.status(500).json({ error: 'Failed to fetch statistics' });
        }
    }
};

module.exports = RoomController;
