import { useState } from "react";
import useLibrary from "../hooks/useLibrary";
import { api, isOverdue, today } from "../services/api";
import { Badge, BookCover, Button, Message, PageHeader, Table } from "../components/ui";

export default function Loans() {
  const { books, loans, loading, error, loadData } = useLibrary();
  const [actionError, setActionError] = useState("");
  const [busyLoanId, setBusyLoanId] = useState(null);

  if (loading) {
    return <Message>Loading issued books...</Message>;
  }

  if (error) {
    return <Message error>{error}</Message>;
  }

  // Get only loans that are still active (not returned)
  const activeLoans = loans.filter((loan) => {
    return loan.returnDate === null;
  });

  // Add book details to each loan so the table is easy to render
  const loanRows = activeLoans.map((loan) => {
    const book = books.find((item) => {
      return item.id === loan.bookId;
    });

    return {
      id: loan.id,
      borrowerName: loan.borrowerName,
      issueDate: loan.issueDate,
      dueDate: loan.dueDate,
      bookTitle: book ? book.title : "Unknown book",
      bookAuthor: book ? book.author : "Book record not found",
      cover: book ? book.cover : "",
      overdue: isOverdue(loan),
    };
  });

  // Show overdue items first, then sort by due date
  loanRows.sort((a, b) => {
    if (a.overdue !== b.overdue) {
      return a.overdue ? -1 : 1;
    }
    return a.dueDate.localeCompare(b.dueDate);
  });

  async function handleReturn(loanId) {
    setActionError("");
    setBusyLoanId(loanId);

    try {
      await api.patch(`/loans/${loanId}`, { returnDate: today() });
      await loadData();
    } catch (err) {
      setActionError("Could not mark the book as returned. Please try again.");
    } finally {
      setBusyLoanId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Issued books" />

      {actionError ? <Message error>{actionError}</Message> : null}

      {loanRows.length === 0 ? (
        <Message>No books are issued right now.</Message>
      ) : (
        <Table head={["Book", "Borrower", "Issued date", "Due date", "Status", "Action"]}>
          {loanRows.map((loan) => {
            const isBusy = busyLoanId === loan.id;

            return (
              <tr key={loan.id} className="align-middle">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <BookCover src={loan.cover} title={loan.bookTitle} className="h-16 w-11 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900">{loan.bookTitle}</p>
                      <p className="truncate text-sm text-slate-500">{loan.bookAuthor}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-slate-700">{loan.borrowerName}</td>
                <td className="px-4 py-4 text-slate-600">{loan.issueDate}</td>
                <td className="px-4 py-4 text-slate-600">{loan.dueDate}</td>
                <td className="px-4 py-4">
                  <Badge tone={loan.overdue ? "red" : "amber"}>
                    {loan.overdue ? "Overdue" : "Issued"}
                  </Badge>
                </td>
                <td className="px-4 py-4">
                  <Button
                    variant="secondary"
                    onClick={() => handleReturn(loan.id)}
                    disabled={isBusy}
                    className="px-3 py-1.5"
                  >
                    {isBusy ? "Saving..." : "Mark returned"}
                  </Button>
                </td>
              </tr>
            );
          })}
        </Table>
      )}
    </div>
  );
}
