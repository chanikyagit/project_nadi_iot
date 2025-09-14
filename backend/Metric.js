const mongoose = require('mongoose');

const MetricSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  type: { type: String, required: true }, // e.g., heart_rate, spo2, temperature_c, bp_systolic
  value: { type: Number, required: true },
  unit: { type: String, default: '' },
  recordedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Metric', MetricSchema);
