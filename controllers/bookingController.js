const BookingModel = require('../models/bookingModel');

const BookingController = {
    async getAll(req, res) {
        try {
            const bookings = await BookingModel.getAll();
            res.json(bookings);
        } catch (error) {
            console.error('Error fetching bookings:', error);
            res.status(500).json({ error: 'Failed to fetch bookings' });
        }
    },

    async getById(req, res) {
        try {
            const booking = await BookingModel.getById(req.params.id);
            if (!booking) {
                return res.status(404).json({ error: 'Booking not found' });
            }
            res.json(booking);
        } catch (error) {
            console.error('Error fetching booking:', error);
            res.status(500).json({ error: 'Failed to fetch booking' });
        }
    },

    async create(req, res) {
        try {
            const booking = await BookingModel.create(req.body);
            res.status(201).json(booking);
        } catch (error) {
            console.error('Error creating booking:', error);
            res.status(500).json({ error: 'Failed to create booking' });
        }
    },

    async update(req, res) {
        try {
            const booking = await BookingModel.update(req.params.id, req.body);
            if (!booking) {
                return res.status(404).json({ error: 'Booking not found' });
            }
            res.json(booking);
        } catch (error) {
            console.error('Error updating booking:', error);
            res.status(500).json({ error: 'Failed to update booking' });
        }
    },

    async updateStatus(req, res) {
        try {
            const booking = await BookingModel.updateStatus(req.params.id, req.body.status);
            if (!booking) {
                return res.status(404).json({ error: 'Booking not found' });
            }
            res.json(booking);
        } catch (error) {
            console.error('Error updating booking status:', error);
            res.status(500).json({ error: 'Failed to update status' });
        }
    },

    async delete(req, res) {
        try {
            await BookingModel.delete(req.params.id);
            res.json({ message: 'Booking deleted successfully' });
        } catch (error) {
            console.error('Error deleting booking:', error);
            res.status(500).json({ error: 'Failed to delete booking' });
        }
    },

    async getByDateRange(req, res) {
        try {
            const { start, end } = req.query;
            const bookings = await BookingModel.getByDateRange(start, end);
            res.json(bookings);
        } catch (error) {
            console.error('Error fetching bookings by date:', error);
            res.status(500).json({ error: 'Failed to fetch bookings' });
        }
    },

    async getServices(req, res) {
        try {
            const services = await BookingModel.getServices(req.params.id);
            res.json(services);
        } catch (error) {
            console.error('Error fetching booking services:', error);
            res.status(500).json({ error: 'Failed to fetch services' });
        }
    },

    async addService(req, res) {
        try {
            const service = await BookingModel.addService(req.params.id, req.body);
            res.status(201).json(service);
        } catch (error) {
            console.error('Error adding service:', error);
            res.status(500).json({ error: 'Failed to add service' });
        }
    },

    async removeService(req, res) {
        try {
            await BookingModel.removeService(req.params.serviceId);
            res.json({ message: 'Service removed successfully' });
        } catch (error) {
            console.error('Error removing service:', error);
            res.status(500).json({ error: 'Failed to remove service' });
        }
    },

    async getTodayArrivals(req, res) {
        try {
            const arrivals = await BookingModel.getTodayArrivals();
            res.json(arrivals);
        } catch (error) {
            console.error('Error fetching arrivals:', error);
            res.status(500).json({ error: 'Failed to fetch arrivals' });
        }
    },

    async getTodayDepartures(req, res) {
        try {
            const departures = await BookingModel.getTodayDepartures();
            res.json(departures);
        } catch (error) {
            console.error('Error fetching departures:', error);
            res.status(500).json({ error: 'Failed to fetch departures' });
        }
    }
};

module.exports = BookingController;
