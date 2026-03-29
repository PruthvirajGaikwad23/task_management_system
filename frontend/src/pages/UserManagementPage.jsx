import { useEffect, useState } from 'react'
import AppNavbar from '../components/AppNavbar'
import { registerRequest } from '../api/authApi'
import { deactivateUser, getUsers } from '../api/userApi'
import { getApiErrorMessage } from '../utils/apiError'

const UserManagementPage = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [formErrors, setFormErrors] = useState({})

  const loadUsers = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getUsers()
      setUsers(data)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Failed to load users.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const onFormChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setFormErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const openCreateModal = () => {
    setForm({ name: '', email: '', password: '' })
    setFormErrors({})
    setShowCreateModal(true)
    setError('')
    setSuccess('')
  }

  const closeCreateModal = () => setShowCreateModal(false)

  const validateForm = () => {
    const nextErrors = {}
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!form.name.trim()) {
      nextErrors.name = 'Name is required.'
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.'
    } else if (!emailPattern.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email.'
    }

    if (!form.password) {
      nextErrors.password = 'Password is required.'
    } else if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }

    return nextErrors
  }

  const createUser = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const validationErrors = validateForm()
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors)
      return
    }

    try {
      await registerRequest({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      })

      setSuccess('User created successfully. New users are created with USER role.')
      closeCreateModal()
      await loadUsers()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Failed to create user.'))
    }
  }

  const onDeactivate = async (userToDeactivate) => {
    const isConfirmed = window.confirm(`Deactivate user ${userToDeactivate.name}?`)
    if (!isConfirmed) {
      return
    }

    setError('')
    setSuccess('')
    try {
      await deactivateUser(userToDeactivate.id)
      setSuccess('User deactivated successfully.')
      await loadUsers()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Failed to deactivate user.'))
    }
  }

  return (
    <div className="app-shell">
      <AppNavbar />

      <div className="container-fluid px-4 pb-5">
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
            <h1 className="h4 mb-0">User Management</h1>
            <button className="btn btn-teamflow" onClick={openCreateModal}>
              Create New User
            </button>
          </div>

          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan="5" className="text-center py-4">
                      Loading users...
                    </td>
                  </tr>
                )}

                {!loading && users.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      No users found.
                    </td>
                  </tr>
                )}

                {!loading &&
                  users.map((entry) => (
                    <tr key={entry.id}>
                      <td>{entry.name}</td>
                      <td>{entry.email}</td>
                      <td>{entry.role}</td>
                      <td>
                        <span className={`badge ${entry.active ? 'text-bg-success' : 'text-bg-secondary'}`}>
                          {entry.active ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </td>
                      <td className="text-end">
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => onDeactivate(entry)}
                          disabled={!entry.active || entry.role === 'ADMIN'}
                        >
                          Deactivate
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showCreateModal && (
        <>
          <div className="modal-backdrop-custom" onClick={closeCreateModal} />
          <div className="modal d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog" role="document">
              <div className="modal-content">
                <div className="modal-header app-modal-header text-white">
                  <h5 className="modal-title">Create New User</h5>
                  <button type="button" className="btn-close btn-close-white" onClick={closeCreateModal} />
                </div>

                <form onSubmit={createUser}>
                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label">Name</label>
                      <input
                        className={`form-control ${formErrors.name ? 'is-invalid' : ''}`}
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={onFormChange}
                        required
                      />
                      {formErrors.name && <div className="invalid-feedback">{formErrors.name}</div>}
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Email</label>
                      <input
                        className={`form-control ${formErrors.email ? 'is-invalid' : ''}`}
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={onFormChange}
                        required
                      />
                      {formErrors.email && <div className="invalid-feedback">{formErrors.email}</div>}
                    </div>

                    <div className="mb-0">
                      <label className="form-label">Password</label>
                      <input
                        className={`form-control ${formErrors.password ? 'is-invalid' : ''}`}
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={onFormChange}
                        required
                      />
                      {formErrors.password && <div className="invalid-feedback">{formErrors.password}</div>}
                    </div>
                  </div>

                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={closeCreateModal}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-teamflow">
                      Save User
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

export default UserManagementPage
