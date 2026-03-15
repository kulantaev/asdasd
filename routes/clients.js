const express = require('express');
const router = express.Router();
const clientController = require('../controllers/clientController');

// GET /api/clients - Получить всех клиентов
router.get('/', clientController.getAll);

// GET /api/clients/search - Поиск клиентов
router.get('/search', clientController.search);

// GET /api/clients/:id - Получить клиента по ID
router.get('/:id', clientController.getById);

// GET /api/clients/:id/bookings - Получить бронирования клиента
router.get('/:id/bookings', clientController.getBookings);

// POST /api/clients - Создать клиента
router.post('/', clientController.create);

// PUT /api/clients/:id - Обновить клиента
router.put('/:id', clientController.update);

// DELETE /api/clients/:id - Удалить клиента
router.delete('/:id', clientController.delete);

module.exports = router;
