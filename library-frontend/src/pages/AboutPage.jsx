export default function AboutPage() {
  return (
    <div className="max-w-4xl w-full mx-auto px-4 py-6 space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">About RUPP Library</h1>
      <div className="lib-card p-6 space-y-3 text-sm text-gray-700">
        <p>
          RUPP Library is a library management web application built for the Web &amp; Cloud
          Technology course at the Faculty of Engineering, Royal University of Phnom Penh.
        </p>
        <p>
          Use the navigation bar above to browse and manage books, library members, categories,
          and book borrowings connected to the Laravel REST API.
        </p>
      </div>
    </div>
  );
}
