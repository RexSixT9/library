import { useEffect, useState } from "react";
import { api } from "../services/api";

// This hook loads books and loans from json-server.
// Pages can use this hook to get data and reload it after changes.
export default function useLibrary() {
  const [books, setBooks] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const booksResponse = await api.get("/books");
      const loansResponse = await api.get("/loans");

      setBooks(booksResponse.data);
      setLoans(loansResponse.data);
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
