import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AlertBanner from '../components/AlertBanner';
import { booksApi, categoriesApi } from '../services/api';

const emptyForm = {
  title: '',
  author: '',
  isbn: '',
  published_year: '',
  total_copies: 1,
  available_copies: 1,
  category_id: '',
};

function ErrorIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      className="w-4 h-4 text-[#dc3545] pointer-events-none shrink-0"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
      />
    </svg>
  );
}

export default function BookFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [availableSynced, setAvailableSynced] = useState(true);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [alertMessage, setAlertMessage] = useState('');

  useEffect(() => {
    let active = true;
    const requests = isEditing
      ? [categoriesApi.list(), booksApi.get(id)]
      : [categoriesApi.list()];

    Promise.all(requests)
      .then(([categoriesRes, bookRes]) => {
        if (!active) return;
        const cats = categoriesRes.data;
        setCategories(cats);

        if (bookRes) {
          const book = bookRes.data;
          setForm({
            title: book.title || '',
            author: book.author || '',
            isbn: book.isbn || '',
            published_year: book.published_year ?? '',
            total_copies: book.total_copies ?? 1,
            available_copies: book.available_copies ?? 1,
            category_id: book.category_id ? String(book.category_id) : '',
          });
          setAvailableSynced(false);
        } else {
          setForm((prev) => ({
            ...prev,
            category_id: cats[0]?.id ? String(cats[0].id) : '',
          }));
        }
      })
      .catch((err) => {
        console.error('Error loading form data:', err);
        if (active) {
          setAlertMessage('Could not load book data from the API.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'total_copies' && !isEditing && availableSynced) {
      setForm((prev) => ({ ...prev, total_copies: value, available_copies: value }));
      return;
    }

    if (name === 'available_copies') {
      setAvailableSynced(false);
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setAlertMessage('');

    const payload = {
      ...form,
      published_year: form.published_year === '' ? null : Number(form.published_year),
      total_copies: Number(form.total_copies),
      available_copies: Number(form.available_copies),
      category_id: form.category_id === '' ? null : Number(form.category_id),
    };

    try {
      if (isEditing) {
        await booksApi.update(id, payload);
        navigate('/books', {
          state: { alertMessage: `Book "${payload.title}" updated` },
        });
      } else {
        await booksApi.create(payload);
        navigate('/books', {
          state: { alertMessage: `Book "${payload.title}" created` },
        });
      }
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        setAlertMessage('Could not save book. Please check your API server.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputBorder = (hasError) =>
    hasError
      ? 'border-[#dc3545] focus:border-[#dc3545]'
      : 'border-gray-300 focus:border-[#198754]';

  return (
    <div className="max-w-4xl w-full mx-auto px-4 py-6 space-y-4">
      <AlertBanner
        message={alertMessage}
        isError
        onClose={() => setAlertMessage('')}
      />

      <div className="lib-card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2">
          {isEditing ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-5 h-5 text-gray-700"
            >
              <path d="m5.433 13.917 1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65Z" />
              <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0 0 10 3H4.75A2.75 2.75 0 0 0 2 5.75v9.5A2.75 2.75 0 0 0 4.75 18h9.5A2.75 2.75 0 0 0 17 15.25V10a.75.75 0 0 0-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5Z" />
            </svg>
          ) : (
            <span className="text-xl font-normal text-gray-700 leading-none">+</span>
          )}
          <h1 className="text-xl font-semibold text-gray-800">
            {isEditing ? 'Edit book' : 'New book'}
          </h1>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-gray-500">Loading book form...</p>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
            {/* Row 1: ISBN & Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-gray-700 mb-1">
                  ISBN <span className="text-[#dc3545]">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="isbn"
                    value={form.isbn}
                    onChange={handleChange}
                    placeholder="978-0-13-468599-1"
                    className={`w-full border rounded px-3 py-2 bg-white focus:outline-none ${
                      errors.isbn ? 'pr-9' : ''
                    } ${inputBorder(errors.isbn)}`}
                  />
                  {errors.isbn && (
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                      <ErrorIcon />
                    </span>
                  )}
                </div>
                {errors.isbn && (
                  <p className="text-[#dc3545] text-xs mt-1">{errors.isbn[0]}</p>
                )}
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">
                  Category <span className="text-[#dc3545]">*</span>
                </label>
                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  className={`w-full border rounded px-3 py-2 bg-white focus:outline-none ${inputBorder(
                    errors.category_id
                  )}`}
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {errors.category_id && (
                  <p className="text-[#dc3545] text-xs mt-1">{errors.category_id[0]}</p>
                )}
              </div>
            </div>

            {/* Row 2: Title */}
            <div>
              <label className="block font-medium text-gray-700 mb-1">
                Title <span className="text-[#dc3545]">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Clean Code"
                  className={`w-full border rounded px-3 py-2 bg-white focus:outline-none ${
                    errors.title ? 'pr-9' : ''
                  } ${inputBorder(errors.title)}`}
                />
                {errors.title && (
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                    <ErrorIcon />
                  </span>
                )}
              </div>
              {errors.title && (
                <p className="text-[#dc3545] text-xs mt-1">{errors.title[0]}</p>
              )}
            </div>

            {/* Row 3: Author, Year, Total Copies, Available Copies */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-6">
                <label className="block font-medium text-gray-700 mb-1">
                  Author <span className="text-[#dc3545]">*</span>
                </label>
                <div
                  className={`flex items-stretch border rounded overflow-hidden bg-white focus-within:outline-none ${inputBorder(
                    errors.author
                  )}`}
                >
                  <span className="px-2.5 bg-gray-100 border-r border-gray-300 flex items-center text-gray-500">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.6}
                      stroke="currentColor"
                      className="w-4 h-4"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                      />
                    </svg>
                  </span>
                  <input
                    type="text"
                    name="author"
                    value={form.author}
                    onChange={handleChange}
                    placeholder="Robert C. Martin"
                    className="w-full px-3 py-2 focus:outline-none bg-white"
                  />
                  {errors.author && (
                    <span className="pr-2.5 flex items-center">
                      <ErrorIcon />
                    </span>
                  )}
                </div>
                {errors.author && (
                  <p className="text-[#dc3545] text-xs mt-1">{errors.author[0]}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block font-medium text-gray-700 mb-1">Year</label>
                <div className="relative">
                  <input
                    type="number"
                    name="published_year"
                    value={form.published_year}
                    onChange={handleChange}
                    placeholder="2024"
                    className={`w-full border rounded px-3 py-2 bg-white focus:outline-none ${
                      errors.published_year ? 'pr-8' : ''
                    } ${inputBorder(errors.published_year)}`}
                  />
                  {errors.published_year && (
                    <span className="absolute right-2 top-1/2 -translate-y-1/2">
                      <ErrorIcon />
                    </span>
                  )}
                </div>
                {errors.published_year && (
                  <p className="text-[#dc3545] text-xs mt-1">{errors.published_year[0]}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block font-medium text-gray-700 mb-1">
                  Total Copies <span className="text-[#dc3545]">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    name="total_copies"
                    value={form.total_copies}
                    onChange={handleChange}
                    className={`w-full border rounded px-3 py-2 bg-white focus:outline-none ${
                      errors.total_copies ? 'pr-8' : ''
                    } ${inputBorder(errors.total_copies)}`}
                  />
                  {errors.total_copies && (
                    <span className="absolute right-2 top-1/2 -translate-y-1/2">
                      <ErrorIcon />
                    </span>
                  )}
                </div>
                {errors.total_copies && (
                  <p className="text-[#dc3545] text-xs mt-1">{errors.total_copies[0]}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block font-medium text-gray-700 mb-1">
                  Available <span className="text-[#dc3545]">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    name="available_copies"
                    value={form.available_copies}
                    onChange={handleChange}
                    className={`w-full border rounded px-3 py-2 bg-white focus:outline-none ${
                      errors.available_copies ? 'pr-8' : ''
                    } ${inputBorder(errors.available_copies)}`}
                  />
                  {errors.available_copies && (
                    <span className="absolute right-2 top-1/2 -translate-y-1/2">
                      <ErrorIcon />
                    </span>
                  )}
                </div>
                {errors.available_copies && (
                  <p className="text-[#dc3545] text-xs mt-1">{errors.available_copies[0]}</p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="lib-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm disabled:opacity-50 cursor-pointer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.8}
                  stroke="currentColor"
                  className="w-4 h-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z"
                  />
                </svg>
                <span>{submitting ? 'Saving...' : 'Save'}</span>
              </button>

              <Link
                to="/books"
                className="px-4 py-2 rounded border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 text-sm"
              >
                Cancel
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
