import api from './client'

export const getTasks = async (filters = {}) => {
  const params = {}
  if (filters.status) {
    params.status = filters.status
  }
  if (filters.assignedTo) {
    params.assignedTo = filters.assignedTo
  }

  const response = await api.get('/tasks', { params })
  return response.data
}

export const createTask = async (payload) => {
  const response = await api.post('/tasks', payload)
  return response.data
}

export const updateTask = async (taskId, payload) => {
  const response = await api.put(`/tasks/${taskId}`, payload)
  return response.data
}

export const deleteTask = async (taskId) => {
  await api.delete(`/tasks/${taskId}`)
}
