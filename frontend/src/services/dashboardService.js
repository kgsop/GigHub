import api from "./api";

export const dashboardService = {
  async getClientDashboard() {
    const { data } = await api.get("/dashboard/client");
    return data;
  },

  async getFreelancerDashboard() {
    const { data } = await api.get("/dashboard/freelancer");
    return data;
  },

  async getAdminDashboard() {
    const { data } = await api.get("/dashboard/admin");
    return data;
  },
};
