const http = require('http');
const mongoose = require('mongoose');
require('dotenv').config();

const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const User = require('./src/models/User');
const Post = require('./src/models/Post');
const Connection = require('./src/models/Connection');
const Chat = require('./src/models/Chat');

const makeRequest = (options, postData = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed, raw: body });
        } catch (e) {
          resolve({ status: res.statusCode, data: null, raw: body });
        }
      });
    });

    req.on('error', (e) => reject(e));
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
};

async function runLiveTests() {
  console.log('====================================================');
  console.log('SECTION 4: BACKEND ROUTE-BY-ROUTE LIVE TEST RESULTS');
  console.log('====================================================');

  const mainToken = 'mock-token-seed-uid-dr-arun-sharma-919876543210';
  const mainHeaders = {
    'Authorization': `Bearer ${mainToken}`,
    'Content-Type': 'application/json',
  };

  // 1. GET /health
  const r1 = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/health',
    method: 'GET',
  });
  console.log('\n[1] GET /health');
  console.log('Status:', r1.status);
  console.log('Response Body:', JSON.stringify(r1.data, null, 2));

  // 2. POST /users (Brand new user)
  const newPhone = `+9199999${Math.floor(10000 + Math.random() * 90000)}`;
  const newUid = `test-uid-${Date.now()}`;
  const newToken = `mock-token-${newUid}-${newPhone.replace('+', '')}`;
  const r2a = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/v1/users',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${newToken}`,
        'Content-Type': 'application/json',
      },
    },
    {
      mobileNumber: newPhone,
      fullName: 'Dr. Test Automated',
      occupation: 'Test Surgeon',
      profileImageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400',
    }
  );
  console.log('\n[2a] POST /users (Brand new user)');
  console.log('Status:', r2a.status);
  console.log('Response Body:', JSON.stringify(r2a.data, null, 2));

  // 2b. POST /users (Existing user update)
  const r2b = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/v1/users',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${newToken}`,
        'Content-Type': 'application/json',
      },
    },
    {
      mobileNumber: newPhone,
      fullName: 'Dr. Test Automated (Updated)',
      occupation: 'Chief of Surgery',
    }
  );
  console.log('\n[2b] POST /users (Existing user update)');
  console.log('Status:', r2b.status);
  console.log('Response Body:', JSON.stringify(r2b.data, null, 2));

  // 3. POST /uploads (with real small test image base64)
  const r3 = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/v1/uploads',
      method: 'POST',
      headers: mainHeaders,
    },
    {
      image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    }
  );
  console.log('\n[3] POST /uploads (Real test image)');
  console.log('Status:', r3.status);
  console.log('Response Body:', JSON.stringify(r3.data, null, 2));

  // 4. GET /users/me
  const r4 = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/v1/users/me',
    method: 'GET',
    headers: mainHeaders,
  });
  console.log('\n[4] GET /users/me');
  console.log('Status:', r4.status);
  console.log('Response Body:', JSON.stringify(r4.data, null, 2));

  // 5. GET /users?search=
  const r5 = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/v1/users?search=Priya',
    method: 'GET',
    headers: mainHeaders,
  });
  console.log('\n[5] GET /users?search=Priya');
  console.log('Status:', r5.status);
  console.log('Response Body:', JSON.stringify(r5.data, null, 2));

  // 6. GET /posts
  const r6 = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/v1/posts?limit=3&page=1',
    method: 'GET',
    headers: mainHeaders,
  });
  console.log('\n[6] GET /posts?limit=3&page=1');
  console.log('Status:', r6.status);
  console.log('Response Body:', JSON.stringify(r6.data, null, 2));

  // 7. POST /posts (with images array)
  const r7 = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/v1/posts',
      method: 'POST',
      headers: mainHeaders,
    },
    {
      content: 'Clinical test post with multimodal images.',
      images: [
        'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800',
        'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=800'
      ],
    }
  );
  console.log('\n[7] POST /posts (with images array)');
  console.log('Status:', r7.status);
  console.log('Response Body:', JSON.stringify(r7.data, null, 2));

  // Get a target user for connection and chat
  const allUsersRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/v1/users',
    method: 'GET',
    headers: mainHeaders,
  });
  const targetUser = allUsersRes.data?.data?.find(u => u.connectionStatus === 'none') || allUsersRes.data?.data?.[0];
  const targetUserId = targetUser?._id;
  const connectedUser = allUsersRes.data?.data?.find(u => u.connectionStatus === 'accepted') || allUsersRes.data?.data?.[1];
  const connectedUserId = connectedUser?._id;

  // 8. POST /connections/request
  console.log(`\n[8] POST /connections/request (Target: ${targetUserId})`);
  const r8 = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/v1/connections/request',
      method: 'POST',
      headers: mainHeaders,
    },
    { recipientId: targetUserId }
  );
  console.log('Status:', r8.status);
  console.log('Response Body:', JSON.stringify(r8.data, null, 2));

  // 9. POST /connections/:id/accept
  // We can test accepting using the created connection or connectionId
  const connectionId = r8.data?.data?._id || targetUserId;
  console.log(`\n[9] POST /connections/:id/accept (ID: ${connectionId})`);
  // Use target user token to accept request from main user
  const targetToken = `mock-token-seed-uid-${targetUser?.fullName?.toLowerCase().replace(/[^a-z]/g, '-')}-${targetUser?.mobileNumber?.replace(/\D/g, '')}`;
  const r9 = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/v1/connections/${connectionId}/accept`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${targetToken}`,
        'Content-Type': 'application/json',
      },
    }
  );
  console.log('Status:', r9.status);
  console.log('Response Body:', JSON.stringify(r9.data, null, 2));

  // 10. GET /connections
  const r10 = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/v1/connections',
    method: 'GET',
    headers: mainHeaders,
  });
  console.log('\n[10] GET /connections');
  console.log('Status:', r10.status);
  console.log('Response Body:', JSON.stringify(r10.data, null, 2));

  // 11. GET /chats
  const r11 = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/v1/chats',
    method: 'GET',
    headers: mainHeaders,
  });
  console.log('\n[11] GET /chats');
  console.log('Status:', r11.status);
  console.log('Response Body:', JSON.stringify(r11.data, null, 2));

  // 12. GET /chats/:userId
  const testChatUserId = connectedUserId || targetUserId;
  const r12 = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/v1/chats/${testChatUserId}`,
    method: 'GET',
    headers: mainHeaders,
  });
  console.log(`\n[12] GET /chats/${testChatUserId}`);
  console.log('Status:', r12.status);
  console.log('Response Body:', JSON.stringify(r12.data, null, 2));

  // 13. POST /chats (Single recipient)
  const r13 = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/v1/chats',
      method: 'POST',
      headers: mainHeaders,
    },
    {
      receiverId: testChatUserId,
      message: 'Hello, live verification single-recipient chat test.',
    }
  );
  console.log('\n[13] POST /chats (Single recipient)');
  console.log('Status:', r13.status);
  console.log('Response Body:', JSON.stringify(r13.data, null, 2));

  // 14. POST /chats (Multi-recipient share post)
  const otherRecipients = allUsersRes.data?.data?.slice(0, 2).map(u => u._id) || [testChatUserId];
  const r14 = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/v1/chats',
      method: 'POST',
      headers: mainHeaders,
    },
    {
      recipientIds: otherRecipients,
      message: 'Sharing case study to multiple colleagues',
      sharedPostId: r7.data?.data?._id || r6.data?.data?.[0]?._id,
    }
  );
  console.log('\n[14] POST /chats (Multi-recipient)');
  console.log('Status:', r14.status);
  console.log('Response Body:', JSON.stringify(r14.data, null, 2));

  // 15. PATCH /chats/:userId/read
  const r15 = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/v1/chats/${testChatUserId}/read`,
    method: 'PATCH',
    headers: mainHeaders,
  });
  console.log(`\n[15] PATCH /chats/${testChatUserId}/read`);
  console.log('Status:', r15.status);
  console.log('Response Body:', JSON.stringify(r15.data, null, 2));
}

