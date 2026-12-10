import { NavLink } from "react-router-dom";

function navLinkClass({ isActive }) {
  const baseClass = "rounded-lg px-3 py-2 text-sm font-medium";

  if (isActive) {
    return baseClass + " bg-indigo-50 text-indigo-700";
  }

  return baseClass + " text-slate-600";
}

export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <img
            src="./logo.png"
            alt="Library Inventory logo"
            className="h-10 w-10"
          />
          <p className="text-lg font-semibold text-slate-900">Library Inventory</p>
        </div>

        <nav className="flex flex-wrap gap-2" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/books" className={navLinkClass}>
            Books
          </NavLink>
          <NavLink to="/loans" className={navLinkClass}>
            Issued books
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
