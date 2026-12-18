import axiosClient from './axiosClient'

export const createRequest = (payload) => axiosClient.post('/requests', payload)
export const getMyRequests = () => axiosClient.get('/requests/my')
export const getAllRequests = () => axiosClient.get('/requests')
export const getRequest = (id) => axiosClient.get(`/requests/${id}`)
export const updateRequest = (id, payload) => axiosClient.patch(`/requests/${id}`, payload)
export const submitRequest = (id) => axiosClient.patch(`/requests/${id}/submit`)
export const discardRequest = (id) => axiosClient.delete(`/requests/${id}`)
export const cancelRequest = (id) => axiosClient.patch(`/requests/${id}/cancel`)
export const decideRequest = (id, payload) => axiosClient.patch(`/requests/${id}/status`, payload)
