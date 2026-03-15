const express = require('express');
const router = express.Router();
const StaffController = require('../controllers/staffController');

router.get('/', StaffController.getAll);
router.get('/active', StaffController.getActive);
router.get('/departments', StaffController.getDepartments);
router.get('/department/:department', StaffController.getByDepartment);
router.get('/:id', StaffController.getById);
router.get('/:id/schedule', StaffController.getSchedule);
router.post('/', StaffController.create);
router.post('/:id/schedule', StaffController.setSchedule);
router.put('/:id', StaffController.update);
router.delete('/:id', StaffController.delete);

module.exports = router;
