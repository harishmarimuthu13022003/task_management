// src/services/teams.service.js
import api from '../lib/api';

const teamsService = {
  // Get all teams (Admin view)
  getTeams: async () => {
    try {
      const response = await api.get('/teams');
      return response.data; // { success, data: { teams: [] } }
    } catch (err) {
      console.error('teamsService.getTeams error', err);
      return { success: false, message: err.message };
    }
  },

  // Create a new team
  createTeam: async (name) => {
    try {
      const response = await api.post('/teams', { name });
      return response.data; // { success, message, data: { team } }
    } catch (err) {
      console.error('teamsService.createTeam error', err);
      return { success: false, message: err.response?.data?.message || err.message };
    }
  },

  // Add a member to a team by email
  addMember: async (teamId, email) => {
    try {
      const response = await api.post(`/teams/${teamId}/members`, { email });
      return response.data; // { success, message, data: { team } }
    } catch (err) {
      console.error('teamsService.addMember error', err);
      return { success: false, message: err.response?.data?.message || err.message };
    }
  },

  // Get members of a specific team (PM view)
  getTeamMembers: async (teamId) => {
    try {
        const response = await api.get(`/teams/${teamId}/members`);
        // Expected response: { success, data: { members: [] } } or { success, members: [] }
        return response.data?.data?.members || response.data?.members || [];
    } catch (err) {
      console.error('teamsService.getTeamMembers error', err);
      return [];
    }
  },
};

export default teamsService;
