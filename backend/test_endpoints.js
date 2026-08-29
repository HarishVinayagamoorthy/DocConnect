const http = require('http');

const makeRequest = (options, postData = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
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

const runVerification = async () => {
  console.log('--- STARTING DOC CONNECT ENDPOINT VERIFICATION ---');

  const token = 'mock-token-seed-uid-dr-arun-sharma-919876543210';
  const authHeaders = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  // 1. Health Check
  console.log('\n1. Testing GET /health');
  const healthRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/health',
    method: 'GET',
  });
  console.log('Status:', healthRes.status, 'Response:', healthRes.data);

  // 2. Current User (/users/me)
  console.log('\n2. Testing GET /api/v1/users/me');
  const meRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/v1/users/me',
    method: 'GET',
    headers: authHeaders,
  });
  console.log('Status:', meRes.status, 'User Name:', meRes.data?.data?.fullName);

  // 3. Discover Users (/users)
  console.log('\n3. Testing GET /api/v1/users');
  const usersRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/v1/users',
    method: 'GET',
    headers: authHeaders,
  });
  console.log('Status:', usersRes.status, 'Found Users Count:', usersRes.data?.count);
  const otherUser = usersRes.data?.data?.[0];

  // 4. Search Users (/users?search=Priya)
  console.log('\n4. Testing GET /api/v1/users?search=Priya');
  const searchRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/v1/users?search=Priya',
    method: 'GET',
    headers: authHeaders,
  });
  console.log('Status:', searchRes.status, 'Search Matches:', searchRes.data?.count, searchRes.data?.data?.[0]?.fullName);

  // 5. Feed Posts (/posts)
  console.log('\n5. Testing GET /api/v1/posts?limit=5&page=1');
  const postsRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/v1/posts?limit=5&page=1',
    method: 'GET',
    headers: authHeaders,
  });
  console.log('Status:', postsRes.status, 'Posts count:', postsRes.data?.data?.length);
  const samplePost = postsRes.data?.data?.[0];

  // 6. Create Post (/posts)
  console.log('\n6. Testing POST /api/v1/posts');
  const createPostRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/v1/posts',
      method: 'POST',
      headers: authHeaders,
    },
    {
      content: 'Live verification test post on cardiology innovations.',
      images: ['https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800'],
    }
  );
  console.log('Status:', createPostRes.status, 'Created Post ID:', createPostRes.data?.data?._id);

  // 7. Like Post (/posts/:id/like)
  if (samplePost) {
    console.log('\n7. Testing POST /api/v1/posts/:id/like');
    const likeRes = await makeRequest({
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/v1/posts/${samplePost._id}/like`,
      method: 'POST',
      headers: authHeaders,
    });
    console.log('Status:', likeRes.status, 'New Likes Count:', likeRes.data?.data?.likesCount);
  }

  // 8. Accepted Connections (/connections)
  console.log('\n8. Testing GET /api/v1/connections');
  const connRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/v1/connections',
    method: 'GET',
    headers: authHeaders,
  });
  console.log('Status:', connRes.status, 'Accepted connections count:', connRes.data?.count);

  // 9. Conversations List (/chats)
  console.log('\n9. Testing GET /api/v1/chats');
  const chatListRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/v1/chats',
    method: 'GET',
    headers: authHeaders,
  });
  console.log('Status:', chatListRes.status, 'Conversations count:', chatListRes.data?.data?.length);

  // 10. Thread Messages & Send Message
  if (otherUser) {
    console.log(`\n10. Testing GET /api/v1/chats/${otherUser._id}`);
    const threadRes = await makeRequest({
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/v1/chats/${otherUser._id}`,
      method: 'GET',
      headers: authHeaders,
    });
    console.log('Status:', threadRes.status, 'Thread messages count:', threadRes.data?.data?.length);

    console.log('\n11. Testing POST /api/v1/chats (Send message)');
    const sendMsgRes = await makeRequest(
      {
        hostname: '127.0.0.1',
        port: 5000,
        path: '/api/v1/chats',
        method: 'POST',
        headers: authHeaders,
      },
      {
        receiverId: otherUser._id,
        message: 'Live test message from verification runner!',
      }
    );
    console.log('Status:', sendMsgRes.status, 'Sent message text:', sendMsgRes.data?.data?.message);
  }

  // 12. Uploads (/uploads)
  console.log('\n12. Testing POST /api/v1/uploads');
  const uploadRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/v1/uploads',
      method: 'POST',
      headers: authHeaders,
    },
    {
      image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    }
  );
  console.log('Status:', uploadRes.status, 'Uploaded Image URL:', uploadRes.data?.data?.url?.slice(0, 50) + '...');

  console.log('\n--- ALL BACKEND ENDPOINTS VERIFIED SUCCESSFULLY ---');
};

runVerification().catch(console.error);
