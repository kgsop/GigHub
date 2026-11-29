import api from "./api";

export const userService = {
  async searchFreelancers(params = {}) {
    const cleanParams = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        cleanParams[key] = value;
      }
    });
    const { data } = await api.get("/users/freelancers", { params: cleanParams });
    return data;
  },
};
