import api from "./api";

export const proposalService = {
  async submitProposal(projectId, payload) {
    const { data } = await api.post(`/proposals/${projectId}`, payload);
    return data;
  },

  async getMyProposals(params = {}) {
    const cleanParams = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        cleanParams[key] = value;
      }
    });
    const { data } = await api.get("/proposals/my", { params: cleanParams });
    return data;
  },

  async getProjectProposals(projectId) {
    const { data } = await api.get(`/proposals/project/${projectId}`);
    return data;
  },

  async acceptProposal(proposalId) {
    const { data } = await api.patch(`/proposals/${proposalId}/accept`);
    return data;
  },

  async rejectProposal(proposalId) {
    const { data } = await api.patch(`/proposals/${proposalId}/reject`);
    return data;
  },
};
