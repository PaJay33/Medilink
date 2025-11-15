const Availability = require('../models/availabilityModel');

// Créer une disponibilité
exports.createAvailability = async (req, res) => {
  const { doctorId, type, startDate, endDate, recurringDays, reason, isRecurring } = req.body;

  try {
    const availability = new Availability({
      doctorId,
      type,
      startDate,
      endDate,
      recurringDays: recurringDays || [],
      reason: reason || '',
      isRecurring: isRecurring || false
    });

    await availability.save();
    res.status(201).json({ success: true, data: availability });
  } catch (error) {
    console.error('Erreur création disponibilité:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Obtenir les disponibilités d'un médecin
exports.getDoctorAvailabilities = async (req, res) => {
  try {
    const availabilities = await Availability.find({ 
      doctorId: req.params.doctorId 
    }).sort({ startDate: 1 });
    
    res.status(200).json({ success: true, data: availabilities });
  } catch (error) {
    console.error('Erreur récupération disponibilités:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Supprimer une disponibilité
exports.deleteAvailability = async (req, res) => {
  try {
    const availability = await Availability.findByIdAndDelete(req.params.id);
    
    if (!availability) {
      return res.status(404).json({ success: false, message: 'Availability not found' });
    }
    
    res.status(200).json({ success: true, message: 'Deleted' });
  } catch (error) {
    console.error('Erreur suppression disponibilité:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Vérifier si un créneau est disponible
exports.checkSlotAvailability = async (req, res) => {
  const { doctorId, startTime, endTime } = req.body;

  try {
    const start = new Date(startTime);
    const end = new Date(endTime);

    // Vérifier les conflits
    const conflicts = await Availability.find({
      doctorId,
      $or: [
        { type: 'pause', startDate: { $lte: end }, endDate: { $gte: start } },
        { type: 'conge', startDate: { $lte: end }, endDate: { $gte: start } }
      ]
    });

    const isAvailable = conflicts.length === 0;
    
    res.status(200).json({ 
      success: true, 
      isAvailable,
      conflicts: conflicts.length > 0 ? conflicts : []
    });
  } catch (error) {
    console.error('Erreur vérification disponibilité:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};