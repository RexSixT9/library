import { useState } from "react";
import useLibrary from "../hooks/useLibrary";
import { api, isOverdue, today } from "../services/api";
import { Badge, Button, Message, PageHeader, Table } from "../components/ui";

export default function Loans() {
  const { books, loans, loading, error, reload } = useLibrary();
  const [failed, setFailed] = useState("");
  if (loading || error)
    return <Message error={error}>{error || "Loading…"}</Message>;
  const active = loans.filter((l) => !l.returnDate);

  const giveBack = async (id) => {
    try {
      await api.patch(`/loans/${id}`, { returnDate: today() });
      setFailed("");
      await reload();
    } catch {
      setFailed("Could not mark the book as returned. Please try again.");
    }
  };

  return (
    <>
      <PageHeader title="Issued books" />
      {failed && <Message error>{failed}</Message>}
      {active.length === 0 ? (
        <Message>No books are issued. Open a book to issue it.</Message>
      ) : (
        <Table head={["Book", "Borrower", "Issued", "Due", "Status", "Action"]}>
          {active.map((l) => (
            <tr key={l.id}>
              <td>{books.find((b) => b.id === l.bookId)?.title}</td>
              <td>{l.borrowerName}</td>
              <td>{l.issueDate}</td>
              <td>{l.dueDate}</td>
              <td>
                <Badge tone={isOverdue(l) ? "red" : "amber"}>
                  {isOverdue(l) ? "Overdue" : "Issued"}
                </Badge>
              </td>
              <td>
                <Button variant="secondary" onClick={() => giveBack(l.id)}>
                  Mark returned
                </Button>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
