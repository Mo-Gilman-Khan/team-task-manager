const API_URL = 'http://localhost:5000/api';

let token = localStorage.getItem('token') || null;

const setToken = (newToken) => {
  if (newToken) {
    localStorage.setItem('token', newToken);
    token = newToken;
  } else {
    localStorage.removeItem('token');
    token = null;
  }
};

const getToken = () => token;

const request = async (endpoint, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };

  const config = {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  };

  if (options.body) {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
};

const api = {
  setToken,
  getToken,
  isAuthenticated: () => !!token,

  // Auth APIs
  login: async (email, password) => {
    const res = await request('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setToken(res.token);
    return res;
  },

  signup: async (name, email, password, role) => {
    const res = await request('/auth/signup', {
      method: 'POST',
      body: { name, email, password, role },
    });
    setToken(res.token);
    return res;
  },

  logout: () => {
    setToken(null);
  },

  getProfile: () => request('/auth/me'),
  getAllUsers: () => request('/auth/users'),

  // Dashboard APIs
  getDashboard: () => request('/dashboard'),

  // Project APIs
  getProjects: () => request('/projects'),
  getProjectDetails: (projectId) => request(`/projects/${projectId}`),
  createProject: (name, description) => request('/projects', {
    method: 'POST',
    body: { name, description },
  }),

  // Project Member APIs
  addProjectMember: (projectId, userId, role) => request(`/projects/${projectId}/members`, {
    method: 'POST',
    body: { userId, role },
  }),
  removeProjectMember: (projectId, userId) => request(`/projects/${projectId}/members/${userId}`, {
    method: 'DELETE',
  }),
  updateProjectMemberRole: (projectId, userId, role) => request(`/projects/${projectId}/members/${userId}/role`, {
    method: 'PUT',
    body: { role },
  }),

  // Task APIs
  createTask: (taskData) => request('/tasks', {
    method: 'POST',
    body: taskData, // includes projectId, title, description, status, priority, dueDate, assigneeId
  }),
  updateTask: (taskId, taskData) => request(`/tasks/${taskId}`, {
    method: 'PUT',
    body: taskData, // can be status, title, etc.
  }),
  deleteTask: (taskId) => request(`/tasks/${taskId}`, {
    method: 'DELETE',
  }),
};

export default api;
