const Item = require('../models/Item');

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.userId) {
    return next();
  }
  return res.status(401).json({ message: 'Unauthorized. Please log in.' });
};

// Middleware to check if the authenticated user owns the item
const isItemOwner = async (req, res, next) => {
  try {
    const item = await Item.findOne({ _id: req.params.id, createdBy: req.session.userId });
    if (!item) {
      return res.status(403).json({ 
        message: 'Forbidden. You do not have permission to modify/delete this item or it does not exist.' 
      });
    }
    req.item = item; // Store item in request for routing use if needed
    next();
  } catch (error) {
    return res.status(500).json({ message: 'Authorization check failed', error: error.message });
  }
};

module.exports = {
  isAuthenticated,
  isItemOwner
};
