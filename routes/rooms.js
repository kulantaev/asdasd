const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');

// GET /api/rooms - Получить все комнаты
router.get('/', roomController.getAll);

// GET /api/rooms/available - Получить свободные комнаты
router.get('/available', roomController.getAvailable);

// GET /api/rooms/:id - Получить комнату по ID
router.get('/:id', roomController.getById);

// POST /api/rooms - Создать комнату
router.post('/', roomController.create);

// PUT /api/rooms/:id - Обновить комнату
router.put('/:id', roomController.update);

// PATCH /api/rooms/:id/status - Обновить статус комнаты
router.patch('/:id/status', roomController.updateStatus);

// DELETE /api/rooms/:id - Удалить комнату
router.delete('/:id', roomController.delete);

module.exports = router;
