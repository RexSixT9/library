import { useEffect, useState } from "react";
import { getBooks, getLoans } from "../services/api";

export default function useLibrary() {
  const [books, setBooks] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const booksData = await getBooks();
      const loansData = await getLoans();

      setBooks(booksData);
      setLoans(loansData);
    } catch (err) {
      setError("Could not load data. Make sure JSON Server is running (npm run server).");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  return {
    books: books,
    loans: loans,
    loading: loading,
    error: error,
    loadData: loadData,
  };
}
