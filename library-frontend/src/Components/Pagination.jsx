export default function Pagination({
  currentPage,
  totalPages,
  showingFrom,
  showingTo,
  totalItems,
  onPageChange,
}) {
  return (
    <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
      <span>
        Showing <strong className="text-gray-700">{showingFrom}</strong> to{' '}
        <strong className="text-gray-700">{showingTo}</strong> of{' '}
        <strong className="text-gray-700">{totalItems}</strong> results
      </span>

      {totalItems > 0 && (
        <div className="inline-flex items-center border border-gray-200 rounded overflow-hidden">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            aria-label="Previous page"
            className="px-2.5 py-1.5 border-r border-gray-200 bg-white text-[#198754] hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 cursor-pointer disabled:cursor-default"
          >
            &lsaquo;
          </button>
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={`px-3 py-1.5 border-r border-gray-200 cursor-pointer ${
                page === currentPage
                  ? 'bg-[#198754] text-white font-semibold'
                  : 'bg-white text-[#198754] hover:bg-gray-50'
              }`}
            >
              {page}
            </button>
          ))}
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            aria-label="Next page"
            className="px-2.5 py-1.5 bg-white text-[#198754] hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 cursor-pointer disabled:cursor-default"
          >
            &rsaquo;
          </button>
        </div>
      )}
    </div>
  );
}
