const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

dotenv.config();

const seedDemoData = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already populated with users, skipping seeding');
      return;
    }

    const adminPassword = await bcrypt.hash('Admin@123', 10);
    const managerPassword = await bcrypt.hash('Manager@123', 10);
    const employeePassword = await bcrypt.hash('Employee@123', 10);

    const demoUsers = [
      { name: 'Admin User', email: 'admin@example.com', password: adminPassword, role: 'admin', department: 'Administration' },
      { name: 'Manager User', email: 'manager@example.com', password: managerPassword, role: 'manager', department: 'HR' },
      { name: 'Employee User', email: 'employee@example.com', password: employeePassword, role: 'employee', department: 'Engineering' }
    ];

    await User.insertMany(demoUsers);
    console.log('Demo users seeded successfully in MongoDB');
  } catch (err) {
    console.error('Error seeding database:', err.message);
  }
};
const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error('========================================================');
    console.error('CRITICAL ERROR: MONGO_URI environment variable is not set!');
    console.error('Please add MONGO_URI in your Render environment variables.');
    console.error('========================================================');
    process.exit(1);
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB connected successfully');
    await seedDemoData();
  } catch (error) {
    console.error('Error connecting to MongoDB:', error.message);
    process.exit(1);
  }
};
module.exports = connectDB;