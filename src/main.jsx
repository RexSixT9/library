import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import "./index.css";
import Dashboard from "./pages/Dashboard";
import Books from "./pages/Books";
import BookDetails from "./pages/BookDetails";
import BookForm from "./pages/BookForm";
import Loans from "./pages/Loans";

const link = ({ isActive }) =>
  isActive
    ? "text-indigo-600 font-medium"
    : "text-slate-500 hover:text-slate-900";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap gap-4 p-4">
        <span className="mr-auto font-semibold">Library Inventory</span>
        <NavLink to="/" className={link}>
          Dashboard
        </NavLink>
        <NavLink to="/books" className={link}>
          Books
        </NavLink>
        <NavLink to="/loans" className={link}>
          Issued books
        </NavLink>
      </div>
    </nav>
    <main className="mx-auto max-w-6xl space-y-4 p-4">
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/books" element={<Books />} />
        <Route path="/books/new" element={<BookForm />} />
        <Route path="/books/:id" element={<BookDetails />} />
        <Route path="/books/:id/edit" element={<BookForm />} />
        <Route path="/loans" element={<Loans />} />
        <Route path="*" element={<p>Page not found.</p>} />
      </Routes>
    </main>
  </BrowserRouter>,
);
