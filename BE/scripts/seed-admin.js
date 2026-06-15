require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

// Sửa thông tin admin tại đây
const ADMIN = {
  firstName: 'Admin',
  lastName: 'TechNews',
  email: 'admin@technews.com',
  password: 'admin123',
};

async function main() {
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/cryptonews';
  await mongoose.connect(MONGO_URI);
  console.log('MongoDB connected');

  const existing = await User.findOne({ email: ADMIN.email });
  if (existing) {
    existing.firstName = ADMIN.firstName;
    existing.lastName = ADMIN.lastName;
    existing.password = ADMIN.password;
    existing.role = 'admin';
    existing.permissions = ['news', 'categories', 'users', 'settings'];
    existing.isVerified = true;
    await existing.save();
    console.log(`Updated admin: ${ADMIN.email}`);
  } else {
    await User.create({
      ...ADMIN,
      role: 'admin',
      permissions: ['news', 'categories', 'users', 'settings'],
      isVerified: true,
    });
    console.log(`Created admin: ${ADMIN.email}`);
  }

  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
