import api from './client'

export const getUsers = async () => {
  const response = await api.get('/users')
  return response.data
}

export const getUserById = async (userId) => {
  const response = await api.get(`/users/${userId}`)
  return response.data
}

export const deactivateUser = async (userId) => {
  const response = await api.patch(`/users/${userId}/deactivate`)
  return response.data
}
