const mongoose = require('mongoose');
const User = require('./models/User');
const Item = require('./models/Item');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/perfume-catalog';

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding.');

    // Clear existing data
    await User.deleteMany({});
    await Item.deleteMany({});
    console.log('Cleared existing database collections.');

    // Create a default curator user
    const defaultUser = new User({
      username: 'AuraCurator',
      email: 'curator@aura.com',
      password: 'password123' // Hashes automatically via user schema hook
    });

    const savedUser = await defaultUser.save();
    console.log(`Created default curator: ${savedUser.email} (ID: ${savedUser._id})`);

    // Array of luxury perfumes
    const perfumes = [
      {
        name: 'Oud Imperial',
        description: 'A deep, hypnotic blend of premium Cambodi Oud, damask rose, and rich tobacco notes. Perfect for evening sophistication.',
        price: 295.00,
        imageUrl: '',
        createdBy: savedUser._id
      },
      {
        name: 'Santal Nectar',
        description: 'Creamy Australian sandalwood balanced with warm amber, sweet vanilla, and a touch of spiced cardamom.',
        price: 240.00,
        imageUrl: '',
        createdBy: savedUser._id
      },
      {
        name: 'Bergamote Sauvage',
        description: 'A vibrant blast of hand-picked Calabrian bergamot, fresh sea salt, and clean white musk.',
        price: 185.00,
        imageUrl: '',
        createdBy: savedUser._id
      },
      {
        name: 'Rose de Grasse',
        description: 'An opulent floral tribute capturing the freshness of rose petals at dawn, enriched with pink pepper and patchouli.',
        price: 260.00,
        imageUrl: '',
        createdBy: savedUser._id
      }
    ];

    await Item.insertMany(perfumes);
    console.log('Successfully seeded 4 luxury fragrances into database.');

    await mongoose.disconnect();
    console.log('Database connection closed.');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
