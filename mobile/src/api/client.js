import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Default to user's LAN IP for physical device testing, fallback to env or localhost
const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  // User's laptop LAN IP for physical phone access
  return 'http://192.168.0.102:5000/api/v1';
};

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 10000, // 10s timeout to fail fast on unreachable host
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Firebase token or stored token to every outgoing request
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('@docconnect_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.warn('Error reading auth token for request', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to log clear diagnostic information on network failure
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED' || error.message?.includes('Network Error')) {
      console.warn(`[API Network Error] Unable to connect to backend at ${api.defaults.baseURL}. Ensure backend is running and phone is on same Wi-Fi.`);
    }
    return Promise.reject(error);
  }
);

export default api;
