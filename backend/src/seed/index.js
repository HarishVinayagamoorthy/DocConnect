const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const Connection = require('../models/Connection');
const Chat = require('../models/Chat');
const usersData = require('./seedUsers');
const getPostsData = require('./seedPosts');

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/docconnect';
    console.log('Connecting to MongoDB at:', mongoUri);
    await mongoose.connect(mongoUri);

    console.log('Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Post.deleteMany({}),
      Connection.deleteMany({}),
      Chat.deleteMany({}),
    ]);

    console.log('Seeding users...');
    const createdUsers = await User.insertMany(usersData);
    console.log(`Created ${createdUsers.length} users`);

    console.log('Seeding posts...');
    const postsData = getPostsData(createdUsers);
    const createdPosts = await Post.insertMany(postsData);
    console.log(`Created ${createdPosts.length} posts`);

    console.log('Seeding connections...');
    // Connect drArun and drPriya (accepted)
    const conn1 = await Connection.create({
      requesterId: createdUsers[0]._id,
      recipientId: createdUsers[1]._id,
      status: 'accepted',
    });
    // Connect drArun and drRajesh (accepted)
    const conn2 = await Connection.create({
      requesterId: createdUsers[0]._id,
      recipientId: createdUsers[2]._id,
      status: 'accepted',
    });
    // Pending connection from drAnanya to drArun
    const conn3 = await Connection.create({
      requesterId: createdUsers[3]._id,
      recipientId: createdUsers[0]._id,
      status: 'pending',
    });

    console.log('Seeding sample messages...');
    await Chat.create([
      {
        senderId: createdUsers[1]._id,
        receiverId: createdUsers[0]._id,
        message: 'Hello Dr. Arun! Saw your recent post on TAVR advancements, truly inspiring.',
        read: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
      },
      {
        senderId: createdUsers[0]._id,
        receiverId: createdUsers[1]._id,
        message: 'Thank you Dr. Priya! We should collaborate on cross-specialty clinical research sometime.',
        read: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 30),
      },
      {
        senderId: createdUsers[2]._id,
        receiverId: createdUsers[0]._id,
        message: 'Shared this case report with you for review.',
        sharedPostId: createdPosts[2]._id,
        read: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 10),
      },
    ]);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
