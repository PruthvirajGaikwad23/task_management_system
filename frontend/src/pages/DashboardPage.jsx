import { useEffect, useMemo, useState } from 'react'
import AppNavbar from '../components/AppNavbar'
import { createTask, deleteTask, getTasks, updateTask } from '../api/taskApi'
import { getUsers } from '../api/userApi'
import { useAuth } from '../context/AuthContext'
import { getApiErrorMessage } from '../utils/apiError'

const STATUS_OPTIONS = ['TODO', 'IN_PROGRESS', 'DONE']
const STATUS_LABELS = {
  TODO: 'Todo',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
}

const getStatusBadgeClass = (status) => {
  if (status === 'DONE') {
    return 'status-pill status-pill-done'
  }
  if (status === 'IN_PROGRESS') {
    return 'status-pill status-pill-progress'
  }
  return 'status-pill status-pill-todo'
}

const DashboardPage = () => {
  const { user, isAdmin } = useAuth()

  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  const [filters, setFilters] = useState({
    status: '',
    assignedTo: '',
  })

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    status: 'TODO',
    assignedTo: '',
  })
  const [formErrors, setFormErrors] = useState({})

  const assigneeOptions = useMemo(() => {
    if (isAdmin) {
      return users.filter((entry) => entry.active)
    }
    return user ? [{ id: user.id, name: user.name, active: true }] : []
  }, [isAdmin, user, users])

  const loadTasks = async (activeFilters = filters) => {
    const data = await getTasks(activeFilters)
    setTasks(data)
  }

  const loadUsers = async () => {
    if (!isAdmin) {
      return
    }
    const data = await getUsers()
    setUsers(data)
  }

  const loadDashboardData = async () => {
    setLoading(true)
    setError('')
    try {
      await Promise.all([loadUsers(), loadTasks()])
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Failed to load dashboard data.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardData()
  }, [])

  const onFilterChange = (event) => {
    const { name, value } = event.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const applyFilters = async () => {
    setLoading(true)
    setError('')
    try {
      await loadTasks(filters)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Failed to apply filters.'))
    } finally {
      setLoading(false)
    }
  }

  const resetFilters = async () => {
    const emptyFilters = { status: '', assignedTo: '' }
    setFilters(emptyFilters)
    setLoading(true)
    setError('')
    try {
      await loadTasks(emptyFilters)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Failed to reset filters.'))
    } finally {
      setLoading(false)
    }
  }

  const openCreateModal = () => {
    setEditingTask(null)
    setTaskForm({
      title: '',
      description: '',
      status: 'TODO',
      assignedTo: '',
    })
    setShowModal(true)
    setFormErrors({})
    setError('')
    setSuccess('')
  }

  const openEditModal = (task) => {
    setEditingTask(task)
    setTaskForm({
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'TODO',
      assignedTo: task.assignedToId ? String(task.assignedToId) : '',
    })
    setShowModal(true)
    setFormErrors({})
    setError('')
    setSuccess('')
  }

  const closeModal = () => {
    setShowModal(false)
  }

  const onTaskFormChange = (event) => {
    const { name, value } = event.target
    setTaskForm((prev) => ({ ...prev, [name]: value }))
    setFormErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const validateTaskForm = () => {
    const nextErrors = {}
    if (!taskForm.title.trim()) {
      nextErrors.title = 'Task title is required.'
    } else if (taskForm.title.trim().length < 3) {
      nextErrors.title = 'Task title should have at least 3 characters.'
    }

    if (!STATUS_OPTIONS.includes(taskForm.status)) {
      nextErrors.status = 'Please select a valid status.'
    }

    return nextErrors
  }

  const onTaskSave = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const validationErrors = validateTaskForm()
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors)
      return
    }

    const payload = {
      title: taskForm.title.trim(),
      description: taskForm.description.trim() || null,
      status: taskForm.status || 'TODO',
      assignedTo: taskForm.assignedTo ? Number(taskForm.assignedTo) : null,
    }

    try {
      if (editingTask) {
        await updateTask(editingTask.id, payload)
        setSuccess('Task updated successfully.')
      } else {
        await createTask(payload)
        setSuccess('Task created successfully.')
      }

      closeModal()
      await loadTasks(filters)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Failed to save task.'))
    }
  }

  const onTaskDelete = async (taskId) => {
    const isConfirmed = window.confirm('Are you sure you want to delete this task?')
    if (!isConfirmed) {
      return
    }

    setError('')
    setSuccess('')

    try {
      await deleteTask(taskId)
      setSuccess('Task deleted successfully.')
      await loadTasks(filters)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Failed to delete task.'))
    }
  }

  const canEditTask = (task) => {
    if (isAdmin) {
      return true
    }
    return task.assignedToId === user?.id
  }

  const canDeleteTask = (task) => {
    if (isAdmin) {
      return true
    }
    return task.createdById === user?.id
  }

  return (
    <div className="app-shell">
      <AppNavbar />

      <div className="container-fluid px-4 pb-5">
        <div className="row g-4">
          <div className="col-lg-3">
            <div className="panel-card p-3">
              <h2 className="h6 mb-3">Filters</h2>

              <div className="mb-3">
                <label className="form-label">Filter by Status</label>
                <select
                  className="form-select"
                  name="status"
                  value={filters.status}
                  onChange={onFilterChange}
                >
                  <option value="">All</option>
                  {STATUS_OPTIONS.map((statusOption) => (
                    <option key={statusOption} value={statusOption}>
                      {statusOption}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Filter by Assignee</label>
                <select
                  className="form-select"
                  name="assignedTo"
                  value={filters.assignedTo}
                  onChange={onFilterChange}
                >
                  <option value="">All</option>
                  {assigneeOptions.map((assignee) => (
                    <option key={assignee.id} value={assignee.id}>
                      {assignee.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="d-flex gap-2">
                <button className="btn btn-primary btn-sm" onClick={applyFilters}>
                  Apply
                </button>
                <button className="btn btn-outline-secondary btn-sm" onClick={resetFilters}>
                  Reset
                </button>
              </div>
            </div>
          </div>

          <div className="col-lg-9">
            {error && (
              <div className="alert alert-danger py-2" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success py-2" role="alert">
                {success}
              </div>
            )}

            <div className="panel-card p-3 p-md-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 mb-0">{isAdmin ? 'All Organization Tasks' : 'My Tasks'}</h2>
                <button className="btn btn-teamflow" onClick={openCreateModal}>
                  Create New Task
                </button>
              </div>

              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Task Title</th>
                      <th>Created By</th>
                      <th>Assigned To</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading && (
                      <tr>
                        <td colSpan="5" className="text-center py-4">
                          Loading tasks...
                        </td>
                      </tr>
                    )}

                    {!loading && tasks.length === 0 && (
                      <tr>
                        <td colSpan="5" className="text-center py-4 text-muted">
                          No tasks found. Try creating one.
                        </td>
                      </tr>
                    )}

                    {!loading &&
                      tasks.map((task) => {
                        const allowEdit = canEditTask(task)
                        const allowDelete = canDeleteTask(task)

                        return (
                          <tr key={task.id}>
                            <td>{task.title}</td>
                            <td>{task.createdByName || '-'}</td>
                            <td>{task.assignedToName || 'Unassigned'}</td>
                            <td>
                              <span className={getStatusBadgeClass(task.status)}>
                                {STATUS_LABELS[task.status] || task.status}
                              </span>
                            </td>
                            <td className="text-end">
                              <div className="btn-group btn-group-sm">
                                <button
                                  className="btn btn-outline-primary"
                                  onClick={() => openEditModal(task)}
                                  disabled={!allowEdit}
                                  title={allowEdit ? 'Edit task' : 'Only assignee or admin can edit'}
                                >
                                  Edit
                                </button>
                                <button
                                  className="btn btn-outline-danger"
                                  onClick={() => onTaskDelete(task.id)}
                                  disabled={!allowDelete}
                                  title={allowDelete ? 'Delete task' : 'Only creator or admin can delete'}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <>
          <div className="modal-backdrop-custom" onClick={closeModal} />
          <div className="modal d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog" role="document">
              <div className="modal-content">
                <div className="modal-header app-modal-header text-white">
                  <h5 className="modal-title">{editingTask ? 'Edit Task' : 'Create New Task'}</h5>
                  <button type="button" className="btn-close btn-close-white" onClick={closeModal} />
                </div>
                <form onSubmit={onTaskSave}>
                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label">Task Title</label>
                      <input
                        className={`form-control ${formErrors.title ? 'is-invalid' : ''}`}
                        name="title"
                        value={taskForm.title}
                        onChange={onTaskFormChange}
                        required
                      />
                      {formErrors.title && <div className="invalid-feedback">{formErrors.title}</div>}
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Description</label>
                      <textarea
                        className="form-control"
                        rows="3"
                        name="description"
                        value={taskForm.description}
                        onChange={onTaskFormChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Status</label>
                      <select
                        className={`form-select ${formErrors.status ? 'is-invalid' : ''}`}
                        name="status"
                        value={taskForm.status}
                        onChange={onTaskFormChange}
                      >
                        {STATUS_OPTIONS.map((statusOption) => (
                          <option key={statusOption} value={statusOption}>
                            {statusOption}
                          </option>
                        ))}
                      </select>
                      {formErrors.status && <div className="invalid-feedback">{formErrors.status}</div>}
                    </div>

                    <div className="mb-0">
                      <label className="form-label">Assigned To</label>
                      <select
                        className="form-select"
                        name="assignedTo"
                        value={taskForm.assignedTo}
                        onChange={onTaskFormChange}
                      >
                        <option value="">Unassigned</option>
                        {assigneeOptions.map((assignee) => (
                          <option key={assignee.id} value={assignee.id}>
                            {assignee.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={closeModal}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-teamflow">
                      Save Task
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default DashboardPage
