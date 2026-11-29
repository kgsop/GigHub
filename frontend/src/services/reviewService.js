import api from "./api";

export const reviewService = {
  async createReview(projectId, payload) {
    const { data } = await api.post(`/reviews/${projectId}`, payload);
    return data;
  },

  async getFreelancerReviews(freelancerId) {
    const { data } = await api.get(`/reviews/freelancer/${freelancerId}`);
    return data;
  },

  async getFreelancerRating(freelancerId) {
    const { data } = await api.get(`/reviews/freelancer/${freelancerId}/rating`);
    return data;
  },
};
