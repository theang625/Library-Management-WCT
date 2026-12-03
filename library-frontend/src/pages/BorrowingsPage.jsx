import { useCallback, useEffect, useState } from 'react';
import AlertBanner from '../components/AlertBanner';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { booksApi, borrowingsApi, usersApi } from '../services/api';

const emptyForm = {
  user_id: '',
  book_id: '',
  due_date: '',
};

export default function BorrowingsPage() {
  const [borrowings, setBorrowings] = useState([]);
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [deletingBorrowing, setDeletingBorrowing] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [borrowingsRes, usersRes, booksRes] = await Promise.all([
        borrowingsApi.list(),
        usersApi.list(),
        booksApi.list(),
      ]);
      setBorrowings(borrowingsRes.data);
      setUsers(usersRes.data);
      setBooks(booksRes.data);
    } catch (err) {
      console.error(err);
      setIsError(true);
      setMessage('Could not load borrowings from API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([borrowingsApi.list(), usersApi.list(), booksApi.list()])
      .then(([borrowingsRes, usersRes, booksRes]) => {
        if (!active) return;
        setBorrowings(borrowingsRes.data);
        setUsers(usersRes.data);
        setBooks(booksRes.data);
      })
      .catch((err) => {
        console.error(err);
        if (active) {
          setIsError(true);
          setMessage('Could not load borrowings from API.');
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

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setMessage('');
    setIsError(false);

    try {
      await borrowingsApi.create({
        user_id: form.user_id ? Number(form.user_id) : null,
        book_id: form.book_id ? Number(form.book_id) : null,
        due_date: form.due_date,
      });
      setForm(emptyForm);
      setMessage('Borrowing recorded.');
      await loadData();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
        if (err.response.data.message && !err.response.data.errors) {
          setIsError(true);
          setMessage(err.response.data.message);
        }
      } else {
        setIsError(true);
        setMessage('Failed to create borrowing.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkReturned = async (borrowing) => {
    setIsError(false);
    try {
      await borrowingsApi.update(borrowing.id, { status: 'returned' });
      setMessage('Book marked as returned.');
      await loadData();
    } catch (err) {
      console.error(err);
      setIsError(true);
      setMessage('Failed to update borrowing.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingBorrowing) return;
    setDeleting(true);
    setIsError(false);
    try {
      await borrowingsApi.remove(deletingBorrowing.id);
      setBorrowings((prev) => prev.filter((item) => item.id !== deletingBorrowing.id));
      setMessage('Borrowing record deleted.');
      setDeletingBorrowing(null);
    } catch (err) {
      console.error(err);
      setIsError(true);
      setMessage('Failed to delete borrowing.');
      setDeletingBorrowing(null);
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (value) => (value ? String(value).slice(0, 10) : '-');

  return (
    <div className="max-w-6xl w-full mx-auto px-4 py-6 space-y-4">
      <AlertBanner message={message} isError={isError} onClose={() => setMessage('')} />

      <div className="flex items-center gap-2.5">
        <h1 className="text-2xl font-bold text-gray-900">Borrowings</h1>
        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-gray-600 text-white">
          {borrowings.length}
        </span>
      </div>

      {/* Borrow Book Form */}
      <form onSubmit={handleCreate} className="lib-card p-4 space-y-4 text-sm">
        <h2 className="font-semibold text-gray-900">Borrow a Book</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block font-medium mb-1">Member</label>
            <select
              name="user_id"
              value={form.user_id}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
            >
              <option value="">Select member</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
            {errors.user_id && <p className="text-red-600 text-xs mt-1">{errors.user_id[0]}</p>}
          </div>

          <div>
            <label className="block font-medium mb-1">Book</label>
            <select
              name="book_id"
              value={form.book_id}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
            >
              <option value="">Select book</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title} ({book.available_copies} avail.)
                </option>
              ))}
            </select>
            {errors.book_id && <p className="text-red-600 text-xs mt-1">{errors.book_id[0]}</p>}
          </div>

          <div>
            <label className="block font-medium mb-1">Due Date</label>
            <input
              type="date"
              name="due_date"
              value={form.due_date}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
            />
            {errors.due_date && <p className="text-red-600 text-xs mt-1">{errors.due_date[0]}</p>}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="lib-btn-primary px-4 py-2 disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Saving...' : 'Borrow Book'}
        </button>
      </form>

      {/* Borrowings Table */}
      <div className="lib-card p-4">
        {loading ? (
          <p className="py-8 text-center text-sm text-gray-500">Loading borrowings...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-700 font-semibold">
                  <th className="py-2.5 px-3">ID</th>
                  <th className="py-2.5 px-3">Member</th>
                  <th className="py-2.5 px-3">Book</th>
                  <th className="py-2.5 px-3">Borrowed</th>
                  <th className="py-2.5 px-3">Due</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {borrowings.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-gray-500">
                      No borrowing records found.
                    </td>
                  </tr>
                ) : (
                  borrowings.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/80">
                      <td className="py-3 px-3 text-gray-600">{item.id}</td>
                      <td className="py-3 px-3 font-medium text-gray-900">
                        {item.user?.name || `User #${item.user_id}`}
                      </td>
                      <td className="py-3 px-3 text-gray-700">
                        {item.book?.title || `Book #${item.book_id}`}
                      </td>
                      <td className="py-3 px-3 text-gray-600">{formatDate(item.borrowed_date)}</td>
                      <td className="py-3 px-3 text-gray-600">{formatDate(item.due_date)}</td>
                      <td className="py-3 px-3">
                        {item.status === 'returned' ? (
                          <span className="bg-[#198754] text-white text-xs font-medium px-2 py-0.5 rounded">
                            Returned
                          </span>
                        ) : (
                          <span className="bg-amber-500 text-white text-xs font-medium px-2 py-0.5 rounded">
                            Borrowed
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right space-x-2 whitespace-nowrap">
                        {item.status !== 'returned' && (
                          <button
                            type="button"
                            onClick={() => handleMarkReturned(item)}
                            className="border border-emerald-500 text-emerald-700 hover:bg-emerald-50 px-2.5 py-1 rounded text-xs cursor-pointer"
                          >
                            Return
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeletingBorrowing(item)}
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
        isOpen={Boolean(deletingBorrowing)}
        title="Delete borrowing"
        itemName={
          deletingBorrowing
            ? `${deletingBorrowing.book?.title || `Book #${deletingBorrowing.book_id}`}`
            : ''
        }
        description="This cannot be undone."
        deleting={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeletingBorrowing(null)}
      />
    </div>
  );
}
