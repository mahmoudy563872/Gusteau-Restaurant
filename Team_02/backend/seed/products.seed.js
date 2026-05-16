require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const fs = require('fs');
const path = require('path');
const connectDB = require('../config/db');
const Product = require('../models/Product');

const seedProducts = async () => {
  try {
    await connectDB();

    const seedPath = path.join(__dirname, '..', '..', 'files', 'menu-seed.json');
    const rawProducts = JSON.parse(fs.readFileSync(seedPath, 'utf-8'));

    const products = rawProducts.map((item) => ({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      image: item.image,
      rating: item.rating,
      isAvailable: item.isAvailable ?? true,
      tag: item.tag || '',
      addedAt: item.addedAt ? new Date(item.addedAt) : new Date()
    }));

    await Product.deleteMany({});
    await Product.insertMany(products);

    console.log(`Seeded ${products.length} products`);
    process.exit(0);
  } catch (error) {
    console.error(`Seed error: ${error.message}`);
    process.exit(1);
  }
};

seedProducts();
