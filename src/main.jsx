import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./index.css";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Books from "./pages/Books";
import BookDetails from "./pages/BookDetails";
import BookForm from "./pages/BookForm";
import Loans from "./pages/Loans";

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50">
        <Header />

        <main className="mx-auto max-w-6xl px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/books" element={<Books />} />
            <Route path="/books/new" element={<BookForm />} />
            <Route path="/books/:id" element={<BookDetails />} />
            <Route path="/books/:id/edit" element={<BookForm />} />
            <Route path="/loans" element={<Loans />} />
            <Route
              path="*"
              element={
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                  <h1 className="text-xl font-semibold text-slate-900">Page not found</h1>
                  <p className="mt-2 text-sm text-slate-500">The page you are looking for does not exist.</p>
                </div>
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

const rootElement = document.getElementById("root");
createRoot(rootElement).render(<App />);
