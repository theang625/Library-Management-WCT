import { useCallback, useEffect, useState } from 'react';
import AlertBanner from '../components/AlertBanner';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { categoriesApi } from '../services/api';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await categoriesApi.list();
      setCategories(res.data);
    } catch (err) {
      console.error(err);
      setIsError(true);
      setMessage('Could not load categories from API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    categoriesApi
      .list()
      .then((res) => {
        if (active) setCategories(res.data);
      })
      .catch((err) => {
        console.error(err);
        if (active) {
          setIsError(true);
          setMessage('Could not load categories from API.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setMessage('');
    setIsError(false);

    try {
      if (editingId) {
        await categoriesApi.update(editingId, { name });
        setMessage('Category updated.');
      } else {
        await categoriesApi.create({ name });
        setMessage('Category created.');
      }
      setName('');
      setEditingId(null);
      await fetchCategories();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        setIsError(true);
        setMessage('Failed to save category.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setName(category.name || '');
    setErrors({});
    setMessage('');
    setIsError(false);
  };

  const handleCancel = () => {
    setEditingId(null);
    setName('');
    setErrors({});
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;
    setDeleting(true);
    setIsError(false);
    try {
      await categoriesApi.remove(deletingCategory.id);
      setCategories((prev) => prev.filter((item) => item.id !== deletingCategory.id));
      setMessage(`Category "${deletingCategory.name}" deleted.`);
      setDeletingCategory(null);
    } catch (err) {
      console.error(err);
      setIsError(true);
      setMessage('Failed to delete category.');
      setDeletingCategory(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-6xl w-full mx-auto px-4 py-6 space-y-4">
      <AlertBanner message={message} isError={isError} onClose={() => setMessage('')} />

      <div className="flex items-center gap-2.5">
        <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-gray-600 text-white">
          {categories.length}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="lib-card p-4 space-y-3 text-sm">
        <h2 className="font-semibold text-gray-900">
          {editingId ? `Edit Category #${editingId}` : 'Add New Category'}
        </h2>
        <div className="flex flex-wrap items-start gap-2">
          <div className="flex-1 min-w-[220px]">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Computer Science"
              className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
            />
            {errors.name && <p className="text-red-600 text-xs mt-1">{errors.name[0]}</p>}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="lib-btn-primary px-4 py-2 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Saving...' : editingId ? 'Update' : 'Create'}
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

      <div className="lib-card p-4">
        {loading ? (
          <p className="py-8 text-center text-sm text-gray-500">Loading categories...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-700 font-semibold">
                  <th className="py-2.5 px-3">ID</th>
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="py-8 text-center text-gray-500">
                      No categories found.
                    </td>
                  </tr>
                ) : (
                  categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-gray-50/80">
                      <td className="py-3 px-3 text-gray-600">{cat.id}</td>
                      <td className="py-3 px-3 font-medium text-gray-900">{cat.name}</td>
                      <td className="py-3 px-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleEdit(cat)}
                          className="border border-gray-300 text-gray-700 hover:bg-gray-100 px-2.5 py-1 rounded text-xs cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingCategory(cat)}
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
        isOpen={Boolean(deletingCategory)}
        title="Delete category"
        itemName={deletingCategory?.name}
        description="This cannot be undone."
        deleting={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeletingCategory(null)}
      />
    </div>
  );
}
