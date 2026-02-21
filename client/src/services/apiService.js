import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 60000, // 60 seconds for analysis
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle errors
    if (error.response) {
      // Server responded with error
      const message = error.response.data?.error || 'An error occurred';
      const details = error.response.data?.details || '';
      throw new Error(details ? `${message}: ${details}` : message);
    } else if (error.request) {
      // No response received
      if (error.code === 'ECONNABORTED') {
        throw new Error('Request timeout - the analysis is taking too long');
      } else {
        throw new Error('Cannot connect to server - please check if the backend is running');
      }
    } else {
      throw new Error(error.message || 'An unexpected error occurred');
    }
  }
);

export async function analyzeUrl(url) {
  try {
    const response = await apiClient.post('/api/analyze', { url });
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function healthCheck() {
  try {
    const response = await apiClient.get('/api/health');
    return response.data;
  } catch (error) {
    throw error;
  }
}

export default apiClient;
