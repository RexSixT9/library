import { Link } from "react-router-dom";
import useLibrary from "../hooks/useLibrary";
import { isOverdue } from "../services/api";
import { Badge, BookCover, Button, Card, Message, PageHeader } from "../components/ui";

export default function Dashboard() {
  const { books, loans, loading, error } = useLibrary();

  if (loading) {
    return <Message>Loading library data...</Message>;
  }

  if (error) {
    return <Message error>{error}</Message>;
  }

  // Calculate simple totals
  let totalCopies = 0;
  for (let i = 0; i < books.length; i++) {
    totalCopies = totalCopies + Number(books[i].totalCopies || 0);
  }

  let issuedCount = 0;
  for (let i = 0; i < loans.length; i++) {
    if (!loans[i].returnDate) {
      issuedCount = issuedCount + 1;
    }
  }

  const availableCount = totalCopies - issuedCount;

  // Find overdue loans and attach the book title/cover
  const overdueItems = [];
  for (let i = 0; i < loans.length; i++) {
    const loan = loans[i];
    if (isOverdue(loan)) {
      let book = null;
      for (let j = 0; j < books.length; j++) {
        if (books[j].id === loan.bookId) {
          book = books[j];
        }
      }

      overdueItems.push({
        id: loan.id,
        borrowerName: loan.borrowerName,
        dueDate: loan.dueDate,
        bookTitle: book ? book.title : "Unknown book",
        cover: book ? book.cover : "",
      });
    }
  }

  const stats = [
    { label: "Total copies", value: totalCopies },
    { label: "Available now", value: availableCount },
    { label: "Issued out", value: issuedCount },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard">
        <Link to="/books/new">
          <Button>Add book</Button>
        </Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{stat.value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900">Overdue books</h2>
          {overdueItems.length > 0 ? <Badge tone="red">{overdueItems.length} overdue</Badge> : <Badge tone="green">All clear</Badge>}
        </div>

        <div className="mt-5">
          {overdueItems.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
              Nothing is overdue right now.
            </div>
          ) : (
            <div className="space-y-3">
              {overdueItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 rounded-lg border border-rose-100 bg-rose-50/40 px-4 py-3"
                >
                  <BookCover src={item.cover} title={item.bookTitle} className="h-14 w-10 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">{item.bookTitle}</p>
                    <p className="text-sm text-slate-600">
                      Borrower: <span className="font-medium">{item.borrowerName}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Due date</p>
                    <p className="text-sm font-medium text-rose-700">{item.dueDate}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
