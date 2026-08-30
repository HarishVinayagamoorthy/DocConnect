const mongoose = require('mongoose');
require('dotenv').config();

const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const User = require('./src/models/User');

async function cleanData() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/docconnect';
  await mongoose.connect(mongoUri);

  const flaggedUsers = await User.find({ profileImageUrl: { $regex: '^file://' } });
  console.log(`Found ${flaggedUsers.length} user(s) with file:// profileImageUrl:`);
  
  for (const user of flaggedUsers) {
    console.log(`- Updating User ID: ${user._id}, Name: ${user.fullName}`);
    user.profileImageUrl = '';
    await user.save();
  }

  const remaining = await User.countDocuments({ profileImageUrl: { $regex: '^file://' } });
  console.log(`Cleanup complete! Remaining users with file:// profileImageUrl: ${remaining}`);

  await mongoose.disconnect();
}

cleanData().catch(console.error);
