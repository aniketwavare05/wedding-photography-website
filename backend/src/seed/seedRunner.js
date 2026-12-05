require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { ensureSeeded } = require('./seedData');

async function run() {
  try {
    await connectDB();
    const force = process.argv.includes('--force');
    await ensureSeeded({ force });
    console.log(`Database seeded successfully (force=${force}).`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

run();
