const express = require('express');
const router = express.Router();
const deviceAuth = require('./deviceAuth');
const Metric = require('./Metric'); // You will need to create this model as in your project setup

router.post('/', deviceAuth, async (req, res) => {
  try {
    const { sensors, timestamp } = req.body;
    const base = {
      userId: req.device.ownerUser || null,
      recordedAt: timestamp || Date.now()
    };
    const created = [];
    for (const key of Object.keys(sensors || {})) {
      created.push(await Metric.create({
        ...base,
        type: key,
        value: sensors[key],
        unit: key === 'temperature_c' ? 'C' : (key.startsWith('bp') ? 'mmHg' : '')
      }));
    }
    if (req.app.get('io')) {
      req.app.get('io').emit('device-data', { deviceId: req.device.deviceId, sensors, timestamp });
    }
    res.json({ ok: true, createdCount: created.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
