const express = require('express');
const router = express.Router();

// Example device register route
router.post('/register', async (req, res) => {
  res.json({ message: 'Device registration not implemented yet' });
});

module.exports = router;
