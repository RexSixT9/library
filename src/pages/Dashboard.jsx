import useLibrary from "../hooks/useLibrary";
import { isOverdue } from "../services/api";
import { Card, Message, PageHeader } from "../components/ui";

export default function Dashboard() {
  const { books, loans, loading, error } = useLibrary();
  if (loading || error)
    return <Message error={error}>{error || "Loading…"}</Message>;
  const total = books.reduce((sum, b) => sum + b.totalCopies, 0);
  const issued = loans.filter((l) => !l.returnDate).length;
  const overdue = loans.filter(isOverdue);
  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total copies", total],
          ["Available", total - issued],
          ["Issued", issued],
        ].map(([label, n]) => (
          <Card key={label}>
            <p className="text-slate-500">{label}</p>
            <p className="text-3xl font-semibold">{n}</p>
          </Card>
        ))}
      </div>
      <Card>
        <h2 className="mb-2 font-semibold">Overdue books</h2>
        {overdue.length === 0 && (
          <p className="text-slate-500">Nothing is overdue.</p>
        )}
        {overdue.map((l) => (
          <p key={l.id} className="text-red-600">
            {books.find((b) => b.id === l.bookId)?.title}: {l.borrowerName}, due{" "}
            {l.dueDate}
          </p>
        ))}
      </Card>
    </>
  );
}
