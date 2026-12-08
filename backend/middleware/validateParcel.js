function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (!destinationCity || typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({ success: false, message: 'destinationCity is required.' });
  }

  const numericWeight = Number(weightKg);
  if (Number.isNaN(numericWeight) || numericWeight <= 0) {
    return res.status(400).json({ success: false, message: 'weightKg must be a positive number.' });
  }

  if (!['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express.' });
  }

  next();
}

module.exports = validateParcel;
