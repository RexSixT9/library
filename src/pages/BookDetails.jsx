import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useLibrary from "../hooks/useLibrary";
import { api, available, today } from "../services/api";
import {
  Button,
  Card,
  Input,
  Message,
  Modal,
  PageHeader,
} from "../components/ui";

export default function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { books, loans, loading, error, reload } = useLibrary();
  const [modal, setModal] = useState("");
  const [loan, setLoan] = useState({ borrowerName: "", dueDate: "" });
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading || error)
    return <Message error={error}>{error || "Loading…"}</Message>;
  const book = books.find((b) => b.id === Number(id));
  if (!book) return <Message>Book not found.</Message>;
  const n = available(book, loans);

  const run = async (action) => {
    setBusy(true);
    setFailed("");
    try {
      await action();
    } catch {
      setFailed("That did not save. Please try again.");
    }
    setBusy(false);
  };
  const close = () => {
    setModal("");
    setFailed("");
  };
  const issue = (e) => {
    e.preventDefault();
    if (!loan.borrowerName.trim()) return setFailed("Enter the borrower name.");
    run(async () => {
      await api.post("/loans", {
        ...loan,
        bookId: book.id,
        issueDate: today(),
        returnDate: null,
      });
      await reload();
      close();
      setLoan({ borrowerName: "", dueDate: "" });
    });
  };
  const remove = () =>
    run(async () => {
      await api.delete(`/books/${book.id}`);
      navigate("/books");
    });
  const details = [
    ["Author", book.author],
    ["ISBN", book.isbn],
    ["Category", book.category],
    ["Year", book.year],
    ["Shelf", book.shelf],
    ["Copies available", `${n} of ${book.totalCopies}`],
  ];

  return (
    <>
      <PageHeader title={book.title}>
        <div className="flex gap-2">
          <Button disabled={n < 1} onClick={() => setModal("issue")}>
            Issue book
          </Button>
          <Link to="edit">
            <Button variant="secondary">Edit</Button>
          </Link>
          <Button
            variant="danger"
            disabled={n < book.totalCopies}
            onClick={() => setModal("delete")}
          >
            Delete
          </Button>
        </div>
      </PageHeader>
      <Card>
        {details.map(([k, v]) => (
          <p key={k} className="py-1">
            <span className="inline-block w-40 text-slate-500">{k}</span>
            {v}
          </p>
        ))}
      </Card>
      {n < book.totalCopies && (
        <p className="text-sm text-slate-500">
          Return all copies before deleting this book.
        </p>
      )}
      {modal === "issue" && (
        <Modal title="Issue book">
          <form onSubmit={issue} className="space-y-4">
            <Input
              required
              placeholder="Borrower name"
              aria-label="Borrower name"
              value={loan.borrowerName}
              onChange={(e) =>
                setLoan({ ...loan, borrowerName: e.target.value })
              }
            />
            <Input
              required
              type="date"
              aria-label="Due date"
              min={today()}
              value={loan.dueDate}
              onChange={(e) => setLoan({ ...loan, dueDate: e.target.value })}
            />
            {failed && (
              <p role="alert" className="text-red-600">
                {failed}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                Issue book
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {modal === "delete" && (
        <Modal title="Delete this book?">
          <p className="text-slate-500">This also removes its loan history.</p>
          {failed && (
            <p role="alert" className="text-red-600">
              {failed}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button variant="danger" disabled={busy} onClick={remove}>
              Delete
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
