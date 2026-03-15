const express = require('express');
const router = express.Router();
const RoomController = require('../controllers/roomController');

router.get('/', RoomController.getAll);
router.get('/available', RoomController.getAvailable);
router.get('/categories', RoomController.getCategories);
router.get('/statistics', RoomController.getStatistics);
router.get('/:id', RoomController.getById);
router.post('/', RoomController.create);
router.post('/categories', RoomController.createCategory);
router.put('/:id', RoomController.update);
router.patch('/:id/status', RoomController.updateStatus);
router.delete('/:id', RoomController.delete);

module.exports = router;
