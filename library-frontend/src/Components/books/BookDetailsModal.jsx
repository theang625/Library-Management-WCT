export default function BookDetailsModal({ book, onClose }) {
  if (!book) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl space-y-3 text-sm">
        <div className="flex items-center justify-between border-b pb-2">
          <h2 className="text-lg font-bold text-gray-900">{book.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-gray-400 hover:text-gray-700 cursor-pointer"
          >
            ✕
          </button>
        </div>
        <p>
          <span className="font-semibold">Author:</span> {book.author}
        </p>
        <p>
          <span className="font-semibold">ISBN:</span> {book.isbn}
        </p>
        <p>
          <span className="font-semibold">Category:</span> {book.category?.name || '-'}
        </p>
        <p>
          <span className="font-semibold">Published Year:</span> {book.published_year || '-'}
        </p>
        <p>
          <span className="font-semibold">Copies:</span> {book.available_copies} available /{' '}
          {book.total_copies} total
        </p>
        <div className="pt-3 border-t text-right">
          <button
            type="button"
            onClick={onClose}
            className="lib-btn-primary px-4 py-1.5 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
