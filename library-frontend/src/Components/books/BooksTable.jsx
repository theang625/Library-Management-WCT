export default function BooksTable({ books, loading, onView, onEdit, onDelete }) {
  if (loading) {
    return <p className="py-8 text-center text-sm text-gray-500">Loading books...</p>;
  }

  return (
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
          {books.length === 0 ? (
            <tr>
              <td colSpan="6" className="py-8 text-center text-gray-500">
                No books found.
              </td>
            </tr>
          ) : (
            books.map((book) => (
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
                      onClick={() => onView(book)}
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
                      onClick={() => onEdit(book)}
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
                      onClick={() => onDelete(book)}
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
  );
}
