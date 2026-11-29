import api from "./api";

export const projectService = {
  async getProjects(params = {}) {
    const cleanParams = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        cleanParams[key] = value;
      }
    });
    const { data } = await api.get("/projects", { params: cleanParams });
    return data;
  },

  async getProjectById(id) {
    const { data } = await api.get(`/projects/${id}`);
    return data;
  },

  async createProject(payload) {
    const { data } = await api.post("/projects", payload);
    return data;
  },

  async updateProject(id, payload) {
    const { data } = await api.put(`/projects/${id}`, payload);
    return data;
  },

  async deleteProject(id) {
    const { data } = await api.delete(`/projects/${id}`);
    return data;
  },

  async completeProject(projectId) {
    const { data } = await api.patch(`/projects/${projectId}/complete`);
    return data;
  },
};
