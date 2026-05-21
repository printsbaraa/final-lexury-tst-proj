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

            name: "Royal Oud Perfume",

            brand: "Luxury Collection",

            price: 65,

            category: "Men",

            description: "A strong luxury oud fragrance with long-lasting scent.",

            image: "https://images.unsplash.com/photo-1594035910387-fea47794261f"

        },

        {

            name: "Vanilla Bloom Perfume",

            brand: "Luxury Collection",

            price: 55,

            category: "Women",

            description: "A soft vanilla perfume mixed with floral notes.",

            image: "https://images.unsplash.com/photo-1541643600914-78b084683601"

        },

        {

            name: "Ocean Fresh Perfume",

            brand: "Luxury Collection",

            price: 48,

            category: "Unisex",

            description: "A fresh clean scent inspired by sea breeze.",

            image: "https://images.unsplash.com/photo-1563170351-be82bc888aa4"

        },
        {

            name: "Black Diamond",

            brand: "Luxury Collection",

            price: 85,

            category: "Men",

            description: "Premium woody fragrance with oud and amber notes.",

            image: "https://via.placeholder.com/300"

        },

        {

            name: "Golden Rose",

            brand: "Luxury Collection",

            price: 72,

            category: "Women",

            description: "Elegant floral scent with rose and vanilla essence.",

            image: "https://via.placeholder.com/300"

        },

        {

            name: "Midnight Musk",

            brand: "Luxury Collection",

            price: 68,

            category: "Unisex",

            description: "Deep musk fragrance suitable for evening occasions.",

            image: "https://via.placeholder.com/300"

        },

        {

            name: "Ocean Breeze",

            brand: "Luxury Collection",

            price: 55,

            category: "Men",

            description: "Fresh aquatic scent inspired by the sea.",

            image: "https://via.placeholder.com/300"

        },

        {

            name: "Velvet Orchid",

            brand: "Luxury Collection",

            price: 79,

            category: "Women",

            description: "Rich floral perfume blended with exotic orchid notes.",

            image: "https://via.placeholder.com/300"

        },

        {

            name: "Silver Night",

            brand: "Luxury Collection",

            price: 88,

            category: "Men",

            description: "Luxury oriental fragrance with spices and oud.",

            image: "https://via.placeholder.com/300"

        },

        {

            name: "Pure Jasmine",

            brand: "Luxury Collection",

            price: 60,

            category: "Women",

            description: "Refreshing jasmine scent with soft floral touch.",

            image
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
