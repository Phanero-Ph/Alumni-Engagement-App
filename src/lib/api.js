// API Service Layer - Replaces localStorage operations with HTTP requests

const API_BASE_URL = 'http://localhost:3002/api';

// Helper function for API requests
const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('auth_token');
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Create headers object, ensuring Authorization is set first
  const headers = {
    'Content-Type': 'application/json',
  };
  
  // Add Authorization header if token exists
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Merge with any additional headers from options
  if (options.headers) {
    Object.assign(headers, options.headers);
  }
  
  const config = {
    ...options,
    headers,
  };
  
  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', response.status, errorText);
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Request failed:', error);
    throw error;
  }
};

// Authentication API
export const authAPI = {
  login: async (credentials) => {
    // For now, use local storage fallback if API is not available
    try {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    // Store token and user data
    localStorage.setItem('auth_token', response.token);
    localStorage.setItem('current_user', JSON.stringify(response.user));
    
    return response;
    } catch (error) {
      // Fallback to local storage authentication
      console.log('API not available, using local storage fallback');
      
      // Check if user exists in local storage
      const users = JSON.parse(localStorage.getItem('alumni_konnect_alumni') || '[]');
      const user = users.find(u => u.email === credentials.email && u.password === credentials.password);
      
      if (user) {
        const userData = {
          id: user.id,
          email: user.email,
          first_name: user.firstName,
          last_name: user.surname,
          role: user.role || 'user',
          admin_role: user.adminRole
        };
        
        localStorage.setItem('auth_token', 'local-storage-token');
        localStorage.setItem('current_user', JSON.stringify(userData));
        
        return {
          message: 'Login successful',
          user: userData,
          token: 'local-storage-token'
        };
      } else {
        throw new Error('Invalid credentials');
      }
    }
  },

  register: async (userData) => {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    // Store token and user data
    localStorage.setItem('auth_token', response.token);
    localStorage.setItem('current_user', JSON.stringify(response.user));
    
    return response;
  },

  logout: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');
  },

  getCurrentUser: async () => {
    try {
      const response = await apiRequest('/auth/me');
      return response.user;
    } catch (error) {
      // Fallback to local storage
      const userData = localStorage.getItem('current_user');
      if (userData) {
        return JSON.parse(userData);
      }
      // If token is invalid, clear storage
      localStorage.removeItem('auth_token');
      localStorage.removeItem('current_user');
      throw error;
    }
  },

  // Debug function to clear all auth data
  clearAuthData: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');
    localStorage.removeItem('alumni_konnect_current_user');
  },
};

// Users API
export const usersAPI = {
  getAll: async (page = 1, limit = 10) => {
    return await apiRequest(`/users?page=${page}&limit=${limit}`);
  },

  getAlumniDirectory: async () => {
    return await apiRequest('/users/directory');
  },

  getAllForAdmin: async () => {
    return await apiRequest('/users/admin/all');
  },

  getById: async (id) => {
    return await apiRequest(`/users/${id}`);
  },

  update: async (id, userData) => {
    return await apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/users/${id}`, {
      method: 'DELETE',
    });
  },

  getStats: async () => {
    return await apiRequest('/users/stats/overview');
  },

  create: async (userData) => {
    return await apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
};

// Events API
export const eventsAPI = {
  getAll: async (status = null, limit = null) => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (limit) params.append('limit', limit);
    
    return await apiRequest(`/events?${params.toString()}`);
  },

  getById: async (id) => {
    return await apiRequest(`/events/${id}`);
  },

  create: async (eventData) => {
    return await apiRequest('/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  },

  update: async (id, eventData) => {
    return await apiRequest(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(eventData),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/events/${id}`, {
      method: 'DELETE',
    });
  },
};

// Elections API
export const electionsAPI = {
  getAll: async (status = null) => {
    const params = status ? `?status=${status}` : '';
    return await apiRequest(`/elections${params}`);
  },

  getById: async (id) => {
    return await apiRequest(`/elections/${id}`);
  },

  create: async (electionData) => {
    return await apiRequest('/elections', {
      method: 'POST',
      body: JSON.stringify(electionData),
    });
  },

  update: async (id, electionData) => {
    return await apiRequest(`/elections/${id}`, {
      method: 'PUT',
      body: JSON.stringify(electionData),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/elections/${id}`, {
      method: 'DELETE',
    });
  },

  addCandidate: async (electionId, candidateData) => {
    return await apiRequest(`/elections/${electionId}/candidates`, {
      method: 'POST',
      body: JSON.stringify(candidateData),
    });
  },

  vote: async (electionId, candidateId) => {
    return await apiRequest(`/elections/${electionId}/vote`, {
      method: 'POST',
      body: JSON.stringify({ candidate_id: candidateId }),
    });
  },

  getVoteStatus: async (electionId) => {
    return await apiRequest(`/elections/${electionId}/vote-status`);
  },
};

// Platform Settings API (placeholder - will be implemented later)
export const settingsAPI = {
  getAll: async () => {
    // For now, return default settings
    return {
      site_title: "Alumni Konnect",
      site_description: "Connect with fellow alumni",
      contact_email: "admin@alumnikonnect.com",
      social_links: { facebook: "", twitter: "", linkedin: "" },
      branding: { primary_color: "#3B82F6", secondary_color: "#1E40AF" }
    };
  },

  update: async (settings) => {
    // Placeholder - will be implemented when settings API is created
    console.log('Settings update:', settings);
    return { message: 'Settings updated successfully' };
  },
};

// Export all APIs
export const api = {
  auth: authAPI,
  users: usersAPI,
  events: eventsAPI,
  elections: electionsAPI,
  settings: settingsAPI,
};

export { apiRequest };

export default api; 