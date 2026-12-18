import axiosClient from './axiosClient'

export const register = (payload) =>
  axiosClient.post('/auth/register', payload)

export const login = (payload) =>
  axiosClient.post('/auth/login', payload)

export const getMe = (skipSessionRedirect = false) =>
  axiosClient.get('/auth/me', { skipSessionRedirect })

export const logout = () =>
  axiosClient.post('/auth/logout')
