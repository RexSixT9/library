import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useLibrary from "../hooks/useLibrary";
import { api, available } from "../services/api";
import { Button, Card, Input, Message, PageHeader } from "../components/ui";

const empty = {
  title: "",
  author: "",
  isbn: "",
  category: "",
  year: "",
  totalCopies: 1,
  shelf: "",
};
const labels = {
  title: "Title",
  author: "Author",
  isbn: "ISBN",
  category: "Category",
  year: "Year",
  totalCopies: "Total copies",
  shelf: "Shelf",
};

export default function BookForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { books, loans, loading, error } = useLibrary();
  const [form, setForm] = useState(empty);
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const book = books.find((b) => b.id === Number(id));

  useEffect(() => {
    setForm(book ?? empty);
  }, [book]);
  if (loading || error)
    return <Message error={error}>{error || "Loading…"}</Message>;
  if (id && !book) return <Message>Book not found.</Message>;
  const issued = book ? book.totalCopies - available(book, loans) : 0;

  const save = async (e) => {
    e.preventDefault();
    if (Object.keys(labels).some((k) => !String(form[k]).trim()))
      return setFailed("Fill in every field.");
    const data = {
      ...form,
      year: Number(form.year),
      totalCopies: Number(form.totalCopies),
    };
    setBusy(true);
    try {
      if (id) await api.patch(`/books/${id}`, data);
      else await api.post("/books", data);
      navigate("/books");
    } catch {
      setFailed("Could not save the book. Please try again.");
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title={id ? "Edit book" : "Add book"} />
      <Card>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          {Object.entries(labels).map(([k, label]) => (
            <label key={k} className="space-y-1 text-sm text-slate-500">
              {label}
              <Input
                required
                value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                type={k === "year" || k === "totalCopies" ? "number" : "text"}
                min={k === "totalCopies" ? Math.max(1, issued) : undefined}
              />
            </label>
          ))}
          {failed && (
            <p role="alert" className="text-red-600 sm:col-span-2">
              {failed}
            </p>
          )}
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={busy}>
              Save book
            </Button>
            <Button variant="secondary" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
