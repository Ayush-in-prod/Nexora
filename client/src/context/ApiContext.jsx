/**
 * API Context Provider
 * 
 * TECHNOLOGY: React Context API with Axios HTTP client
 * WHY: Centralized API communication management without prop drilling
 * - Context provides API base URL and methods globally
 * - Axios handles HTTP requests with automatic error handling
 * - Can add auth token to all requests via interceptors
 * 
 * NEXORA ARCHITECTURE FIT:
 * - Wraps entire app to provide API methods to any component
 * - Supports authentication token injection for protected routes
 * - Foundation for real-time messaging and escrow transaction APIs
 * - Single source of truth for API configuration
 */

import React, { createContext, useContext } from "react";
import axios from "axios";

const ApiContext = createContext();

export const ApiProvider = ({ children }) => {
  const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "https://nexora-cnnn.onrender.com/api",
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Interceptor: Add auth token to all requests
  apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Interceptor: Handle errors globally
  apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Token expired or invalid - clear storage and redirect to login
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }
  );

  const apiMethods = {
    // Auth endpoints
    register: (data) => apiClient.post("/auth/register", data),
    login: (data) => apiClient.post("/auth/login", data),

    // User endpoints
    getUser: (id) => apiClient.get(`/users/${id}`),
    updateProfile: (data) => apiClient.put(`/users/profile`, data),
    uploadAvatar: (formData) => apiClient.post(`/users/upload-avatar`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),

    // Projects endpoints (placeholder)
    getProjects: () => apiClient.get("/projects"),
    createProject: (data) => apiClient.post("/projects", data),

    // Jobs endpoints
    createJob: (data) => apiClient.post('/jobs', data),
    listJobs: (params) => apiClient.get('/jobs', { params }),
    getJob: (id) => apiClient.get(`/jobs/${id}`),
    updateJob: (id, data) => apiClient.put(`/jobs/${id}`, data),
    deleteJob: (id) => apiClient.delete(`/jobs/${id}`),

    // Bid endpoints
    submitBid: (jobId, data) => apiClient.post(`/jobs/${jobId}/bids`, data),
    getJobBids: (jobId) => apiClient.get(`/jobs/${jobId}/bids`),
    getMyBids: () => apiClient.get('/freelancer/bids'),
    acceptBid: (id) => apiClient.put(`/bids/${id}/accept`),
    rejectBid: (id) => apiClient.put(`/bids/${id}/reject`),
    withdrawBid: (id) => apiClient.delete(`/bids/${id}`),

    // Contract endpoints
    createContract: (data) => apiClient.post('/contracts', data),
    getContract: (id) => apiClient.get(`/contracts/${id}`),
    getMyContracts: () => apiClient.get('/contracts/my'),
    updateMilestoneStatus: (contractId, milestoneId, status) =>
      apiClient.put(`/contracts/${contractId}/milestone/${milestoneId}`, { status }),

    // Wallet and escrow endpoints
    addWalletMoney: (data) => apiClient.post('/payments/wallet/add-money', data),
    getPaymentHistory: () => apiClient.get('/payments/history'),
    fundEscrow: (data) => apiClient.post('/payments/fund-escrow', data),
    releasePayment: (contractId, data = {}) => apiClient.post(`/payments/release/${contractId}`, data),

    // Reviews endpoints
    submitReview: (data) => apiClient.post('/reviews', data),
    getUserReviews: (id) => apiClient.get(`/users/${id}/reviews`),

    // Contract messaging endpoints
    getMessages: (contractId, params) => apiClient.get(`/messages/${contractId}`, { params }),
    markMessagesRead: (contractId) => apiClient.put(`/messages/${contractId}/read`),

    // Payments endpoints (placeholder)
    getEscrowTransactions: () => apiClient.get("/payments"),
    initiatePayment: (data) => apiClient.post("/payments", data),
  };

  return (
    <ApiContext.Provider value={apiMethods}>{children}</ApiContext.Provider>
  );
};

export const useApi = () => {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error("useApi must be used within ApiProvider");
  }
  return context;
};