async function runDataHygieneCheck() {
  console.log('\n====================================================');
  console.log('SECTION 5: DATA HYGIENE CHECK');
  console.log('====================================================');

  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/docconnect';
  const conn = await mongoose.connect(mongoUri);

  const allUsers = await User.find({}).lean();
  console.log(`Total users in database: ${allUsers.length}`);

  const fileUriUsers = allUsers.filter(u => u.profileImageUrl && u.profileImageUrl.startsWith('file://'));
  const missingFieldsUsers = allUsers.filter(u => !u.fullName || !u.occupation);
  
  // Check duplicates
  const phoneCounts = {};
  const uidCounts = {};
  allUsers.forEach(u => {
    if (u.mobileNumber) {
      phoneCounts[u.mobileNumber] = (phoneCounts[u.mobileNumber] || 0) + 1;
    }
    if (u.firebaseUid) {
      uidCounts[u.firebaseUid] = (uidCounts[u.firebaseUid] || 0) + 1;
    }
  });

  const duplicatePhones = Object.entries(phoneCounts).filter(([k, v]) => v > 1);
  const duplicateUids = Object.entries(uidCounts).filter(([k, v]) => v > 1);

  console.log('\n--- Data Hygiene Findings ---');
  console.log(`1. Users with 'file://' profileImageUrl: ${fileUriUsers.length}`);
  if (fileUriUsers.length > 0) {
    console.log('   Records:', fileUriUsers.map(u => ({ id: u._id, name: u.fullName, url: u.profileImageUrl })));
  }

  console.log(`2. Duplicate mobile numbers: ${duplicatePhones.length}`);
  if (duplicatePhones.length > 0) {
    console.log('   Duplicates:', duplicatePhones);
  }

  console.log(`3. Duplicate Firebase UIDs: ${duplicateUids.length}`);
  if (duplicateUids.length > 0) {
    console.log('   Duplicates:', duplicateUids);
  }

  console.log(`4. Users missing fullName or occupation: ${missingFieldsUsers.length}`);
  if (missingFieldsUsers.length > 0) {
    console.log('   Records:', missingFieldsUsers.map(u => ({ id: u._id, phone: u.mobileNumber, name: u.fullName, occ: u.occupation })));
  }

  await mongoose.disconnect();
}

async function main() {
  try {
    await runLiveTests();
    await runDataHygieneCheck();
  } catch (err) {
    console.error('Execution error:', err);
  }
}

main();
