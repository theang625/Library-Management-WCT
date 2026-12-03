import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { booksApi, categoriesApi } from '../services/api';

const PAGE_SIZE = 10;

const emptyForm = {
  title: '',
  author: '',
  isbn: '',
  published_year: '',
  total_copies: 1,
  available_copies: 1,
  category_id: '',
};

export default function BooksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter & pagination states
  const [searchInput, setSearchInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ search: '', categoryId: '' });
  const [currentPage, setCurrentPage] = useState(1);

  // Alert banner
  const [alertMessage, setAlertMessage] = useState('');
  const [isError, setIsError] = useState(false);

  // Modal states (Create / Edit & View)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [viewingBook, setViewingBook] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [booksRes, categoriesRes] = await Promise.all([
        booksApi.list(),
        categoriesApi.list(),
      ]);
      setBooks(booksRes.data);
      setCategories(categoriesRes.data);
    } catch (err) {
      console.error('Error loading books or categories:', err);
      setIsError(true);
      setAlertMessage('Failed to load books from the Laravel API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([booksApi.list(), categoriesApi.list()])
      .then(([booksRes, categoriesRes]) => {
        if (!active) return;
        setBooks(booksRes.data);
        setCategories(categoriesRes.data);
      })
      .catch((err) => {
        console.error('Error loading books or categories:', err);
        if (active) {
          setIsError(true);
          setAlertMessage('Failed to load books from the Laravel API.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const isCreateFromQuery = searchParams.get('new') === '1';
  const showFormModal = isFormOpen || isCreateFromQuery;

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingBook(null);
    setForm(emptyForm);
    setErrors({});
    if (isCreateFromQuery) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('new');
      setSearchParams(nextParams, { replace: true });
    }
  };

  // Filtered list based on applied Filter button
  const filteredBooks = books.filter((book) => {
    const query = appliedFilters.search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      book.title?.toLowerCase().includes(query) ||
      book.author?.toLowerCase().includes(query) ||
      book.isbn?.toLowerCase().includes(query);

    const matchesCategory =
      !appliedFilters.categoryId ||
      String(book.category_id) === String(appliedFilters.categoryId);

    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedBooks = filteredBooks.slice(startIndex, startIndex + PAGE_SIZE);
  const showingFrom = filteredBooks.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + PAGE_SIZE, filteredBooks.length);

  const handleApplyFilter = (e) => {
    e.preventDefault();
    setAppliedFilters({ search: searchInput, categoryId: categoryInput });
    setCurrentPage(1);
  };

  const handleResetFilter = () => {
    setSearchInput('');
    setCategoryInput('');
    setAppliedFilters({ search: '', categoryId: '' });
    setCurrentPage(1);
  };

  const openCreateModal = () => {
    setEditingBook(null);
    setForm({
      ...emptyForm,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    setForm({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      published_year: book.published_year ?? '',
      total_copies: book.total_copies ?? 1,
      available_copies: book.available_copies ?? 1,
      category_id: book.category_id ? String(book.category_id) : '',
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setIsError(false);

    const payload = {
      ...form,
      published_year: form.published_year === '' ? null : Number(form.published_year),
      total_copies: Number(form.total_copies),
      available_copies: Number(form.available_copies),
      category_id: form.category_id === '' ? null : Number(form.category_id),
    };

    try {
      if (editingBook) {
        await booksApi.update(editingBook.id, payload);
        setAlertMessage(`Book "${payload.title}" updated`);
      } else {
        await booksApi.create(payload);
        setAlertMessage(`Book "${payload.title}" created`);
      }
      closeFormModal();
      await loadData();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        setIsError(true);
        setAlertMessage('Could not save book. Please check your API server.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (book) => {
    if (!window.confirm(`Delete "${book.title}"?`)) return;
    setIsError(false);

    try {
      await booksApi.remove(book.id);
      setBooks((prev) => prev.filter((item) => item.id !== book.id));
      setAlertMessage(`Book "${book.title}" deleted`);
    } catch (err) {
      console.error(err);
      setIsError(true);
      setAlertMessage('Failed to delete book.');
    }
  };

  return (
    <div className="max-w-6xl w-full mx-auto px-4 py-6 space-y-4">
      {/* Dismissible Status Banner */}
      {alertMessage && (
        <div
          className={`px-4 py-3 flex items-center justify-between text-sm rounded ${
            isError
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'lib-alert-success'
          }`}
        >
          <span>{isError ? alertMessage : `✓ ${alertMessage}`}</span>
          <button
            type="button"
            onClick={() => setAlertMessage('')}
            className="font-bold opacity-70 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold text-gray-900">Books</h1>
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-gray-600 text-white">
            {filteredBooks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="lib-btn-primary px-3.5 py-2 text-sm cursor-pointer"
        >
          + New book
        </button>
      </div>

      {/* Main Card */}
      <div className="lib-card p-4 space-y-4">
        {/* Search & Filter Controls */}
        <form onSubmit={handleApplyFilter} className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            >
              <path
                fillRule="evenodd"
                d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
                clipRule="evenodd"
              />
            </svg>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title, author, or ISBN"
              className="w-full border border-gray-300 rounded pl-9 pr-3 py-1.5 text-sm bg-white focus:outline-none focus:border-[#198754]"
            />
          </div>

          <select
            value={categoryInput}
            onChange={(e) => setCategoryInput(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-[#198754]"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <button type="submit" className="lib-btn-primary px-4 py-1.5 text-sm cursor-pointer">
            Filter
          </button>

          <button
            type="button"
            onClick={handleResetFilter}
            className="border border-gray-300 rounded px-4 py-1.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Reset
          </button>
        </form>

        {/* Books Table */}
        {loading ? (
          <p className="py-8 text-center text-sm text-gray-500">Loading books...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-700 font-semibold">
                  <th className="py-2.5 px-3">ISBN</th>
                  <th className="py-2.5 px-3">Title / Author</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Year</th>
                  <th className="py-2.5 px-3">Copies</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedBooks.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-gray-500">
                      No books found.
                    </td>
                  </tr>
                ) : (
                  paginatedBooks.map((book) => (
                    <tr key={book.id} className="hover:bg-gray-50/80">
                      <td className="py-3 px-3 text-gray-600 font-mono text-xs">{book.isbn}</td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-gray-900">{book.title}</div>
                        <div className="text-xs text-gray-500">{book.author}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="border border-gray-300 text-gray-700 text-xs px-2 py-0.5 rounded bg-gray-50">
                          {book.category?.name || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-gray-700">{book.published_year || '-'}</td>
                      <td className="py-3 px-3">
                        {book.available_copies > 0 ? (
                          <span className="bg-[#198754] text-white text-xs font-medium px-2 py-0.5 rounded">
                            {book.available_copies} copies
                          </span>
                        ) : (
                          <span className="bg-[#dc3545] text-white text-xs font-medium px-2 py-0.5 rounded">
                            No copies
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            title="View"
                            aria-label={`View ${book.title}`}
                            onClick={() => setViewingBook(book)}
                            className="border border-sky-400 text-sky-600 hover:bg-sky-50 p-1.5 rounded cursor-pointer"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              className="w-3.5 h-3.5"
                            >
                              <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                              <path
                                fillRule="evenodd"
                                d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </button>
                          <button
                            type="button"
                            title="Edit"
                            aria-label={`Edit ${book.title}`}
                            onClick={() => openEditModal(book)}
                            className="border border-gray-300 text-gray-700 hover:bg-gray-100 p-1.5 rounded cursor-pointer"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              className="w-3.5 h-3.5"
                            >
                              <path d="m5.433 13.917 1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65Z" />
                              <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0 0 10 3H4.75A2.75 2.75 0 0 0 2 5.75v9.5A2.75 2.75 0 0 0 4.75 18h9.5A2.75 2.75 0 0 0 17 15.25V10a.75.75 0 0 0-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5Z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            title="Delete"
                            aria-label={`Delete ${book.title}`}
                            onClick={() => handleDelete(book)}
                            className="border border-rose-400 text-rose-600 hover:bg-rose-50 p-1.5 rounded cursor-pointer"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              className="w-3.5 h-3.5"
                            >
                              <path
                                fillRule="evenodd"
                                d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer Summary + Pagination */}
        <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
          <span>
            Showing <strong className="text-gray-700">{showingFrom}</strong> to{' '}
            <strong className="text-gray-700">{showingTo}</strong> of{' '}
            <strong className="text-gray-700">{filteredBooks.length}</strong> results
          </span>

          {totalPages > 1 && (
            <div className="inline-flex items-center border border-gray-300 rounded overflow-hidden">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 cursor-pointer border-r border-gray-300"
              >
                &lsaquo;
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`px-2.5 py-1 border-r border-gray-300 cursor-pointer ${
                    page === safePage
                      ? 'bg-[#198754] text-white font-semibold'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
              >
                &rsaquo;
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold text-gray-900">
                {editingBook ? 'Edit Book' : 'Add New Book'}
              </h2>
              <button
                type="button"
                onClick={closeFormModal}
                className="text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-sm">
              <div>
                <label className="block font-medium mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
                {errors.title && <p className="text-red-600 text-xs mt-1">{errors.title[0]}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Author</label>
                  <input
                    type="text"
                    name="author"
                    value={form.author}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  />
                  {errors.author && <p className="text-red-600 text-xs mt-1">{errors.author[0]}</p>}
                </div>

                <div>
                  <label className="block font-medium mb-1">ISBN</label>
                  <input
                    type="text"
                    name="isbn"
                    value={form.isbn}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  />
                  {errors.isbn && <p className="text-red-600 text-xs mt-1">{errors.isbn[0]}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Category</label>
                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.category_id && (
                    <p className="text-red-600 text-xs mt-1">{errors.category_id[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block font-medium mb-1">Published Year</label>
                  <input
                    type="number"
                    name="published_year"
                    value={form.published_year}
                    onChange={handleChange}
                    placeholder="2024"
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  />
                  {errors.published_year && (
                    <p className="text-red-600 text-xs mt-1">{errors.published_year[0]}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Total Copies</label>
                  <input
                    type="number"
                    min="0"
                    name="total_copies"
                    value={form.total_copies}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  />
                  {errors.total_copies && (
                    <p className="text-red-600 text-xs mt-1">{errors.total_copies[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block font-medium mb-1">Available Copies</label>
                  <input
                    type="number"
                    min="0"
                    name="available_copies"
                    value={form.available_copies}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  />
                  {errors.available_copies && (
                    <p className="text-red-600 text-xs mt-1">{errors.available_copies[0]}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="lib-btn-primary px-4 py-2 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Saving...' : editingBook ? 'Update Book' : 'Create Book'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Book Details Modal */}
      {viewingBook && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl space-y-3 text-sm">
            <div className="flex items-center justify-between border-b pb-2">
              <h2 className="text-lg font-bold text-gray-900">{viewingBook.title}</h2>
              <button
                type="button"
                onClick={() => setViewingBook(null)}
                className="text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p><span className="font-semibold">Author:</span> {viewingBook.author}</p>
            <p><span className="font-semibold">ISBN:</span> {viewingBook.isbn}</p>
            <p><span className="font-semibold">Category:</span> {viewingBook.category?.name || '-'}</p>
            <p><span className="font-semibold">Published Year:</span> {viewingBook.published_year || '-'}</p>
            <p>
              <span className="font-semibold">Copies:</span>{' '}
              {viewingBook.available_copies} available / {viewingBook.total_copies} total
            </p>
            <div className="pt-3 border-t text-right">
              <button
                type="button"
                onClick={() => setViewingBook(null)}
                className="lib-btn-primary px-4 py-1.5 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
