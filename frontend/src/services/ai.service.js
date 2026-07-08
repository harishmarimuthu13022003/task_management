import api from '../lib/api';

const aiService = {
  suggest: async (title, description = '') => {
    const response = await api.post('/ai/suggest', { title, description });
    return response.data;
  }
};

export default aiService;
// Use default export
