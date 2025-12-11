require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');

const run = async () => {
  await connectDB(process.env.MONGODB_URI || 'mongodb://localhost:27017/nalanda');
  const adminEmail = 'admin@test.local';
  const exists = await User.findOne({ email: adminEmail });
  if (exists) {
    console.log('Admin already exists', exists.email);
    process.exit();
  }
  const admin = new User({ name: 'Admin', email: adminEmail, password: 'admin123', role: 'Admin' });
  await admin.save();
  console.log('Admin created: email=admin@nalanda.local password=admin123');
  process.exit();
};

run();