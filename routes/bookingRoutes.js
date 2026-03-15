const express = require('express');
const router = express.Router();
const BookingController = require('../controllers/bookingController');

router.get('/', BookingController.getAll);
router.get('/arrivals/today', BookingController.getTodayArrivals);
router.get('/departures/today', BookingController.getTodayDepartures);
router.get('/range', BookingController.getByDateRange);
router.get('/:id', BookingController.getById);
router.get('/:id/services', BookingController.getServices);
router.post('/', BookingController.create);
router.post('/:id/services', BookingController.addService);
router.put('/:id', BookingController.update);
router.patch('/:id/status', BookingController.updateStatus);
router.delete('/:id', BookingController.delete);
router.delete('/:id/services/:serviceId', BookingController.removeService);

module.exports = router;
