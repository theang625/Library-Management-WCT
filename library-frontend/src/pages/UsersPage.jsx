import { useCallback, useEffect, useState } from 'react';
import AlertBanner from '../components/AlertBanner';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { usersApi } from '../services/api';

const emptyForm = { name: '', email: '', phone: '' };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [deletingUser, setDeletingUser] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await usersApi.list();
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      setIsError(true);
      setMessage('Could not load members from API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    usersApi
      .list()
      .then((res) => {
        if (active) setUsers(res.data);
      })
      .catch((err) => {
        console.error(err);
        if (active) {
          setIsError(true);
          setMessage('Could not load members from API.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setMessage('');
    setIsError(false);

    try {
      if (editingId) {
        await usersApi.update(editingId, form);
        setMessage('Member updated.');
      } else {
        await usersApi.create(form);
        setMessage('Member added.');
      }
      setForm(emptyForm);
      setEditingId(null);
      await fetchUsers();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        setIsError(true);
        setMessage('Something went wrong saving the member.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (user) => {
    setEditingId(user.id);
    setForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
    });
    setErrors({});
    setMessage('');
    setIsError(false);
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    setDeleting(true);
    setIsError(false);
    try {
      await usersApi.remove(deletingUser.id);
      setMessage('Member deleted.');
      setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id));
      setDeletingUser(null);
    } catch (err) {
      console.error(err);
      setIsError(true);
      setMessage('Failed to delete member.');
      setDeletingUser(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-6xl w-full mx-auto px-4 py-6 space-y-4">
      <AlertBanner message={message} isError={isError} onClose={() => setMessage('')} />

      <div className="flex items-center gap-2.5">
        <h1 className="text-2xl font-bold text-gray-900">Members</h1>
        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-gray-600 text-white">
          {users.length}
        </span>
      </div>

      {/* Create / Edit Form */}
      <form onSubmit={handleSubmit} className="lib-card p-4 space-y-4">
        <h2 className="font-semibold text-gray-900">
          {editingId ? `Edit Member #${editingId}` : 'Add New Member'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <label className="block font-medium mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
              placeholder="Sokha Chan"
            />
            {errors.name && (
              <p className="text-red-600 text-xs mt-1">{errors.name[0]}</p>
            )}
          </div>

          <div>
            <label className="block font-medium mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
              placeholder="sokha@example.com"
            />
            {errors.email && (
              <p className="text-red-600 text-xs mt-1">{errors.email[0]}</p>
            )}
          </div>

          <div>
            <label className="block font-medium mb-1">Phone</label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
              placeholder="012345678"
            />
            {errors.phone && (
              <p className="text-red-600 text-xs mt-1">{errors.phone[0]}</p>
            )}
          </div>
        </div>

        <div className="flex gap-2 text-sm">
          <button
            type="submit"
            disabled={submitting}
            className="lib-btn-primary px-4 py-2 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Saving...' : editingId ? 'Update Member' : 'Create Member'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Members Table */}
      <div className="lib-card p-4">
        {loading ? (
          <p className="py-8 text-center text-sm text-gray-500">Loading members...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-700 font-semibold">
                  <th className="py-2.5 px-3">ID</th>
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">Phone</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-gray-500">
                      No members found.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50/80">
                      <td className="py-3 px-3 text-gray-600">{user.id}</td>
                      <td className="py-3 px-3 font-medium text-gray-900">{user.name}</td>
                      <td className="py-3 px-3 text-gray-700">{user.email}</td>
                      <td className="py-3 px-3 text-gray-600">{user.phone || '-'}</td>
                      <td className="py-3 px-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleEdit(user)}
                          className="border border-gray-300 text-gray-700 hover:bg-gray-100 px-2.5 py-1 rounded text-xs cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingUser(user)}
                          className="border border-rose-400 text-rose-600 hover:bg-rose-50 px-2.5 py-1 rounded text-xs cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DeleteConfirmModal
        isOpen={Boolean(deletingUser)}
        title="Delete member"
        itemName={deletingUser?.name}
        description="This cannot be undone."
        deleting={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeletingUser(null)}
      />
    </div>
  );
}
