import { useState } from "react";
import { Link } from "react-router-dom";
import useLibrary from "../hooks/useLibrary";
import { available } from "../services/api";
import {
  Badge,
  Button,
  Input,
  Message,
  PageHeader,
  Select,
  Table,
} from "../components/ui";

export default function Books() {
  const { books, loans, loading, error } = useLibrary();
  const [f, setF] = useState({
    q: "",
    category: "",
    status: "",
    sort: "title",
  });
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });
  if (loading || error)
    return <Message error={error}>{error || "Loading…"}</Message>;

  const q = f.q.toLowerCase();
  const list = books
    .filter((b) => `${b.title} ${b.author}`.toLowerCase().includes(q))
    .filter((b) => !f.category || b.category === f.category)
    .filter(
      (b) => !f.status || available(b, loans) > 0 === (f.status === "yes"),
    )
    .sort((a, b) =>
      f.sort === "year" ? a.year - b.year : a.title.localeCompare(b.title),
    );

  return (
    <>
      <PageHeader title="Books">
        <Link to="/books/new">
          <Button>Add book</Button>
        </Link>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-4">
        <Input
          name="q"
          value={f.q}
          onChange={set}
          placeholder="Search title or author"
          aria-label="Search"
        />
        <Select
          name="category"
          value={f.category}
          onChange={set}
          aria-label="Category"
        >
          <option value="">All categories</option>
          {[...new Set(books.map((b) => b.category))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
        <Select
          name="status"
          value={f.status}
          onChange={set}
          aria-label="Availability"
        >
          <option value="">Any availability</option>
          <option value="yes">Available</option>
          <option value="no">All issued</option>
        </Select>
        <Select name="sort" value={f.sort} onChange={set} aria-label="Sort by">
          <option value="title">Sort by title</option>
          <option value="year">Sort by year</option>
        </Select>
      </div>
      {list.length === 0 ? (
        <Message>No books found. Change the filters or add a book.</Message>
      ) : (
        <Table head={["Title", "Author", "Category", "Year", "Status"]}>
          {list.map((b) => {
            const n = available(b, loans);
            return (
              <tr key={b.id}>
                <td>
                  <Link
                    className="font-medium text-indigo-600"
                    to={`/books/${b.id}`}
                  >
                    {b.title}
                  </Link>
                </td>
                <td>{b.author}</td>
                <td>{b.category}</td>
                <td>{b.year}</td>
                <td>
                  <Badge tone={n > 0 ? "green" : "amber"}>
                    {n > 0 ? `${n} available` : "Issued"}
                  </Badge>
                </td>
              </tr>
            );
          })}
        </Table>
      )}
    </>
  );
}
