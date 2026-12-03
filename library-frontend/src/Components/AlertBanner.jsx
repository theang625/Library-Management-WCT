export default function AlertBanner({ message, isError = false, onClose }) {
  if (!message) return null;

  return (
    <div
      className={`px-4 py-3 flex items-center justify-between text-sm rounded ${
        isError
          ? 'bg-red-50 text-red-700 border border-red-200'
          : 'lib-alert-success'
      }`}
    >
      <span>{isError ? message : `✓ ${message}`}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss message"
        className="font-bold opacity-70 hover:opacity-100 cursor-pointer"
      >
        ✕
      </button>
    </div>
  );
}
