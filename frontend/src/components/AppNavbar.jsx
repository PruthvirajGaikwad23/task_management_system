import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const AppNavbar = () => {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar navbar-expand-lg app-navbar mb-4">
      <div className="container-fluid px-4">
        <Link className="navbar-brand text-white fw-bold fs-3" to="/dashboard">
          TEAMFLOW
        </Link>

        <div className="d-flex align-items-center gap-2 ms-auto">
          {isAdmin && location.pathname !== '/users' && (
            <Link className="btn btn-outline-light btn-sm" to="/users">
              User Management
            </Link>
          )}

          {location.pathname === '/users' && (
            <Link className="btn btn-outline-light btn-sm" to="/dashboard">
              Back To Dashboard
            </Link>
          )}

          <span className="badge text-bg-light px-3 py-2">
            {user?.name || 'User'} ({user?.role || 'USER'})
          </span>

          <button className="btn btn-light btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}

export default AppNavbar
