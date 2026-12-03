import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AlertBanner from '../components/AlertBanner';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import Pagination from '../components/Pagination';
import BookDetailsModal from '../components/books/BookDetailsModal';
import BooksTable from '../components/books/BooksTable';
import { booksApi, categoriesApi } from '../services/api';

const PAGE_SIZE = 10;

export default function BooksPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ search: '', categoryId: '' });
  const [currentPage, setCurrentPage] = useState(1);

  const [alertMessage, setAlertMessage] = useState(() => location.state?.alertMessage || '');
  const [isError, setIsError] = useState(false);

  const [viewingBook, setViewingBook] = useState(null);
  const [deletingBook, setDeletingBook] = useState(null);
  const [deleting, setDeleting] = useState(false);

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

  const handleConfirmDelete = async () => {
    if (!deletingBook) return;
    setDeleting(true);
    setIsError(false);

    try {
      await booksApi.remove(deletingBook.id);
      setBooks((prev) => prev.filter((item) => item.id !== deletingBook.id));
      setAlertMessage(`Book "${deletingBook.title}" deleted`);
      setDeletingBook(null);
    } catch (err) {
      console.error(err);
      setIsError(true);
      setAlertMessage('Failed to delete book.');
      setDeletingBook(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-6xl w-full mx-auto px-4 py-6 space-y-4">
      <AlertBanner
        message={alertMessage}
        isError={isError}
        onClose={() => setAlertMessage('')}
      />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold text-gray-900">Books</h1>
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-gray-600 text-white">
            {filteredBooks.length}
          </span>
        </div>

        <Link
          to="/books/new"
          className="lib-btn-primary px-3.5 py-2 text-sm inline-flex items-center gap-1"
        >
          + New book
        </Link>
      </div>

      <div className="lib-card p-4 space-y-4">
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

        <BooksTable
          books={paginatedBooks}
          loading={loading}
          onView={setViewingBook}
          onEdit={(book) => navigate(`/books/${book.id}/edit`)}
          onDelete={setDeletingBook}
        />

        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          showingFrom={showingFrom}
          showingTo={showingTo}
          totalItems={filteredBooks.length}
          onPageChange={setCurrentPage}
        />
      </div>

      <BookDetailsModal book={viewingBook} onClose={() => setViewingBook(null)} />

      <DeleteConfirmModal
        isOpen={Boolean(deletingBook)}
        title="Delete book"
        itemName={deletingBook?.title}
        description="Its borrowings are deleted too. This cannot be undone."
        deleting={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeletingBook(null)}
      />
    </div>
  );
}
