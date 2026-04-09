import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import * as XLSX from 'xlsx'
import {
  useCreateRoleMutation,
  useDeleteRoleMutation,
  useGetRolesQuery,
  useUpdateRoleMutation,
} from '../rolesApi'

function RoleForm({ defaultValues, onSubmit, submitLabel, isLoading, onCancel }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues })

  return (
    <form className="form-grid" onSubmit={handleSubmit(onSubmit)}>
      <label className="field">
        <span>Role name</span>
        <input
          type="text"
          placeholder="Ex: Admin"
          {...register('name', { required: 'Role name is required.' })}
        />
        {errors.name ? <small className="error">{errors.name.message}</small> : null}
      </label>

      <label className="field">
        <span>Description</span>
        <textarea
          rows="3"
          placeholder="Describe what this role can do."
          {...register('description')}
        />
      </label>

      <div className="actions-row">
        <button className="btn btn-primary" type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : submitLabel}
        </button>
        {onCancel ? (
          <button type="button" className="btn btn-light" onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  )
}

export default function RolesPage() {
  const { data: roles = [], isLoading, isError, refetch } = useGetRolesQuery()
  const [createRole, { isLoading: isCreating }] = useCreateRoleMutation()
  const [updateRole, { isLoading: isUpdating }] = useUpdateRoleMutation()
  const [deleteRole] = useDeleteRoleMutation()
  const [editingRoleId, setEditingRoleId] = useState(null)
  const [deletingRoleId, setDeletingRoleId] = useState(null)
  const [actionError, setActionError] = useState('')

  const editingRole = useMemo(
    () => roles.find((role) => role.id === editingRoleId) || null,
    [editingRoleId, roles],
  )

  const handleCreate = async (formData) => {
    try {
      setActionError('')
      await createRole(formData).unwrap()
    } catch (error) {
      setActionError(error?.data?.message || 'Unable to create role. Please try again.')
    }
  }

  const handleUpdate = async (formData) => {
    if (!editingRole) return
    try {
      setActionError('')
      await updateRole({ id: editingRole.id, ...formData }).unwrap()
      setEditingRoleId(null)
    } catch (error) {
      setActionError(error?.data?.message || 'Unable to update role. Please try again.')
    }
  }

  const handleDelete = async (id) => {
    try {
      setActionError('')
      setDeletingRoleId(id)
      await deleteRole(id).unwrap()
    } catch (error) {
      setActionError(error?.data?.message || 'Unable to delete role. Please try again.')
    } finally {
      setDeletingRoleId(null)
    }
  }

  const handleExport = () => {
    const rows = roles.map((role) => ({
      ID: role.id,
      Name: role.name,
      Description: role.description || '',
      CreatedAt: role.createdAt || '',
    }))
    const worksheet = XLSX.utils.json_to_sheet(rows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Roles')
    XLSX.writeFile(workbook, 'roles-export.xlsx')
  }

  return (
    <section>
      <div className="title-row">
        <div>
          <h1>Roles</h1>
          <p className="muted">Create, edit, list, delete, and export roles.</p>
        </div>
        <button type="button" className="btn btn-light" onClick={handleExport}>
          Export Excel
        </button>
      </div>

      <div className="grid-2">
        <article className="card">
          <h3>Add role</h3>
          <RoleForm
            defaultValues={{ name: '', description: '' }}
            onSubmit={handleCreate}
            submitLabel="Create role"
            isLoading={isCreating}
          />
        </article>

        <article className="card">
          <h3>{editingRole ? 'Edit role' : 'Select a role to edit'}</h3>
          {editingRole ? (
            <RoleForm
              defaultValues={{
                name: editingRole.name || '',
                description: editingRole.description || '',
              }}
              onSubmit={handleUpdate}
              submitLabel="Update role"
              isLoading={isUpdating}
              onCancel={() => setEditingRoleId(null)}
            />
          ) : (
            <p className="muted">Choose a row from the table to edit role details.</p>
          )}
        </article>
      </div>

      <article className="card">
        <div className="title-row">
          <h3>Role list</h3>
          <button type="button" className="btn btn-light" onClick={refetch}>
            Refresh
          </button>
        </div>

        {isLoading ? <p>Loading roles...</p> : null}
        {isError ? <p className="error">Failed to load roles.</p> : null}
        {actionError ? <p className="error">{actionError}</p> : null}

        {!isLoading && !isError ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {roles.map((role) => (
                  <tr key={role.id}>
                    <td>{role.name}</td>
                    <td>{role.description || '-'}</td>
                    <td className="actions-row">
                      <button
                        className="btn btn-light"
                        type="button"
                        onClick={() => setEditingRoleId(role.id)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger"
                        type="button"
                        onClick={() => handleDelete(role.id)}
                        disabled={deletingRoleId === role.id}
                      >
                        {deletingRoleId === role.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </article>
    </section>
  )
}
