import { useAppSelector } from '../../../app/hooks'
import { useGetRolesQuery } from '../../roles/rolesApi'

export default function DashboardPage() {
  const user = useAppSelector((state) => state.auth.user)
  const { data: roles = [], isLoading } = useGetRolesQuery()

  const totalRoles = roles.length
  const systemRoles = roles.filter((role) => role.isSystem).length
  const customRoles = totalRoles - systemRoles
  const recentRoles = [...roles].slice(0, 5)

  return (
    <section>
      <div className="dashboard-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">
            Welcome {user?.fullName || user?.email || 'User'}. Here is a live view of role access
            and security posture.
          </p>
        </div>
        <span className="status-badge">Session Protected</span>
      </div>

      <div className="stats-grid">
        <article className="card stat-card">
          <p className="muted">Total roles</p>
          <h2>{isLoading ? '...' : totalRoles}</h2>
          <p className="muted">Available access groups in the platform.</p>
        </article>
        <article className="card stat-card">
          <p className="muted">System roles</p>
          <h2>{isLoading ? '...' : systemRoles}</h2>
          <p className="muted">Core roles provisioned by the application.</p>
        </article>
        <article className="card stat-card">
          <p className="muted">Custom roles</p>
          <h2>{isLoading ? '...' : customRoles}</h2>
          <p className="muted">Business-defined roles for teams and workflows.</p>
        </article>
      </div>

      <div className="grid-2">
        <article className="card">
          <h3>Recent roles</h3>
          {isLoading ? <p className="muted">Loading latest roles...</p> : null}
          {!isLoading && recentRoles.length === 0 ? (
            <p className="muted">No roles available yet.</p>
          ) : null}
          {!isLoading && recentRoles.length > 0 ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRoles.map((role) => (
                    <tr key={role.id}>
                      <td>{role.name}</td>
                      <td>{role.description || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </article>

        <article className="card">
          <h3>Security checklist</h3>
          <ul className="dashboard-list">
            <li>JWT access token is used in Authorization header.</li>
            <li>Refresh token is sent via secure cookie flow.</li>
            <li>Auto-refresh with retry protects active sessions.</li>
            <li>Role-based route guard controls privileged pages.</li>
          </ul>
        </article>
      </div>
    </section>
  )
}
