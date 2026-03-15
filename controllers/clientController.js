const ClientModel = require('../models/clientModel');

const ClientController = {
    async getAll(req, res) {
        try {
            const clients = await ClientModel.getAll();
            res.json(clients);
        } catch (error) {
            console.error('Error fetching clients:', error);
            res.status(500).json({ error: 'Failed to fetch clients' });
        }
    },

    async getById(req, res) {
        try {
            const client = await ClientModel.getById(req.params.id);
            if (!client) {
                return res.status(404).json({ error: 'Client not found' });
            }
            res.json(client);
        } catch (error) {
            console.error('Error fetching client:', error);
            res.status(500).json({ error: 'Failed to fetch client' });
        }
    },

    async create(req, res) {
        try {
            const client = await ClientModel.create(req.body);
            res.status(201).json(client);
        } catch (error) {
            console.error('Error creating client:', error);
            res.status(500).json({ error: 'Failed to create client' });
        }
    },

    async update(req, res) {
        try {
            const client = await ClientModel.update(req.params.id, req.body);
            if (!client) {
                return res.status(404).json({ error: 'Client not found' });
            }
            res.json(client);
        } catch (error) {
            console.error('Error updating client:', error);
            res.status(500).json({ error: 'Failed to update client' });
        }
    },

    async delete(req, res) {
        try {
            await ClientModel.delete(req.params.id);
            res.json({ message: 'Client deleted successfully' });
        } catch (error) {
            console.error('Error deleting client:', error);
            res.status(500).json({ error: 'Failed to delete client' });
        }
    },

    async search(req, res) {
        try {
            const clients = await ClientModel.search(req.query.q);
            res.json(clients);
        } catch (error) {
            console.error('Error searching clients:', error);
            res.status(500).json({ error: 'Failed to search clients' });
        }
    },

    async getBookings(req, res) {
        try {
            const bookings = await ClientModel.getBookings(req.params.id);
            res.json(bookings);
        } catch (error) {
            console.error('Error fetching client bookings:', error);
            res.status(500).json({ error: 'Failed to fetch bookings' });
        }
    }
};

module.exports = ClientController;
