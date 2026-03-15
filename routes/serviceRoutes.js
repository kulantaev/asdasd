const express = require('express');
const router = express.Router();
const ServiceController = require('../controllers/serviceController');

router.get('/', ServiceController.getAll);
router.get('/active', ServiceController.getActive);
router.get('/categories', ServiceController.getCategories);
router.get('/category/:category', ServiceController.getByCategory);
router.get('/:id', ServiceController.getById);
router.post('/', ServiceController.create);
router.put('/:id', ServiceController.update);
router.delete('/:id', ServiceController.delete);

module.exports = router;
