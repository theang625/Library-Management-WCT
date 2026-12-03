import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import AboutPage from './pages/AboutPage';
import BookFormPage from './pages/BookFormPage';
import BooksPage from './pages/BooksPage';
import BorrowingsPage from './pages/BorrowingsPage';
import CategoriesPage from './pages/CategoriesPage';
import UsersPage from './pages/UsersPage';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1 py-4">
          <Routes>
            <Route path="/" element={<Navigate to="/books" replace />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/books" element={<BooksPage />} />
            <Route path="/books/new" element={<BookFormPage />} />
            <Route path="/books/:id/edit" element={<BookFormPage />} />
            <Route path="/members" element={<UsersPage />} />
            <Route path="/borrowings" element={<BorrowingsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route
              path="*"
              element={
                <div className="max-w-4xl mx-auto p-6">
                  <h2 className="text-xl font-semibold">Page not found</h2>
                </div>
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
