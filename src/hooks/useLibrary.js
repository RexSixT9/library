import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";

export default function useLibrary() {
  const [data, setData] = useState({ books: [], loans: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      const [b, l] = await Promise.all([api.get("/books"), api.get("/loans")]);
      setData({ books: b.data, loans: l.data });
      setError("");
    } catch {
      setError(
        "Could not load data. Check that JSON Server is running (npm run server).",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);
  return { ...data, loading, error, reload };
}
