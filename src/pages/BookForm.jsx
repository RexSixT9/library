import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useLibrary from "../hooks/useLibrary";
import { api, getIssuedCopies } from "../services/api";
import { BookCover, Button, Card, Input, Message, PageHeader } from "../components/ui";

const emptyForm = {
  title: "",
  author: "",
  isbn: "",
  category: "",
  year: "",
  totalCopies: "1",
  shelf: "",
  cover: "",
};

export default function BookForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { books, loans, loading, error } = useLibrary();

  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const isEditMode = Boolean(id);

  // Find the book when editing
  const book = books.find((item) => {
    return String(item.id) === String(id);
  });

  // Fill the form when the page opens
  useEffect(() => {
    if (loading) {
      return;
    }

    if (isEditMode && book) {
      setForm({
        title: book.title || "",
        author: book.author || "",
        isbn: book.isbn || "",
        category: book.category || "",
        year: String(book.year ?? ""),
        totalCopies: String(book.totalCopies ?? 1),
        shelf: book.shelf || "",
        cover: book.cover || "",
      });
    }

    if (!isEditMode) {
      setForm(emptyForm);
    }
  }, [loading, id]);

  if (loading) {
    return <Message>Loading form...</Message>;
  }

  if (error) {
    return <Message error>{error}</Message>;
  }

  if (isEditMode && !book) {
    return <Message>Book not found.</Message>;
  }

  const issuedCopies = book ? getIssuedCopies(book.id, loans) : 0;

  function handleChange(event) {
    const name = event.target.name;
    const value = event.target.value;

    setForm({
      ...form,
      [name]: value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const title = form.title.trim();
    const author = form.author.trim();
    const isbn = form.isbn.trim();
    const category = form.category.trim();
    const shelf = form.shelf.trim();
    const cover = form.cover.trim();
    const year = Number(form.year);
    const totalCopies = Number(form.totalCopies);

    if (!title || !author || !isbn || !category || !shelf || !form.year || !form.totalCopies) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (!Number.isInteger(year) || year < 0) {
      setFormError("Please enter a valid year.");
      return;
    }

    if (!Number.isInteger(totalCopies) || totalCopies < 1) {
      setFormError("Total copies must be at least 1.");
      return;
    }

    if (isEditMode && totalCopies < issuedCopies) {
      setFormError(
        `Total copies cannot be less than ${issuedCopies} because ${issuedCopies} cop${issuedCopies === 1 ? "y is" : "ies are"} currently issued.`
      );
      return;
    }

    const bookData = {
      title: title,
      author: author,
      isbn: isbn,
      category: category,
      year: year,
      totalCopies: totalCopies,
      shelf: shelf,
      cover: cover,
    };

    setIsSaving(true);

    try {
      if (isEditMode) {
        await api.patch(`/books/${book.id}`, bookData);
      } else {
        await api.post("/books", bookData);
      }

      navigate("/books");
    } catch (err) {
      setFormError("Could not save the book. Please try again.");
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={isEditMode ? "Edit book" : "Add a new book"} />

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card>
          <p className="text-sm font-medium text-slate-700">Cover preview</p>
          <div className="mt-4 flex justify-center">
            <BookCover src={form.cover} title={form.title || "Book cover"} className="h-72 w-full max-w-[220px]" />
          </div>
        </Card>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Title *</span>
                <Input name="title" value={form.title} onChange={handleChange} placeholder="Book title" required />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Author *</span>
                <Input name="author" value={form.author} onChange={handleChange} placeholder="Author name" required />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">ISBN *</span>
                <Input name="isbn" value={form.isbn} onChange={handleChange} placeholder="e.g. 9780132350884" required />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Category *</span>
                <Input name="category" value={form.category} onChange={handleChange} placeholder="e.g. Fiction" required />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Published year *</span>
                <Input name="year" type="number" value={form.year} onChange={handleChange} placeholder="e.g. 2024" required />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Total copies *</span>
                <Input
                  name="totalCopies"
                  type="number"
                  min={isEditMode ? Math.max(1, issuedCopies) : 1}
                  value={form.totalCopies}
                  onChange={handleChange}
                  required
                />
                {isEditMode && issuedCopies > 0 ? (
                  <p className="mt-1 text-xs text-slate-500">
                    {issuedCopies} cop{issuedCopies === 1 ? "y is" : "ies are"} currently issued.
                  </p>
                ) : null}
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Shelf location *</span>
                <Input name="shelf" value={form.shelf} onChange={handleChange} placeholder="e.g. A1" required />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Cover image URL</span>
                <Input
                  name="cover"
                  type="url"
                  value={form.cover}
                  onChange={handleChange}
                  placeholder="https://example.com/cover.jpg"
                />
              </label>
            </div>

            {formError ? (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
                {formError}
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save book"}
              </Button>
              <Button variant="secondary" onClick={() => navigate(-1)} disabled={isSaving}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
