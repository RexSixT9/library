import { Link } from "react-router-dom";

export default function Header() {
  const linkClass = "rounded-lg px-3 py-2 text-sm font-medium text-slate-700";

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Library Inventory logo"
            className="h-10 w-10 rounded-xl"
          />
          <p className="text-lg font-semibold text-slate-900">Library Inventory</p>
        </div>

        <nav className="flex flex-wrap gap-2" aria-label="Main navigation">
          <Link to="/" className={linkClass}>
            Dashboard
          </Link>
          <Link to="/books" className={linkClass}>
            Books
          </Link>
          <Link to="/loans" className={linkClass}>
            Issued books
          </Link>
        </nav>
      </div>
    </header>
  );
}
