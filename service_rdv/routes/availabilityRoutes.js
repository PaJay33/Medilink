const express = require('express');
const router = express.Router();
const availabilityController = require('../controllers/availabilityController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/', protect, availabilityController.createAvailability);
router.get('/doctor/:doctorId', availabilityController.getDoctorAvailabilities);
router.delete('/:id', protect, availabilityController.deleteAvailability);
router.post('/check-slot', availabilityController.checkSlotAvailability);

module.exports = router;