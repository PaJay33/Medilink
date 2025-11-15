const mongoose = require('mongoose');

const doctorScheduleConfigSchema = new mongoose.Schema({
  doctorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    ref: 'User',
    unique: true // Un seul config par médecin
  },
  
  // Jours de travail (0 = Dimanche, 1 = Lundi, ..., 6 = Samedi)
  workingDays: [{
    type: Number,
    min: 0,
    max: 6
  }],
  
  // Horaires de travail par défaut
  workingHours: {
    start: { type: String, required: true }, // Format "08:00"
    end: { type: String, required: true }    // Format "18:00"
  },
  
  // Pause déjeuner
  lunchBreak: {
    enabled: { type: Boolean, default: false },
    start: { type: String },  // Format "12:00"
    end: { type: String }      // Format "14:00"
  },
  
  // Durée d'un rendez-vous en minutes
  appointmentDuration: {
    type: Number,
    default: 30,
    enum: [15, 30, 45, 60]
  },
  
  // Permettre les rendez-vous d'urgence
  allowEmergency: {
    type: Boolean,
    default: true
  }
  
}, { timestamps: true });

module.exports = mongoose.model('DoctorScheduleConfig', doctorScheduleConfigSchema);