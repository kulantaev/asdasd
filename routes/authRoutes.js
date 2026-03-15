const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/check', authController.checkSession);
router.get('/users', requireAuth, requireAdmin, authController.getUsers);
router.post('/users', requireAuth, requireAdmin, authController.createUser);
router.put('/users/:id', requireAuth, requireAdmin, authController.updateUser);
router.delete('/users/:id', requireAuth, requireAdmin, authController.deleteUser);

module.exports = router;
