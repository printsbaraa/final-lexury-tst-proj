const express = require('express');
const router = express.Router();
const Item = require('../models/Item');
const { isAuthenticated } = require('../middleware/auth');

// GET /api/items - Retrieve all perfumes with server-side filtering and sorting
router.get('/', async (req, res) => {
  try {
    const { search, sortBy, priceMin, priceMax } = req.query;
    const query = {};

    // Server-side filtering
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (priceMin || priceMax) {
      query.price = {};
      if (priceMin) query.price.$gte = Number(priceMin);
      if (priceMax) query.price.$lte = Number(priceMax);
    }

    // Server-side sorting
    let sortOptions = { createdAt: -1 }; // default: newest first
    if (sortBy === 'priceAsc') sortOptions = { price: 1 };
    if (sortBy === 'priceDesc') sortOptions = { price: -1 };
    if (sortBy === 'nameAsc') sortOptions = { name: 1 };
    if (sortBy === 'nameDesc') sortOptions = { name: -1 };

    const items = await Item.find(query).populate('createdBy', 'username email').sort(sortOptions);
    return res.status(200).json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Server error retrieving perfumes', error: error.message });
  }
});

// POST /api/items - Create a new perfume (authenticated)
router.post('/', isAuthenticated, async (req, res) => {
  try {
    const { name, description, price, imageUrl } = req.body;
    if (!name || !description || price === undefined) {
      return res.status(400).json({ message: 'Name, description, and price are required' });
    }

    const newItem = new Item({
      name,
      description,
      price: Number(price),
      imageUrl: imageUrl || '',
      createdBy: req.session.userId
    });

    await newItem.save();
    return res.status(201).json(newItem);
  } catch (error) {
    return res.status(500).json({ message: 'Server error creating perfume', error: error.message });
  }
});

// PUT /api/items/:id - Update a perfume (enforce strict ownership check)
router.put('/:id', isAuthenticated, async (req, res) => {
  try {
    const { name, description, price, imageUrl } = req.body;

    // Enforce Mongoose query condition checking if item matches id AND creator is the logged-in user
    const item = await Item.findOne({ _id: req.params.id, createdBy: req.session.userId });
    if (!item) {
      return res.status(403).json({ 
        message: 'Forbidden. You do not own this item or the item does not exist.' 
      });
    }

    if (name) item.name = name;
    if (description) item.description = description;
    if (price !== undefined) item.price = Number(price);
    if (imageUrl !== undefined) item.imageUrl = imageUrl;

    await item.save();
    return res.status(200).json(item);
  } catch (error) {
    return res.status(500).json({ message: 'Server error updating perfume', error: error.message });
  }
});

// DELETE /api/items/:id - Delete a perfume (enforce strict ownership check)
router.delete('/:id', isAuthenticated, async (req, res) => {
  try {
    // Enforce Mongoose query condition checking if item matches id AND creator is the logged-in user
    const item = await Item.findOne({ _id: req.params.id, createdBy: req.session.userId });
    if (!item) {
      return res.status(403).json({ 
        message: 'Forbidden. You do not own this item or the item does not exist.' 
      });
    }

    await Item.deleteOne({ _id: req.params.id, createdBy: req.session.userId });
    return res.status(200).json({ message: 'Perfume successfully deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error deleting perfume', error: error.message });
  }
});

module.exports = router;
