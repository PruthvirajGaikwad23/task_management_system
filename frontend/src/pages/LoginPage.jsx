import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { loginRequest, registerRequest } from '../api/authApi'
import { useAuth } from '../context/AuthContext'
import { getApiErrorMessage } from '../utils/apiError'

const LoginPage = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [isRegisterMode, setIsRegisterMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  })

  const redirectPath = location.state?.from || '/dashboard'

  const onInputChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const toggleMode = () => {
    setError('')
    setIsRegisterMode((prev) => !prev)
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const payload = isRegisterMode
        ? { name: form.name.trim(), email: form.email.trim(), password: form.password }
        : { email: form.email.trim(), password: form.password }

      const authResponse = isRegisterMode
        ? await registerRequest(payload)
        : await loginRequest(payload)

      login(authResponse)
      navigate(redirectPath, { replace: true })
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          isRegisterMode
            ? 'Registration failed. Please check your data.'
            : 'Login failed. Please check your credentials.',
        ),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-wrapper">
      <div className="card shadow login-card">
        <div className="card-header login-card-header text-center text-white">
          <h1 className="h2 mb-0 fw-bold">TEAMFLOW</h1>
        </div>

        <div className="card-body p-4">
          <h2 className="h5 mb-3">{isRegisterMode ? 'Create Account' : 'Login'}</h2>

          {error && (
            <div className="alert alert-danger py-2" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit}>
            {isRegisterMode && (
              <div className="mb-3">
                <label className="form-label">Name</label>
                <input
                  className="form-control"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={onInputChange}
                  required
                />
              </div>
            )}

            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                className="form-control"
                type="email"
                name="email"
                value={form.email}
                onChange={onInputChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                className="form-control"
                type="password"
                name="password"
                value={form.password}
                onChange={onInputChange}
                minLength={6}
                required
              />
              {isRegisterMode && <small className="text-muted">Minimum 6 characters</small>}
            </div>

            <button className="btn btn-teamflow w-100" type="submit" disabled={loading}>
              {loading ? 'Please wait...' : isRegisterMode ? 'Register' : 'Login'}
            </button>
          </form>

          <button className="btn btn-link mt-3 p-0" type="button" onClick={toggleMode}>
            {isRegisterMode ? 'Already have an account? Login' : 'New user? Register now'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
