const DoctorScheduleConfig = require('../models/Doctorscheduleconfigmodel');
const DoctorDayOff = require('../models/Doctordayoffmodel');
const Appointment = require('../models/rdvModel');

// Créer ou mettre à jour la configuration du médecin
exports.saveScheduleConfig = async (req, res) => {
  const { doctorId, workingDays, workingHours, lunchBreak, appointmentDuration, allowEmergency } = req.body;

  try {
    // Vérifier si une config existe déjà
    let config = await DoctorScheduleConfig.findOne({ doctorId });

    if (config) {
      // Mettre à jour
      config.workingDays = workingDays;
      config.workingHours = workingHours;
      config.lunchBreak = lunchBreak;
      config.appointmentDuration = appointmentDuration;
      config.allowEmergency = allowEmergency;
      await config.save();
    } else {
      // Créer
      config = new DoctorScheduleConfig({
        doctorId,
        workingDays,
        workingHours,
        lunchBreak,
        appointmentDuration,
        allowEmergency
      });
      await config.save();
    }

    res.status(200).json({ success: true, data: config });
  } catch (error) {
    console.error('Erreur sauvegarde config:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Obtenir la configuration d'un médecin
exports.getScheduleConfig = async (req, res) => {
  try {
    const config = await DoctorScheduleConfig.findOne({ doctorId: req.params.doctorId });
    
    if (!config) {
      return res.status(404).json({ success: false, message: 'Configuration non trouvée' });
    }

    res.status(200).json({ success: true, data: config });
  } catch (error) {
    console.error('Erreur récupération config:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Marquer un jour comme congé
exports.markDayOff = async (req, res) => {
  const { doctorId, date, reason, type } = req.body;

  try {
    // Créer le congé
    const dayOff = new DoctorDayOff({
      doctorId,
      date: new Date(date),
      reason: reason || '',
      type: type || 'vacation'
    });

    await dayOff.save();
    res.status(201).json({ success: true, data: dayOff });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Ce jour est déjà marqué comme congé' });
    }
    console.error('Erreur marquage congé:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Retirer un jour de congé
exports.removeDayOff = async (req, res) => {
  try {
    const dayOff = await DoctorDayOff.findByIdAndDelete(req.params.id);
    
    if (!dayOff) {
      return res.status(404).json({ success: false, message: 'Congé non trouvé' });
    }

    res.status(200).json({ success: true, message: 'Congé retiré' });
  } catch (error) {
    console.error('Erreur suppression congé:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Obtenir tous les jours de congé d'un médecin
exports.getDaysOff = async (req, res) => {
  try {
    const daysOff = await DoctorDayOff.find({ 
      doctorId: req.params.doctorId,
      date: { $gte: new Date() } // Seulement les congés futurs
    }).sort({ date: 1 });

    res.status(200).json({ success: true, data: daysOff });
  } catch (error) {
    console.error('Erreur récupération congés:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// FONCTION PRINCIPALE : Générer les créneaux disponibles pour une date
exports.generateTimeSlots = async (req, res) => {
  const { doctorId } = req.params;
  const { date } = req.query; // Format: YYYY-MM-DD

  try {
    // 1. Récupérer la configuration du médecin
    const config = await DoctorScheduleConfig.findOne({ doctorId });
    if (!config) {
      return res.status(404).json({ success: false, message: 'Configuration non trouvée' });
    }

    // 2. Vérifier si c'est un jour de travail
    const selectedDate = new Date(date);
    const dayOfWeek = selectedDate.getDay();
    
    if (!config.workingDays.includes(dayOfWeek)) {
      return res.status(200).json({ success: true, data: [], message: 'Jour non travaillé' });
    }

    // 3. Vérifier si c'est un jour de congé
    const dayOff = await DoctorDayOff.findOne({
      doctorId,
      date: {
        $gte: new Date(selectedDate.setHours(0, 0, 0, 0)),
        $lt: new Date(selectedDate.setHours(23, 59, 59, 999))
      }
    });

    if (dayOff) {
      return res.status(200).json({ success: true, data: [], message: 'Jour de congé' });
    }

    // 4. Récupérer les RDV existants pour ce jour
    const appointments = await Appointment.find({
      doctorId,
      date: {
        $gte: new Date(date + 'T00:00:00'),
        $lt: new Date(date + 'T23:59:59')
      },
      status: { $ne: 'cancelled' }
    });

    // 5. Générer les créneaux
    const slots = generateSlots(config, date, appointments);

    res.status(200).json({ success: true, data: slots });
  } catch (error) {
    console.error('Erreur génération créneaux:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Fonction helper pour générer les créneaux
function generateSlots(config, dateStr, existingAppointments) {
  const slots = [];
  const selectedDate = new Date(dateStr);
  
  // Parse les heures de travail
  const [startHour, startMin] = config.workingHours.start.split(':').map(Number);
  const [endHour, endMin] = config.workingHours.end.split(':').map(Number);
  
  // Parse la pause déjeuner si activée
  let lunchStart = null, lunchEnd = null;
  if (config.lunchBreak.enabled) {
    const [lunchStartHour, lunchStartMin] = config.lunchBreak.start.split(':').map(Number);
    const [lunchEndHour, lunchEndMin] = config.lunchBreak.end.split(':').map(Number);
    lunchStart = lunchStartHour * 60 + lunchStartMin;
    lunchEnd = lunchEndHour * 60 + lunchEndMin;
  }

  const duration = config.appointmentDuration;
  let currentTime = startHour * 60 + startMin; // En minutes
  const endTime = endHour * 60 + endMin;

  const now = new Date();
  const isToday = selectedDate.toDateString() === now.toDateString();

  while (currentTime + duration <= endTime) {
    // Vérifier si c'est pendant la pause déjeuner
    if (lunchStart && lunchEnd && currentTime >= lunchStart && currentTime < lunchEnd) {
      currentTime += duration;
      continue;
    }

    // Créer le créneau
    const slotHour = Math.floor(currentTime / 60);
    const slotMin = currentTime % 60;
    
    const slotStart = new Date(selectedDate);
    slotStart.setHours(slotHour, slotMin, 0, 0);
    
    const slotEnd = new Date(slotStart);
    slotEnd.setMinutes(slotEnd.getMinutes() + duration);

    // Vérifier si le créneau est dans le passé
    const isPast = isToday && slotStart < now;

    // Vérifier si un RDV existe déjà
    const hasAppointment = existingAppointments.some(apt => {
      const aptStart = new Date(apt.date);
      const aptEnd = new Date(aptStart);
      aptEnd.setMinutes(aptEnd.getMinutes() + duration);
      
      return (
        (slotStart >= aptStart && slotStart < aptEnd) ||
        (slotEnd > aptStart && slotEnd <= aptEnd) ||
        (slotStart <= aptStart && slotEnd >= aptEnd)
      );
    });

    slots.push({
      start: slotStart.toISOString(),
      end: slotEnd.toISOString(),
      isAvailable: !isPast && !hasAppointment,
      isPast,
      hasAppointment
    });

    currentTime += duration;
  }

  return slots;
}

module.exports = exports;