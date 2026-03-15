const ServiceModel = require('../models/serviceModel');

const ServiceController = {
    async getAll(req, res) {
        try {
            const services = await ServiceModel.getAll();
            res.json(services);
        } catch (error) {
            console.error('Error fetching services:', error);
            res.status(500).json({ error: 'Failed to fetch services' });
        }
    },

    async getById(req, res) {
        try {
            const service = await ServiceModel.getById(req.params.id);
            if (!service) {
                return res.status(404).json({ error: 'Service not found' });
            }
            res.json(service);
        } catch (error) {
            console.error('Error fetching service:', error);
            res.status(500).json({ error: 'Failed to fetch service' });
        }
    },

    async create(req, res) {
        try {
            const service = await ServiceModel.create(req.body);
            res.status(201).json(service);
        } catch (error) {
            console.error('Error creating service:', error);
            res.status(500).json({ error: 'Failed to create service' });
        }
    },

    async update(req, res) {
        try {
            const service = await ServiceModel.update(req.params.id, req.body);
            if (!service) {
                return res.status(404).json({ error: 'Service not found' });
            }
            res.json(service);
        } catch (error) {
            console.error('Error updating service:', error);
            res.status(500).json({ error: 'Failed to update service' });
        }
    },

    async delete(req, res) {
        try {
            await ServiceModel.delete(req.params.id);
            res.json({ message: 'Service deleted successfully' });
        } catch (error) {
            console.error('Error deleting service:', error);
            res.status(500).json({ error: 'Failed to delete service' });
        }
    },

    async getByCategory(req, res) {
        try {
            const services = await ServiceModel.getByCategory(req.params.category);
            res.json(services);
        } catch (error) {
            console.error('Error fetching services:', error);
            res.status(500).json({ error: 'Failed to fetch services' });
        }
    },

    async getCategories(req, res) {
        try {
            const categories = await ServiceModel.getCategories();
            res.json(categories);
        } catch (error) {
            console.error('Error fetching categories:', error);
            res.status(500).json({ error: 'Failed to fetch categories' });
        }
    },

    async getActive(req, res) {
        try {
            const services = await ServiceModel.getActive();
            res.json(services);
        } catch (error) {
            console.error('Error fetching active services:', error);
            res.status(500).json({ error: 'Failed to fetch services' });
        }
    }
};

module.exports = ServiceController;
