const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/Schedulecontroller');
const { protect } = require('../middlewares/authMiddleware');

// Configuration des horaires
router.post('/config', protect, scheduleController.saveScheduleConfig);
router.get('/config/:doctorId', scheduleController.getScheduleConfig);

// Gestion des jours de congé
router.post('/day-off', protect, scheduleController.markDayOff);
router.delete('/day-off/:id', protect, scheduleController.removeDayOff);
router.get('/days-off/:doctorId', scheduleController.getDaysOff);

// Génération des créneaux
router.get('/slots/:doctorId', scheduleController.generateTimeSlots);

module.exports = router;