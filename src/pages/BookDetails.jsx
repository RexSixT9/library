import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useLibrary from "../hooks/useLibrary";
import { api, availableCopies, today } from "../services/api";
import { Badge, BookCover, Button, Card, Input, Message, Modal, PageHeader } from "../components/ui";

export default function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { books, loans, loading, error, loadData } = useLibrary();

  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [borrowerName, setBorrowerName] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [actionError, setActionError] = useState("");
  const [isWorking, setIsWorking] = useState(false);

  if (loading) {
    return <Message>Loading book details...</Message>;
  }

  if (error) {
    return <Message error>{error}</Message>;
  }

  // Find the book that matches the id from the URL
  let book = null;
  for (let i = 0; i < books.length; i++) {
    if (String(books[i].id) === String(id)) {
      book = books[i];
    }
  }

  if (!book) {
    return (
      <div className="space-y-4">
        <Message>Book not found.</Message>
        <Link to="/books" className="inline-block">
          <Button variant="secondary">Back to books</Button>
        </Link>
      </div>
    );
  }

  const copiesLeft = availableCopies(book, loans);
  const issuedCopies = Number(book.totalCopies) - copiesLeft;
  const canIssue = copiesLeft > 0;
  const canDelete = issuedCopies === 0;

  function openIssueModal() {
    setActionError("");
    setBorrowerName("");
    setDueDate("");
    setShowIssueModal(true);
  }

  function closeIssueModal() {
    if (isWorking) {
      return;
    }
    setShowIssueModal(false);
    setActionError("");
  }

  function openDeleteModal() {
    setActionError("");
    setShowDeleteModal(true);
  }

  function closeDeleteModal() {
    if (isWorking) {
      return;
    }
    setShowDeleteModal(false);
    setActionError("");
  }

  async function handleIssueSubmit(event) {
    event.preventDefault();
    setActionError("");

    const name = borrowerName.trim();
    if (name === "") {
      setActionError("Please enter the borrower name.");
      return;
    }

    if (dueDate === "") {
      setActionError("Please choose a due date.");
      return;
    }

    if (!canIssue) {
      setActionError("No copies are available to issue right now.");
      return;
    }

    const newLoan = {
      bookId: book.id,
      borrowerName: name,
      issueDate: today(),
      dueDate: dueDate,
      returnDate: null,
    };

    setIsWorking(true);
    try {
      await api.post("/loans", newLoan);
      await loadData();
      setShowIssueModal(false);
      setBorrowerName("");
      setDueDate("");
    } catch (err) {
      setActionError("Could not issue the book. Please try again.");
    } finally {
      setIsWorking(false);
    }
  }

  async function handleDeleteBook() {
    setActionError("");

    if (!canDelete) {
      setActionError("Return all copies before deleting this book.");
      return;
    }

    setIsWorking(true);
    try {
      // Remove loan records for this book first, then remove the book.
      const relatedLoans = [];
      for (let i = 0; i < loans.length; i++) {
        if (loans[i].bookId === book.id) {
          relatedLoans.push(loans[i]);
        }
      }

      for (let i = 0; i < relatedLoans.length; i++) {
        await api.delete(`/loans/${relatedLoans[i].id}`);
      }

      await api.delete(`/books/${book.id}`);
      navigate("/books");
    } catch (err) {
      setActionError("Could not delete the book. Please try again.");
      setIsWorking(false);
    }
  }

  const detailRows = [
    { label: "Author", value: book.author },
    { label: "ISBN", value: book.isbn },
    { label: "Category", value: book.category },
    { label: "Published year", value: book.year },
    { label: "Shelf location", value: book.shelf },
    { label: "Total copies", value: book.totalCopies },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={book.title}>
        <Button onClick={openIssueModal} disabled={!canIssue}>
          Issue book
        </Button>
        <Link to={`/books/${book.id}/edit`}>
          <Button variant="secondary">Edit</Button>
        </Link>
        <Button variant="danger" onClick={openDeleteModal} disabled={!canDelete}>
          Delete
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <Card className="flex flex-col items-center">
          <BookCover src={book.cover} title={book.title} className="h-72 w-full max-w-[220px]" />
          <div className="mt-4 text-center">
            <p className="text-sm text-slate-500">Availability</p>
            <div className="mt-2">
              <Badge tone={copiesLeft > 0 ? "green" : "amber"}>
                {copiesLeft > 0 ? `${copiesLeft} of ${book.totalCopies} available` : "All copies issued"}
              </Badge>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Book information</h2>
          <dl className="mt-4 divide-y divide-slate-100">
            {detailRows.map((row) => (
              <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-[180px_1fr]">
                <dt className="text-sm font-medium text-slate-500">{row.label}</dt>
                <dd className="text-sm text-slate-900">{row.value || "-"}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
            {issuedCopies === 0
              ? "No copies are currently issued."
              : `${issuedCopies} cop${issuedCopies === 1 ? "y is" : "ies are"} currently issued.`}
            {!canDelete ? " Return all copies before deleting this book." : ""}
          </div>

          <div className="mt-5">
            <Link to="/books" className="text-sm font-medium text-indigo-700 underline-offset-2 hover:underline">
              Back to books
            </Link>
          </div>
        </Card>
      </div>

      {showIssueModal ? (
        <Modal title="Issue this book" onClose={closeIssueModal}>
          <p className="mb-4 text-sm text-slate-500">
            Enter the borrower name and due date. The issue date will be set to today ({today()}).
          </p>
          <form onSubmit={handleIssueSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Borrower name</span>
              <Input
                value={borrowerName}
                onChange={(event) => setBorrowerName(event.target.value)}
                placeholder="e.g. Alex Johnson"
                required
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Due date</span>
              <Input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                min={today()}
                required
              />
            </label>

            {actionError ? <p className="text-sm text-rose-600">{actionError}</p> : null}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={closeIssueModal} disabled={isWorking}>
                Cancel
              </Button>
              <Button type="submit" disabled={isWorking}>
                {isWorking ? "Issuing..." : "Issue book"}
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}

      {showDeleteModal ? (
        <Modal title="Delete this book?" onClose={closeDeleteModal}>
          <p className="text-sm text-slate-600">
            This will remove <span className="font-medium text-slate-900">{book.title}</span> and its loan history.
            This action cannot be undone.
          </p>

          {actionError ? <p className="mt-4 text-sm text-rose-600">{actionError}</p> : null}

          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" onClick={closeDeleteModal} disabled={isWorking}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteBook} disabled={isWorking}>
              {isWorking ? "Deleting..." : "Delete book"}
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
