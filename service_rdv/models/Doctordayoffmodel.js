const mongoose = require('mongoose');

const doctorDayOffSchema = new mongoose.Schema({
  doctorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    ref: 'User'
  },
  
  // Date du congé (jour entier)
  date: {
    type: Date,
    required: true
  },
  
  // Raison du congé (optionnel)
  reason: {
    type: String,
    default: ''
  },
  
  // Type de congé
  type: {
    type: String,
    enum: ['vacation', 'sick', 'personal', 'other'],
    default: 'vacation'
  }
  
}, { timestamps: true });

// Index pour éviter les doublons
doctorDayOffSchema.index({ doctorId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('DoctorDayOff', doctorDayOffSchema);