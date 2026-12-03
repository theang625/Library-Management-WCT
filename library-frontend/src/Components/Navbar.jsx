import { NavLink, useNavigate } from 'react-router-dom';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/books', label: 'Books' },
  { to: '/members', label: 'Members' },
  { to: '/borrowings', label: 'Borrowings' },
  { to: '/categories', label: 'Categories' },
];

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <header className="lib-navbar shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Left: Brand + Navigation Links */}
        <div className="flex items-center gap-6">
          <NavLink
            to="/books"
            className="flex items-center gap-2 text-white font-semibold text-base tracking-tight"
          >
            {/* Open Book SVG Icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-5 h-5"
            >
              <path d="M11.25 4.533A9.707 9.707 0 0 0 6 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.25a.75.75 0 0 0 1 .707A8.237 8.237 0 0 1 6 18.75c1.995 0 3.823.707 5.25 1.886V4.533ZM12.75 20.636A8.214 8.214 0 0 1 18 18.75c.966 0 1.89.166 2.75.47a.75.75 0 0 0 1-.708V4.262a.75.75 0 0 0-.5-.707A9.735 9.735 0 0 0 18 3a9.707 9.707 0 0 0-5.25 1.533v16.103Z" />
            </svg>
            <span>RUPP Library</span>
          </NavLink>

          <nav className="hidden md:flex items-center gap-4 text-sm">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `transition ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-white/80 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right: + New book Button */}
        <button
          type="button"
          onClick={() => navigate('/books?new=1')}
          className="bg-white text-[#198754] hover:bg-gray-100 text-sm font-medium px-3 py-1.5 rounded transition cursor-pointer shrink-0"
        >
          + New book
        </button>
      </div>

      {/* Mobile Navigation Row */}
      <nav className="md:hidden border-t border-white/15 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs">
        {navLinks.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `whitespace-nowrap transition ${
                isActive ? 'text-white font-semibold' : 'text-white/80 hover:text-white'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}