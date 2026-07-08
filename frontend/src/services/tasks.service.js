import api from '../lib/api';

const tasksService = {
  getTasksByTeam: async (teamId) => {
    const response = await api.get('/tasks', { params: { teamId } });
    return response.data;
  },

  getTasks: async (filters = {}) => {
    // Build query params
    const params = {};
    if (filters.status && filters.status !== 'All') {
      params.status = filters.status;
    }
    if (filters.priority && filters.priority !== 'All') {
      params.priority = filters.priority;
    }
    
    const response = await api.get('/tasks', { params });
    return response.data;
  },

  getTask: async (id) => {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },

  createTask: async (taskData) => {
    const response = await api.post('/tasks', taskData);
    return response.data;
  },

  updateTask: async (id, taskData) => {
    const response = await api.put(`/tasks/${id}`, taskData);
    return response.data;
  },

  deleteTask: async (id) => {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  }
};

export default tasksService;
