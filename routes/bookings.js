const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

// GET /api/bookings - Получить все бронирования
router.get('/', bookingController.getAll);

// GET /api/bookings/stats - Получить статистику
router.get('/stats', bookingController.getStats);

// GET /api/bookings/range - Получить бронирования за период
router.get('/range', bookingController.getByDateRange);

// GET /api/bookings/status/:status - Получить бронирования по статусу
router.get('/status/:status', bookingController.getByStatus);

// GET /api/bookings/:id - Получить бронирование по ID
router.get('/:id', bookingController.getById);

// POST /api/bookings - Создать бронирование
router.post('/', bookingController.create);

// PUT /api/bookings/:id - Обновить бронирование
router.put('/:id', bookingController.update);

// DELETE /api/bookings/:id - Удалить бронирование
router.delete('/:id', bookingController.delete);

module.exports = router;
