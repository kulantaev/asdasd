const express = require('express');
const router = express.Router();
const ReportController = require('../controllers/reportController');

router.get('/dashboard', ReportController.getDashboard);
router.get('/occupancy', ReportController.getOccupancyReport);
router.get('/revenue', ReportController.getRevenueReport);
router.get('/services', ReportController.getServicesReport);
router.get('/clients', ReportController.getClientReport);

module.exports = router;
