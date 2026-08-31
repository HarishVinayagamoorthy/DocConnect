import api from './client';

export const userApi = {
  getMe: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },
  createUserProfile: async (profileData) => {
    const response = await api.post('/users', profileData);
    return response.data;
  },
  getUsers: async (search = '') => {
    const response = await api.get('/users', {
      params: search ? { search } : {},
    });
    return response.data;
  },
  getUserById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },
};

export const postApi = {
  getPosts: async (limit = 10, page = 1) => {
    const response = await api.get('/posts', {
      params: { limit, page },
    });
    return response.data;
  },
  getPostById: async (id) => {
    const response = await api.get(`/posts/${id}`);
    return response.data;
  },
  createPost: async (postData) => {
    const response = await api.post('/posts', postData);
    return response.data;
  },
  likePost: async (id) => {
    const response = await api.post(`/posts/${id}/like`);
    return response.data;
  },
};

export const connectionApi = {
  sendRequest: async (recipientId) => {
    const response = await api.post('/connections/request', { recipientId });
    return response.data;
  },
  acceptConnection: async (connectionId) => {
    const response = await api.post(`/connections/${connectionId}/accept`);
    return response.data;
  },
  declineConnection: async (connectionId) => {
    const response = await api.post(`/connections/${connectionId}/decline`);
    return response.data;
  },
  getAcceptedConnections: async () => {
    const response = await api.get('/connections');
    return response.data;
  },
  getPendingConnections: async () => {
    const response = await api.get('/connections/pending');
    return response.data;
  },
};

export const chatApi = {
  getConversations: async () => {
    const response = await api.get('/chats');
    return response.data;
  },
  getChatThread: async (userId) => {
    const response = await api.get(`/chats/${userId}`);
    return response.data;
  },
  sendMessage: async (messageData) => {
    const response = await api.post('/chats', messageData);
    return response.data;
  },
  markAsRead: async (userId) => {
    const response = await api.patch(`/chats/${userId}/read`);
    return response.data;
  },
};

export const uploadApi = {
  uploadImage: async (imagePayload) => {
    const response = await api.post('/uploads', { image: imagePayload });
    return response.data;
  },
};
