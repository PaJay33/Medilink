const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  doctorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    ref: 'User'
  },
  type: { 
    type: String, 
    enum: ['working_hours', 'pause', 'conge', 'urgence'], 
    required: true 
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  recurringDays: [{ 
    type: Number,
    min: 0, 
    max: 6 
  }],
  reason: { type: String, default: '' },
  isRecurring: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Availability', availabilitySchema);