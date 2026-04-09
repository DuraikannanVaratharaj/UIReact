import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useLogoutMutation } from '../features/auth/authApi'
import { useAppSelector } from '../app/hooks'

export default function AppShell() {
  const navigate = useNavigate()
  const [logout, { isLoading }] = useLogoutMutation()
  const user = useAppSelector((state) => state.auth.user)

  const handleLogout = async () => {
    try {
      await logout().unwrap()
    } finally {
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h2 className="brand">UI Admin</h2>
        <nav>
          <NavLink to="/dashboard" className="nav-link">
            Dashboard
          </NavLink>
          <NavLink to="/roles" className="nav-link">
            Roles
          </NavLink>
        </nav>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <p className="topbar-label">Signed in as</p>
            <strong>{user?.fullName || user?.email || 'User'}</strong>
          </div>
          <button className="btn btn-light" onClick={handleLogout} disabled={isLoading}>
            {isLoading ? 'Signing out...' : 'Sign out'}
          </button>
        </header>
        <div className="page-wrap">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
