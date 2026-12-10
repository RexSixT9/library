import { useState } from "react";
import { Link } from "react-router-dom";
import useLibrary from "../hooks/useLibrary";
import { availableCopies } from "../services/api";
import { Badge, BookCover, Button, Card, Input, Message, PageHeader, Select, Table } from "../components/ui";

export default function Books() {
  const { books, loans, loading, error } = useLibrary();

  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [sortBy, setSortBy] = useState("title");

  if (loading) {
    return <Message>Loading books...</Message>;
  }

  if (error) {
    return <Message error>{error}</Message>;
  }

  // Build a list of categories for the filter dropdown
  const categories = [];
  for (let i = 0; i < books.length; i++) {
    const category = books[i].category;
    if (category && !categories.includes(category)) {
      categories.push(category);
    }
  }
  categories.sort();

  // Start with all books, then apply filters one by one
  let visibleBooks = [...books];

  const search = searchText.trim().toLowerCase();
  if (search !== "") {
    visibleBooks = visibleBooks.filter((book) => {
      const title = book.title.toLowerCase();
      const author = book.author.toLowerCase();
      return title.includes(search) || author.includes(search);
    });
  }

  if (selectedCategory !== "") {
    visibleBooks = visibleBooks.filter((book) => {
      return book.category === selectedCategory;
    });
  }

  if (selectedStatus === "available") {
    visibleBooks = visibleBooks.filter((book) => {
      return availableCopies(book, loans) > 0;
    });
  }

  if (selectedStatus === "issued") {
    visibleBooks = visibleBooks.filter((book) => {
      return availableCopies(book, loans) === 0;
    });
  }

  if (sortBy === "year") {
    visibleBooks.sort((a, b) => {
      return Number(a.year) - Number(b.year);
    });
  } else {
    visibleBooks.sort((a, b) => {
      return a.title.localeCompare(b.title);
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Books">
        <Link to="/books/new">
          <Button>Add book</Button>
        </Link>
      </PageHeader>

      <Card>
        <div className="grid gap-4 md:grid-cols-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Search</span>
            <Input
              name="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search by title or author"
              aria-label="Search books"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Category</span>
            <Select
              name="category"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Availability</span>
            <Select
              name="status"
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
              aria-label="Filter by availability"
            >
              <option value="">All books</option>
              <option value="available">Available</option>
              <option value="issued">All copies issued</option>
            </Select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Sort by</span>
            <Select
              name="sortBy"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort books"
            >
              <option value="title">Title (A-Z)</option>
              <option value="year">Year (oldest first)</option>
            </Select>
          </label>
        </div>
      </Card>

      {visibleBooks.length === 0 ? (
        <Message>No books found.</Message>
      ) : (
        <Table head={["Book", "Category", "Year", "Shelf", "Availability"]}>
          {visibleBooks.map((book) => {
            const copiesLeft = availableCopies(book, loans);
            const isAvailable = copiesLeft > 0;

            return (
              <tr key={book.id} className="align-middle">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <BookCover src={book.cover} title={book.title} className="h-16 w-11 shrink-0" />
                    <div className="min-w-0">
                      <Link
                        to={`/books/${book.id}`}
                        className="font-medium text-indigo-700 underline-offset-2"
                      >
                        {book.title}
                      </Link>
                      <p className="truncate text-sm text-slate-500">{book.author}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{book.category}</td>
                <td className="px-4 py-3 text-slate-600">{book.year}</td>
                <td className="px-4 py-3 text-slate-600">{book.shelf}</td>
                <td className="px-4 py-3">
                  <Badge tone={isAvailable ? "green" : "amber"}>
                    {isAvailable ? `${copiesLeft} of ${book.totalCopies} available` : "All copies issued"}
                  </Badge>
                </td>
              </tr>
            );
          })}
        </Table>
      )}
    </div>
  );
}
