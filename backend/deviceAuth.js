const Device = require('./Device');

module.exports = async function(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No device token' });
  const device = await Device.findOne({ token });
  if (!device) return res.status(401).json({ message: 'Invalid device token' });
  req.device = device;
  next();
};
